# Savanna Estates — Theme Critique Synthesis & Remediation Plan (`REMEDIATION_PLAN.md`)

**Platform:** Savanna Estates Kenya (`estates` / 30 Estates)  
**Source Critique:** `/public/assets/aistudio/30estates-theme-critique_85676434.md`  
**Cross-Referenced Plan:** `/PROJECT_PLAN.md` (Phases 1–5 & Visual Pass Baseline)  
**Last Synced:** 2026-11-30  

---

## 1. Baseline & Goal Alignment

### 1.1 Strategic Alignment
1. **Primary Goal — Live Kenyan Real Estate Agency Site:** Double down on Savanna Estates' high-trust Kenyan differentiation: EARB Cap 533 licensing, Ardhisasa title screening, KES/USD currency clarity, commercial/industrial 16% VAT + service charge modeling, 400m privacy-zone pin protection, zero viewing fees, and diaspora-ready WhatsApp + video-tour workflows.
2. **Secondary Readiness — Clean Theme & Market Configurability Boundaries:** Keep agency identity, trust metrics, currency exchange rates, and Kenyan market strings cleanly isolated in typed configuration/data modules (`src/data/agencyContent.ts`, `src/data/trustSignals.ts`, `src/data/properties.ts`, `src/data/locations.ts`) without diluting live Kenyan domain specificity.

### 1.2 Completed Baseline vs. Remaining Critique Gaps
- **Already Completed (`[x]` in `PROJECT_PLAN.md`, Verified at 10 Test Files / 53 Passing Tests):**
  - Multi-page SPA architecture (`/`, `/properties`, `/locations`, `/services`, `/reviews`, `/guides`, `/property/:slug`), two-way URL query sync, `localStorage` currency & shortlist persistence, `#ref=` modal hydration.
  - Deduplicated single search bar and single KES/USD currency switcher.
  - Dedicated property dossier route (`/property/:slug`), 4-photo galleries + keyboard Lightbox (`ArrowLeft`/`ArrowRight`/`Escape`), Kenyan compliance explanations (`Ardhisasa`, `Sectional Properties Act`, `3-Phase KPLC`, `400m Privacy Zone`).
  - Kenyan phone/email/future-date validation (`validation.ts`) with `SE-VW`/`SE-LST`/`SE-CB` reference codes and privacy-zone pin unlock.
  - Route-aware `ContextualConversionBand` positioned consistently before `<footer>`.
  - Media-first hero canvas (`HeroBanner.tsx`), balanced taller property image frames (`PropertyCard`, `PropertyDetailPage`, `PropertyDetailModal`), inline side carousel controls, and viewport-gated auto-sliders (`useViewportAutoSlider.ts`).
- **Remaining Gaps Surfaced by `30estates-theme-critique.md` + Visual Review:**
  - **Visual Urgent Fix (Hero Resting Glass):** Strip remaining milky blur/fill opacity (`backdrop-blur-[5px]` + `bg-white/[0.08]`) from the resting hero filter dock in `HeroBanner.tsx` so hero photography shines through unobstructed until hover/focus/tap.
  - **Phase A (P0):** Map keyboard/screen-reader accessibility & explicit list-only fallback, `aria-live` filter/pagination feedback, persistent `<label>` + `aria-invalid` + `aria-describedby` form validation, SLA response time + calendar/WhatsApp fallback confirmation UX, canonical listing URL + Ref prefill on all WhatsApp deep links, pagination (`Show More`) + empty-state nearby-node recovery chips, and lazy-loading the interactive map with CLS-safe skeletons & hero LCP sizing.
  - **Phase B (P1):** Live filter feedback clarity & reduced top/sidebar visual redundancy, map pin differentiation by property type (residential / office / warehouse / land), interactive Rent + SC + VAT + deposit move-in estimator upgrade + residential utility/lifestyle blocks, shortlist multi-inquiry tour summary + comparable corridor listings polish, and persistent mobile List/Map mode memory + full-height mobile filter sheet clarity.
  - **Phase C (P2):** Vertical + location landing routes (`/warehouses/mombasa-road`, `/offices/westlands`, `/villas/karen`, `/land/tatu-city`), deeper location node mini-maps & `Best For` tags, contextual service-pack CTAs + guide last-updated/methodology + deep links into filtered search, printable property dossier view, and theme/merchant brand preset & editable license/KPI config abstraction.

---

## 2. Sequential Remediation Roadmap

### Phase A — P0 Production, Accessibility Foundation & Ultra-Sheer Hero
*Goal: Eliminate every P0 accessibility, conversion-reliability, pagination, and performance risk while making the resting hero filter overlay ultra-sheer.*

- **PA-0 — Ultra-Sheer Hero Resting Filter Overlay (`HeroBanner.tsx` & `PROJECT_PLAN.md`):**
  - Strip milky blur and heavy nested backgrounds at rest (`bg-[#141517]/[0.12] backdrop-blur-[2px] border-white/15`, transparent resting `<select>` and inactive tabs with crisp `[text-shadow:0_1px_4px_rgba(0,0,0,0.85)]`, compact vertical footprint), smoothly expanding (`200ms`) into `bg-white/95 backdrop-blur-xl` on hover/focus/tap.
- **PA-1 — Map Accessibility & List-Only Equivalent Path (`InteractiveMapPane.tsx`, `SplitSearchLayout.tsx`):**
  - Give the map proper `role="region"` + accessible name, keyboard/screen-reader skip link (`"Skip map to property list"` / `"Switch to List View"`), `Escape` to close pin preview and return focus to triggering pin, and clear accessible summary of pin locations without requiring spatial pointer interaction.
- **PA-2 — Dynamic Filter `aria-live` Announcements & Modal Focus Hygiene (`PropertyGrid.tsx`, `FilterSidebar.tsx`):**
  - Announce live filtered + paginated result totals (`Showing 1–6 of 12 verified listings · No viewing fees`) via `aria-live="polite" aria-atomic="true"` and verify `Escape` + focus trap + focus return across all drawers/modals.
- **PA-3 — Form `aria-describedby` / `aria-invalid` Error Linking & Post-Submit SLA UX (`ViewingBookingModal.tsx`, `ListPropertyModal.tsx`, `ContextualConversionBand.tsx`, `validation.ts`):**
  - Return targeted `field` keys from `validation.ts`; bind `aria-invalid` and `aria-describedby` on form inputs to visible `role="alert"` messages; ensure high WCAG AA contrast on all labels/inputs; upgrade all post-submit confirmations with explicit *"within 14 minutes during business hours (EAT)"* SLA, structured next steps, Add-to-Google-Calendar action (for scheduled viewings), and WhatsApp escalation CTA.
- **PA-4 — WhatsApp Deep Links Prefilled with Property Ref + Canonical Listing URL (`propertySearch.ts`, `ConversionFooter.tsx`, `SplitSearchLayout.tsx`):**
  - Ensure `buildWhatsAppInquiryUrl`, `buildBatchShortlistWhatsAppUrl`, and `buildBookingWhatsAppUrl` include both `Ref: <refCode>` and canonical `/property/<slug>` link URL; include current page context on desk WhatsApp links.
- **PA-5 — Pagination (`Show More`) + Total Counts & Empty-State Corridor Recovery (`PropertyGrid.tsx`):**
  - Render paginated chunks (`PAGE_SIZE = 6`) with live range count (`Showing 1–6 of X`) and `"Show More Properties"` button; upgrade empty state (`0` matches) with one-click nearby Kenyan corridor recovery chips alongside `"Reset All Filters"`.
- **PA-6 — Performance Polish: Deferred Lazy Map, Hero LCP & Image Dimensions (`SplitSearchLayout.tsx`, `HeroBanner.tsx`, `PropertyCard.tsx`):**
  - Code-split `InteractiveMapPane` via `React.lazy` + height-reserved `<Suspense>` skeleton and mount only when map pane is active (`viewMode !== 'grid'` on desktop or `mobileView === 'map'` on mobile/tablet); mark hero LCP image `fetchPriority="high"` + explicit dimensions and below-fold listing/thumbnail images `loading="lazy" decoding="async"`.

### Phase B — P1 Search Clarity, Conversion & Mobile UX
*Goal: Sharpen filter-to-result feedback, map pin readability, commercial/residential detail depth, multi-property shortlist conversion, and mobile mode persistence.*

- **PB-1 — Search Workspace Feedback & Reduced Filter Redundancy (`FilterSidebar.tsx`, `HeroBanner.tsx`, `PropertyGrid.tsx`):**
  - Add subtle active refresh indicator and live count synchronization between quick-intent controls and sidebar filters while clearly marking active filter source and simplifying duplicate visual weight.
- **PB-2 — Category-Differentiated Map Pins (`InteractiveMapPane.tsx`):**
  - Differentiate price pins visually by vertical (House/Villa, Apartment, Grade-A Office, Logistics Godown, Land/Plot) with subtle icon + crisp accessible category prefixes/legend so mixed inventory scans effortlessly.
- **PB-3 — Enhanced Commercial Estimator & Residential Lifestyle Modules (`PropertyDossierContent.tsx`, `PropertyDetailPage.tsx`):**
  - Upgrade Rent + SC + VAT estimator with interactive lease assumptions (fit-out/rent-free allowance or annual escalation preview) and total move-in outlay (`1st month + security deposit + legal/stamp estimate`), and add dedicated residential lifestyle blocks (schools, security, utilities/borehole, HOA/service rules) when viewing homes/apartments.
- **PB-4 — Similar Corridor Listings & Multi-Property Shortlist Inquiry UX (`PropertyDetailPage.tsx`, `ShortlistDrawer.tsx`, `HeroBanner.tsx`):**
  - Refine hero featured title overflow handling (`line-clamp-2` or clean tooltip), surface clear Saved shortlist explanations (*"Compare & book a combined tour"*), and support submitting an in-drawer group tour inquiry ref directly alongside WhatsApp export.
- **PB-5 — Mobile Filter Sheet & Persistent List/Map Mode Memory (`SplitSearchLayout.tsx`, `FilterSidebar.tsx`):**
  - Persist mobile/tablet `List` vs `Map` preference across sessions (`localStorage`), default first-time mobile visits to list-first, and tighten full-height mobile filter sheet footer (`Apply · Show X Properties` + `Reset`).

### Phase C — P2 Domain Depth, Guides/Locations & Configurability
*Goal: Deepen SEO landing corridors, market intelligence cross-linking, printable client deliverables, and clean agency/theme preset configurability.*

- **PC-1 — Corridor + Vertical SEO Landing Routes (`App.tsx`, `LocationsPage.tsx`, `navigation.ts`):**
  - Add dedicated semantic landing routes (e.g., `/warehouses/mombasa-road`, `/offices/westlands`, `/villas/karen`, `/land/tatu-city`) pre-applying relevant filters with canonical metadata and rich corridor context even on smaller inventory counts.
- **PC-2 — Locations & Services Conversion Upgrades (`LocationsPage.tsx`, `ServicesTrustSection.tsx`, `locations.ts`):**
  - Add schematic mini-map previews + one-line `Best For` tags per Kenyan corridor card, and add tailored service-pack inquiry CTAs per vertical (`Request Landlord Mandate Pack`, `Corporate Tenant Brief`, `Diaspora Audit`) + visible licensed advisor credentials block in footer.
- **PC-3 — Guides Freshness, Methodology & Deep Links + Reviews Attribution (`GuidesPage.tsx`, `ReviewsSection.tsx`):**
  - Display `Last Updated` dates, data methodology notes, and one-click filtered inventory deep links on Guides (`Browse Mombasa Rd Godowns <= KES 50/psf`), plus deal-type attribution badges on Reviews.
- **PC-4 — Printable / PDF Client Dossier View (`PropertyDetailPage.tsx`):**
  - Add a print-clean `"Print / Save PDF Dossier"` action formatted cleanly via `@media print` for agents and diaspora decision-makers.
- **PC-5 — Editable Merchant/Theme Configuration Layer (`src/config/siteConfig.ts`, `agencyContent.ts`):**
  - Centralize agency brand identity, license numbers, response SLAs, currency defaults, and market preset packs cleanly so merchant/theme configuration can be swapped without touching page/UI components.

---

## 3. Living Status Table

| ID | Phase | Critique Ref | Task & Acceptance Criteria | Status | Verification Notes |
|---|---|---|---|---|---|
| **PA-0** | Phase A | Hero Visual | Ultra-sheer resting hero filter overlay (`backdrop-blur-[2px]`, subtle hairline borders, transparent controls, text shadow) expanding cleanly on hover/focus/tap | `[x]` | Verified via RTL (`HeroAndCardMedia.test.tsx`) + Chromium screenshots at `1280x800` & `390x844` |
| **PA-1** | Phase A | P0 #1 / §8 | Map keyboard/SR accessibility: `role="region"`, skip-to-list link, `Escape` closes popover & restores pin focus, accessible list-only path | `[x]` | Verified via `GalleryAndMap.test.tsx` + Chromium pin `Escape` focus restore |
| **PA-2** | Phase A | §8.2 / §8.3 | Polite `aria-live` filter/pagination announcements (`Showing 1–6 of Y`) & verified focus/Escape hygiene across modals/drawers | `[x]` | Verified via `AccessibilityAndRoutes.test.tsx` (`53/53`) + live DOM check |
| **PA-3** | Phase A | P0 #2 / §6 / §8 | Persistent `<label>`, `aria-invalid`, `aria-describedby` error linking + WCAG AA contrast + post-submit confirmation with *"within 14 minutes during business hours"* SLA & calendar/WhatsApp fallback | `[x]` | Verified via `validation.test.ts` & `ConversionFlows.test.tsx` |
| **PA-4** | Phase A | P0 #3 / §6 | WhatsApp deep links prefilled with both property `Ref` code AND canonical `/property/<slug>` listing URL | `[x]` | Verified via `propertySearch.test.ts` |
| **PA-5** | Phase A | P0 #5 / §2 | `PropertyGrid` pagination (`PAGE_SIZE = 6`, `Showing X–Y of Z`, `Show More`) + clickable corridor recovery suggestions in empty state | `[x]` | Verified via `AccessibilityAndRoutes.test.tsx` & Chromium `Show 6 More Properties` click |
| **PA-6** | Phase A | P0 #4 / §9 | Lazy-loaded `InteractiveMapPane` (`React.lazy` + height-reserved `Suspense`), deferred mount when hidden, hero `fetchPriority="high"` + lazy card photos | `[x]` | Verified split `dist/assets/InteractiveMapPane-*.js` chunk & mobile list-first deferred mount |
| **PB-1** | Phase B | P1 #1 / §2 | Live filter refresh feedback & reduced visual redundancy between top quick controls and sidebar | `[x]` | Verified synced filter summary + Search chip + mobile drawer (`53/53` tests + Chromium `1280x800` & `390x844`) |
| **PB-2** | Phase B | P1 #2 / §2 | Category-differentiated map pins with clear vertical icons/coding & compact legend | `[x]` | Verified Home/Office/Warehouse/Land icons & category legend via `GalleryAndMap.test.tsx` + Chromium |
| **PB-3** | Phase B | P1 #3 / §4 | Enhanced commercial move-in & escalation estimator + dedicated residential utility/school/security blocks | `[x]` | Verified 2/3/6mo deposit + 5/7.5/10% escalation + residential utility/school/security blocks in `propertySearch.test.ts` & Chromium |
| **PB-4** | Phase B | P1 #4 / §3 / §4 | Hero featured card anti-truncation polish + shortlist group inquiry UX + similar corridor cross-sell refinement | `[x]` | Verified `line-clamp-2` hero card title + shortlist combined tour form (`SE-GRP-*`) in `ConversionFlows.test.tsx` & Chromium |
| **PB-5** | Phase B | P1 #5 / §7 | Persistent `localStorage` mobile List/Map mode memory + crisp mobile filter sheet UX | `[x]` | Verified `savanna_mobile_view_v1` persistence across reload + bleed-free pinned drawer footer in `390x844` screenshot |
| **PC-1** | Phase C | P2 #1 / §10 | Dedicated vertical + location SEO landing routes pre-applying filters | `[x]` | Verified `/warehouses/mombasa-road`, `/offices/westlands`, `/villas/karen`, `/land/tatu-city` (`58/58` tests + Chromium `1280x800`) |
| **PC-2** | Phase C | P2 #2 / §5 / §11 | Location mini-maps + `Best For` tags, service-specific CTAs & footer licensed advisor block | `[x]` | Verified SVG corridor mini-maps + `Best For`, tailored service CTAs, and `ConversionFooter` EARB principals |
| **PC-3** | Phase C | P2 #4 / §5 | Guides `Last Updated` dates, methodology notes & deep links into filtered inventory + Reviews deal attribution | `[x]` | Verified `Updated` dates, methodology notes, corridor deep links on Guides & deal attribution on Reviews |
| **PC-4** | Phase C | §4 / §13 | Printable / PDF one-pager dossier styling on property detail page | `[x]` | Verified `"Print / Save PDF Dossier"` button, print-only letterhead & `@media print` chrome hiding |
| **PC-5** | Phase C | P2 #3 / P2 #5 / §12 | Clean `siteConfig` merchant/theme preset abstraction & editable agency trust metrics | `[x]` | Verified `src/config/siteConfig.ts` presets (`siteConfig.test.ts`), `agencyContent.ts` & `TopNavHeader` wiring |

---

## 4. Verification Log
- **Plan Initialized (2026-11-30):** Synthesized `/public/assets/aistudio/30estates-theme-critique_85676434.md` and `/PROJECT_PLAN.md` (`10` test files, `53/53` Vitest tests passing prior to Phase A edits). Starting Phase A execution (`PA-0` through `PA-6`).
- **Phase A Gate (Verified 2026-11-30):** Completed `PA-0`–`PA-6`. Upgraded resting hero filter dock to ultra-sheer (`bg-[#141517]/[0.10] backdrop-blur-[2px] border-white/15`), added map `role="region"` + keyboard skip-to-list + `Escape` focus restore, `React.lazy` code-splitting for `InteractiveMapPane` (confirmed `dist/assets/InteractiveMapPane-*.js` & deferred mobile list-first mount), `PAGE_SIZE = 6` pagination + `aria-live="polite"` counts + empty-state Kenyan corridor chips, `aria-invalid` / `aria-describedby` form validation, 14-min EAT SLA confirmation + Add to Calendar CTA, and canonical `/property/:slug` links in WhatsApp URLs. `npm test` passed (`10` files, `53/53`), `tsc --noEmit` & `vite build` passed, and Playwright headless Chromium verified `1280x800` & `390x844` (`0` console errors, `0` broken images, `0` horizontal overflow).
- **Phase B Gate (Verified 2026-11-30):** Completed `PB-1`–`PB-5`. Added synced filter count & removable `Search` chip (`PropertyGrid.tsx`), category-differentiated map pin icons & legend (`InteractiveMapPane.tsx`), interactive deposit/escalation move-in outlay estimator + residential utility/security/school blocks (`PropertyDossierContent.tsx`), `line-clamp-2` hero featured title (`HeroBanner.tsx`), combined group tour booking inside `ShortlistDrawer.tsx` (`SE-GRP-*`), `localStorage` mobile List/Map persistence (`SplitSearchLayout.tsx`), and fixed mobile drawer footer scroll bleed (`FilterSidebar.tsx`). Re-verified `10` test files (`53/53`), `compile_applet`, `lint_applet`, and headless Chromium captures including the fixed `390x844` mobile filter drawer (`0` console errors).
- **Phase C Gate (Verified 2026-11-30):** Completed `PC-1`–`PC-5`. Created `src/config/siteConfig.ts` merchant/theme preset config (`siteConfig.test.ts`), added semantic corridor landing routes (`/warehouses/mombasa-road`, `/offices/westlands`, `/villas/karen`, `/land/tatu-city`) with SEO `<title>`/`<meta>` sync (`navigation.ts`, `urlState.ts`, `PropertiesPage.tsx`, `App.tsx`), upgraded `LocationsPage.tsx` with schematic corridor mini-maps & `Best For` tags, added service-specific CTAs (`ServicesTrustSection.tsx`), licensed EARB principals block (`ConversionFooter.tsx`), `Updated` dates + methodology + deep links (`GuidesPage.tsx`), deal attribution (`ReviewsSection.tsx`), and `"Print / Save PDF Dossier"` + `@media print` rules (`PropertyDetailPage.tsx`, `index.css`). Final verification: `npm test` (`11` files, `58/58` tests passed), `compile_applet` & `lint_applet` (`tsc --noEmit`) passed, and headless Chromium verified `1280x800`, `768x1024`, and `390x844` (`0` console errors, `0` broken images, `0` horizontal overflow).
