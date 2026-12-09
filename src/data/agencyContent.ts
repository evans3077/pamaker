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
    unit: 'WhatsApp SLA',
    label: 'Fast WhatsApp turnaround on +254 712 942 742 & +254 785 396 824',
  },
  {
    value: 'KES 0',
    unit: 'Viewing Fee',
    label: 'Strict zero-viewing-fee policy—never pay upfront to inspect a home',
  },
];

export const AGENCY_SERVICES: AgencyServiceItem[] = [
  {
    number: '01',
    title: 'Luxury Residential Sales & Acquisitions',
    summary:
      'Strategic buyer and seller advisory for signature villas, townhouses, full-floor apartments, and sky penthouses across Runda, Peponi Road, Westlands, Ridgeways, Loresho, and Karen.',
    deliverables: [
      'Ardhisasa & Sectional Properties Act (2020) title vetting',
      'Submarket comparable pricing before offer or valuation',
      'Private gated viewings & advocate escrow coordination',
    ],
    outcomeStat: '18-day avg. time to qualified offer',
    ctaLabel: 'Request Home Valuation Pack',
    ctaKind: 'list',
  },
  {
    number: '02',
    title: 'Executive & Diplomatic Residential Lettings',
    summary:
      'Curated placement for expatriates, families, and executives across Kilimani, Kileleshwa, Lavington, Westlands, General Mathenge, and Loresho—covering apartments to standalone homes.',
    deliverables: [
      'Upfront rent, deposit & service charge clarity in KES & USD',
      'Physical borehole, full generator, lift & DSQ inspections',
      'Zero viewing fees—fast scheduling via +254 712 942 742',
    ],
    outcomeStat: '48-hr avg. verified viewing turnaround',
    ctaLabel: 'Book Guided Residence Tour',
    ctaKind: 'booking',
  },
  {
    number: '03',
    title: 'Furnished & Airbnb Short-Stay Management',
    summary:
      'End-to-end furnishing guidance, guest screening, and yield optimization for corporate short-stay apartments across Kilimani, Westlands, and Riverside.',
    deliverables: [
      'Proximity targeting near Yaya Centre, Sarit & Westgate',
      'High-speed fibre, housekeeping & 24/7 concierge standards',
      'Monthly occupancy, expense & net-yield reporting',
    ],
    outcomeStat: '72%+ avg. corporate short-stay occupancy',
    ctaLabel: 'Request Short-Stay Management Pack',
    ctaKind: 'list',
  },
  {
    number: '04',
    title: 'Strategic Property Investment & Diaspora Advisory',
    summary:
      'Dedicated remote acquisition and portfolio advisory on +254 785 396 824 for Kenyans abroad (UK, US, UAE) and resident investors building high-performing Nairobi holdings.',
    deliverables: [
      'Live unedited WhatsApp / Zoom video walkthroughs on demand',
      'Stamp Duty (4% vs 2%), mortgage & rental yield modeling',
      'Independent advocate search & secure milestone escrow',
    ],
    outcomeStat: '97.8% annual rent collection rate',
    ctaLabel: 'Book Diaspora Investment Call',
    ctaKind: 'booking',
  },
];

export const GOOGLE_REVIEW_SUMMARY = {
  rating: '4.9',
  reviewCount: 142,
  googlePlaceUrl: 'https://www.instagram.com/pamaker_ke/',
};

export const GOOGLE_REVIEWS: GoogleReviewItem[] = [
  {
    id: 'rev-1',
    authorName: 'Wanjiru Mwangi',
    authorRole: 'Tech Product Lead & Tenant',
    locationOrOrigin: 'Kilimani, Nairobi',
    rating: 5,
    transactionTag: 'Leased 2-Bed near Yaya & French School',
    dealAttribution: 'Residential Letting · Zero Viewing Fees & Fast WhatsApp',
    vertical: 'residential',
    relativeTime: '2 weeks ago',
    text: 'I messaged +254 712 942 742 on WhatsApp at 9am looking for a bright 2-bedroom near Yaya Centre and the French School. Pamaker Homes answered in under ten minutes, arranged three viewings the same afternoon, and charged zero viewing fees.',
  },
  {
    id: 'rev-2',
    authorName: 'Dr. Faith Mutua',
    authorRole: 'Consultant Physician',
    locationOrOrigin: 'London, UK (Diaspora Desk)',
    rating: 5,
    transactionTag: 'Acquired 4-Bed Villa + DSQ, Runda',
    dealAttribution: 'Diaspora Purchase · +254 785 396 824 Live Video + Ardhisasa',
    vertical: 'diaspora',
    relativeTime: '1 month ago',
    text: 'Buying in Runda from London felt daunting until Pamaker Homes’ diaspora desk (+254 785 396 824) ran a live 45-minute walkthrough of the indoor lift, dirty kitchen, and private garden, then sent the Ardhisasa search straight to our Nairobi advocate.',
  },
  {
    id: 'rev-3',
    authorName: 'Brian & Cynthia Njoroge',
    authorRole: 'Homeowners & Private Investors',
    locationOrOrigin: 'Peponi Rd, Westlands',
    rating: 5,
    transactionTag: 'Purchased 6-Bed Villa, Peponi Road',
    dealAttribution: 'Luxury Residence · Private Enclave & Title Verified',
    vertical: 'investment',
    relativeTime: '1 month ago',
    text: 'Their knowledge of the Peponi Road and General Mathenge enclaves was unmatched. They benchmarked recent villa trades per square metre, verified borehole and generator specs, and handled gate privacy seamlessly from viewing to completion.',
  },
  {
    id: 'rev-4',
    authorName: 'Amina Hassan',
    authorRole: 'Residential Landlord',
    locationOrOrigin: 'Kileleshwa, Nairobi',
    rating: 5,
    transactionTag: 'Let 5-Bed + DSQ near Valley Arcade',
    dealAttribution: 'Executive Letting · Landlord Placement & Screening',
    vertical: 'residential',
    relativeTime: '2 months ago',
    text: 'Pamaker Homes placed a long-term diplomatic family in our Kileleshwa 5-bedroom apartment near Valley Arcade within two weeks. Transparent screening, zero hidden fees, and reliable communication throughout.',
  },
  {
    id: 'rev-5',
    authorName: 'Samuel Kiprop',
    authorRole: 'Engineering Manager',
    locationOrOrigin: 'Seattle, USA (Diaspora Desk)',
    rating: 5,
    transactionTag: 'Acquired Full-Floor Suite, Loresho',
    dealAttribution: 'Diaspora Investment · Dual Sale / USD 4K Yield Strategy',
    vertical: 'diaspora',
    relativeTime: '3 months ago',
    text: 'Pamaker modeled both resale appreciation and USD 4,000/month expatriate rent on a full-floor Loresho residence before I wired a shilling. Zero pressure, honest neighborhood comps, and advocate-held escrow.',
  },
  {
    id: 'rev-6',
    authorName: 'Caroline Odhiambo',
    authorRole: 'Regional NGO Director',
    locationOrOrigin: 'Kileleshwa / Westlands',
    rating: 5,
    transactionTag: 'Leased 3-Bed + DSQ near Kasuku Centre',
    dealAttribution: 'Residential Letting · Zero Viewing Fees & Utility Audited',
    vertical: 'residential',
    relativeTime: '3 months ago',
    text: 'Finding a newly finished 3-bedroom all-en-suite apartment near Kasuku Centre with a pool, DSQ, and full generator backup took one morning with Pamaker. Every promise on water and power matched reality.',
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
      'Compiled from Q3–Q4 2026 executed sales, unfurnished leases, and furnished Airbnb stays across Kilimani, Kileleshwa, Lavington, Westlands & Loresho.',
    deepLinkPath: '/apartments/kilimani',
    deepLinkLabel: 'Browse Kilimani Apartments',
    title: '2026 Nairobi Apartment Prices, Rental Rates & Airbnb Short-Stay Yields',
    summary:
      'Compare capital entry prices, unfurnished monthly rents, service charge structures, and Airbnb short-stay returns across Kilimani, Kileleshwa, Lavington, Westlands, and Loresho.',
    directAnswer:
      'In late 2026, unfurnished 2- to 5-bedroom apartments span KES 75K–80K/mo in Kilimani (near Yaya Centre & French School), KES 150K–250K/mo in Kileleshwa (Kasuku Centre & Valley Arcade), KES 170K–190K/mo in Lavington, and up to USD 4,000/mo (or KES 75.5M purchase) for full-floor residences in Loresho.',
    keyTakeaways: [
      'Prioritize developments with full backup generators, borehole water, high-speed lifts, and swimming pools for resilient occupancy.',
      'Confirm individual Sectional Titles under the Sectional Properties Act (2020) before mortgage drawdown or cash completion.',
      'Clarify residential service charge & deposit terms upfront—Nairobi rentals typically require 1–2 months refundable deposit plus 1 month advance rent.',
    ],
    tableTitle: '2026 Nairobi Apartment & Short-Stay Benchmark Table',
    tableHeaders: ['Neighborhood', '2–4 Bed Sale Entry', 'Unfurnished Rent / Mo', 'Airbnb Nightly Rate', 'Gross Rental Yield'],
    tableRows: [
      ['Kilimani (Yaya / French School)', 'KES 15M – 28M', 'KES 75K – 175K', 'KES 9,000 – 15,000', '7.2% – 8.4%'],
      ['Kileleshwa (Kasuku / Valley Arcade)', 'KES 17M – 32M', 'KES 150K – 250K', 'KES 9,500 – 14,500', '6.9% – 7.8%'],
      ['Westlands (Sarit / Peponi)', 'KES 22M – 48M', 'KES 150K – 260K', 'KES 14,000 – 22,000', '7.4% – 8.8%'],
      ['Loresho (Full-Floor + DSQ)', 'KES 48M – 75.5M', 'KES 280K – USD 4,000', 'Bespoke Executive', '6.8% – 7.9%'],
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
      'Benchmarked across gated villas, quarter-acre estates, and forest-facing penthouses in Runda, Peponi Road (Westlands), Ridgeways, Loresho & General Mathenge.',
    deepLinkPath: '/villas/old-kitisuru',
    deepLinkLabel: 'Browse Diplomatic Villas',
    title: 'Runda, Peponi Road, Ridgeways & General Mathenge: Luxury Villas & Penthouses Guide',
    summary:
      'Understand gated enclave pricing, indoor lifts, dual kitchens, quarter-acre plots, and diplomatic lease benchmarks across Nairobi’s premier villa and penthouse belts.',
    directAnswer:
      'Newly built 4- and 5-bedroom gated villas trade from KES 68M in Ridgeways (quarter-acre) to KES 150M–165M in Runda (with indoor lift and DSQ), while 6-bedroom Peponi Road enclave villas reach KES 145M (and 4-bed rentals USD 3,500/mo). Forest-facing 5-bedroom penthouses on General Mathenge command USD 6,500/mo.',
    keyTakeaways: [
      'Always verify borehole water storage, full generator capacity (covering lifts), and gated HOA estate security rules.',
      'Dual fitted + dirty kitchens, indoor lifts, and detached DSQs drive stronger resale liquidity and diplomatic tenant retention.',
      'Compare both unfurnished and fully furnished showhouse pricing when evaluating brand-new Runda villas.',
    ],
    tableTitle: 'Nairobi Blue-Chip Villa & Penthouse Pricing Comparison',
    tableHeaders: ['Suburb', 'Typical Asset Type', 'Sale Range (KES)', 'Monthly Rent', 'Key Demand Driver'],
    tableRows: [
      ['Runda', '4-Bed Gated Villa + DSQ & Lift', 'KES 150M – 165M', 'KES 380K – 650K', 'UN Gigiri & 4-unit gated privacy'],
      ['Peponi Rd / Westlands', '4–6 Bed Enclave Villa', 'KES 145M', 'USD 3,500/mo', '2.5-acre enclave & Karura edge'],
      ['Ridgeways', '5-Bed Villa + DSQ (0.25 ac)', 'KES 68M+', 'KES 280K – 420K', 'Quarter-acre plots & flat roof terraces'],
      ['General Mathenge', '5-Bed Forest Penthouse', 'KES 65M – 95M', 'USD 6,500/mo', 'Heated infinity pools, spa & forest views'],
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
    deepLinkPath: '/villas/karen',
    deepLinkLabel: 'Browse Karen Freehold Estates',
    title: 'Kenya Title Verification (Ardhisasa), Stamp Duty (4% vs 2%) & Diaspora Buying Guide',
    summary:
      'Step-by-step due diligence checklist for local and diaspora buyers purchasing villas, townhouses, or sectional apartments across Kenya.',
    directAnswer:
      'Every Kenyan home purchase requires an official Ardhisasa or registry title search, spousal consent (where applicable), and county land-rates clearance. Stamp duty is 4% of market value in urban municipalities (Nairobi, Kiambu, Mombasa) and 2% in rural areas.',
    keyTakeaways: [
      'Never pay a viewing fee or send a deposit to an unverified agent—verify title registration and remit strictly via advocate escrow.',
      'Diaspora buyers on +254 785 396 824 can execute powers of attorney attested at Kenyan embassies or via notarized apostille.',
      'Budget ~6.0%–6.5% total closing costs in Nairobi (4% Stamp Duty + ~1.5%–2% advocate legal, search, and valuation fees).',
    ],
    tableTitle: 'Kenya Residential Closing Cost & Tax Schedule (2026 Reference)',
    tableHeaders: ['Item', 'Urban (Nairobi/Kiambu)', 'Rural / Non-Municipality', 'Paid By'],
    tableRows: [
      ['Stamp Duty (Transfer)', '4.0% of Valuation', '2.0% of Valuation', 'Buyer'],
      ['Advocate Legal Fees (ARO Scale)', '1.0% – 1.5% (ARO)', '1.0% – 1.5% (ARO)', 'Buyer & Seller (own counsel)'],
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
      'In Kilimani, Kileleshwa, Lavington, and Westlands, residential service charge (covering borehole water, backup generator fuel, lift servicing, pool upkeep, and 24/7 guards) is usually included in the quoted monthly rent, though we clearly label every listing.',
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
    question: 'How do Runda and Ridgeways Freehold titles compare to Loresho and Kilimani Sectional Titles?',
    answer:
      'Low-density villa estates like Runda, Ridgeways, and Peponi Road predominantly carry quarter-acre or half-acre Freehold or long-term residential titles, whereas Loresho, General Mathenge, and Kilimani residences use Sectional Titles under the Sectional Properties Act (2020) tied to a mother 99-year Leasehold.',
  },
  {
    id: 'faq-8',
    category: 'buying',
    pages: ['locations'],
    question: 'Which Nairobi neighborhoods offer the strongest residential rental yields?',
    answer:
      'Kilimani (near Yaya Centre & French School), Westlands (around Sarit Centre), and Kileleshwa (near Valley Arcade & Kasuku Centre) consistently deliver strong apartment yields (6.9%–8.8%), while Runda, Peponi Road, and General Mathenge attract premium USD diplomatic leases.',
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
  {
    id: 'faq-14',
    category: 'buying',
    pages: ['properties', 'locations', 'guides'],
    question: 'How much does a house cost in Karen, Nairobi in 2026?',
    answer:
      'In 2026, half-acre 4-bedroom all-en-suite residences in Karen (such as Warai South) start around KES 95M–165M, while expansive multi-acre freehold estates on Milima Road or Hardy reach KES 540M. Executive 5-bedroom rentals near Bogani Road and Karen Light Academy typically range from KES 280,000 to KES 550,000 per month.',
  },
  {
    id: 'faq-15',
    category: 'buying',
    pages: ['guides', 'locations', 'services'],
    question: 'Can non-residents or foreign buyers purchase property in Kenya, and does Stamp Duty change?',
    answer:
      'Yes. Under Article 65 of the Constitution of Kenya, non-citizens may hold land or homes on a 99-year Leasehold (or Sectional Title tied to a leasehold), while Freehold titles are reserved for Kenyan citizens or wholly Kenyan-owned entities. Transfer Stamp Duty remains 4% in Nairobi and urban municipalities (2% rural) for both Kenyan citizens and non-residents.',
  },
  {
    id: 'faq-16',
    category: 'diaspora',
    pages: ['properties', 'guides', 'services'],
    question: 'How do diaspora buyers complete a property purchase without flying to Nairobi?',
    answer:
      'Start with a live unedited WhatsApp or Zoom inspection via +254 785 396 824, appoint an independent Law Society of Kenya advocate to run an Ardhisasa title search, execute an embassy-attested or apostilled Power of Attorney, and fund purchase milestones solely into advocate escrow.',
  },
];
