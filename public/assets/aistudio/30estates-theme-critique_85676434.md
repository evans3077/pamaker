# 30 Estates / Savanna Estates Theme — Critique & Improvement Notes

**Subject:** https://30estates.ai.studio  
**Reviewed:** November 2026  
**Scope:** UX, UI, conversion, accessibility, mobile, performance signals, information architecture, domain fit (Kenyan real estate), technical readiness, brand & content, and polish.

This document mirrors the depth of the earlier fashion-theme critique. The demo is already strong and unusually domain-specific. The goal is to surface friction, risks, and high-leverage improvements before production use or Theme Store commercialization.

---

## 1. Overall Assessment (Context)

**What this is**  
A map-first, multi-vertical Kenyan real estate search and advisory experience under the brand **Savanna Estates**. It covers residential (Karen, Runda, Kilimani, Diani), Grade-A offices (Westlands, Upper Hill), logistics/godowns (Mombasa Road, Tatu City), and land/plots — with heavy emphasis on local compliance language (Ardhisasa, EARB Cap 533, KES/USD transparency, zero viewing fees).

**Strengths (keep these)**
- Exceptionally strong local credibility signals (Ardhisasa title checks, EARB registration, Cap 533, 16% VAT + service charge modelling, 3-phase power, dock levelers, etc.).
- Map + listings split workspace feels modern and purposeful for property search.
- Property detail pages are information-dense in the right way for commercial and logistics buyers.
- Supporting pages (Locations, Services, Reviews, Guides) are not afterthoughts — they reinforce trust and market intelligence.
- Clear primary conversion paths: Schedule Viewing, WhatsApp Agent, Request Matched Options, Book Viewing.
- Currency toggle (KES / USD) and “zero viewing fees” messaging are well placed.

**Primary risk**  
Like the fashion demo, this currently reads as a highly curated, content-rich **agency demo** more than a flexible, merchant-configurable real estate theme. The Kenya-specific depth is a major asset for a local agency; it becomes a constraint if the goal is a general-purpose Theme Store product for global real estate brokers.

---

## 2. Homepage / Search Workspace (Core Experience)

### Observations
- Hero with strong photography, trust badges (EARB, zero viewing fees, Google reviews), and a floating featured listing card.
- Quick intent chips: All / Buy / Rent / Offices / Warehouses / Land & Plots.
- Location + beds quick filters and “Show X Properties” CTA.
- Main workspace: left filters, center listing cards, right map (with price pins and wayfinding controls).
- View modes: Split / Grid / Map; KES/USD; Saved count.
- FAQ section and “Bespoke Kenyan Property Match” lead form below the fold.

### Critiques & Issues
1. **Cognitive load on first load**  
   Hero + quick search bar + full filter panel + listings + interactive map is a lot of surface area. New users may not know where to start (map vs list vs filters).

2. **Map pins are price-only**  
   Pins show KES values but do not immediately convey property type (villa vs office vs godown). At a glance, mixed inventory can feel noisy.

3. **Filter panel vs top quick filters**  
   There is some redundancy between the hero/quick bar filters and the left “Filter Inventory” panel. Users may be unsure which is authoritative.

4. **“Show 12 Properties” as a primary action**  
   After setting filters, requiring an explicit “Show” click can feel like an extra step if results could update live. (Live filtering is often expected in modern property search.)

5. **Saved (0) is visible but under-explained**  
   Wishlist/saved state exists; the value of saving (compare, share shortlist, agent follow-up) is not immediately clear.

6. **Limited visible inventory (12 listings)**  
   Fine for a demo; for a real agency site this will need pagination, infinite scroll, or “load more” with clear total counts and empty states.

### Improvement Ideas
- On first visit, consider a lighter default: hero + simplified search, then expand into full split view after the first search.
- Differentiate map pins by type (icon or color for residential / office / warehouse / land).
- Make filter application either fully live or give stronger feedback when results refresh.
- Add a short empty-state and “no results” recovery path (suggest nearby nodes or clear filters).
- Clarify Saved: “Save to shortlist” + ability to share or request viewings for multiple saved properties.

---

## 3. Listing Cards

### Observations
- Cards show photo, ref code, location snippet, title, price (or rate/sq.ft.), key specs, badges (New, Verified Title), View Details + WhatsApp.
- Commercial cards correctly emphasize KES/sq.ft., service charge, VAT notes, power, yard specs.

### Critiques & Issues
1. **Inconsistent price primary metric**  
   Residential shows total price; commercial shows rate/sq.ft. This is correct domain behavior, but the visual hierarchy should make the unit of pricing unmistakable at a glance.

2. **WhatsApp as equal peer to View Details**  
   Good for Kenya conversion culture; ensure it does not pull users away before they absorb key specs (especially for high-value commercial).

3. **Image quality and variety**  
   Some cards rely on a single hero image. Logistics and office buyers often need floor plans, yard photos, and power/infrastructure shots early.

4. **Spec chips can wrap or feel dense** on narrower cards.

### Improvement Ideas
- Standardize a clear “Price line” pattern: total for sale/rent residential; “KES X / sq.ft. + SC + VAT” for commercial.
- On hover or expand, show 2–3 secondary images or a floor-plan thumbnail.
- Keep WhatsApp prominent but secondary to “View Details” for complex commercial assets.
- Ensure badges (Verified Title, New, Ardhisasa) have tooltips explaining what they mean.

---

## 4. Property Detail Page

### Observations
- Strong photo gallery with lightbox entry.
- Sticky-style inquiry panel: rate, Schedule Viewing, WhatsApp, Google Maps directions, agent identity + license signals.
- Tabs/sections: Overview & Specs, Rent/SC/VAT Estimator, Wayfinding & Directions.
- Spec grid is excellent for logistics (eave height, 3-phase kVA, dock levelers, truck yard, lease terms).
- Compliance blocks (Ardhisasa, EARB Cap 533) build serious trust.

### Critiques & Issues
1. **Rent / SC / VAT Estimator** is mentioned but needs to feel interactive and trustworthy (inputs, totals, assumptions).
2. **Wayfinding** is critical for Nairobi/Mombasa Road logistics; ensure pin accuracy, access notes, and “how to approach the yard” content are first-class.
3. **Related / similar listings** are not strongly visible — a missed cross-sell and exploration opportunity.
4. **Share / Save** exist; outcomes (shared link state, shortlist persistence) should be explicit.
5. For residential villas, lifestyle context (schools, security, water/borehole, HOA) may need equal weight to the commercial-style spec grid.

### Improvement Ideas
- Make the estimator tangible: base rent + service charge + VAT + deposit months = estimated move-in cost.
- Add a “Similar in this corridor” row.
- Include a printable / PDF one-pager for agents and diaspora clients.
- For residential: dedicated blocks for security, utilities, schools, and community rules.
- Ensure the Schedule Viewing form captures preferred date/time, budget confirmation, and whether the visitor is local or diaspora.

---

## 5. Locations, Services, Reviews, Guides

### Locations
- Neighborhood cards with rate bands, positioning (luxury suburb vs logistics corridor), and “Browse X listings.”
- Strong for SEO and education.

**Improvement:** Add a mini-map per node and a one-line “best for” tag (e.g. “Best for 40ft container access”).

### Services
- Clear verticals: Residential Sales & Lettings, Commercial Offices & Godowns, Property Management, Valuations & Title DD.
- Metrics (response time, sq.ft. placed, rent collection rate) support credibility.

**Improvement:** Add explicit CTAs per service (e.g. “Request landlord representation pack”) instead of only global Book Viewing.

### Reviews
- Well-written, role-specific testimonials (operations director, diaspora buyer, regional head).
- Google rating linkage is good.

**Improvement:** Filter by vertical is present; ensure photos or deal types are attributable without looking fabricated. Link a subset to real Google review URLs where possible.

### Guides
- Market intelligence tone (2026 warehouse rates, VAT, corridor comparison) is a genuine differentiator.
- Tables and takeaways are useful.

**Improvement:** Add last-updated dates prominently, sources/methodology notes, and CTAs that deep-link into filtered inventory (“Show Mombasa Road godowns under KES 50/psf”).

---

## 6. Conversion & Lead Generation

### What works
- Multiple contact surfaces: Book Viewing (header), Schedule Viewing (detail), WhatsApp (cards + detail + mobile bar), Request Matched Options (homepage form).
- “Zero viewing fees” and license signals reduce skepticism.
- Diaspora-aware language appears in services and reviews.

### Gaps
1. **No clear post-submit confirmation design** visible in the static review (success state, next steps, expected response time).
2. **WhatsApp deep links** should prefill context (property ref, page URL) so the agent receives usable intent.
3. **Matched Options form** is strong; consider optional budget band and preferred nodes as structured fields rather than only free text.
4. **No visible CRM / pipeline concept** for the merchant side (if this becomes a theme, agents need listing → lead → viewing status thinking).

### Improvement Ideas
- Prefill WhatsApp messages with property reference and link.
- After form submit: “We respond within 14 minutes during business hours” + calendar or WhatsApp fallback.
- Allow multi-property shortlist → single inquiry.
- On mobile, keep the sticky WhatsApp + Map pair, but ensure it does not obscure primary content or CTAs.

---

## 7. Mobile Experience

### Observations
- Hamburger nav, prominent Book Viewing.
- Hero search collapses into a usable stack.
- Bottom sticky: Map View + WhatsApp.
- Listing cards stack cleanly.

### Critiques & Issues
1. **Map + list dual experience is harder on small screens**  
   Users must switch modes; the mental model of “split workspace” is desktop-native.

2. **Filter panel** will need a full-screen sheet pattern with clear Apply / Reset and result count.

3. **Property detail sticky inquiry panel** must not fight with the bottom bar or browser chrome.

4. **Long page height** on mobile (search + FAQ + match form + footer) — prioritization matters.

### Improvement Ideas
- Default mobile to list-first with a strong “Map” toggle; remember last mode.
- Filters as bottom sheet with live result count in the Apply button.
- On detail pages, collapse the inquiry panel into a sticky bottom bar (Schedule / WhatsApp) with expand for full agent info.
- Test one-handed reach for primary CTAs.

---

## 8. Accessibility & Technical Quality

### Positive signals (from audit)
- No empty headings detected in the sampled state.
- No unlabeled buttons detected in the sampled state.
- Images in the sampled set had alt text.
- JSON-LD present (good for SEO/rich results).
- Sensible document title and meta description.

### Risks & Gaps
1. **Map accessibility**  
   Interactive maps are inherently difficult for keyboard and screen reader users. Provide a full list equivalent and text alternatives for pin data.

2. **Dynamic filter results** must announce updates to assistive tech (aria-live).

3. **Focus management** when opening property detail, filter sheets, or lightbox needs care.

4. **Color contrast** on muted secondary text and map overlays should be checked against WCAG AA.

5. **Form labels** — all 30+ inputs need persistent, visible labels (not only placeholders).

### Improvement Ideas
- Audit map interactions with keyboard-only and VoiceOver/NVDA.
- Ensure every form field has a `<label>` and error messages linked via `aria-describedby`.
- Provide a “View as list” path that does not depend on the map.
- Respect `prefers-reduced-motion` for any map animations or hero transitions.

---

## 9. Performance Signals

### Observations
- Relatively modest image count on the initial homepage snapshot compared with the fashion runway demo.
- Map tiles, listing photos, and detail galleries will dominate weight in real use.

### Risks
1. **Map libraries** are heavy; load them strategically (interaction-driven or below-the-fold).
2. **LCP** is likely the hero image — needs proper priority, sizing, and modern formats.
3. **Third-party** (Google Maps embeds, WhatsApp, analytics) can hurt INP and TBT if not deferred.

### Improvement Ideas
- Lazy-load map until user engages (“Show map” or scroll into workspace).
- Responsive images + AVIF/WebP for property photos.
- Reserve space for listing cards and map container to avoid CLS.
- Measure mobile Web Vitals on mid-tier Android devices common in the target market.

---

## 10. Information Architecture & SEO

### Strengths
- Clear primary nav: Properties, Locations, Services, Reviews, Guides.
- Property URLs are readable (`/property/18500-sqft-logistics-hub-tatu-city`).
- Locations and Guides support topical authority for Kenyan real estate queries.

### Critiques
1. **Homepage is both marketing hero and app-like search** — can dilute focus for SEO landing use cases (e.g. “warehouses Mombasa Road”).
2. **Thin inventory risk** — with only ~12 demo listings, location pages that say “1 active listing” feel sparse.
3. **Guides should internally link** aggressively into filtered search states.

### Improvement Ideas
- Consider dedicated landing templates for vertical + location (e.g. `/warehouses/mombasa-road`) that pre-apply filters.
- Ensure canonical tags, Open Graph images per property, and structured data for `RealEstateListing` / `Offer` where appropriate.
- Build out content so location pages never feel empty (guides, rate context, even when inventory is low).

---

## 11. Brand, Content & Trust

### Strengths
- Voice is professional, local, and specific — not generic “find your dream home” filler.
- Compliance language is used correctly and repeatedly (this is rare and valuable).
- Diaspora buyer journey is acknowledged.

### Critiques
1. **Name pairing** — “30 Estates” (URL/product) vs “Savanna Estates” (brand) may confuse if this is meant as a theme product vs a single agency site.
2. Some claims (response times, collection rates, “zero disputed titles”) need to remain truthful and maintainable in a live business context.
3. Photography is high quality; ensure rights and consistency across verticals (villa lifestyle vs industrial documentary style).

### Improvement Ideas
- If commercializing as a theme, provide neutral preset brands and sample content packs (Kenya, generic African city, generic global).
- Keep trust metrics editable in the theme editor so agencies can update them without developers.
- Add a visible “Licensed advisor” block in the footer with registration numbers.

---

## 12. Theme Store / Merchant Readiness (If Productizing)

This is the largest strategic fork.

### If this stays a single-agency site
- Double down on inventory volume, real CRM integration, and lead response SLAs.
- The current depth is already a competitive advantage locally.

### If this is intended as a Shopify (or similar) real estate theme
You will need:
- **Listing data model** (property type, intent buy/rent, price vs rate, size, power, title status, coordinates, gallery, agent).
- **Map section** that works with merchant-provided coordinates (and degrades without a map API key).
- **Filter/search** that runs on Shopify collections, tags, metafields, or a lightweight app.
- **Lead forms** that integrate with email, WhatsApp Business API, or CRM apps.
- **Presets** for different markets (not only Nairobi corridors).
- **Template set**: index (search), collection (location/vertical), product (property), page (services/guides), blog (market guides).
- **Remove hard-coded Kenya-only assumptions** or isolate them as a “Kenya market pack.”

Without that architecture, Theme Store review and merchant adoption will be difficult regardless of visual quality.

---

## 13. Polish & Minor Issues

- Featured hero card truncation (“5–Bedroom Contemporary Stone & Ced…”) — ensure full titles or elegant ellipsis with tooltip.
- Map controls (wayfinding, satellite, search-as-map-moves) should have clear onboarding the first time.
- Footer is informative; confirm all links resolve and “List Your Property” has a real intake flow.
- Currency toggle should persist during the session and format all visible prices consistently.
- Print/PDF and share experiences for high-value commercial listings would be a premium touch.

---

## 14. Prioritized Improvement Roadmap

### P0 — Must address for production quality
1. Map accessibility + list-only equivalent path.
2. Form labeling, error states, and post-submit confirmation UX.
3. WhatsApp links with prefilled property context.
4. Performance: hero LCP, deferred map, image sizing.
5. Clear empty/no-results states and pagination strategy for real inventory volumes.

### P1 — High impact on conversion and clarity
1. Live or clearer filter→results feedback; reduce redundant filter UI.
2. Map pin differentiation by property type.
3. Stronger estimator on commercial detail pages.
4. Similar listings and shortlist → multi-inquiry.
5. Mobile filter sheet + list/map mode memory.

### P2 — Differentiation and scale
1. Location/vertical landing templates with pre-applied filters.
2. Deeper residential lifestyle modules vs commercial spec modules.
3. Editable trust metrics and license blocks for merchants.
4. Market guide → inventory deep links.
5. If productizing: full section/metafield architecture and non-Kenya presets.

---

## 15. Summary Judgment

Savanna Estates / 30estates is a **high-quality, domain-intelligent real estate experience**. It is stronger on local trust, commercial/logistics specificity, and advisory content than most generic property themes. The map-centric search, compliance language, and multi-vertical coverage are genuine strengths.

The main work remaining depends on the goal:

- **As a live Kenyan agency site:** deepen inventory, harden lead response, refine mobile map/list UX, and keep trust claims accurate.
- **As a commercial theme:** abstract the Kenya-specific layer, build a real listing/search architecture, and deliver configurable sections that other brokerages can own.

In both cases, the product already has a clear point of view. The next step is less about visual reinvention and more about **interaction clarity, accessibility, lead-flow reliability, and (if relevant) merchant configurability**.

---

*End of critique.*
