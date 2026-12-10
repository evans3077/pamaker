import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  AGENCY_PROFILE,
  FAQ_ITEMS,
  GOOGLE_REVIEW_SUMMARY,
} from '../data/agencyContent';
import { CorridorConfigItem, CurrencyCode, Property } from '../types/property';
import { buildPropertyCanonicalUrl, formatPropertyPrice } from '../utils/propertySearch';
import { matchCorridorFromConfig } from '../utils/siteControlStorage';
import { getRouteMeta } from '../utils/urlState';
import {
  escapeJsonForHtmlScript,
  isSafeMediaUrl,
  sanitizeSiteOrigin,
} from '../utils/urlSecurity';

interface SeoHeadProps {
  property?: Property | null;
  currency?: CurrencyCode;
  titleOverride?: string;
  descriptionOverride?: string;
  imageOverride?: string;
  noIndex?: boolean;
  siteOrigin?: string;
  phone?: string;
  corridors?: CorridorConfigItem[];
}

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(
    `meta[${attrName}="${attrValue}"]`
  ) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.querySelector(
    'link[rel="canonical"]'
  ) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function removeMetaTag(attrName: 'name' | 'property', attrValue: string): void {
  if (typeof document === 'undefined') return;
  const el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  el?.remove();
}

function resolveAbsoluteUrl(urlOrPath: string, origin: string): string {
  const cleanOrigin = sanitizeSiteOrigin(origin, SITE_CONFIG.siteOrigin);
  if (!urlOrPath || !isSafeMediaUrl(urlOrPath)) {
    return `${cleanOrigin}/og-image.jpg`;
  }
  const trimmed = urlOrPath.trim();
  if (/^https:\/\//i.test(trimmed) || trimmed.toLowerCase().startsWith('data:')) {
    return trimmed;
  }
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${cleanOrigin}${cleanPath}`;
}

export function buildPropertyJsonLd(
  property: Property,
  origin: string,
  currency: CurrencyCode = 'KES',
  phone: string = AGENCY_PROFILE.localPhone
): string {
  const canonicalUrl = buildPropertyCanonicalUrl(property, origin);
  const nativeCurrency: CurrencyCode = property.primaryCurrency ?? currency;
  const nativePrice =
    nativeCurrency === 'USD' ? property.priceUsd : property.priceKes;

  const entityType =
    property.category === 'villas'
      ? 'SingleFamilyResidence'
      : property.category === 'apartments' ||
        property.category === 'penthouses' ||
        property.category === 'short-stay'
      ? 'Apartment'
      : 'Place';

  const propertyEntity: Record<string, unknown> = {
    '@type': entityType,
    name: property.title,
    description: property.description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: property.landmarkSummary,
      addressLocality: property.locationNode,
      addressRegion: property.county,
      addressCountry: 'KE',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: property.lat,
      longitude: property.lng,
    },
    amenityFeature: property.amenities.map((a) => ({
      '@type': 'LocationFeatureSpecification',
      name: a,
      value: true,
    })),
  };

  if (property.bedrooms) {
    propertyEntity.numberOfBedrooms = property.bedrooms;
  }
  if (property.bathrooms) {
    propertyEntity.numberOfBathroomsTotal = property.bathrooms;
  }
  if (property.floorAreaSqft) {
    propertyEntity.floorSize = {
      '@type': 'QuantitativeValue',
      value: property.floorAreaSqft,
      unitCode: 'FTK',
    };
  }

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateListing',
        '@id': `${canonicalUrl}#listing`,
        name: property.title,
        description: property.description,
        url: canonicalUrl,
        datePosted: property.publishedAt,
        image: property.images
          .slice(0, 4)
          .map((img) => resolveAbsoluteUrl(img.url, origin)),
        offers: {
          '@type': 'Offer',
          price: String(nativePrice),
          priceCurrency: nativeCurrency,
          availability: 'https://schema.org/InStock',
          url: canonicalUrl,
        },
        mainEntity: propertyEntity,
        additionalProperty: [
          {
            '@type': 'PropertyValue',
            name: 'Reference Code',
            value: property.refCode,
          },
          {
            '@type': 'PropertyValue',
            name: 'Displayed Price',
            value: formatPropertyPrice(property, nativeCurrency),
          },
          {
            '@type': 'PropertyValue',
            name: 'Viewing Policy',
            value: 'Zero Viewing Fees',
          },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Pamaker Homes Kenya',
            item: origin,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: property.locationNode,
            item: `${origin}/?nodes=${encodeURIComponent(property.locationNode)}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: property.title,
            item: canonicalUrl,
          },
        ],
      },
      {
        '@type': 'RealEstateAgent',
        name: AGENCY_PROFILE.legalName,
        alternateName: AGENCY_PROFILE.socialHandle,
        url: origin,
        telephone: phone,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Nairobi',
          addressCountry: 'KE',
        },
        sameAs: [
          AGENCY_PROFILE.socialLinks.instagram,
          AGENCY_PROFILE.socialLinks.threads,
          AGENCY_PROFILE.socialLinks.facebook,
          AGENCY_PROFILE.socialLinks.tiktok,
        ],
      },
    ],
  };

  return escapeJsonForHtmlScript(JSON.stringify(graph));
}

export function buildDirectoryJsonLd(
  origin: string,
  phone: string = AGENCY_PROFILE.localPhone
): string {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateAgent',
        name: AGENCY_PROFILE.legalName,
        alternateName: AGENCY_PROFILE.socialHandle,
        url: origin,
        telephone: phone,
        priceRange: 'KES 50,000 - KES 540,000,000',
        address: {
          '@type': 'PostalAddress',
          streetAddress: AGENCY_PROFILE.officeAddress,
          addressLocality: 'Nairobi',
          addressRegion: 'Nairobi County',
          postalCode: '00100',
          addressCountry: 'KE',
        },
        areaServed: [
          'Karen',
          'Old Kitisuru',
          'Nyari South',
          'Westlands',
          'Kileleshwa',
          'Kilimani',
          'Lavington',
          'Runda',
          'Kiambu',
          'Kajiado',
        ],
        sameAs: [
          AGENCY_PROFILE.socialLinks.instagram,
          AGENCY_PROFILE.socialLinks.threads,
          AGENCY_PROFILE.socialLinks.facebook,
          AGENCY_PROFILE.socialLinks.tiktok,
        ],
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: GOOGLE_REVIEW_SUMMARY.rating,
          reviewCount: String(GOOGLE_REVIEW_SUMMARY.reviewCount),
          bestRating: '5',
          worstRating: '1',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQ_ITEMS.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
      {
        '@type': 'WebSite',
        name: AGENCY_PROFILE.legalName,
        url: origin,
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${origin}/?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return escapeJsonForHtmlScript(JSON.stringify(graph));
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  property = null,
  currency = 'KES',
  titleOverride,
  descriptionOverride,
  imageOverride,
  noIndex = false,
  siteOrigin,
  phone = AGENCY_PROFILE.localPhone,
  corridors,
}) => {
  const location = useLocation();

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const canonicalOrigin = sanitizeSiteOrigin(
      siteOrigin,
      SITE_CONFIG.siteOrigin
    );

    const matchedCorridor = corridors
      ? matchCorridorFromConfig(location.pathname, corridors)
      : null;
    const routeMeta = matchedCorridor
      ? {
          title: matchedCorridor.seoTitle,
          description: matchedCorridor.seoDescription,
        }
      : getRouteMeta(location.pathname);

    const title = property
      ? `${property.title} · ${property.locationNode} — ${SITE_CONFIG.brandName}`
      : titleOverride ?? routeMeta.title;

    const rawDesc = property
      ? `${property.title} in ${property.locationNode} (${formatPropertyPrice(
          property,
          property.primaryCurrency ?? currency
        )}). ${property.description}`
      : descriptionOverride ?? routeMeta.description;

    const description =
      rawDesc.length > 160 ? `${rawDesc.slice(0, 157).trimEnd()}...` : rawDesc;

    const canonicalUrl = property
      ? buildPropertyCanonicalUrl(property, canonicalOrigin)
      : `${canonicalOrigin}${location.pathname === '/' ? '/' : location.pathname}`;

    const isDefaultOgBanner = !property && !imageOverride;
    const imageUrl = property
      ? resolveAbsoluteUrl(property.imageUrl, canonicalOrigin)
      : resolveAbsoluteUrl(imageOverride ?? '/og-image.jpg', canonicalOrigin);
    const imageAlt = property
      ? `${property.title} in ${property.locationNode}`
      : 'Pamaker Homes & Properties Kenya — Luxury Homes, Apartments and Villas in Nairobi';

    document.title = title;
    upsertCanonicalLink(canonicalUrl);

    upsertMetaTag('name', 'description', description);
    upsertMetaTag(
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow'
    );

    upsertMetaTag('property', 'og:type', property ? 'article' : 'website');
    upsertMetaTag('property', 'og:site_name', SITE_CONFIG.legalName);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', imageUrl);
    upsertMetaTag('property', 'og:image:alt', imageAlt);
    if (isDefaultOgBanner) {
      upsertMetaTag('property', 'og:image:width', '1200');
      upsertMetaTag('property', 'og:image:height', '630');
    } else {
      removeMetaTag('property', 'og:image:width');
      removeMetaTag('property', 'og:image:height');
    }

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', imageUrl);
    upsertMetaTag('name', 'twitter:image:alt', imageAlt);

    const scriptId = 'pamaker-jsonld-graph';
    let scriptEl = document.getElementById(
      scriptId
    ) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    scriptEl.textContent = property
      ? buildPropertyJsonLd(property, canonicalOrigin, currency, phone)
      : buildDirectoryJsonLd(canonicalOrigin, phone);
  }, [
    corridors,
    currency,
    descriptionOverride,
    imageOverride,
    location.pathname,
    noIndex,
    phone,
    property,
    siteOrigin,
    titleOverride,
  ]);

  return null;
};
