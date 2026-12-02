'use client';

import {
  BacktestSummary,
  formatMonthLabel,
} from '@/lib/gtaHousingModel';

interface MethodologySectionProps {
  backtest: BacktestSummary;
  regionLabel: string;
  propertyLabel: string;
}

export default function MethodologySection({
  backtest,
  regionLabel,
  propertyLabel,
}: MethodologySectionProps) {
  return (
    <section
      aria-label="Analytics case study methodology and historical backtest"
      className="bg-paper-card rounded-2xl border border-paper-border p-6 sm:p-8 shadow-editorial"
    >
      <div className="max-w-3xl mb-7">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-terracotta">
          Case Study &amp; Methodology
        </span>
        <h3 className="font-serif text-3xl font-medium text-ink tracking-tight mt-1 mb-3">
          How the Buy vs. Wait Signal Works
        </h3>
        <p className="text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
          Headline median prices alone are a lagging indicator — buying during a low-rate
          bidding frenzy can lock in negative equity even if rates look attractive, while
          waiting indefinitely during a supply surge can miss peak negotiating leverage. This
          model combines four point-in-time housing and macro indicators into a single
          transparent entry score without lookahead bias.
        </p>
      </div>

      {/* Historical Backtest Summary */}
      <div className="rounded-xl bg-paper-subtle/75 border border-paper-border p-5 mb-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Historical Signal Backtest ({regionLabel} · {propertyLabel})
            </span>
            <h4 className="font-serif text-xl font-medium text-ink mt-0.5">
              Average 12-Month Forward Price Change by Regime
            </h4>
          </div>
          <span className="font-mono text-xs text-ink-muted">
            {backtest.totalEvaluatedMonths} monthly windows (2019–2025)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Buy Regime */}
          <div className="rounded-xl bg-paper-card border border-forest-border p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-forest">
                Good Time to Buy (65+)
              </span>
              <span className="font-mono text-[11px] text-ink-muted">
                {backtest.buy.monthsCount} mo
              </span>
            </div>
            <div className="font-serif text-2xl font-medium text-forest tabular-nums">
              {backtest.buy.avgForward12mPct !== null
                ? `${backtest.buy.avgForward12mPct > 0 ? '+' : ''}${backtest.buy.avgForward12mPct.toFixed(1)}%`
                : 'N/A'}
            </div>
            <p className="font-mono text-[11px] text-ink-muted mt-1">
              {backtest.buy.avgSnlr !== null
                ? `Avg SNLR ${backtest.buy.avgSnlr}% · Buyer leverage`
                : 'No historical months in this band'}
            </p>
          </div>

          {/* Selective Regime */}
          <div className="rounded-xl bg-paper-card border border-slatewater-border p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slatewater">
                Selective / Watch (40–64)
              </span>
              <span className="font-mono text-[11px] text-ink-muted">
                {backtest.selective.monthsCount} mo
              </span>
            </div>
            <div className="font-serif text-2xl font-medium text-slatewater tabular-nums">
              {backtest.selective.avgForward12mPct !== null
                ? `${backtest.selective.avgForward12mPct > 0 ? '+' : ''}${backtest.selective.avgForward12mPct.toFixed(1)}%`
                : 'N/A'}
            </div>
            <p className="font-mono text-[11px] text-ink-muted mt-1">
              {backtest.selective.avgSnlr !== null
                ? `Avg SNLR ${backtest.selective.avgSnlr}% · Balanced supply`
                : 'No historical months in this band'}
            </p>
          </div>

          {/* Hold Regime */}
          <div className="rounded-xl bg-paper-card border border-terracotta-border p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-terracotta">
                Hold / Do Not Enter (&lt;40)
              </span>
              <span className="font-mono text-[11px] text-ink-muted">
                {backtest.hold.monthsCount} mo
              </span>
            </div>
            <div className="font-serif text-2xl font-medium text-terracotta tabular-nums">
              {backtest.hold.avgForward12mPct !== null
                ? `${backtest.hold.avgForward12mPct > 0 ? '+' : ''}${backtest.hold.avgForward12mPct.toFixed(1)}%`
                : 'N/A'}
            </div>
            <p className="font-mono text-[11px] text-ink-muted mt-1">
              {backtest.hold.avgSnlr !== null
                ? `Avg SNLR ${backtest.hold.avgSnlr}% · Stretched / seller-led`
                : 'No historical months in this band'}
            </p>
          </div>
        </div>

        <p className="text-xs text-ink-secondary leading-relaxed">
          <strong className="font-medium text-ink">Cycle Stress Check:</strong> During the
          2021–2022 surge, the model flagged an overheated{' '}
          <span className="text-terracotta font-medium">Hold / Do Not Enter</span> warning
          {backtest.peakWarningDate
            ? ` by ${formatMonthLabel(backtest.peakWarningDate, 'long')} (score ${backtest.peakWarningScore}/100)`
            : ''}{' '}
          ahead of a{' '}
          <span className="font-mono text-ink">
            {backtest.peakToTroughDrawdownPct.toFixed(1)}%
          </span>{' '}
          peak-to-trough median price pullback as Bank of Canada policy rates climbed from
          0.25% to 5.00%.
        </p>
      </div>

      {/* Editorial 3-Column Technical Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-ink-secondary leading-relaxed">
        <div>
          <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-ink mb-2">
            01 · Data Framing
          </h4>
          <p>
            Monthly time-series spans Jan 2019 – Nov 2026 across 5 GTA sub-regions and 4
            property segments, modeled on TRREB Market Watch metrics (median price, SNLR,
            months of inventory) paired with Bank of Canada overnight and 5-year fixed
            mortgage benchmark cycles.
          </p>
        </div>

        <div>
          <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-ink mb-2">
            02 · Scoring &amp; Thresholds
          </h4>
          <p>
            Every month is scored strictly on trailing data: Valuation vs. 24-month trend &amp;
            peak (30%), TRREB SNLR &amp; MOI leverage (30%), semi-annual compounded mortgage
            affordability &amp; 6-month rate momentum (25%), and 3-month price stabilization
            (15%) to filter out falling-knife drawdowns.
          </p>
        </div>

        <div>
          <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-ink mb-2">
            03 · Scope &amp; Disclaimer
          </h4>
          <p>
            Built as an analytical portfolio showcase using a curated historical benchmark
            dataset rather than live MLS feeds. Real-world home purchases depend on personal
            income stability, holding horizon, and neighborhood micro-markets; this tool is
            informational and not financial advice.
          </p>
        </div>
      </div>
    </section>
  );
}
