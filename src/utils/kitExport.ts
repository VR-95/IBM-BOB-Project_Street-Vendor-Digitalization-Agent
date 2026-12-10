import type { SavedStarterKitRecord } from '../types/kit';

/**
 * Formats a complete Street Vendor Digital Starter Kit into a clean,
 * vendor-friendly plain-text guide suitable for saving or printing.
 */
export function formatStarterKitText(record: SavedStarterKitRecord): string {
  const { kit } = record;
  const divider = '====================================================================';
  const subDivider = '--------------------------------------------------------------------';

  const lines: string[] = [
    divider,
    'STREET VENDOR DIGITALIZATION AGENT — DIGITAL STARTER KIT',
    'Powered by IBM Granite & Cloudant',
    divider,
    `Shop Name:      ${kit.business_profile.suggested_shop_name}`,
    `Business Type:  ${kit.vendor_summary.business_type}`,
    `Location:       ${kit.vendor_summary.location}`,
    `Language:       ${kit.vendor_summary.language}`,
    `Generated On:   ${new Date(record.createdAt).toLocaleString('en-IN')}`,
    '',
    '1. BUSINESS PROFILE',
    subDivider,
    `Suggested Shop Name: ${kit.business_profile.suggested_shop_name}`,
    '',
    'Google Business Bio:',
    kit.business_profile.google_business_bio,
    '',
    'WhatsApp Business About:',
    kit.business_profile.whatsapp_about,
    '',
    '2. UPI & DIGITAL PAYMENTS SETUP',
    subDivider,
    `Recommended Apps: ${kit.upi_setup_guide.recommended_apps.join(', ')}`,
    '',
    'Step-by-Step Guide:',
    ...kit.upi_setup_guide.steps.map((step, i) => `  ${i + 1}. ${step}`),
    '',
    `Incentive Note: ${kit.upi_setup_guide.incentive_note}`,
    '',
    '3. LOCAL SEO & PLATFORMS',
    subDivider,
    'Platforms to Join:',
    ...kit.local_seo_and_platforms.platforms_to_join.map((p) => `  - ${p}`),
    '',
    `Local Search Keywords: ${kit.local_seo_and_platforms.local_search_keywords.join(' | ')}`,
    '',
    '4. PRICING & CUSTOMER ENGAGEMENT',
    subDivider,
    `Peak Rush Hours:        ${kit.pricing_and_engagement.peak_rush_hours}`,
    `Combo Offer Idea:       ${kit.pricing_and_engagement.combo_offer_idea}`,
    `Customer Retention Tip: ${kit.pricing_and_engagement.customer_retention_tip}`,
    '',
    '5. GOVERNMENT SCHEMES & REGISTRATION',
    subDivider,
    ...kit.govt_schemes.flatMap((scheme, idx) => [
      `${idx + 1}. ${scheme.name}`,
      `   Benefit:       ${scheme.benefit}`,
      `   Required Docs: ${scheme.required_docs}`,
      '',
    ]),
    '6. VERNACULAR PROMO PACK',
    subDivider,
    'WhatsApp Broadcast Message:',
    kit.vernacular_promo.whatsapp_broadcast_message,
    '',
    'Stall Poster Headline:',
    kit.vernacular_promo.stall_poster_headline,
    divider,
  ];

  return lines.join('\n');
}

export function buildDownloadFilename(shopName: string): string {
  const slug = shopName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || 'vendor'}-digital-starter-kit.txt`;
}

export function downloadStarterKitTxt(record: SavedStarterKitRecord): void {
  const text = formatStarterKitText(record);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildDownloadFilename(record.kit.business_profile.suggested_shop_name);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy selection copy for iframe environments
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
