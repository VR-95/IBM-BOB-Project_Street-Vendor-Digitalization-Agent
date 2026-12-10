import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeWatsonxBaseUrl,
  parseAndValidateKitJson,
  synthesizeGroundedFallbackKit,
} from './watsonxService';
import { detectVendorContext } from './knowledgeBase.js';

test('normalizeWatsonxBaseUrl converts Prompt Lab browser URL to ML API origin', () => {
  const normalized = normalizeWatsonxBaseUrl(
    'https://dataplatform.cloud.ibm.com/wx/prompts?context=wx&project_id=db3c1fce-8b31-44f7-827d-33ad3050c3f5'
  );
  assert.equal(normalized, 'https://us-south.ml.cloud.ibm.com');
});

test('normalizeWatsonxBaseUrl preserves direct regional ML API URLs and maps regional dataplatform URLs', () => {
  assert.equal(
    normalizeWatsonxBaseUrl('https://eu-de.ml.cloud.ibm.com/ml/v1/text/generation'),
    'https://eu-de.ml.cloud.ibm.com'
  );
  assert.equal(
    normalizeWatsonxBaseUrl('https://jp-tok.dataplatform.cloud.ibm.com/wx/prompts'),
    'https://jp-tok.ml.cloud.ibm.com'
  );
});

test('normalizeWatsonxBaseUrl blocks non-IBM or non-HTTPS hosts to prevent SSRF', () => {
  assert.throws(() => normalizeWatsonxBaseUrl('http://169.254.169.254/latest/meta-data'));
  assert.throws(() => normalizeWatsonxBaseUrl('https://evil.example.com'));
});

test('parseAndValidateKitJson extracts strict JSON even from fenced or leading-brace-stripped output', () => {
  const ctx = detectVendorContext("I sell fresh fruit in Pune's Camp area");
  const fallback = synthesizeGroundedFallbackKit(
    "I sell fresh fruit in Pune's Camp area",
    'English',
    ctx
  );

  const partialModelOutput = `\`\`\`json
{
  "vendor_summary": { "business_type": "Fresh Fruit Cart", "location": "Pune Camp", "language": "English" },
  "business_profile": { "suggested_shop_name": "Camp Morning Fruits", "google_business_bio": "Fresh fruits daily in Camp." },
  "vernacular_promo": { "stall_poster_headline": "FRESH FRUITS EVERY MORNING!" }
}
\`\`\``;

  const parsed = parseAndValidateKitJson(partialModelOutput, fallback);
  assert.ok(parsed);
  assert.equal(parsed.business_profile.suggested_shop_name, 'Camp Morning Fruits');
  assert.equal(parsed.vernacular_promo.stall_poster_headline, 'FRESH FRUITS EVERY MORNING!');
  // Missing keys fall back cleanly to grounded defaults
  assert.ok(parsed.upi_setup_guide.recommended_apps.length >= 3);
  assert.ok(parsed.govt_schemes.length >= 2);

  // Leading brace stripped (because prompt ends with `{`) + trailing model text after `}`
  const prefixedWithTrailing = `
  "vendor_summary": { "business_type": "Fresh Fruit Cart", "location": "Pune Camp", "language": "English" },
  "business_profile": { "suggested_shop_name": "Camp MG Road Fruit Corner", "google_business_bio": "Farm-fresh fruits." }
}
Note: All schemes verified from PM SVANidhi.`;
  const parsedTrailing = parseAndValidateKitJson(prefixedWithTrailing, fallback);
  assert.ok(parsedTrailing);
  assert.equal(parsedTrailing.business_profile.suggested_shop_name, 'Camp MG Road Fruit Corner');
});

test('synthesizeGroundedFallbackKit produces authentic script across all 12 supported Indian languages', () => {
  const ctx = detectVendorContext('Main Dadar station ke bahar vada pav bechta hoon');

  const hindiKit = synthesizeGroundedFallbackKit('Dadar vada pav', 'Hindi', ctx);
  assert.match(hindiKit.vernacular_promo.whatsapp_broadcast_message, /[\u0900-\u097F]/);

  const marathiKit = synthesizeGroundedFallbackKit('Dadar vada pav', 'Marathi', ctx);
  assert.match(marathiKit.vernacular_promo.whatsapp_broadcast_message, /[\u0900-\u097F]/);

  const hinglishKit = synthesizeGroundedFallbackKit('Dadar vada pav', 'Hinglish', ctx);
  assert.match(hinglishKit.vernacular_promo.whatsapp_broadcast_message, /Namaste/i);
  assert.ok(hinglishKit.govt_schemes.some((s) => /PM SVANidhi/i.test(s.name)));

  // Verify regional script coverage for newly added languages
  const scriptChecks: Array<[Parameters<typeof synthesizeGroundedFallbackKit>[1], RegExp]> = [
    ['Tamil', /[\u0B80-\u0BFF]/],
    ['Telugu', /[\u0C00-\u0C7F]/],
    ['Kannada', /[\u0C80-\u0CFF]/],
    ['Bengali', /[\u0980-\u09FF]/],
    ['Gujarati', /[\u0A80-\u0AFF]/],
    ['Malayalam', /[\u0D00-\u0D7F]/],
    ['Punjabi', /[\u0A00-\u0A7F]/],
    ['Odia', /[\u0B00-\u0B7F]/],
  ];

  for (const [lang, pattern] of scriptChecks) {
    const kit = synthesizeGroundedFallbackKit('Dadar vada pav', lang, ctx);
    assert.equal(kit.vendor_summary.language, lang);
    assert.match(
      kit.vernacular_promo.whatsapp_broadcast_message,
      pattern,
      `${lang} broadcast should use native script`
    );
    assert.match(
      kit.vernacular_promo.stall_poster_headline,
      pattern,
      `${lang} poster headline should use native script`
    );
  }
});
