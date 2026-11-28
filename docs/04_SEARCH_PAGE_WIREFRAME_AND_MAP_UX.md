# 04 — Main Property Search Page Wireframe: Filtering Sidebar, Card Grid & Interactive Google Maps

**Purpose:** Architectural wireframe and layout strategy for the primary property search page (`/properties/`, `/houses-for-sale/`, `/offices-for-rent/`, `/warehouses-for-rent/`, `/land-for-sale/`), integrating an **advanced filtering sidebar**, **grid-based property listing cards**, and **interactive Google Maps** in a high-speed Django 5 + React (`django-vite`) + PostgreSQL/PostGIS workspace.

---

## 1. Layout Strategy Overview (Adaptive 3-Zone Desktop Workspace)

To balance deep Kenyan filtering (residential DSQ/bedrooms vs. commercial sq. ft., 3-phase power, service charge, and title status) with visual property browsing and spatial orientation, the desktop viewport (`1440px+`) uses an **adaptive 3-zone grid layout** with two clean view modes:

1. **Default "Split Map + Grid" Mode (`1440px`):**
   - **Zone A — Left Advanced Filtering Sidebar (`280px` fixed, collapsible):** Persistent vertical filters that adapt dynamically to the chosen vertical (*Houses, Apartments, Offices, Warehouses, Land*).
   - **Zone B — Center Property Listing Card Grid (`~44%` / `flex-1`):** Clean **2-column responsive card grid** with independent scroll, active filter chips, sort bar, and pagination.
   - **Zone C — Right Sticky Interactive Google Map (`~38%` / `520px`, sticky `100vh` minus header):** Live map synced to the grid, featuring price pins, privacy zones, Satellite/Street View toggles, and Kenyan wayfinding anchors.
2. **Expanded "Full Grid" Mode (1-Click Sidebar + Map Toggle):**
   - Collapsing the Google Map expands Zone B into a spacious **3-column or 4-column editorial card grid** (Compass / The Modern House style) while keeping the Left Filtering Sidebar visible.
   - Collapsing the Left Sidebar gives maximum room to the Map + Grid when users want pure spatial exploration.

---

## 2. Desktop Wireframe (`1440px` Viewport)

```text
+----------------------------------------------------------------------------------------------------------+
| [LOGO: Agency]           Properties   Commercial   Services   Reviews   Contact       [KES|USD] [Book Tour] |
+----------------------------------------------------------------------------------------------------------+
| [ 🔍 Search Westlands, Karen, Mombasa Rd, or landmark (Google Places)... ]   [Split: Grid+Map | Full Grid] |
+----------------------+-------------------------------------------+---------------------------------------+
| ZONE A:              | ZONE B:                                   | ZONE C:                               |
| ADVANCED FILTER      | GRID-BASED LISTING CARDS (2-Col / 3-Col)  | STICKY INTERACTIVE GOOGLE MAP         |
| SIDEBAR (280px)      |                                           | (Full Viewport Height, Sticky)        |
|                      | Home / Warehouses / Mombasa Road          |                                       |
| [Hide Filters <<]    | H1: Warehouses & Godowns in Nairobi (28)  | +-----------------------------------+ |
|                      | Active: [3-Phase x] [5,000+ SqFt x] [Clr] | | [Map | Satellite] [Landmarks v]   | |
| 1. INTENT            | Showing 1–12 of 28       [Sort: Newest v] | | [x] Search as I move the map      | |
| ( ) All              |                                           | +-----------------------------------+ |
| ( ) For Sale         | +-------------------+ +-----------------+ |                                       |
| (*) To Rent / Lease  | | [ 4:3 Photo ] [♡] | | [ 4:3 Photo ][♡]| |         (Google Maps Canvas)          |
|                      | | Verified · Mombasa| | New · Tatu City | |                                       |
| 2. PROPERTY VERTICAL | | 10,000 SqFt Godown| | 18,500 SqFt Hub | |     [KES 45/psf]      [KES 38/psf]  |
| [x] Warehouses       | | KES 45 / sq.ft+VAT| | KES 48/sqft+VAT | |                                       |
| [ ] Offices          | | 9m Eave · 3-Phase | | Dock · 3-Phase  | |            ( 400m Zone Circle )     |
| [ ] Houses           | | [Details] [WhatsApp]| |[Details][WhatsApp]| |          [✈ JKIA · 12 min]        |
| [ ] Apartments       | +-------------------+ +-----------------+ |                                       |
| [ ] Land & Plots     |                                           |  +---------------------------------+  |
|                      | +-------------------+ +-----------------+ |  | Pin Click Preview Popover:      |  |
| 3. LOCATION / NODE   | | [ 4:3 Photo ] [♡] | | [ 4:3 Photo ][♡]| |  | [Thumb] 10,000 Sq.Ft. Godown    |  |
| [v] Mombasa Road     | | Industrial Area   | | Ruiru · Bypass  | |  | KES 45/psf · 800m off Highway   |  |
| [ ] Tatu City        | | 6,500 SqFt Godown | | 12,000 SqFt Bay | |  | [Details] [WhatsApp] [Navigate] |  |
| [ ] Industrial Area  | | KES 38 / sq.ft+VAT| | KES 40/sqft+VAT | |  +---------------------------------+  |
| Radius: [Within 5km] | | 7m Eave · Cabro   | | 40ft Truck Yard | |                                       |
|                      | | [Details] [WhatsApp]| |[Details][WhatsApp]| |                                       |
| 4. BUDGET (KES/USD)  | +-------------------+ +-----------------+ |  [+][-] [Street View] [Recenter]     |
| Rate: [Min] - [Max]  |                                           |                                       |
| ( ) Per Sq. Ft.      | [ Load More / Pagination: < 1 2 3 > ]     |                                       |
| (*) Monthly Total    |                                           |                                       |
|                      |-------------------------------------------|                                       |
| 5. ADAPTIVE SPECS    | SEO / AEO MARKET BLOCK (Full Pane Width)  |                                       |
| Min Sq. Ft: [ 5,000] | - Mombasa Rd vs Tatu City Rate Table      |                                       |
| Max Sq. Ft: [25,000] | - Neighborhood Guide & FAQ Accordion      |                                       |
| [x] 3-Phase Power    |                                           |                                       |
| [x] 40ft Truck Yard  |                                           |                                       |
| [ ] Mezzanine Office |                                           |                                       |
| [ ] Dock Levelers    |                                           |                                       |
|                      |                                           |                                       |
| 6. TRUST & TENURE    |                                           |                                       |
| [x] Ready Title /    |                                           |                                       |
|     Verified Listing |                                           |                                       |
| [Reset All Filters]  |                                           |                                       |
+----------------------+-------------------------------------------+---------------------------------------+
| CONVERSION FOOTER (EARB Reg No. · Local & Diaspora WhatsApp · Quick Callback Form · Sitemap)             |
+----------------------------------------------------------------------------------------------------------+
```

---

## 3. Tablet & Mobile Responsive Wireframe (`<= 1024px` & `390px`)

### 3.1 Tablet (`1024px`–`1279px`)
* The Left Filtering Sidebar collapses into a **`Filters (3)` Slide-Over Drawer** triggered from the top search bar, preserving clean 55% Grid + 45% Sticky Map proportions without squeezing cards.

### 3.2 Mobile (`390px` Thumb-First Layout)
```text
+---------------------------------------+
| [LOGO]               [KES|USD]  [≡]   |  <- Compact 3-zone header
+---------------------------------------+
| [🔍 Search Westlands, Karen, JKIA... ] |
| [ ⚙ Filters (3) ] [ Sort v ] [🗺 Map] |  <- Quick action row
+---------------------------------------+
| Warehouses in Nairobi (28)            |
| [3-Phase x] [5,000+ SqFt x]           |  <- Horizontally scrollable active chips
|                                       |
| +-----------------------------------+ |
| |     [ 4:3 Property Photo ]   [♡]  | |
| | Verified · 800m off Mombasa Rd    | |
| | 10,000 Sq. Ft. Grade-A Godown     | |
| | KES 45 / sq. ft. + VAT            | |
| | 9m Eave · 3-Phase · Cabro Yard    | |
| | [ View Details ]   [ WhatsApp ]   | |
| +-----------------------------------+ |
|                                       |
| +-----------------------------------+ |
| |     [ 4:3 Property Photo ]   [♡]  | |
| | ...                               | |
+---------------------------------------+
| Sticky Bottom Bar (<=12% height):     |
| [ 🗺 Map View ]  |  [ 💬 WhatsApp ]   |
+---------------------------------------+
```
* **Mobile Map Mode:** Tapping `Map View` displays the full-screen Google Map (`72%` height) with price pins and a **horizontal swipeable card deck** (`28%` height) at the bottom synced to the selected map marker.

---

## 4. Zone A: Advanced Filtering Sidebar Strategy

The sidebar uses **progressive disclosure & vertical adaptation** so users never scroll past irrelevant inputs (e.g., hiding "Bedrooms" when browsing warehouses or land):

### 4.1 Core Filter Sections (Always Present)
1. **Intent & Vertical:** Radio/checkboxes for `For Sale`, `To Rent`, `Commercial Lease` and category toggles (`Houses`, `Apartments`, `Offices`, `Warehouses`, `Land & Plots`).
2. **Kenyan Location & Radius:** Multi-select `LocationNode` checkboxes (*Westlands, Karen, Kilimani, Runda, Mombasa Road, Tatu City, Diani*) paired with a **Radius Slider** (`1 km` – `15 km`) when a Google Places landmark is entered in the top search bar.
3. **Currency-Synced Budget Range:** Dual numeric inputs + preset chips synced to the global `KES | USD` toggle, plus a rate mode switch (`Total Price` vs. `KES / sq. ft. / mo` for offices and warehouses).

### 4.2 Vertical-Adaptive Sections (Swap Dynamically)
* **When `Houses` or `Apartments` selected:**
  * Bedrooms (`Studio, 1+, 2+, 3+, 4+, 5+`), Bathrooms, Furnishing (`Unfurnished / Furnished`), `DSQ (Staff Quarters)`, `Off-Plan Projects`, `Borehole`, `Full Backup Generator`, `Gated Community`.
* **When `Offices` selected:**
  * Floor Area (`sq. ft.` min/max), Building Grade (`Grade A / B / C`), Fit-Out (`Fitted & Partitioned` vs. `Shell & Core`), `Dedicated Parking Bays`, `Fibre Ready`, `Service Charge Inclusive/Exclusive`.
* **When `Warehouses / Godowns` selected:**
  * Floor Area (`sq. ft.` min/max), Min Eave Height (`6m+`, `8m+`, `10m+`), `3-Phase Power`, `40ft Container / Trailer Turning Yard`, `Cabro-Paved Park`, `Mezzanine Office`, `Dock Levelers / Loading Bays`.
* **When `Land & Plots` selected:**
  * Size (`50×100 / 1/8 Acre`, `1/4 Acre`, `1/2 Acre`, `1–5 Acres`, `5+ Acres`), Tenure (`Freehold` / `99-yr Leasehold`), Zoning (`Residential / Commercial / Industrial / Agricultural`), `Tarmac Frontage`, `Ready Title Deed`.

### 4.3 Sidebar UX Rules
* **Live Result Count Preview:** Filters update immediately via debounced (`250ms`) DRF requests (`/api/v1/properties/`)—showing live count updates without jarring full-page reloads.
* **Shareable Filter URLs:** Filter state mirrors into URL query parameters (`?purpose=rent&category=warehouse&node=mombasa-road&min_sqft=5000&three_phase=true`) so users can copy and WhatsApp an exact filtered search to colleagues or diaspora family.

---

## 5. Zone B: Grid-Based Property Listing Cards

Cards use a strict **5-row uniform layout** inside a CSS Grid (`grid-cols-1 md:grid-cols-2` in Split View; `lg:grid-cols-3` when Map is collapsed) to guarantee `0.00` Cumulative Layout Shift:

1. **Media Frame (`aspect-[4/3]`):** Progressive WebP/AVIF photo with explicit width/height, subtle top-left verification label (`Verified Title` or `Off-Plan` — max 1 quiet text badge, zero pill clutter), top-right Shortlist Heart (`♡`), and photo count indicator (`1/14`).
2. **Location & Landmark Kicker (`12px` muted):** `Mombasa Road · 800m off Highway` or `Westlands · Near Sarit Centre`.
3. **Property Title (`16px` SemiBold, 2-line clamp):** `10,000 Sq. Ft. Grade-A Warehouse with Mezzanine`.
4. **Pricing Line (`17px` Bold `tabular-nums`):**
   - Switches cleanly between `KES` and `USD`.
   - Commercial/Warehouse cards show transparent unit pricing: `KES 45 / sq. ft.` + quiet subtext `+ KES 5/psf Service Charge · Excl. VAT`.
5. **Adaptive Spec Line (`13px` unboxed text with `·` separators):**
   - *House:* `4 Bed · 4 Bath · DSQ · 0.5 Acre`
   - *Office:* `3,800 Sq. Ft. · Grade A · 8 Parking`
   - *Warehouse:* `10,000 Sq. Ft. · 9m Eave · 3-Phase`
   - *Land:* `0.25 Acre · Freehold · Ready Title`
6. **Dual Action Footer:** `View Details →` link on the left + **Pre-filled WhatsApp icon/button** on the right (`Hi, I'm interested in Ref KE-WH-104...`).

---

## 6. Zone C: Interactive Google Maps Integration Strategy

### 6.1 APIs & Loading Performance
* **Async Lazy Initialization:** `@googlemaps/js-api-loader` initializes the map asynchronously after initial server-rendered HTML and primary listing images paint (`LCP < 1.8s`).
* **Top Search Bar Integration (`Places Autocomplete`):** Biased to Kenya (`country: 'ke'`). Choosing a Kenyan landmark (e.g., *JKIA*, *Galleria Mall*, *Two Rivers*) pans the map, draws a radius ring, and executes a PostGIS `ST_DWithin` query.

### 6.2 Custom Pins, Privacy Zones & Wayfinding Layers
* **Exact Pins (`AdvancedMarkerElement`):** Listings with `location_precision = 'exact'` render crisp HTML price badges (`KES 45/psf`, `KES 42M`) instead of generic red markers. Hovering a grid card highlights and scales (`1.08x`) its matching map marker.
* **Privacy Zone Circles (`google.maps.Circle`):** Listings with `location_precision = 'approximate_radius'` render a soft `400m` dashed emerald circle so private luxury homes aren't exposed publicly before a viewing is scheduled.
* **Marker Clustering (`@googlemaps/markerclusterer`):** Automatically groups dense pins (e.g., Kilimani apartments) into clean cluster counters when zoomed out.
* **Interactive Wayfinding Controls (Map Header Overlay):**
  * **Basemap Switch:** `Map` | `Satellite` (critical for inspecting warehouse yards, road widths, and estate greenery).
  * **Kenyan Anchor Layer (`Landmarks` Toggle):** Displays reference markers for **JKIA**, **Inland Container Depot (ICD)**, **Expressway Exits**, **Major Malls**, and **Hospitals** so users instantly understand real-world proximity.
  * **"Search as I move the map":** Debounced (`350ms`) `idle` listener sends map bounding-box (`bbox`) coordinates to Django/PostGIS to refresh the listing grid live.
  * **Floating Pin Preview Card:** Clicking any map marker opens a compact card inside the map showing thumbnail, price, landmark distance, `View Details`, `WhatsApp`, and a **`Navigate` (`maps.google.com/?daddr=...`)** deep-link for exact pins.
