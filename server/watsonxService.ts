import { retrieveKnowledge } from './knowledgeBase.js';
import type { LanguageOption, StarterKitPayload } from '../src/types/kit';

export const PRIMARY_GRANITE_MODEL = 'ibm/granite-3-8b-instruct';
export const FALLBACK_GRANITE_MODEL = 'ibm/granite-4-h-small';
const IAM_TOKEN_URL = 'https://iam.cloud.ibm.com/identity/token';
const WATSONX_API_VERSION = '2024-05-31';

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
  apiKeyFingerprint: string;
}

let cachedIamToken: CachedToken | null = null;

/**
 * Normalizes a configured WATSONX_URL to a safe IBM Cloud watsonx.ai ML API origin.
 * Handles both ML API URLs (https://us-south.ml.cloud.ibm.com) and watsonx.ai Prompt Lab
 * browser URLs (https://dataplatform.cloud.ibm.com/wx/prompts?context=wx&project_id=...).
 * Validates hostname against an IBM Cloud allowlist to prevent SSRF.
 */
export function normalizeWatsonxBaseUrl(rawUrl?: string): string {
  const defaultOrigin = 'https://us-south.ml.cloud.ibm.com';
  if (!rawUrl || !rawUrl.trim()) {
    return defaultOrigin;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Invalid WATSONX_URL format');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('WATSONX_URL must use https');
  }

  const host = parsed.hostname.toLowerCase();

  if (/^[a-z0-9-]+\.ml\.cloud\.ibm\.com$/.test(host)) {
    return `https://${host}`;
  }

  if (host === 'dataplatform.cloud.ibm.com') {
    return 'https://us-south.ml.cloud.ibm.com';
  }

  const regionalDataPlatform = host.match(/^([a-z]{2}-[a-z]+)\.dataplatform\.cloud\.ibm\.com$/);
  if (regionalDataPlatform) {
    return `https://${regionalDataPlatform[1]}.ml.cloud.ibm.com`;
  }

  throw new Error('WATSONX_URL must point to an official IBM Cloud watsonx.ai host');
}

function getApiKeyFingerprint(apiKey: string): string {
  return `${apiKey.length}:${apiKey.slice(0, 4)}:${apiKey.slice(-4)}`;
}

/**
 * Exchanges an IBM Cloud API key for a short-lived IAM Bearer token with in-memory caching.
 */
export async function getIamBearerToken(apiKey: string): Promise<string> {
  const now = Date.now();
  const fingerprint = getApiKeyFingerprint(apiKey);
  if (
    cachedIamToken &&
    cachedIamToken.apiKeyFingerprint === fingerprint &&
    cachedIamToken.expiresAtMs - 60_000 > now
  ) {
    return cachedIamToken.accessToken;
  }

  const body = new URLSearchParams({
    grant_type: 'urn:ibm:params:oauth:grant-type:apikey',
    apikey: apiKey,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(IAM_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: body.toString(),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`IBM IAM token exchange failed with status ${response.status}`);
    }

    const data = (await response.json()) as {
      access_token?: string;
      expires_in?: number;
      expiration?: number;
    };

    if (!data.access_token) {
      throw new Error('IBM IAM response did not include an access_token');
    }

    const expiresAtMs = data.expiration
      ? data.expiration * 1000
      : now + (data.expires_in ?? 3600) * 1000;

    cachedIamToken = {
      accessToken: data.access_token,
      expiresAtMs,
      apiKeyFingerprint: fingerprint,
    };

    return data.access_token;
  } finally {
    clearTimeout(timer);
  }
}

interface RetrievedChunk {
  id: string;
  category: string;
  title: string;
  content: string;
}

interface DetectedContext {
  businessType: string;
  businessCategory: string;
  location: string;
  city: string;
  isFoodVendor: boolean;
}

export const LANGUAGE_DIRECTIVES: Record<LanguageOption, string> = {
  English:
    'Write all descriptions, bio, steps, tips, and promo messages in clear, simple Indian English suitable for street vendors. Do not mix in Hindi script.',
  Hindi:
    'Write google_business_bio, whatsapp_about, combo_offer_idea, customer_retention_tip, and vernacular_promo (whatsapp_broadcast_message and stall_poster_headline) in natural Hindi (Devanagari script). Keep official scheme/app names clear.',
  Marathi:
    'Write google_business_bio, whatsapp_about, combo_offer_idea, customer_retention_tip, and vernacular_promo (whatsapp_broadcast_message and stall_poster_headline) in natural Marathi (Devanagari script). Keep official scheme/app names clear.',
  Hinglish:
    'Write google_business_bio, whatsapp_about, combo_offer_idea, customer_retention_tip, and vernacular_promo in friendly everyday Hinglish (Hindi in Roman script, e.g., "Garam vada pav aur cutting chai sirf ₹40 mein!").',
  Tamil:
    'Write google_business_bio, whatsapp_about, combo_offer_idea, customer_retention_tip, and vernacular_promo in natural Tamil (Tamil script — தமிழ்). Keep official scheme/app names clear.',
  Telugu:
    'Write google_business_bio, whatsapp_about, combo_offer_idea, customer_retention_tip, and vernacular_promo in natural Telugu (Telugu script — తెలుగు). Keep official scheme/app names clear.',
  Kannada:
    'Write google_business_bio, whatsapp_about, combo_offer_idea, customer_retention_tip, and vernacular_promo in natural Kannada (Kannada script — ಕನ್ನಡ). Keep official scheme/app names clear.',
  Bengali:
    'Write google_business_bio, whatsapp_about, combo_offer_idea, customer_retention_tip, and vernacular_promo in natural Bengali (Bengali script — বাংলা). Keep official scheme/app names clear.',
  Gujarati:
    'Write google_business_bio, whatsapp_about, combo_offer_idea, customer_retention_tip, and vernacular_promo in natural Gujarati (Gujarati script — ગુજરાતી). Keep official scheme/app names clear.',
  Malayalam:
    'Write google_business_bio, whatsapp_about, combo_offer_idea, customer_retention_tip, and vernacular_promo in natural Malayalam (Malayalam script — മലയാളം). Keep official scheme/app names clear.',
  Punjabi:
    'Write google_business_bio, whatsapp_about, combo_offer_idea, customer_retention_tip, and vernacular_promo in natural Punjabi (Gurmukhi script — ਪੰਜਾਬੀ). Keep official scheme/app names clear.',
  Odia:
    'Write google_business_bio, whatsapp_about, combo_offer_idea, customer_retention_tip, and vernacular_promo in natural Odia (Odia script — ଓଡ଼ିଆ). Keep official scheme/app names clear.',
};

/**
 * Builds the RAG-grounded prompt for IBM Granite models enforcing strict JSON output.
 */
export function buildGranitePrompt(
  query: string,
  language: LanguageOption,
  chunks: RetrievedChunk[]
): string {
  const contextBlock = chunks
    .map((chunk, idx) => `[${idx + 1}] ${chunk.title}\n${chunk.content}`)
    .join('\n\n');

  return `<|start_of_role|>system<|end_of_role|>
You are "Vyapar Saathi AI", an expert street vendor digitalization advisor helping Indian street vendors, cart owners, and micro-entrepreneurs get digital payments, local online visibility, and government scheme benefits.

Use ONLY the grounded reference knowledge below combined with the vendor's query. Do NOT hallucinate non-existent government schemes or fake fees.
${LANGUAGE_DIRECTIVES[language]}

You MUST respond with ONLY a single valid JSON object matching this exact schema (no markdown code fences, no extra prose before or after the JSON):
{
  "vendor_summary": {
    "business_type": "string",
    "location": "string",
    "language": "${language}"
  },
  "business_profile": {
    "suggested_shop_name": "string",
    "google_business_bio": "string",
    "whatsapp_about": "string"
  },
  "upi_setup_guide": {
    "recommended_apps": ["string"],
    "steps": ["string"],
    "incentive_note": "string"
  },
  "local_seo_and_platforms": {
    "platforms_to_join": ["string"],
    "local_search_keywords": ["string"]
  },
  "pricing_and_engagement": {
    "peak_rush_hours": "string",
    "combo_offer_idea": "string",
    "customer_retention_tip": "string"
  },
  "govt_schemes": [
    {
      "name": "string",
      "benefit": "string",
      "required_docs": "string"
    }
  ],
  "vernacular_promo": {
    "whatsapp_broadcast_message": "string",
    "stall_poster_headline": "string"
  }
}

GROUNDED KNOWLEDGE BASE:
${contextBlock}
<|end_of_text|>
<|start_of_role|>user<|end_of_role|>
Vendor description: "${query.replace(/"/g, "'")}"
Preferred output language: ${language}

Generate the complete Digital Starter Kit JSON now.
<|end_of_text|>
<|start_of_role|>assistant<|end_of_role|>
{`;
}

function asNonEmptyString(value: unknown, fallback: string): string {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim();
  }
  return fallback;
}

function asNonEmptyStringArray(value: unknown, fallback: string[]): string[] {
  if (Array.isArray(value)) {
    const cleaned = value
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((item) => item.trim());
    if (cleaned.length > 0) {
      return cleaned;
    }
  }
  return fallback;
}

function extractBalancedJsonObject(input: string): string | null {
  const start = input.indexOf('{');
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < input.length; i++) {
    const ch = input[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return input.slice(start, i + 1);
      }
    }
  }

  return null;
}

/**
 * Extracts and validates the strict StarterKitPayload JSON object from model output,
 * filling any missing or malformed keys from the RAG-grounded fallback kit.
 */
export function parseAndValidateKitJson(
  rawModelOutput: string,
  fallback: StarterKitPayload
): StarterKitPayload | null {
  const trimmed = rawModelOutput.trim();
  const stripped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const candidateTexts: string[] = [];
  const withLeadingBrace = stripped.startsWith('{') ? stripped : `{${stripped}`;

  const balancedFromPrefixed = extractBalancedJsonObject(withLeadingBrace);
  if (balancedFromPrefixed) {
    candidateTexts.push(balancedFromPrefixed);
  }
  const balancedFromRaw = extractBalancedJsonObject(stripped);
  if (balancedFromRaw && balancedFromRaw !== balancedFromPrefixed) {
    candidateTexts.push(balancedFromRaw);
  }

  candidateTexts.push(withLeadingBrace, stripped);

  const firstBrace = withLeadingBrace.indexOf('{');
  const lastBrace = withLeadingBrace.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    candidateTexts.push(withLeadingBrace.slice(firstBrace, lastBrace + 1));
  }

  let parsed: Record<string, unknown> | null = null;
  for (const candidate of candidateTexts) {
    try {
      const obj = JSON.parse(candidate);
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        parsed = obj as Record<string, unknown>;
        break;
      }
    } catch {
      // try next candidate
    }
  }

  if (!parsed) {
    return null;
  }

  const vs = (parsed.vendor_summary ?? {}) as Record<string, unknown>;
  const bp = (parsed.business_profile ?? {}) as Record<string, unknown>;
  const upi = (parsed.upi_setup_guide ?? {}) as Record<string, unknown>;
  const seo = (parsed.local_seo_and_platforms ?? {}) as Record<string, unknown>;
  const pe = (parsed.pricing_and_engagement ?? {}) as Record<string, unknown>;
  const vp = (parsed.vernacular_promo ?? {}) as Record<string, unknown>;

  let schemes = fallback.govt_schemes;
  if (Array.isArray(parsed.govt_schemes)) {
    const validSchemes = parsed.govt_schemes
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => {
        const fb = fallback.govt_schemes[idx] ?? fallback.govt_schemes[0];
        return {
          name: asNonEmptyString(item.name, fb.name),
          benefit: asNonEmptyString(item.benefit, fb.benefit),
          required_docs: asNonEmptyString(item.required_docs, fb.required_docs),
        };
      });
    if (validSchemes.length > 0) {
      schemes = validSchemes;
    }
  }

  return {
    vendor_summary: {
      business_type: asNonEmptyString(vs.business_type, fallback.vendor_summary.business_type),
      location: asNonEmptyString(vs.location, fallback.vendor_summary.location),
      language: asNonEmptyString(vs.language, fallback.vendor_summary.language),
    },
    business_profile: {
      suggested_shop_name: asNonEmptyString(
        bp.suggested_shop_name,
        fallback.business_profile.suggested_shop_name
      ),
      google_business_bio: asNonEmptyString(
        bp.google_business_bio,
        fallback.business_profile.google_business_bio
      ),
      whatsapp_about: asNonEmptyString(bp.whatsapp_about, fallback.business_profile.whatsapp_about),
    },
    upi_setup_guide: {
      recommended_apps: asNonEmptyStringArray(
        upi.recommended_apps,
        fallback.upi_setup_guide.recommended_apps
      ),
      steps: asNonEmptyStringArray(upi.steps, fallback.upi_setup_guide.steps),
      incentive_note: asNonEmptyString(upi.incentive_note, fallback.upi_setup_guide.incentive_note),
    },
    local_seo_and_platforms: {
      platforms_to_join: asNonEmptyStringArray(
        seo.platforms_to_join,
        fallback.local_seo_and_platforms.platforms_to_join
      ),
      local_search_keywords: asNonEmptyStringArray(
        seo.local_search_keywords,
        fallback.local_seo_and_platforms.local_search_keywords
      ),
    },
    pricing_and_engagement: {
      peak_rush_hours: asNonEmptyString(
        pe.peak_rush_hours,
        fallback.pricing_and_engagement.peak_rush_hours
      ),
      combo_offer_idea: asNonEmptyString(
        pe.combo_offer_idea,
        fallback.pricing_and_engagement.combo_offer_idea
      ),
      customer_retention_tip: asNonEmptyString(
        pe.customer_retention_tip,
        fallback.pricing_and_engagement.customer_retention_tip
      ),
    },
    govt_schemes: schemes,
    vernacular_promo: {
      whatsapp_broadcast_message: asNonEmptyString(
        vp.whatsapp_broadcast_message,
        fallback.vernacular_promo.whatsapp_broadcast_message
      ),
      stall_poster_headline: asNonEmptyString(
        vp.stall_poster_headline,
        fallback.vernacular_promo.stall_poster_headline
      ),
    },
  };
}

/**
 * Builds localized copy across all 12 supported Indian languages for fallback & schema safety.
 */
function buildLocalizedCopy(
  language: LanguageOption,
  shopName: string,
  location: string,
  shortLoc: string,
  itemNounEn: string,
  comboEn: string
) {
  const templates: Record<
    LanguageOption,
    {
      bio: string;
      whatsappAbout: string;
      combo: string;
      retention: string;
      broadcast: string;
      poster: string;
    }
  > = {
    English: {
      bio: `Trusted street stall in ${location} offering ${itemNounEn} fresh every day. Fast Zero-MDR UPI payments (GPay, PhonePe, Paytm) accepted and WhatsApp pre-orders welcome.`,
      whatsappAbout: `Fresh daily at ${shortLoc} | UPI Accepted | Message for today's rates & quick pickup`,
      combo: comboEn,
      retention:
        'Add regular buyers to a WhatsApp Broadcast List (not a group) to send one 7:30 AM fresh-arrival update, and offer ₹20 off on their 6th UPI visit.',
      broadcast: `Good morning from ${shopName} (${shortLoc})! Today's fresh stock of ${itemNounEn} is ready. Reply with your order for quick pickup — Zero-fee UPI accepted!`,
      poster: `FRESH DAILY AT ${shortLoc.toUpperCase()} — SCAN UPI & SAVE ON TODAY'S COMBO!`,
    },
    Hindi: {
      bio: `${location} में भरोसेमंद ${shopName} — रोज़ाना ताजा और किफायती स्टॉक। आसान UPI पेमेंट (GPay, PhonePe, Paytm) और व्हाट्सएप प्री-ऑर्डर उपलब्ध।`,
      whatsappAbout: `${shortLoc} पर रोज़ ताजा स्टॉक | UPI उपलब्ध | आज के रेट और ऑर्डर के लिए मैसेज करें`,
      combo: `भीड़ के समय ₹40–₹150 का बचत कॉम्बो पैक चलाएं और तुरंत UPI स्कैन से पेमेंट लें। (${comboEn})`,
      retention:
        'नियमित ग्राहकों को व्हाट्सएप ब्रॉडकास्ट लिस्ट में जोड़ें, सुबह 7:30 बजे ताजे स्टॉक का फोटो भेजें और 6वीं UPI खरीद पर ₹20 छूट दें।',
      broadcast: `नमस्ते! ${shopName} (${shortLoc}) पर आज का ताजा स्टॉक आ गया है। जल्दी पिकअप के लिए अभी रिप्लाई करें — GPay, PhonePe और Paytm UPI उपलब्ध है!`,
      poster: `रोज़ ताजा, भरोसेमंद गुणवत्ता — ${shortLoc} पर UPI स्कैन करें और कॉम्बो ऑफर पाएं!`,
    },
    Marathi: {
      bio: `${location} मधील विश्वासार्ह ${shopName} — दररोज ताजा व दर्जेदार माल. झटपट UPI पेमेंट (GPay, PhonePe, Paytm) आणि WhatsApp प्री-ऑर्डर उपलब्ध.`,
      whatsappAbout: `${shortLoc} येथे दररोज ताजा माल | UPI स्वीकारले जाते | आजच्या दरांसाठी मेसेज करा`,
      combo: `गर्दीच्या वेळेत झटपट बचत कॉम्बो ऑफर ठेवा आणि UPI स्कॅन काउंटर लावा. (${comboEn})`,
      retention:
        'नियमित ग्राहकांना WhatsApp ब्रॉडकास्ट लिस्टमध्ये जोडा, सकाळी 7:30 वाजता ताज्या मालाचा फोटो पाठवा आणि 6व्या UPI खरेदीवर ₹20 सवलत द्या.',
      broadcast: `नमस्कार! ${shopName} (${shortLoc}) येथे आजचा ताजा स्टॉक तयार आहे. झटपट ऑर्डरसाठी आताच रिप्लाय करा — GPay, PhonePe, Paytm UPI उपलब्ध!`,
      poster: `दररोज ताजे आणि दर्जेदार — ${shortLoc} येथे झटपट UPI स्कॅन करा, कॉम्बो ऑफर मिळवा!`,
    },
    Hinglish: {
      bio: `${location} ka trusted ${shopName} — rozana fresh quality aur best rates. Fast UPI (GPay, PhonePe, Paytm) accepted aur WhatsApp pre-order available!`,
      whatsappAbout: `${shortLoc} par roz fresh stock | UPI Accepted | Aaj ke rate aur quick order ke liye message karein`,
      combo: `Rush hour mein value combo offer chalayein aur 30-second UPI QR checkout dein. (${comboEn})`,
      retention:
        'Regular customers ko WhatsApp Broadcast List mein add karein, roz subah 7:30 baje fresh stock photo bhejein, aur 6th UPI visit par ₹20 off dein.',
      broadcast: `Namaste! ${shopName} (${shortLoc}) par aaj ka fresh stock ready hai! Fast pickup ke liye abhi reply karein — GPay, PhonePe, Paytm UPI accepted!`,
      poster: `TAZA HAR ROZ • ${shortLoc.toUpperCase()} SPECIAL COMBO • FAST UPI SCAN!`,
    },
    Tamil: {
      bio: `${location} பகுதியில் நம்பகமான ${shopName} — தினமும் புதிய தரம் மற்றும் நியாயமான விலை. GPay, PhonePe, Paytm UPI மற்றும் WhatsApp முன்பதிவு வசதி உண்டு.`,
      whatsappAbout: `${shortLoc} தினசரி புதிய பொருட்கள் | UPI ஏற்கப்படும் | ஆர்டருக்கு மெசேஜ் செய்யவும்`,
      combo: `காலை மற்றும் மாலை கூட்ட நேரத்தில் சிறப்பு காம்போ ஆஃபர் வழங்குங்கள். (${comboEn})`,
      retention:
        'வழக்கமான வாடிக்கையாளர்களை WhatsApp Broadcast பட்டியலில் சேர்த்து காலை 7:30 மணிக்கு புதிய ஸ்டாக் தகவல் அனுப்பி, 6வது UPI வாங்குதலில் ₹20 தள்ளுபடி வழங்குங்கள்.',
      broadcast: `வணக்கம்! ${shopName} (${shortLoc}) கடையில் இன்றைய புதிய ஸ்டாக் தயாராக உள்ளது. உடனடி ஆர்டருக்கு இப்போதே பதில் அனுப்பவும் — GPay, PhonePe, Paytm UPI ஏற்கப்படும்!`,
      poster: `தினமும் புதியது • ${shortLoc} சிறப்பு காம்போ • உடனடி UPI ஸ்கேன்!`,
    },
    Telugu: {
      bio: `${location} లో నమ్మకమైన ${shopName} — ప్రతిరోజూ తాజా నాణ్యత మరియు సరసమైన ధరలు. GPay, PhonePe, Paytm UPI మరియు WhatsApp ప్రీ-ఆర్డర్లు అందుబాటులో ఉన్నాయి.`,
      whatsappAbout: `${shortLoc} లో రోజూ తాజా స్టాక్ | UPI అంగీకరించబడుతుంది | ఆర్డర్ కోసం మెసేజ్ చేయండి`,
      combo: `రద్దీ సమయాల్లో స్పెషల్ కాంబో ఆఫర్ అందించి వేగంగా UPI చెల్లింపులు తీసుకోండి. (${comboEn})`,
      retention:
        'రెగ్యులర్ కస్టమర్లను WhatsApp Broadcast జాబితాలో చేర్చి ఉదయం 7:30 గంటలకు తాజా స్టాక్ అప్‌డేట్ పంపండి మరియు 6వ UPI కొనుగోలుపై ₹20 తగ్గింపు ఇవ్వండి.',
      broadcast: `నమస్కారం! ${shopName} (${shortLoc}) లో ఈరోజు తాజా స్టాక్ సిద్ధంగా ఉంది. త్వరగా పికప్ కోసం ఇప్పుడే రిప్లై చేయండి — GPay, PhonePe, Paytm UPI అందుబాటులో ఉంది!`,
      poster: `ప్రతిరోజూ తాజాగా • ${shortLoc} స్పెషల్ కాంబో • వేగవంతమైన UPI స్కాన్!`,
    },
    Kannada: {
      bio: `${location} ನಲ್ಲಿ ನಂಬಿಕಸ್ತ ${shopName} — ಪ್ರತಿದಿನ ತಾಜಾ ಗುಣಮಟ್ಟ ಮತ್ತು ಉತ್ತಮ ದರ. GPay, PhonePe, Paytm UPI ಹಾಗೂ WhatsApp ಮುಂಗಡ ಆರ್ಡರ್ ಲಭ್ಯವಿದೆ.`,
      whatsappAbout: `${shortLoc} ನಲ್ಲಿ ಪ್ರತಿದಿನ ತಾಜಾ ಸ್ಟಾಕ್ | UPI ಸ್ವೀಕರಿಸಲಾಗುತ್ತದೆ | ಆರ್ಡರ್‌ಗಾಗಿ ಮೆಸೇಜ್ ಮಾಡಿ`,
      combo: `ಜನದಟ್ಟಣೆಯ ಸಮಯದಲ್ಲಿ ವಿಶೇಷ ಕಾಂಬೋ ಆಫರ್ ನೀಡಿ ತ್ವರಿತ UPI ಪಾವತಿ ಸ್ವೀಕರಿಸಿ. (${comboEn})`,
      retention:
        'ನಿಯಮಿತ ಗ್ರಾಹಕರನ್ನು WhatsApp Broadcast ಪಟ್ಟಿಗೆ ಸೇರಿಸಿ ಬೆಳಿಗ್ಗೆ 7:30 ಕ್ಕೆ ತಾಜಾ ಸ್ಟಾಕ್ ಫೋಟೋ ಕಳುಹಿಸಿ ಮತ್ತು 6ನೇ UPI ಖರೀದಿಗೆ ₹20 ರಿಯಾಯಿತಿ ನೀಡಿ.',
      broadcast: `ನಮಸ್ಕಾರ! ${shopName} (${shortLoc}) ನಲ್ಲಿ ಇಂದಿನ ತಾಜಾ ಸ್ಟಾಕ್ ಸಿದ್ಧವಾಗಿದೆ. ತ್ವರಿತ ಪಿಕಪ್‌ಗಾಗಿ ಈಗಲೇ ರಿಪ್ಲೈ ಮಾಡಿ — GPay, PhonePe, Paytm UPI ಲಭ್ಯವಿದೆ!`,
      poster: `ಪ್ರತಿದಿನ ತಾಜಾ • ${shortLoc} ವಿಶೇಷ ಕಾಂಬೋ • ತ್ವರಿತ UPI ಸ್ಕ್ಯಾನ್!`,
    },
    Bengali: {
      bio: `${location}-এ বিশ্বস্ত ${shopName} — প্রতিদিন তাজা মান এবং সাশ্রয়ী দাম। দ্রুত GPay, PhonePe, Paytm UPI পেমেন্ট এবং WhatsApp প্রি-অর্ডার সুবিধা আছে।`,
      whatsappAbout: `${shortLoc}-এ প্রতিদিন তাজা স্টক | UPI গৃহীত হয় | অর্ডারের জন্য মেসেজ করুন`,
      combo: `ব্যস্ত সময়ে বিশেষ কম্বো অফার চালু করুন এবং দ্রুত UPI স্ক্যান পেমেন্ট নিন। (${comboEn})`,
      retention:
        'নিয়মিত ক্রেতাদের WhatsApp Broadcast লিস্টে যুক্ত করুন, সকাল ৭:৩০ টায় তাজা স্টকের ছবি পাঠান এবং ৬ষ্ঠ UPI কেনাকাটায় ₹২০ ছাড় দিন।',
      broadcast: `নমস্কার! ${shopName} (${shortLoc})-এ আজকের তাজা স্টক এসে গেছে। দ্রুত পিকআপের জন্য এখনই রিপ্লাই করুন — GPay, PhonePe ও Paytm UPI চালু আছে!`,
      poster: `প্রতিদিন তাজা ও সেরা মান — ${shortLoc}-এ দ্রুত UPI স্ক্যান করুন, কম্বো অফার নিন!`,
    },
    Gujarati: {
      bio: `${location} માં વિશ્વસનીય ${shopName} — દરરોજ તાજો અને ગુણવત્તાયુક્ત સ્ટોક. ઝડપી GPay, PhonePe, Paytm UPI પેમેન્ટ અને WhatsApp પ્રી-ઓર્ડર ઉપલબ્ધ છે.`,
      whatsappAbout: `${shortLoc} પર દરરોજ તાજો સ્ટોક | UPI સ્વીકારવામાં આવે છે | ઓર્ડર માટે મેસેજ કરો`,
      combo: `ભીડના સમયે ખાસ બચત કોમ્બો ઓફર રાખો અને ઝડપી UPI સ્કેન પેમેન્ટ લો. (${comboEn})`,
      retention:
        'નિયમિત ગ્રાહકોને WhatsApp Broadcast લિસ્ટમાં ઉમેરો, સવારે 7:30 વાગ્યે તાજા સ્ટોકનો ફોટો મોકલો અને 6ઠ્ઠી UPI ખરીદી પર ₹20 ડિસ્કાઉન્ટ આપો.',
      broadcast: `નમસ્તે! ${shopName} (${shortLoc}) પર આજનો તાજો સ્ટોક તૈયાર છે. ઝડપી પિકઅપ માટે હમણાં જ રિપ્લાય કરો — GPay, PhonePe અને Paytm UPI ઉપલબ્ધ છે!`,
      poster: `દરરોજ તાજું અને શ્રેષ્ઠ — ${shortLoc} પર UPI સ્કેન કરો અને કોમ્બો ઓફર મેળવો!`,
    },
    Malayalam: {
      bio: `${location} പ്രദേശത്തെ വിശ്വസ്തമായ ${shopName} — ദിവസവും പുതുമയാർന്ന ഗുണമേന്മയും മികച്ച വിലയും. GPay, PhonePe, Paytm UPI പേയ്മെന്റും WhatsApp പ്രീ-ഓർഡറും ലഭ്യമാണ്.`,
      whatsappAbout: `${shortLoc} ദിവസേന പുതിയ സ്റ്റോക്ക് | UPI സ്വീകരിക്കുന്നു | ഓർഡറിന് മെസ്സേജ് ചെയ്യുക`,
      combo: `തിരക്കുള്ള സമയങ്ങളിൽ ആകർഷകമായ കോംബോ ഓഫർ നൽകി വേഗത്തിൽ UPI പേയ്മെന്റ് സ്വീകരിക്കുക. (${comboEn})`,
      retention:
        'സ്ഥിരം ഉപഭോക്താക്കളെ WhatsApp Broadcast ലിസ്റ്റിൽ ചേർത്ത് രാവിലെ 7:30-ന് പുതിയ സ്റ്റോക്ക് അറിയിക്കുക, 6-ാമത്തെ UPI വാങ്ങലിൽ ₹20 കിഴിവ് നൽകുക.',
      broadcast: `നമസ്കാരം! ${shopName} (${shortLoc}) സ്റ്റാളിൽ ഇന്നത്തെ പുതിയ സ്റ്റോക്ക് തയ്യാറാണ്. വേഗത്തിൽ പിക്കപ്പ് ചെയ്യാൻ ഇപ്പോൾ മറുപടി നൽകൂ — GPay, PhonePe, Paytm UPI ലഭ്യമാണ്!`,
      poster: `ദിവസവും പുതുമ • ${shortLoc} സ്പെഷ്യൽ കോംബോ • വേഗത്തിലുള്ള UPI സ്കാൻ!`,
    },
    Punjabi: {
      bio: `${location} ਵਿੱਚ ਭਰੋਸੇਮੰਦ ${shopName} — ਰੋਜ਼ਾਨਾ ਤਾਜ਼ਾ ਸਮਾਨ ਅਤੇ ਵਧੀਆ ਰੇਟ। ਤੇਜ਼ GPay, PhonePe, Paytm UPI ਭੁਗਤਾਨ ਅਤੇ WhatsApp ਪ੍ਰੀ-ਆਰਡਰ ਉਪਲਬਧ ਹਨ।`,
      whatsappAbout: `${shortLoc} 'ਤੇ ਰੋਜ਼ ਤਾਜ਼ਾ ਸਟਾਕ | UPI ਮਨਜ਼ੂਰ ਹੈ | ਆਰਡਰ ਲਈ ਮੈਸੇਜ ਕਰੋ`,
      combo: `ਭੀੜ ਦੇ ਸਮੇਂ ਖ਼ਾਸ ਬਚਤ ਕੌਂਬੋ ਆਫ਼ਰ ਚਲਾਓ ਅਤੇ ਤੇਜ਼ UPI ਸਕੈਨ ਭੁਗਤਾਨ ਲਓ। (${comboEn})`,
      retention:
        'ਰੋਜ਼ਾਨਾ ਗਾਹਕਾਂ ਨੂੰ WhatsApp Broadcast ਲਿਸਟ ਵਿੱਚ ਸ਼ਾਮਲ ਕਰੋ, ਸਵੇਰੇ 7:30 ਵਜੇ ਤਾਜ਼ੇ ਸਟਾਕ ਦੀ ਫੋਟੋ ਭੇਜੋ ਅਤੇ 6ਵੀਂ UPI ਖਰੀਦ \'ਤੇ ₹20 ਛੂਟ ਦਿਓ।',
      broadcast: `ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ${shopName} (${shortLoc}) 'ਤੇ ਅੱਜ ਦਾ ਤਾਜ਼ਾ ਸਟਾਕ ਤਿਆਰ ਹੈ। ਜਲਦੀ ਪਿਕਅੱਪ ਲਈ ਹੁਣੇ ਰਿਪਲਾਈ ਕਰੋ — GPay, PhonePe ਅਤੇ Paytm UPI ਚੱਲਦਾ ਹੈ!`,
      poster: `ਰੋਜ਼ਾਨਾ ਤਾਜ਼ਾ ਤੇ ਵਧੀਆ — ${shortLoc} 'ਤੇ UPI ਸਕੈਨ ਕਰੋ ਤੇ ਕੌਂਬੋ ਆਫ਼ਰ ਪਾਓ!`,
    },
    Odia: {
      bio: `${location} ରେ ବିଶ୍ୱସ୍ତ ${shopName} — ପ୍ରତିଦିନ ତାଜା ଗୁଣବତ୍ତା ଓ ସୁଲଭ ଦର। ଦ୍ରୁତ GPay, PhonePe, Paytm UPI ପେମେଣ୍ଟ ଏବଂ WhatsApp ପ୍ରି-ଅର୍ଡର ଉପଲବ୍ଧ।`,
      whatsappAbout: `${shortLoc} ରେ ପ୍ରତିଦିନ ତାଜା ଷ୍ଟକ୍ | UPI ଗ୍ରହଣ କରାଯାଏ | ଅର୍ଡର ପାଇଁ ମେସେଜ୍ କରନ୍ତୁ`,
      combo: `ଭିଡ଼ ସମୟରେ ସ୍ୱତନ୍ତ୍ର କମ୍ବୋ ଅଫର ରଖନ୍ତୁ ଏବଂ ତୁରନ୍ତ UPI ସ୍କାନ୍ ପେମେଣ୍ଟ ନିଅନ୍ତୁ। (${comboEn})`,
      retention:
        'ନିୟମିତ ଗ୍ରାହକଙ୍କୁ WhatsApp Broadcast ତାଲିକାରେ ଯୋଡ଼ନ୍ତୁ, ସକାଳ 7:30 ରେ ତାଜା ଷ୍ଟକ୍ ଫଟୋ ପଠାନ୍ତୁ ଏବଂ 6ଷ୍ଠ UPI କ୍ରୟରେ ₹20 ରିହାତି ଦିଅନ୍ତୁ।',
      broadcast: `ନମସ୍କାର! ${shopName} (${shortLoc}) ରେ ଆଜିର ତାଜା ଷ୍ଟକ୍ ପ୍ରସ୍ତୁତ ଅଛି। ଶୀଘ୍ର ପିକଅପ୍ ପାଇଁ ଏବେ ରିପ୍ଲାଇ କରନ୍ତୁ — GPay, PhonePe ଓ Paytm UPI ଉପଲବ୍ଧ!`,
      poster: `ପ୍ରତିଦିନ ତାଜା ଓ ଉତ୍ତମ — ${shortLoc} ରେ UPI ସ୍କାନ୍ କରନ୍ତୁ, କମ୍ବୋ ଅଫର ପାଆନ୍ତୁ!`,
    },
  };

  return templates[language] ?? templates.English;
}

/**
 * Deterministic RAG-grounded Starter Kit synthesizer used both as schema fallback
 * and when IBM watsonx.ai credentials are not configured in the runtime environment.
 */
export function synthesizeGroundedFallbackKit(
  _query: string,
  language: LanguageOption,
  context: DetectedContext
): StarterKitPayload {
  const { businessType, businessCategory, location, city, isFoodVendor } = context;
  const shortLoc = location.split(',')[0].trim();

  const shopMeta = (() => {
    switch (businessCategory) {
      case 'produce':
        return {
          shopName: `${shortLoc} Fresh Harvest Fruit Stall`,
          itemNounEn: 'farm-fresh seasonal fruits & ready-to-eat fruit bowls',
          comboEn:
            'Offer a ₹150 "Family Fresh Fruit Basket" (6 bananas + 2 pomegranates + 2 apples) and ₹60 office cut-fruit cups during morning rush.',
          platforms: [
            'Google Business Profile (Maps Pin)',
            'WhatsApp Business Catalog',
            'ONDC via Mystore Seller App',
            'PhonePe Pincode (Hyperlocal)',
          ],
          keywords: [
            `fresh fruits near ${shortLoc}`,
            `seasonal fruit stall ${city}`,
            `cut fruit bowl ${shortLoc}`,
            `UPI fruit vendor ${shortLoc}`,
            `morning fruit market ${city}`,
          ],
        };
      case 'street_food':
        return {
          shopName: `${shortLoc} Express Garam Vada Pav & Snacks`,
          itemNounEn: 'hot crispy vada pav, dry garlic chutney, and masala cutting chai',
          comboEn:
            'Run a ₹40 "Commuter Express Combo" (2 hot Vada Pav + extra fried green chillies + 1 Cutting Chai) with 30-second UPI QR express checkout.',
          platforms: [
            'Google Business Profile (Street Food)',
            'ONDC Food via Magicpin',
            'WhatsApp Business Quick-Order Menu',
            'Zomato / Swiggy Street Food Discovery',
          ],
          keywords: [
            `best vada pav near ${shortLoc}`,
            `hot snacks ${shortLoc} ${city}`,
            `street food near ${shortLoc}`,
            `quick breakfast ${shortLoc}`,
            `evening chai snacks ${city}`,
          ],
        };
      case 'flowers':
        return {
          shopName: `Shree ${shortLoc} Fresh Flowers & Puja Garlands`,
          itemNounEn: 'fresh marigold garlands, hibiscus puja thalis, and jasmine gajras',
          comboEn:
            'Pre-pack ₹31 "Daily Darshan Puja Pack" (marigold garland + hibiscus + tulsi/durva) and ₹101 "Tuesday & Festival Toran Combo" for quick temple entry.',
          platforms: [
            'Google Business Profile (Florist)',
            'WhatsApp Business Festival Pre-Orders',
            'ONDC via Mystore (Local Flowers)',
            'Justdial Local Florist Listing',
          ],
          keywords: [
            `fresh puja flowers near ${shortLoc}`,
            `marigold garland shop ${shortLoc}`,
            `temple flower stall ${city}`,
            `festival toran ${shortLoc}`,
            `morning gajra flowers ${city}`,
          ],
        };
      default:
        return {
          shopName: `${shortLoc} Daily Needs & Local Stall`,
          itemNounEn: `fresh quality ${businessType.toLowerCase()} essentials`,
          comboEn:
            'Create a ₹99 "Value Saver Bundle" combining your top 2 fast-moving items with ₹10 instant savings on UPI payments.',
          platforms: [
            'Google Business Profile (Local Store)',
            'WhatsApp Business Catalog',
            'ONDC via Mystore Seller App',
            'PhonePe Business Nearby Discovery',
          ],
          keywords: [
            `${businessType.toLowerCase()} near ${shortLoc}`,
            `local stall ${shortLoc} ${city}`,
            `UPI accepted shop ${shortLoc}`,
            `best street vendor ${city}`,
          ],
        };
    }
  })();

  const peakRushHours = (() => {
    if (city === 'Pune') {
      return '7:30 AM – 10:30 AM (morning walkers & office commuters) and 5:30 PM – 9:30 PM (Camp/MG Road evening shopping rush).';
    }
    if (city === 'Mumbai') {
      return businessCategory === 'flowers'
        ? '5:30 AM – 10:30 AM (morning temple darshan & Tuesday/Chaturthi rush) and 5:30 PM – 8:30 PM (evening aarti crowd).'
        : '7:30 AM – 11:00 AM (local train office rush) and 5:00 PM – 9:30 PM (evening return commuter rush around station exits).';
    }
    if (city === 'Delhi') {
      return '12:00 PM – 3:30 PM (midday college & market shoppers) and 5:00 PM – 9:00 PM (evening bazaar & weekend crowd).';
    }
    if (city === 'Bengaluru') {
      return '8:00 AM – 10:30 AM (IT commuter breakfast & errands) and 4:30 PM – 8:30 PM (evening tech-corridor snack & produce rush).';
    }
    return '7:30 AM – 10:30 AM (morning fresh-stock & commuter rush) and 5:00 PM – 9:00 PM (evening neighborhood & market footfall).';
  })();

  const localized = buildLocalizedCopy(
    language,
    shopMeta.shopName,
    location,
    shortLoc,
    shopMeta.itemNounEn,
    shopMeta.comboEn
  );

  const schemes = [
    {
      name: 'PM SVANidhi (Street Vendor Micro-Credit)',
      benefit:
        'Collateral-free working capital loans in 3 tranches (₹10,000 → ₹20,000 → ₹50,000), 7% annual interest subsidy via DBT, and up to ₹1,200/year digital UPI cashback.',
      required_docs:
        'Aadhaar Card, Aadhaar-linked mobile number, Bank Passbook, and Certificate of Vending (CoV) or Letter of Recommendation (LoR) from Municipal/ULB office.',
    },
    {
      name: 'Udyam Assist Platform (UAP) MSME Registration',
      benefit:
        'Free official MSME digital certificate for non-GST street vendors; unlocks Priority Sector bank credit, Mudra Shishu loans (up to ₹50,000), and ONDC seller verification.',
      required_docs:
        'Aadhaar Card, active savings bank account details, and mobile number (via CSC or bank).',
    },
  ];

  if (isFoodVendor) {
    schemes.push({
      name: 'FSSAI Basic Registration (Petty Food Vendor)',
      benefit:
        'Official 14-digit food hygiene registration at just ₹100/year (for turnover under ₹12 lakh); boosts customer trust and enables ONDC / Magicpin food delivery.',
      required_docs:
        'Aadhaar or Voter ID, 1 passport photo, and self-declaration of stall location on FoSCoS portal.',
    });
  } else {
    schemes.push({
      name: 'SVANidhi se Samriddhi (PMSBY & PMJJBY)',
      benefit:
        'Low-cost family protection: ₹2 lakh accidental cover at ₹20/year (PMSBY) and ₹2 lakh life cover at ₹436/year (PMJJBY) linked to your vendor profile.',
      required_docs:
        'Aadhaar Card, savings bank account with auto-debit consent, and family Ration Card (if available).',
    });
  }

  return {
    vendor_summary: {
      business_type: businessType,
      location,
      language,
    },
    business_profile: {
      suggested_shop_name: shopMeta.shopName,
      google_business_bio: localized.bio,
      whatsapp_about: localized.whatsappAbout,
    },
    upi_setup_guide: {
      recommended_apps: ['Google Pay for Business', 'PhonePe Business', 'Paytm for Business'],
      steps: [
        'Download Google Pay for Business or PhonePe Business using your Aadhaar-linked mobile number.',
        `Enter "${shopMeta.shopName}" with your exact ${shortLoc} street landmark and choose your stall category.`,
        'Link your savings bank account (verified instantly with a ₹1 test deposit) and complete Aadhaar/PAN e-KYC.',
        'Print and laminate your static QR standee at eye level on the stall edge; optionally add a voice SmartSpeaker to prevent fake payment screenshots.',
        'Link your merchant UPI ID to your PM SVANidhi profile to automatically earn monthly digital transaction cashback.',
      ],
      incentive_note:
        'Zero MDR (0% transaction fee) on all UPI payments plus up to ₹1,200/year (₹100/month) digital cashback under PM SVANidhi.',
    },
    local_seo_and_platforms: {
      platforms_to_join: shopMeta.platforms,
      local_search_keywords: shopMeta.keywords,
    },
    pricing_and_engagement: {
      peak_rush_hours: peakRushHours,
      combo_offer_idea: localized.combo,
      customer_retention_tip: localized.retention,
    },
    govt_schemes: schemes,
    vernacular_promo: {
      whatsapp_broadcast_message: localized.broadcast,
      stall_poster_headline: localized.poster,
    },
  };
}

async function callWatsonxGeneration(params: {
  baseUrl: string;
  bearerToken: string;
  projectId: string;
  modelId: string;
  prompt: string;
}): Promise<string> {
  const endpoint = `${params.baseUrl}/ml/v1/text/generation?version=${WATSONX_API_VERSION}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 35_000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.bearerToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        model_id: params.modelId,
        project_id: params.projectId,
        input: params.prompt,
        parameters: {
          decoding_method: 'greedy',
          max_new_tokens: 1800,
          min_new_tokens: 150,
          repetition_penalty: 1.05,
          stop_sequences: ['<|end_of_text|>'],
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(
        `watsonx.ai generation failed (${response.status}) for ${params.modelId}: ${errText.slice(0, 180)}`
      );
    }

    const data = (await response.json()) as {
      results?: Array<{ generated_text?: string }>;
    };

    const generatedText = data.results?.[0]?.generated_text;
    if (!generatedText) {
      throw new Error('watsonx.ai returned empty generation result');
    }

    return generatedText;
  } finally {
    clearTimeout(timer);
  }
}

export interface GenerateKitResult {
  kit: StarterKitPayload;
  source: 'watsonx' | 'local_rag_fallback';
  modelUsed: string;
  retrievedChunks: string[];
}

function normalizeGraniteModelId(rawModelId?: string): string {
  const trimmed = rawModelId?.trim();
  if (!trimmed) return PRIMARY_GRANITE_MODEL;
  if (trimmed === 'ibm-granite/granite-4.0-h-small') {
    return FALLBACK_GRANITE_MODEL;
  }
  return trimmed;
}

/**
 * Runs RAG knowledge retrieval and generates a strict JSON Starter Kit
 * via IBM watsonx.ai Granite (ibm/granite-3-8b-instruct -> ibm/granite-4-h-small fallback),
 * gracefully falling back to the deterministic RAG synthesizer if credentials are unset.
 */
export async function generateStarterKit(
  query: string,
  language: LanguageOption
): Promise<GenerateKitResult> {
  const { context, chunks } = retrieveKnowledge(query, 6);
  const retrievedChunkTitles = chunks.map((c: RetrievedChunk) => c.title);
  const groundedFallback = synthesizeGroundedFallbackKit(query, language, context);

  const apiKey = process.env.WATSONX_APIKEY?.trim();
  const projectId = process.env.WATSONX_PROJECT_ID?.trim();
  const rawUrl = process.env.WATSONX_URL?.trim();
  const configuredModel = normalizeGraniteModelId(process.env.WATSONX_MODEL_ID);

  if (!apiKey || !projectId) {
    return {
      kit: groundedFallback,
      source: 'local_rag_fallback',
      modelUsed: `${configuredModel} (RAG fallback — set WATSONX_APIKEY in Secrets)`,
      retrievedChunks: retrievedChunkTitles,
    };
  }

  try {
    const baseUrl = normalizeWatsonxBaseUrl(rawUrl);
    const bearerToken = await getIamBearerToken(apiKey);
    const prompt = buildGranitePrompt(query, language, chunks);

    const modelsToTry = Array.from(
      new Set([configuredModel, FALLBACK_GRANITE_MODEL, PRIMARY_GRANITE_MODEL])
    );

    let lastError: Error | null = null;
    for (const modelId of modelsToTry) {
      try {
        const rawText = await callWatsonxGeneration({
          baseUrl,
          bearerToken,
          projectId,
          modelId,
          prompt,
        });
        const validated = parseAndValidateKitJson(rawText, groundedFallback);
        if (validated) {
          return {
            kit: validated,
            source: 'watsonx',
            modelUsed: modelId,
            retrievedChunks: retrievedChunkTitles,
          };
        }
        lastError = new Error(`Model ${modelId} output could not be parsed as valid JSON`);
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
      }
    }

    console.warn('[watsonxService] Falling back to RAG synthesizer:', lastError?.message);
    return {
      kit: groundedFallback,
      source: 'local_rag_fallback',
      modelUsed: `${configuredModel} (RAG fallback)`,
      retrievedChunks: retrievedChunkTitles,
    };
  } catch (err) {
    console.warn(
      '[watsonxService] Unable to reach watsonx.ai, using RAG synthesizer:',
      err instanceof Error ? err.message : String(err)
    );
    return {
      kit: groundedFallback,
      source: 'local_rag_fallback',
      modelUsed: `${configuredModel} (RAG fallback)`,
      retrievedChunks: retrievedChunkTitles,
    };
  }
}

export async function checkWatsonxHealth(): Promise<{
  configured: boolean;
  reachable: boolean;
  model: string;
  detail: string;
}> {
  const apiKey = process.env.WATSONX_APIKEY?.trim();
  const projectId = process.env.WATSONX_PROJECT_ID?.trim();
  const model = process.env.WATSONX_MODEL_ID?.trim() || PRIMARY_GRANITE_MODEL;

  if (!apiKey || !projectId) {
    return {
      configured: false,
      reachable: false,
      model,
      detail: 'WATSONX_APIKEY / WATSONX_PROJECT_ID not set; RAG local synthesizer active.',
    };
  }

  try {
    const baseUrl = normalizeWatsonxBaseUrl(process.env.WATSONX_URL);
    await getIamBearerToken(apiKey);
    return {
      configured: true,
      reachable: true,
      model,
      detail: `Authenticated via IBM IAM for ${new URL(baseUrl).hostname}.`,
    };
  } catch (err) {
    return {
      configured: true,
      reachable: false,
      model,
      detail: err instanceof Error ? err.message : 'Unable to authenticate with IBM IAM.',
    };
  }
}
