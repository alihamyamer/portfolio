'use client';

import { useState } from 'react';
import {
  GTA_REGIONS,
  GtaRegionId,
  PROPERTY_TYPES,
  PropertyTypeId,
  TIMEFRAMES,
  TimeframeId,
} from '@/data/gtaHousing';
import { BuyerScenario, DEFAULT_BUYER_SCENARIO } from '@/lib/gtaHousingModel';

interface FilterControlsProps {
  region: GtaRegionId;
  propertyType: PropertyTypeId;
  timeframe: TimeframeId;
  scenario: BuyerScenario;
  onRegionChange: (region: GtaRegionId) => void;
  onPropertyTypeChange: (propertyType: PropertyTypeId) => void;
  onTimeframeChange: (timeframe: TimeframeId) => void;
  onScenarioChange: (scenario: BuyerScenario) => void;
}

const DOWN_PAYMENT_OPTIONS = [10, 15, 20, 25, 30];
const RATE_SHOCK_OPTIONS = [
  { label: '-0.50%', value: -0.5 },
  { label: 'Market', value: 0 },
  { label: '+0.50%', value: 0.5 },
  { label: '+1.00%', value: 1.0 },
  { label: '+2.00%', value: 2.0 },
];

export default function FilterControls({
  region,
  propertyType,
  timeframe,
  scenario,
  onRegionChange,
  onPropertyTypeChange,
  onTimeframeChange,
  onScenarioChange,
}: FilterControlsProps) {
  const [scenarioOpen, setScenarioOpen] = useState(false);

  const isCustomScenario =
    scenario.downPaymentPct !== DEFAULT_BUYER_SCENARIO.downPaymentPct ||
    scenario.rateDeltaPct !== DEFAULT_BUYER_SCENARIO.rateDeltaPct ||
    scenario.amortizationYears !== DEFAULT_BUYER_SCENARIO.amortizationYears;

  return (
    <section
      aria-label="Market filters and buyer scenario controls"
      className="bg-paper-card rounded-2xl border border-paper-border p-4 sm:p-5 shadow-editorial"
    >
      <div className="flex flex-col gap-4">
        {/* Top Row: Region + Property Type */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* GTA Region */}
          <div className="lg:col-span-7">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted mb-2">
              GTA Sub-Region
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select GTA region">
              {GTA_REGIONS.map((item) => {
                const active = item.id === region;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onRegionChange(item.id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-ink text-paper-card'
                        : 'bg-paper-subtle text-ink-secondary border border-paper-border hover:border-ink-muted hover:text-ink'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Property Type */}
          <div className="lg:col-span-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted mb-2">
              Property Type
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select property type">
              {PROPERTY_TYPES.map((item) => {
                const active = item.id === propertyType;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPropertyTypeChange(item.id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-terracotta text-paper-card'
                        : 'bg-paper-subtle text-ink-secondary border border-paper-border hover:border-terracotta-border hover:text-ink'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Row: Timeframe + Scenario Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-paper-muted/80">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted mr-1">
              Window
            </span>
            <div
              className="inline-flex rounded-full bg-paper-subtle p-0.5 border border-paper-border"
              role="group"
              aria-label="Select chart timeframe"
            >
              {TIMEFRAMES.map((tf) => {
                const active = tf.id === timeframe;
                return (
                  <button
                    key={tf.id}
                    type="button"
                    onClick={() => onTimeframeChange(tf.id)}
                    aria-pressed={active}
                    className={`px-3 py-1 rounded-full font-mono text-[11px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-paper-card text-ink shadow-sm font-medium'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {tf.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isCustomScenario && (
              <button
                type="button"
                onClick={() => onScenarioChange(DEFAULT_BUYER_SCENARIO)}
                className="font-mono text-[11px] text-terracotta hover:underline cursor-pointer"
              >
                Reset scenario
              </button>
            )}
            <button
              type="button"
              onClick={() => setScenarioOpen((prev) => !prev)}
              aria-expanded={scenarioOpen}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                scenarioOpen || isCustomScenario
                  ? 'bg-slatewater-soft text-slatewater border-slatewater-border'
                  : 'bg-paper-subtle text-ink-secondary border-paper-border hover:text-ink hover:border-ink-muted'
              }`}
            >
              <span className="font-mono text-[11px]">
                {scenario.downPaymentPct}% down
                {scenario.rateDeltaPct !== 0
                  ? ` · ${scenario.rateDeltaPct > 0 ? '+' : ''}${scenario.rateDeltaPct.toFixed(2)}% rate`
                  : ''}
              </span>
              <span aria-hidden="true" className="text-[10px]">
                {scenarioOpen ? '▲' : '▼'}
              </span>
            </button>
          </div>
        </div>

        {/* Collapsible Buyer Scenario Strip */}
        {scenarioOpen && (
          <div className="rounded-xl bg-paper-subtle/75 border border-paper-border p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Down Payment */}
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted mb-2">
                Down Payment
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DOWN_PAYMENT_OPTIONS.map((pct) => {
                  const active = scenario.downPaymentPct === pct;
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() =>
                        onScenarioChange({ ...scenario, downPaymentPct: pct })
                      }
                      className={`px-2.5 py-1 rounded-lg font-mono text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-ink text-paper-card'
                          : 'bg-paper-card text-ink-secondary border border-paper-border hover:text-ink'
                      }`}
                    >
                      {pct}%
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rate Stress Test */}
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted mb-2">
                Rate Stress Test (5-Yr Fixed)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {RATE_SHOCK_OPTIONS.map((opt) => {
                  const active = scenario.rateDeltaPct === opt.value;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() =>
                        onScenarioChange({ ...scenario, rateDeltaPct: opt.value })
                      }
                      className={`px-2.5 py-1 rounded-lg font-mono text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-slatewater text-paper-card'
                          : 'bg-paper-card text-ink-secondary border border-paper-border hover:text-ink'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Amortization */}
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted mb-2">
                Amortization
              </div>
              <div className="flex gap-1.5">
                {[25, 30].map((years) => {
                  const active = scenario.amortizationYears === years;
                  return (
                    <button
                      key={years}
                      type="button"
                      onClick={() =>
                        onScenarioChange({ ...scenario, amortizationYears: years })
                      }
                      className={`px-3 py-1 rounded-lg font-mono text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-ink text-paper-card'
                          : 'bg-paper-card text-ink-secondary border border-paper-border hover:text-ink'
                      }`}
                    >
                      {years} yr
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-ink-muted mt-1.5">
                Recalculates Canadian semi-annual mortgage payments &amp; affordability score live.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
