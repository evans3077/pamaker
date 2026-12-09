import React from 'react';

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
  return toWebpPath(src);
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
  const webpSrc = webpSrcSet ?? toWebpSrcSet(src);
  const canAutoSrcSet =
    Boolean(sizes) &&
    !srcSet &&
    Boolean(src) &&
    !src.startsWith('data:') &&
    !src.startsWith('blob:');
  const descriptorWidth =
    typeof imgProps.width === 'number' && imgProps.width > 0
      ? imgProps.width
      : 960;
  const resolvedSrcSet =
    srcSet ??
    (canAutoSrcSet ? `${formatSrcSetUrl(src)} ${descriptorWidth}w` : undefined);

  if (!webpSrc) {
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
      <source srcSet={webpSrc} sizes={sizes} type="image/webp" />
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
