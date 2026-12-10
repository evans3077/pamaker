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
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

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

  useEffect(() => {
    if (!isOpen) return;
    activeThumbRef.current?.scrollIntoView?.({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [isOpen, activeIndex]);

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
      className="fixed inset-0 z-[70] bg-[#0B0C0E]/96 backdrop-blur-sm text-white flex flex-col select-none"
    >
      {/* Compact Top Bar */}
      <div className="px-3.5 sm:px-6 py-2.5 sm:py-3 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <p className="text-[11px] font-mono tabular-nums text-[#7FD1B9]">
            {refCode} · Photo {activeIndex + 1} of {images.length}
          </p>
          <p className="text-xs sm:text-sm font-medium text-white/95 truncate">
            {title}
          </p>
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close photo gallery"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Edge-to-Edge Main Image Stage */}
      <div
        className="flex-1 min-h-0 relative flex items-center justify-center px-1.5 sm:px-10 py-2 sm:py-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const startX = touchStartXRef.current;
          touchStartXRef.current = null;
          if (startX === null || images.length <= 1) return;
          const endX = e.changedTouches[0]?.clientX;
          if (typeof endX !== 'number') return;
          const delta = endX - startX;
          if (delta > 40) showPrev();
          else if (delta < -40) showNext();
        }}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={showPrev}
            aria-label="Previous photo"
            className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/55 hover:bg-[#1B5E3A] border border-white/20 backdrop-blur-md text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        )}

        <figure className="w-full h-full max-w-6xl flex flex-col items-center justify-center gap-2 min-h-0">
          <div className="relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
            {!failedUrls[currentImage.url] ? (
              <OptimizedImage
                src={currentImage.url}
                sizes="(max-width: 1280px) 100vw, 1152px"
                alt={`${title} — ${currentImage.caption}`}
                width={1200}
                height={800}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedUrls((prev) => ({
                    ...prev,
                    [currentImage.url]: true,
                  }))
                }
                className="max-w-full max-h-full w-auto h-auto object-contain rounded-md sm:rounded-lg shadow-[0_18px_48px_rgba(0,0,0,0.75)]"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-[#B8B4AA] p-6 text-center rounded-lg bg-white/5 border border-white/10">
                <Building2
                  className="w-10 h-10 mb-2 text-[#7FD1B9]"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-white">{title}</p>
                <p className="text-xs mt-1">{currentImage.caption}</p>
              </div>
            )}
          </div>
          <figcaption className="text-xs sm:text-sm text-[#E7E3D8] text-center max-w-2xl px-3 line-clamp-2 shrink-0">
            {currentImage.caption}
          </figcaption>
        </figure>

        {images.length > 1 && (
          <button
            type="button"
            onClick={showNext}
            aria-label="Next photo"
            className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/55 hover:bg-[#1B5E3A] border border-white/20 backdrop-blur-md text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Scrollable Bottom Thumbnail Strip (non-clipping centered layout) */}
      {images.length > 1 && (
        <div className="px-3 sm:px-6 py-2.5 border-t border-white/10 bg-[#0B0C0E]/85 overflow-x-auto shrink-0">
          <div className="mx-auto w-fit flex items-center gap-1.5 sm:gap-2">
            {images.map((img, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={`${img.url}-${idx}`}
                  ref={isSelected ? activeThumbRef : null}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View photo ${idx + 1}: ${img.caption}`}
                  aria-pressed={isSelected}
                  className={`relative w-14 h-10 sm:w-16 sm:h-11 rounded-md overflow-hidden border transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? 'border-[#7FD1B9] ring-2 ring-[#7FD1B9]/50 opacity-100 scale-105'
                      : 'border-white/20 opacity-55 hover:opacity-100'
                  }`}
                >
                  <OptimizedImage
                    src={img.url}
                    sizes="80px"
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
        </div>
      )}
    </div>
  );
};
