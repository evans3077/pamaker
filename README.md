# Pamaker Homes & Properties Kenya (`@pamaker_ke`)

A residential property search, neighborhood intelligence, and real estate investment advisory web application built for **Pamaker Homes & Properties Kenya** — guiding buyers, tenants, landlords, and diaspora investors across Nairobi's premier residential neighborhoods.

---

## Key Features

- **Split-Screen Search & Interactive Spatial Map (`InteractiveMapPane`, `SplitSearchLayout`)**
  - Interactive Nairobi premier residential arc map covering Runda, Westlands, Peponi Road, General Mathenge, Kilimani, Kileleshwa, Lavington, Ridgeways, Loresho, Riverside, Lower Kabete, Karen, and Kiambu Road / Kitengela, with deterministic pin separation, 400m privacy-zone circles, and *"Search as I move the map"* bounding-box filtering.
  - Synchronized hover/selection state between property cards and map pins, plus List, Grid, and Split Map workspace modes.
- **High-Impact Hero & Quick-Search Bar (`HeroBanner`)**
  - Full-bleed hero showcase with an integrated intent, neighborhood, and bedroom quick-search bar that jumps directly into filtered results.
- **Nairobi Residential Domain Tooling**
  - **Dual-Currency Engine (`KES` / `USD`)** with instant switching and `localStorage` persistence.
  - **Domain-Specific Filters:** Purpose (All, Buy, Rent, Short-Stay), Residential Category (`Apartments & Suites`, `Penthouses`, `Villas & Townhouses`, `Airbnb & Short-Stay`), 12 Nairobi & satellite neighborhood nodes, All En-Suite, DSQ, Full Backup Generator, Borehole Water, Swimming Pool, Gym & Wellness, Private/High-Speed Lift, and Gated Community toggles.
  - **Property Dossiers & Cost Calculators (`PropertyDetailPage`, `PropertyDetailModal`, `PropertyDossierContent`):**
    - **Mortgage & Stamp Duty Estimator** for home acquisitions (4% urban vs 2% rural Stamp Duty, deposit, monthly repayments, and upfront cash required).
    - **Lease & Move-In Costs Estimator** for residential rentals (monthly rent in KES/USD, 2-month refundable deposit, 1 month advance rent, and service charge notes—with explicit zero commercial VAT guidance).
    - Multi-photo gallery lightbox (`PropertyGalleryLightbox`) with keyboard navigation and print-ready client dossier layout.
- **Conversion & Advisory Workflows**
  - Persistent property shortlist drawer (`ShortlistDrawer`) with shareable URL parameters and batch tour WhatsApp generation.
  - Validated viewing booking (`ViewingBookingModal`), landlord listing mandate (`ListPropertyModal`), and route-adaptive advisory callback band (`ContextualConversionBand`).
  - Dual advisory WhatsApp desks:
    - Primary Viewing & WhatsApp Desk: `+254 712 942 742` (`wa.me/254712942742`)
    - Secondary Investment & Diaspora Desk: `+254 785 396 824` (`wa.me/254785396824`)
- **SEO, AEO & GEO Support**
  - Dynamic per-route `<title>` and `<meta name="description">` updates (`syncDocumentMeta`) and Schema.org JSON-LD injection (`RealEstateAgent`, `AggregateRating`, and `FAQPage`).

---

## Routes

| Route | View |
| --- | --- |
| `/` and `/properties` | Main Hero + Split-Screen Residential Search Workspace |
| `/property/:slug` | Dedicated Property Dossier page with gallery, calculators, and similar residences |
| `/locations` | Interactive Nairobi & satellite residential neighborhood directory |
| `/services` | Residential sales, diplomatic lettings, Airbnb management, and diaspora advisory |
| `/reviews` | Client testimonials from Nairobi buyers, tenants, landlords, and diaspora investors |
| `/guides` | Stamp Duty, Ardhisasa verification, rental deposits, service charge, and yield guides |
| `/villas/runda` | Pre-filtered landing page for Runda luxury villas |
| `/villas/westlands` | Pre-filtered landing page for Peponi Road & Westlands villas |
| `/penthouses/general-mathenge` | Pre-filtered landing page for General Mathenge penthouses |
| `/apartments/kilimani` | Pre-filtered landing page for Kilimani suites & furnished apartments |
| `/apartments/kileleshwa` | Pre-filtered landing page for Kileleshwa family residences |

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite 8
- **Routing:** React Router (`react-router-dom` v7)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animations & Icons:** Motion (`motion`) + Lucide React (`lucide-react`)
- **Testing:** Vitest + React Testing Library + `jsdom`

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (recommended)
- **npm** (or `bun`)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables (optional, copy `.env.example` to `.env`):
   ```bash
   cp .env.example .env
   ```
   Variables defined in `.env.example`:
   - `GEMINI_API_KEY` — optional key if extending server-side AI features
   - `DISABLE_HMR` — set to `true` to disable Vite HMR when needed

3. Start the development server on `http://localhost:3000`:
   ```bash
   npm run dev
   ```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite dev server on port `3000` (`--host=0.0.0.0`) |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm test` | Runs the Vitest unit and component test suite |
| `npm run optimize:images` | Converts `.jpg`, `.jpeg`, `.png`, and `.webp` images into responsive WebP variants (`640w`, `960w`, `1280w`) using `sharp` |
| `npm run clean` | Removes `dist` and `server.js` artifacts |

---

## Image Optimization & WebP Pipeline

1. **Install dependencies (includes `sharp`):**
   ```bash
   npm install
   ```
2. **Batch-generate responsive WebP variants (`640w`, `960w`, `1280w`):**
   ```bash
   npm run optimize:images
   ```
   - Automatically applies EXIF orientation (`.rotate()`), prevents upscaling (`withoutEnlargement: true`), and encodes balanced perceptual WebP (`quality: 80`, `effort: 6`), logging original vs. optimized KiB sizes and percentage savings.
   - Supported flags: `--widths=480,640,960,1280`, `--quality=78`, `--effort=5`, `--dir=assets/listing\ 0`, `--rewrite-oversized-webp`, `--force`, and `--dry-run`.
3. **In-Browser Admin Upload Compression (`/admin`):**
   - Photo files uploaded in `/admin` are automatically downscaled to a max dimension of `1440px` (preserving aspect ratio) and encoded to WebP at `0.82` quality in supported browsers before saving.

---

## Configuration & Theme Presets

Core branding, advisory credentials, social channels (`@pamaker_ke`), contact desks, exchange rate defaults, and theme presets (`pamaker-forest`, `nairobi-corporate`, `lavington-ivory`) are centralized in `src/config/siteConfig.ts`.

---

## Project Structure

```text
├── docs/                                # Architecture, UX, SEO/GEO, and wireframe specs
├── public/                              # Static public assets & favicon
├── src/
│   ├── assets/images/                   # Optimized WebP hero and property photography
│   ├── components/                      # Header, hero, filters, map, cards, modals, footer
│   ├── config/                          # Brand & theme configuration (siteConfig.ts)
│   ├── data/                            # Verified Pamaker listings, corridors, reviews, guides, FAQs
│   ├── pages/                           # Route-level page views
│   ├── test/                            # Vitest setup
│   ├── types/                           # TypeScript domain models
│   ├── utils/                           # Search/filter engine, map projection, URL state, validation
│   ├── App.tsx                          # Router, workspace state, JSON-LD & modal orchestration
│   ├── index.css                        # Tailwind CSS v4 entry & typography tokens
│   └── main.tsx                         # React entry point with BrowserRouter
├── index.html                           # HTML shell & meta defaults
├── metadata.json                        # App manifest metadata
├── package.json                         # Dependencies and scripts
├── vite.config.ts                       # Vite & Tailwind configuration
└── vitest.config.ts                     # Vitest & jsdom test configuration
```
