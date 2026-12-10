export type LanguageOption =
  | 'English'
  | 'Hindi'
  | 'Marathi'
  | 'Hinglish'
  | 'Tamil'
  | 'Telugu'
  | 'Kannada'
  | 'Bengali'
  | 'Gujarati'
  | 'Malayalam'
  | 'Punjabi'
  | 'Odia';

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  'English',
  'Hindi',
  'Marathi',
  'Hinglish',
  'Tamil',
  'Telugu',
  'Kannada',
  'Bengali',
  'Gujarati',
  'Malayalam',
  'Punjabi',
  'Odia',
] as const;

export interface LanguageMetadata {
  value: LanguageOption;
  label: string;
  nativeLabel: string;
  speechLocale: string;
}

export const LANGUAGE_METADATA: readonly LanguageMetadata[] = [
  { value: 'English', label: 'English', nativeLabel: 'English (India)', speechLocale: 'en-IN' },
  { value: 'Hindi', label: 'Hindi', nativeLabel: 'हिन्दी', speechLocale: 'hi-IN' },
  { value: 'Marathi', label: 'Marathi', nativeLabel: 'मराठी', speechLocale: 'mr-IN' },
  { value: 'Hinglish', label: 'Hinglish', nativeLabel: 'Hindi + English', speechLocale: 'en-IN' },
  { value: 'Tamil', label: 'Tamil', nativeLabel: 'தமிழ்', speechLocale: 'ta-IN' },
  { value: 'Telugu', label: 'Telugu', nativeLabel: 'తెలుగు', speechLocale: 'te-IN' },
  { value: 'Kannada', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', speechLocale: 'kn-IN' },
  { value: 'Bengali', label: 'Bengali', nativeLabel: 'বাংলা', speechLocale: 'bn-IN' },
  { value: 'Gujarati', label: 'Gujarati', nativeLabel: 'ગુજરાતી', speechLocale: 'gu-IN' },
  { value: 'Malayalam', label: 'Malayalam', nativeLabel: 'മലയാളം', speechLocale: 'ml-IN' },
  { value: 'Punjabi', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', speechLocale: 'pa-IN' },
  { value: 'Odia', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ', speechLocale: 'or-IN' },
] as const;

export interface VendorSummary {
  business_type: string;
  location: string;
  language: string;
}

export interface BusinessProfile {
  suggested_shop_name: string;
  google_business_bio: string;
  whatsapp_about: string;
}

export interface UpiSetupGuide {
  recommended_apps: string[];
  steps: string[];
  incentive_note: string;
}

export interface LocalSeoAndPlatforms {
  platforms_to_join: string[];
  local_search_keywords: string[];
}

export interface PricingAndEngagement {
  peak_rush_hours: string;
  combo_offer_idea: string;
  customer_retention_tip: string;
}

export interface GovtScheme {
  name: string;
  benefit: string;
  required_docs: string;
}

export interface VernacularPromo {
  whatsapp_broadcast_message: string;
  stall_poster_headline: string;
}

export interface StarterKitPayload {
  vendor_summary: VendorSummary;
  business_profile: BusinessProfile;
  upi_setup_guide: UpiSetupGuide;
  local_seo_and_platforms: LocalSeoAndPlatforms;
  pricing_and_engagement: PricingAndEngagement;
  govt_schemes: GovtScheme[];
  vernacular_promo: VernacularPromo;
}

export interface SavedStarterKitRecord {
  id: string;
  _id?: string;
  query: string;
  language: LanguageOption;
  createdAt: string;
  source: 'watsonx' | 'local_rag_fallback';
  modelUsed: string;
  retrievedChunks: string[];
  ownerUid?: string;
  ownerEmail?: string;
  ownerName?: string;
  authProvider?: 'google' | 'guest';
  kit: StarterKitPayload;
}

export interface ServiceHealthItem {
  configured: boolean;
  reachable: boolean;
  detail: string;
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  timestamp: string;
  services: {
    watsonx: ServiceHealthItem & { model: string };
    cloudant: ServiceHealthItem & { database: string; docCount?: number };
  };
}
