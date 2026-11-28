# 01 — Django 5 Backend, PostgreSQL/PostGIS & Auto-Indexing Pipeline

**Scope:** Server-side architecture, hybrid Django + React rendering, relational + spatial database design, asynchronous Celery pipelines, and automated instant indexing.

---

## 1. Hybrid Architecture: Django 5 + React (`django-vite`)

### 1.1 Why Hybrid Server-First Over a Pure Client SPA
In a pure client-side React SPA, crawlers and messaging apps (WhatsApp link previews, LinkedIn, `GPTBot`, `PerplexityBot`) frequently see an empty shell before JavaScript runs, hurting indexing speed and share previews.

This baseline uses a **Django-Controlled Hybrid Architecture**:
1. **Django Owns Routing, HTML Shell, Meta & Structured Data:**
   - Every public page (`/`, `/houses-for-sale/`, `/offices-for-rent/westlands/`, `/property/<slug>/`, `/locations/<slug>/`, `/faq/`) hits a Django View first.
   - Django queries PostgreSQL and renders a complete semantic HTML response containing:
     - Exact `<title>`, `<meta name="description">`, `<link rel="canonical">`.
     - Full OpenGraph & Twitter/WhatsApp rich card tags (including property cover photo and price).
     - Complete `<script type="application/ld+json">` `@graph` payload.
     - Semantic fallback/crawlable HTML content (H1, property specs, summary, breadcrumbs, FAQ prose) inside `<noscript>` or SSR initial markup.
     - Initial serialized JSON payload (`json_script` tag) so React hydrates with **zero duplicate initial API fetch**.
2. **React (`django-vite`) Owns Rich Interactive Surfaces:**
   - Vite compiles modular React entry points/islands and outputs a `manifest.json`.
   - `django-vite` injects the hashed, preloaded JS/CSS bundles cleanly into Django's base template.
   - Interactive components—multi-tab hero search, live `KES / USD` currency switcher, split-view interactive Google Map, mortgage/VAT calculators, saved shortlist drawer, and viewing booking modal—hydrate instantaneously on the client.
3. **Django REST Framework (DRF) Owns Dynamic Filtering & Submissions:**
   - Client-side filter changes, map pan/zoom spatial bounding-box queries, and lead form submissions communicate with `/api/v1/...` JSON/GeoJSON endpoints.

---

## 2. Database Schema (PostgreSQL 16 + PostGIS)

All spatial columns use `django.contrib.gis.db.models` (`PointField(srid=4326)`, `PolygonField(srid=4326)`) backed by PostGIS GIST indexes.

### 2.1 `core.AgencySettings` (Singleton Per-Client Configuration)
Stores white-label client identity and toggles so cloning the site requires zero template rewrites:
* `brand_name`, `legal_entity_name`, `tagline`, `logo_light`, `logo_dark`, `favicon`
* `theme_primary_hex`, `theme_accent_hex`, `theme_surface_hex`
* `earb_registration_no`, `earb_verified_text` (e.g., *"Registered under Estate Agents Act Cap 533 · No Viewing Fees"*)
* `enabled_verticals` (JSONField: `sale`, `rent`, `office`, `warehouse`, `land`)
* `default_currency` (`KES`), `kes_per_usd_rate` (Decimal, auto-refreshed daily or manually pinned)
* `primary_phone`, `primary_whatsapp`, `diaspora_whatsapp`, `contact_email`, `office_address`, `office_point` (`PointField`)
* `google_place_id` (used for automated Google Reviews sync)
* `hero_video_webm_url`, `hero_video_mp4_url`, `hero_poster_webp_url`, `hero_headline`, `hero_subheadline`

### 2.2 `locations.LocationNode` (Programmatic SEO & Spatial Hubs)
Represents Kenyan neighborhoods and commercial/industrial corridors (*Westlands, Kilimani, Karen, Runda, Upper Hill, Mombasa Road, Industrial Area, Tatu City, Ruiru, Nyali, Diani*):
* `id`, `name`, `slug`, `county` (`Nairobi`, `Kiambu`, `Mombasa`, `Kwale`, `Nakuru`, `Kajiado`, `Kisumu`)
* `center_point` (`PointField`), `boundary_polygon` (`PolygonField`, optional for neighborhood shading)
* `node_type` (`residential_suburb`, `commercial_hub`, `industrial_corridor`, `coastal_resort`, `satellite_town`)
* `editorial_overview` (rich markdown/HTML for local SEO)
* `market_stats` (JSONField: auto-aggregated median house price, average office KES/psf, average warehouse KES/psf)
* `hero_image` (`WebP/AVIF`)

### 2.3 `properties.Property` (Unified Polymorphic Listing Model)
* **Identification:** `id` (UUID), `ref_code` (auto-generated, e.g., `KE-WH-0104`), `slug` (unique, auto-generated + editable), `title`, `headline_kicker`
* **Classification:**
  * `purpose` (`sale` | `rent` | `lease`)
  * `category` (`house` | `apartment` | `office` | `warehouse` | `land`)
  * `status` (`draft` | `available` | `under_offer` | `sold` | `let` | `archived`)
  * `is_featured` (Boolean)
* **Pricing & Commercial Terms:**
  * `price_kes` (BigInteger/Decimal), `price_usd` (Decimal, auto-computed if omitted)
  * `pricing_basis` (`total` | `per_month` | `per_sqft_month` | `per_acre`)
  * `service_charge_kes` (Decimal, nullable), `service_charge_basis` (`included` | `per_sqft_month` | `per_month` | `none`)
  * `vat_applicable` (Boolean — critical for Kenya 16% commercial VAT)
  * `deposit_months` (Integer, default 2 or 3)
  * `lease_term_years` (Integer, nullable — e.g., 5 or 6 years for offices/godowns)
* **Spatial & Wayfinding Fields (Powers Advanced Maps):**
  * `location_node` (FK → `LocationNode`)
  * `street_address`, `landmark_summary` (e.g., *"600m off Mombasa Road near Cabanas"*)
  * `location_point` (`PointField(srid=4326)`, indexed)
  * `location_precision` (`exact` | `approximate_radius`) — protects luxury/private estates until viewing is booked
  * `approximate_radius_m` (Integer, default 400)
  * `road_access_type` (`tarmac_highway` | `tarmac_estate` | `cabro_park` | `graded_murram`)
  * `distance_to_tarmac_m` (Integer, nullable)
  * `street_view_heading`, `street_view_pitch`, `street_view_available` (Boolean)
  * `nearby_landmarks_cache` (JSONField — auto-computed via Distance Matrix API on save, e.g., distance & drive minutes to JKIA, Expressway, ICD, malls, hospitals, schools)
* **Adaptive Category Specs:**
  * *Residential:* `bedrooms`, `bathrooms`, `has_dsq` (Boolean), `furnished_status` (`unfurnished` | `semi_furnished` | `furnished`), `is_off_plan` (Boolean), `completion_quarter` (CharField), `payment_plan_summary` (TextField)
  * *Office / Warehouse:* `floor_area_sqft` (Integer), `eave_height_m` (Decimal), `three_phase_power` (Boolean), `power_kva` (Integer, nullable), `mezzanine_office_sqft` (Integer, nullable), `truck_access_40ft` (Boolean), `loading_bays` (Integer), `parking_bays` (Integer), `building_grade` (`A` | `B` | `C`)
  * *Land / Plots:* `land_size_acres` (Decimal), `plot_dimensions` (e.g., `"50 x 100 ft"`), `tenure` (`freehold` | `leasehold_99`), `title_deed_ready` (Boolean), `zoning` (`residential` | `commercial` | `industrial` | `mixed_use` | `agricultural`)
* **Amenities & Trust:** `amenities` (ArrayField / M2M: `borehole`, `full_backup_generator`, `electric_fence`, `cctv`, `fibre_ready`, `high_speed_lifts`, `swimming_pool`, `gym`)
* **Governance & SEO:** `agent` (FK → `Agent`), `verified_title` (Boolean), `meta_title`, `meta_description`, `created_at`, `updated_at`, `published_at`

### 2.4 `properties.PropertyMedia`
* `property` (FK), `original_file`, `webp_1400`, `webp_800`, `webp_400`, `avif_800`, `width`, `height`, `blurhash`, `alt_text`, `is_cover`, `sort_order`, `video_tour_url`, `floorplan_pdf_url`

### 2.5 `agents.Agent`, `leads.LeadBooking`, `reviews.GoogleReview`, `content.FAQ` & `content.MarketGuide`
* **`Agent`:** `name`, `slug`, `role`, `phone`, `whatsapp_number`, `email`, `earb_cert_no`, `bio`, `photo_webp`, `specialties`.
* **`LeadBooking`:** `lead_type` (`viewing` | `whatsapp_click` | `contact` | `list_property` | `valuation`), `property` (nullable FK), `agent` (nullable FK), `name`, `phone`, `email`, `tour_mode` (`in_person` | `live_video_diaspora`), `preferred_datetime`, `exact_pin_sent` (Boolean), `message`, `utm_source`, `utm_medium`, `status`, `created_at`.
* **`GoogleReview`:** `google_review_id` (unique), `author_name`, `author_photo_url`, `rating` (1–5), `text`, `relative_time`, `published_at`, `source` (`google_places` | `direct_verified`), `transaction_tag` (optional admin tag like *"Mombasa Rd Warehouse Lease"*), `is_featured`.
* **`FAQ`:** `category` (`buying` | `renting` | `commercial` | `warehouses` | `diaspora`), `question`, `short_direct_answer` (40–60 words for AEO), `full_answer_md`, `sort_order`, `is_published`.
* **`MarketGuide`:** Editorial guides for GEO/SEO (`slug`, `title`, `location_node`, `body_md`, `key_stats_table_json`, `published_at`, `updated_at`).

---

## 3. Automated "Add Listing → Instant Indexing" Pipeline

Whenever an agent adds or updates a property in Django Admin (via `post_save` / `post_delete` signals + `transaction.on_commit` dispatching to Celery):

1. **Slug & Ref Code Validation:** Ensures clean URLs (`/property/4-bed-villa-dsq-karen-ke-res-042/`) and prevents duplicate slugs.
2. **Async Media Processing (Celery Worker):**
   - Converts uploaded JPEGs/PNGs via `Pillow`/`pyvips` into stripped-EXIF, progressive `WebP` & `AVIF` across 3 responsive breakpoints (`400w`, `800w`, `1400w`).
   - Saves exact `width`, `height`, and `blurhash` to `PropertyMedia` (guarantees `0.00` CLS).
3. **Spatial Enrichment (Celery Worker):**
   - Queries Google Routes / Distance Matrix API once for the property's coordinates against curated Kenyan anchors (JKIA, Expressway exits, CBD, ICD, nearby malls/hospitals/schools) and caches results in `nearby_landmarks_cache`.
   - Verifies Street View panorama availability at `location_point`.
4. **Cache Invalidation:**
   - Clears Django/Redis page cache for the listing URL, its `LocationNode` hub, category landing page, homepage featured grid, and `sitemap.xml`.
5. **Dynamic Sitemaps (`django.contrib.sitemaps`):**
   - `/sitemap.xml` (sitemap index) splits into `/sitemap-properties.xml`, `/sitemap-locations.xml`, `/sitemap-guides.xml`, and `/sitemap-static.xml` with exact DB `lastmod` timestamps.
6. **Instant Crawler Notification:**
   - **IndexNow Webhook:** Sends `POST https://api.indexnow.org/indexnow` with the new/updated listing URL and category hub URL so Bing, ChatGPT Search, and participating engines re-crawl immediately.
   - **Google Indexing API / Search Console Ping:** Triggers indexing notification for eligible pages and logs status in Admin.
7. **Dynamic `/llms.txt` Update:**
   - Regenerates the cached `/llms.txt` markdown endpoint summarizing latest inventory counts, price ranges by node, and direct links to guides and listings.
8. **Lifecycle Protection (`Sold` / `Let` / `Archived`):**
   - Marking a listing `sold` or `let` keeps the URL live (`HTTP 200`) with a clear status banner and 3 in-stock alternatives in the same location—never wasting earned Google ranking equity.
   - Explicitly deleting a test/invalid listing logs a `301` redirect (to its category/location hub) or `410 Gone`.

---

## 4. API Endpoints (DRF) & Security Baseline

* **Public Read APIs (`/api/v1/`):**
  * `GET /api/v1/properties/` — Faceted filter (`purpose`, `category`, `node`, `min_price`, `max_price`, `min_sqft`, `max_sqft`, `beds`, `three_phase`, `dsq`, `ready_title`, `bbox` GeoJSON bounding box, `currency=KES|USD`, `sort`).
  * `GET /api/v1/properties/map-clusters/` — Lightweight GeoJSON FeatureCollection for smooth map panning without overloading the browser.
  * `GET /api/v1/reviews/` — Cached Google + verified reviews with `AggregateRating` summary.
* **Public Write APIs (Rate-Limited + Honeypot + CSRF):**
  * `POST /api/v1/leads/viewing/` — Saves booking to PostgreSQL, emails agent, returns pre-filled WhatsApp confirmation link (and exact pin if configured).
  * `POST /api/v1/leads/whatsapp-track/` — Logs anonymous listing inquiry intent before redirecting to `wa.me`.
  * `POST /api/v1/leads/contact/` & `POST /api/v1/leads/list-property/` — Persists inquiry + fires instant agent email/SMS/WhatsApp webhook.
* **Scheduled Celery Beat Jobs:**
  * *Every 12 hours:* Sync latest reviews from **Google Places API (New)** (`places.reviews`, `rating`, `userRatingCount`) into `GoogleReview`.
  * *Every 24 hours:* Refresh `kes_per_usd_rate` (with safe bounds fallback) and recompute `LocationNode.market_stats`.
