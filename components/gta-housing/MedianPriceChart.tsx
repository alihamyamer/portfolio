'use client';

import { useMemo, useRef, useState } from 'react';
import {
  EvaluatedMonth,
  MarketVerdict,
  VERDICT_META,
  formatCompactCurrency,
  formatCurrency,
  formatMonthLabel,
} from '@/lib/gtaHousingModel';

interface MedianPriceChartProps {
  data: EvaluatedMonth[];
  regionLabel: string;
  propertyLabel: string;
}

const CHART_WIDTH = 880;
const CHART_HEIGHT = 340;
const PAD = { top: 24, right: 58, bottom: 38, left: 66 };
const PLOT_W = CHART_WIDTH - PAD.left - PAD.right;
const PLOT_H = CHART_HEIGHT - PAD.top - PAD.bottom;

const DOT_COLORS: Record<MarketVerdict, string> = {
  buy: '#2D5A43',
  selective: '#2B5B6C',
  hold: '#B4532A',
};

const BADGE_CLASSES: Record<MarketVerdict, string> = {
  buy: 'bg-forest-soft text-forest border-forest-border',
  selective: 'bg-slatewater-soft text-slatewater border-slatewater-border',
  hold: 'bg-terracotta-soft text-terracotta border-terracotta-border',
};

export default function MedianPriceChart({
  data,
  regionLabel,
  propertyLabel,
}: MedianPriceChartProps) {
  const [showMovingAvg, setShowMovingAvg] = useState(true);
  const [showRateOverlay, setShowRateOverlay] = useState(true);
  const [showRegimeBands, setShowRegimeBands] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const metrics = useMemo(() => {
    if (data.length === 0) return null;

    const prices = data.flatMap((d) => (showMovingAvg ? [d.medianPrice, d.ma12] : [d.medianPrice]));
    const rawMinPrice = Math.min(...prices);
    const rawMaxPrice = Math.max(...prices);
    const pricePadding = Math.max(30000, (rawMaxPrice - rawMinPrice) * 0.14);
    const minPrice = Math.floor((rawMinPrice - pricePadding) / 25000) * 25000;
    const maxPrice = Math.ceil((rawMaxPrice + pricePadding) / 25000) * 25000;

    const rates = data.map((d) => d.effectiveMortgageRate);
    const minRate = Math.max(0, Math.floor((Math.min(...rates) - 0.5) * 2) / 2);
    const maxRate = Math.ceil((Math.max(...rates) + 0.5) * 2) / 2;

    const xForIndex = (i: number) =>
      data.length <= 1
        ? PAD.left + PLOT_W / 2
        : PAD.left + (i / (data.length - 1)) * PLOT_W;

    const yForPrice = (price: number) =>
      PAD.top + PLOT_H - ((price - minPrice) / Math.max(1, maxPrice - minPrice)) * PLOT_H;

    const yForRate = (rate: number) =>
      PAD.top + PLOT_H - ((rate - minRate) / Math.max(0.1, maxRate - minRate)) * PLOT_H;

    const pricePath = data
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xForIndex(i).toFixed(1)} ${yForPrice(d.medianPrice).toFixed(1)}`)
      .join(' ');

    const areaPath =
      data.length > 1
        ? `${pricePath} L ${xForIndex(data.length - 1).toFixed(1)} ${(PAD.top + PLOT_H).toFixed(1)} L ${xForIndex(0).toFixed(1)} ${(PAD.top + PLOT_H).toFixed(1)} Z`
        : '';

    const maPath = data
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xForIndex(i).toFixed(1)} ${yForPrice(d.ma12).toFixed(1)}`)
      .join(' ');

    const ratePath = data
      .map(
        (d, i) =>
          `${i === 0 ? 'M' : 'L'} ${xForIndex(i).toFixed(1)} ${yForRate(d.effectiveMortgageRate).toFixed(1)}`
      )
      .join(' ');

    // Price Y-axis ticks (5 ticks)
    const priceTicks = Array.from({ length: 5 }, (_, idx) => {
      const val = minPrice + ((maxPrice - minPrice) * idx) / 4;
      return { value: val, y: yForPrice(val) };
    });

    // Rate Y-axis ticks (5 ticks)
    const rateTicks = Array.from({ length: 5 }, (_, idx) => {
      const val = minRate + ((maxRate - minRate) * idx) / 4;
      return { value: val, y: yForRate(val) };
    });

    // X-axis ticks (up to ~7 evenly spaced labels)
    const desiredTicks = Math.min(7, data.length);
    const xTicks: { idx: number; x: number; label: string }[] = [];
    for (let t = 0; t < desiredTicks; t++) {
      const idx =
        desiredTicks === 1
          ? 0
          : Math.round((t * (data.length - 1)) / (desiredTicks - 1));
      xTicks.push({
        idx,
        x: xForIndex(idx),
        label: formatMonthLabel(data[idx].date, 'short'),
      });
    }

    // Group consecutive buy / hold months into continuous shaded bands
    const bands: { startIdx: number; endIdx: number; verdict: 'buy' | 'hold' }[] = [];
    let currentBand: { startIdx: number; endIdx: number; verdict: 'buy' | 'hold' } | null = null;

    data.forEach((d, idx) => {
      if (d.verdict === 'buy' || d.verdict === 'hold') {
        if (currentBand && currentBand.verdict === d.verdict) {
          currentBand.endIdx = idx;
        } else {
          if (currentBand) bands.push(currentBand);
          currentBand = { startIdx: idx, endIdx: idx, verdict: d.verdict };
        }
      } else if (currentBand) {
        bands.push(currentBand);
        currentBand = null;
      }
    });
    if (currentBand) bands.push(currentBand);

    const stepWidth = data.length > 1 ? PLOT_W / (data.length - 1) : PLOT_W;

    return {
      xForIndex,
      yForPrice,
      yForRate,
      pricePath,
      areaPath,
      maPath,
      ratePath,
      priceTicks,
      rateTicks,
      xTicks,
      bands,
      stepWidth,
    };
  }, [data, showMovingAvg]);

  const handlePointerPosition = (clientX: number) => {
    if (!svgRef.current || data.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * CHART_WIDTH;
    const clampedX = Math.max(PAD.left, Math.min(PAD.left + PLOT_W, relX));
    const ratio = (clampedX - PAD.left) / PLOT_W;
    const idx = Math.round(ratio * (data.length - 1));
    setHoveredIdx(Math.max(0, Math.min(data.length - 1, idx)));
  };

  if (!metrics) return null;

  const activePoint = hoveredIdx !== null ? data[hoveredIdx] : null;
  const activeX = hoveredIdx !== null ? metrics.xForIndex(hoveredIdx) : 0;
  const activeY = activePoint ? metrics.yForPrice(activePoint.medianPrice) : 0;
  const activeRateY = activePoint ? metrics.yForRate(activePoint.effectiveMortgageRate) : 0;
  const tooltipOnLeft = hoveredIdx !== null && hoveredIdx > data.length * 0.56;

  return (
    <section
      aria-label="Historical median home price and market timing signal chart"
      className="bg-paper-card rounded-2xl border border-paper-border p-5 sm:p-6 shadow-editorial"
    >
      {/* Chart Header + Overlay Toggles */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            Historical Price &amp; Signal Timeline
          </span>
          <h3 className="font-serif text-2xl font-medium text-ink tracking-tight mt-0.5">
            {regionLabel} — {propertyLabel}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRegimeBands((v) => !v)}
            aria-pressed={showRegimeBands}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border transition-colors cursor-pointer ${
              showRegimeBands
                ? 'bg-forest-soft text-forest border-forest-border'
                : 'bg-paper-subtle text-ink-muted border-paper-border hover:text-ink'
            }`}
          >
            <span className="w-2 h-2 rounded-sm bg-forest/70" />
            Buy/Hold Bands
          </button>

          <button
            type="button"
            onClick={() => setShowMovingAvg((v) => !v)}
            aria-pressed={showMovingAvg}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border transition-colors cursor-pointer ${
              showMovingAvg
                ? 'bg-paper-subtle text-ink border-ink-muted'
                : 'bg-paper-subtle text-ink-muted border-paper-border hover:text-ink'
            }`}
          >
            <span className="w-3 border-t border-dashed border-ink-secondary" />
            12m Avg
          </button>

          <button
            type="button"
            onClick={() => setShowRateOverlay((v) => !v)}
            aria-pressed={showRateOverlay}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border transition-colors cursor-pointer ${
              showRateOverlay
                ? 'bg-slatewater-soft text-slatewater border-slatewater-border'
                : 'bg-paper-subtle text-ink-muted border-paper-border hover:text-ink'
            }`}
          >
            <span className="w-3 border-t-2 border-slatewater" />
            5-Yr Rate
          </button>
        </div>
      </div>

      {/* Interactive SVG Container */}
      <div className="relative select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="w-full h-auto overflow-visible touch-pan-y"
          role="img"
          aria-label={`Line chart of ${regionLabel} ${propertyLabel} median home prices with historical Buy and Hold market signal shading`}
          onMouseMove={(e) => handlePointerPosition(e.clientX)}
          onMouseLeave={() => setHoveredIdx(null)}
          onTouchMove={(e) => {
            if (e.touches[0]) handlePointerPosition(e.touches[0].clientX);
          }}
          onTouchEnd={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="gtaPriceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1C1917" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#1C1917" stopOpacity="0.005" />
            </linearGradient>
          </defs>

          {/* Historical Buy / Hold Regime Shading */}
          {showRegimeBands &&
            metrics.bands.map((band) => {
              const rawStart = metrics.xForIndex(band.startIdx) - metrics.stepWidth * 0.5;
              const rawEnd = metrics.xForIndex(band.endIdx) + metrics.stepWidth * 0.5;
              const x1 = Math.max(PAD.left, rawStart);
              const x2 = Math.min(PAD.left + PLOT_W, rawEnd);
              return (
                <rect
                  key={`${band.verdict}-${band.startIdx}`}
                  x={x1}
                  y={PAD.top}
                  width={Math.max(2, x2 - x1)}
                  height={PLOT_H}
                  fill={band.verdict === 'buy' ? '#2D5A43' : '#B4532A'}
                  fillOpacity={0.085}
                />
              );
            })}

          {/* Horizontal Gridlines + Left Price Labels */}
          {metrics.priceTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={PAD.left}
                x2={PAD.left + PLOT_W}
                y1={tick.y}
                y2={tick.y}
                stroke="#E2D9C9"
                strokeWidth="1"
                strokeDasharray={i === 0 ? undefined : '3 3'}
              />
              <text
                x={PAD.left - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-ink-muted font-mono text-[10px]"
              >
                {formatCompactCurrency(tick.value)}
              </text>
            </g>
          ))}

          {/* Right Rate Axis Labels */}
          {showRateOverlay &&
            metrics.rateTicks.map((tick, i) => (
              <text
                key={i}
                x={PAD.left + PLOT_W + 10}
                y={tick.y + 4}
                textAnchor="start"
                className="fill-slatewater font-mono text-[10px]"
              >
                {tick.value.toFixed(1)}%
              </text>
            ))}

          {/* X-Axis Labels */}
          {metrics.xTicks.map((tick) => (
            <text
              key={tick.idx}
              x={tick.x}
              y={CHART_HEIGHT - 10}
              textAnchor="middle"
              className="fill-ink-muted font-mono text-[10px]"
            >
              {tick.label}
            </text>
          ))}

          {/* Area under Median Price */}
          {metrics.areaPath && <path d={metrics.areaPath} fill="url(#gtaPriceFill)" />}

          {/* 12-Month Moving Average */}
          {showMovingAvg && (
            <path
              d={metrics.maPath}
              fill="none"
              stroke="#8A8177"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          )}

          {/* 5-Year Mortgage Rate Overlay */}
          {showRateOverlay && (
            <path
              d={metrics.ratePath}
              fill="none"
              stroke="#2B5B6C"
              strokeWidth="1.75"
              strokeOpacity="0.85"
            />
          )}

          {/* Primary Median Price Series */}
          <path
            d={metrics.pricePath}
            fill="none"
            stroke="#1C1917"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Latest Month Endpoint Dot */}
          {data.length > 0 && hoveredIdx === null && (
            <circle
              cx={metrics.xForIndex(data.length - 1)}
              cy={metrics.yForPrice(data[data.length - 1].medianPrice)}
              r="4.5"
              fill={DOT_COLORS[data[data.length - 1].verdict]}
              stroke="#FFFDF9"
              strokeWidth="2"
            />
          )}

          {/* Hover Crosshair & Active Markers */}
          {activePoint && (
            <g>
              <line
                x1={activeX}
                x2={activeX}
                y1={PAD.top}
                y2={PAD.top + PLOT_H}
                stroke="#8A8177"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              {showRateOverlay && (
                <circle
                  cx={activeX}
                  cy={activeRateY}
                  r="4"
                  fill="#2B5B6C"
                  stroke="#FFFDF9"
                  strokeWidth="1.75"
                />
              )}
              <circle
                cx={activeX}
                cy={activeY}
                r="5.5"
                fill={DOT_COLORS[activePoint.verdict]}
                stroke="#FFFDF9"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>

        {/* Floating Editorial Tooltip */}
        {activePoint && (
          <div
            className={`pointer-events-none absolute top-3 z-20 w-60 rounded-xl bg-paper-card/95 backdrop-blur-sm border border-paper-border p-3.5 shadow-editorial-hover ${
              tooltipOnLeft ? 'left-3 sm:left-16' : 'right-3 sm:right-16'
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-paper-muted/70">
              <span className="font-mono text-xs font-medium text-ink">
                {formatMonthLabel(activePoint.date, 'short')}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full border font-mono text-[10px] uppercase tracking-wider ${
                  BADGE_CLASSES[activePoint.verdict]
                }`}
              >
                {VERDICT_META[activePoint.verdict].shortLabel} · {activePoint.compositeScore}
              </span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-muted">Median Price</span>
                <span className="font-mono font-medium text-ink tabular-nums">
                  {formatCurrency(activePoint.medianPrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">YoY Change</span>
                <span className="font-mono text-ink-secondary tabular-nums">
                  {activePoint.yoyChangePct !== null
                    ? `${activePoint.yoyChangePct > 0 ? '+' : ''}${activePoint.yoyChangePct.toFixed(1)}%`
                    : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">SNLR / MOI</span>
                <span className="font-mono text-ink-secondary tabular-nums">
                  {activePoint.snlr.toFixed(1)}% / {activePoint.moi.toFixed(1)} mo
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">5-Yr Rate / Payment</span>
                <span className="font-mono text-slatewater tabular-nums">
                  {activePoint.effectiveMortgageRate.toFixed(2)}% ·{' '}
                  {formatCurrency(activePoint.monthlyPayment)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legend Footer */}
      <div className="mt-4 pt-3 border-t border-paper-muted/70 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-ink-muted">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-ink rounded-full" />
            Median Price (CAD)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-forest/20 border border-forest-border" />
            Buy Window (65+)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-terracotta/20 border border-terracotta-border" />
            Hold / Do Not Enter (&lt;40)
          </span>
        </div>
        <span>Hover or scrub chart to inspect monthly signals</span>
      </div>
    </section>
  );
}
