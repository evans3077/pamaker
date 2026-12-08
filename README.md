# Savanna Estates — Kenya Property Search

A modular, white-label property search and real estate advisory web application tailored for the Kenyan property market — covering residential homes, Grade-A corporate offices, industrial warehouses/godowns, and serviced land with interactive spatial mapping.

---

## Key Features

- **Split-Screen Search & Interactive Spatial Map (`InteractiveMapPane`, `SplitSearchLayout`)**
  - Interactive Nairobi & Kiambu arterial corridor map with a Diani & Nyali Coast inset, deterministic pin overlap separation, 400m privacy-zone circles, and optional *"Search as I move the map"* bounding-box filtering.
  - Synchronized hover/selection state between property cards and map pins, plus List, Grid, and Split Map workspace modes.
- **High-Impact Hero & Quick-Search Bar (`HeroBanner`)**
  - Full-bleed hero section with integrated intent/location/size quick-search bar that jumps directly into filtered results.
- **Kenyan Real Estate Domain Tooling**
  - **Dual-Currency Engine (`KES` / `USD`)** with instant switching and `localStorage` persistence.
  - **Domain-Specific Filters:** Purpose (Buy, Rent, Lease), Property Category (Houses & Villas, Offices, Warehouses & Godowns, Land & Plots), Kenyan location nodes, DSQ, 3-phase power, 40ft container truck access, borehole, backup generator, ready title, and off-plan toggles.
  - **Property Dossiers & Cost Calculators (`PropertyDetailPage`, `PropertyDetailModal`, `PropertyDossierContent`):**
    - Commercial lease estimator modeling base rent (KES/psf), service charge, and 16% VAT.
    - Residential mortgage & Stamp Duty estimator alongside Ardhisasa / EARB Cap 533 compliance signals.
    - Multi-photo gallery lightbox (`PropertyGalleryLightbox`) with keyboard navigation.
- **Conversion & Advisory Workflows**
  - Persistent property shortlist drawer (`ShortlistDrawer`) with shareable URL parameters.
  - Validated viewing booking (`ViewingBookingModal`) and landlord listing submission (`ListPropertyModal`) modals, plus WhatsApp deep-linking for local and diaspora inquiries.
- **SEO, AEO & GEO Support**
  - Dynamic per-route `<title>` and `<meta name="description">` updates (`syncDocumentMeta`) and Schema.org JSON-LD injection (`RealEstateAgent`, `AggregateRating`, and `FAQPage`).

---

## Routes

| Route | View |
| --- | --- |
| `/` and `/properties` | Main Hero + Split-Screen Property Search Workspace |
| `/property/:slug` | Dedicated Property Dossier page with gallery, calculators, and similar listings |
| `/locations` | Interactive Kenyan residential, commercial, and coastal/land corridor directory |
| `/services` | Agency mandates, EARB Cap 533 compliance, and diaspora management services |
| `/reviews` | Client testimonials, verified transaction standards, and review summaries |
| `/guides` | Stamp duty, 16% commercial VAT, tenure, and leasing benchmarks |
| `/warehouses/mombasa-road` | Pre-filtered corridor landing page for Mombasa Road warehouses |
| `/offices/westlands` | Pre-filtered corridor landing page for Westlands Grade-A offices |
| `/villas/karen` | Pre-filtered corridor landing page for Karen freehold villas |
| `/land/tatu-city` | Pre-filtered corridor landing page for Tatu City SEZ serviced land |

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
| `npm run clean` | Removes `dist` and `server.js` artifacts |

---

## White-Label Customization

Core branding, agency credentials, licensed advisors, contact channels, exchange rate defaults, and theme presets (`savanna-heritage`, `nairobi-corporate`, `coastal-resort`) are centralized in `src/config/siteConfig.ts`. Updating that file adapts the storefront for a new Kenyan brokerage client without modifying layout components.

---

## Project Structure

```text
├── docs/                                # Architecture, UX, SEO/GEO, and wireframe specs
├── public/                              # Static public assets & favicon
├── src/
│   ├── assets/images/                   # Optimized WebP hero and property photography
│   ├── components/                      # Header, hero, filters, map, cards, modals, footer
│   ├── config/                          # White-label agency & theme config (siteConfig.ts)
│   ├── data/                            # Kenyan listings, corridors, trust signals, FAQs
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

---

## Documentation

Additional planning, architecture, and design notes are included in the repository:

- `REAL_ESTATE_BASELINE_BLUEPRINT.md` — Full baseline blueprint for Kenyan real estate brokerages
- `PROJECT_PLAN.md` — Implementation roadmap and feature breakdown
- `REMEDIATION_PLAN.md` — UI, accessibility, and engineering remediation notes
- `GITHUB_SYNC.md` — Repository sync reference
- `docs/` — Modular specifications covering Django/PostgreSQL auto-indexing architecture (`01_*`), UI/UX flows (`02_*`), SEO/AEO/GEO & spatial maps (`03_*`), search wireframe (`04_*`), and hero design (`05_*`)
