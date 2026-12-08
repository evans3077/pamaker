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
    label: 'Residential homes, apartments & investment opportunities across Kenya',
  },
  {
    value: '19.5K+',
    unit: 'Community',
    label: 'Active followers & property investors across @pamaker_ke channels',
  },
  {
    value: '14 min',
    unit: 'Avg. Response',
    label: 'WhatsApp & diaspora inquiry turnaround during business hours',
  },
  {
    value: 'KES 0',
    unit: 'Viewing Fee',
    label: 'Zero viewing fees—never pay upfront to inspect a property',
  },
];

export const AGENCY_SERVICES: AgencyServiceItem[] = [
  {
    number: '01',
    title: 'Residential Sales & Lettings',
    summary:
      'Advisory for family villas, diplomatic townhouses, and urban apartments across Karen, Runda, Kilimani, and the Kenyan Coast.',
    deliverables: [
      'Ready-title & off-plan developer vetting',
      'Comparable market pricing before offer',
      'Lease agreement & deposit inventory protection',
    ],
    outcomeStat: '18-day avg. time to qualified offer',
    ctaLabel: 'Request Landlord Mandate Pack',
    ctaKind: 'list',
  },
  {
    number: '02',
    title: 'Commercial Offices & Logistics Godowns',
    summary:
      'Tenant representation and landlord leasing for Grade-A Westlands/Upper Hill offices and Mombasa Road / Tatu City warehouses.',
    deliverables: [
      'Full Rent + Service Charge + 16% VAT modelling',
      '3-Phase kVA load & 40ft turning yard audits',
      '6-year commercial lease & escalation negotiation',
    ],
    outcomeStat: '420,000+ sq. ft. placed in 2025–2026',
    ctaLabel: 'Request Corporate Tenant Brief',
    ctaKind: 'booking',
  },
  {
    number: '03',
    title: 'Local & Diaspora Property Management',
    summary:
      'Turnkey landlord representation for Kenyans abroad (UK, US, UAE) and institutional owners requiring transparent monthly reporting.',
    deliverables: [
      'Live WhatsApp / Zoom video inspections',
      'CRB & employer tenant vetting before handover',
      'M-Pesa / bank rent reconciliation & maintenance log',
    ],
    outcomeStat: '97.8% annual rent collection rate',
    ctaLabel: 'Book Diaspora Audit',
    ctaKind: 'booking',
  },
  {
    number: '04',
    title: 'Valuations & Title Due Diligence',
    summary:
      'Structured pre-purchase legal and physical verification eliminating boundary, land-rate, or charge surprises.',
    deliverables: [
      'Official Ardhisasa registry search coordination',
      'County land rates & rent clearance verification',
      'Bank-panel valuation introductions (KCB, Stanbic, NCBA)',
    ],
    outcomeStat: 'Zero disputed title completions',
    ctaLabel: 'Request Title Valuation Pack',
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
    authorName: 'Peter Kariuki',
    authorRole: 'Operations Director, Rift Valley Freight Ltd.',
    locationOrOrigin: 'Mombasa Road Corridor',
    rating: 5,
    transactionTag: 'Leased 10,000 Sq. Ft. Godown',
    dealAttribution: 'Industrial Lease · 3-Phase Power & Yard Audited',
    vertical: 'commercial',
    relativeTime: '2 weeks ago',
    text: 'We needed a 3-phase godown within 10 minutes of JKIA with clear 40ft container access. Pamaker Homes sent exact pin directions, a transparent KES/psf + service charge + VAT breakdown, and got us keys in 11 days.',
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
    authorName: 'Mark van der Berg',
    authorRole: 'Regional Head, East Africa AgriTech',
    locationOrOrigin: 'Westlands, Nairobi',
    rating: 5,
    transactionTag: 'Leased 4,200 Sq. Ft. Grade-A Office',
    dealAttribution: 'Corporate Office Lease · SC & Fibre Audited',
    vertical: 'commercial',
    relativeTime: '1 month ago',
    text: 'Unlike informal brokers who quoted random monthly totals, the Pamaker Homes team broke down base rent, service charge, parking bays, and fibre redundancy on day one. Zero viewing fees and crisp paperwork.',
  },
  {
    id: 'rev-4',
    authorName: 'Amina Hassan',
    authorRole: 'Private Investor',
    locationOrOrigin: 'Karen, Nairobi',
    rating: 5,
    transactionTag: 'Purchased 0.5-Acre Villa, Karen',
    dealAttribution: 'Freehold Residential · Utility & Privacy Protocol',
    vertical: 'residential',
    relativeTime: '2 months ago',
    text: 'I appreciated their privacy protocol—we met our Pamaker advisor at Galleria Mall first before viewing the Karen home, and every utility claim (borehole yield, solar inverter capacity) was verified before offer.',
  },
  {
    id: 'rev-5',
    authorName: 'Samuel Kiprop',
    authorRole: 'Software Engineering Lead',
    locationOrOrigin: 'Seattle, USA (Diaspora Desk)',
    rating: 5,
    transactionTag: 'Managed 3-Bed Apartment, Kilimani',
    dealAttribution: 'Diaspora Management · Monthly Remittance Log',
    vertical: 'diaspora',
    relativeTime: '3 months ago',
    text: 'Pamaker Homes manages my Kilimani apartment while I work in the US. Tenants were vetted properly, rent statements land on the 5th every month, and small plumbing repairs are quoted with receipts.',
  },
  {
    id: 'rev-6',
    authorName: 'Caroline Odhiambo',
    authorRole: 'Founder, Coastal Retreats KE',
    locationOrOrigin: 'Diani Beach, Kwale',
    rating: 5,
    transactionTag: 'Acquired Coral Villa, Diani',
    dealAttribution: 'Coastal Freehold · Beacon & Occupancy Verified',
    vertical: 'residential',
    relativeTime: '3 months ago',
    text: 'From Ukunda Airstrip timing to checking freehold coastal boundary beacons, the wayfinding and historical occupancy data made our investment committee decision effortless.',
  },
];

export const MARKET_GUIDES: MarketGuide[] = [
  {
    id: 'guide-1',
    slug: 'kenya-warehouse-godown-rates-2026',
    category: 'Industrial & Logistics',
    readTime: '4 min read',
    publishedAt: 'November 2026',
    lastUpdated: '18 Nov 2026',
    methodologyNote:
      'Compiled from Q3–Q4 2026 executed Mombasa Rd, Tatu City & Industrial Area leases (excl. 16% VAT).',
    deepLinkPath: '/warehouses/mombasa-road',
    deepLinkLabel: 'Browse Mombasa Rd Godowns',
    title: '2026 Warehouse & Godown Leasing Rates: Mombasa Rd vs. Tatu City vs. Industrial Area',
    summary:
      'Compare base KES/sq. ft. rates, service charge bands, 16% VAT rules, and JKIA / ICD travel times across Nairobi’s top industrial corridors.',
    directAnswer:
      'In late 2026, Grade-A logistics godowns in Nairobi lease between KES 38 and KES 52 per sq. ft. per month (exclusive of KES 4–7/psf service charge and 16% VAT). Tatu City commands a slight premium for SEZ incentives and 10m+ eaves, while Mombasa Road leads for JKIA proximity.',
    keyTakeaways: [
      'Always budget Base Rent + Service Charge + 16% VAT + 3 months deposit on 5–6 year commercial leases.',
      'Verify minimum 200+ kVA 3-phase power and cabro-paved 30m+ truck turning aprons before signing.',
      'Factor Nairobi Expressway & Bypass tolls into fleet dispatch cost vs. Industrial Area last-mile access.',
    ],
    tableTitle: '2026 Nairobi & Kiambu Industrial Rate Benchmarks',
    tableHeaders: ['Corridor', 'Base Rate (KES/psf)', 'Service Charge', 'Eave Height', 'Best Suited For'],
    tableRows: [
      ['Mombasa Road / Cabanas', 'KES 42 – 50', 'KES 5 – 6 / psf', '8.5m – 10m', 'Airfreight, 3PL & FMCG hubs'],
      ['Tatu City SEZ', 'KES 45 – 55', 'KES 6 – 8 / psf', '10m – 12m', 'Exporters, cold-chain & assembly'],
      ['Industrial Area (Likoni)', 'KES 35 – 42', 'KES 3 – 5 / psf', '6.5m – 8m', 'City distribution & workshops'],
      ['Ruiru / Eastern Bypass', 'KES 36 – 44', 'KES 4 – 5 / psf', '8m – 9.5m', 'Regional wholesale & storage'],
    ],
  },
  {
    id: 'guide-2',
    slug: 'nairobi-office-service-charge-vat-guide',
    category: 'Commercial Offices',
    readTime: '3 min read',
    publishedAt: 'November 2026',
    lastUpdated: '12 Nov 2026',
    methodologyNote:
      'Benchmarked across 18 Grade-A commercial towers in Westlands, Upper Hill & Kilimani.',
    deepLinkPath: '/offices/westlands',
    deepLinkLabel: 'Browse Westlands Offices',
    title: 'Understanding Commercial Office Service Charge, Parking Ratios & 16% VAT in Nairobi',
    summary:
      'How Westlands and Upper Hill corporate landlords calculate net effective occupancy cost—and how to audit annual service charge reconciliations.',
    directAnswer:
      'Grade-A offices in Westlands and Upper Hill quote base rent of KES 95–130 per sq. ft. monthly plus KES 20–25/psf service charge covering backup power, lifts, security, and common borehole water. Commercial leases attract 16% VAT on both base rent and service charge, plus separate bay fees.',
    keyTakeaways: [
      'Parking bays in Westlands and Upper Hill average KES 8,000–12,000 per bay/month plus VAT.',
      'Confirm whether the fit-out allowance or rent-free fit-out period (1–3 months) applies to shell & core floors.',
      'Request audited annual service charge schedules before renewing multi-year corporate leases.',
    ],
    tableTitle: 'Nairobi Grade-A Office Occupancy Cost Comparison (Per Sq. Ft. / Month)',
    tableHeaders: ['District', 'Base Rent', 'Service Charge', 'Parking Ratio', '16% VAT'],
    tableRows: [
      ['Westlands (Ring Rd / Waiyaki)', 'KES 110 – 130', 'KES 22 – 25', '1 : 500 sq. ft.', 'Applies to rent & SC'],
      ['Upper Hill Financial Core', 'KES 95 – 115', 'KES 20 – 22', '1 : 600 sq. ft.', 'Applies to rent & SC'],
      ['Kilimani Boutique Offices', 'KES 85 – 105', 'KES 16 – 20', '1 : 500 sq. ft.', 'Applies to rent & SC'],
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
      'Reviewed against Ministry of Lands Ardhisasa workflows & Finance Act 2025/2026 closing schedules.',
    deepLinkPath: '/villas/karen',
    deepLinkLabel: 'Browse Karen Ready-Title Villas',
    title: 'Kenya Title Verification (Ardhisasa), Stamp Duty (4% vs 2%) & Diaspora Buying Guide',
    summary:
      'Step-by-step due diligence checklist for local and diaspora buyers purchasing houses, apartments, or serviced land across Kenya.',
    directAnswer:
      'Every Kenyan property purchase requires an official Ardhisasa or registry title search, spousal consent (where applicable), county land-rates clearance, and Land Control Board consent for agricultural land. Stamp duty is 4% of market value in urban municipalities (Nairobi, Mombasa, Kiambu) and 2% in rural areas.',
    keyTakeaways: [
      'Never pay a deposit to an unverified broker—verify title registration and pay strictly via advocate escrow.',
      'Diaspora buyers can execute powers of attorney attested at Kenyan embassies or via notarized apostille.',
      'Budget ~6.5% total closing costs in Nairobi (4% Stamp Duty + ~1.5%–2% legal/registration + valuation).',
    ],
    tableTitle: 'Kenya Closing Cost & Tax Schedule (2026 Reference)',
    tableHeaders: ['Item', 'Urban (Nairobi/Mombasa)', 'Rural / Non-Municipality', 'Paid By'],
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
      'You need a current official search from Ardhisasa (or the relevant county land registry), a certified copy of the Freehold or Leasehold title, county land-rates clearance certificate, LCB consent for agricultural land, and physical beacon verification by a licensed surveyor before paying any commitment deposit.',
  },
  {
    id: 'faq-2',
    category: 'buying',
    pages: ['guides', 'locations'],
    question: 'How much is Stamp Duty when buying property in Nairobi vs. outside Nairobi?',
    answer:
      'Under Kenyan law, Stamp Duty is 4% of the government-assessed market value for properties located within municipalities and cities (including Nairobi, Mombasa, Kisumu, and major Kiambu towns), and 2% for rural or agricultural land outside municipal boundaries.',
  },
  {
    id: 'faq-3',
    category: 'buying',
    pages: ['properties', 'services', 'reviews'],
    question: 'Do you charge viewing fees to inspect houses or land?',
    answer:
      'No. Pamaker Homes & Properties Kenya operates with a strict zero-viewing-fee policy across residential, commercial, and land inspections. Advisory commissions are settled transparently per formal mandate.',
  },
  {
    id: 'faq-4',
    category: 'renting',
    pages: ['properties'],
    question: 'What upfront deposits are standard when renting a house or apartment in Kenya?',
    answer:
      'Most Nairobi landlords require 1 to 2 months refundable security deposit plus 1 month rent in advance, along with any refundable utility deposit for KPLC or water. Furnished diplomatic apartments typically require a 2-month security deposit.',
  },
  {
    id: 'faq-5',
    category: 'renting',
    pages: ['properties', 'locations'],
    question: 'Is residential service charge included in monthly apartment rent?',
    answer:
      'In Kilimani, Kileleshwa, and Westlands, residential service charge (covering borehole water, backup generator fuel, lift servicing, and 24/7 guards) is usually included in the quoted monthly rent, though we clearly label every listing where service charge is billed separately.',
  },
  {
    id: 'faq-6',
    category: 'commercial',
    pages: ['properties', 'guides'],
    question: 'How are commercial office and warehouse rents structured in Kenya?',
    answer:
      'Commercial offices and industrial godowns are quoted per square foot per month (e.g., KES 45/psf for warehouses or KES 115/psf for Grade-A offices), plus a separate service charge per sq. ft., plus 16% VAT on the combined total and a standard 3-month deposit.',
  },
  {
    id: 'faq-7',
    category: 'commercial',
    pages: ['locations', 'guides'],
    question: 'How does Mombasa Road compare to Tatu City and Industrial Area for warehouses?',
    answer:
      'Mombasa Road offers unmatched 8–12 minute proximity to JKIA Cargo Terminal and ICD Embakasi, Tatu City delivers modern SEZ tax incentives and 10m–12m eave heights for manufacturing, while Industrial Area provides lower base KES/psf rates for Nairobi last-mile distribution.',
  },
  {
    id: 'faq-8',
    category: 'buying',
    pages: ['locations'],
    question: 'What is the difference between Karen/Runda Freehold titles and Kilimani/Westlands Sectional Leaseholds?',
    answer:
      'Low-density estates like Karen and Runda predominantly carry 0.5-acre Freehold or long-term residential titles with strict single-dwelling zoning, whereas Westlands and Kilimani apartments use Sectional Titles under the Sectional Properties Act (2020) tied to a mother 99-year Leasehold.',
  },
  {
    id: 'faq-9',
    category: 'buying',
    pages: ['locations', 'services'],
    question: 'Can Pamaker Homes coordinate inspections in Nyali, Diani, or Kiambu from Nairobi?',
    answer:
      'Yes. We maintain dedicated property advisors across Nairobi, Kiambu (Tatu City, Ruiru, Runda), and the Kenyan Coast (Nyali & Diani Beach) so buyers get same-week physical site tours, beacon checks, and airport/airstrip transfer coordination.',
  },
  {
    id: 'faq-10',
    category: 'diaspora',
    pages: ['services', 'reviews'],
    question: 'How can Kenyans in the UK, US, or UAE buy or inspect property safely?',
    answer:
      'Our Diaspora Desk arranges live unedited WhatsApp or Zoom video walkthroughs showing street access, gates, and finishes, coordinates independent Ardhisasa title searches with your Kenyan advocate, and supports embassy-attested Powers of Attorney or escrow-protected off-plan milestones.',
  },
  {
    id: 'faq-11',
    category: 'diaspora',
    pages: ['services'],
    question: 'Do you manage rental apartments and villas for diaspora landlords?',
    answer:
      'Yes. We handle tenant background screening, formal tenancy agreements, monthly M-Pesa/bank rent remittance, preventive maintenance approvals with photo/receipt proof, and annual rental yield reviews.',
  },
  {
    id: 'faq-12',
    category: 'buying',
    pages: ['reviews', 'services'],
    question: 'How are reservation deposits protected during purchase or commercial lease execution?',
    answer:
      'Commitment and purchase deposits are never collected in cash by field agents. Funds are remitted strictly into the vendor advocate client escrow account or formal landlord company account upon issuance of verified offer letters and registry search results.',
  },
  {
    id: 'faq-13',
    category: 'commercial',
    pages: ['reviews'],
    question: 'How do you verify utility claims such as kVA transformers and borehole yields before listing?',
    answer:
      'Before publishing any property, our field inspection checklist documents KPLC 3-phase transformer ratings, backup generator KVA changeover specs, borehole pump logs, and physical GPS coordinates to prevent misquoted operational capacities.',
  },
];
