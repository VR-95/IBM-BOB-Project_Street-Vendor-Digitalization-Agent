import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { generateStarterKit, checkWatsonxHealth } from './server/watsonxService';
import {
  saveStarterKitRecord,
  getRecentStarterKits,
  checkCloudantHealth,
} from './server/cloudantService';
import { verifyBearerAuthHeader } from './server/authService';
import {
  LANGUAGE_OPTIONS,
  type HealthResponse,
  type LanguageOption,
  type SavedStarterKitRecord,
} from './src/types/kit';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

function isValidLanguage(value: unknown): value is LanguageOption {
  return typeof value === 'string' && (LANGUAGE_OPTIONS as readonly string[]).includes(value);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Basic security headers compatible with AI Studio iframe hosting
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // GET /api/health — Verifies connections to watsonx.ai and Cloudant
  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      const [watsonx, cloudant] = await Promise.all([
        checkWatsonxHealth(),
        checkCloudantHealth(),
      ]);

      const payload: HealthResponse = {
        status: watsonx.reachable && cloudant.reachable ? 'ok' : 'degraded',
        timestamp: new Date().toISOString(),
        services: { watsonx, cloudant },
      };

      res.status(200).json(payload);
    } catch {
      res.status(500).json({
        status: 'degraded',
        timestamp: new Date().toISOString(),
        error: 'Health verification encountered an unexpected error.',
      });
    }
  });

  // GET /api/kits — Retrieves the 10 most recent saved vendor starter kits from IBM Cloudant
  app.get('/api/kits', async (req: Request, res: Response) => {
    try {
      const authResult = await verifyBearerAuthHeader(req.headers.authorization);
      if (authResult.status === 'invalid') {
        res.status(401).json({
          error: authResult.error,
          kits: [],
        });
        return;
      }

      const viewerUid = authResult.status === 'authenticated' ? authResult.user.uid : null;
      const result = await getRecentStarterKits(10, viewerUid);
      res.status(200).json(result);
    } catch {
      res.status(500).json({
        error: 'Unable to load saved starter kits right now.',
        kits: [],
      });
    }
  });

  // POST /api/generate-kit — Runs RAG retrieval + IBM Granite generation + Cloudant save
  app.post('/api/generate-kit', async (req: Request, res: Response) => {
    const authResult = await verifyBearerAuthHeader(req.headers.authorization);
    if (authResult.status === 'invalid') {
      res.status(401).json({
        error: authResult.error,
      });
      return;
    }

    const body = req.body as { query?: unknown; language?: unknown } | undefined;
    const rawQuery = typeof body?.query === 'string' ? body.query.trim() : '';

    if (rawQuery.length < 3) {
      res.status(400).json({
        error: 'Please describe your stall or business (at least 3 characters).',
      });
      return;
    }

    if (rawQuery.length > 600) {
      res.status(400).json({
        error: 'Description is too long. Please keep it under 600 characters.',
      });
      return;
    }

    const language: LanguageOption = isValidLanguage(body?.language)
      ? body.language
      : 'English';

    try {
      const generated = await generateStarterKit(rawQuery, language);
      const id = `kit_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

      const record: SavedStarterKitRecord = {
        id,
        _id: id,
        query: rawQuery,
        language,
        createdAt: new Date().toISOString(),
        source: generated.source,
        modelUsed: generated.modelUsed,
        retrievedChunks: generated.retrievedChunks,
        authProvider: authResult.status === 'authenticated' ? 'google' : 'guest',
        ...(authResult.status === 'authenticated'
          ? {
              ownerUid: authResult.user.uid,
              ownerEmail: authResult.user.email ?? undefined,
              ownerName: authResult.user.name ?? undefined,
            }
          : {}),
        kit: generated.kit,
      };

      const saved = await saveStarterKitRecord(record);

      res.status(200).json({
        record: saved.record,
        savedTo: saved.savedTo,
      });
    } catch (err) {
      console.error('[POST /api/generate-kit] Unexpected error:', err);
      res.status(500).json({
        error: 'Could not generate starter kit right now. Please try again.',
      });
    }
  });

  // Mount Vite dev middleware in development, or serve static dist/ in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Street Vendor Digitalization Agent running on http://localhost:${PORT}`);
  });
}

startServer();
