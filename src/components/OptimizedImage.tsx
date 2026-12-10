import React from 'react';
import {
  getResponsiveImageVariants,
  getSortedResponsiveVariants,
} from '../data/listingAssets';

export function formatSrcSetUrl(url: string): string {
  return url.replace(/ /g, '%20');
}

export function toWebpPath(src: string): string | null {
  if (src.startsWith('/src/assets/images/') && src.endsWith('.jpg')) {
    return `${src.slice(0, -4)}.webp`;
  }
  return null;
}

export function toWebpSrcSet(src: string): string | null {
  if (src === '/src/assets/images/hero_savanna_estates_1795885425300.jpg') {
    return '/src/assets/images/hero_savanna_estates_1795885425300-mobile.webp 640w, /src/assets/images/hero_savanna_estates_1795885425300.webp 1280w';
  }

  const sortedVariants = getSortedResponsiveVariants(src);
  if (sortedVariants.length > 0) {
    const entries = sortedVariants.map(
      (v) => `${formatSrcSetUrl(v.url)} ${v.width}w`
    );
    const maxVariantWidth = sortedVariants[sortedVariants.length - 1]?.width ?? 0;
    const webpPath = toWebpPath(src);
    if (webpPath && maxVariantWidth < 1280) {
      entries.push(`${formatSrcSetUrl(webpPath)} 1280w`);
    } else if (!/\.jpe?g(\?|$)/i.test(src) && maxVariantWidth < 1080) {
      entries.push(`${formatSrcSetUrl(src)} 1080w`);
    }
    return entries.join(', ');
  }

  return toWebpPath(src);
}

export function resolveResponsiveSrcSet(
  src: string,
  explicitSrcSet?: string,
  sizes?: string,
  widthProp?: number | string
): string | undefined {
  if (explicitSrcSet) return explicitSrcSet;
  if (!src || src.startsWith('data:') || src.startsWith('blob:')) {
    return undefined;
  }

  const sortedVariants = getSortedResponsiveVariants(src);
  if (sortedVariants.length > 0) {
    const entries = sortedVariants.map(
      (v) => `${formatSrcSetUrl(v.url)} ${v.width}w`
    );
    const maxVariantWidth = sortedVariants[sortedVariants.length - 1]?.width ?? 0;
    const isJpgSource = /\.jpe?g(\?|$)/i.test(src);
    const fullWidthDescriptor = isJpgSource ? 1280 : 1080;
    if (maxVariantWidth < fullWidthDescriptor) {
      entries.push(`${formatSrcSetUrl(src)} ${fullWidthDescriptor}w`);
    }
    return entries.join(', ');
  }

  if (sizes) {
    const descriptorWidth =
      typeof widthProp === 'number' && widthProp > 0 ? widthProp : 960;
    return `${formatSrcSetUrl(src)} ${descriptorWidth}w`;
  }

  return undefined;
}

interface OptimizedImageProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  webpSrcSet?: string;
  pictureClassName?: string;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  webpSrcSet,
  sizes,
  srcSet,
  pictureClassName,
  ...imgProps
}) => {
  const variants = src ? getResponsiveImageVariants(src) : undefined;
  const resolvedSrcSet = resolveResponsiveSrcSet(
    src,
    srcSet,
    sizes,
    imgProps.width
  );
  const isJpgSource = /\.jpe?g(\?|$)/i.test(src);
  const webpSourceSet =
    webpSrcSet ?? (isJpgSource || !variants ? toWebpSrcSet(src) : null);

  if (!webpSourceSet) {
    return (
      <img
        src={src}
        alt={alt}
        sizes={sizes}
        srcSet={resolvedSrcSet}
        {...imgProps}
      />
    );
  }

  return (
    <picture className={pictureClassName ?? 'contents'}>
      <source srcSet={webpSourceSet} sizes={sizes} type="image/webp" />
      <img
        src={src}
        alt={alt}
        sizes={sizes}
        srcSet={resolvedSrcSet}
        {...imgProps}
      />
    </picture>
  );
};
