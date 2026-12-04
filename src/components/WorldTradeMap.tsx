import React, { useState } from 'react';
import { Anchor, ArrowRight, Globe2, PackageCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Corridor {
  id: string;
  name: string;
  focus: string;
  x: number;
  y: number;
}

const CORRIDORS: Corridor[] = [
  {
    id: 'europe',
    name: 'European Markets',
    focus: 'Coordinating industrial fasteners, machined brass fittings, and hardware procurement enquiries.',
    x: 495,
    y: 120,
  },
  {
    id: 'middle-east',
    name: 'Middle East Corridors',
    focus: 'Facilitating construction hardware, anchor bolts, and structural fastener supplier connections.',
    x: 565,
    y: 195,
  },
  {
    id: 'africa',
    name: 'African Trade Routes',
    focus: 'Supporting general hardware and construction supply introductions from Indian manufacturers.',
    x: 505,
    y: 255,
  },
  {
    id: 'east-asia',
    name: 'Asia-Pacific Ports',
    focus: 'Connecting component buyers with specialized Indian screws, washers, and industrial hardware makers.',
    x: 780,
    y: 190,
  },
  {
    id: 'americas',
    name: 'North American Buyers',
    focus: 'Bridging specification-driven OEM hardware requests with export-ready Indian supplier networks.',
    x: 215,
    y: 155,
  },
];

// India origin coordinates on 1000x460 projection
const INDIA_ORIGIN = { x: 660, y: 210 };

export const WorldTradeMap: React.FC = React.memo(() => {
  const [selectedId, setSelectedId] = useState<string>('middle-east');
  const activeCorridor = CORRIDORS.find((c) => c.id === selectedId) || CORRIDORS[0];

  return (
    <div className="bg-white rounded-3xl border border-[#064B59]/12 shadow-sm overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Interactive Map Canvas */}
        <div className="lg:col-span-8 bg-[#F7F1E5] p-5 sm:p-8 relative">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#064B59]">
              <Globe2 className="w-4 h-4 text-[#064B59]" />
              <span>India to Global Markets · Interactive Trade Map</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#26343A]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFC229] border border-[#064B59]" />
                Sourcing Hub: India
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#064B59]" />
                Global Trade Corridors
              </span>
            </div>
          </div>

          <div className="relative w-full aspect-[1000/460] bg-[#DCE7E5]/55 rounded-2xl border border-[#064B59]/10 overflow-hidden">
            <svg
              viewBox="0 0 1000 460"
              className="w-full h-full"
              role="img"
              aria-label="Stylized world map highlighting India connected by trade routes to global markets"
            >
              {/* Subtle latitude/longitude grid */}
              <g stroke="#064B59" strokeOpacity="0.08" strokeWidth="1">
                <line x1="0" y1="115" x2="1000" y2="115" />
                <line x1="0" y1="230" x2="1000" y2="230" />
                <line x1="0" y1="345" x2="1000" y2="345" />
                <line x1="250" y1="0" x2="250" y2="460" />
                <line x1="500" y1="0" x2="500" y2="460" />
                <line x1="750" y1="0" x2="750" y2="460" />
              </g>

              {/* Simplified Stylized Continents in Sand */}
              <g fill="#F1E8D6" stroke="#064B59" strokeOpacity="0.22" strokeWidth="1.2">
                {/* North America */}
                <path d="M95,85 L265,75 L310,135 L250,205 L180,210 L130,175 L88,135 Z" />
                {/* South America */}
                <path d="M235,235 L315,245 L335,320 L280,405 L245,380 L225,295 Z" />
                {/* Europe */}
                <path d="M445,82 L565,75 L585,135 L525,155 L455,145 Z" />
                {/* Africa */}
                <path d="M445,175 L555,170 L590,235 L550,355 L485,350 L440,255 Z" />
                {/* Asia (excluding highlighted India) */}
                <path d="M565,80 L835,85 L875,165 L805,235 L710,225 L625,190 L575,155 Z" />
                {/* Australia */}
                <path d="M770,295 L875,290 L895,365 L805,375 L765,335 Z" />
              </g>

              {/* Highlighted India Peninsula */}
              <path
                d="M635,180 L678,178 L692,205 L662,258 L644,230 Z"
                fill="#FFC229"
                stroke="#064B59"
                strokeWidth="2"
              />

              {/* Trade Route Curved Arcs from India */}
              {CORRIDORS.map((c) => {
                const isSelected = c.id === activeCorridor.id;
                const midX = (INDIA_ORIGIN.x + c.x) / 2;
                const midY = Math.min(INDIA_ORIGIN.y, c.y) - 48;
                return (
                  <g key={c.id}>
                    <path
                      d={`M ${INDIA_ORIGIN.x} ${INDIA_ORIGIN.y} Q ${midX} ${midY} ${c.x} ${c.y}`}
                      fill="none"
                      stroke={isSelected ? '#064B59' : '#064B59'}
                      strokeOpacity={isSelected ? 0.95 : 0.35}
                      strokeWidth={isSelected ? 2.8 : 1.6}
                      strokeDasharray={isSelected ? 'none' : '5 5'}
                    />
                  </g>
                );
              })}

              {/* India Origin Marker */}
              <g>
                <circle cx={INDIA_ORIGIN.x} cy={INDIA_ORIGIN.y} r="10" fill="#064B59" />
                <circle cx={INDIA_ORIGIN.x} cy={INDIA_ORIGIN.y} r="4.5" fill="#FFC229" />
                <text
                  x={INDIA_ORIGIN.x + 14}
                  y={INDIA_ORIGIN.y + 4}
                  fill="#064B59"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="Manrope, sans-serif"
                >
                  INDIA
                </text>
              </g>

              {/* Destination Corridor Nodes */}
              {CORRIDORS.map((c) => {
                const isSelected = c.id === activeCorridor.id;
                return (
                  <g
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={isSelected ? 12 : 8}
                      fill={isSelected ? '#FFC229' : '#FFFFFF'}
                      stroke="#064B59"
                      strokeWidth="2.2"
                    />
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r="3.5"
                      fill="#064B59"
                    />
                  </g>
                );
              })}

              {/* Stylized Cargo Ship & Shipping Container Motif */}
              <g transform="translate(650, 315)">
                <rect x="18" y="8" width="22" height="12" rx="2" fill="#064B59" />
                <rect x="44" y="8" width="22" height="12" rx="2" fill="#FFC229" />
                <rect x="28" y="-4" width="20" height="10" rx="2" fill="#064B59" fillOpacity="0.85" />
                <path
                  d="M4,22 L92,22 L80,36 L14,36 Z"
                  fill="#064B59"
                />
                <path
                  d="M0,40 Q24,35 48,40 T96,40"
                  fill="none"
                  stroke="#064B59"
                  strokeOpacity="0.45"
                  strokeWidth="1.6"
                />
              </g>
            </svg>
          </div>

          {/* Corridor Selector Buttons */}
          <div className="mt-4 flex flex-wrap gap-2">
            {CORRIDORS.map((c) => {
              const active = c.id === activeCorridor.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#064B59] text-white'
                      : 'bg-white text-[#064B59] border border-[#064B59]/15 hover:bg-[#DCE7E5]/60'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Corridor Detail & Trade Role Panel */}
        <div className="lg:col-span-4 bg-[#064B59] text-white p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FFC229] mb-2">
              Selected Trade Corridor
            </p>
            <h3 className="text-2xl font-bold text-white mb-3">
              {activeCorridor.name}
            </h3>
            <p className="text-sm text-[#DCE7E5] leading-relaxed mb-6">
              {activeCorridor.focus}
            </p>

            <div className="space-y-4 pt-6 border-t border-white/15">
              <div className="flex items-start gap-3">
                <Anchor className="w-5 h-5 text-[#FFC229] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-white">Intermediary Bridge</p>
                  <p className="text-xs text-[#DCE7E5]/90 leading-relaxed mt-0.5">
                    Connecting Indian hardware manufacturers directly with international trade enquiries.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <PackageCheck className="w-5 h-5 text-[#FFC229] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-white">Specification Coordination</p>
                  <p className="text-xs text-[#DCE7E5]/90 leading-relaxed mt-0.5">
                    Structured alignment on hardware grades, dimensions, and quotation requirements.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15">
            <Link
              to="/enquiries?type=buyer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors"
            >
              <span>Start a Trade Enquiry</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
});

WorldTradeMap.displayName = 'WorldTradeMap';
