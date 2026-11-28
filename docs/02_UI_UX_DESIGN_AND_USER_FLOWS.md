# 02 — UI/UX Design System, Page Flows & User Interactions

**Design Philosophy:** *Savanna Editorial Minimalism* — combining the architectural poise of boutique design agencies (*The Modern House, The Agency, Sotheby's*) with the speed, financial clarity, and conversion ergonomics of modern PropTech (*Compass, Redfin, Plum Guide, Pacaso*).

---

## 1. Visual Design System & White-Label Tokens

### 1.1 Color Tokens (60–30–10 Discipline)
Configured via CSS custom properties injected from `AgencySettings` so every client gets their brand identity without rewriting stylesheets:

* **60% Neutral Canvas:**
  * `--bg-canvas`: `#FAF9F6` (Warm Architectural Stone)
  * `--bg-surface`: `#FFFFFF` (Crisp Card & Drawer Surface)
  * `--bg-muted`: `#F2F0EB` (Subtle Filter & Footer Tint)
* **30% Structural Ink & Hairlines:**
  * `--text-primary`: `#141517` (Deep Basalt Charcoal)
  * `--text-secondary`: `#54575F` (Slate Prose)
  * `--border-hairline`: `#E4E2DD` (1px subtle separation — no heavy drop shadows or "cards inside cards")
* **10% Client Brand Accent (Customizable per Client):**
  * Default Baseline: `--brand-primary`: `#0F4C3A` (Deep Kenyan Emerald) + `--brand-accent`: `#9A6B3E` (Warm Bronze)
  * Reserved strictly for primary CTAs (*Search, Book Viewing, WhatsApp*), active vertical tabs, and keyboard focus rings.

### 1.2 Typography (2+1 System)
* **Display Headings (`--font-display`):** `Cormorant Garamond` (or `Playfair Display`), weights 500/600, `text-wrap: balance` to eliminate orphan single-word lines.
* **UI & Body (`--font-sans`):** `Plus Jakarta Sans`, weights 400/500/600, `15px–16px` body, `1.6` line-height.
* **Numbers & Reference Codes (`tabular-nums` + `--font-mono`):** All `KES` / `USD` figures, `sq. ft.` metrics, service charges, and Ref IDs (`KE-WH-104`) use `font-variant-numeric: tabular-nums` so columns align cleanly.

### 1.3 Anti-Clutter & Mobile Governance
* **Zero Pill Sandwiches:** Metadata on listing cards uses clean unboxed typography separated by `·` (e.g., `Westlands · 4,200 Sq. Ft. · Grade A`)—never stacks of colorful rounded pill badges.
* **3-Zone Single-Row Header:**
  1. Left: Client Brand Logo / Wordmark (1 line).
  2. Center: 4–5 clean text links (`Properties`, `Commercial`, `Services`, `Reviews`, `Contact`).
  3. Right: `KES / USD` currency switcher + 1 primary CTA (`Book Viewing` or `List Property`).
* **Mobile Sticky Cap ($\le 15\%$):** Sticky bottom bar on mobile contains only `WhatsApp` and `Book Viewing` buttons, keeping 85%+ of the viewport free for browsing.

---

## 2. Homepage Flow & Section Breakdown

### Section 1: Atmospheric Video Hero + Multi-Vertical Search Dock
* **Background:** Full-bleed muted 5–8s looping architectural video (e.g., sunlit Nairobi residence transitioning into a glass Westlands office/modern estate), overlaid with a measured dark gradient scrim (`rgba(20,21,23,0.3)` → `rgba(20,21,23,0.82)`) ensuring crisp white text contrast.
* **Mobile & Data-Saver Respect:** Automatically serves an optimized WebP `poster` image on narrow screens or `prefers-reduced-motion` so Kenyan 4G/mobile users never burn data on background video.
* **Hero Copy & Trust Strip:**
  * Quiet eyebrow: `EARB Registered Agency · No Viewing Fees`
  * Editorial H1: *"Homes, Commercial Offices & Industrial Spaces Across Kenya."*
* **Interactive Search Dock (React Island):**
  * **Vertical Intent Tabs:** `Buy` | `Rent` | `Offices` | `Warehouses` | `Land & Lease`
  * **Dynamic Field Adaptation:**
    * Selecting `Buy` or `Rent` shows: *Location / Landmark* + *Property Type* + *Bedrooms* + *Max Budget*.
    * Selecting `Offices` or `Warehouses` swaps Bedrooms for: *Location / Corridor* + *Min Sq. Ft.* + *Max Rate (`KES/psf` or Monthly)* + *3-Phase / Grade A*.
    * Selecting `Land & Lease` shows: *County / Node* + *Min Acres / Plot Size* + *Tenure (`Freehold` / `Leasehold`)*.

### Section 2: Explore by Vertical & Prime Kenyan Nodes
* **5-Tile Category Row:** Direct visual entry into `Houses for Sale`, `Rentals`, `Offices`, `Warehouses & Godowns`, and `Land & Plots` with live listing counts from PostgreSQL.
* **Location Directory Strip:** Horizontal scannable links to programmatic SEO hubs (`Westlands`, `Karen`, `Kilimani`, `Runda`, `Upper Hill`, `Mombasa Road`, `Tatu City`, `Nyali & Diani`).

### Section 3: Featured Portfolio (Adaptive Grid)
* Inline category tabs (`All`, `For Sale`, `To Rent`, `Offices`, `Warehouses`, `Land`) trigger instant client filtering or fetch from DRF.
* **Adaptive Listing Card Anatomy:**
  * `4:3` crisp WebP/AVIF photo (`aspect-[4/3]`) + subtle status label (`Verified Title`, `Off-Plan`, `New`, `Under Offer`) + shortlist heart button.
  * Location & Landmark kicker: `Mombasa Road · 800m off Highway`
  * Title (`2-line clamp`)
  * **Primary Price Line:** Automatically switches between `KES` and `USD`, explicitly showing the pricing unit (`KES 185,000 / mo`, `KES 45 / sq. ft. + VAT`, `KES 48,000,000`).
  * **Dynamic Spec Line (1 clean row):**
    * *House:* `4 Bed · 4 Bath · DSQ · 0.5 Acre`
    * *Office:* `3,500 Sq. Ft. · Grade A · 8 Parking`
    * *Warehouse:* `10,000 Sq. Ft. · 9m Eave · 3-Phase`
    * *Land:* `0.25 Acre · Freehold · Ready Title`
  * **Dual Card Footer:** `View Details` link + **1-Tap Pre-Filled WhatsApp Button**.

### Section 4: Agency Services & Kenyan Trust Proof
* 2-column layout showcasing full-service capabilities:
  1. **Residential Sales & Lettings** (ready & off-plan advisory)
  2. **Commercial & Industrial Leasing** (offices, retail, godowns)
  3. **Property Management** (built for local & diaspora landlords: tenant vetting, rent collection, maintenance reporting)
  4. **Valuations & Title Due Diligence** (Ardhisasa verification & EARB Cap 533 standards)
* Paired with real agency proof metrics (e.g., *EARB Reg No.*, *Sq. Ft. Managed*, *Average Inquiry Response Time*, *Zero Viewing Fees*).

### Section 5: Verified Google Reviews & Client Stories
* Displays overall Google Business rating (`4.9 ★ · 140+ Verified Google Reviews` with direct Google verification link).
* 3-column review cards showing reviewer name, rating stars, transaction context tag (*"Rented 4-Bed in Karen"*, *"Leased Godown in Industrial Area"*, *"Diaspora Purchase from UK"*), and review excerpt.

### Section 6: Kenyan Market Intelligence & Neighborhood Guides
* 3 editorial guide cards driving organic SEO & GEO authority (e.g., *"2026 Warehouse & Godown Leasing Rates: Mombasa Rd vs. Tatu City vs. Ruiru"*, *"Understanding Commercial Service Charge & 16% VAT in Nairobi"*).

### Section 7: Interactive FAQ (AEO) & High-Conversion Footer
* **FAQ Accordion:** Filterable tabs (`Buying & Title Deeds`, `Renting`, `Offices & Warehouses`, `Diaspora Buyers`). Clicking expands smoothly (`<= 200ms`).
* **Conversion Footer:**
  * Left: Brand summary, physical office address + `Get Directions` link, EARB Registration No., phone, Local WhatsApp & Diaspora WhatsApp.
  * Center: Organized links by Property Vertical + Top Locations + Legal/Sitemap.
  * Right: **Quick Callback / Inquiry Mini-Form** (Name, Phone/WhatsApp, Interest Type, Message) so visitors can convert from any page without hunting for `/contact`.

---

## 3. Search & Split-Map Directory (`/properties` & SEO Routes)

* **Desktop Layout:** Clean top filter bar (`Sticky`) + 55% scrollable Listing Grid on the left + 45% sticky Interactive Google Map on the right (toggleable to Full Grid or Full Map).
* **Spatial Map Interactions:**
  * Custom dark/brand-colored price pins (`KES 45/psf`, `KES 42M`) that highlight the matching card on hover.
  * **"Search as I move the map"** checkbox querying PostGIS `bbox` endpoint.
  * Landmark layer toggles (*Show Major Roads, Malls, Hospitals, Schools, JKIA/ICD*).
* **Shortlist Drawer:** Users can save multiple properties into a slide-over shortlist and either copy a shareable link or send the entire shortlist to an agent via WhatsApp/Email in one click.

---

## 4. Property Detail Page (`/property/<slug>`)

1. **Top Gallery & Virtual Tour Switcher:** `Photos (Lightbox)` | `Video Walkthrough` | `Street View & Map` | `Floorplan PDF`.
2. **Header & Key Badges:** Breadcrumb, Title, Ref Code (`KE-WH-104`), Location + Landmark summary, Verified Title / EARB badges, `KES / USD` toggle, Share & Save buttons.
3. **Category-Adaptive Spec Matrix:**
   * Clean 2-column or 4-column tabular grid showing only relevant attributes (never showing "0 Bedrooms" on a Warehouse).
   * Commercial/Warehouses display a dedicated **Monthly Cost Breakdown Box**: `Base Rent + Service Charge + 16% VAT = Total Monthly Payable` + Deposit Requirement.
4. **Interactive Financial Calculators:**
   * *For Sale / Off-Plan:* **Mortgage & Installment Estimator** (Property Price, Deposit %, Interest Rate, Tenure, or Off-Plan Milestone split).
   * *For Offices / Warehouses:* **Subdivision / Space Cost Estimator** (Adjust required sq. ft. → live monthly & upfront deposit total).
5. **Wayfinding & "How to Get There" Module:** *(Detailed in Doc 03 — interactive map, Street View preview, Kenyan landmark drive times, road surface/truck access notes, and one-tap Google Maps navigation).*
6. **Sticky Conversion Sidebar:**
   * **Button 1 (Primary):** `Chat on WhatsApp` → opens pre-filled message: *"Hello [Agency], I'm interested in [Title] (Ref: KE-WH-104) listed at [Price]. Link: [URL]"*.
   * **Button 2 / Inline Form:** `Schedule Viewing` with mode selector (`In-Person Site Visit` vs. `Live Video Tour — Diaspora`) + Date/Time Picker + Phone/Email.
   * **Assigned Agent Card:** Photo, Name, EARB Cert No., Direct Call.

---

## 5. Client Admin Experience (`/admin`)

Designed around Django Admin (enhanced with a clean modern theme like `django-unfold` or `django-jazzmin`) so non-technical Kenyan agency staff can operate it smoothly:
* **Guided Listing Form:** Selecting `Category = Warehouse` dynamically emphasizes industrial fields (`Sq. Ft.`, `Eave Height`, `3-Phase Power`, `40ft Truck Access`) and hides irrelevant residential fields.
* **Map Pin Dropper Widget:** Admin clicks on an embedded Google Map or pastes a Google Maps share link to set the exact `PointField` coordinate, toggles `Exact Pin` vs `Approximate Zone`, and clicks save—triggering automatic landmark distance calculation, WebP conversion, and instant search indexing.
* **Lead & Booking Inbox:** Tracks every viewing booking, contact submission, and WhatsApp click with status (`New`, `Contacted`, `Viewing Scheduled`, `Closed`).
