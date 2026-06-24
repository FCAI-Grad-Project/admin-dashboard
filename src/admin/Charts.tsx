import { useState, useId } from 'react';
import type { ReactNode, MouseEvent } from 'react';
import { Select } from '../components/forms/Select';
import { Card, CardHeader } from '../components/core/Card';

// ─── Layout constants (viewBox units) ─────────────────────────────────────────
const W = 520;
const PL = 44;   // left — Y-axis labels
const PR = 10;   // right
const PT = 10;   // top
const PB = 26;   // bottom — X-axis labels
const CW = W - PL - PR;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtVal(v: number): string {
  if (Math.abs(v) >= 10000) return `${(v / 1000).toFixed(0)}k`;
  if (Math.abs(v) >= 1000) return `${(v / 1000).toFixed(1)}k`;
  return v % 1 === 0 ? String(Math.round(v)) : v.toFixed(1);
}

function genDateLabels(n: number): string[] {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (n - 1 - i));
    return `${d.getMonth() + 1}/${d.getDate()}`;
  });
}

function evenIndices(n: number, count = 5): number[] {
  const c = Math.min(count, n);
  return Array.from({ length: c }, (_, i) => Math.round(i * (n - 1) / (c - 1)));
}

function buildPts(data: number[], height: number): [number, number][] {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const ch = height - PT - PB;
  const step = data.length > 1 ? CW / (data.length - 1) : 0;
  return data.map((v, i) => [
    PL + i * step,
    PT + (1 - (v - min) / range) * ch,
  ]);
}

function smooth(pts: [number, number][]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`;
  }
  return d;
}

function toSvgX(e: MouseEvent<SVGSVGElement>): number {
  const r = e.currentTarget.getBoundingClientRect();
  return ((e.clientX - r.left) / r.width) * W;
}

function nearestIdx(svgX: number, n: number): number {
  const step = n > 1 ? CW / (n - 1) : 0;
  return Math.max(0, Math.min(n - 1, Math.round((svgX - PL) / step)));
}

// ─── Shared: Y-axis + X-axis + gridlines ──────────────────────────────────────
function Axes({ data, height, xLabels, yMin }: {
  data: number[]; height: number; xLabels: string[]; yMin?: number;
}) {
  const max = Math.max(...data);
  const min = yMin ?? Math.min(...data);
  const range = max - min || 1;
  const ch = height - PT - PB;
  const ticks = [0, 1 / 3, 2 / 3, 1];
  const step = data.length > 1 ? CW / (data.length - 1) : 0;

  return (
    <>
      {ticks.map((t, i) => {
        const y = PT + (1 - t) * ch;
        return (
          <g key={i}>
            <line x1={PL} x2={W - PR} y1={y} y2={y}
              stroke="var(--chart-grid)" strokeWidth={1} />
            <text x={PL - 6} y={y} textAnchor="end" dominantBaseline="middle"
              fontSize={10} fontFamily="var(--font-sans)" fill="var(--text-subtle)">
              {fmtVal(min + t * range)}
            </text>
          </g>
        );
      })}
      {evenIndices(data.length).map(i => (
        <text key={i}
          x={PL + i * step}
          y={height - PB + 15}
          textAnchor="middle"
          fontSize={10}
          fontFamily="var(--font-sans)"
          fill="var(--text-subtle)"
        >
          {xLabels[i]}
        </text>
      ))}
    </>
  );
}

// ─── Tooltip ──────────────────────────────────────────────────────────────────
function Tooltip({ px, py, height, label, value, color, fid }: {
  px: number; py: number; height: number;
  label: string; value: string; color: string; fid: string;
}) {
  const ch = height - PT - PB;
  const tw = 96, th = 44, tr = 5;
  const tx = Math.min(Math.max(px - tw / 2, PL + 2), W - PR - tw - 2);
  const ty = py - th - 10 < PT ? py + 10 : py - th - 10;

  return (
    <g pointerEvents="none">
      <line x1={px} x2={px} y1={PT} y2={PT + ch}
        stroke="var(--text-subtle)" strokeWidth={1} strokeDasharray="3 3" opacity={0.4} />
      <rect x={tx} y={ty} width={tw} height={th} rx={tr}
        fill="white" stroke="var(--border-soft)" strokeWidth={1}
        filter={`url(#${fid})`} />
      <text x={tx + tw / 2} y={ty + 14} textAnchor="middle"
        fontSize={9.5} fontFamily="var(--font-sans)" fill="var(--text-subtle)">
        {label}
      </text>
      <circle cx={tx + 13} cy={ty + 31} r={3} fill={color} />
      <text x={tx + 22} y={ty + 35} fontSize={11} fontFamily="var(--font-sans)"
        fill="var(--text-strong)" fontWeight={600}>
        {value}
      </text>
    </g>
  );
}

function ShadowFilter({ id }: { id: string }) {
  return (
    <filter id={id} x="-20%" y="-30%" width="140%" height="160%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity={0.09} />
    </filter>
  );
}

// ─── ChartProps ───────────────────────────────────────────────────────────────
interface ChartProps {
  data: number[];
  height?: number;
  color?: string;
  labels?: string[];
}

// ─── LineChart ────────────────────────────────────────────────────────────────
export function LineChart({ data, height = 180, color = 'var(--chart-1)', labels }: ChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const rawId = useId();
  const fid = `lf${rawId.replace(/:/g, '')}`;

  if (!data.length) return <div style={{ height }} />;

  const pts = buildPts(data, height);
  const xLabels = labels ?? genDateLabels(data.length);
  const hp = hoverIdx !== null ? pts[hoverIdx] : null;

  return (
    <svg viewBox={`0 0 ${W} ${height}`} width="100%" height={height}
      preserveAspectRatio="none" style={{ display: 'block', cursor: 'crosshair' }}
      onMouseMove={e => setHoverIdx(nearestIdx(toSvgX(e), data.length))}
      onMouseLeave={() => setHoverIdx(null)}
    >
      <defs><ShadowFilter id={fid} /></defs>

      <Axes data={data} height={height} xLabels={xLabels} />

      <path d={smooth(pts)} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" />

      {hoverIdx === null && pts.length > 0 && (
        <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]}
          r={4} fill={color} stroke="#fff" strokeWidth={2} />
      )}

      {hp && <circle cx={hp[0]} cy={hp[1]} r={4.5} fill={color} stroke="#fff" strokeWidth={2} />}

      {hp && hoverIdx !== null && (
        <Tooltip px={hp[0]} py={hp[1]} height={height}
          label={xLabels[hoverIdx]} value={fmtVal(data[hoverIdx])}
          color={color} fid={fid} />
      )}
    </svg>
  );
}

// ─── AreaChart ────────────────────────────────────────────────────────────────
export function AreaChart({ data, height = 180, color = 'var(--chart-1)', labels }: ChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const rawId = useId();
  const gid = `ag${rawId.replace(/:/g, '')}`;
  const fid = `af${rawId.replace(/:/g, '')}`;

  if (!data.length) return <div style={{ height }} />;

  const pts = buildPts(data, height);
  const line = smooth(pts);
  const areaClose = `L ${pts[pts.length - 1][0]} ${height - PB} L ${pts[0][0]} ${height - PB} Z`;
  const xLabels = labels ?? genDateLabels(data.length);
  const hp = hoverIdx !== null ? pts[hoverIdx] : null;

  return (
    <svg viewBox={`0 0 ${W} ${height}`} width="100%" height={height}
      preserveAspectRatio="none" style={{ display: 'block', cursor: 'crosshair' }}
      onMouseMove={e => setHoverIdx(nearestIdx(toSvgX(e), data.length))}
      onMouseLeave={() => setHoverIdx(null)}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.28} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <ShadowFilter id={fid} />
      </defs>

      <Axes data={data} height={height} xLabels={xLabels} />

      <path d={`${line} ${areaClose}`} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={2.5} />

      {hp && <circle cx={hp[0]} cy={hp[1]} r={4.5} fill={color} stroke="#fff" strokeWidth={2} />}

      {hp && hoverIdx !== null && (
        <Tooltip px={hp[0]} py={hp[1]} height={height}
          label={xLabels[hoverIdx]} value={fmtVal(data[hoverIdx])}
          color={color} fid={fid} />
      )}
    </svg>
  );
}

// ─── BarChart ─────────────────────────────────────────────────────────────────
export function BarChart({ data, height = 180, color = 'var(--chart-1)', labels }: ChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const rawId = useId();
  const fid = `bf${rawId.replace(/:/g, '')}`;

  if (!data.length) return <div style={{ height }} />;

  const max = Math.max(...data);
  const gap = 5;
  const slotW = CW / data.length;
  const bw = slotW - gap;
  const ch = height - PT - PB;
  const xLabels = labels ?? genDateLabels(data.length);

  const handleMouseMove = (e: MouseEvent<SVGSVGElement>) => {
    const relX = toSvgX(e) - PL;
    const idx = Math.floor(relX / slotW);
    const barOffset = relX - idx * slotW;
    if (idx >= 0 && idx < data.length && barOffset >= 0 && barOffset <= bw) {
      setHoverIdx(idx);
    } else {
      setHoverIdx(null);
    }
  };

  // Y-axis ticks for bar chart (0 → max)
  const yTicks = [0, 1 / 3, 2 / 3, 1];

  return (
    <svg viewBox={`0 0 ${W} ${height}`} width="100%" height={height}
      preserveAspectRatio="none" style={{ display: 'block', cursor: 'crosshair' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoverIdx(null)}
    >
      <defs><ShadowFilter id={fid} /></defs>

      {/* Grid + Y-axis */}
      {yTicks.map((t, i) => {
        const y = PT + (1 - t) * ch;
        return (
          <g key={i}>
            <line x1={PL} x2={W - PR} y1={y} y2={y}
              stroke="var(--chart-grid)" strokeWidth={1} />
            <text x={PL - 6} y={y} textAnchor="end" dominantBaseline="middle"
              fontSize={10} fontFamily="var(--font-sans)" fill="var(--text-subtle)">
              {fmtVal(t * max)}
            </text>
          </g>
        );
      })}

      {/* X-axis */}
      {evenIndices(data.length).map(i => (
        <text key={i}
          x={PL + i * slotW + bw / 2}
          y={height - PB + 15}
          textAnchor="middle"
          fontSize={10}
          fontFamily="var(--font-sans)"
          fill="var(--text-subtle)"
        >
          {xLabels[i]}
        </text>
      ))}

      {/* Bars */}
      {data.map((v, i) => {
        const bh = (v / max) * ch;
        return (
          <rect key={i}
            x={PL + i * slotW} y={PT + ch - bh}
            width={bw} height={bh}
            rx={3} fill={color} opacity={hoverIdx === i ? 1 : 0.55}
          />
        );
      })}

      {/* Tooltip */}
      {hoverIdx !== null && (() => {
        const i = hoverIdx;
        const bh = (data[i] / max) * ch;
        return (
          <Tooltip
            px={PL + i * slotW + bw / 2}
            py={PT + ch - bh}
            height={height}
            label={xLabels[i]}
            value={fmtVal(data[i])}
            color={color}
            fid={fid}
          />
        );
      })()}
    </svg>
  );
}

// ─── Donut ────────────────────────────────────────────────────────────────────
interface DonutSegment { value: number; color: string }

export function Donut({ segments, size = 150 }: { segments: DonutSegment[]; size?: number }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = size / 2 - 12, cx = size / 2, cy = size / 2, C = 2 * Math.PI * r;
  // Cumulative fraction preceding each segment (computed without mutation).
  const offsets = segments.map((_, i) =>
    segments.slice(0, i).reduce((a, s) => a + s.value / total, 0),
  );
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--slate-100)" strokeWidth={16} />
      {segments.map((s, i) => {
        const frac = s.value / total;
        return (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={16}
            strokeDasharray={`${frac * C} ${C}`} strokeDashoffset={-offsets[i] * C}
            transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="butt" />
        );
      })}
    </svg>
  );
}

// ─── ChartCard ────────────────────────────────────────────────────────────────
interface ChartCardProps { title: string; children: ReactNode }

export function ChartCard({ title, children }: ChartCardProps) {
  return (
    <Card padding="md">
      <CardHeader
        title={title}
        action={<Select size="sm" options={['Last 30 days', 'Last 7 days', 'This year']} />}
      />
      {children}
    </Card>
  );
}
