import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  Compass,
  Home,
  KeyRound,
  Layers,
  Lock,
  MessageCircle,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CurrencyCode,
  MapBounds,
  Property,
  PropertyCategory,
} from '../types/property';
import { LANDMARK_ANCHORS } from '../data/properties';
import { KENYAN_TRUST_SIGNALS } from '../data/trustSignals';
import { OptimizedImage } from './OptimizedImage';
import {
  buildGoogleMapsDirectionsUrl,
  buildWhatsAppInquiryUrl,
  formatPropertyPrice,
} from '../utils/propertySearch';
import {
  computeSeparatedPinPositions,
  MAP_BOUNDS_FRAME,
  projectCoordinate,
} from '../utils/mapProjection';

interface InteractiveMapPaneProps {
  properties: Property[];
  currency: CurrencyCode;
  highlightedPropertyId: string | null;
  onHoverProperty: (id: string | null) => void;
  onSelectProperty: (property: Property) => void;
  searchAsMapMoves: boolean;
  onToggleSearchAsMapMoves: (enabled: boolean) => void;
  onBoundsChange: (bounds: MapBounds | null) => void;
  onReturnToList?: () => void;
}

const clampPan = (value: number) => Math.max(-35, Math.min(35, value));

function renderCategoryPinIcon(
  category: Exclude<PropertyCategory, 'all'>,
  isActive: boolean
) {
  const colorClass = isActive
    ? 'text-white'
    : category === 'penthouses' || category === 'short-stay'
    ? 'text-[#C89B3C]'
    : 'text-[#1B5E3A]';
  const cls = `w-3 h-3 shrink-0 ${colorClass}`;
  switch (category) {
    case 'penthouses':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'short-stay':
      return <KeyRound className={cls} aria-hidden="true" />;
    case 'apartments':
      return <Building2 className={cls} aria-hidden="true" />;
    case 'villas':
    default:
      return <Home className={cls} aria-hidden="true" />;
  }
}

export const InteractiveMapPane: React.FC<InteractiveMapPaneProps> = ({
  properties,
  currency,
  highlightedPropertyId,
  onHoverProperty,
  onSelectProperty,
  searchAsMapMoves,
  onToggleSearchAsMapMoves,
  onBoundsChange,
  onReturnToList,
}) => {
  const location = useLocation();
  const returnSearch = `${location.pathname}${location.search}`;
  const [basemap, setBasemap] = useState<'map' | 'satellite'>('map');
  const [showLandmarks, setShowLandmarks] = useState(false);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isDragging, setIsDragging] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const pinButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originPanX: number;
    originPanY: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    originPanX: 0,
    originPanY: 0,
  });

  const { nairobiProperties, coastalProperties } = useMemo(() => {
    const nairobi: Property[] = [];
    const coastal: Property[] = [];
    properties.forEach((p) => {
      if (p.lat < -2.0) {
        coastal.push(p);
      } else {
        nairobi.push(p);
      }
    });
    return { nairobiProperties: nairobi, coastalProperties: coastal };
  }, [properties]);

  const separatedPins = useMemo(
    () => computeSeparatedPinPositions(nairobiProperties, zoom, panOffset),
    [nairobiProperties, zoom, panOffset]
  );

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === selectedPinId) ?? null,
    [properties, selectedPinId]
  );

  const closePinPopover = useCallback(() => {
    const prevId = selectedPinId;
    setSelectedPinId(null);
    if (prevId) {
      requestAnimationFrame(() => {
        pinButtonRefs.current[prevId]?.focus();
      });
    }
  }, [selectedPinId]);

  useEffect(() => {
    if (!selectedPinId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePinPopover();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPinId, closePinPopover]);

  const emitVisibleBounds = useCallback(
    (nextZoom: number, nextPan: { x: number; y: number }) => {
      if (!searchAsMapMoves) return;
      const invLng = (screenX: number) =>
        MAP_BOUNDS_FRAME.lngMin +
        (((screenX - 50 - nextPan.x) / nextZoom + 50) / 100) *
          (MAP_BOUNDS_FRAME.lngMax - MAP_BOUNDS_FRAME.lngMin);
      const invLat = (screenY: number) =>
        MAP_BOUNDS_FRAME.latMin +
        (1 - ((screenY - 50 - nextPan.y) / nextZoom + 50) / 100) *
          (MAP_BOUNDS_FRAME.latMax - MAP_BOUNDS_FRAME.latMin);

      onBoundsChange({
        west: invLng(0),
        east: invLng(100),
        north: invLat(0),
        south: invLat(100),
      });
    },
    [onBoundsChange, searchAsMapMoves]
  );

  // Two-way card-hover sync: smoothly bring off-center highlighted pins into comfortable view
  useEffect(() => {
    if (!highlightedPropertyId || isDragging || searchAsMapMoves) return;
    const target = nairobiProperties.find((p) => p.id === highlightedPropertyId);
    if (!target) return;

    const currentPos = projectCoordinate(target.lat, target.lng, zoom, panOffset);
    if (
      currentPos.x < 14 ||
      currentPos.x > 86 ||
      currentPos.y < 14 ||
      currentPos.y > 86
    ) {
      const shiftX = 50 - currentPos.x;
      const shiftY = 50 - currentPos.y;
      setPanOffset((prev) => ({
        x: clampPan(prev.x + shiftX * 0.65),
        y: clampPan(prev.y + shiftY * 0.65),
      }));
    }
  }, [highlightedPropertyId, nairobiProperties, isDragging, searchAsMapMoves, zoom, panOffset]);

  const handleZoom = (delta: number) => {
    const nextZoom = Math.min(2.2, Math.max(0.85, +(zoom + delta).toFixed(2)));
    setZoom(nextZoom);
    emitVisibleBounds(nextZoom, panOffset);
  };

  const handlePan = (dx: number, dy: number) => {
    const nextPan = {
      x: clampPan(panOffset.x + dx),
      y: clampPan(panOffset.y + dy),
    };
    setPanOffset(nextPan);
    emitVisibleBounds(zoom, nextPan);
  };

  const handleResetView = () => {
    setZoom(1);
    setPanOffset({ x: 0, y: 0 });
    onBoundsChange(null);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, label, [role="dialog"]')) {
      return;
    }
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originPanX: panOffset.x,
      originPanY: panOffset.y,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || !mapContainerRef.current) return;
    const rect = mapContainerRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dxPct = ((e.clientX - dragStateRef.current.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragStateRef.current.startY) / rect.height) * 100;

    setPanOffset({
      x: clampPan(dragStateRef.current.originPanX + dxPct),
      y: clampPan(dragStateRef.current.originPanY + dyPct),
    });
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    emitVisibleBounds(zoom, panOffset);
  };

  const isSatellite = basemap === 'satellite';

  const zoneLabels = [
    { name: 'Runda', lat: -1.212, lng: 36.812 },
    { name: 'Ridgeways', lat: -1.214, lng: 36.854 },
    { name: 'General Mathenge', lat: -1.246, lng: 36.794 },
    { name: 'Loresho', lat: -1.242, lng: 36.752 },
    { name: 'Westlands', lat: -1.258, lng: 36.816 },
    { name: 'Lavington', lat: -1.278, lng: 36.758 },
    { name: 'Kilimani', lat: -1.298, lng: 36.795 },
    { name: 'Karen', lat: -1.351, lng: 36.735 },
  ];

  return (
    <div
      ref={mapContainerRef}
      role="region"
      aria-label="Interactive Kenyan property corridor map"
      data-testid="interactive-map-pane"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className={`relative w-full h-full min-h-[440px] overflow-hidden select-none touch-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${isSatellite ? 'bg-[#1D2621]' : 'bg-[#ECE9DF]'}`}
    >
      {/* Keyboard & Screen-Reader Skip Link + Accessible Inventory Alternative */}
      <button
        type="button"
        onClick={() => {
          if (onReturnToList) {
            onReturnToList();
          } else {
            document.getElementById('property-results-heading')?.focus();
          }
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-40 focus:px-3 focus:py-1.5 focus:bg-[#141517] focus:text-white focus:text-xs focus:font-semibold focus:rounded-lg focus:shadow-lg"
      >
        Skip map to property list ({properties.length})
      </button>
      <p className="sr-only">
        Interactive neighborhood map showing {nairobiProperties.length} Nairobi
        residential property pins
        {coastalProperties.length > 0
          ? ` and ${coastalProperties.length} coastal pins`
          : ''}
        . Use the Skip map button or List View at any time to browse every
        listing in accessible card order.
      </p>
      {/* Cartographic Arterial Corridors SVG (Nairobi / Kiambu) */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <g
          transform={`translate(${50 + panOffset.x}, ${50 + panOffset.y}) scale(${zoom}) translate(-50, -50)`}
        >
          {/* Green Belt / Parks (Karura, Ngong Forest, Nairobi NP) */}
          <ellipse
            cx="40"
            cy="35"
            rx="10"
            ry="7"
            fill={isSatellite ? '#253B2E' : '#DCE4D3'}
          />
          <ellipse
            cx="20"
            cy="88"
            rx="18"
            ry="11"
            fill={isSatellite ? '#253B2E' : '#DCE4D3'}
          />
          <ellipse
            cx="65"
            cy="92"
            rx="22"
            ry="12"
            fill={isSatellite ? '#24362B' : '#DFE6D5'}
          />

          {/* Waiyaki Way -> Mombasa Rd (A104 / Expressway) */}
          <path
            d="M 10 38 Q 42 56 62 72 T 96 90"
            fill="none"
            stroke={isSatellite ? '#4A5B50' : '#FFFFFF'}
            strokeWidth="1.4"
          />
          {/* Thika Superhighway */}
          <path
            d="M 48 64 Q 62 38 82 6"
            fill="none"
            stroke={isSatellite ? '#4A5B50' : '#FFFFFF'}
            strokeWidth="1.3"
          />
          {/* Ngong Road / Karen */}
          <path
            d="M 42 66 Q 25 76 6 88"
            fill="none"
            stroke={isSatellite ? '#3F4E45' : '#F7F5EE'}
            strokeWidth="1.1"
          />
          {/* Southern & Eastern Bypass */}
          <path
            d="M 12 85 Q 48 82 78 78 T 90 18"
            fill="none"
            stroke={isSatellite ? '#5F6F64' : '#E5DEC9'}
            strokeWidth="1.0"
            strokeDasharray="2 1.5"
          />
        </g>
      </svg>

      {/* Undistorted HTML Zone Labels */}
      {zoneLabels.map((z) => {
        const pos = projectCoordinate(z.lat, z.lng, zoom, panOffset);
        if (pos.x < 4 || pos.x > 96 || pos.y < 8 || pos.y > 96) return null;
        return (
          <span
            key={z.name}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            aria-hidden="true"
            className={`absolute -translate-x-1/2 -translate-y-1/2 text-[11px] font-semibold tracking-wide pointer-events-none whitespace-nowrap ${
              isSatellite ? 'text-[#9BB0A3]' : 'text-[#737067]'
            }`}
          >
            {z.name}
          </span>
        );
      })}

      {/* Top Map Control Overlay */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20 pointer-events-none">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <div
            role="group"
            aria-label="Map layer mode"
            className="inline-flex items-center p-0.5 bg-white/95 backdrop-blur-xs rounded-lg border border-[#E4E2DD] shadow-xs"
          >
            <button
              type="button"
              onClick={() => setBasemap('map')}
              aria-pressed={basemap === 'map'}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                basemap === 'map'
                  ? 'bg-[#141517] text-white'
                  : 'text-[#54575F] hover:text-[#141517]'
              }`}
            >
              Map
            </button>
            <button
              type="button"
              onClick={() => setBasemap('satellite')}
              aria-pressed={basemap === 'satellite'}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                basemap === 'satellite'
                  ? 'bg-[#141517] text-white'
                  : 'text-[#54575F] hover:text-[#141517]'
              }`}
            >
              Satellite
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowLandmarks((v) => !v)}
            aria-pressed={showLandmarks}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border shadow-xs transition-colors ${
              showLandmarks
                ? 'bg-[#1B5E3A] text-white border-[#1B5E3A]'
                : 'bg-white/95 text-[#141517] border-[#E4E2DD]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Wayfinding</span>
          </button>
        </div>

        <label className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-white/95 backdrop-blur-xs text-[#141517] rounded-lg border border-[#E4E2DD] shadow-xs cursor-pointer">
          <input
            type="checkbox"
            checked={searchAsMapMoves}
            onChange={(e) => {
              const checked = e.target.checked;
              onToggleSearchAsMapMoves(checked);
              if (!checked) {
                onBoundsChange(null);
              } else {
                emitVisibleBounds(zoom, panOffset);
              }
            }}
            className="accent-[#1B5E3A]"
          />
          <span>Search as map moves</span>
        </label>
      </div>

      {/* Kenyan Landmark Anchor Markers */}
      {showLandmarks &&
        LANDMARK_ANCHORS.map((lm) => {
          const pos = projectCoordinate(lm.lat, lm.lng, zoom, panOffset);
          if (pos.x < -5 || pos.x > 105 || pos.y < -5 || pos.y > 105) {
            return null;
          }
          return (
            <div
              key={lm.id}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
            >
              <div className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium bg-[#141517]/80 text-white rounded shadow-xs whitespace-nowrap">
                <Compass className="w-2.5 h-2.5 text-[#E5B883]" aria-hidden="true" />
                <span>
                  {lm.id === 'village-market'
                    ? 'Village Market'
                    : lm.id === 'sarit'
                    ? 'Sarit Centre'
                    : lm.id === 'yaya'
                    ? 'Yaya Centre'
                    : lm.id === 'nairobi-hosp'
                    ? 'Nairobi Hosp.'
                    : lm.name.split(',')[0]}
                </span>
              </div>
            </div>
          );
        })}

      {/* Nairobi & Kiambu Property Price Pins (with Overlap Separation) */}
      {nairobiProperties.map((property) => {
        const pos = separatedPins[property.id];
        if (!pos || pos.x < -5 || pos.x > 105 || pos.y < -5 || pos.y > 105) {
          return null;
        }
        const isActive =
          highlightedPropertyId === property.id || selectedPinId === property.id;
        const pinLabel = formatPropertyPrice(property, currency, true);

        return (
          <div
            key={property.id}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            data-pin-id={property.id}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${
              isActive ? 'z-30' : 'z-20'
            }`}
          >
            {property.locationPrecision === 'approximate_radius' && (
              <div
                aria-hidden="true"
                className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed transition-all pointer-events-none ${
                  isActive
                    ? 'w-20 h-20 border-[#1B5E3A] bg-[#1B5E3A]/15'
                    : 'w-16 h-16 border-[#1B5E3A]/60 bg-[#1B5E3A]/10'
                }`}
              />
            )}

            <button
              ref={(el) => {
                pinButtonRefs.current[property.id] = el;
              }}
              type="button"
              onMouseEnter={() => onHoverProperty(property.id)}
              onMouseLeave={() => onHoverProperty(null)}
              onClick={() =>
                setSelectedPinId((prev) =>
                  prev === property.id ? null : property.id
                )
              }
              aria-expanded={selectedPinId === property.id}
              aria-label={`${property.title}, ${pinLabel}`}
              title={
                property.locationPrecision === 'approximate_radius'
                  ? KENYAN_TRUST_SIGNALS.privacy_zone.explanation
                  : `${property.locationNode} — Exact verified location pin`
              }
              className={`relative inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold tabular-nums shadow-sm border transition-all duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-[#1B5E3A] text-white border-[#1B5E3A] scale-110 ring-4 ring-[#1B5E3A]/25'
                  : 'bg-white text-[#141517] border-[#D5D2CA] hover:border-[#1B5E3A]'
              }`}
            >
              {renderCategoryPinIcon(property.category, isActive)}
              <span>{pinLabel}</span>
            </button>
          </div>
        );
      })}

      {/* Kenyan Coast Inset (Diani & Nyali) */}
      {coastalProperties.length > 0 && (
        <div
          aria-label="Kenyan Coast inset map"
          className={`absolute top-24 sm:top-14 left-3 z-20 rounded-xl border p-2.5 shadow-sm backdrop-blur-xs ${
            isSatellite
              ? 'bg-[#141517]/85 border-white/20 text-white'
              : 'bg-white/90 border-[#D5D2CA] text-[#141517]'
          }`}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider opacity-75 mb-1.5">
            Coast Inset · Diani &amp; Nyali
          </p>
          <div className="flex flex-wrap gap-1.5">
            {coastalProperties.map((property) => {
              const isActive =
                highlightedPropertyId === property.id ||
                selectedPinId === property.id;
              const pinLabel = formatPropertyPrice(property, currency, true);
              return (
                <button
                  key={property.id}
                  ref={(el) => {
                    pinButtonRefs.current[property.id] = el;
                  }}
                  type="button"
                  onMouseEnter={() => onHoverProperty(property.id)}
                  onMouseLeave={() => onHoverProperty(null)}
                  onClick={() =>
                    setSelectedPinId((prev) =>
                      prev === property.id ? null : property.id
                    )
                  }
                  aria-expanded={selectedPinId === property.id}
                  aria-label={`${property.title}, ${pinLabel}`}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold tabular-nums border transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#1B5E3A] text-white border-[#1B5E3A] ring-4 ring-[#1B5E3A]/25'
                      : 'bg-[#FAF9F6] text-[#141517] border-[#D5D2CA] hover:border-[#1B5E3A]'
                  }`}
                >
                  {renderCategoryPinIcon(property.category, isActive)}
                  <span>{pinLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact Pin Category Legend (hidden when preview popover occupies bottom-left) */}
      {!selectedProperty && (
        <div
          aria-label="Map pin category legend"
          className={`hidden sm:inline-flex items-center gap-3 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium absolute bottom-4 left-3 z-20 backdrop-blur-xs shadow-xs ${
            isSatellite
              ? 'bg-[#141517]/85 border-white/20 text-white'
              : 'bg-white/90 border-[#D5D2CA] text-[#141517]'
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <Building2 className="w-3 h-3 text-[#1B5E3A]" aria-hidden="true" />
            <span>Apartments</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#C89B3C]" aria-hidden="true" />
            <span>Penthouses</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Home className="w-3 h-3 text-[#1B5E3A]" aria-hidden="true" />
            <span>Villas</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <KeyRound className="w-3 h-3 text-[#C89B3C]" aria-hidden="true" />
            <span>Short-Stay</span>
          </span>
        </div>
      )}

      {/* Right-Bottom Map 4-Way Pan & Zoom Controls */}
      <div className="absolute bottom-4 right-3 z-20 flex flex-col items-end gap-1.5">
        {/* 4-Way Directional Pan Pad */}
        <div
          role="group"
          aria-label="Pan map directions"
          className="bg-white/95 border border-[#E4E2DD] rounded-lg shadow-xs p-1 grid grid-cols-3 gap-0.5"
        >
          <span aria-hidden="true" />
          <button
            type="button"
            aria-label="Pan map north"
            onClick={() => handlePan(0, 10)}
            className="p-1.5 text-[#141517] hover:bg-[#F2F0EB] rounded"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span aria-hidden="true" />
          <button
            type="button"
            aria-label="Pan map west"
            onClick={() => handlePan(10, 0)}
            className="p-1.5 text-[#141517] hover:bg-[#F2F0EB] rounded"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Reset map view"
            onClick={handleResetView}
            className="p-1.5 text-[#1B5E3A] hover:bg-[#F2F0EB] rounded"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Pan map east"
            onClick={() => handlePan(-10, 0)}
            className="p-1.5 text-[#141517] hover:bg-[#F2F0EB] rounded"
          >
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span aria-hidden="true" />
          <button
            type="button"
            aria-label="Pan map south"
            onClick={() => handlePan(0, -10)}
            className="p-1.5 text-[#141517] hover:bg-[#F2F0EB] rounded"
          >
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span aria-hidden="true" />
        </div>

        {/* Zoom Controls */}
        <div className="bg-white/95 border border-[#E4E2DD] rounded-lg shadow-xs overflow-hidden flex flex-col">
          <button
            type="button"
            aria-label="Zoom in map"
            onClick={() => handleZoom(0.25)}
            className="p-2 text-[#141517] hover:bg-[#F2F0EB] border-b border-[#E4E2DD]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Zoom out map"
            onClick={() => handleZoom(-0.25)}
            className="p-2 text-[#141517] hover:bg-[#F2F0EB]"
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Pin Click Preview Popover Card */}
      {selectedProperty && (
        <div
          role="dialog"
          aria-label={`Map preview for ${selectedProperty.title}`}
          className="absolute bottom-4 left-3 right-20 sm:right-auto sm:w-[344px] bg-white border border-[#E4E2DD] rounded-xl shadow-lg overflow-hidden z-30"
        >
          <div className="flex gap-3 p-3">
            <OptimizedImage
              src={selectedProperty.imageUrl}
              alt={selectedProperty.title}
              width={160}
              height={160}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-20 h-20 object-cover rounded-lg shrink-0 bg-[#F2F0EB]"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-1">
                <p className="text-[11px] text-[#54575F] truncate inline-flex items-center gap-1">
                  {selectedProperty.locationPrecision === 'approximate_radius' && (
                    <Lock className="w-3 h-3 text-[#1B5E3A] shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {selectedProperty.locationNode} ·{' '}
                    {selectedProperty.locationPrecision === 'approximate_radius'
                      ? '400m Privacy Zone'
                      : 'Exact Pin'}
                  </span>
                </p>
                <button
                  type="button"
                  aria-label="Close map pin preview"
                  onClick={closePinPopover}
                  className="text-[#54575F] hover:text-[#141517] p-0.5"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <p className="text-xs font-semibold text-[#141517] line-clamp-1 mt-0.5">
                {selectedProperty.title}
              </p>
              <p className="text-sm font-bold text-[#1B5E3A] tabular-nums mt-0.5">
                {formatPropertyPrice(selectedProperty, currency)}
              </p>
              <p className="text-[11px] text-[#54575F] truncate mt-0.5">
                {selectedProperty.landmarkSummary}
              </p>
            </div>
          </div>
          <div className="px-3 py-2 bg-[#FAF9F6] border-t border-[#E4E2DD] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                to={`/property/${selectedProperty.slug}`}
                state={{ returnSearch }}
                className="text-xs font-semibold text-[#1B5E3A] hover:underline whitespace-nowrap"
              >
                Full Dossier
              </Link>
              <button
                type="button"
                onClick={() => onSelectProperty(selectedProperty)}
                className="text-xs font-medium text-[#54575F] hover:text-[#141517] whitespace-nowrap"
              >
                Quick View
              </button>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={buildWhatsAppInquiryUrl(selectedProperty, currency)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1B5E3A] hover:underline whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a
                href={buildGoogleMapsDirectionsUrl(selectedProperty)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[#141517] text-white rounded hover:bg-[#1B5E3A] transition-colors whitespace-nowrap"
              >
                <Navigation className="w-3 h-3" aria-hidden="true" />
                <span>Navigate</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
