import { SITE_CONFIG } from '../config/siteConfig';
import {
  AgencyServiceItem,
  FaqItem,
  GoogleReviewItem,
  MarketGuide,
} from '../types/property';

export const AGENCY_PROFILE = {
  brandName: SITE_CONFIG.brandName,
  legalName: SITE_CONFIG.legalName,
  socialHandle: SITE_CONFIG.socialHandle,
  tagline: SITE_CONFIG.tagline,
  credentialsBadge: SITE_CONFIG.credentialsBadge,
  policyBadge: SITE_CONFIG.policyBadge,
  officeAddress: SITE_CONFIG.officeAddress,
  officeLat: SITE_CONFIG.officeLat,
  officeLng: SITE_CONFIG.officeLng,
  localPhone: SITE_CONFIG.localPhone,
  localWhatsapp: SITE_CONFIG.localWhatsapp,
  diasporaPhone: SITE_CONFIG.diasporaPhone,
  diasporaWhatsapp: SITE_CONFIG.diasporaWhatsapp,
  socialLinks: SITE_CONFIG.socialLinks,
  responseSlaText: SITE_CONFIG.responseSlaText,
  advisoryDesks: SITE_CONFIG.advisoryDesks,
};

export const AGENCY_PROOF_METRICS = [
  {
    value: '18,700+',
    unit: 'Properties Marketed',
    label: 'Luxury homes, apartments, villas & short-stay assets across Nairobi',
  },
  {
    value: '19.5K+',
    unit: 'Community',
    label: 'Active homeowners, tenants & property investors following @pamaker_ke',
  },
  {
    value: '14 min',
    unit: 'Avg. Response',
    label: 'WhatsApp & diaspora inquiry turnaround during business hours',
  },
  {
    value: 'KES 0',
    unit: 'Viewing Fee',
    label: 'Zero viewing fees—never pay upfront to inspect a home',
  },
];

export const AGENCY_SERVICES: AgencyServiceItem[] = [
  {
    number: '01',
    title: 'Luxury Residential Sales & Villas',
    summary:
      'Strategic buyer and seller advisory for signature villas, gated townhouses, and sky penthouses across Karen, Runda, Ridgeways, Lavington, and Westlands.',
    deliverables: [
      'Ready-title & off-plan developer vetting',
      'Neighborhood comparable pricing before offer',
      'Private gate scheduling & advocate escrow coordination',
    ],
    outcomeStat: '18-day avg. time to qualified offer',
    ctaLabel: 'Request Home Valuation Pack',
    ctaKind: 'list',
  },
  {
    number: '02',
    title: 'Apartments, Rentals & Airbnb Stays',
    summary:
      'Curated placement for long-term residential tenants and turnkey furnished short-stay units across Kilimani, Kileleshwa, Riverside, Westlands, and General Mathenge.',
    deliverables: [
      'Transparent monthly rent & service charge clarity',
      'Borehole, generator, lift & DSQ checklists',
      'High-yield furnished & Airbnb investment structuring',
    ],
    outcomeStat: '48-hr avg. verified viewing turnaround',
    ctaLabel: 'Book Guided Residence Tour',
    ctaKind: 'booking',
  },
  {
    number: '03',
    title: 'Local & Diaspora Property Investment',
    summary:
      'End-to-end representation for Kenyans abroad (UK, US, UAE) and resident investors building high-performing Nairobi residential portfolios.',
    deliverables: [
      'Live WhatsApp / Zoom unedited video walkthroughs',
      'Rental yield & milestone payment plan modeling',
      'CRB tenant vetting & monthly remittance reporting',
    ],
    outcomeStat: '97.8% annual rent collection rate',
    ctaLabel: 'Book Diaspora Investment Call',
    ctaKind: 'booking',
  },
  {
    number: '04',
    title: 'Ardhisasa Title & Closing Advisory',
    summary:
      'Structured pre-purchase legal and physical due diligence eliminating land-rate arrears, boundary discrepancies, or developer delays.',
    deliverables: [
      'Official Ardhisasa registry search coordination',
      'Sectional Properties Act (2020) title verification',
      'Bank-panel mortgage introductions (KCB, Stanbic, NCBA)',
    ],
    outcomeStat: 'Zero disputed title completions',
    ctaLabel: 'Request Title Advisory Pack',
    ctaKind: 'list',
  },
];

export const GOOGLE_REVIEW_SUMMARY = {
  rating: '4.9',
  reviewCount: 142,
  googlePlaceUrl: 'https://maps.google.com/?q=Nairobi+Kenya',
};

export const GOOGLE_REVIEWS: GoogleReviewItem[] = [
  {
    id: 'rev-1',
    authorName: 'Wanjiru Mwangi',
    authorRole: 'Tech Product Lead',
    locationOrOrigin: 'Kilimani, Nairobi',
    rating: 5,
    transactionTag: 'Rented 3-Bed + DSQ Apartment',
    dealAttribution: 'Residential Letting · Zero Viewing Fees & Utility Audited',
    vertical: 'residential',
    relativeTime: '2 weeks ago',
    text: 'We wanted an all-ensuite 3-bedroom apartment near Yaya Centre with a heated pool and reliable borehole water. Pamaker Homes arranged three clean viewings in one afternoon with zero viewing fees.',
  },
  {
    id: 'rev-2',
    authorName: 'Dr. Faith Mutua',
    authorRole: 'Consultant Physician',
    locationOrOrigin: 'London, UK (Diaspora Desk)',
    rating: 5,
    transactionTag: 'Purchased 4-Bed Townhouse, Runda',
    dealAttribution: 'Diaspora Purchase · Live Video + Ardhisasa Search',
    vertical: 'diaspora',
    relativeTime: '1 month ago',
    text: 'Buying from London felt risky until Pamaker Homes ran a live 45-minute video walkthrough, shared the Ardhisasa title search with our Nairobi advocate, and coordinated the developer milestone schedule cleanly.',
  },
  {
    id: 'rev-3',
    authorName: 'Brian & Cynthia Njoroge',
    authorRole: 'Private Investors',
    locationOrOrigin: 'Westlands, Nairobi',
    rating: 5,
    transactionTag: 'Acquired Sky Penthouse, Westlands',
    dealAttribution: 'Luxury Residence · Private Lift & Sectional Title Verified',
    vertical: 'investment',
    relativeTime: '1 month ago',
    text: 'Pamaker walked us through sectional title registration, service charge transparency, and projected rental yields in Westlands before we signed. Seamless negotiation from viewing to keys.',
  },
  {
    id: 'rev-4',
    authorName: 'Amina Hassan',
    authorRole: 'Private Homeowner',
    locationOrOrigin: 'Karen, Nairobi',
    rating: 5,
    transactionTag: 'Purchased 0.5-Acre Villa, Karen',
    dealAttribution: 'Freehold Residential · Utility & Privacy Protocol',
    vertical: 'residential',
    relativeTime: '2 months ago',
    text: 'I appreciated their privacy protocol—we met our Pamaker advisor at Galleria Mall first before viewing the Karen home, and every utility claim (borehole yield, backup power capacity) was verified before offer.',
  },
  {
    id: 'rev-5',
    authorName: 'Samuel Kiprop',
    authorRole: 'Software Engineering Lead',
    locationOrOrigin: 'Seattle, USA (Diaspora Desk)',
    rating: 5,
    transactionTag: 'Invested in 2-Bed Airbnb Suite, Kilimani',
    dealAttribution: 'Diaspora Investment · Turnkey Short-Stay Yield',
    vertical: 'diaspora',
    relativeTime: '3 months ago',
    text: 'Pamaker Homes guided me on choosing a Kilimani apartment built for high-occupancy corporate short-stays while I work in the US. Monthly statements and maintenance logs arrive on time every month.',
  },
  {
    id: 'rev-6',
    authorName: 'Caroline Odhiambo',
    authorRole: 'Regional NGO Director',
    locationOrOrigin: 'Lavington, Nairobi',
    rating: 5,
    transactionTag: 'Leased 4-Bed Townhouse, Lavington',
    dealAttribution: 'Diplomatic Family Residence · Gated Court Verified',
    vertical: 'residential',
    relativeTime: '3 months ago',
    text: 'Finding a quiet 4-bedroom home close to international schools with full generator backup and DSQ felt overwhelming until Pamaker curated a shortlist of three exact matches in Lavington.',
  },
];

export const MARKET_GUIDES: MarketGuide[] = [
  {
    id: 'guide-1',
    slug: 'nairobi-luxury-apartment-airbnb-yields-2026',
    category: 'Apartments & Short-Stay',
    readTime: '4 min read',
    publishedAt: 'November 2026',
    lastUpdated: '18 Nov 2026',
    methodologyNote:
      'Compiled from Q3–Q4 2026 executed sales, unfurnished leases, and furnished Airbnb stays across Kilimani, Kileleshwa, Westlands & Riverside.',
    deepLinkPath: '/apartments/kilimani',
    deepLinkLabel: 'Browse Kilimani Apartments',
    title: '2026 Nairobi Apartment Prices, Rental Rates & Airbnb Short-Stay Yields',
    summary:
      'Compare capital entry prices, long-term monthly rents, and nightly Airbnb returns across Kilimani, Kileleshwa, Riverside, and Westlands.',
    directAnswer:
      'In late 2026, 2- and 3-bedroom apartments in Kilimani and Kileleshwa transact between KES 15M and KES 32M with unfurnished rents of KES 110K–180K/month (6.8%–7.8% gross yield). Furnished executive short-stays near Westlands and Yaya Centre average 68%–76% occupancy at KES 9,500–19,000/night.',
    keyTakeaways: [
      'Prioritize developments with full backup generators, borehole water, high-speed lifts, and heated pools for stronger tenant retention.',
      'Confirm individual Sectional Titles under the Sectional Properties Act (2020) before mortgage drawdown or cash completion.',
      'Check service charge inclusions upfront—most Kilimani & Westlands residential rents bundle estate security, water, and lift maintenance.',
    ],
    tableTitle: '2026 Nairobi Apartment & Short-Stay Benchmark Table',
    tableHeaders: ['Neighborhood', '2–3 Bed Sale Price', 'Unfurnished Rent / Mo', 'Airbnb Nightly Rate', 'Gross Rental Yield'],
    tableRows: [
      ['Kilimani (Yaya / Ngong Rd)', 'KES 15M – 28M', 'KES 105K – 175K', 'KES 9,000 – 15,000', '7.2% – 8.4%'],
      ['Kileleshwa', 'KES 17M – 31M', 'KES 115K – 180K', 'KES 9,500 – 14,500', '6.9% – 7.8%'],
      ['Westlands (Sarit / Peponi)', 'KES 22M – 48M', 'KES 150K – 240K', 'KES 14,000 – 22,000', '7.4% – 8.8%'],
      ['Riverside Drive', 'KES 24M – 52M', 'KES 170K – 265K', 'KES 15,000 – 21,000', '7.1% – 8.1%'],
    ],
  },
  {
    id: 'guide-2',
    slug: 'nairobi-prime-villas-penthouses-guide-2026',
    category: 'Villas & Penthouses',
    readTime: '3 min read',
    publishedAt: 'November 2026',
    lastUpdated: '12 Nov 2026',
    methodologyNote:
      'Benchmarked across gated townhouses, half-acre estates, and sky penthouses in Karen, Runda, Ridgeways, Lavington & General Mathenge.',
    deepLinkPath: '/villas/westlands',
    deepLinkLabel: 'Browse Peponi & Westlands Villas',
    title: 'Karen, Runda, Lavington & General Mathenge: Luxury Villas & Penthouses Guide',
    summary:
      'Understand freehold vs. gated court pricing, DSQ layouts, diplomatic security zones, and off-plan milestone structures in Nairobi’s blue-chip suburbs.',
    directAnswer:
      'Half-acre freehold villas in Karen, Runda, and Ridgeways range from KES 65M to KES 180M+ depending on finishes, pool amenities, and UN/school proximity. In General Mathenge and Westlands, sky penthouses with private lift lobbies trade between KES 45M and KES 95M.',
    keyTakeaways: [
      'Always verify borehole water yield, solar-hybrid backup capacity, and gated estate HOA service covenants.',
      'Off-plan gated townhouses in Runda and Lavington typically offer 20% deposit + 18–24 month interest-free milestone plans.',
      'All-ensuite layouts with a self-contained DSQ command 15%–22% stronger resale and expatriate rental velocity.',
    ],
    tableTitle: 'Nairobi Blue-Chip Villa & Penthouse Pricing Comparison',
    tableHeaders: ['Suburb', 'Typical Asset Type', 'Sale Range (KES)', 'Monthly Rent (KES)', 'Key Demand Driver'],
    tableRows: [
      ['Karen', '0.5-Acre Freehold Villa', 'KES 75M – 220M', 'KES 320K – 650K', 'Freehold acreage & privacy'],
      ['Runda & Ridgeways', 'Gated Villa / Townhouse', 'KES 60M – 160M', 'KES 300K – 550K', 'UN Gigiri & diplomatic zone'],
      ['Lavington & Loresho', '4-Bed Townhouse + DSQ', 'KES 42M – 88M', 'KES 240K – 380K', 'International schools & green courts'],
      ['General Mathenge / Westlands', 'Sky Duplex Penthouse', 'KES 45M – 95M', 'KES 280K – 450K', 'Private lift & Karura / skyline views'],
    ],
  },
  {
    id: 'guide-3',
    slug: 'kenya-title-deed-stamp-duty-diaspora-guide',
    category: 'Legal & Diaspora Advisory',
    readTime: '5 min read',
    publishedAt: 'October 2026',
    lastUpdated: '05 Nov 2026',
    methodologyNote:
      'Reviewed against Ministry of Lands Ardhisasa workflows & Finance Act 2025/2026 residential closing schedules.',
    deepLinkPath: '/villas/runda',
    deepLinkLabel: 'Browse Runda Ready & Off-Plan Homes',
    title: 'Kenya Title Verification (Ardhisasa), Stamp Duty (4% vs 2%) & Diaspora Buying Guide',
    summary:
      'Step-by-step due diligence checklist for local and diaspora buyers purchasing villas, townhouses, or sectional apartments across Kenya.',
    directAnswer:
      'Every Kenyan home purchase requires an official Ardhisasa or registry title search, spousal consent (where applicable), and county land-rates clearance. Stamp duty is 4% of market value in urban municipalities (Nairobi, Mombasa, Kiambu) and 2% in rural areas.',
    keyTakeaways: [
      'Never pay a deposit to an unverified broker—verify title registration and pay strictly via advocate escrow.',
      'Diaspora buyers can execute powers of attorney attested at Kenyan embassies or via notarized apostille.',
      'Budget ~6.5% total closing costs in Nairobi (4% Stamp Duty + ~1.5%–2% legal/registration + valuation).',
    ],
    tableTitle: 'Kenya Closing Cost & Tax Schedule (2026 Reference)',
    tableHeaders: ['Item', 'Urban (Nairobi/Kiambu)', 'Rural / Non-Municipality', 'Paid By'],
    tableRows: [
      ['Stamp Duty (Transfer)', '4.0% of Valuation', '2.0% of Valuation', 'Buyer'],
      ['Advocate Legal Fees (ARO)', '1.0% – 1.5% + VAT', '1.0% – 1.5% + VAT', 'Buyer & Seller (own counsel)'],
      ['Ardhisasa Search & Registration', 'KES 1,000 – 5,000', 'KES 1,000 – 5,000', 'Buyer'],
      ['Capital Gains Tax (CGT)', '15% on Net Gain', '15% on Net Gain', 'Seller'],
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'buying',
    pages: ['properties', 'guides'],
    question: 'What documents verify a genuine title deed in Kenya?',
    answer:
      'You need a current official search from Ardhisasa (or the relevant county land registry), a certified copy of the Freehold, Leasehold, or Sectional title, and a county land-rates clearance certificate before paying any commitment deposit.',
  },
  {
    id: 'faq-2',
    category: 'buying',
    pages: ['guides', 'locations'],
    question: 'How much is Stamp Duty when buying a home in Nairobi vs. outside Nairobi?',
    answer:
      'Under Kenyan law, Stamp Duty is 4% of the government-assessed market value for homes located within municipalities and cities (including Nairobi and major Kiambu towns), and 2% for properties outside municipal boundaries.',
  },
  {
    id: 'faq-3',
    category: 'buying',
    pages: ['properties', 'services', 'reviews'],
    question: 'Do you charge viewing fees to inspect apartments, townhouses, or villas?',
    answer:
      'No. Pamaker Homes & Properties Kenya operates with a strict zero-viewing-fee policy across all residential sales, rentals, and short-stay inspections. Call or WhatsApp +254 712 942 742 to schedule a complimentary guided tour.',
  },
  {
    id: 'faq-4',
    category: 'renting',
    pages: ['properties'],
    question: 'What upfront deposits are standard when renting an apartment or villa in Nairobi?',
    answer:
      'Most Nairobi landlords require 1 to 2 months refundable security deposit plus 1 month rent in advance, along with any refundable utility deposit for KPLC or water. Furnished executive suites typically require a 2-month security deposit.',
  },
  {
    id: 'faq-5',
    category: 'renting',
    pages: ['properties', 'locations'],
    question: 'Is residential service charge included in monthly apartment rent?',
    answer:
      'In Kilimani, Kileleshwa, Riverside, and Westlands, residential service charge (covering borehole water, backup generator fuel, lift servicing, pool upkeep, and 24/7 guards) is usually included in the quoted monthly rent, though we clearly label every listing.',
  },
  {
    id: 'faq-6',
    category: 'short-stay',
    pages: ['properties', 'guides'],
    question: 'What is included when booking a furnished Airbnb or short-stay suite?',
    answer:
      'Our curated short-stay residences in Westlands, Kilimani, and Riverside include high-speed fibre Wi-Fi, scheduled housekeeping, backup power, borehole water, and 24/7 manned security—ideal for corporate visits and diaspora homecomings.',
  },
  {
    id: 'faq-7',
    category: 'buying',
    pages: ['locations', 'guides'],
    question: 'How do Karen and Runda Freehold titles compare to Kilimani and Westlands Sectional Titles?',
    answer:
      'Low-density estates like Karen, Runda, and Ridgeways predominantly carry 0.25- to 0.5-acre Freehold or long-term residential titles, whereas Westlands, General Mathenge, and Kilimani apartments use Sectional Titles under the Sectional Properties Act (2020) tied to a mother 99-year Leasehold.',
  },
  {
    id: 'faq-8',
    category: 'buying',
    pages: ['locations'],
    question: 'Which Nairobi neighborhoods offer the strongest residential rental yields?',
    answer:
      'Kilimani, Westlands, and Kileleshwa consistently deliver strong gross apartment yields (6.9%–8.8%) driven by young professionals and furnished corporate stays, while Runda, Lavington, and Karen offer steady long-term capital appreciation and diplomatic family leases.',
  },
  {
    id: 'faq-9',
    category: 'buying',
    pages: ['locations', 'services'],
    question: 'Which areas does Pamaker Homes cover around Nairobi and satellite hubs?',
    answer:
      'We actively curate verified homes across Kilimani, Kileleshwa, Lavington, Westlands, General Mathenge, Runda, Ridgeways, Loresho, Riverside, Lower Kabete, Karen, and Kiambu Road & Kitengela.',
  },
  {
    id: 'faq-10',
    category: 'diaspora',
    pages: ['services', 'reviews'],
    question: 'How can Kenyans in the UK, US, or UAE buy or inspect property safely?',
    answer:
      'Reach our Diaspora Investment Desk on +254 785 396 824 for live unedited WhatsApp or Zoom video walkthroughs, independent Ardhisasa title checks with your Kenyan advocate, and escrow-protected milestone payment schedules.',
  },
  {
    id: 'faq-11',
    category: 'diaspora',
    pages: ['services'],
    question: 'Do you help investors source Airbnb-ready or long-term rental apartments?',
    answer:
      'Yes. We advise local and diaspora investors on floorplans, building amenities (pool, gym, high-speed lift, full backup generator), comparable yields, and turnkey furnishing strategies.',
  },
  {
    id: 'faq-12',
    category: 'buying',
    pages: ['reviews', 'services'],
    question: 'How are reservation deposits protected during a home purchase?',
    answer:
      'Commitment and purchase deposits are never collected in cash by field agents. Funds are remitted strictly into the vendor advocate client escrow account or formal developer escrow upon issuance of verified offer letters and registry search results.',
  },
  {
    id: 'faq-13',
    category: 'short-stay',
    pages: ['reviews'],
    question: 'How does Pamaker verify borehole water, backup generators, and estate security before listing?',
    answer:
      'Every residence undergoes our physical inspection checklist confirming borehole water supply, full backup generator coverage (including common lifts), DSQ layout, and 24/7 manned gatehouse security before going live.',
  },
];
