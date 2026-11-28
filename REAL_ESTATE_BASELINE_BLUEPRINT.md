# Kenyan Real Estate Baseline Platform — Master Architecture & Product Blueprint

**Stack:** Python 3.12+ · Django 5 (GeoDjango + DRF) · PostgreSQL + PostGIS · React 19 (via `django-vite`) · Celery + Redis · Google Maps & Places Platform  
**Deployment Model:** Single-Tenant, Per-Client Cloneable Baseline Repository (Zero SaaS multi-tenancy overhead; 100% client data ownership & custom domain SEO authority).

---

## 1. Documentation Suite Index

This specification is split into four focused documents so design, backend engineering, SEO/AEO/GEO, and spatial navigation can be executed cleanly without guesswork:

| Document | Focus Area |
| :--- | :--- |
| **`REAL_ESTATE_BASELINE_BLUEPRINT.md`** *(This file)* | Executive vision, architectural stack decisions, design synthesis, and per-client customization workflow. |
| **`docs/01_DJANGO_BACKEND_AND_AUTO_INDEXING.md`** | Django 5 + PostGIS database models, `django-vite` + React hybrid rendering, Celery media/review pipelines, and the automatic "Add Listing → Instant Indexing" engine. |
| **`docs/02_UI_UX_DESIGN_AND_USER_FLOWS.md`** | Visual design system (*Savanna Editorial Minimalism*), typography, 60–30–10 theming tokens, page-by-page layouts, adaptive property cards, interactive calculators, and conversion flows (WhatsApp, Viewing Booking, Diaspora Desk, Admin). |
| **`docs/03_SEO_AEO_GEO_AND_SPATIAL_MAPS.md`** | Complete JSON-LD `@graph` templates, AEO/GEO & `llms.txt` strategy, Core Web Vitals targets, Google Reviews sync, and the **Advanced Kenyan Spatial & Wayfinding System** (so buyers/tenants can physically find every property effortlessly). |
| **`docs/04_SEARCH_PAGE_WIREFRAME_AND_MAP_UX.md`** | Desktop split-screen & mobile wireframes for the main search page, progressive category-adaptive filters, 5-line listing card anatomy, and Google Maps API (`Places`, `AdvancedMarkerElement`, `Circle`, clustering & wayfinding layers). |
| **`docs/05_HERO_SECTION_DESIGN_AND_CONVERSION.md`** | 3 customer-winning Hero Section blueprints (Cinematic Video + Search Dock, Architectural Split-Screen, and 3-Slide Flagship Showcase), Kenyan video shot list, contrast scrim math, and mobile data-saver LCP rules. |

---

## 2. Why This Architecture Wins for Kenyan Real Estate Clients

### 2.1 Commercial Objective
Kenyan real estate agencies vary widely in inventory—some focus on **luxury residential homes**, others on **apartments & rentals**, and many specialize in **commercial offices, warehouses/godowns, and land/plots**. Instead of building one-off sites from scratch, this baseline serves as a **modular master codebase**:
1. Clone the repository for a new agency client.
2. Configure `AgencySettings` (branding, colors, logo, EARB license, WhatsApp desks, enabled verticals, Google Place ID) in Django Admin / `.env`.
3. Provision PostgreSQL + PostGIS and deploy to a clean VPS/cloud instance under the client's own `.co.ke` or `.com` domain.

### 2.2 Why Python/Django + React + PostGIS Is the Ideal Stack
* **Zero-Lag Server-Side SEO:** Django renders the authoritative `<head>` (`<title>`, canonical, OpenGraph/WhatsApp rich previews, JSON-LD `@graph`) and semantic HTML landmarks on the very first HTTP byte—search engines and AI crawlers (`Googlebot`, `GPTBot`, `PerplexityBot`) never wait for client JavaScript hydration.
* **Django Admin Out-of-the-Box:** Kenyan agency staff get a battle-tested, role-scoped back-office to add houses, offices, warehouses, plots, FAQs, and agents without needing custom CMS maintenance.
* **Hybrid React Interactivity (`django-vite`):** React powers the rich interactive surfaces—multi-tab hero search, instant `KES / USD` switching, split-screen map & listing explorer, mortgage/service-charge calculators, and slide-over viewing booking drawers.
* **PostGIS Spatial Power:** Storing property pins as PostGIS `PointField` geometries enables accurate radius search (*"Warehouses within 5 km of JKIA"*), spatial landmark calculations, and GeoJSON map clustering directly inside PostgreSQL.

---

## 3. Design Synthesis (Blending Global Leaders Without Copying)

We combine the highest-performing UX patterns from our reconnaissance into a cohesive, original Kenyan aesthetic (**Savanna Editorial Minimalism**):

* **From The Agency & Sotheby’s:** Full-bleed slow-motion architectural video hero with a measured contrast scrim and lifestyle/location discovery below the fold.
* **From The Modern House & Inigo:** Generous whitespace, editorial serif display typography (`Cormorant Garamond` / `Playfair Display`) paired with crisp UI sans (`Plus Jakarta Sans`), and architectural storytelling rather than noisy portal banners.
* **From Compass & Redfin:** High-contrast structural clarity, fast faceted filtering, tabular alignment on pricing/square footage, and a frictionless 2-click viewing scheduler.
* **From Plum Guide:** Trust-building verification metrics tailored to Kenya (**EARB Registration**, **Ready Title Deed**, **No Viewing Fees**, **3-Phase Power**, **Borehole/Backup**).
* **From Pacaso:** Transparent financial breakdowns (**KES / USD switcher**, off-plan payment schedules, and commercial **Rent + Service Charge + 16% VAT** calculators).

---

## 4. Supported Property Verticals & Kenyan Data Adaptation

The baseline adapts its UI cards, filters, calculators, and Schema.org output automatically based on the property's `category`:

| Vertical | Primary Pricing Unit | Mandatory Local Specs |
| :--- | :--- | :--- |
| **Houses & Apartments (Sale)** | Total (`KES` / `USD`) | Bedrooms, Bathrooms, **DSQ**, Plot/Floor Area, **Title Status (Ready/Sectional)**, Off-Plan vs Ready, Borehole/Generator |
| **Houses & Apartments (Rent)** | Per Month (`KES` / `USD`) | Bedrooms, Bathrooms, DSQ, Furnished vs Unfurnished, **Service Charge (Incl./Excl.)**, Deposit Months |
| **Commercial Offices (Rent/Lease)** | **Per Sq. Ft. / Month** + Service Charge + 16% VAT | Floor Area (`sq. ft.`), Grade (`A/B/C`), **Parking Ratio**, Fitted vs Shell & Core, Fibre Ready, Lift/Backup Power |
| **Warehouses & Godowns** | **Per Sq. Ft. / Month** (or flat monthly) + VAT | Floor Area (`sq. ft.`), **Eave Height (`m`)**, **3-Phase Power**, Mezzanine Office, **Cabro Yard / 40ft Truck Access**, Loading Bays |
| **Land, Plots & Long Leases** | Total or Per Acre (`KES` / `USD`) | Size (**Acres / 50×100 ft**), **Tenure (Freehold / 99-yr Leasehold)**, **Title Deed Ready**, Tarmac Distance, Zoning |

---

## 5. Per-Client Onboarding & Customization Checklist

When onboarding a new Kenyan real estate company onto this baseline:
1. **Brand & Theme Tokens:** Set client logo, primary/accent CSS tokens, display/body fonts, and footer legal info via `AgencySettings`.
2. **Vertical Toggles:** Enable only the property types the client sells/leases (e.g., hide `Warehouses` for a purely residential Karen boutique, or spotlight `Offices` & `Warehouses` for a Mombasa Road commercial agency).
3. **Domain & Trust Identifiers:** Input client **EARB Registration No.**, physical office coordinates, WhatsApp Business numbers (Local Desk + Diaspora Desk), and **"No Viewing Fees"** policy statement.
4. **Google APIs & Indexing Setup:** Configure `GOOGLE_MAPS_API_KEY`, `GOOGLE_PLACE_ID` (for automated Google Reviews sync), `INDEXNOW_KEY`, and Google Search Console service account credentials in `.env`.
5. **Seed Initial Location Nodes & FAQs:** Activate relevant Kenyan nodes (e.g., *Westlands, Kilimani, Karen, Runda, Mombasa Road, Tatu City, Diani*) and client-specific FAQs.
