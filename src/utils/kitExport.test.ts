import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDownloadFilename, formatStarterKitText } from './kitExport';
import { detectVendorContext } from '../../server/knowledgeBase.js';
import { synthesizeGroundedFallbackKit } from '../../server/watsonxService';
import type { SavedStarterKitRecord } from '../types/kit';

test('buildDownloadFilename creates safe slugged filename', () => {
  assert.equal(
    buildDownloadFilename("Pune's Camp Fresh Harvest Fruit Stall!"),
    'pune-s-camp-fresh-harvest-fruit-stall-digital-starter-kit.txt'
  );
});

test('formatStarterKitText includes all 6 sections and required copy fields', () => {
  const query = "I sell fresh fruit in Pune's Camp area";
  const ctx = detectVendorContext(query);
  const kit = synthesizeGroundedFallbackKit(query, 'English', ctx);

  const record: SavedStarterKitRecord = {
    id: 'test-1',
    query,
    language: 'English',
    createdAt: '2026-12-10T06:00:00.000Z',
    source: 'local_rag_fallback',
    modelUsed: 'ibm/granite-3-8b-instruct',
    retrievedChunks: [],
    kit,
  };

  const text = formatStarterKitText(record);
  assert.match(text, /1\. BUSINESS PROFILE/);
  assert.match(text, /2\. UPI & DIGITAL PAYMENTS SETUP/);
  assert.match(text, /3\. LOCAL SEO & PLATFORMS/);
  assert.match(text, /4\. PRICING & CUSTOMER ENGAGEMENT/);
  assert.match(text, /5\. GOVERNMENT SCHEMES & REGISTRATION/);
  assert.match(text, /6\. VERNACULAR PROMO PACK/);
  assert.ok(text.includes(kit.business_profile.google_business_bio));
  assert.ok(text.includes(kit.vernacular_promo.stall_poster_headline));
});
