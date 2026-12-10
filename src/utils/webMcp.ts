import { SITE_CONFIG } from '../config/siteConfig';
import {
  CorridorConfig,
  CurrencyCode,
  PropertyListing,
  PropertyCategory,
  ListingPurpose,
  VisibilityRulesConfig,
} from '../types/property';
import { DEFAULT_FILTERS, buildPropertyCanonicalUrl } from './propertySearch';
import {
  formatListingPrice,
  selectActiveCorridors,
  selectFilteredListings,
  selectPublicListings,
} from './selectors';

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

interface ModelContextLike {
  registerTool?: (tool: WebMcpToolDefinition) => void;
  unregisterTool?: (name: string) => void;
  provideContext?: (context: { tools: WebMcpToolDefinition[] }) => void;
}

export interface WebMcpContextSource {
  getListings: () => PropertyListing[];
  getCorridors: () => CorridorConfig[];
  getVisibilityRules: () => Partial<VisibilityRulesConfig> | undefined;
  getKesPerUsd: () => number;
  getSiteOrigin: () => string;
}

export function buildPamakerWebMcpTools(
  source: WebMcpContextSource
): WebMcpToolDefinition[] {
  return [
    {
      name: 'search_properties',
      description:
        'Search publicly available Pamaker Homes properties across Nairobi corridors by intent, vertical category, location node, bedrooms, max KES budget, or keyword.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          purpose: { type: 'string', enum: ['all', 'sale', 'rent', 'short-stay'] },
          category: {
            type: 'string',
            enum: [
              'all',
              'apartments',
              'penthouses',
              'villas',
              'short-stay',
              'land',
              'offices',
              'warehouses',
            ],
          },
          locationNode: { type: 'string' },
          minBedrooms: { type: 'number' },
          maxPriceKes: { type: 'number' },
          currency: { type: 'string', enum: ['KES', 'USD', 'GBP'] },
          limit: { type: 'number' },
        },
      },
      execute: async (args = {}) => {
        const currency =
          args.currency === 'USD' || args.currency === 'GBP'
            ? (args.currency as CurrencyCode)
            : 'KES';
        const purpose =
          args.purpose === 'sale' ||
          args.purpose === 'rent' ||
          args.purpose === 'short-stay'
            ? (args.purpose as ListingPurpose | 'all')
            : 'all';
        const validCategories: PropertyCategory[] = [
          'all',
          'apartments',
          'penthouses',
          'villas',
          'short-stay',
          'land',
          'offices',
          'warehouses',
        ];
        const category = validCategories.includes(args.category as PropertyCategory)
          ? (args.category as PropertyCategory)
          : 'all';
        const locationNode =
          typeof args.locationNode === 'string' && args.locationNode.trim()
            ? [args.locationNode.trim()]
            : [];
        const minBedrooms =
          typeof args.minBedrooms === 'number' && Number.isFinite(args.minBedrooms)
            ? args.minBedrooms
            : null;
        const maxPriceKes =
          typeof args.maxPriceKes === 'number' && Number.isFinite(args.maxPriceKes)
            ? args.maxPriceKes
            : null;
        const limit =
          typeof args.limit === 'number' && args.limit > 0
            ? Math.min(25, Math.floor(args.limit))
            : 10;

        const matches = selectFilteredListings(
          source.getListings(),
          {
            ...DEFAULT_FILTERS,
            query: typeof args.query === 'string' ? args.query : '',
            purpose,
            category,
            locationNodes: locationNode,
            minBedrooms,
            maxPriceKes,
          },
          'newest',
          null,
          source.getVisibilityRules()
        );

        const kesPerUsd = source.getKesPerUsd();
        const origin = source.getSiteOrigin() || SITE_CONFIG.siteOrigin;

        return {
          totalMatches: matches.length,
          currency,
          officeAddress: SITE_CONFIG.officeAddress,
          viewingFeePolicy: 'KES 0 (Zero viewing fees)',
          results: matches.slice(0, limit).map((prop) => ({
            refCode: prop.refCode,
            slug: prop.slug,
            title: prop.title,
            purpose: prop.purpose,
            category: prop.category,
            locationNode: prop.locationNode,
            landmarkSummary: prop.landmarkSummary,
            bedrooms: prop.bedrooms,
            bathrooms: prop.bathrooms,
            priceFormatted: formatListingPrice(prop, currency, { kesPerUsd }),
            url: buildPropertyCanonicalUrl(prop, origin),
          })),
        };
      },
    },
    {
      name: 'get_property_details',
      description:
        'Retrieve full details for an active publicly available Pamaker Homes property by refCode (e.g. PM-115) or slug.',
      inputSchema: {
        type: 'object',
        properties: {
          refCodeOrSlug: { type: 'string' },
          currency: { type: 'string', enum: ['KES', 'USD', 'GBP'] },
        },
        required: ['refCodeOrSlug'],
      },
      execute: async (args = {}) => {
        const lookup =
          typeof args.refCodeOrSlug === 'string'
            ? args.refCodeOrSlug.trim().toLowerCase()
            : '';
        const currency =
          args.currency === 'USD' || args.currency === 'GBP'
            ? (args.currency as CurrencyCode)
            : 'KES';
        const publicPool = selectPublicListings(
          source.getListings(),
          source.getVisibilityRules()
        );
        const matched = publicPool.find(
          (p) =>
            p.refCode.toLowerCase() === lookup ||
            p.slug.toLowerCase() === lookup ||
            p.id.toLowerCase() === lookup
        );
        if (!matched) {
          return { found: false, message: 'Active property not found.' };
        }
        const origin = source.getSiteOrigin() || SITE_CONFIG.siteOrigin;
        return {
          found: true,
          refCode: matched.refCode,
          title: matched.title,
          purpose: matched.purpose,
          category: matched.category,
          locationNode: matched.locationNode,
          landmarkSummary: matched.landmarkSummary,
          priceFormatted: formatListingPrice(matched, currency, {
            kesPerUsd: source.getKesPerUsd(),
          }),
          priceKes: matched.priceKes,
          priceUsd: matched.priceUsd,
          bedrooms: matched.bedrooms,
          bathrooms: matched.bathrooms,
          amenities: matched.amenities,
          description: matched.description,
          url: buildPropertyCanonicalUrl(matched, origin),
          officeAddress: SITE_CONFIG.officeAddress,
          contactPhone: SITE_CONFIG.localPhone,
        };
      },
    },
    {
      name: 'list_neighborhood_corridors',
      description:
        'List active Pamaker Homes neighborhood corridors across Nairobi with live active listing counts.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        const publicPool = selectPublicListings(
          source.getListings(),
          source.getVisibilityRules()
        );
        const corridors = selectActiveCorridors(source.getCorridors());
        const origin = source.getSiteOrigin() || SITE_CONFIG.siteOrigin;

        return {
          officeAddress: SITE_CONFIG.officeAddress,
          corridors: corridors.map((corridor) => ({
            path: corridor.path,
            url: `${origin}${corridor.path}`,
            locationNode: corridor.locationNode,
            category: corridor.category,
            heading: corridor.heading,
            activeListingsCount: publicPool.filter(
              (p) => p.locationNode === corridor.locationNode
            ).length,
          })),
        };
      },
    },
    {
      name: 'convert_property_currency',
      description:
        'Convert Kenyan real estate prices deterministically between KES, USD, and GBP.',
      inputSchema: {
        type: 'object',
        properties: {
          amount: { type: 'number' },
          from: { type: 'string', enum: ['KES', 'USD', 'GBP'] },
          to: { type: 'string', enum: ['KES', 'USD', 'GBP'] },
        },
        required: ['amount', 'from', 'to'],
      },
      execute: async (args = {}) => {
        const amount =
          typeof args.amount === 'number' && Number.isFinite(args.amount)
            ? Math.max(0, args.amount)
            : 0;
        const from =
          args.from === 'USD' || args.from === 'GBP' ? args.from : 'KES';
        const to = args.to === 'USD' || args.to === 'GBP' ? args.to : 'KES';
        const kesPerUsd = source.getKesPerUsd() || SITE_CONFIG.kesPerUsd;
        const kesPerGbp = Math.round(kesPerUsd * 1.27);

        const amountKes =
          from === 'KES'
            ? amount
            : from === 'USD'
            ? amount * kesPerUsd
            : amount * kesPerGbp;
        const converted =
          to === 'KES'
            ? Math.round(amountKes)
            : to === 'USD'
            ? Math.round((amountKes / kesPerUsd) * 100) / 100
            : Math.round((amountKes / kesPerGbp) * 100) / 100;

        return {
          amount,
          from,
          to,
          convertedAmount: converted,
          kesPerUsd,
          kesPerGbp,
        };
      },
    },
  ];
}

export function registerPamakerWebMcpTools(
  source: WebMcpContextSource
): () => void {
  if (typeof navigator === 'undefined') return () => {};
  const modelContext = (
    navigator as unknown as { modelContext?: ModelContextLike }
  ).modelContext;
  if (!modelContext) return () => {};

  const tools = buildPamakerWebMcpTools(source);

  if (typeof modelContext.registerTool === 'function') {
    for (const tool of tools) {
      try {
        modelContext.registerTool(tool);
      } catch {
        // Ignore duplicate tool registration errors in strict runtimes
      }
    }
    return () => {
      if (typeof modelContext.unregisterTool === 'function') {
        for (const tool of tools) {
          try {
            modelContext.unregisterTool(tool.name);
          } catch {
            // Safe cleanup
          }
        }
      }
    };
  }

  if (typeof modelContext.provideContext === 'function') {
    try {
      modelContext.provideContext({ tools });
    } catch {
      // Safe fallback
    }
  }

  return () => {};
}
