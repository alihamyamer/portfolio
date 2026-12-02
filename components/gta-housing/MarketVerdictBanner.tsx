'use client';

import { GtaRegionId, PropertyTypeId, getPropertyTypeMeta, getRegionMeta } from '@/data/gtaHousing';
import {
  BuyerScenario,
  EvaluatedMonth,
  MarketVerdict,
  VERDICT_META,
  buildMarketThesis,
  formatCurrency,
  formatMonthLabel,
} from '@/lib/gtaHousingModel';
import { useAnimatedNumber } from '@/lib/useAnimatedNumber';

interface MarketVerdictBannerProps {
  latest: EvaluatedMonth;
  region: GtaRegionId;
  propertyType: PropertyTypeId;
  scenario: BuyerScenario;
}

const VERDICT_STYLES: Record<
  MarketVerdict,
  {
    badge: string;
    borderAccent: string;
    scoreColor: string;
    barColor: string;
    dotColor: string;
  }
> = {
  buy: {
    badge: 'bg-forest-soft text-forest border-forest-border',
    borderAccent: 'border-forest-border',
    scoreColor: 'text-forest',
    barColor: 'bg-forest',
    dotColor: 'bg-forest',
  },
  selective: {
    badge: 'bg-slatewater-soft text-slatewater border-slatewater-border',
    borderAccent: 'border-slatewater-border',
    scoreColor: 'text-slatewater',
    barColor: 'bg-slatewater',
    dotColor: 'bg-slatewater',
  },
  hold: {
    badge: 'bg-terracotta-soft text-terracotta border-terracotta-border',
    borderAccent: 'border-terracotta-border',
    scoreColor: 'text-terracotta',
    barColor: 'bg-terracotta',
    dotColor: 'bg-terracotta',
  },
};

export default function MarketVerdictBanner({
  latest,
  region,
  propertyType,
  scenario,
}: MarketVerdictBannerProps) {
  const styles = VERDICT_STYLES[latest.verdict];
  const meta = VERDICT_META[latest.verdict];
  const regionMeta = getRegionMeta(region);
  const propMeta = getPropertyTypeMeta(propertyType);
  const thesis = buildMarketThesis(latest, region, propertyType, scenario);

  const animatedScore = Math.round(useAnimatedNumber(latest.compositeScore, 650));
  const animatedPrice = Math.round(useAnimatedNumber(latest.medianPrice, 650));
  const animatedPayment = Math.round(useAnimatedNumber(latest.monthlyPayment, 650));

  const marketRegimeText =
    latest.snlr < 40
      ? "Buyer's Market"
      : latest.snlr > 60
        ? "Seller's Market"
        : 'Balanced Market';

  return (
    <section
      aria-label="Current market timing recommendation"
      className={`bg-paper-card rounded-2xl border ${styles.borderAccent} p-6 sm:p-7 shadow-editorial`}
    >
      {/* Top Row: Verdict + Score Meter */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 pb-6 border-b border-paper-muted/80">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border font-mono text-[11px] uppercase tracking-[0.14em] font-medium ${styles.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${styles.dotColor}`} />
              {meta.actionTag}
            </span>
            <span className="font-mono text-xs text-ink-muted">
              As of {formatMonthLabel(latest.date, 'long')} &middot; {regionMeta.label} &middot;{' '}
              {propMeta.label}
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink mb-3">
            {meta.label}
          </h2>
          <p className="text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
            {thesis}
          </p>
        </div>

        {/* Composite Score Gauge */}
        <div className="lg:w-64 shrink-0 rounded-xl bg-paper-subtle/70 border border-paper-border p-4">
          <div className="flex items-baseline justify-between mb-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Entry Score
            </span>
            <span className="font-mono text-[11px] text-ink-muted">0–100 scale</span>
          </div>

          <div className="flex items-baseline gap-1.5 mb-3">
            <span
              className={`font-serif text-4xl font-medium tabular-nums tracking-tight ${styles.scoreColor}`}
            >
              {animatedScore}
            </span>
            <span className="font-mono text-xs text-ink-muted">/ 100</span>
          </div>

          {/* Segmented Threshold Track */}
          <div className="relative h-2.5 rounded-full bg-paper-muted overflow-hidden mb-2">
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${styles.barColor}`}
              style={{ width: `${latest.compositeScore}%` }}
            />
            {/* Threshold markers at 40 and 65 */}
            <span
              aria-hidden="true"
              className="absolute top-0 bottom-0 w-px bg-paper-card/90"
              style={{ left: '40%' }}
            />
            <span
              aria-hidden="true"
              className="absolute top-0 bottom-0 w-px bg-paper-card/90"
              style={{ left: '65%' }}
            />
          </div>

          <div className="flex justify-between font-mono text-[10px] text-ink-muted">
            <span>&lt;40 Hold</span>
            <span>40–64 Watch</span>
            <span>65+ Buy</span>
          </div>
        </div>
      </div>

      {/* 4 KPI Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
        <div className="rounded-xl bg-paper-subtle/50 border border-paper-border/80 p-4">
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted mb-1">
            Median Home Price
          </div>
          <div className="font-serif text-2xl font-medium text-ink tabular-nums">
            {formatCurrency(animatedPrice)}
          </div>
          <div className="font-mono text-xs text-ink-secondary mt-1">
            {latest.drawdownFromPeakPct <= -0.5
              ? `${latest.drawdownFromPeakPct}% below cycle peak`
              : 'At cycle peak'}
          </div>
        </div>

        <div className="rounded-xl bg-paper-subtle/50 border border-paper-border/80 p-4">
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted mb-1">
            Year-over-Year
          </div>
          <div
            className={`font-serif text-2xl font-medium tabular-nums ${
              latest.yoyChangePct !== null && latest.yoyChangePct < 0
                ? 'text-forest'
                : latest.yoyChangePct !== null && latest.yoyChangePct > 6
                  ? 'text-terracotta'
                  : 'text-ink'
            }`}
          >
            {latest.yoyChangePct !== null
              ? `${latest.yoyChangePct > 0 ? '+' : ''}${latest.yoyChangePct.toFixed(1)}%`
              : '—'}
          </div>
          <div className="font-mono text-xs text-ink-secondary mt-1">
            {latest.trendDeviationPct >= 0 ? '+' : ''}
            {latest.trendDeviationPct.toFixed(1)}% vs. 24-mo avg
          </div>
        </div>

        <div className="rounded-xl bg-paper-subtle/50 border border-paper-border/80 p-4">
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted mb-1">
            Market Balance
          </div>
          <div className="font-serif text-2xl font-medium text-ink tabular-nums">
            {latest.snlr.toFixed(1)}%{' '}
            <span className="font-sans text-xs font-normal text-ink-muted">SNLR</span>
          </div>
          <div className="font-mono text-xs text-ink-secondary mt-1">
            {latest.moi.toFixed(1)} mo inventory &middot; {marketRegimeText}
          </div>
        </div>

        <div className="rounded-xl bg-paper-subtle/50 border border-paper-border/80 p-4">
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted mb-1">
            Est. Monthly Mortgage
          </div>
          <div className="font-serif text-2xl font-medium text-ink tabular-nums">
            {formatCurrency(animatedPayment)}
            <span className="font-sans text-xs font-normal text-ink-muted">/mo</span>
          </div>
          <div className="font-mono text-xs text-ink-secondary mt-1">
            {latest.effectiveMortgageRate.toFixed(2)}% (5-yr) &middot; {scenario.downPaymentPct}% down
          </div>
        </div>
      </div>
    </section>
  );
}
