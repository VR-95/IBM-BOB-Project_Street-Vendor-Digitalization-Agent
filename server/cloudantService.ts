import { CloudantV1, IamAuthenticator } from '@ibm-cloud/cloudant';
import { retrieveKnowledge } from './knowledgeBase.js';
import { synthesizeGroundedFallbackKit, PRIMARY_GRANITE_MODEL } from './watsonxService';
import type { SavedStarterKitRecord } from '../src/types/kit';

export const CLOUDANT_DB_NAME = 'vendor_starter_kits';

let cloudantClient: CloudantV1 | null = null;
let databaseEnsured = false;

// Seeded in-memory history so Saved History Drawer works immediately even before Cloudant secrets are added
function createSeedHistory(): SavedStarterKitRecord[] {
  const seeds: Array<{ id: string; query: string; language: 'English' | 'Hinglish'; minutesAgo: number }> = [
    {
      id: 'seed-pune-camp-fruit',
      query: "I sell fresh fruit in Pune's Camp area",
      language: 'English',
      minutesAgo: 35,
    },
    {
      id: 'seed-dadar-vada-pav',
      query: 'Main Dadar station ke bahar vada pav bechta hoon',
      language: 'Hinglish',
      minutesAgo: 95,
    },
  ];

  return seeds.map((s) => {
    const { context, chunks } = retrieveKnowledge(s.query, 6);
    return {
      id: s.id,
      _id: s.id,
      query: s.query,
      language: s.language,
      createdAt: new Date(Date.now() - s.minutesAgo * 60_000).toISOString(),
      source: 'local_rag_fallback',
      modelUsed: PRIMARY_GRANITE_MODEL,
      retrievedChunks: chunks.map((c: { title: string }) => c.title),
      kit: synthesizeGroundedFallbackKit(s.query, s.language, context),
    };
  });
}

const memoryHistory: SavedStarterKitRecord[] = createSeedHistory();

function getCloudantConfig(): { url: string; apikey: string } | null {
  const url = process.env.CLOUDANT_URL?.trim();
  const apikey = process.env.CLOUDANT_APIKEY?.trim();
  if (!url || !apikey) {
    return null;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') {
      return null;
    }
  } catch {
    return null;
  }

  return { url, apikey };
}

function getCloudantClient(): CloudantV1 | null {
  const cfg = getCloudantConfig();
  if (!cfg) {
    return null;
  }

  if (!cloudantClient) {
    cloudantClient = CloudantV1.newInstance({
      authenticator: new IamAuthenticator({ apikey: cfg.apikey }),
      serviceUrl: cfg.url,
    });
  }

  return cloudantClient;
}

/**
 * Ensures the `vendor_starter_kits` database exists in IBM Cloudant.
 */
async function ensureCloudantDatabase(client: CloudantV1): Promise<void> {
  if (databaseEnsured) {
    return;
  }

  try {
    await client.getDatabaseInformation({ db: CLOUDANT_DB_NAME });
    databaseEnsured = true;
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status;
    if (status === 404) {
      try {
        await client.putDatabase({ db: CLOUDANT_DB_NAME });
      } catch (putErr: unknown) {
        // 412 means database was created concurrently by another request
        if ((putErr as { status?: number })?.status !== 412) {
          throw putErr;
        }
      }
      databaseEnsured = true;
    } else {
      throw err;
    }
  }
}

function pushMemoryRecord(record: SavedStarterKitRecord): void {
  const existingIdx = memoryHistory.findIndex((item) => item.id === record.id);
  if (existingIdx !== -1) {
    memoryHistory.splice(existingIdx, 1);
  }
  memoryHistory.unshift(record);
  if (memoryHistory.length > 25) {
    memoryHistory.length = 25;
  }
}

/**
 * Saves a generated vendor starter kit into IBM Cloudant `vendor_starter_kits`
 * (or falls back to in-memory session storage if Cloudant env vars are not configured).
 */
export async function saveStarterKitRecord(
  record: SavedStarterKitRecord
): Promise<{ savedTo: 'cloudant' | 'memory'; record: SavedStarterKitRecord }> {
  pushMemoryRecord(record);

  const client = getCloudantClient();
  if (!client) {
    return { savedTo: 'memory', record };
  }

  try {
    await ensureCloudantDatabase(client);
    const docToSave: Record<string, unknown> = {
      _id: record.id,
      type: 'vendor_starter_kit',
      id: record.id,
      query: record.query,
      language: record.language,
      createdAt: record.createdAt,
      source: record.source,
      modelUsed: record.modelUsed,
      retrievedChunks: record.retrievedChunks,
      authProvider: record.authProvider ?? 'guest',
      kit: record.kit,
    };

    if (record.ownerUid) {
      docToSave.ownerUid = record.ownerUid;
    }
    if (record.ownerEmail) {
      docToSave.ownerEmail = record.ownerEmail;
    }
    if (record.ownerName) {
      docToSave.ownerName = record.ownerName;
    }

    const res = await client.postDocument({
      db: CLOUDANT_DB_NAME,
      document: docToSave,
    });

    const persisted: SavedStarterKitRecord = {
      ...record,
      _id: res.result.id || record.id,
    };
    return { savedTo: 'cloudant', record: persisted };
  } catch (err) {
    console.warn(
      '[cloudantService] Could not save to Cloudant, keeping in memory:',
      err instanceof Error ? err.message : String(err)
    );
    return { savedTo: 'memory', record };
  }
}

function filterAndSanitizeForViewer(
  records: SavedStarterKitRecord[],
  viewerUid?: string | null
): SavedStarterKitRecord[] {
  const result: SavedStarterKitRecord[] = [];
  for (const item of records) {
    if (viewerUid) {
      // Authenticated Gmail user sees their own saved kits plus shared/guest legacy kits
      if (item.ownerUid && item.ownerUid !== viewerUid) {
        continue;
      }
      result.push(item);
    } else {
      // Unauthenticated guest only sees unowned/guest records with zero owner PII
      if (item.ownerUid) {
        continue;
      }
      const { ownerUid: _u, ownerEmail: _e, ownerName: _n, ...publicRecord } = item;
      result.push(publicRecord);
    }
  }
  return result;
}

/**
 * Retrieves the most recent saved vendor starter kits (default 10) from IBM Cloudant.
 */
export async function getRecentStarterKits(
  limit = 10,
  viewerUid?: string | null
): Promise<{ storage: 'cloudant' | 'memory'; kits: SavedStarterKitRecord[] }> {
  const client = getCloudantClient();
  if (!client) {
    return {
      storage: 'memory',
      kits: filterAndSanitizeForViewer(memoryHistory, viewerUid).slice(0, limit),
    };
  }

  try {
    await ensureCloudantDatabase(client);
    const response = await client.postAllDocs({
      db: CLOUDANT_DB_NAME,
      includeDocs: true,
    });

    const docs: SavedStarterKitRecord[] = [];
    for (const row of response.result.rows ?? []) {
      const doc = row.doc as Record<string, unknown> | undefined;
      if (!doc || typeof doc._id !== 'string' || doc._id.startsWith('_design/')) {
        continue;
      }
      if (!doc.kit || typeof doc.kit !== 'object') {
        continue;
      }
      const ownerUid = typeof doc.ownerUid === 'string' && doc.ownerUid ? doc.ownerUid : undefined;
      docs.push({
        id: typeof doc.id === 'string' ? doc.id : doc._id,
        _id: doc._id,
        query: typeof doc.query === 'string' ? doc.query : '',
        language: (doc.language as SavedStarterKitRecord['language']) || 'English',
        createdAt: typeof doc.createdAt === 'string' ? doc.createdAt : new Date(0).toISOString(),
        source: doc.source === 'watsonx' ? 'watsonx' : 'local_rag_fallback',
        modelUsed: typeof doc.modelUsed === 'string' ? doc.modelUsed : PRIMARY_GRANITE_MODEL,
        retrievedChunks: Array.isArray(doc.retrievedChunks)
          ? (doc.retrievedChunks as string[])
          : [],
        ownerUid,
        ownerEmail: typeof doc.ownerEmail === 'string' ? doc.ownerEmail : undefined,
        ownerName: typeof doc.ownerName === 'string' ? doc.ownerName : undefined,
        authProvider: doc.authProvider === 'google' ? 'google' : 'guest',
        kit: doc.kit as SavedStarterKitRecord['kit'],
      });
    }

    docs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return {
      storage: 'cloudant',
      kits: filterAndSanitizeForViewer(docs, viewerUid).slice(0, limit),
    };
  } catch (err) {
    console.warn(
      '[cloudantService] Could not query Cloudant, returning memory history:',
      err instanceof Error ? err.message : String(err)
    );
    return {
      storage: 'memory',
      kits: filterAndSanitizeForViewer(memoryHistory, viewerUid).slice(0, limit),
    };
  }
}

export async function checkCloudantHealth(): Promise<{
  configured: boolean;
  reachable: boolean;
  database: string;
  docCount: number;
  detail: string;
}> {
  const client = getCloudantClient();
  if (!client) {
    return {
      configured: false,
      reachable: false,
      database: CLOUDANT_DB_NAME,
      docCount: 0,
      detail: 'CLOUDANT_URL / CLOUDANT_APIKEY not set; in-memory session history active.',
    };
  }

  try {
    await ensureCloudantDatabase(client);
    const info = await client.getDatabaseInformation({ db: CLOUDANT_DB_NAME });
    const docCount = info.result.docCount ?? 0;
    return {
      configured: true,
      reachable: true,
      database: CLOUDANT_DB_NAME,
      docCount,
      detail: `Connected to "${CLOUDANT_DB_NAME}" (${docCount} documents).`,
    };
  } catch (err) {
    return {
      configured: true,
      reachable: false,
      database: CLOUDANT_DB_NAME,
      docCount: 0,
      detail: err instanceof Error ? err.message : 'Unable to reach IBM Cloudant.',
    };
  }
}
