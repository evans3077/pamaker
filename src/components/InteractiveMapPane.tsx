import React, { useMemo, useState } from 'react';
import {
  Compass,
  Layers,
  MapPin,
  MessageCircle,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { CurrencyCode, MapBounds, Property } from '../types/property';
import { LANDMARK_ANCHORS } from '../data/properties';
import {
  buildGoogleMapsDirectionsUrl,
  buildWhatsAppInquiryUrl,
  formatPropertyPrice,
} from '../utils/propertySearch';

interface InteractiveMapPaneProps {
  properties: Property[];
  currency: CurrencyCode;
  highlightedPropertyId: string | null;
  onHoverProperty: (id: string | null) => void;
  onSelectProperty: (property: Property) => void;
  searchAsMapMoves: boolean;
  onToggleSearchAsMapMoves: (enabled: boolean) => void;
  onBoundsChange: (bounds: MapBounds | null) => void;
}

// Nairobi & Kiambu spatial projection frame
const BASE_LAT_MIN = -1.365;
const BASE_LAT_MAX = -1.12;
const BASE_LNG_MIN = 36.705;
const BASE_LNG_MAX = 36.965;

export const InteractiveMapPane: React.FC<InteractiveMapPaneProps> = ({
  properties,
  currency,
  highlightedPropertyId,
  onHoverProperty,
  onSelectProperty,
  searchAsMapMoves,
  onToggleSearchAsMapMoves,
  onBoundsChange,
}) => {
  const [basemap, setBasemap] = useState<'map' | 'satellite'>('map');
  const [showLandmarks, setShowLandmarks] = useState(false);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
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

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === selectedPinId) ?? null,
    [properties, selectedPinId]
  );

  const projectCoord = (lat: number, lng: number) => {
    const rawX = ((lng - BASE_LNG_MIN) / (BASE_LNG_MAX - BASE_LNG_MIN)) * 100;
    const rawY =
      (1 - (lat - BASE_LAT_MIN) / (BASE_LAT_MAX - BASE_LAT_MIN)) * 100;
    const cx = 50 + (rawX - 50) * zoom + panOffset.x;
    const cy = 50 + (rawY - 50) * zoom + panOffset.y;
    return { x: cx, y: cy };
  };

  const emitVisibleBounds = (
    nextZoom: number,
    nextPan: { x: number; y: number }
  ) => {
    if (!searchAsMapMoves) return;
    const invLng = (screenX: number) =>
      BASE_LNG_MIN +
      (((screenX - 50 - nextPan.x) / nextZoom + 50) / 100) *
        (BASE_LNG_MAX - BASE_LNG_MIN);
    const invLat = (screenY: number) =>
      BASE_LAT_MIN +
      (1 - ((screenY - 50 - nextPan.y) / nextZoom + 50) / 100) *
        (BASE_LAT_MAX - BASE_LAT_MIN);

    onBoundsChange({
      west: invLng(0),
      east: invLng(100),
      north: invLat(0),
      south: invLat(100),
    });
  };

  const handleZoom = (delta: number) => {
    const nextZoom = Math.min(2.2, Math.max(0.85, +(zoom + delta).toFixed(2)));
    setZoom(nextZoom);
    emitVisibleBounds(nextZoom, panOffset);
  };

  const handlePan = (dx: number, dy: number) => {
    const nextPan = {
      x: Math.max(-30, Math.min(30, panOffset.x + dx)),
      y: Math.max(-30, Math.min(30, panOffset.y + dy)),
    };
    setPanOffset(nextPan);
    emitVisibleBounds(zoom, nextPan);
  };

  const handleResetView = () => {
    setZoom(1);
    setPanOffset({ x: 0, y: 0 });
    onBoundsChange(null);
  };

  const isSatellite = basemap === 'satellite';

  const zoneLabels = [
    { name: 'Tatu City', lat: -1.142, lng: 36.865 },
    { name: 'Ruiru', lat: -1.168, lng: 36.935 },
    { name: 'Runda', lat: -1.198, lng: 36.812 },
    { name: 'Westlands', lat: -1.246, lng: 36.772 },
    { name: 'Industrial Area', lat: -1.288, lng: 36.846 },
    { name: 'Mombasa Rd', lat: -1.345, lng: 36.888 },
    { name: 'Karen', lat: -1.353, lng: 36.735 },
  ];

  return (
    <div
      data-testid="interactive-map-pane"
      className={`relative w-full h-full min-h-[440px] overflow-hidden select-none ${
        isSatellite ? 'bg-[#1D2621]' : 'bg-[#ECE9DF]'
      }`}
    >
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
        const pos = projectCoord(z.lat, z.lng);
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
                ? 'bg-[#0F4C3A] text-white border-[#0F4C3A]'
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
            className="accent-[#0F4C3A]"
          />
          <span>Search as map moves</span>
        </label>
      </div>

      {/* Kenyan Landmark Anchor Markers */}
      {showLandmarks &&
        LANDMARK_ANCHORS.map((lm) => {
          const pos = projectCoord(lm.lat, lm.lng);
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
                  {lm.id === 'jkia'
                    ? 'JKIA Cargo'
                    : lm.id === 'icd'
                    ? 'ICD Depot'
                    : lm.id === 'expressway'
                    ? 'Expressway Exit'
                    : lm.id === 'nairobi-hosp'
                    ? 'Nairobi Hosp.'
                    : lm.name.split(',')[0]}
                </span>
              </div>
            </div>
          );
        })}

      {/* Nairobi & Kiambu Property Price Pins */}
      {nairobiProperties.map((property) => {
        const pos = projectCoord(property.lat, property.lng);
        if (pos.x < -5 || pos.x > 105 || pos.y < -5 || pos.y > 105) {
          return null;
        }
        const isActive =
          highlightedPropertyId === property.id || selectedPinId === property.id;
        const pinLabel = formatPropertyPrice(property, currency, true);

        return (
          <div
            key={property.id}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${
              isActive ? 'z-30' : 'z-20'
            }`}
          >
            {property.locationPrecision === 'approximate_radius' && (
              <div
                aria-hidden="true"
                className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed transition-all pointer-events-none ${
                  isActive
                    ? 'w-20 h-20 border-[#0F4C3A] bg-[#0F4C3A]/15'
                    : 'w-16 h-16 border-[#0F4C3A]/60 bg-[#0F4C3A]/10'
                }`}
              />
            )}

            <button
              type="button"
              onMouseEnter={() => onHoverProperty(property.id)}
              onMouseLeave={() => onHoverProperty(null)}
              onClick={() =>
                setSelectedPinId((prev) =>
                  prev === property.id ? null : property.id
                )
              }
              aria-label={`${property.title}, ${pinLabel}`}
              className={`relative px-2.5 py-1 rounded-full text-xs font-bold tabular-nums shadow-sm border transition-transform duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-[#0F4C3A] text-white border-[#0F4C3A] scale-110'
                  : 'bg-white text-[#141517] border-[#D5D2CA] hover:border-[#0F4C3A]'
              }`}
            >
              {pinLabel}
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
                  type="button"
                  onMouseEnter={() => onHoverProperty(property.id)}
                  onMouseLeave={() => onHoverProperty(null)}
                  onClick={() =>
                    setSelectedPinId((prev) =>
                      prev === property.id ? null : property.id
                    )
                  }
                  aria-label={`${property.title}, ${pinLabel}`}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold tabular-nums border transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0F4C3A] text-white border-[#0F4C3A]'
                      : 'bg-[#FAF9F6] text-[#141517] border-[#D5D2CA] hover:border-[#0F4C3A]'
                  }`}
                >
                  {pinLabel}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Right-Bottom Map Zoom & Pan Controls */}
      <div className="absolute bottom-4 right-3 z-20 flex flex-col gap-1.5">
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
            className="p-2 text-[#141517] hover:bg-[#F2F0EB] border-b border-[#E4E2DD]"
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Pan map slightly east"
            onClick={() => handlePan(-8, 0)}
            className="p-2 text-[#141517] hover:bg-[#F2F0EB] border-b border-[#E4E2DD]"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Reset map view"
            onClick={handleResetView}
            className="p-2 text-[#141517] hover:bg-[#F2F0EB]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Pin Click Preview Popover Card */}
      {selectedProperty && (
        <div
          role="dialog"
          aria-label={`Map preview for ${selectedProperty.title}`}
          className="absolute bottom-4 left-3 right-14 sm:right-auto sm:w-80 bg-white border border-[#E4E2DD] rounded-xl shadow-lg overflow-hidden z-30"
        >
          <div className="flex gap-3 p-3">
            <img
              src={selectedProperty.imageUrl}
              alt={selectedProperty.title}
              referrerPolicy="no-referrer"
              className="w-20 h-20 object-cover rounded-lg shrink-0 bg-[#F2F0EB]"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-1">
                <p className="text-[11px] text-[#54575F] truncate">
                  {selectedProperty.locationNode} ·{' '}
                  {selectedProperty.locationPrecision === 'approximate_radius'
                    ? 'Privacy Zone'
                    : 'Exact Pin'}
                </p>
                <button
                  type="button"
                  aria-label="Close map pin preview"
                  onClick={() => setSelectedPinId(null)}
                  className="text-[#54575F] hover:text-[#141517] p-0.5"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <p className="text-xs font-semibold text-[#141517] line-clamp-1 mt-0.5">
                {selectedProperty.title}
              </p>
              <p className="text-sm font-bold text-[#0F4C3A] tabular-nums mt-0.5">
                {formatPropertyPrice(selectedProperty, currency)}
              </p>
              <p className="text-[11px] text-[#54575F] truncate mt-0.5">
                {selectedProperty.landmarkSummary}
              </p>
            </div>
          </div>
          <div className="px-3 py-2 bg-[#FAF9F6] border-t border-[#E4E2DD] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onSelectProperty(selectedProperty)}
              className="text-xs font-semibold text-[#141517] hover:text-[#0F4C3A]"
            >
              View Details
            </button>
            <div className="flex items-center gap-2">
              <a
                href={buildWhatsAppInquiryUrl(selectedProperty, currency)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0F4C3A] hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a
                href={buildGoogleMapsDirectionsUrl(selectedProperty)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[#141517] text-white rounded hover:bg-[#0F4C3A] transition-colors"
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
