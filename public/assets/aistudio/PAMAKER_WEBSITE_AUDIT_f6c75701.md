# Pamaker Homes & Properties — Full UI/UX + Technical Audit

**Site audited:** https://pamaker.vercel.app/  
**Date:** 8 December 2026  
**Auditor role:** Senior UI/UX + Frontend Developer  
**Target audience:** Homeowners, tenants, diaspora investors, and buyers in Nairobi premium neighborhoods (Karen, Old Kitisuru, Nyari, Westlands, etc.)  
**Current stage:** Late development / pre-production  

This report is written so you can feed individual sections (or the whole file) to a coding agent. Every finding includes **severity**, **Impact**, and **Recommended Fix**.

---

## Executive Summary

The visual design, brand voice, and property browsing experience are **strong and almost production-ready**. The hero, filter system, map + list dual view, WhatsApp-first conversion paths, and structured data are well thought out for a Kenyan luxury real-estate platform.

However, the site is currently **not launchable** because of critical routing failures:

| Severity | Count | Key Issues |
|----------|-------|------------|
| Critical | 4 | SPA routing 404s on all secondary pages + property detail pages, domain/sitemap mismatch, broken OG image, zero required validation on lead forms |
| High | 8 | Missing pages linked in nav/footer, no skip links, forms without `name` attributes, mobile filter/map UX friction, no `theme-color` / apple-touch-icon |
| Medium | 12 | SEO/AEO polish, image sizing, accessibility refinements, content density on mobile |
| Low | 9 | Micro-interactions, loading states, edge-case polish |

**Priority order for fixes:**
1. Fix Vercel SPA routing + create missing pages (or hide links)
2. Align domain, canonicals, sitemap, robots
3. Form validation + proper form attributes
4. Mobile filter/map experience
5. SEO/AEO polish + performance hygiene

---

## 1. Critical Issues (Must Fix Before Launch)

### 1.1 Client-Side Routing is Broken (404 on every non-root page)

**Severity:** Critical  
**Impact:** Users cannot open any property detail page, Locations, Guides, Services, or Reviews. Direct links, Google results, and social shares all land on a 404. This is a complete conversion killer.

**Observed:**
- `/locations`, `/guides`, `/services`, `/reviews` → 404
- `/property/5-bedroom-family-house-rent-nyari-south-pm-100` (and all other property URLs) → 404
- Footer and nav links point to these routes

**Root cause:** Vite/React SPA deployed to Vercel without rewrite rules. The server does not fall back to `index.html`.

**Recommended Fix:**
```json
// vercel.json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```
Also ensure the React Router (or your router) defines all the routes that appear in the sitemap and navigation.

### 1.2 Domain & Canonical Mismatch

**Severity:** Critical (SEO)  
**Impact:** Sitemap and robots.txt point to `https://pamakerhomes.co.ke` while the live site and canonical tags are on `pamaker.vercel.app`. Search engines will index the wrong domain or see conflicting signals.

**Observed:**
- `robots.txt` → `Sitemap: https://pamakerhomes.co.ke/sitemap.xml`
- `sitemap.xml` uses `pamakerhomes.co.ke` for every `<loc>`
- Canonical on homepage is `https://pamaker.vercel.app/`
- Structured data also uses vercel.app

**Recommended Fix:**
- Decide on the final production domain (`pamakerhomes.co.ke` is the intended one).
- Update every canonical, OG url, sitemap, robots, and JSON-LD to the final domain.
- Set up the custom domain on Vercel and 301-redirect vercel.app → production domain.

### 1.3 Open Graph Image is Broken

**Severity:** Critical (Social sharing)  
**Impact:** When shared on WhatsApp, Twitter/X, Facebook, LinkedIn, the preview shows the favicon instead of a proper property or brand image.

**Observed:**
```html
<meta property="og:image" content="https://pamaker.vercel.app/favicon.ico">
```

**Recommended Fix:**
Create a dedicated 1200×630 OG image (brand + hero property or clean logo treatment) and set:
```html
<meta property="og:image" content="https://pamakerhomes.co.ke/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
```
Also add Twitter card tags (`twitter:card`, `twitter:image`, etc.).

### 1.4 Lead Forms Have Zero Required Validation

**Severity:** Critical (Lead quality)  
**Impact:** Users can submit empty “Request Matched Options” and “Schedule a Viewing” forms. You will receive garbage leads or nothing at all.

**Observed:**
- No `required` attributes on any inputs
- 35+ form controls have empty `name=""` attributes (makes server-side handling harder)
- Forms use `method="get"` and submit to `/`

**Recommended Fix:**
- Add `required` to Full Name, Phone, and Interest fields.
- Give every input a proper `name` attribute.
- Add client-side validation (phone format for Kenya +254, email if present).
- Prefer `method="post"` + actual API endpoint or WhatsApp deep-link with pre-filled message.
- Show clear success/error states.

---

## 2. User Interaction & Conversion Paths

### 2.1 Strengths
- Excellent WhatsApp-first strategy (floating button + per-property WhatsApp CTAs with pre-filled messages).
- “Book Viewing” modal is clean and supports both In-Person and Live Video (Diaspora) — perfect for the Kenyan + diaspora market.
- Featured property cards in the hero with quick neighborhood switches (Old Kitisuru / Hardy Karen / Rhapta Rd).
- Dual currency toggle (KES / USD) is highly relevant.
- “Saved” properties concept is present (even if currently at 0).

### 2.2 Issues & Improvements

| Issue | Impact | Recommendation |
|-------|--------|----------------|
| Property detail pages 404 | Cannot complete the journey from list → detail → contact | Fix routing first |
| “Show 22 Properties” button in hero does little visual feedback | Users unsure if filters applied | Add loading skeleton + scroll to results |
| Filters panel on desktop is good; on mobile it competes with the map | Cognitive overload | On mobile default to list view; map as a full-screen bottom sheet or separate tab |
| No clear “How it works” or trust bar above the fold on mobile | Diaspora users need more reassurance | Add a compact trust strip (Zero viewing fees · Verified titles · 15-min response) |
| Form success state not tested | Users don’t know if request was sent | After submit, show confirmation + “We’ll reply on WhatsApp in <15 min” |
| Heart / Save icon has no visual feedback or persistence explanation | Users don’t know if saves are local or account-based | Add toast “Saved locally — create account to sync” or implement simple localStorage |

### 2.3 Conversion Funnel Gaps
1. List → Detail is currently broken.
2. Detail page should have: gallery, floor plan, amenities checklist, neighborhood highlights, similar properties, sticky CTA (WhatsApp + Book Viewing).
3. No “List Your Property” or “Sell with Us” flow visible (only a footer link).
4. No agent portal or admin link protection (robots correctly disallows `/admin`).

---

## 3. User Interface & Visual Design

### 3.1 Strengths
- Sophisticated, high-end aesthetic that matches the Karen / Old Kitisuru / Westlands positioning.
- Excellent use of Cormorant Garamond for headings + clean sans for UI.
- Dark green (`#0B3D2E` range) + cream/off-white palette feels premium and local.
- Property cards have good hierarchy: photo → badge → title → price → key specs → dual CTAs.
- Map markers with price pills are clear and modern.
- Footer is well structured (verticals, locations, pages, dual phone numbers).

### 3.2 UI Issues

**Hero**
- Very strong. The large serif headline + social proof line + featured property card works.
- On mobile the hero image is beautiful but the text overlay can feel heavy. Consider slightly stronger gradient or reducing subtext length on small screens.
- The quick filter bar (All / Buy / Rent / …) sits on top of the hero image — good, but on mobile it becomes a tall stack and pushes content far down.

**Property Grid + Map**
- Desktop split view is excellent for real estate.
- Mobile currently shows map + list competing for space. Recommend:
  - Primary: vertical property cards
  - Sticky bottom bar with “Map View” and “WhatsApp”
  - Map opens as a full-screen overlay or bottom sheet

**Typography & Spacing**
- Overall consistent.
- Some long property titles wrap awkwardly on cards — consider `line-clamp-2` + tooltip or expand.
- Price formatting is good (KES 550,000 / mo), but ensure consistent thousand separators and currency placement.

**Micro-interactions**
- Hover states exist but could be stronger (subtle scale or shadow on cards).
- Loading states for filter changes and map moves are not visible in current audit — add skeletons.

**Icons & Badges**
- Verified Title, Off-Plan, Diplomatic Family Home badges are excellent trust signals. Keep them consistent in size and placement.

---

## 4. Mobile Experience (Critical Focus)

**Viewport:** Correct `width=device-width, initial-scale=1.0`.

### Observed Mobile Problems
1. **Hero height + filter stack** pushes the first property cards very far down. Users must scroll a lot before seeing listings.
2. **Filter sidebar** becomes a long vertical panel that competes with the map.
3. **Map controls** (Map / Satellite / Wayfinding / Search as map moves) take significant vertical space.
4. **Floating WhatsApp button** is good, but ensure it doesn’t cover the bottom CTAs or the “Show 22 Properties” button.
5. **Modal (Book Viewing)** works, but on smaller phones the date picker and dual buttons can feel cramped.
6. **Touch targets** generally look adequate, but the small map price pills and some filter chips should be checked for ≥44×44 px.

### Recommended Mobile Priority Fixes
- Collapse the hero quick-filters into a single “Filters” bottom sheet on mobile.
- Default mobile view = List. Map is a secondary full-screen mode.
- Make the bottom action bar persistent: `[Map View] [WhatsApp]`.
- Reduce hero subtext and social-proof line on screens < 400 px.
- Ensure all interactive elements meet 44×44 px minimum.
- Test on low-end Android (Chrome) for map performance.

---

## 5. SEO, AEO, GEO & Discoverability

### 5.1 What is Already Good
- Title tag is strong and keyword-rich.
- Meta description exists (~160 chars).
- Single clear H1.
- JSON-LD `RealEstateAgent` + `FAQPage` is excellent (Kenyan-specific answers about title deeds, stamp duty, viewing fees).
- `robots.txt` allows indexing and disallows `/admin`.
- Canonical present.
- Images have descriptive `alt` attributes (sometimes overly long, but better than empty).
- Lang = `en`.

### 5.2 SEO / AEO Gaps

| Item | Status | Fix |
|------|--------|-----|
| Property detail pages | 404 → not indexable | Fix routing + add unique title, description, and Product/RealEstateListing schema per property |
| Sitemap domain | Points to pamakerhomes.co.ke | Align with live domain |
| OG / Twitter cards | Broken image | Fix as above |
| Breadcrumbs | Not present | Add BreadcrumbList schema + visual breadcrumbs on detail pages |
| LocalBusiness / RealEstateAgent completeness | Good start | Add opening hours, geo coordinates, priceRange already present |
| FAQ schema | Present | Keep and expand with more Kenyan-specific questions |
| Image SEO | WebP used (good) | Add width/height attributes to prevent CLS; consider srcset |
| Internal linking | Nav links to non-existent pages | Either build the pages or remove/hide the links until ready |
| hreflang | Not needed (single language) | — |
| Core Web Vitals | Appears fast in this environment | Still measure with PageSpeed Insights / CrUX once on production domain |

### 5.3 AEO (Answer Engine Optimization) Notes
The FAQ schema is a strong AEO asset. Expand it with:
- “How much does it cost to buy a house in Karen 2026?”
- “Is stamp duty different for non-residents?”
- “Do you help with diaspora remote buying?”
Keep answers factual, short, and structured.

### 5.4 GEO (Generative Engine Optimization)
- Clear brand entity in JSON-LD helps.
- Consistent NAP (Name, Address, Phone) across footer and schema.
- Neighborhood-specific landing pages (already in sitemap: `/villas/karen`, `/apartments/westlands`, etc.) will be powerful once they exist and are not 404.

---

## 6. Performance & Technical Best Practices

### 6.1 Current Observations
- Very fast TTFB and load in the audited environment (likely because of Vercel edge + good caching).
- Images are mostly WebP and use `loading="lazy"` (one eager hero image — correct).
- Service Worker is registered (good for offline/PWA potential).
- Only one main JS bundle + a few vendor chunks (React, router, icons).
- No large uncompressed assets detected in the current snapshot.

### 6.2 Potential Mobile Performance Risks
- Map library (whatever is used — Leaflet / Mapbox / custom) can be heavy on mid-range Android devices. Lazy-load the map only when the user opens Map View.
- Multiple high-resolution property images (1440×1440 sources) — ensure proper `srcset` and sizes attributes so mobile only downloads ~400–600 px versions.
- Font loading: Cormorant Garamond is elegant but ensure `font-display: swap` and consider subsetting.

### 6.3 Recommendations
- Add explicit `width` and `height` (or aspect-ratio) on all images to eliminate CLS.
- Implement proper responsive images (`srcset` + `sizes`).
- Lazy-load the map component.
- Consider a lightweight skeleton for property cards while images load.
- Preload the hero image and critical font.
- Audit third-party scripts (if any analytics/chat are added later).

---

## 7. Accessibility (a11y)

**Positive:**
- Many `aria-label`s present (52 found).
- Semantic headings hierarchy is mostly correct.
- Form labels exist for the main conversion forms.

**Gaps:**
- No skip-to-content link.
- Some interactive elements may lack visible focus styles (not fully audited visually).
- Map markers and price pills need keyboard and screen-reader consideration.
- Color contrast of the light text on the dark hero image should be verified (AA minimum).
- Modal focus trap and Escape key handling should be confirmed.
- Decorative images should have empty `alt=""`; content images already have good alts (some are too long — aim for 125 characters max).

**Quick wins:**
```html
<a href="#main-content" class="sr-only focus:not-sr-only">Skip to main content</a>
```
Ensure all icon-only buttons have `aria-label`.

---

## 8. Content & Real-Estate Specific Audit

### 8.1 Strengths
- Voice is professional, calm, and authoritative — perfect for the segment.
- Strong local specificity (neighborhoods named, KES/USD, Ardhisasa, stamp duty knowledge in FAQs).
- Trust signals: “Zero viewing fees”, “Verified Title”, “Off-market inventory”, “15 minutes response”.
- Dual phone numbers (Viewing Desk + Diaspora & Investment) is excellent product thinking.

### 8.2 Content Gaps / Improvements
- Property descriptions on cards are truncated — detail pages (once live) need full, scannable descriptions with bullet amenities.
- No clear “About Pamaker” or team section visible on the homepage.
- “18,700+ Properties Marketed” and “19.5K+ Community” are strong numbers — make sure they are accurate and updatable.
- Missing content for the pages already linked: Locations, Guides, Services, Reviews.
- Consider adding a short “Why Pamaker” or “Our Process” section above the fold or just after the hero.

### 8.3 Legal / Trust Content
- Footer has copyright 2026 — good.
- Consider adding a Privacy Policy and Terms link (especially if you store leads).
- “No viewing fees” claim is powerful — keep it consistent everywhere.

---

## 9. Forms Deep Dive

### 9.1 Book Viewing Modal
- Clean, good options (In-Person vs Live Video).
- Missing: required validation, success state, loading state on submit, proper `name` attributes, and preferably a WhatsApp fallback if the form fails.

### 9.2 “Need Curated Options” Form
- Good fields (Name, Phone, Interest, Notes).
- Same validation and naming issues.
- Consider making the Interest select more specific (Buy Villa / Rent Apartment / Land / Commercial / Short-stay).

### 9.3 General Form Best Practices to Implement
- Client-side validation + clear error messages under each field.
- Disable submit button while submitting.
- Success toast or inline confirmation.
- Optionally open WhatsApp with a pre-filled summary of the request as a parallel channel.
- Store submissions (even if just to a Google Sheet or Notion for now).

---

## 10. Footer & Navigation

**Footer** is well organized into:
- Brand + dual contact CTAs
- Property Verticals
- Top Nairobi Nodes
- Pages & Desk

**Issues:**
- Several links go to 404 pages (Locations, Guides, Services, Reviews, List Your Property, Agent Portal).
- Social icons are present (IG, Threads, FB, TikTok) — good.
- Copyright year is correct.

**Recommendation:** Until the pages are built, either:
- Remove the links, or
- Point them to anchor sections / WhatsApp, or
- Show a “Coming soon” state.

---

## 11. Hero Section Specific Notes

**What works extremely well:**
- Large, confident headline.
- Clear value proposition for owners, tenants, and investors.
- Social proof line + community numbers.
- Featured property card with rotation (Old Kitisuru / Hardy / Rhapta).
- Quick category filters overlaid on the image.

**Improvements:**
- On mobile, reduce the amount of text so the first property card appears earlier.
- Make the “Browse Map & Listings” affordance more prominent or auto-scroll.
- Ensure the featured property card is keyboard accessible and has a clear focus state.
- Consider a subtle parallax or slow zoom on the hero image (performance permitting).

---

## 12. Recommended Implementation Roadmap

### Phase 0 — Unblock Launch (1–2 days)
1. Add `vercel.json` rewrites for SPA.
2. Create minimal placeholder pages for Locations / Guides / Services / Reviews (or hide the links).
3. Make property detail routes work (even with a simple template).
4. Fix domain / canonical / sitemap / robots consistency.
5. Replace OG image.
6. Add `required` + proper `name` attributes to both lead forms.

### Phase 1 — Conversion & Mobile (3–5 days)
1. Mobile-first filter + map experience (list default, map as overlay).
2. Form validation + success states + WhatsApp deep links.
3. Property detail page template (gallery, specs, sticky CTA, similar properties).
4. Skip link + basic a11y fixes.
5. Responsive images + width/height attributes.

### Phase 2 — SEO & Content Depth
1. Unique meta + JSON-LD for every property.
2. Build the neighborhood and vertical landing pages that are already in the sitemap.
3. Expand FAQ schema.
4. Add breadcrumbs.
5. Privacy Policy / Terms.

### Phase 3 — Polish & Growth
1. Saved properties (localStorage → optional account).
2. Loading skeletons and micro-interactions.
3. Performance audit on real devices.
4. Analytics + conversion tracking.
5. PWA enhancements (already has service worker).

---

## 13. Quick Wins You Can Ship Today

- [ ] Add `vercel.json` rewrites
- [ ] Change OG image from favicon to a proper 1200×630 asset
- [ ] Add `required` to name + phone fields
- [ ] Give all form inputs `name` attributes
- [ ] Hide or disable nav links that 404 until pages exist
- [ ] Add `width`/`height` or `aspect-ratio` to property card images
- [ ] Add a skip-to-content link
- [ ] Confirm focus styles on buttons and cards

---

## Final Verdict

The design system, brand positioning, and core browsing experience are already at a high level and feel appropriate for a premium Nairobi real-estate advisory. The biggest blockers are technical (routing, domain alignment, form validation) rather than conceptual.

Once the routing and form issues are fixed, this site will be very close to a strong public launch. The dual list+map paradigm, WhatsApp-native flows, and Kenyan-specific trust signals (zero viewing fees, Ardhisasa knowledge, diaspora video viewings) are genuine competitive advantages.

Treat the Phase 0 items as non-negotiable before any paid traffic or serious social promotion.

---

*End of audit. This document is intentionally written so individual sections can be copied into a coding agent prompt.*
