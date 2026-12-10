/**
 * Lightweight RAG Knowledge Base for Indian Street Vendor Digitalization.
 * Covers Government Schemes, Digital Onboarding (UPI/GBP/WhatsApp/ONDC),
 * and Hyperlocal Urban Market Insights across Indian cities.
 */

export const KNOWLEDGE_BASE = [
  // --- 1. GOVERNMENT SCHEMES ---
  {
    id: 'govt-pm-svanidhi',
    category: 'govt_schemes',
    title: 'PM SVANidhi (PM Street Vendor’s AtmaNirbhar Nidhi)',
    keywords: [
      'loan',
      'scheme',
      'svanidhi',
      'govt',
      'government',
      'subsidy',
      'cashback',
      'credit',
      'capital',
      'vendor',
      'stall',
      'cart',
      'hawker',
      'fruit',
      'vada pav',
      'flower',
      'tea',
      'chai',
      'vegetable',
      'chaat',
    ],
    content:
      'PM SVANidhi provides collateral-free working capital micro-loans in 3 progressive tranches: Tranche 1 of ₹10,000 (12-month tenure), Tranche 2 of ₹20,000 (18-month tenure) on timely repayment, and Tranche 3 of ₹50,000 (36-month tenure). Vendors receive a 7% per annum interest subsidy credited quarterly via Direct Benefit Transfer (DBT), plus digital transaction cashback up to ₹1,200/year (₹100/month for eligible UPI receipts). Required documents: Aadhaar card, Aadhaar-linked active mobile number, savings bank passbook, and Certificate of Vending (CoV) or Letter of Recommendation (LoR) from the Urban Local Body (ULB) / Town Vending Committee. Apply via pmsvanidhi.mohua.gov.in or nearest CSC (Common Service Centre).',
  },
  {
    id: 'govt-udyam-assist',
    category: 'govt_schemes',
    title: 'Udyam Assist Platform (UAP) Registration',
    keywords: [
      'udyam',
      'uap',
      'msme',
      'registration',
      'certificate',
      'informal',
      'gst',
      'bank',
      'mudra',
      'ondc',
      'vendor',
      'stall',
      'business',
    ],
    content:
      'Udyam Assist Platform (UAP), run by SIDBI and the Ministry of MSME, brings informal micro-enterprises (IMEs) and street vendors who do not have GST registration into the formal MSME ecosystem at zero cost. Registration is assisted through designated agencies, public sector banks, or CSCs using Aadhaar and bank account details. Benefits include an official Udyam Assist Certificate (UAC), Priority Sector Lending (PSL) eligibility, access to Mudra Shishu loans (up to ₹50,000), and verified seller status for ONDC and digital credit lines.',
  },
  {
    id: 'govt-fssai-petty',
    category: 'govt_schemes',
    title: 'FSSAI Basic Registration for Street Food & Fresh Produce Vendors',
    keywords: [
      'food',
      'vada pav',
      'chaat',
      'chai',
      'tea',
      'juice',
      'fruit',
      'snack',
      'samosa',
      'dosa',
      'momos',
      'panipuri',
      'bakery',
      'sweet',
      'fssai',
      'hygiene',
    ],
    content:
      'Petty food business operators, street food carts, juice stalls, and cut-fruit vendors with annual turnover under ₹12 lakh qualify for FSSAI Basic Registration (Form A) at ₹100/year on the FoSCoS portal (foscos.fssai.gov.in). Displaying the 14-digit FSSAI number on the cart builds customer hygiene confidence and is required for onboarding onto food aggregators and ONDC food apps like Magicpin. Required documents: Aadhaar/Voter ID, passport photograph, and simple self-declaration of stall location.',
  },
  {
    id: 'govt-svanidhi-samriddhi',
    category: 'govt_schemes',
    title: 'SVANidhi se Samriddhi & Micro-Insurance (PMSBY / PMJJBY)',
    keywords: [
      'insurance',
      'welfare',
      'family',
      'ration',
      'flower',
      'garland',
      'tailor',
      'cobbler',
      'barber',
      'hawker',
      'vendor',
    ],
    content:
      'Under SVANidhi se Samriddhi, street vendors and their families are linked to 8 central welfare schemes including PM Suraksha Bima Yojana (₹20/year for ₹2 lakh accidental insurance), PM Jeevan Jyoti Bima Yojana (₹436/year for ₹2 lakh life cover), PM Jan Dhan Yojana, and One Nation One Ration Card. Required documents: Aadhaar, bank account linked with mobile, and family ration card if available.',
  },

  // --- 2. DIGITAL ONBOARDING ---
  {
    id: 'digital-upi-qr',
    category: 'digital_onboarding',
    title: 'UPI Business QR Setup (GPay, PhonePe, Paytm) — Zero MDR',
    keywords: [
      'upi',
      'qr',
      'gpay',
      'phonepe',
      'paytm',
      'payment',
      'digital',
      'cashback',
      'mdr',
      'soundbox',
      'vendor',
      'stall',
    ],
    content:
      'All UPI merchant payments carry Zero MDR (0% Merchant Discount Rate) with instant or next-morning direct bank settlement. Top vendor apps: Google Pay for Business (instant QR kit, GPay SoundPod), PhonePe Business (SmartSpeaker with vernacular voice confirmation in Hindi/Marathi/English), and Paytm for Business (Paytm Soundbox). Setup steps: (1) Install merchant app using Aadhaar-linked mobile number, (2) Enter shop name, street landmark, and business category, (3) Link bank account via ₹1 verification deposit, (4) Complete Aadhaar/PAN e-KYC, (5) Download and laminate the static QR standee at eye level on the stall counter. Linking this merchant UPI ID qualifies vendors for PM SVANidhi cashback up to ₹1,200/year.',
  },
  {
    id: 'digital-google-business',
    category: 'digital_onboarding',
    title: 'Google Business Profile Verification for Carts & Stalls',
    keywords: [
      'google',
      'maps',
      'seo',
      'profile',
      'location',
      'nearby',
      'search',
      'cart',
      'stall',
      'shop',
      'reviews',
    ],
    content:
      'Street stalls and fixed-spot carts can be verified on Google Business Profile (free) via Google Maps so nearby shoppers find them when searching "near me". Steps: (1) Claim listing using shop name + area landmark (e.g., "Near Dadar Station West" or "Camp MG Road Lane"), (2) Choose accurate primary category (Fruit & Vegetable Store, Fast Food Restaurant, Florist, Tea Store), (3) Add daily open/close timings and WhatsApp phone number, (4) Upload 4–5 crisp daylight photos of fresh stock, stall counter, and surrounding landmark, (5) Complete short 30-second live video verification showing street signage and your stall.',
  },
  {
    id: 'digital-whatsapp-catalog',
    category: 'digital_onboarding',
    title: 'WhatsApp Business Catalog & Broadcast Lists',
    keywords: [
      'whatsapp',
      'catalog',
      'broadcast',
      'repeat',
      'customers',
      'orders',
      'fruit',
      'flower',
      'vada pav',
      'tiffin',
      'delivery',
    ],
    content:
      'WhatsApp Business (free) lets street vendors turn walk-by buyers into daily repeat orders. Key steps: (1) Create a Business Profile with stall location landmark, timings, and short bio, (2) Upload 5–10 top items with clear ₹ prices and morning photos to the WhatsApp Catalog, (3) Set a quick Away/Greeting message with daily combo menu, (4) Save regular customers into a Broadcast List (up to 256 contacts) to send one morning update ("Fresh Ratnagiri mangoes arrived" or "Hot Batata Vada batch ready at 5 PM") without spamming groups.',
  },
  {
    id: 'digital-ondc-onboarding',
    category: 'digital_onboarding',
    title: 'ONDC Seller Onboarding via Mystore & Magicpin',
    keywords: [
      'ondc',
      'mystore',
      'magicpin',
      'delivery',
      'online',
      'marketplace',
      'fruit',
      'flower',
      'food',
      'vada pav',
      'grocery',
      'apparel',
    ],
    content:
      'ONDC (Open Network for Digital Commerce) enables micro-vendors to sell across Paytm, PhonePe Pincode, Ola, and Snapdeal buyer apps without paying high 25–30% aggregator commissions. For fresh fruits, vegetables, flowers, garments, and handicrafts: register on Mystore Seller App (zero fixed monthly fee, pay small per-order network fee). For street food, vada pav, chaat, tea, and snacks: onboard via Magicpin or GrowthFalcons with basic FSSAI registration and hyperlocal 3 km radius delivery via integrated ONDC logistics partners.',
  },

  // --- 3. HYPERLOCAL MARKET INSIGHTS ---
  {
    id: 'hub-pune-camp',
    category: 'hyperlocal_insights',
    title: 'Pune Camp, MG Road & Central Pune Market Playbook',
    keywords: [
      'pune',
      'camp',
      'mg road',
      'east street',
      'fc road',
      'shivajinagar',
      'kothrud',
      'koregaon',
      'baner',
      'maharashtra',
      'fruit',
      'marathi',
    ],
    content:
      'Pune Camp (MG Road, East Street, Aurora Towers, Clover Centre vicinity) sees two high-value foot-traffic waves: 7:30 AM – 10:30 AM (morning walkers, Cantonment families, office goers) and 5:30 PM – 9:30 PM (evening shoppers, college students, diners). Pricing & combo playbook: offer ready-to-eat ₹50–₹80 cut-fruit cups or ₹150 "Camp Family Fresh Fruit Basket" (banana + pomegranate + seasonal mango/apple) with free WhatsApp pre-order for nearby societies. Retention tip: offer a ₹20 discount on the 5th weekly order or send a 7:30 AM WhatsApp fresh-arrival photo to regular Pune Camp & Koregaon Park residents.',
  },
  {
    id: 'hub-mumbai-dadar-bandra',
    category: 'hyperlocal_insights',
    title: 'Mumbai Dadar Station, Siddhivinayak & Bandra Market Playbook',
    keywords: [
      'mumbai',
      'dadar',
      'bandra',
      'station',
      'temple',
      'siddhivinayak',
      'prabhadevi',
      'andheri',
      'thane',
      'borivali',
      'vada pav',
      'flower',
      'garland',
      'maharashtra',
      'marathi',
    ],
    content:
      'Mumbai transit & temple hubs like Dadar Station (West/East), Dadar Flower Market, Prabhadevi/Siddhivinayak, and Bandra Linking Road have intense rush windows: 6:00 AM – 10:30 AM (temple devotees & morning local train commuters) and 5:00 PM – 9:30 PM (evening return office rush). For street food (vada pav, bhajiya, cutting chai): speed is king—display two QR codes at counter edges so two buyers scan simultaneously, and run ₹35–₹50 rush combos (e.g., 2 Jumbo Vada Pav + Dry Garlic Chutney + Cutting Chai). For temple flower & garland stalls: pre-pack ₹30/₹51/₹101 Puja Thali & Fresh Marigold-Hibiscus Garland combos for Tuesdays, Chaturthi, and festival mornings, plus WhatsApp pre-booking for monthly Sankashti / society pujas.',
  },
  {
    id: 'hub-delhi-cp-sarojini',
    category: 'hyperlocal_insights',
    title: 'Delhi Connaught Place, Sarojini Nagar & Lajpat Market Playbook',
    keywords: [
      'delhi',
      'cp',
      'connaught',
      'sarojini',
      'lajpat',
      'chandni',
      'karol bagh',
      'noida',
      'gurgaon',
      'ncr',
      'chaat',
      'momos',
      'apparel',
      'clothes',
    ],
    content:
      'Delhi hubs like Connaught Place (CP), Sarojini Nagar, and Lajpat Nagar experience heavy midday shopper/college footfall (12:00 PM – 3:30 PM) and peak evening leisure rush (5:00 PM – 9:00 PM), especially Friday–Sunday. Combo strategy: bundle high-margin pairings (e.g., Chaat/Momos + Masala Shikanji at ₹79, or Buy 2 accessories/kurtis & save ₹50 via UPI). Use bold Hindi/Hinglish laminated standees and Google Maps "Popular Dishes / Products" photos to capture weekend mall-to-market spillover.',
  },
  {
    id: 'hub-bengaluru',
    category: 'hyperlocal_insights',
    title: 'Bengaluru Indiranagar, Koramangala, Jayanagar & Tech Corridor Playbook',
    keywords: [
      'bengaluru',
      'bangalore',
      'koramangala',
      'indiranagar',
      'jayanagar',
      'malleshwaram',
      'whitefield',
      'hsr',
      'btm',
      'karnataka',
      'coffee',
      'dosa',
      'fruit',
      'flower',
    ],
    content:
      'Bengaluru neighborhoods (Jayanagar 4th Block, Malleshwaram, Koramangala, Indiranagar, Whitefield IT gates) feature 95%+ UPI adoption and peak spikes during 8:00 AM – 10:30 AM (office breakfast & temple/market errands) and 4:30 PM – 8:30 PM (tech park tea/snack & commute home). Combo strategy: ₹60–₹99 weekday commuter packs (e.g., Fresh Fruit Bowl + Tender Coconut, or Idli-Vada + Filter Coffee, or Malleshwaram Jasmine + Marigold Pooja Pack). Retention tip: maintain a WhatsApp Broadcast for PG/apartment residents offering free evening doorstep drop within 500 meters on orders above ₹150.',
  },
  {
    id: 'hub-pan-india-general',
    category: 'hyperlocal_insights',
    title: 'Pan-India Urban Street Stall Growth & Customer Retention Playbook',
    keywords: [
      'india',
      'market',
      'bazaar',
      'street',
      'road',
      'station',
      'temple',
      'college',
      'hospital',
      'cart',
      'stall',
      'shop',
      'vendor',
    ],
    content:
      'Across Indian urban markets, street vendors boost daily revenue 20–35% by pairing fast UPI checkout with predictable combo bundles and repeat WhatsApp engagement. Peak windows typically align with morning fresh-buying/commute (7:30–10:30 AM) and evening return/leisure hours (5:00–9:00 PM). Retention tactics: (1) Ask regulars to save your WhatsApp number for daily fresh stock alerts, (2) Offer a simple "9 visits + 10th item free" or ₹15–₹25 loyalty bonus on weekly UPI repeat customers, (3) Keep a clean waterproof stall headline banner mentioning "UPI Accepted • Fresh Daily • WhatsApp Orders".',
  },
];

const KNOWN_LOCATIONS = [
  { pattern: /\b(pune|camp|mg road|east street|fc road|shivajinagar|kothrud|koregaon|baner)\b/i, city: 'Pune', areaFallback: 'Pune Camp' },
  { pattern: /\b(dadar)\b/i, city: 'Mumbai', areaFallback: 'Dadar Station, Mumbai' },
  { pattern: /\b(bandra|linking road|hill road)\b/i, city: 'Mumbai', areaFallback: 'Bandra, Mumbai' },
  { pattern: /\b(mumbai|siddhivinayak|prabhadevi|andheri|thane|borivali|colaba|juhu)\b/i, city: 'Mumbai', areaFallback: 'Mumbai' },
  { pattern: /\b(sarojini|connaught|\bcp\b|lajpat|chandni chowk|karol bagh|delhi|noida|gurgaon)\b/i, city: 'Delhi', areaFallback: 'Delhi NCR' },
  { pattern: /\b(bengaluru|bangalore|koramangala|indiranagar|jayanagar|malleshwaram|whitefield|hsr)\b/i, city: 'Bengaluru', areaFallback: 'Bengaluru' },
  { pattern: /\b(hyderabad|charminar|madhapur|gachibowli|secunderabad)\b/i, city: 'Hyderabad', areaFallback: 'Hyderabad' },
  { pattern: /\b(chennai|t nagar|mylapore|anna nagar)\b/i, city: 'Chennai', areaFallback: 'Chennai' },
  { pattern: /\b(kolkata|gariahat|new market|esplanade)\b/i, city: 'Kolkata', areaFallback: 'Kolkata' },
  { pattern: /\b(ahmedabad|manek chowk|surat|jaipur|lucknow|indore|nagpur|nashik)\b/i, city: 'India', areaFallback: '' },
];

const BUSINESS_TYPES = [
  { pattern: /\b(fruit|fruits|mango|banana|apple|pomegranate|fal|phal|juice|coconut|nariyal)\b/i, label: 'Fresh Fruit & Produce Stall', category: 'produce' },
  { pattern: /\b(vada\s*pav|wadapav|bhajiya|samosa|kachori|pakora|pav\s*bhaji|misal|poha)\b/i, label: 'Vada Pav & Street Snack Stall', category: 'street_food' },
  { pattern: /\b(flower|flowers|garland|garlands|phool|phul|mala|gajra|marigold|pooja|puja|temple)\b/i, label: 'Flower & Garland Stall', category: 'flowers' },
  { pattern: /\b(chai|tea|coffee|tapri|cutting)\b/i, label: 'Chai & Beverage Stall', category: 'street_food' },
  { pattern: /\b(chaat|panipuri|golgappa|bhel|sev\s*puri|dahi\s*puri|momos|dosa|idli|chole|kulche|roll|biryani|food|snack|tiffin)\b/i, label: 'Street Food & Chaat Cart', category: 'street_food' },
  { pattern: /\b(vegetable|vegetables|sabzi|sabji|bhaji|greens|onion|potato)\b/i, label: 'Fresh Vegetable Cart', category: 'produce' },
  { pattern: /\b(cloth|clothes|garment|kurti|saree|apparel|fashion|t-shirt|jeans|bag|bangle|jewel|accessories|footwear|shoes|chappal)\b/i, label: 'Street Apparel & Accessories Stall', category: 'retail' },
  { pattern: /\b(tailor|alteration|cobbler|repair|mobile|phone|charger|cover|key|iron|press)\b/i, label: 'Neighborhood Service & Repair Kiosk', category: 'services' },
];

/**
 * Extracts structured vendor context (business type, location, food/produce flags)
 * from a natural-language vendor query in English, Hindi, Marathi, or Hinglish.
 */
export function detectVendorContext(rawQuery) {
  const query = String(rawQuery || '').trim();
  const lower = query.toLowerCase();

  let businessType = 'Local Street Vendor Stall';
  let businessCategory = 'general';
  for (const bt of BUSINESS_TYPES) {
    if (bt.pattern.test(lower)) {
      businessType = bt.label;
      businessCategory = bt.category;
      break;
    }
  }

  let location = 'Local Urban Market, India';
  let city = 'India';

  // Try to capture explicit locality phrasing ("in Pune's Camp area", "near Mumbai temple", "Dadar station ke bahar")
  const explicitAreaMatch =
    query.match(/\b(?:in|at|near|outside|around)\s+([A-Za-z0-9'’\-\s]{3,42}?)(?:[.,!?]|$)/i) ||
    query.match(/\b([A-Za-z0-9'’\-]+(?:\s+[A-Za-z0-9'’\-]+){0,3})\s+(?:ke\s+bahar|ke\s+paas|mein|me|chya\s+baher|javal)\b/i);

  for (const loc of KNOWN_LOCATIONS) {
    const m = lower.match(loc.pattern);
    if (m) {
      city = loc.city === 'India' ? m[0].replace(/\b\w/g, (c) => c.toUpperCase()) : loc.city;
      location = loc.areaFallback || city;
      break;
    }
  }

  if (explicitAreaMatch && explicitAreaMatch[1]) {
    const cleanedArea = explicitAreaMatch[1]
      .replace(/['’]s\b/gi, '')
      .replace(/^\s*(?:main|mai|mein|mi|hum|i|we|my|our)\s+/gi, '')
      .replace(/\b(area|side|bechta|bechti|hoon|hu|sell|stall|shop)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleanedArea.length >= 3) {
      const capitalized = cleanedArea.replace(/(^|\s)([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
      if (city !== 'India' && !capitalized.toLowerCase().includes(city.toLowerCase())) {
        location = `${capitalized}, ${city}`;
      } else {
        location = capitalized;
      }
    }
  }

  return {
    businessType,
    businessCategory,
    location,
    city,
    isFoodVendor: businessCategory === 'street_food' || businessCategory === 'produce',
  };
}

/**
 * Retrieves the top grounded knowledge chunks matching the vendor's business type & location,
 * guaranteeing balanced coverage across Govt Schemes, Digital Onboarding, and Hyperlocal Insights.
 */
export function retrieveKnowledge(query, maxChunks = 6) {
  const lower = String(query || '').toLowerCase();
  const tokens = lower.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
  const context = detectVendorContext(query);

  const scored = KNOWLEDGE_BASE.map((chunk) => {
    let score = 0;
    for (const kw of chunk.keywords) {
      if (lower.includes(kw)) {
        score += kw.includes(' ') ? 5 : 3;
      } else if (tokens.includes(kw)) {
        score += 2;
      }
    }

    // Boost exact city/hub relevance
    if (chunk.category === 'hyperlocal_insights') {
      if (context.city === 'Pune' && chunk.id === 'hub-pune-camp') score += 10;
      if (context.city === 'Mumbai' && chunk.id === 'hub-mumbai-dadar-bandra') score += 10;
      if (context.city === 'Delhi' && chunk.id === 'hub-delhi-cp-sarojini') score += 10;
      if (context.city === 'Bengaluru' && chunk.id === 'hub-bengaluru') score += 10;
      if (chunk.id === 'hub-pan-india-general') score += 1;
    }

    // Boost core universal schemes and UPI/GBP/WhatsApp onboarding
    if (chunk.id === 'govt-pm-svanidhi') score += 6;
    if (chunk.id === 'govt-udyam-assist') score += 4;
    if (chunk.id === 'govt-fssai-petty' && context.isFoodVendor) score += 7;
    if (chunk.id === 'digital-upi-qr') score += 6;
    if (chunk.id === 'digital-google-business') score += 5;
    if (chunk.id === 'digital-whatsapp-catalog') score += 4;
    if (chunk.id === 'digital-ondc-onboarding') score += 4;

    return { chunk, score };
  });

  // Guarantee at least top chunks from each of the 3 pillars
  const byCategory = (cat) =>
    scored
      .filter((s) => s.chunk.category === cat)
      .sort((a, b) => b.score - a.score);

  const selected = [];
  const seenIds = new Set();
  const addChunk = (item) => {
    if (item && !seenIds.has(item.chunk.id) && selected.length < maxChunks) {
      seenIds.add(item.chunk.id);
      selected.push(item.chunk);
    }
  };

  // Pick top 2 govt schemes, top 3 digital onboarding, top 1-2 hyperlocal insights
  byCategory('govt_schemes').slice(0, 2).forEach(addChunk);
  byCategory('digital_onboarding').slice(0, 3).forEach(addChunk);
  byCategory('hyperlocal_insights').slice(0, 1).forEach(addChunk);

  // Fill any remaining slots up to maxChunks by overall score
  scored
    .sort((a, b) => b.score - a.score)
    .forEach((item) => addChunk(item));

  return {
    context,
    chunks: selected,
  };
}
