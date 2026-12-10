# Pamaker Homes & Properties — Re-Audit (v2)

**Site:** https://pamaker.vercel.app/  
**Date:** 9 December 2026  
**Previous audit:** 8 December 2026  
**Auditor:** Senior UI/UX + Frontend Developer  

---

## Executive Summary

Major progress has been made since the first audit. The site has moved from **“not launchable”** to **“very close to production-ready”**.

### What Was Fixed (Excellent Work)

| Previous Critical Issue | Status Now |
|-------------------------|------------|
| SPA routing 404s on all secondary + property pages | **Fixed** — Locations, Guides, Services, Reviews, Property details, and neighborhood landings all work |
| OG image was favicon | **Fixed** — Proper `og-image.jpg` on production domain |
| Canonical / OG URL on vercel.app | **Fixed** — Now correctly point to `pamakerhomes.co.ke` |
| Forms had no `required` or `name` attributes | **Fixed** — Book Viewing modal and lead forms now have proper `name` + `required` |
| Missing pages linked in nav | **Fixed** — All main nav pages exist and are well designed |
| No skip link | **Fixed** |
| Theme color missing | **Fixed** (`#14452B`) |
| Property detail pages | **Fixed** — Full pages with unique titles, canonicals, RealEstateListing schema, gallery, sticky CTAs |

The product is now in a strong place. Remaining work is mostly polish, mobile refinement, consistency, and a few conversion/edge-case improvements.

---

## Current Strengths

- **Routing & Information Architecture** — Solid. All major routes work.
- **Property Detail Pages** — High quality. Gallery, privacy zone messaging, dual CTAs (Schedule Viewing + WhatsApp), breadcrumbs, print/save options.
- **Locations, Guides, Services, Reviews** — Content-rich and on-brand. Especially strong market intelligence in Guides.
- **Forms** — Proper attributes and required fields are now present.
- **SEO Foundations** — Unique titles, canonicals, OG tags, and structured data on property pages.
- **Mobile Hero** — Significantly improved (collapsible trust bar + Quick Filter pattern).
- **Brand & Trust** — Zero viewing fees, dual desks (Viewing + Diaspora), verified titles, and Kenyan-specific knowledge remain excellent differentiators.
- **Visual Design** — Still premium and consistent.

---

## Remaining Issues & Opportunities

### High Priority

#### 1. Domain Consistency (Still Mixed)
**Issue:** Canonicals, OG, and sitemap correctly use `pamakerhomes.co.ke`, but some internal links and WhatsApp pre-filled messages still contain `pamaker.vercel.app`.

**Impact:** When users share or message, the vercel URL appears. Also creates mild SEO/signal inconsistency until the custom domain is fully primary.

**Recommendation:**
- Audit all WhatsApp deep links and hard-coded URLs.
- Ensure the production domain is the only one used in user-facing messages and share links.
- Once `pamakerhomes.co.ke` is fully pointed and live, set up a permanent redirect from vercel.app → production domain.

#### 2. Mobile Map + Filter Experience
**Issue:** On mobile the experience is better than before, but the combination of Filters, search, currency, Saved, and the bottom Map View / WhatsApp bar can still feel dense. Map loading state (“Loading Nairobi Residential Neighborhood Map…”) appears on some views.

**Recommendation:**
- Keep list as the default mobile view (already mostly true).
- Make Map a clear full-screen experience with a prominent close/back control.
- Ensure filter chips and active filters are easy to clear on small screens.
- Add a lightweight skeleton while the map initializes.

#### 3. Form Submission Behavior & Feedback
**Issue:** Forms now have correct attributes, but success/error states, loading states, and what happens after submit still need verification (especially whether they actually send data or fall back cleanly to WhatsApp).

**Recommendation:**
- After successful submit → clear success message + “We’ll respond on WhatsApp within 15 minutes”.
- On failure → graceful WhatsApp fallback with pre-filled summary.
- Disable submit button + show spinner while processing.
- Validate Kenyan phone numbers more strictly (accept 07xx, 01xx, +254).

#### 4. Image & Performance Hygiene
**Issue:** Many property images are high resolution. Some cards still risk layout shift or slow loading on mid-range mobile devices.

**Recommendation:**
- Ensure all listing images use proper `srcset` + `sizes`.
- Keep explicit width/height or aspect-ratio to prevent CLS.
- Lazy-load the map component only when Map View is opened.
- Confirm hero carousel images are optimized and not blocking LCP.

#### 5. Saved Properties
**Issue:** “Saved (0)” exists but has limited feedback and no clear persistence explanation.

**Recommendation:**
- Use localStorage for now.
- Show a toast on save/unsave.
- Optionally prompt “Create an account to sync across devices” later.

---

### Medium Priority

#### 6. Accessibility Polish
- Skip link exists (good).
- Continue ensuring all icon-only buttons have clear `aria-label`s.
- Verify focus trap and Escape key on the Book Viewing modal.
- Check color contrast of text overlays on hero images (especially the dark cards).

#### 7. Content & Trust Micro-copy
- Property cards and detail pages are strong.
- On mobile hero, the collapsible trust section is good — keep the most important numbers (Zero viewing fees, response time, rating) visible by default.
- Consider adding a short “How viewing works” micro-section near the main CTA.

#### 8. Neighborhood & Vertical Landing Pages
- `/villas/karen` and similar pages work and look good.
- Ensure every page in the sitemap has unique meta title + description and consistent internal linking back to the main search.

#### 9. Footer & Secondary Links
- Footer contact CTAs are excellent.
- Confirm “List Your Property” and “Agent Portal” either work or are intentionally hidden/disabled until ready.

#### 10. Analytics & Conversion Tracking
- Not visible in the audit, but recommended before serious traffic:
  - Track Book Viewing submits
  - Track WhatsApp clicks (with property context)
  - Track filter usage and map opens

---

### Low Priority / Nice-to-Have

- Subtle loading skeletons on filter changes and property grid.
- Slightly stronger hover/focus states on property cards.
- Print / PDF dossier feature on detail pages (already present as a button — ensure it works well).
- Expand FAQ schema further with more diaspora and stamp-duty questions.
- PWA enhancements (service worker already exists).

---

## Mobile-Specific Notes (Current State)

**Improvements since v1:**
- Hero is more compact and less overwhelming.
- Quick Filter + Show 22 pattern is cleaner.
- Bottom bar with Map View + WhatsApp is useful.

**Still watch:**
- Vertical space competition between search/filter controls and the first property cards.
- Map initialization messaging.
- Touch target sizes on map price pills and small filter chips.
- Floating WhatsApp button overlapping bottom CTAs on some scroll positions.

---

## SEO / AEO / GEO Status

| Item | Status |
|------|--------|
| Unique page titles | Good (especially property pages) |
| Canonicals | Correct domain |
| OG image | Fixed |
| JSON-LD RealEstateListing | Present on property pages |
| FAQ schema | Still strong |
| Sitemap | Points to production domain |
| robots.txt | Correct |
| Breadcrumbs | Present on property pages |
| Internal linking | Much improved |

**Remaining SEO tasks:**
- Make sure every neighborhood/vertical page has unique meta description.
- Replace any remaining vercel.app references in share/WhatsApp links.
- Once on the real domain, submit the sitemap in Google Search Console and Bing.

---

## Comparison: v1 → v2

| Area | v1 Score | v2 Score | Notes |
|------|----------|----------|-------|
| Routing & Pages | 2/10 | 9/10 | Major jump |
| Forms | 3/10 | 8/10 | Attributes fixed; submission UX still needs polish |
| SEO Foundations | 5/10 | 8.5/10 | Strong progress |
| Mobile UX | 6/10 | 7.5/10 | Better hero, still room on filters/map |
| Property Detail | 1/10 | 9/10 | Now excellent |
| Visual Design | 9/10 | 9/10 | Consistent |
| Conversion Readiness | 4/10 | 8/10 | Almost there |

**Overall readiness:** From ~40% → **~85%** launch-ready.

---

## Recommended Next Actions (Prioritized)

### Immediate (Before any paid traffic)
1. Clean remaining `vercel.app` references in WhatsApp messages and share links.
2. Confirm form submission success/error states and WhatsApp fallback.
3. Final mobile pass on filter + map experience.
4. Point the real domain and set up 301 from vercel.app if not already done.

### Short-term Polish
5. Image `srcset` + CLS prevention.
6. Saved properties localStorage + toast feedback.
7. Loading skeletons for grid and map.
8. Accessibility sweep (focus, contrast, modal behavior).

### Growth Phase
9. Analytics events for key conversion actions.
10. Expand neighborhood content and FAQ schema.
11. Optional account system for saved properties later.

---

## Final Verdict

The team has executed the critical Phase 0 fixes extremely well. The site now has working routes, proper SEO signals, real property detail pages, solid forms, and a much better mobile hero.

It is no longer blocked by fundamental technical issues. The remaining work is refinement, consistency, and conversion polish — the kind of work that turns a good site into a high-performing one.

You are very close to a confident public launch.

---

*End of Re-Audit v2*
