import { SITE_CONFIG } from '../config/siteConfig';

const KES_PER_USD = SITE_CONFIG.kesPerUsd;
import {
  CurrencyCode,
  ListingPurpose,
  ListingStatus,
  PricingBasis,
  Property,
  PropertyCategory,
} from '../types/property';
import {
  DEFAULT_SAFE_IMAGE_URL,
  isSafeMediaUrl,
} from './urlSecurity';

export interface ParsedListingDraft {
  refCode: string;
  title: string;
  slug: string;
  description: string;
  purpose: Exclude<ListingPurpose, 'all'>;
  category: Exclude<PropertyCategory, 'all'>;
  listingStatus: ListingStatus;
  statusTransitionReason?: string;
  bookedUntil?: string;
  priceKes: number;
  priceUsd: number;
  primaryCurrency: CurrencyCode;
  pricingBasis: PricingBasis;
  locationNode: string;
  county: string;
  landmarkSummary: string;
  bedrooms?: number;
  bathrooms?: number;
  floorAreaSqft?: number;
  landAcres?: number;
  allEnsuite: boolean;
  dsq: boolean;
  furnished: boolean;
  offPlan: boolean;
  paymentPlan?: string;
  borehole: boolean;
  backupGenerator: boolean;
  swimmingPool: boolean;
  gym: boolean;
  lift: boolean;
  gatedCommunity: boolean;
  tenure?: string;
  statusLabel: string;
  serviceChargeNote?: string;
  amenities: string[];
  unitLabel?: string;
}

const KNOWN_LOCATIONS: {
  pattern: RegExp;
  node: string;
  county: string;
  defaultLandmark: string;
}[] = [
  {
    pattern: /old\s+kitisuru/i,
    node: 'Old Kitisuru',
    county: 'Nairobi',
    defaultLandmark: 'Old Kitisuru Diplomatic Enclave, Nairobi',
  },
  {
    pattern: /nyari\s+south|nyari\b/i,
    node: 'Nyari South',
    county: 'Nairobi',
    defaultLandmark: 'Nyari South, Nairobi',
  },
  {
    pattern: /general\s+mathenge/i,
    node: 'General Mathenge',
    county: 'Nairobi',
    defaultLandmark: 'General Mathenge, Nairobi',
  },
  {
    pattern: /lower\s+kabete/i,
    node: 'Lower Kabete',
    county: 'Nairobi',
    defaultLandmark: 'Lower Kabete, Nairobi',
  },
  {
    pattern: /kitisuru/i,
    node: 'Old Kitisuru',
    county: 'Nairobi',
    defaultLandmark: 'Old Kitisuru, Nairobi',
  },
  {
    pattern: /karen|hardy|milima\s+road|warai\s+south|bogani\s+road|light\s+academy/i,
    node: 'Karen',
    county: 'Nairobi',
    defaultLandmark: 'Karen, Nairobi',
  },
  {
    pattern: /westlands|rhapta\s+road|peponi\s+road|grevillea|gtc\s+residences|abc\s+place/i,
    node: 'Westlands',
    county: 'Nairobi',
    defaultLandmark: 'Westlands, Nairobi',
  },
  {
    pattern: /kilimani|yaya\s+cent(?:re|er)|french\s+school|lenana\s+rd/i,
    node: 'Kilimani',
    county: 'Nairobi',
    defaultLandmark: 'Kilimani, Nairobi',
  },
  {
    pattern: /kileleshwa|kasuku\s+cent(?:re|er)/i,
    node: 'Kileleshwa',
    county: 'Nairobi',
    defaultLandmark: 'Kileleshwa, Nairobi',
  },
  {
    pattern: /lavington|valley\s+arcade/i,
    node: 'Lavington',
    county: 'Nairobi',
    defaultLandmark: 'Lavington, Nairobi',
  },
  {
    pattern: /runda/i,
    node: 'Runda',
    county: 'Nairobi',
    defaultLandmark: 'Runda, Nairobi',
  },
  {
    pattern: /ridgeways/i,
    node: 'Ridgeways',
    county: 'Nairobi',
    defaultLandmark: 'Ridgeways, Nairobi',
  },
  {
    pattern: /loresho/i,
    node: 'Loresho',
    county: 'Nairobi',
    defaultLandmark: 'Loresho, Nairobi',
  },
  {
    pattern: /riverside/i,
    node: 'Riverside',
    county: 'Nairobi',
    defaultLandmark: 'Riverside, Nairobi',
  },
  {
    pattern: /kiambu|kitengela|garden\s+estate|redhill|tigoni/i,
    node: 'Kiambu Road & Kitengela',
    county: 'Kiambu / Kajiado',
    defaultLandmark: 'Kiambu Road / Kitengela Growth Corridor',
  },
];

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

/**
 * Removes Instagram hashtags, trailing post timestamps, promo handles, and bare phone lines.
 */
export function stripCaptionNoise(rawCaption: string): string {
  return rawCaption
    .replace(/#\S+/g, '')
    .replace(/pamaker_ke\s*\d*[hdwm]?/gi, '')
    .replace(/\b\d+\s+comments\s+from\s+facebook\b/gi, '')
    .replace(/\bEdited\s*·?\s*\d*[hdwm]\b/gi, '')
    .replace(/(?:📞|Call\s+us\s+on|For\s+(?:more\s+details|viewings?|enquiries).*?)?0712\s*942\s*742/gi, '')
    .replace(/0785\s*396\s*824/gi, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
    .replace(/[•✔️*]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractPriceFromText(
  rawText: string,
  purposeHint?: Exclude<ListingPurpose, 'all'>,
  kesPerUsd = KES_PER_USD
): {
  priceKes: number;
  priceUsd: number;
  primaryCurrency: CurrencyCode;
} | null {
  // Check USD first ($ 5,500 / USD 4,500 / USD 2,800 / $6,500)
  const usdMatch = rawText.match(/(?:USD|\$)\s*([\d,]+(?:\.\d+)?)\s*(M|Million|K)?/i);
  if (usdMatch) {
    let val = Number(usdMatch[1].replace(/,/g, ''));
    const unit = (usdMatch[2] ?? '').toLowerCase();
    if (unit === 'm' || unit === 'million') val *= 1_000_000;
    else if (unit === 'k') val *= 1_000;
    if (Number.isFinite(val) && val > 0) {
      const priceUsd = Math.round(val);
      return {
        priceUsd,
        priceKes: Math.round(priceUsd * kesPerUsd),
        primaryCurrency: 'USD',
      };
    }
  }

  // Check KES (KSh 19.02M, KES 40 Million, kshs 50,000, KSh 29 M, kshs 12Million)
  const kesMatch = rawText.match(
    /(?:KShs?|KES|Ksh)\s*([\d,]+(?:\.\d+)?)\s*(M|Million|K)?/i
  );
  if (kesMatch) {
    let val = Number(kesMatch[1].replace(/,/g, ''));
    const unit = (kesMatch[2] ?? '').toLowerCase();
    if (unit === 'm' || unit === 'million') val *= 1_000_000;
    else if (unit === 'k') val *= 1_000;
    else if (purposeHint === 'sale' && val < 1000) val *= 1_000_000;
    if (Number.isFinite(val) && val > 0) {
      const priceKes = Math.round(val);
      return {
        priceKes,
        priceUsd: Math.round(priceKes / kesPerUsd),
        primaryCurrency: 'KES',
      };
    }
  }

  return null;
}

export function detectLocationFromCaption(rawCaption: string): {
  locationNode: string;
  county: string;
  landmarkSummary: string;
} {
  for (const loc of KNOWN_LOCATIONS) {
    if (loc.pattern.test(rawCaption)) {
      const locLineMatch = rawCaption.match(
        /(?:📍\s*Location:|Location:|in|at)\s*([^\n📞#]+)/i
      );
      const customLandmark = locLineMatch
        ? stripCaptionNoise(locLineMatch[1]).slice(0, 70)
        : '';
      return {
        locationNode: loc.node,
        county: loc.county,
        landmarkSummary:
          customLandmark && customLandmark.length >= 4
            ? customLandmark
            : loc.defaultLandmark,
      };
    }
  }

  return {
    locationNode: 'Westlands',
    county: 'Nairobi',
    landmarkSummary: 'Nairobi Prime Residential Corridor',
  };
}

export function detectCategoryFromText(
  text: string
): Exclude<PropertyCategory, 'all'> {
  const lower = text.toLowerCase();
  if (/\bwarehouse|godown|industrial\s+park|cold\s+room/i.test(lower)) {
    return 'warehouses';
  }
  if (/\boffice\s+space|commercial\s+office|grade\s+a\s+office|showroom/i.test(lower)) {
    return 'offices';
  }
  if (/\bplot\s+for\s+sale|land\s+for\s+sale|acre\s+land|commercial\s+land|residential\s+plot/i.test(lower)) {
    return 'land';
  }
  if (/\bpenthouse\b/i.test(lower)) {
    return 'penthouses';
  }
  if (/\bairbnb|short[- ]?stay|nightly\b/i.test(lower)) {
    return 'short-stay';
  }
  if (/\bvilla|townhouse|family\s+house|residential\s+house|4\.5-acre\s+estate/i.test(lower)) {
    return 'villas';
  }
  return 'apartments';
}

function detectAmenitiesFromCaption(text: string): {
  allEnsuite: boolean;
  dsq: boolean;
  furnished: boolean;
  offPlan: boolean;
  borehole: boolean;
  backupGenerator: boolean;
  swimmingPool: boolean;
  gym: boolean;
  lift: boolean;
  gatedCommunity: boolean;
  amenities: string[];
  paymentPlan?: string;
} {
  const lower = text.toLowerCase();
  const allEnsuite = /all\s+(?:bedrooms?\s+)?en[- ]?suite|all\s+ensuite/i.test(lower);
  const dsq = /\bdsq|staff\s+quarter|2\s+dsqs?\b/i.test(lower);
  const furnished = /\bfurnished\b/i.test(lower) && !/unfurnished/i.test(lower);
  const offPlan = /completion\s+date|off[- ]?plan|spread\s+over\s+construction/i.test(lower);
  const borehole = /\bborehole\b/i.test(lower);
  const backupGenerator = /backup\s+(?:power|gen|generator)|full\s+backup/i.test(lower);
  const swimmingPool = /swimming\s+pool|infinity\s+pool|heated\s+pool/i.test(lower);
  const gym = /\bgym\b/i.test(lower);
  const lift = /\blifts?|elevators?\b/i.test(lower);
  const gatedCommunity = /gated\s+community|shared\s+compound|compound\s+of\s+only/i.test(lower);

  const planMatch = text.match(/Payment\s*Plan:\s*([^\n#📞]+)/i);
  const completionMatch = text.match(/Completion\s*Date:\s*([^\n#📞]+)/i);
  const paymentPlan = planMatch
    ? stripCaptionNoise(planMatch[1])
    : completionMatch
    ? `Off-plan · Completion ${stripCaptionNoise(completionMatch[1])}`
    : undefined;

  const amenities: string[] = [];
  if (allEnsuite) amenities.push('All Bedrooms En-Suite');
  else if (/master\s+(?:bedroom\s+)?en\s*suite/i.test(lower)) {
    amenities.push('Master En-Suite');
  }
  if (dsq) amenities.push('DSQ Included');
  if (/closed\s+(?:fitted\s+)?kitchen/i.test(lower)) amenities.push('Closed Fitted Kitchen');
  else if (/open\s+(?:plan\s+)?(?:fitted\s+)?kitchen/i.test(lower)) {
    amenities.push('Open Fitted Kitchen');
  } else if (/fitted\s+kitchen/i.test(lower)) {
    amenities.push('Fitted Kitchen');
  }
  if (/laundry/i.test(lower)) amenities.push('Dedicated Laundry Area');
  if (swimmingPool) amenities.push('Swimming Pool');
  if (gym) amenities.push('Equipped Gym');
  if (lift) amenities.push('High-Speed Lift');
  if (backupGenerator) amenities.push('Full Backup Generator');
  if (borehole) amenities.push('Borehole Water');
  if (gatedCommunity) amenities.push('Gated Community');
  if (/solar/i.test(lower)) amenities.push('Solar Power');
  if (/rooftop\s+terrace/i.test(lower)) amenities.push('Rooftop Terraces');
  if (/smart\s+(?:home|lock)/i.test(lower)) amenities.push('Smart Home Tech');
  if (/cinema/i.test(lower)) amenities.push('Private Mini Cinema');
  if (/cctv/i.test(lower)) amenities.push('24/7 CCTV Security');

  return {
    allEnsuite,
    dsq,
    furnished,
    offPlan,
    borehole,
    backupGenerator,
    swimmingPool,
    gym,
    lift,
    gatedCommunity,
    amenities: amenities.slice(0, 6),
    paymentPlan,
  };
}

/**
 * Detects multi-unit options (e.g. 1/2/3 bedroom tiers) or dual Rent + Sale offers inside a single
 * Instagram `listing.txt` caption and splits them into distinct `ParsedListingDraft` records.
 */
export function parseAndSplitCaption(
  rawCaption: string,
  baseRefPrefix = 'PM-NEW',
  kesPerUsd = KES_PER_USD
): ParsedListingDraft[] {
  const cleanCaption = rawCaption.trim();
  if (!cleanCaption) return [];

  const location = detectLocationFromCaption(cleanCaption);
  const flags = detectAmenitiesFromCaption(cleanCaption);

  const sqmMatch = cleanCaption.match(/([\d.]+)\s*sqm/i);
  const acresMatch = cleanCaption.match(/([\d.]+)\s*-?\s*acres?/i);
  const defaultAcres = acresMatch ? Number(acresMatch[1]) : undefined;
  const tenure = /freehold/i.test(cleanCaption)
    ? 'Freehold'
    : flags.offPlan
    ? 'Sectional Leasehold (Off-Plan)'
    : 'Verified Title';

  // Pattern A: Dual Rent + Sale on the same unit (e.g. listing 6: "Rent per month kshs 90,000 / Sale kshs 12Million")
  const rentLineMatch = cleanCaption.match(
    /(?:Rent\s*(?:per\s*month)?|Asking\s*Rent|Monthly\s*Rent)\s*:?\s*((?:KShs?|KES|Ksh|USD|\$)\s*[\d,.]+(?:\s*(?:M|Million|K))?)/i
  );
  const saleLineMatch = cleanCaption.match(
    /(?:Sale|Selling\s*Price|For\s*Sale)\s*:?\s*((?:KShs?|KES|Ksh|USD|\$)\s*[\d,.]+(?:\s*(?:M|Million|K))?)/i
  );

  // Pattern B: Multi-unit bedroom option lines (e.g. "1 Bedroom ... KES 9.6Million", "3 Bedroom + DSQ (221-248 sqm) - From KSh 29 M", "2bedroom rent kshs 60,000")
  const optionLineRegex =
    /(?:^|\n|[•*])\s*(?:[•*]\s*)?(\d+)\s*[- ]?bed(?:e?oom|room)?s?\s*([^.\n]{0,95}?)\b((?:KShs?|KES|Ksh|USD|\$)\s*[\d,.]+(?:\s*(?:M|Million|K))?)/gi;
  const optionMatches: {
    bedrooms: number;
    middleText: string;
    priceRaw: string;
    purpose: Exclude<ListingPurpose, 'all'>;
    sqm?: number;
    hasDsq: boolean;
    isPenthouse: boolean;
  }[] = [];

  let match: RegExpExecArray | null;
  while ((match = optionLineRegex.exec(cleanCaption)) !== null) {
    const bedrooms = Number(match[1]);
    const middleText = match[2];
    const priceRaw = match[3];
    const sqmRange = middleText.match(/(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*sqm/i);
    const sqm = sqmRange
      ? sqmRange[2]
        ? Math.round((Number(sqmRange[1]) + Number(sqmRange[2])) / 2)
        : Number(sqmRange[1])
      : undefined;
    const isRent =
      /rent|to\s+let|per\s+month/i.test(middleText) ||
      (/renting|to\s+let/i.test(cleanCaption) && !/for\s+sale/i.test(cleanCaption));
    optionMatches.push({
      bedrooms,
      middleText,
      priceRaw,
      purpose: isRent ? 'rent' : 'sale',
      sqm,
      hasDsq: flags.dsq || /\bdsq\b/i.test(middleText),
      isPenthouse: /penthouse/i.test(middleText),
    });
  }

  // Deduplicate optionMatches by (bedrooms + purpose)
  const uniqueUnitOptions = optionMatches.filter((opt, idx, arr) => {
    const key = `${opt.bedrooms}-${opt.purpose}-${opt.isPenthouse}`;
    return arr.findIndex((o) => `${o.bedrooms}-${o.purpose}-${o.isPenthouse}` === key) === idx;
  });

  if (uniqueUnitOptions.length >= 2) {
    return uniqueUnitOptions.map((opt, idx) => {
      const suffix = String.fromCharCode(65 + idx);
      const refCode = `${baseRefPrefix}${suffix}`;
      const price = extractPriceFromText(opt.priceRaw, opt.purpose, kesPerUsd) ?? {
        priceKes: 0,
        priceUsd: 0,
        primaryCurrency: 'KES' as CurrencyCode,
      };
      const category: Exclude<PropertyCategory, 'all'> = opt.isPenthouse
        ? 'penthouses'
        : detectCategoryFromText(cleanCaption);
      const dsqText = opt.hasDsq ? ' + DSQ' : '';
      const purposeText = opt.purpose === 'rent' ? 'to Let' : 'for Sale';
      const typeWord = opt.isPenthouse
        ? 'Penthouse'
        : category === 'villas'
        ? 'Villa'
        : 'Apartment';
      const title = `${opt.bedrooms}-Bedroom ${typeWord}${dsqText} ${purposeText} in ${location.locationNode}`;
      const floorAreaSqft = opt.sqm ? Math.round(opt.sqm * 10.7639) : undefined;
      const summaryBody = stripCaptionNoise(cleanCaption).slice(0, 320);

      return {
        refCode,
        title,
        slug: slugifyText(`${title}-${refCode}`),
        description: `${title} (${location.landmarkSummary}). ${summaryBody}`,
        purpose: opt.purpose,
        category,
        listingStatus: 'active',
        priceKes: price.priceKes,
        priceUsd: price.priceUsd,
        primaryCurrency: price.primaryCurrency,
        pricingBasis: opt.purpose === 'rent' ? 'per_month' : 'total',
        locationNode: location.locationNode,
        county: location.county,
        landmarkSummary: location.landmarkSummary,
        bedrooms: opt.bedrooms,
        bathrooms: opt.bedrooms,
        floorAreaSqft,
        landAcres: defaultAcres,
        ...flags,
        dsq: opt.hasDsq,
        tenure,
        statusLabel: flags.offPlan ? 'Off-Plan' : 'Verified Listing',
        unitLabel: `${opt.bedrooms} Bed${dsqText}`,
      };
    });
  }

  if (rentLineMatch && saleLineMatch) {
    const baseBedsMatch = cleanCaption.match(/(\d+)\s*[- ]?bed(?:room)?/i);
    const beds = baseBedsMatch ? Number(baseBedsMatch[1]) : 2;
    const category = detectCategoryFromText(cleanCaption);
    const rentPrice = extractPriceFromText(rentLineMatch[1], 'rent', kesPerUsd);
    const salePrice = extractPriceFromText(saleLineMatch[1], 'sale', kesPerUsd);
    const summaryBody = stripCaptionNoise(cleanCaption).slice(0, 320);

    const offers: ParsedListingDraft[] = [];
    if (rentPrice) {
      const refCode = `${baseRefPrefix}A`;
      const title = `${beds}-Bedroom ${category === 'villas' ? 'Villa' : 'Apartment'} to Let in ${location.locationNode}`;
      offers.push({
        refCode,
        title,
        slug: slugifyText(`${title}-${refCode}`),
        description: `${title} (${location.landmarkSummary}). Also available for sale. ${summaryBody}`,
        purpose: 'rent',
        category,
        listingStatus: 'active',
        priceKes: rentPrice.priceKes,
        priceUsd: rentPrice.priceUsd,
        primaryCurrency: rentPrice.primaryCurrency,
        pricingBasis: 'per_month',
        locationNode: location.locationNode,
        county: location.county,
        landmarkSummary: location.landmarkSummary,
        bedrooms: beds,
        bathrooms: beds,
        ...flags,
        tenure,
        statusLabel: 'To Let · Also For Sale',
        unitLabel: 'Rent Option',
      });
    }
    if (salePrice) {
      const refCode = `${baseRefPrefix}B`;
      const title = `${beds}-Bedroom ${category === 'villas' ? 'Villa' : 'Apartment'} for Sale in ${location.locationNode}`;
      offers.push({
        refCode,
        title,
        slug: slugifyText(`${title}-${refCode}`),
        description: `${title} (${location.landmarkSummary}). Also available to let. ${summaryBody}`,
        purpose: 'sale',
        category,
        listingStatus: 'active',
        priceKes: salePrice.priceKes,
        priceUsd: salePrice.priceUsd,
        primaryCurrency: salePrice.primaryCurrency,
        pricingBasis: 'total',
        locationNode: location.locationNode,
        county: location.county,
        landmarkSummary: location.landmarkSummary,
        bedrooms: beds,
        bathrooms: beds,
        ...flags,
        tenure,
        statusLabel: 'For Sale · Also To Let',
        unitLabel: 'Purchase Option',
      });
    }
    if (offers.length > 0) return offers;
  }

  // Single-listing fallback parse
  const isRent =
    /\bto\s+let|for\s+rent|per\s+month|renting\b/i.test(cleanCaption) &&
    !/\bfor\s+sale|selling\s+price\b/i.test(cleanCaption);
  const isShortStay = /\bairbnb|short[- ]?stay|per\s+night\b/i.test(cleanCaption);
  const purpose: Exclude<ListingPurpose, 'all'> = isShortStay
    ? 'short-stay'
    : isRent
    ? 'rent'
    : 'sale';
  const category = detectCategoryFromText(cleanCaption);
  const bedsMatch = cleanCaption.match(/(\d+)\s*[- ]?bed(?:room)?/i);
  const bathsMatch = cleanCaption.match(/(\d+)\s*[- ]?bath(?:room)?/i);
  const bedrooms = bedsMatch ? Number(bedsMatch[1]) : undefined;
  const bathrooms = bathsMatch ? Number(bathsMatch[1]) : bedrooms;
  const price = extractPriceFromText(cleanCaption, purpose, kesPerUsd) ?? {
    priceKes: purpose === 'rent' ? 150000 : 25000000,
    priceUsd:
      purpose === 'rent'
        ? Math.round(150000 / kesPerUsd)
        : Math.round(25000000 / kesPerUsd),
    primaryCurrency: 'KES' as CurrencyCode,
  };
  const firstHeadline = cleanCaption
    .split('\n')
    .map((line) => stripCaptionNoise(line))
    .find((line) => line.length >= 12);

  const fallbackTitle =
    category === 'land'
      ? `${defaultAcres ? `${defaultAcres}-Acre ` : ''}Land for Sale in ${location.locationNode}`
      : `${bedrooms ? `${bedrooms}-Bedroom ` : ''}${
          category === 'villas'
            ? 'Villa'
            : category === 'penthouses'
            ? 'Penthouse'
            : category === 'offices'
            ? 'Commercial Office'
            : category === 'warehouses'
            ? 'Warehouse / Godown'
            : 'Apartment'
        } ${purpose === 'rent' ? 'to Let' : 'for Sale'} in ${location.locationNode}`;

  const title =
    firstHeadline && firstHeadline.length <= 82 ? firstHeadline : fallbackTitle;

  return [
    {
      refCode: baseRefPrefix,
      title,
      slug: slugifyText(`${title}-${baseRefPrefix}`),
      description: stripCaptionNoise(cleanCaption).slice(0, 380) || title,
      purpose,
      category,
      listingStatus: 'active',
      priceKes: price.priceKes,
      priceUsd: price.priceUsd,
      primaryCurrency: price.primaryCurrency,
      pricingBasis: isShortStay
        ? 'per_night'
        : purpose === 'rent'
        ? 'per_month'
        : 'total',
      locationNode: location.locationNode,
      county: location.county,
      landmarkSummary: location.landmarkSummary,
      bedrooms,
      bathrooms,
      floorAreaSqft: sqmMatch ? Math.round(Number(sqmMatch[1]) * 10.7639) : undefined,
      landAcres: defaultAcres,
      ...flags,
      tenure,
      statusLabel: flags.offPlan
        ? 'Off-Plan'
        : flags.furnished
        ? 'Furnished'
        : 'Verified Listing',
    },
  ];
}

export function buildPropertyFromDraft(
  draft: ParsedListingDraft,
  imageUrls: string[]
): Property {
  const validUrls = imageUrls.map((u) => u.trim()).filter((u) => isSafeMediaUrl(u));
  const safeImages =
    validUrls.length > 0
      ? validUrls.map((url, idx) => ({
          url,
          caption: `${draft.title} — photo ${idx + 1}`,
        }))
      : [
          {
            url: DEFAULT_SAFE_IMAGE_URL,
            caption: draft.title,
          },
        ];

  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    refCode: draft.refCode,
    slug: draft.slug,
    title: draft.title,
    description: draft.description,
    purpose: draft.purpose,
    category: draft.category,
    listingStatus: draft.listingStatus,
    statusTransition: {
      updatedAt: new Date().toISOString(),
      ...(draft.statusTransitionReason?.trim()
        ? { reason: draft.statusTransitionReason.trim() }
        : {}),
      ...(draft.listingStatus === 'booked' && draft.bookedUntil?.trim()
        ? { bookedUntil: draft.bookedUntil.trim() }
        : {}),
    },
    statusLabel: draft.statusLabel,
    verifiedTitle: true,
    priceKes: draft.priceKes,
    priceUsd: draft.priceUsd,
    primaryCurrency: draft.primaryCurrency,
    pricingBasis: draft.pricingBasis,
    serviceChargeNote: draft.serviceChargeNote,
    depositMonths: draft.purpose === 'rent' ? 2 : undefined,
    locationNode: draft.locationNode,
    county: draft.county,
    landmarkSummary: draft.landmarkSummary,
    lastMileDirections: `Pamaker Homes coordinates accompanied private viewings in ${draft.locationNode}. Confirm via +254 712 942 742 to unlock gate access.`,
    lat: -1.275,
    lng: 36.79,
    locationPrecision: 'approximate_radius',
    roadAccess: 'Tarmac access · 24/7 security',
    imageUrl: safeImages[0].url,
    images: safeImages,
    photoCount: safeImages.length,
    bedrooms: draft.bedrooms,
    bathrooms: draft.bathrooms,
    allEnsuite: draft.allEnsuite,
    dsq: draft.dsq,
    furnished: draft.furnished,
    offPlan: draft.offPlan,
    paymentPlan: draft.paymentPlan,
    floorAreaSqft: draft.floorAreaSqft,
    landAcres: draft.landAcres,
    tenure: draft.tenure,
    parkingBays: 2,
    borehole: draft.borehole,
    backupGenerator: draft.backupGenerator,
    swimmingPool: draft.swimmingPool,
    gym: draft.gym,
    lift: draft.lift,
    gatedCommunity: draft.gatedCommunity,
    amenities: draft.amenities,
    agentName:
      draft.purpose === 'sale'
        ? 'Pamaker Investment & Sales Desk'
        : 'Pamaker Viewing & Letting Desk',
    agentTitle: `${draft.locationNode} Advisory`,
    agentCredential: 'Pamaker Verified Advisory',
    agentWhatsapp:
      draft.purpose === 'sale' && draft.priceKes >= 40_000_000
        ? '254785396824'
        : '254712942742',
    nearbyLandmarks: [
      { name: draft.locationNode, driveMinutes: 3, distanceKm: 1.0 },
    ],
    publishedAt: new Date().toISOString().slice(0, 10),
  };
}
