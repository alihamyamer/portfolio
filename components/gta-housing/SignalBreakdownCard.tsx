'use client';

import { MarketVerdict, PillarScore, VERDICT_META } from '@/lib/gtaHousingModel';

interface SignalBreakdownCardProps {
  pillars: PillarScore[];
  compositeScore: number;
}

const STATUS_STYLES: Record<
  MarketVerdict,
  {
    bar: string;
    pill: string;
    scoreText: string;
  }
> = {
  buy: {
    bar: 'bg-forest',
    pill: 'bg-forest-soft text-forest border-forest-border',
    scoreText: 'text-forest',
  },
  selective: {
    bar: 'bg-slatewater',
    pill: 'bg-slatewater-soft text-slatewater border-slatewater-border',
    scoreText: 'text-slatewater',
  },
  hold: {
    bar: 'bg-terracotta',
    pill: 'bg-terracotta-soft text-terracotta border-terracotta-border',
    scoreText: 'text-terracotta',
  },
};

export default function SignalBreakdownCard({
  pillars,
  compositeScore,
}: SignalBreakdownCardProps) {
  return (
    <section
      aria-label="Market timing score factor breakdown"
      className="bg-paper-card rounded-2xl border border-paper-border p-5 sm:p-6 shadow-editorial flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Model Decomposition
            </span>
            <h3 className="font-serif text-2xl font-medium text-ink tracking-tight mt-0.5">
              4-Pillar Signal Breakdown
            </h3>
          </div>
          <span className="font-mono text-xs text-ink-muted bg-paper-subtle border border-paper-border rounded-full px-3 py-1 tabular-nums">
            Composite {compositeScore}/100
          </span>
        </div>

        <div className="space-y-4">
          {pillars.map((pillar) => {
            const style = STATUS_STYLES[pillar.status];
            return (
              <div
                key={pillar.id}
                className="rounded-xl bg-paper-subtle/50 border border-paper-border/80 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-sm text-ink">{pillar.label}</h4>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      {Math.round(pillar.weight * 100)}% wt
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full border font-mono text-[10px] uppercase tracking-wider ${style.pill}`}
                    >
                      {VERDICT_META[pillar.status].shortLabel}
                    </span>
                    <span
                      className={`font-mono text-sm font-medium tabular-nums ${style.scoreText}`}
                    >
                      {pillar.score}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-2 rounded-full bg-paper-muted overflow-hidden mb-2.5">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${style.bar}`}
                    style={{ width: `${pillar.score}%` }}
                  />
                </div>

                <div className="font-mono text-[11px] text-ink mb-1">{pillar.reading}</div>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {pillar.rationale}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <p className="font-mono text-[11px] text-ink-muted pt-4 mt-4 border-t border-paper-muted/70">
        Weighted sum: 30% Valuation + 30% Leverage + 25% Affordability + 15% Stabilization
      </p>
    </section>
  );
}
