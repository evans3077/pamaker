import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { PropertyGalleryImage } from '../types/property';
import { OptimizedImage } from './OptimizedImage';

interface PropertyGalleryLightboxProps {
  images: PropertyGalleryImage[];
  title: string;
  refCode: string;
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
}

export const PropertyGalleryLightbox: React.FC<PropertyGalleryLightboxProps> = ({
  images,
  title,
  refCode,
  initialIndex,
  isOpen,
  onClose,
}) => {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const clamped =
      images.length > 0
        ? Math.max(0, Math.min(images.length - 1, initialIndex))
        : 0;
    setActiveIndex(clamped);
    setFailedUrls({});

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, initialIndex, images.length]);

  useEffect(() => {
    if (!isOpen || images.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % images.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, images.length, onClose]);

  if (!isOpen || images.length === 0) return null;

  const currentImage = images[activeIndex] ?? images[0];
  const showPrev = () =>
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  const showNext = () =>
    setActiveIndex((prev) => (prev + 1) % images.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photo gallery`}
      className="fixed inset-0 z-[70] bg-[#141517]/95 text-white flex flex-col"
    >
      {/* Top Bar */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <p className="text-[11px] font-mono tabular-nums text-[#7FD1B9]">
            {refCode} · Photo {activeIndex + 1} of {images.length}
          </p>
          <p className="text-sm font-medium text-white truncate">{title}</p>
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close photo gallery"
          className="w-11 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-white"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Stage */}
      <div
        className="flex-1 min-h-0 relative flex items-center justify-center p-4 sm:p-8"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={showPrev}
            aria-label="Previous photo"
            className="absolute left-3 sm:left-6 z-10 w-11 h-11 rounded-full bg-[#141517]/80 hover:bg-[#1B5E3A] border border-white/20 text-white flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        )}

        <figure className="max-w-5xl w-full h-full flex flex-col items-center justify-center gap-3">
          <div className="relative w-full max-h-[68vh] aspect-[16/10] rounded-lg overflow-hidden bg-[#1D1F22] border border-white/10 flex items-center justify-center">
            {!failedUrls[currentImage.url] ? (
              <OptimizedImage
                src={currentImage.url}
                alt={`${title} — ${currentImage.caption}`}
                width={960}
                height={717}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedUrls((prev) => ({
                    ...prev,
                    [currentImage.url]: true,
                  }))
                }
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-[#B8B4AA] p-6 text-center">
                <Building2 className="w-10 h-10 mb-2 text-[#7FD1B9]" aria-hidden="true" />
                <p className="text-sm font-medium text-white">{title}</p>
                <p className="text-xs mt-1">{currentImage.caption}</p>
              </div>
            )}
          </div>
          <figcaption className="text-xs sm:text-sm text-[#E7E3D8] text-center max-w-2xl">
            {currentImage.caption}
          </figcaption>
        </figure>

        {images.length > 1 && (
          <button
            type="button"
            onClick={showNext}
            aria-label="Next photo"
            className="absolute right-3 sm:right-6 z-10 w-11 h-11 rounded-full bg-[#141517]/80 hover:bg-[#1B5E3A] border border-white/20 text-white flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Bottom Thumbnail Strip */}
      {images.length > 1 && (
        <div className="px-4 py-3 border-t border-white/10 flex items-center justify-center gap-2.5 overflow-x-auto shrink-0">
          {images.map((img, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View photo ${idx + 1}: ${img.caption}`}
                aria-pressed={isSelected}
                className={`relative w-16 h-12 rounded-md overflow-hidden border transition-all shrink-0 ${
                  isSelected
                    ? 'border-[#7FD1B9] ring-2 ring-[#7FD1B9]/50 opacity-100'
                    : 'border-white/20 opacity-60 hover:opacity-100'
                }`}
              >
                <OptimizedImage
                  src={img.url}
                  alt=""
                  width={128}
                  height={96}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
