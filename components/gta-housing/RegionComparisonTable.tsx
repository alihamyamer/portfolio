'use client';

import { GtaRegionId } from '@/data/gtaHousing';
import {
  MarketVerdict,
  RegionComparisonRow,
  VERDICT_META,
  formatCurrency,
} from '@/lib/gtaHousingModel';

interface RegionComparisonTableProps {
  rows: RegionComparisonRow[];
  activeRegion: GtaRegionId;
  propertyLabel: string;
  onSelectRegion: (region: GtaRegionId) => void;
}

const VERDICT_BADGE: Record<MarketVerdict, string> = {
  buy: 'bg-forest-soft text-forest border-forest-border',
  selective: 'bg-slatewater-soft text-slatewater border-slatewater-border',
  hold: 'bg-terracotta-soft text-terracotta border-terracotta-border',
};

export default function RegionComparisonTable({
  rows,
  activeRegion,
  propertyLabel,
  onSelectRegion,
}: RegionComparisonTableProps) {
  return (
    <section
      aria-label="GTA sub-region market comparison"
      className="bg-paper-card rounded-2xl border border-paper-border p-5 sm:p-6 shadow-editorial flex flex-col justify-between"
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Cross-Region Snapshot
            </span>
            <h3 className="font-serif text-2xl font-medium text-ink tracking-tight mt-0.5">
              GTA Regions ({propertyLabel})
            </h3>
          </div>
          <span className="font-mono text-[11px] text-ink-muted">
            Click a row to inspect
          </span>
        </div>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-paper-border font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                <th className="py-2.5 pr-3 font-medium">Region</th>
                <th className="py-2.5 px-2 font-medium text-right">Median</th>
                <th className="py-2.5 px-2 font-medium text-right hidden sm:table-cell">YoY</th>
                <th className="py-2.5 px-2 font-medium text-right">SNLR</th>
                <th className="py-2.5 px-2 font-medium text-right hidden sm:table-cell">MOI</th>
                <th className="py-2.5 pl-2 font-medium text-right">Signal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-muted/70 text-sm">
              {rows.map((row) => {
                const isSelected = row.regionId === activeRegion;
                return (
                  <tr
                    key={row.regionId}
                    onClick={() => onSelectRegion(row.regionId)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectRegion(row.regionId);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSelected}
                    className={`cursor-pointer transition-colors focus:outline-none focus:bg-paper-subtle ${
                      isSelected
                        ? 'bg-terracotta-soft/60'
                        : 'hover:bg-paper-subtle/70'
                    }`}
                  >
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isSelected ? 'bg-terracotta' : 'bg-paper-border'
                          }`}
                        />
                        <div>
                          <div className="font-medium text-ink text-xs sm:text-sm">
                            {row.shortLabel}
                          </div>
                          <div className="font-mono text-[10px] text-ink-muted">
                            {row.drawdownFromPeakPct <= -0.5
                              ? `${row.drawdownFromPeakPct}% off peak`
                              : 'At peak'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-2 text-right font-mono text-xs sm:text-sm text-ink tabular-nums">
                      {formatCurrency(row.medianPrice)}
                    </td>
                    <td className="py-3.5 px-2 text-right font-mono text-xs text-ink-secondary tabular-nums hidden sm:table-cell">
                      {row.yoyChangePct !== null
                        ? `${row.yoyChangePct > 0 ? '+' : ''}${row.yoyChangePct.toFixed(1)}%`
                        : '—'}
                    </td>
                    <td className="py-3.5 px-2 text-right font-mono text-xs text-ink-secondary tabular-nums">
                      {row.snlr.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-2 text-right font-mono text-xs text-ink-secondary tabular-nums hidden sm:table-cell">
                      {row.moi.toFixed(1)}m
                    </td>
                    <td className="py-3.5 pl-2 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[10px] uppercase tracking-wider tabular-nums whitespace-nowrap ${
                          VERDICT_BADGE[row.verdict]
                        }`}
                      >
                        <span>{VERDICT_META[row.verdict].shortLabel}</span>
                        <span className="opacity-80">{row.compositeScore}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-paper-muted/70 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <span>SNLR: Sales-to-New-Listings Ratio &middot; MOI: Months of Inventory</span>
        <span className="font-mono text-[11px] text-ink-secondary">
          5 GTA zones tracked
        </span>
      </div>
    </section>
  );
}
