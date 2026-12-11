<div align="center">

# Vyapar Saathi AI — Street Vendor Digitalization Agent

**Voice-First, Multilingual AI Onboarding Assistant for India's Street Vendors, Cart Owners & Micro-Entrepreneurs**

[![IBM watsonx.ai](https://img.shields.io/badge/IBM%20watsonx.ai-Granite%20LLM-0F62FE?style=for-the-badge)](https://www.ibm.com/products/watsonx-ai)
[![IBM Cloudant](https://img.shields.io/badge/IBM%20Cloudant-NoSQL%20Database-1F70C1?style=for-the-badge)](https://www.ibm.com/products/cloudant)
[![React 19](https://img.shields.io/badge/React-19%20%2B%20TypeScript-0F1E36?style=for-the-badge)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-0F766E?style=for-the-badge)](https://tailwindcss.com)
[![Languages](https://img.shields.io/badge/Indian%20Languages-12%20Supported-2563EB?style=for-the-badge)](#supported-indian-languages-12-languages)

</div>

---

## Table of Contents

- [Overview & Problem Statement](#overview--problem-statement)
- [System Architecture & Workflow](#system-architecture--workflow)
- [Application Demo & Screenshots](#application-demo--screenshots)
- [IBM Cloudant Service as Database](#ibm-cloudant-service-as-database)
- [Real-World Vendor Examples](#real-world-vendor-examples)
- [6-Module Digital Starter Kit Schema](#6-module-digital-starter-kit-schema)
- [Grounded RAG Knowledge Base](#grounded-rag-knowledge-base)
- [Supported Indian Languages (12 Languages)](#supported-indian-languages-12-languages)
- [API Reference & Security Safeguards](#api-reference--security-safeguards)
- [Local Setup & Testing](#local-setup--testing)
- [Deploying to Render](#deploying-to-render)

---

## Overview & Problem Statement

Millions of Indian street vendors, fruit carts, flower stalls, chai tapris, and snack counters remain excluded from India's digital commerce ecosystem due to:

- **Fragmented onboarding portals:** Setting up UPI merchant QR codes, Google Business Profiles, WhatsApp Business Catalogs, and ONDC seller profiles requires navigating multiple English-heavy apps.
- **Unclaimed government schemes:** Vendors often miss collateral-free working capital under **PM SVANidhi** (₹10,000 → ₹20,000 → ₹50,000 tranches, 7% interest subsidy, and up to ₹1,200/year digital cashback) and **Udyam Assist Platform (UAP)** MSME registration due to unclear documentation steps.
- **Language & literacy barriers:** Most business tools do not support regional voice input or vernacular marketing copy.

**Vyapar Saathi AI** bridges this gap with a single natural-language or spoken stall description (e.g., *"Main Dadar station ke bahar vada pav bechta hoon"*). Using a **Retrieval-Augmented Generation (RAG)** pipeline powered by **IBM watsonx.ai Granite** and backed by **IBM Cloudant**, it instantly creates a printable, copy-ready **6-Module Digital Starter Kit** in the vendor's preferred Indian language.

---

## System Architecture & Workflow

![Vyapar Saathi AI — System Workflow Flowchart](ppt-screenshots/0-system-workflow-flowchart.jpg)

### How the Agentic Pipeline Works

1. **Vendor Input & Authentication (React 19 + Web Speech API + Google Sign-In):**
   - Vendors sign in with **Google (Gmail)** (or continue as Guest) and describe their stall via text or microphone voice input across **12 Indian languages**.
2. **API & Security Layer (Express / Node.js):**
   - Cryptographically verifies Firebase Google Bearer JWTs on the server against Google's official public X.509 certificates, validates input bounds, and keeps all IBM Cloud credentials strictly server-side.
3. **Hyperlocal RAG Retrieval (`server/knowledgeBase.js`):**
   - Automatically identifies business category (produce, street food, flowers, chai, vegetables), city/locality landmark, and compliance needs (e.g., FSSAI Basic for food stalls), retrieving verified chunks across Government Schemes, Digital Onboarding, and Hyperlocal Market Insights.
4. **IBM watsonx.ai Granite Reasoning (`server/watsonxService.ts`):**
   - Exchanges `WATSONX_APIKEY` for a cached IBM IAM Bearer token, calls IBM Granite (`ibm/granite-4-h-small` / `ibm/granite-3-8b-instruct`) grounded strictly on retrieved RAG context, and enforces a balanced 7-key JSON schema with regional script output.
5. **Dual Delivery — Live UI + IBM Cloudant Persistence (`server/cloudantService.ts`):**
   - Renders the 6-card Digital Starter Kit with **1-Click Copy**, **Print**, and **Download `.txt`** actions while simultaneously saving the full structured record to the **`vendor_starter_kits`** database in **IBM Cloudant**.

---

## Application Demo & Screenshots

### 1. Google (Gmail) Sign-In Screen
Clean industrial-grade entry screen with one-click Google Sign-In, guest continuation, and a cycling 5-scene showcase of Indian street vendors adopting UPI QR and digital commerce.

![Vyapar Saathi AI — Gmail Login Screen](ppt-screenshots/1-login-screen.png)

---

### 2. Main Workbench (Normal Demo)
Mobile-first workbench featuring the stall description box, built-in **Web Speech API microphone** for voice queries, **12-language selector**, quick-try Indian street-vendor examples, and discrete IBM watsonx.ai / IBM Cloudant connection status.

![Vyapar Saathi AI — Main Workbench](ppt-screenshots/2-workbench-home.png)

---

### 3. Live Generated 6-Module Digital Starter Kit (Working Demo)
Clicking a vendor example or submitting a spoken/typed query invokes **IBM watsonx.ai Granite** with RAG grounding and renders all 6 actionable cards (`Camp Fresh Cart` shown below) with **1-Click Copy** buttons, **Print Guide**, and **Download `.txt`** export.

![Vyapar Saathi AI — Working Demo Dashboard](ppt-screenshots/3-working-demo-dashboard.png)

---

### 4. Complete End-to-End Working Demo (Full-Page View)
Full capture showing the input workbench seamlessly transitioning into all 6 modules: **Business Profile**, **UPI & Digital Payments**, **Local SEO & Platforms**, **Pricing & Customer Engagement**, **Government Schemes & Registration**, and **Vernacular Promo Pack**.

![Vyapar Saathi AI — Full Page Working Demo](ppt-screenshots/4-working-demo-fullpage.png)

---

## IBM Cloudant Service as Database

Vyapar Saathi AI uses **IBM Cloudant** (`@ibm-cloud/cloudant`) as its persistent NoSQL cloud database. On server startup or first query, `server/cloudantService.ts` authenticates via `IamAuthenticator` using `CLOUDANT_APIKEY` and `CLOUDANT_URL`, automatically provisions the **`vendor_starter_kits`** database if it does not already exist, and stores every generated starter kit as a structured JSON document (`kit_<timestamp>_<hex>`).

### What Is Stored per Document in `vendor_starter_kits`
- `_id` & `id`: Unique kit identifier (e.g., `kit_1796913998667_263956c0`)
- `query` & `language`: Original vendor description and selected output language
- `createdAt`: ISO-8601 generation timestamp
- `source` & `modelUsed`: Live inference metadata (e.g., `watsonx` / `ibm/granite-4-h-small`)
- `retrievedChunks`: Exact RAG knowledge base chunks used to ground the response
- `authProvider`, `ownerUid`, `ownerEmail`, `ownerName`: Verified Gmail account tags when signed in
- `kit`: Complete 7-key structured Digital Starter Kit JSON payload

### Live IBM Cloudant Console Proof of Work

#### 1. IBM Cloudant Databases Overview — `vendor_starter_kits`
Shows the live `vendor_starter_kits` database provisioned in IBM Cloudant with stored documents and active size metrics.

<p align="center">
  <img src="public/assets/aistudio/Screenshot_2026-12-11-00-45-51-31_40deb401b9ffe8e1df2f1cc5ba480b12_fd17a03b.jpg" alt="IBM Cloudant Databases Overview showing vendor_starter_kits" width="380" />
</p>

#### 2. `vendor_starter_kits` — All Documents (Table View)
Shows live generated starter kit documents (`_id`, `createdAt`, and nested `kit: { "vendor_summary": ... }` JSON payloads) synced directly from Vyapar Saathi AI queries.

![IBM Cloudant vendor_starter_kits Table View](public/assets/aistudio/Screenshot_2026-12-11-00-46-43-87_40deb401b9ffe8e1df2f1cc5ba480b12_21bff5c8.jpg)

#### 3. `vendor_starter_kits` — All Documents (Metadata View)
Shows Cloudant document IDs (`kit_...`), keys, and CouchDB/Cloudant revision hashes (`_rev`) confirming real-time cloud persistence on every query.

![IBM Cloudant vendor_starter_kits Metadata View](public/assets/aistudio/Screenshot_2026-12-11-00-46-32-32_40deb401b9ffe8e1df2f1cc5ba480b12_8395f596.jpg)

---

## Real-World Vendor Examples

| # | Vendor Input Query | Language | Highlights Generated by Vyapar Saathi AI |
| :--- | :--- | :--- | :--- |
| **1** | *"I sell fresh fruit in Pune's Camp area"* | **English** | Suggests **Camp Fresh Cart**, Pune Camp/MG Road evening footfall peaks (5–9 PM), ₹99 Fruit Chaat Bowl combo, GPay/PhonePe Zero-MDR QR steps, ONDC Mystore onboarding, PM SVANidhi ₹10k–₹50k loan guide, and English WhatsApp/poster copy. |
| **2** | *"Main Dadar station ke bahar vada pav bechta hoon"* | **Hinglish** | Detects street food stall near Dadar Station Mumbai, includes **FSSAI Basic Registration (₹100/year)** alongside PM SVANidhi, commuter rush hours (8–11 AM & 5–9 PM), Vada Pav + Cutting Chai combo, ONDC Magicpin setup, and natural Hinglish WhatsApp promo. |
| **3** | *"Flower and garland stall near Mumbai temple"* | **Marathi** | Tailors festive puja combos (Marigold Garland + Jasmine Gajra + Puja Thali), early-morning temple rush hours (5:30–10 AM), WhatsApp Business pre-order catalog for festivals, Udyam Assist MSME registration, and authentic Marathi (देवनागरी) poster headline. |
| **4** | *"Connaught Place Delhi ke paas kulhad masala chai aur samosa tapri"* | **Hindi** | Generates Hindi (देवनागरी) Google Business bio, Soundbox UPI fraud-prevention checklist, office-break rush combo offers, FSSAI + PM SVANidhi required documents, and shareable Hindi WhatsApp broadcast. |
| **5** | *"Fresh vegetable pushcart near Indiranagar Bengaluru metro"* | **Tamil / Kannada** | Generates native script promotional pack, daily morning produce WhatsApp broadcast workflow, ONDC hyperlocal grocery discovery keywords, and zero-fee UPI QR onboarding steps. |

---

## 6-Module Digital Starter Kit Schema

Every `POST /api/generate-kit` response is validated against this strict 7-key JSON schema before being saved to IBM Cloudant and rendered in the UI:

```json
{
  "vendor_summary": {
    "business_type": "Fresh Fruit Cart",
    "location": "Pune Camp, MG Road",
    "language": "English"
  },
  "business_profile": {
    "suggested_shop_name": "Camp Fresh Cart",
    "google_business_bio": "...",
    "whatsapp_about": "..."
  },
  "upi_setup_guide": {
    "recommended_apps": ["Google Pay for Business", "PhonePe Business", "Paytm for Business"],
    "steps": ["..."],
    "incentive_note": "Zero MDR on UPI + up to ₹1,200/year PM SVANidhi digital cashback"
  },
  "local_seo_and_platforms": {
    "platforms_to_join": ["Google Business Profile", "WhatsApp Business Catalog", "ONDC (Mystore / Magicpin)"],
    "local_search_keywords": ["fresh fruit Pune Camp", "MG Road seasonal fruit stall"]
  },
  "pricing_and_engagement": {
    "peak_rush_hours": "...",
    "combo_offer_idea": "...",
    "customer_retention_tip": "..."
  },
  "govt_schemes": [
    {
      "name": "PM SVANidhi (PM Street Vendor's AtmaNirbhar Nidhi)",
      "benefit": "Collateral-free working capital loans of ₹10,000 → ₹20,000 → ₹50,000 with 7% interest subsidy & up to ₹1,200/yr UPI cashback",
      "required_docs": "Aadhaar Card, Bank Passbook, Certificate of Vending (CoV) or Letter of Recommendation (LoR)"
    }
  ],
  "vernacular_promo": {
    "whatsapp_broadcast_message": "...",
    "stall_poster_headline": "..."
  }
}
```

---

## Grounded RAG Knowledge Base

To prevent LLM hallucinations on loan eligibility, fees, or onboarding steps, `server/knowledgeBase.js` grounds every IBM Granite prompt using curated Indian street-vendor datasets across 3 domains:

1. **Government Schemes & Compliance:**
   - **PM SVANidhi:** Tranche 1 (₹10,000), Tranche 2 (₹20,000), Tranche 3 (₹50,000), 7% interest subsidy on timely repayment, up to ₹1,200/year cashback on digital transactions.
   - **Udyam Assist Platform (UAP):** Free zero-paperwork MSME registration for informal micro-enterprises without GST.
   - **FSSAI Basic Registration:** ₹100/year food safety registration for street food, chai, snack, and juice vendors.
2. **Digital Onboarding Playbooks:**
   - **UPI Merchant QR Setup:** Google Pay for Business, PhonePe Business, Paytm for Business (Zero MDR on UPI, instant settlement, audio Soundbox verification).
   - **Google Business Profile:** Pinning mobile carts/stalls via nearby landmarks and video verification.
   - **WhatsApp Business Catalog & ONDC:** Setting up daily item lists and onboarding to ONDC via **Mystore** and **Magicpin**.
3. **Hyperlocal Indian Market Insights:**
   - Peak foot-traffic windows, combo pricing psychology, and customer retention strategies across **Pune (Camp / MG Road)**, **Mumbai (Dadar / Bandra / Temple Lanes)**, **Delhi (Connaught Place / Sarojini Nagar)**, and **Bengaluru**.

---

## Supported Indian Languages (12 Languages)

| Language | Native Script | Voice Recognition Locale | Output Support |
| :--- | :--- | :---: | :--- |
| English | English (India) | `en-IN` | Full Starter Kit + Copy/Print |
| Hindi | हिन्दी | `hi-IN` | Devanagari Script + Voice |
| Marathi | मराठी | `mr-IN` | Devanagari Script + Voice |
| Hinglish | Hindi + English | `en-IN` | Conversational Roman Hindi |
| Tamil | தமிழ் | `ta-IN` | Tamil Script + Voice |
| Telugu | తెలుగు | `te-IN` | Telugu Script + Voice |
| Kannada | ಕನ್ನಡ | `kn-IN` | Kannada Script + Voice |
| Bengali | বাংলা | `bn-IN` | Bengali Script + Voice |
| Gujarati | ગુજરાતી | `gu-IN` | Gujarati Script + Voice |
| Malayalam | മലയാളം | `ml-IN` | Malayalam Script + Voice |
| Punjabi | ਪੰਜਾਬੀ | `pa-IN` | Gurmukhi Script + Voice |
| Odia | ଓଡ଼ିଆ | `or-IN` | Odia Script + Voice |

---

## API Reference & Security Safeguards

### Backend Endpoints (`server.ts`)
| Method | Endpoint | Description |
| :---: | :--- | :--- |
| `GET` | `/api/health` | Verifies live connectivity to IBM watsonx.ai (IAM auth) and IBM Cloudant (`vendor_starter_kits` doc count). |
| `POST` | `/api/generate-kit` | Runs RAG retrieval → IBM Granite JSON generation → saves record to IBM Cloudant → returns validated kit. |
| `GET` | `/api/kits` | Returns the 10 most recent kits scoped safely to the authenticated Gmail user (or public guest records). |

### Built-In Security Safeguards
- **Zero Client-Side Secrets:** `WATSONX_APIKEY`, `WATSONX_PROJECT_ID`, `CLOUDANT_APIKEY`, and `CLOUDANT_URL` are read strictly on the Express server and never bundled into the browser.
- **Cryptographic JWT Verification (`server/authService.ts`):** Every `Authorization: Bearer <token>` header is verified cryptographically using Google's official X.509 signing certificates (`securetoken@system.gserviceaccount.com`); forged or malformed tokens are rejected with HTTP `401`.
- **SSRF Protection:** `normalizeWatsonxBaseUrl` restricts outbound watsonx.ai requests to official HTTPS IBM Cloud domains only.
- **In-Memory Auth Tokens:** Google ID tokens are retrieved on demand via the Firebase Auth SDK and never persisted in `localStorage`.

---

## Local Setup & Testing

### 1. Prerequisites
- Node.js `>= 22.14.0`
- An IBM Cloud account with **watsonx.ai** and **IBM Cloudant** instances

### 2. Install Dependencies
```bash
npm install --include=dev
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your IBM Cloud credentials (never commit `.env`):

```env
WATSONX_APIKEY="YOUR_IBM_WATSONX_APIKEY"
WATSONX_PROJECT_ID="YOUR_IBM_WATSONX_PROJECT_ID"
WATSONX_URL="https://us-south.ml.cloud.ibm.com"
WATSONX_MODEL_ID="ibm/granite-4-h-small"

CLOUDANT_APIKEY="YOUR_IBM_CLOUDANT_APIKEY"
CLOUDANT_URL="https://your-instance-bluemix.cloudantnosqldb.appdomain.cloud"
```

### 4. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000`.

### 5. Build, Type-Check & Unit Tests
```bash
# TypeScript type-check
npm run lint

# Production Vite build
npm run build

# Run all 14 unit tests (RAG knowledge base, watsonx JSON parser, auth verifier, kit exporter)
npx tsx --test server/knowledgeBase.test.ts server/watsonxService.test.ts server/authService.test.ts src/utils/kitExport.test.ts
```

---

## Deploying to Render

This repository includes a ready-to-use **`render.yaml`** Blueprint:

1. Push this repository to GitHub.
2. In [Render Dashboard](https://dashboard.render.com), click **New + → Blueprint** and connect your repository.
3. Enter your IBM secrets (`WATSONX_APIKEY`, `WATSONX_PROJECT_ID`, `WATSONX_URL`, `CLOUDANT_APIKEY`, `CLOUDANT_URL`) when prompted, then click **Apply**.
4. Once Render provides your live URL (e.g., `your-app.onrender.com`), add that hostname under **Firebase Console → Authentication → Settings → Authorized domains** so Google (Gmail) Sign-In works on your live domain.

---

<div align="center">
  <p>Built with <strong>IBM watsonx.ai Granite</strong> &amp; <strong>IBM Cloudant</strong> to empower India's street economy.</p>
</div>
