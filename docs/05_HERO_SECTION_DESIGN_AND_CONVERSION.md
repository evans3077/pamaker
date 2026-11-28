# 05 — Customer-Winning Hero Section Design, Video Choreography & Conversion Blueprint

**Purpose:** Define high-converting, visually commanding Hero Section architectures tailored to Kenyan real estate companies—blending the editorial prestige of *Sotheby’s*, *The Agency*, *SERHANT.*, and *The Modern House* into our **Savanna Editorial Minimalism** system.

---

## 1. Why Most Real Estate Hero Sections Fail to Win Customers

Kenyan property buyers, corporate office tenants, and diaspora investors decide within **3 seconds** whether an agency feels trustworthy or like an informal broker. Common hero failures:
* **Pretty Video, Zero Utility:** A full-screen drone video with only `"Welcome to ABC Properties"` forces visitors to hunt for a search bar.
* **Unreadable Overlays:** White text placed over bright Nairobi skies without a multi-stop contrast gradient fails accessibility and looks amateurish.
* **Generic Stock Clutter:** American suburban houses or fake 3D renders immediately break trust with Kenyan buyers looking for Karen, Westlands, or Mombasa Road assets.
* **Heavy Mobile Lag:** Uncompressed 25MB hero videos stall on Kenyan 4G connections, spiking bounce rates and hurting Google Core Web Vitals (LCP).

---

## 2. Three Modular Hero Concepts (Configurable Per Client)

Because this baseline is sold to different types of Kenyan agencies, the Hero supports **3 selectable layout modes** in Django `AgencySettings`:

---

### Concept A (Flagship Default): Cinematic Video Hero + Floating Search Dock
**Best For:** Full-service agencies handling residential sales, rentals, offices, warehouses, and land.  
**Inspired By:** *The Agency* (cinematic motion) + *Sotheby’s* (editorial restraint) + *Compass* (instant search utility).

```text
+---------------------------------------------------------------------------------------------------+
| [LOGO: Savanna Estates]       Properties   Offices   Warehouses   Services   Reviews    [Book Viewing] |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  [ FULL-BLEED 6s MUTED ARCHITECTURAL VIDEO LOOP + MEASURED DARK GRADIENT SCRIM ]                  |
|                                                                                                   |
|     EARB Registered · Zero Viewing Fees                                                           |
|                                                                                                   |
|     Curated Homes, Offices &                                                                      |
|     Logistics Spaces Across Kenya.                                                                |
|                                                                                                   |
|     Verified titles in Karen, Westlands, Mombasa Road & Tatu City —                               |
|     with live video tours for local and diaspora clients.                                         |
|                                                                                                   |
|     +-----------------------------------------------------------------------------------------+   |
|     | [ Buy ]  [ Rent ]  [ Offices ]  [ Warehouses ]  [ Land & Lease ]         [ KES | USD ]  |   |
|     |-----------------------------------------------------------------------------------------|   |
|     | [ 🔍 Westlands, Karen, Mombasa Rd, JKIA... ] | [ Property Type v ] | [ Budget v ] | [Search] |
|     +-----------------------------------------------------------------------------------------+   |
|                                                                                                   |
|  4.9 ★ Google Reviews (142)  ·  320+ Verified Listings  ·  1-Tap WhatsApp Desk  ·  No Viewing Fees|
+---------------------------------------------------------------------------------------------------+
```

#### Visual & Motion Details:
1. **The 6-Second Kenyan Video Loop (Shot List):**
   * *Frame 1 (0–2s):* Slow horizontal glide across a golden-hour stone-and-cedar Karen residence opening onto acacia trees.
   * *Frame 2 (2–4s):* Crisp slow pan inside a sunlit glass-curtain Westlands Grade-A office overlooking Nairobi greenery.
   * *Frame 3 (4–6s):* Clean architectural sweep of a modern logistics bay / coastal villa horizon, looping seamlessly.
2. **Measured Contrast Scrim:**
   * Bottom-heavy linear gradient (`rgba(20,21,23,0.42)` at top → `rgba(20,21,23,0.22)` mid → `rgba(20,21,23,0.86)` behind the headline and search dock) guaranteeing $\ge 4.5:1$ contrast on every frame.
3. **Floating Frosted Search Dock:**
   * Anchored directly inside the lower third of the hero (`bg-white/95 backdrop-blur-md border border-[#E4E2DD]`).
   * Switching the top intent tabs (`Buy` | `Rent` | `Offices` | `Warehouses` | `Land & Lease`) dynamically swaps the third dropdown between **Bedrooms**, **Min Sq. Ft.**, and **Acres** before redirecting straight into the Split-Screen Search Workspace (`/properties/`).
4. **Bottom Proof Bar:** Quiet, unboxed typographic trust strip (`EARB Cap 533 · 4.9 ★ Google Reviews · Zero Viewing Fees · Verified Titles`) sitting cleanly at the base of the hero.

---

### Concept B: Architectural Split-Screen Hero + Featured Estate Reel
**Best For:** Luxury residential boutiques (*Karen, Runda, Diani*) or commercial advisories (*Upper Hill, Westlands*) that want editorial typography on a warm stone canvas (`#FAF9F6`).  
**Inspired By:** *The Modern House* + *Fantastic Frank*.

```text
+---------------------------------------------------------------------------------------------------+
| [LOGO]                       Properties   Offices   Warehouses   Services   Reviews    [Book Viewing] |
+---------------------------------------------------------------------------------------------------+
|  LEFT COLUMN (48% — Warm Stone #FAF9F6)             |  RIGHT COLUMN (52% — Full-Bleed Media)      |
|                                                     |                                             |
|  Nairobi · Kiambu · Kenyan Coast                    |  +---------------------------------------+  |
|                                                     |  |                                       |  |
|  Architecture, Space &                              |  |   [ TALL 4:5 ARCHITECTURAL VIDEO /    |  |
|  Investment Worth Holding.                          |  |     CINEMATIC GOLDEN-HOUR PHOTO ]     |  |
|                                                     |  |                                       |  |
|  From private half-acre residences in Karen to      |  |                                       |  |
|  Grade-A offices in Westlands and logistics hubs    |  |   +-------------------------------+   |  |
|  along Mombasa Road.                                |  |   | Featured · KE-RES-208         |   |  |
|                                                     |  |   | 5-Bed Stone Villa, Karen      |   |  |
|  [ Explore Properties -> ]   [ Chat on WhatsApp ]   |  |   | KES 98M · View ->             |   |  |
|                                                     |  |   +-------------------------------+   |  |
|  4.9 ★ Google Reviews · EARB Registered             |  +---------------------------------------+  |
+---------------------------------------------------------------------------------------------------+
|  FULL-WIDTH SEARCH STRIP (Directly below hero split)                                              |
|  [ Buy | Rent | Offices | Warehouses | Land ]   [ Location / Landmark ]   [ Budget ]   [ Search ] |
+---------------------------------------------------------------------------------------------------+
```

* **Why It Wins:** Zero risk of video brightness hurting headline readability; the headline sits on crisp `#FAF9F6` stone while the right-hand `4:5` architectural frame moves smoothly and spotlights a live flagship listing from PostgreSQL.

---

### Concept C: Interactive 3-Slide Flagship Showcase Hero
**Best For:** Media-forward agencies and new off-plan developers (*SERHANT.* / *Pacaso* style) wanting immediate emotional storytelling across their top 3 trophy assets.

```text
+---------------------------------------------------------------------------------------------------+
|  [ FULL-BLEED CINEMATIC PHOTO / VIDEO OF ACTIVE SLIDE ]                                           |
|                                                                                                   |
|  Featured Flagship · Karen, Nairobi                                                               |
|  5-Bedroom Stone & Cedar Residence                                                                |
|  KES 98,000,000 · 0.5 Acre Freehold · Ready Title                                                 |
|                                                                                                   |
|  [ View Residence -> ]   [ Schedule Viewing ]                                                     |
|                                                                                                   |
|  +-----------------------------+ +-----------------------------+ +-----------------------------+  |
|  | 01. Karen Villa · KES 98M   | | 02. Westlands Office · 115/sf| | 03. Mombasa Rd Godown · 45/sf| |
|  +-----------------------------+ +-----------------------------+ +-----------------------------+  |
+---------------------------------------------------------------------------------------------------+
```

* **Why It Wins:** Visitors interact immediately with 3 distinct verticals right in the first viewport—showing off residential luxury, corporate office spaces, and industrial godowns without overwhelming the page.

---

## 3. Technical Execution & Speed Rules for the Hero

To keep visual impact high **without** sacrificing Google PageSpeed / Core Web Vitals (`LCP < 1.8s`):

1. **Instant `poster` First, Video Second:**
   * Always render an optimized `WebP`/`AVIF` hero `poster` image with `fetchpriority="high"` (`< 180 KB`) so LCP paints immediately.
   * Video (`VP9 .webm` + `H.264 .mp4`, compressed `< 3.5 MB`, 720p/1080p, muted, `playsInline`, `autoPlay`, `loop`) streams progressively only after initial paint.
2. **Kenyan Mobile Data-Saver Respect:**
   * On viewports `< 768px` or when `navigator.connection?.saveData === true` or `prefers-reduced-motion: reduce`, render only the crisp architectural `WebP` hero photo—zero wasted mobile data.
3. **Typography & Headline Discipline:**
   * Headline size: `clamp(2.4rem, 4.4vw, 4.1rem)`, `Cormorant Garamond`, `line-height: 1.06`, `text-wrap: balance`.
   * Keep headlines under **8–10 words** so the hero never pushes the search bar below the fold on `1366×768` or `1440×900` laptops.

---

## 4. Connecting the Hero to the Search Page (`04_SEARCH_PAGE_WIREFRAME_AND_MAP_UX.md`)

1. **Homepage → Search Page Handoff:** Submitting the Hero Search Dock navigates directly to the pre-filtered 3-zone Search Workspace (`/properties/?purpose=rent&category=warehouse&node=mombasa-road` or clean SEO hub `/warehouses-for-rent/mombasa-road/`).
2. **Search Page Contextual Editorial Banner (Optional Above Split-Screen):** When a visitor lands directly from Google onto a programmatic hub (e.g., `/warehouses-for-rent/mombasa-road/`), a **compact `180px` atmospheric banner** at the top pairs a golden-hour photo of the corridor with the H1, verified inventory count, average `KES/sq. ft.` benchmark, and an instant `"Book Site Tour"` CTA before scrolling smoothly into the 3-zone Filter Sidebar + Card Grid + Google Map workspace.
