import React from 'react';

export function toWebpPath(src: string): string | null {
  if (src.startsWith('/src/assets/images/') && src.endsWith('.jpg')) {
    return `${src.slice(0, -4)}.webp`;
  }
  return null;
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
  pictureClassName,
  ...imgProps
}) => {
  const webpSrc = webpSrcSet ?? toWebpPath(src);

  if (!webpSrc) {
    return <img src={src} alt={alt} sizes={sizes} {...imgProps} />;
  }

  return (
    <picture className={pictureClassName ?? 'contents'}>
      <source srcSet={webpSrc} sizes={sizes} type="image/webp" />
      <img src={src} alt={alt} sizes={sizes} {...imgProps} />
    </picture>
  );
};
