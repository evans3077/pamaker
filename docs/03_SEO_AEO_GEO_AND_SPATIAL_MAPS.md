# 03 — SEO, AEO, GEO, Core Web Vitals & Advanced Spatial Wayfinding

**Focus:** Making every client website rank aggressively on Google, earn citations in AI search engines (ChatGPT, Perplexity, Google AI Overviews), load blazingly fast on Kenyan mobile networks, and eliminate the pain of physically finding properties in Kenya.

---

## 1. Advanced Spatial & Kenyan Wayfinding System ("Actually Get to the Property")

In Kenya, street addressing is often inconsistent—buyers, corporate tenants, and logistics managers orient themselves by **highways, junctions, bypasses, malls, and travel times**, and frequently get lost trying to reach viewings. This platform treats **wayfinding as a first-class product feature**, not a generic 250px Google Map iframe.

### 1.1 Dual-Precision Pin Governance (Security + Clarity)
* **Exact Pin Mode (`exact`):** Used for commercial office towers, retail malls, roadside developments, and approved public listings. Shows the exact building pin and enables instant turn-by-turn navigation.
* **Privacy Zone Mode (`approximate_radius`):** Used for high-value private residences (Karen, Runda, Kitisuru) or sensitive land parcels where owners don't want exact gate coordinates exposed publicly.
  * Public map displays a clean **400m shaded neighborhood circle** centered near the nearest major junction/landmark.
  * **Automated Exact-Pin Unlock:** As soon as a visitor books a viewing (`POST /api/v1/leads/viewing/`), Django dispatches the confirmed booking email/WhatsApp confirmation containing the exact private pin link or designated agent meeting landmark (e.g., *"Meet our agent at Galleria Mall main gate 10 mins before viewing"*).

### 1.2 Auto-Computed Kenyan Landmark & Commute Matrix
When an agent drops a pin in Django Admin, a Celery task queries the **Google Routes / Distance Matrix API** once and caches real driving distances and off-peak/peak travel times to relevant anchors stored in `nearby_landmarks_cache`:

* **For Warehouses & Industrial Godowns:**
  * Distance & drive time to **JKIA (Jomo Kenyatta International Airport)**
  * Distance to **Inland Container Depot (ICD Nairobi)**
  * Nearest **Nairobi Expressway / Bypass Interchange** (Southern, Eastern, Northern)
  * **Access & Logistics Badge Strip:** Road type (`Tarmac Highway` / `Cabro Industrial Park` / `Graded Murram`), distance off tarmac (e.g., `250m off Mombasa Rd`), and `40ft Container / Trailer Turning Radius` confirmation.
* **For Commercial Offices:**
  * Drive/walk time to **Nairobi CBD**, **Expressway Exit**, **Nearest Major Malls** (Sarit, Westgate, Yaya, Junction), and **Public Transit / Stage Access**.
* **For Residential Homes & Land:**
  * Drive time to nearest **International/Major Schools**, **Level-5/Private Hospitals** (Aga Khan, Nairobi Hospital, Karen Hospital), **Shopping Hubs**, and **Distance to Tarmac** (critical for plots in Kitengela, Ruiru, Juja, Ngong, Syokimau).

### 1.3 Interactive "Get to the Property" UI Controls
Every Property Detail Page includes a dedicated **Location & Wayfinding Panel**:
1. **Multi-Layer Interactive Google Map:**
   * Switchable between **Map**, **Satellite** (lets buyers inspect roof condition, plot greenery, surrounding compounds, and road width), and **Google Street View** (embedded right on the page so users can visually recognize the gate, road, and surrounding streetscape before leaving home!).
2. **One-Tap "Navigate Now" Deep Link:**
   * Opens native Google Maps app on iOS/Android (`https://www.google.com/maps/dir/?api=1&destination=LAT,LNG&travelmode=driving`).
3. **"Share Pin to WhatsApp" Button:**
   * Lets a company CEO forward the exact warehouse location + landmark instructions to their logistics manager or driver in one tap.
4. **Written "Last-Mile Directions" Note:**
   * Structured plain-English directions authored by the listing agent (e.g., *"Take Mombasa Rd past Gateway Mall, turn left at Cabanas stage onto Airport North Rd, 400m past TotalEnergies on your right."*).

---

## 2. Search Engine Optimization (SEO) Architecture

### 2.1 Server-Rendered HTML First
Django views render complete HTML documents containing:
* Unique `<title>` (50–60 chars): e.g., `10,000 Sq. Ft. Grade-A Warehouse for Rent on Mombasa Road | [Brand]`
* Compelling `<meta name="description">` (135–155 chars) with price, key spec, and CTA.
* Strict `<link rel="canonical">` stripping filter/sort query params (`?sort=`, `?currency=`).
* Complete OpenGraph (`og:title`, `og:description`, `og:image`, `og:url`, `og:type`) + Twitter Card tags so every shared link renders a rich preview in WhatsApp, X, and LinkedIn.

### 2.2 Programmatic Local SEO Hubs
Automatically maintained routes backed by `LocationNode` + live `Property` aggregates:
* `/houses-for-sale/<location-slug>/`
* `/houses-for-rent/<location-slug>/`
* `/offices-for-rent/<location-slug>/`
* `/warehouses-for-rent/<location-slug>/`
* `/land-for-sale/<location-slug>/`

Each hub dynamically displays current active inventory count, live average `KES` / `sq. ft.` rates, local infrastructure overview, interactive map of that node, and local FAQs—capturing high-intent local search terms like *"godown to let on Mombasa road"* or *"fitted office space in Westlands"*.

---

## 3. JSON-LD Structured Data Specification (`@graph`)

Injected server-side into `<head>` by a Django template context processor on every route.

### 3.1 Global Agency & Google Reviews Schema (Homepage, About, Contact)
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "RealEstateAgent",
      "@id": "https://clientdomain.co.ke/#organization",
      "name": "Client Agency Name",
      "url": "https://clientdomain.co.ke",
      "logo": "https://clientdomain.co.ke/static/logo.webp",
      "telephone": "+254700000000",
      "priceRange": "KES 45,000 - KES 250,000,000",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Westlands Commercial Centre, Ring Road",
        "addressLocality": "Nairobi",
        "addressRegion": "Nairobi County",
        "postalCode": "00100",
        "addressCountry": "KE"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": -1.2647,
        "longitude": 36.8019
      },
      "areaServed": ["Nairobi", "Kiambu", "Mombasa", "Kajiado", "Nakuru"],
      "sameAs": [
        "https://maps.google.com/?cid=...",
        "https://www.linkedin.com/company/..."
      ],
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "142",
        "bestRating": "5",
        "worstRating": "1"
      }
    }
  ]
}
```

### 3.2 Dynamic Property Detail Schema (`/property/<slug>/`)
Generated directly from the PostgreSQL `Property` row:
* **`BreadcrumbList`**: `Home > Category > Location > Property Title`
* **`RealEstateListing`**: `name`, `description`, `url`, `datePosted`, `dateModified`, `image` array
* **`Place` + `GeoCoordinates`** (respecting `exact` vs `approximate_radius` coordinates) + `floorSize` (`QuantitativeValue` with `unitCode: "FTK"` for sq. ft. or `"ACR"` for acres)
* **`Offer`**: `price`, `priceCurrency` (`KES` or `USD`), `availability`, `seller` (`@id` linking back to `#organization`)

### 3.3 FAQ Schema (`FAQPage`)
Rendered on Homepage, Location Hubs, and `/faq/` using published `FAQ` rows from PostgreSQL, mapping `question` and `short_direct_answer` directly to `Question` / `acceptedAnswer`.

---

## 4. AEO (Answer Engine Optimization) & GEO (Generative Engine Optimization)

### 4.1 AEO Rules (Google Featured Snippets & AI Overviews)
* Every FAQ and Guide subsection opens with an **H2 phrased as a natural buyer/tenant question** (e.g., *"How much is service charge for offices in Westlands, Nairobi?"* or *"What documents verify a land title deed in Kenya?"*).
* Immediately beneath the H2 sits a **40–60 word direct, self-contained answer**, followed by bullet breakdowns or comparison tables.

### 4.2 GEO Rules (ChatGPT, Perplexity, Claude Search Citations)
* **High Fact Density:** Location pages and Market Guides include structured HTML `<table>` rate benchmarks (e.g., Grade A vs Grade B office rates, Mombasa Rd vs Tatu City warehouse rates, Kenya Stamp Duty 4% urban / 2% rural, 16% commercial VAT, EARB Cap 533 rules). AI engines disproportionately extract and cite clean structured tables and verifiable statistics.
* **Dynamic `/llms.txt` Endpoint:**
  Served directly by Django (`text/markdown; charset=utf-8`), summarizing:
  * Agency credentials (EARB Registration, physical office, contact & WhatsApp desks)
  * Active property inventory summary by category & price band
  * Direct links to top location hubs, market guides, and `sitemap.xml`
* **`robots.txt` Configuration:**
  Explicitly permits `Googlebot`, `Bingbot`, `OAI-SearchBot`, `GPTBot`, `PerplexityBot`, `ClaudeBot`, and `Google-Extended` across all public listings, guides, and `/llms.txt`, while blocking `/admin/`, `/api/v1/leads/`, and query-parameter search permutations (`/*?sort=*`).

---

## 5. Google Reviews Integration Architecture

1. **Primary Sync (Google Places API — New):**
   - Celery task runs every 12 hours calling `https://places.googleapis.com/v1/places/{GOOGLE_PLACE_ID}` with field mask `rating,userRatingCount,reviews`.
   - Upserts reviews into `reviews.GoogleReview` in PostgreSQL.
2. **Optional Third-Party Aggregator Support:**
   - Because Google Places API caps raw responses at the 5 most relevant/newest reviews, the `GoogleReview` model includes a clean adapter interface supporting optional sync from services like **Featurable / Outscraper / BrightLocal** if a client wants all 100+ historical Google reviews imported—while still storing everything locally in PostgreSQL for `<10ms` rendering and schema generation.
3. **Trust & Attribution:** Every review card includes the author's name, star rating, verified Google source label, and a `"View all reviews on Google"` link.

---

## 6. Speed & Core Web Vitals Engineering (Kenyan Mobile Reality)

Many Kenyan users browse on mid-range Android phones over 4G mobile data. Speed directly affects both bounce rate and Google rankings:

* **LCP `< 1.8s`:**
  * Hero poster image and first above-the-fold card images use `fetchpriority="high"` and `AVIF`/`WebP` `<picture>` tags.
  * Fonts self-hosted in `WOFF2` with `<link rel="preload">` and `font-display: swap`.
  * Hero video compressed `< 4 MB`, `preload="metadata"`, never loaded on mobile `saveData` or `< 768px` screens (swaps cleanly to crisp WebP architectural photo).
* **CLS `0.00`:**
  * Every image tag renders explicit `width` and `height` from `PropertyMedia` DB columns + `aspect-[4/3]` containers.
  * Google Maps SDK loads lazily on scroll intersection (`IntersectionObserver`) or click rather than blocking initial page paint.
* **Zero Heavy Third-Party Embeds:**
  * Google Reviews are served from PostgreSQL, not slow third-party iframe widgets.
  * WhatsApp buttons use lightweight native `https://wa.me/...` links—no bloated third-party chat widget scripts slowing down Main Thread TBT/INP.
* **HTTP & Compression:**
  * Nginx + Brotli/Gzip compression, immutable cache headers on Vite hashed assets (`max-age=31536000, immutable`), and `stale-while-revalidate` caching on public Django HTML views.
