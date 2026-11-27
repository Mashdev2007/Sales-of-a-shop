import { useState } from 'react';
import { CurrencyCode } from '../types/sales';
import { GroupMetric } from '../utils/analyticsEngine';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface RegionalGeoMapProps {
  regions: GroupMetric[];
  states: GroupMetric[];
  currency: CurrencyCode;
  selectedRegion: string;
  onSelectRegion: (region: string) => void;
}

// Clean schematic US & Regional Hub coordinates on a 640x360 viewBox
const REGION_NODES: Record<
  string,
  { cx: number; cy: number; labelX: number; labelY: number; color: string; statesHint: string }
> = {
  West: {
    cx: 135,
    cy: 165,
    labelX: 135,
    labelY: 112,
    color: '#EA580C',
    statesHint: 'CA · WA · CO · AZ · OR',
  },
  North: {
    cx: 355,
    cy: 112,
    labelX: 355,
    labelY: 60,
    color: '#1E3A8A',
    statesHint: 'NY · IL · PA · OH · MI',
  },
  South: {
    cx: 345,
    cy: 255,
    labelX: 345,
    labelY: 312,
    color: '#2563EB',
    statesHint: 'TX · FL · GA · NC · TN',
  },
  East: {
    cx: 515,
    cy: 155,
    labelX: 515,
    labelY: 103,
    color: '#7C3AED',
    statesHint: 'MA · VA · NJ · MD · CT',
  },
};

const STATE_COORDS: Record<string, { x: number; y: number; region: string }> = {
  California: { x: 85, y: 175, region: 'West' },
  Washington: { x: 105, y: 78, region: 'West' },
  Oregon: { x: 92, y: 115, region: 'West' },
  Arizona: { x: 158, y: 225, region: 'West' },
  Colorado: { x: 215, y: 168, region: 'West' },
  Texas: { x: 292, y: 258, region: 'South' },
  Florida: { x: 462, y: 298, region: 'South' },
  Georgia: { x: 432, y: 245, region: 'South' },
  'North Carolina': { x: 466, y: 214, region: 'South' },
  Tennessee: { x: 392, y: 214, region: 'South' },
  Illinois: { x: 365, y: 145, region: 'North' },
  Ohio: { x: 422, y: 145, region: 'North' },
  Michigan: { x: 398, y: 106, region: 'North' },
  Pennsylvania: { x: 472, y: 136, region: 'North' },
  'New York': { x: 498, y: 104, region: 'North' },
  Massachusetts: { x: 544, y: 98, region: 'East' },
  Connecticut: { x: 534, y: 118, region: 'East' },
  'New Jersey': { x: 512, y: 140, region: 'East' },
  Maryland: { x: 492, y: 164, region: 'East' },
  Virginia: { x: 474, y: 184, region: 'East' },
};

export function RegionalGeoMap({
  regions,
  states,
  currency,
  selectedRegion,
  onSelectRegion,
}: RegionalGeoMapProps) {
  const [hovered, setHovered] = useState<{
    title: string;
    subtitle: string;
    sales: number;
    profit: number;
    orders: number;
    share: number;
    x: number;
    y: number;
  } | null>(null);

  const maxRegionSales = Math.max(1, ...regions.map((r) => r.sales));
  const maxStateSales = Math.max(1, ...states.map((s) => s.sales));

  // Detect if dataset uses standard US regions or custom international regions
  const hasStandardRegions = regions.some((r) => REGION_NODES[r.name]);

  return (
    <div className="relative flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-lg border border-slate-100 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-950/60">
        <svg
          viewBox="0 0 640 345"
          className="h-[270px] w-full select-none sm:h-[310px]"
          role="img"
          aria-label="Interactive regional sales geographical distribution map"
        >
          <defs>
            <pattern id="geo-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-slate-200/70 dark:text-slate-800/70"
              />
            </pattern>
          </defs>
          <rect width="640" height="345" fill="url(#geo-grid)" />

          {/* Simplified Stylized US Continental Silhouette */}
          <path
            d="M 75,65 L 185,60 L 295,62 L 420,68 L 515,72 L 562,82 L 568,108 L 538,136 L 515,172 L 490,218 L 478,266 L 468,312 L 444,306 L 432,265 L 372,262 L 325,286 L 288,308 L 258,274 L 210,256 L 146,245 L 92,216 L 68,158 L 62,102 Z"
            className="fill-slate-200/75 stroke-slate-300 dark:fill-slate-800/75 dark:stroke-slate-700"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Regional Hub Connections */}
          {hasStandardRegions && (
            <g className="stroke-slate-300/60 dark:stroke-slate-700/70" strokeDasharray="3 4" strokeWidth="1.2">
              <line x1="135" y1="165" x2="355" y2="112" />
              <line x1="135" y1="165" x2="345" y2="255" />
              <line x1="355" y1="112" x2="345" y2="255" />
              <line x1="355" y1="112" x2="515" y2="155" />
              <line x1="345" y1="255" x2="515" y2="155" />
            </g>
          )}

          {/* State Markers */}
          {states.map((st) => {
            const coord = STATE_COORDS[st.name];
            if (!coord) return null;
            const radius = 4 + (st.sales / maxStateSales) * 7;
            const isDimmed = selectedRegion !== 'All' && coord.region !== selectedRegion;
            return (
              <circle
                key={st.name}
                cx={coord.x}
                cy={coord.y}
                r={radius}
                className="cursor-pointer transition-opacity duration-150"
                fill="#38BDF8"
                fillOpacity={isDimmed ? 0.15 : 0.45}
                stroke="#0284C7"
                strokeOpacity={isDimmed ? 0.2 : 0.8}
                strokeWidth="1"
                onMouseEnter={() =>
                  setHovered({
                    title: `${st.name} (${coord.region})`,
                    subtitle: `${formatNumber(st.orders)} orders · ${formatNumber(st.quantity)} units`,
                    sales: st.sales,
                    profit: st.profit,
                    orders: st.orders,
                    share: st.share,
                    x: coord.x,
                    y: coord.y,
                  })
                }
                onMouseLeave={() => setHovered(null)}
                onClick={() =>
                  onSelectRegion(selectedRegion === coord.region ? 'All' : coord.region)
                }
              />
            );
          })}

          {/* Primary Regional Hubs */}
          {regions.map((reg, idx) => {
            const fallbackPositions = [
              { cx: 160, cy: 140, labelX: 160, labelY: 94, color: '#2563EB', statesHint: '' },
              { cx: 320, cy: 130, labelX: 320, labelY: 84, color: '#6366F1', statesHint: '' },
              { cx: 460, cy: 180, labelX: 460, labelY: 134, color: '#0EA5E9', statesHint: '' },
              { cx: 280, cy: 245, labelX: 280, labelY: 295, color: '#EA580C', statesHint: '' },
            ];
            const node = REGION_NODES[reg.name] || fallbackPositions[idx % fallbackPositions.length];
            const r = 16 + (reg.sales / maxRegionSales) * 18;
            const isSelected = selectedRegion === reg.name;
            const isDimmed = selectedRegion !== 'All' && !isSelected;

            return (
              <g
                key={reg.name}
                className="cursor-pointer transition-opacity duration-150"
                style={{ opacity: isDimmed ? 0.35 : 1 }}
                onMouseEnter={() =>
                  setHovered({
                    title: `${reg.name} Region`,
                    subtitle: node.statesHint || `${formatNumber(reg.orders)} orders`,
                    sales: reg.sales,
                    profit: reg.profit,
                    orders: reg.orders,
                    share: reg.share,
                    x: node.cx,
                    y: node.cy,
                  })
                }
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelectRegion(isSelected ? 'All' : reg.name)}
              >
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={r + 7}
                  fill={node.color}
                  fillOpacity={isSelected ? 0.25 : 0.12}
                />
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={r}
                  fill={node.color}
                  fillOpacity={0.86}
                  stroke="#FFFFFF"
                  strokeWidth={isSelected ? 3 : 2}
                />
                <text
                  x={node.cx}
                  y={node.cy + 3.5}
                  textAnchor="middle"
                  className="fill-white text-[11px] font-bold tabular-nums pointer-events-none"
                >
                  {reg.share.toFixed(0)}%
                </text>
                <text
                  x={node.labelX}
                  y={node.labelY}
                  textAnchor="middle"
                  className="fill-slate-800 text-[11px] font-semibold dark:fill-slate-100 pointer-events-none"
                >
                  {reg.name} · {formatCurrency(reg.sales, currency, true)}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Interactive Tooltip */}
        {hovered && (
          <div
            className="pointer-events-none absolute z-20 rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95"
            style={{
              left: `${Math.min(Math.max((hovered.x / 640) * 100, 14), 72)}%`,
              top: `${Math.max((hovered.y / 345) * 100 - 18, 6)}%`,
            }}
          >
            <div className="font-display font-semibold text-slate-900 dark:text-white">
              {hovered.title}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {hovered.subtitle}
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-0.5 border-t border-slate-100 pt-1.5 tabular-nums dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Revenue:</span>
              <span className="text-right font-semibold text-slate-900 dark:text-white">
                {formatCurrency(hovered.sales, currency)}
              </span>
              <span className="text-slate-500 dark:text-slate-400">Profit:</span>
              <span className="text-right font-semibold text-emerald-600 dark:text-emerald-400">
                {formatCurrency(hovered.profit, currency)}
              </span>
              <span className="text-slate-500 dark:text-slate-400">Share:</span>
              <span className="text-right font-medium text-blue-600 dark:text-blue-400">
                {formatPercent(hovered.share)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Region Quick Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {regions.map((r) => {
            const nodeColor = REGION_NODES[r.name]?.color || '#2563EB';
            const active = selectedRegion === r.name;
            return (
              <button
                key={r.name}
                type="button"
                onClick={() => onSelectRegion(active ? 'All' : r.name)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: nodeColor }}
                />
                <span>{r.name}</span>
                <span className="tabular-nums opacity-75">{r.share.toFixed(1)}%</span>
              </button>
            );
          })}
        </div>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          Click a region bubble to filter
        </span>
      </div>
    </div>
  );
}
