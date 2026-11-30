# Savanna Estates — Master Implementation Plan (`PROJECT_PLAN.md`)

**Platform:** Savanna Estates Kenya (Residential, Grade-A Commercial Offices, Industrial Logistics Godowns & Serviced Land)  
**Architecture Baseline:** React 19 + Vite 8 + Tailwind CSS v4 + TypeScript + `react-router-dom` v7 + `motion`  
**Audit Date:** 2026-11-29  
**Blueprint Docs Reviewed:** `/REAL_ESTATE_BASELINE_BLUEPRINT.md`, `/docs/01_DJANGO_BACKEND_AND_AUTO_INDEXING.md`, `/docs/02_UI_UX_DESIGN_AND_USER_FLOWS.md`, `/docs/03_SEO_AEO_GEO_AND_SPATIAL_MAPS.md`, `/docs/04_SEARCH_PAGE_WIREFRAME_AND_MAP_UX.md`, `/docs/05_HERO_SECTION_DESIGN_AND_CONVERSION.md`

---

## 1. Project Scope & Audit Summary

### 1.1 Architectural Context vs. Blueprint Docs
The `.md` documentation specifies a target **Django 5 + PostGIS + Google Maps Places API** production architecture, whereas this workspace runs as a **client-side React SPA** powered by typed Kenyan property datasets (`/src/data/properties.ts`, `/src/data/locations.ts`, `/src/data/agencyContent.ts`) and an interactive vector corridor map (`/src/components/InteractiveMapPane.tsx`). All UX flows, Kenya market calculators, Ardhisasa/EARB Cap 533 trust patterns, and spatial search specifications from Docs 02–05 apply directly to the SPA, while preserving clean module boundaries for future API/Django integration.

### 1.2 Verified Working Baseline (Completed Prior to Audit)
- **Multi-Page Routing (`/src/App.tsx`, `/src/utils/navigation.ts`, `/src/pages/`):** Separate React Router routes for `/`, `/properties`, `/locations`, `/services`, `/reviews`, and `/guides`, with legacy `#/` hash route redirect support.
- **KES / USD Currency Engine (`/src/utils/propertySearch.ts`):** Dual-currency price formatting (`KES_PER_USD = 129`), `per_sqft_month`, `per_month`, `per_acre`, and `total` pricing bases, plus compact map-pin labels (`KES 98M`, `$ 0.35/psf`).
- **12 Verified Kenyan Property Listings (`/src/data/properties.ts`):** Covers Houses/Villas, Apartments, Grade-A Offices, Logistics Godowns, and Serviced Land across 10 Kenyan nodes (Karen, Runda, Westlands, Kilimani, Upper Hill, Mombasa Road, Tatu City, Industrial Area, Ruiru, and Nyali & Diani).
- **Spatial Map Pane (`/src/components/InteractiveMapPane.tsx`):** Nairobi & Kiambu arterial corridor projection, Map/Satellite style switcher, Kenyan Wayfinding landmark anchors, Diani & Nyali Coast Inset, 400m privacy-zone circles, zoom/reset controls, and "Search as map moves" bounding-box filtering.
- **Kenyan Calculators & Contextual FAQs:** Commercial Rent + Service Charge + 16% VAT estimator and Residential Mortgage + Stamp Duty (4% urban / 2% rural) calculator inside `PropertyDetailModal.tsx`; route-scoped FAQs via `FaqSection.tsx`; Schema.org `RealEstateAgent` + `FAQPage` JSON-LD injection.
- **Initial Unit Tests (`/src/utils/propertySearch.test.ts`):** 15 passing tests using `node:test`.

### 1.3 Audit Gaps, Bugs & Missing Production Polish
1. **Duplicate Search & Currency Controls on `/`:** `HeroBanner.tsx` renders a Quick-Search Dock (`#hero-quick-location`, node select, adaptive spec select, `KES/USD` toggle, horizontal-overflow intent tabs where `Land & Plots` clips on 390px) immediately above `WorkspaceToolbar` (`SearchHeader.tsx`), which renders a second keyword search input (`#kenya-location-search`), a second `KES/USD` toggle, and `PropertyGrid.tsx` adds a third category pill strip directly below. Furthermore, `HeroBanner` holds disconnected local state that does not sync back when sidebar/grid filters change.
2. **No URL Query Synchronization or Storage Persistence:** `filters`, `sort`, `currency`, `viewMode`, and `shortlistIds` exist only in `App.tsx` React state. Refreshing loses all active filters and saved properties. Additionally, `PropertyDetailModal.tsx` copies `/#ref=KE-...` as a share link, but `App.tsx` never parses `#ref=` or `/property/:slug` on load—so shared links land on an uncontextualized home view.
3. **No Dedicated Property Detail Route (`/property/:slug`) or Multi-Photo Gallery:** Clicking `View Details` only opens a modal (`PropertyDetailModal.tsx`). Each `Property` only stores a single `imageUrl` while UI badges display `14 photos` / `22 photos` (and several listings share identical stock JPGs), with no real multi-photo gallery or lightbox.
4. **Incomplete Conversion Form Validation & Feedback:**
   - `ViewingBookingModal.tsx`, `ListPropertyModal.tsx`, and `ConversionFooter.tsx` lack strict Kenya/international phone validation (`+254 7xx`, `07xx`, `01xx`, E.164), strict email regex validation, past-date rejection on viewings, confirmation reference codes, and explicit Privacy Zone pin-unlock confirmation.
   - `ShortlistDrawer.tsx` lacks a "Copy Shareable Shortlist Link" action, "Clear Shortlist" button, `localStorage` persistence, and formatted KES/USD pricing in WhatsApp batch messages.
5. **Map Interaction & Responsive Viewport Polish:**
   - Nearby markers (e.g., Westlands `prop-3` / `prop-12` and Tatu City `prop-5` / `prop-6`) sit close together without overlap separation; map pan controls only pan east via a generic pin icon (`MapPin`), lacking directional N/S/E/W or drag-pan support; selecting a listing card doesn't scroll/focus its map preview cleanly.
   - Tablet (`768px`–`1023px`) hides desktop split view and relies on mobile-only bottom toggle bars; `SplitSearchLayout.tsx` locks `lg:h-[calc(100vh-128px)]` which leaves awkward vertical clipping on shorter laptop viewports (`1280x720`).
6. **Code Structure & Test Tooling Gaps:**
   - Redundant page file naming (`src/components/LocationsPage.tsx` vs `src/pages/LocationsPage.tsx`; `src/components/GuidesPage.tsx` vs `src/pages/GuidesPage.tsx`).
   - `package.json` has **no `"test"` script** and **no `vitest` / `@testing-library/react`** setup; automated DOM, routing, accessibility, and responsive checks are not yet wired into `npm test`.
   - Document `<title>` and `<meta name="description">` are static across all routes instead of reflecting active pages/properties.

---

## 2. Prioritized Phased Roadmap

### Phase 1: Core Architecture, Routing & State Integrity
*Goal: Establish a clean single source of truth for search/filter/route state, remove redundant UI controls visible on mobile & desktop, persist user state, and wire the `npm test` (Vitest) test runner.*

- **P1-T1 — Deduplicate & Unify Search Controls (`HeroBanner`, `WorkspaceToolbar`, `PropertyGrid`):**
  - Remove redundant `KES/USD` toggle and duplicate keyword input conflict between `HeroBanner` and `WorkspaceToolbar`, or cleanly separate hero editorial intent launch from the unified workspace search/currency toolbar so mobile (`390px`) and desktop (`1280px`) never display two competing search inputs and two stacked currency toggles back-to-back.
  - Ensure all 6 hero intent tabs (`All`, `Buy`, `Rent`, `Offices`, `Warehouses`, `Land & Plots`) are cleanly accessible on mobile without awkward horizontal clipping, and keep Hero state two-way synced with `SearchFilters`.
- **P1-T2 — URL Search-Param State Sync & Deep-Link Hydration:**
  - Create a pure, unit-tested URL query serialization utility (`searchParamsFromFilters` / `filtersFromSearchParams`) syncing `purpose`, `category`, `q`, `nodes`, `minPrice`, `maxPrice`, `beds`, `sqft`, `acres`, `dsq`, `power`, `truck`, `borehole`, `gen`, `title`, `offplan`, `sort`, `currency`, and `view` to URL query parameters (`?purpose=lease&category=warehouse&currency=USD`).
  - Handle `#ref=KE-...` deep-link parameters cleanly on initial boot and persist `currency` and `shortlistIds` in `localStorage`.
- **P1-T3 — Dynamic Route `<title>` / Meta Updates & Page Component Consolidation:**
  - Normalize `src/components/LocationsPage.tsx` and `src/components/GuidesPage.tsx` naming (rename view sections or consolidate cleanly inside `src/pages/`) to eliminate two files per route name.
  - Add smooth, accessible route transitions and dynamic `document.title` + meta description updates per route (`/`, `/locations`, `/services`, `/reviews`, `/guides`).
- **P1-T4 — Mobile (`390px`) & Tablet First-Fold Integrity:**
  - Refine mobile hero-to-toolbar spacing after control deduplication so the first property card remains prominently visible above the fold on `390x844` without cramped controls or horizontal overflow (`scrollWidth <= innerWidth`).
- **P1-T5 — Install & Configure Vitest (`npm test`):**
  - Install `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, and `jsdom`; configure `"test": "vitest run"` in `package.json` and port/expand existing unit tests cleanly so every phase ends with `npm test` + `npm run build` + `npm run lint`.

---

### Phase 2: Real Estate Agency UX & Conversion Flows
*Goal: Turn every inquiry, shortlist, and property inspection touchpoint into a high-trust Kenyan real estate conversion funnel.*

- **P2-T1 — Dedicated Property Detail Page (`/property/:slug`) + Quick-View Synchronization:**
  - Add `/property/:slug` route (`PropertyDetailPage.tsx`) sharing modular dossier sections (Overview, Commercial Rent/VAT & Mortgage/Stamp Duty Calculators, Wayfinding & Privacy Zone Unlocking, Assigned EARB Agent card) while retaining smooth back-navigation to preserved search filters; update `PropertyCard` and Share URLs to link to `/property/:slug`.
- **P2-T2 — Enhanced Shortlist Drawer (`ShortlistDrawer.tsx`):**
  - Persist saved `shortlistIds` across sessions; allow copying a shareable shortlist URL (`/?saved=prop-1,prop-2`), clearing all saved items with confirmation, viewing individual card specs/prices in the active currency (`KES`/`USD`), and sending formatted multi-property WhatsApp tour requests including prices and Ref codes.
- **P2-T3 — Validated Booking, Listing Mandate & Callback Forms:**
  - Implement a shared, unit-tested validation utility (`src/utils/validation.ts`) enforcing Kenyan/international phone normalization (`+254 7xx/1xx`, `07xx/01xx`, E.164), RFC-compliant email validation, future-date validation on `ViewingBookingModal.tsx`, numeric/rate checks on `ListPropertyModal.tsx`, and phone/message validation on `ConversionFooter.tsx`.
  - Generate instant confirmation reference numbers (e.g., `SE-VW-XXXX`), unlock exact coordinates/directions feedback when booking an `approximate_radius` privacy-zone listing, and provide a one-click `"Continue on WhatsApp"` escalation button pre-filled with the user's booking details.
- **P2-T4 — Pre-Filled WhatsApp Deep-Linking Audit Across All Surfaces:**
  - Verify every WhatsApp anchor (`PropertyCard`, `PropertyDetailPage`/`Modal`, `InteractiveMapPane`, `ShortlistDrawer`, `SplitSearchLayout` mobile sticky bar, `ConversionFooter`) includes the property `refCode`, `locationNode`, formatted price in active currency, and sanitized E.164 recipient.

---

### Phase 3: Kenyan Market Domain Polish & Visual Hierarchy
*Goal: Elevate spatial map usability, title/trust badge clarity, gallery depth, and visual hierarchy across mobile, tablet, and desktop.*

- **P3-T1 — Responsive Layout Refinement (`390px`, `768px–1024px`, `1280px–1440px`):**
  - Fix desktop split-pane height responsiveness (`SplitSearchLayout.tsx`) across `1280x720` and `1440x900` so scroll containers never clip content awkwardly, and add an ergonomic tablet (`768px`–`1023px`) list/map switcher + filter drawer polish.
- **P3-T2 — Two-Way Map Pin Synchronization, Overlap Separation & Drag/Directional Pan (`InteractiveMapPane.tsx`):**
  - Separate overlapping coordinate pins (e.g., Westlands & Tatu City clusters) with deterministic micro-offsets or spider/offset rendering when close at default zoom.
  - Add smooth drag-to-pan + 4-way/reset map navigation controls, auto-pan/highlight pulse when hovering or selecting a property card, and clear Privacy Zone vs. Exact Pin visual distinction in map popovers.
- **P3-T3 — Ardhisasa, EARB Cap 533 & Kenya Utility Clarity:**
  - Surface clear tooltip/inline verification explanations for `Ardhisasa Title Verified`, `Sectional Properties Act`, `3-Phase KPLC Power`, and `400m Privacy Zone` across cards and detail views without introducing pill clutter (maintaining crisp Savanna Editorial Minimalism tokens).
- **P3-T4 — Multi-Image Gallery & Interactive Lightbox:**
  - Upgrade `Property` schema (`images: string[]` with architectural/interior/exterior angles per asset using verified local assets + descriptive captions), add interactive thumbnail switcher & keyboard-accessible full-screen Lightbox modal in Property Detail views, and align displayed photo counts with actual gallery items cleanly.

---

### Phase 4: End-to-End Testing, Accessibility & Performance Audit
*Goal: Prove zero regressions, keyboard/screen-reader compliance, responsive stability across 3 viewports, and clean production bundles.*

- **P4-T1 — Expanded Vitest Unit & Component Test Suite:**
  - Achieve comprehensive Vitest coverage across pure logic (`propertySearch.ts`, `navigation.ts`, new `urlState.ts`, `validation.ts`) and React Testing Library component interactions (filter updates, URL sync, currency switch, shortlist toggle, booking validation, FAQ accordion).
- **P4-T2 — Accessibility (WCAG 2.1 AA) Audit:**
  - Enforce `Escape`-key dismissal, focus restoration, and focus trapping on modals/drawers (`PropertyDetailModal`, `ViewingBookingModal`, `ListPropertyModal`, `ShortlistDrawer`, mobile `FilterSidebar`), proper `aria-live` announcements for filter result counts and form alerts, and contrast verification on scrims and muted labels.
- **P4-T3 — Multi-Viewport Playwright Inspection (`390x844`, `768x1024`, `1280x800`):**
  - Inspect rendered DOM, screenshots, horizontal overflow (`scrollWidth <= innerWidth`), broken images (`naturalWidth > 0`), Web Fonts loading, console/network errors (0 allowed) across all routes and interactive flows.
- **P4-T4 — Production Build & Bundle Hygiene:**
  - Verify `npm run lint` (`tsc --noEmit`), `npm test`, `npm run build`, and `dist/` asset resolution (`vite preview`) with zero warnings/errors.

---

### Phase 5: Visual & Media Upgrade — Hero Section & Property Imagery
*Goal: Elevate property photography and architectural showcase presence with a media-first hero canvas, translucent hover/focus/tap glass filter overlay, taller balanced property media frames, inline side carousel controls, and viewport-gated auto-sliding.*

- **P5-T1 — Media-First Hero Canvas & Subtle Glass Filter Overlay (`HeroBanner.tsx`):**
  - Upgrade hero canvas height across mobile (`min-h-[440px]`), tablet (`sm:min-h-[540px]`), and desktop (`lg:min-h-[620px] xl:min-h-[650px]`) with optional `<video>` playback + smooth poster fallback and `prefers-reduced-motion` gating.
  - Keep the search/filter bar inside the bottom of the hero in a subtle translucent smoked-glass state (`data-glass-state="resting"`) that transitions cleanly to high-clarity ivory glass (`"expanded"`) on hover, focus-within, or tap, with `Minimize`, `Escape`, and outside-tap collapse.
- **P5-T2 — Taller Balanced Property Framing (`PropertyCard`, `PropertyDetailPage`, `PropertyDetailModal`):**
  - Increase vertical photo proportions (`aspect-[10/11] sm:aspect-square max-h-[340px]` on cards, `aspect-[4/3] sm:aspect-[3/2] max-h-[540px]` on dossier hero, `h-60 sm:h-72` on overview modal) with `object-cover object-center` so architecture, interiors, plots, and godown bays shine without clipping or awkward stretch.
- **P5-T3 — On-Card Side Controls & Viewport-Aware Auto-Sliders (`useViewportAutoSlider.ts`):**
  - Build pure gating helpers + React hook (`IntersectionObserver` threshold `0.3`, tab visibility, `prefers-reduced-motion`, hover/focus pause, manual interaction pause, and nested Lightbox pause) plus inline `ChevronLeft`/`ChevronRight` buttons with `preventDefault`/`stopPropagation` across cards, detail pages, and modals.
- **P5-T4 — Phase 5 Unit/RTL Tests & Multi-Viewport Chromium Visual Verification:**
  - Add targeted Vitest + RTL tests covering glass overlay states and viewport-gated auto-sliding; verify `390x844`, `768x1024`, and `1280x800` visually in headless Chromium.

---

## 3. Progress Tracker Table

| Phase | ID | Task | Status | Acceptance Criteria | Required Verification / Test Check |
|---|---|---|---|---|---|
| **Phase 1** | P1-T1 | Deduplicate hero vs. workspace search & currency controls; sync Hero intent with `SearchFilters` | `[x]` | Only one active search input + currency toggle shown in stacked mobile/desktop workflow; clicking sidebar/grid updates hero intent state; all 6 vertical tabs usable on 390px | RTL interaction test + Playwright visual check at `390px` & `1280px` |
| **Phase 1** | P1-T2 | URL query param state sync (`?purpose=...&category=...&currency=...`) + `localStorage` persistence + `#ref=` hydration | `[x]` | Changing filters, sort, currency, or view updates URL query string; reloading restores exact filtered results & shortlist | Vitest unit tests (`searchParams` roundtrip) + Playwright reload check |
| **Phase 1** | P1-T3 | Consolidate `components/*Page.tsx` duplication & add per-route `<title>` / meta sync | `[x]` | Zero duplicate page filenames between `src/components/` and `src/pages/`; each route updates `document.title` accurately | `tsc --noEmit` + route navigation Vitest test |
| **Phase 1** | P1-T4 | Mobile (`390px`) & tablet first-fold polish after toolbar unification | `[x]` | First property card visible above/near fold on `390x844`; zero horizontal overflow across all pages | Playwright viewport check (`390x844`, `768x1024`, `1280x800`) |
| **Phase 1** | P1-T5 | Install & configure Vitest + Testing Library + `"test"` npm script | `[x]` | `npm test` runs all unit & DOM tests cleanly in Node/jsdom without flags | `npm test` + `npm run build` + `npm run lint` |
| **Phase 2** | P2-T1 | Dedicated `/property/:slug` detail page (`PropertyDetailPage.tsx`) + canonical share links | `[x]` | Navigating to `/property/:slug` renders full dossier, calculators & directions directly; preserves filter history on Back | RTL route test + Playwright `/property/:slug` navigation check |
| **Phase 2** | P2-T2 | Enhanced `ShortlistDrawer`: shareable link copy, clear-all, formatted WhatsApp batch tour request | `[x]` | Shortlist persists on reload, copies valid share URL, exports Ref codes & formatted prices to WhatsApp | RTL component test + Playwright shortlist flow |
| **Phase 2** | P2-T3 | Kenyan phone/email/date validation + confirmation ref codes + privacy-pin unlock feedback across all forms | `[x]` | Invalid phone (`abc`, `<9 digits`) or past viewing dates show inline accessible error; valid submission generates Ref code & WhatsApp handoff; privacy-zone listings confirm pin unlock | Vitest `validation.test.ts` + RTL form tests |
| **Phase 2** | P2-T4 | Full WhatsApp deep-linking audit (`Ref`, price in active currency, sanitized number) | `[x]` | Every WhatsApp CTA encodes valid `https://wa.me/254...` URL with dynamic listing details | Vitest unit assertions + DOM link attribute inspection |
| **Phase 3** | P3-T1 | Responsive desktop (`1280px–1440px`) & tablet (`768px–1024px`) split-layout polish | `[x]` | Comfortable pane heights at `1280x720`; clean tablet filtering & map switching; zero overlapping fixed bars | Playwright screenshots at `390px`, `768px`, `1024px`, `1280px`, `1440px` |
| **Phase 3** | P3-T2 | Map pin overlap separation, drag/4-way pan, and two-way card-to-pin focus sync | `[x]` | Overlapping Westlands/Tatu markers individually clickable; hovering/selecting card highlights & centers pin smoothly | RTL map interaction test + Playwright pin-click test |
| **Phase 3** | P3-T3 | Kenyan market trust badge clarity (Ardhisasa, Cap 533, 3-Phase, 400m Privacy Zone) | `[x]` | Clear contextual trust labels without pill clutter; verified typography & `tabular-nums` alignment | Visual Playwright review against editorial baseline |
| **Phase 3** | P3-T4 | Multi-photo gallery array (`images[]`) + keyboard-accessible Lightbox viewer | `[x]` | Each property provides gallery navigation + lightbox modal (`ArrowLeft`/`ArrowRight`/`Escape`), with accurate photo counts | RTL lightbox test + Playwright image `naturalWidth > 0` check |
| **Phase 4** | P4-T1 | Full Vitest suite covering utilities, URL state, validation, routing & UI interactions | `[x]` | All unit and component tests pass with zero warnings | `npm test` |
| **Phase 4** | P4-T2 | Accessibility audit (modal `Escape`, focus management, ARIA roles, color contrast) | `[x]` | All dialogs close on `Escape`, restore trigger focus, announce alerts with `role="alert"`, pass contrast checks | RTL keyboard/ARIA tests + Playwright audit |
| **Phase 4** | P4-T3 | Full Playwright E2E responsive audit (`390px`, `768px`, `1280px`) | `[x]` | 0 console errors, 0 failed network/image loads, 0 horizontal overflow across all 6 routes + `/property/:slug` | Playwright CLI headless verification |
| **Phase 4** | P4-T4 | Final production build & type-check gate | `[x]` | `npm run lint`, `npm test`, and `npm run build` succeed with exit code 0 | `npm run lint && npm test && npm run build` |
| **Phase 5** | P5-T1 | Media-first hero canvas + translucent glass overlay filter (hover/focus/tap reveal + Escape/Minimize collapse) | `[x]` | Hero height `>= 600px` desktop / `>= 430px` mobile; dock starts resting & reveals crisp clarity on hover/focus/tap with WCAG AA contrast | Vitest RTL test + Playwright DOM/screenshot check |
| **Phase 5** | P5-T2 | Taller balanced property media framing across cards, detail pages, and modals | `[x]` | Property photos show richer architectural height without stretching, clipping, or card footer overflow | Playwright bounding-box & visual inspection (`390px`, `768px`, `1280px`) |
| **Phase 5** | P5-T3 | Viewport-gated auto-slider (`IntersectionObserver`) + inline side Prev/Next controls | `[x]` | Slides cycle only when visible (`isIntersecting`), pause on hover/focus/hidden/reduced-motion/manual click; arrows don't trigger navigation | `useViewportAutoSlider.test.ts` + RTL card test + Playwright click test |
| **Phase 5** | P5-T4 | Phase 5 verification gate (Vitest, `tsc`, `vite build`, multi-viewport Chromium audit) | `[x]` | Zero test/lint/build/console/image/overflow errors after final Phase 5 edits | `npm test && npm run lint && npm run build` + Playwright CLI |

---

## 4. Verification Log
- **Baseline (Pre-Phase 1 Audit — 2026-11-29):** Read all 6 `.md` blueprints and audited all files in `/src/` and root config. Baseline runs `tsc --noEmit` cleanly and 15/15 `node:test` assertions via `npx tsx --test`, but lacks `npm test` / Vitest, URL query sync, `/property/:slug` routes, multi-photo galleries, strict Kenyan phone/date validation, and has duplicate search/currency bars in `HeroBanner` + `WorkspaceToolbar`.
- **Phase 1 Gate (Verified 2026-11-29):** Completed `P1-T1`–`P1-T5`. `npm test` passed (`3` files, `25/25` tests via Vitest + RTL), `tsc --noEmit` passed, `vite build` succeeded. Playwright verification confirmed `0` horizontal overflow at `1280x800`, `768x1024`, and `390x844` (`firstCardTop: 531.5`), `0` broken images, `0` console errors, `searchInputs: 1`, live reload persistence of `?category=warehouse&nodes=Mombasa+Road&currency=USD`, and `#ref=KE-RES-208` modal hydration.
- **Phase 2 Gate (Verified 2026-11-29):** Completed `P2-T1`–`P2-T4`. Added `/property/:slug` (`PropertyDetailPage.tsx`), extracted shared `PropertyDossierContent.tsx`, upgraded `ShortlistDrawer` (`?saved=` hydration, share link copy, 2-step Clear All, formatted batch WhatsApp tour links), implemented `src/utils/validation.ts` (`+254`/diaspora phone normalization, RFC email, future-date rejection, `SE-VW`/`SE-LST`/`SE-CB` refs, `noValidate` forms, privacy-zone pin unlock card), and standardized WhatsApp deep-links via `AGENCY_PROFILE`. `npm test` passed (`5` files, `36/36` tests), `tsc --noEmit` & `vite build` passed. Playwright verified `/property/:slug` on desktop (`1280x800`) & mobile (`390x844`), `?saved=prop-1,prop-2` drawer hydration, and `768x1024` viewing validation -> `SE-VW-6793` privacy unlock -> pre-filled WhatsApp `href` with `0` console errors, `0` broken images, and `0` horizontal overflow.
- **Phase 3 Gate (Verified 2026-11-29):** Completed `P3-T1`–`P3-T4` plus user-requested route-aware `ContextualConversionBand` outside footer. Added deterministic map pin separation (`mapProjection.ts`), pointer drag & 4-way pan + off-center card-hover pan (`InteractiveMapPane.tsx`), Kenyan Compliance explanations (`trustSignals.ts`), 4-photo galleries + keyboard Lightbox (`PropertyGalleryLightbox.tsx`), and tablet `List View`/`Map View` switcher (`SplitSearchLayout.tsx`). `npm test` passed (`7` files, `42/42` tests), `tsc --noEmit` & `vite build` passed. Playwright verified `1280x720` split cards (`cardWidth: 208`, `waRight: 507 < cardRight: 524`, `0` overflow, `0` console errors), lightbox keyboard nav, tablet/mobile layouts, and route-aware conversion band before footer.
- **Phase 4 Gate (Verified 2026-11-29):** Completed `P4-T1`–`P4-T4`. Added shared `useModalAccessibility` hook enforcing `Escape` dismissal (including nested Lightbox isolation), initial focus entry, `Tab`/`Shift+Tab` trapping, and trigger focus restoration across all 5 dialogs/drawers (`PropertyDetailModal`, `ViewingBookingModal`, `ListPropertyModal`, `ShortlistDrawer`, mobile `FilterSidebar`), `aria-live="polite"` result announcements + `role="status"` empty state in `PropertyGrid`, and `aria-controls` linking in `FaqSection`. `npm test` passed (`8` files, `48/48` tests), `tsc --noEmit` & `vite build` passed. Playwright verified all routes (`/`, `/locations`, `/services`, `/reviews`, `/guides`, `/property/:slug`) across `390x844`, `768x1024`, and `1280x800` with `0` console errors, `0` broken images, `0` horizontal overflow, route-aware `#conversion-band` placement before `<footer>`, and working `Escape` + focus restoration in Chromium.
- **Phase 5 Gate (Verified 2026-11-29):** Completed `P5-T1`–`P5-T4` (Visual & Media Upgrade) plus resting-glass refinement. Lightened the hero bottom scrim (`to-[#141517]/18`) so hero photography stays vivid through the whisper-light frosted glass overlay (`bg-white/[0.08] backdrop-blur-[5px]` with translucent selects/CTA and `Expand` trigger) at rest, transitioning smoothly to crisp `bg-white/95 backdrop-blur-xl` on hover, focus-within, or tap (with `Minimize`, `Escape`, and outside-tap collapse). Upgraded card, dossier hero, and overview modal image proportions (`aspect-[10/11] sm:aspect-square max-h-[340px]` on cards, `3/2 max-h-[540px]` on `/property/:slug`, `h-60 sm:h-72` on modal) with inline Left/Right side arrow buttons (`preventDefault`/`stopPropagation`) and `useViewportAutoSlider` (`IntersectionObserver` threshold `0.3`, visibility/reduced-motion/hover/focus/Lightbox/manual-step pauses). `npm test` passed (`10` files, `53/53` tests), `tsc --noEmit` & `vite build` passed. Multi-viewport Chromium verification confirmed `0` console errors, `0` broken images, `0` horizontal overflow across `1280x800` (resting + real mouse `.hover()` expanded), `768x1024`, `390x844` (resting + tapped expanded), and `/property/:slug`.
- **Full Visual Audit Pass (Verified 2026-11-29):** Audited every route (`/`, `/locations`, `/services`, `/reviews`, `/guides`, `/property/:slug`), map popovers, booking modals, conversion band, and footer across `1280x800`, `768x1024`, and `390x844`. Fixed Mombasa Road/Ruiru right-edge pin clipping (`mapProjection.ts`), single-line popover footer alignment (`InteractiveMapPane.tsx`), crisp slide crossfade timing (`HeroBanner.tsx`), mobile sticky conversion bar on `/property/:slug` (`PropertyDetailPage.tsx`), mobile Google rating link wrap (`ReviewsSection.tsx`), and lining sans KPI figures (`ServicesTrustSection.tsx`). Re-verified clean screenshots, zero broken images, zero console errors, zero horizontal overflow, `npm test` (53/53), `tsc --noEmit`, and `vite build`.
- **Ultra-Sheer Hero & Remediation Phase A Gate (Verified 2026-11-30):** Refined `HeroBanner.tsx` resting glass overlay to ultra-sheer (`bg-[#141517]/[0.10] backdrop-blur-[2px] border-white/15`) and completed Remediation Phase A (`PA-0`–`PA-6` tracked in `/REMEDIATION_PLAN.md`: lazy-loaded `InteractiveMapPane`, keyboard skip-to-list + `Escape` focus restore, `PAGE_SIZE = 6` pagination + empty-state corridor chips, `aria-invalid`/`aria-describedby` validation, 14-min EAT SLA confirmation + Google Calendar link, and canonical `/property/:slug` WhatsApp links). Verified `npm test` (`10` files, `53/53`), `tsc --noEmit`, `vite build`, and live `1280x800` + `390x844` Chromium views (`0` console errors, `0` broken images, `0` overflow).
- **Remediation Phases B & C Gate (Verified 2026-11-30):** Completed all remaining critique phases (`PB-1`–`PB-5` and `PC-1`–`PC-5` tracked in `/REMEDIATION_PLAN.md`). Phase B delivered live filter sync feedback, category-differentiated map pins + legend, interactive deposit/escalation commercial move-in estimator + residential lifestyle blocks, `ShortlistDrawer` combined tour booking (`SE-GRP-*`), `localStorage` mobile List/Map memory, and pinned mobile filter drawer scrolling. Phase C delivered `src/config/siteConfig.ts`, semantic corridor SEO landing routes (`/warehouses/mombasa-road`, `/offices/westlands`, `/villas/karen`, `/land/tatu-city`), `LocationsPage` schematic corridor mini-maps + `Best For` tags, tailored `Services` CTAs, `ConversionFooter` licensed EARB principals, `Guides` freshness/methodology/deep-links, `Reviews` deal attributions, and printable PDF dossier mode. Final check passed `npm test` (`11` files, `58/58`), `compile_applet`, `lint_applet`, and headless Chromium checks at `1280x800`, `768x1024`, and `390x844` (`0` console errors, `0` broken images, `0` overflow).
