'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import PageTransition from '@/components/PageTransition';
import FilterControls from '@/components/gta-housing/FilterControls';
import MarketVerdictBanner from '@/components/gta-housing/MarketVerdictBanner';
import MedianPriceChart from '@/components/gta-housing/MedianPriceChart';
import SignalBreakdownCard from '@/components/gta-housing/SignalBreakdownCard';
import RegionComparisonTable from '@/components/gta-housing/RegionComparisonTable';
import MethodologySection from '@/components/gta-housing/MethodologySection';
import {
  GtaRegionId,
  PropertyTypeId,
  TimeframeId,
  getMarketSeries,
  getPropertyTypeMeta,
  getRegionMeta,
} from '@/data/gtaHousing';
import {
  BuyerScenario,
  DEFAULT_BUYER_SCENARIO,
  computeBacktestSummary,
  evaluateMarketSeries,
  filterSeriesByTimeframe,
  getRegionComparison,
} from '@/lib/gtaHousingModel';

export default function GtaHousingAnalyticsPage() {
  const [region, setRegion] = useState<GtaRegionId>('gta');
  const [propertyType, setPropertyType] = useState<PropertyTypeId>('all');
  const [timeframe, setTimeframe] = useState<TimeframeId>('all');
  const [scenario, setScenario] = useState<BuyerScenario>(DEFAULT_BUYER_SCENARIO);

  const evaluatedFullSeries = useMemo(() => {
    const raw = getMarketSeries(region, propertyType);
    return evaluateMarketSeries(raw, scenario);
  }, [region, propertyType, scenario]);

  const chartSeries = useMemo(
    () => filterSeriesByTimeframe(evaluatedFullSeries, timeframe),
    [evaluatedFullSeries, timeframe]
  );

  const latest = evaluatedFullSeries[evaluatedFullSeries.length - 1];

  const backtest = useMemo(
    () => computeBacktestSummary(evaluatedFullSeries),
    [evaluatedFullSeries]
  );

  const regionRows = useMemo(
    () => getRegionComparison(propertyType, scenario),
    [propertyType, scenario]
  );

  const regionMeta = getRegionMeta(region);
  const propMeta = getPropertyTypeMeta(propertyType);

  return (
    <div className="dashboard-theme min-h-screen pt-24">
      <PageTransition className="max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-16">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-ink-secondary hover:text-terracotta transition-colors"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Back to Projects</span>
          </Link>

          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted bg-paper-card border border-paper-border px-3 py-1 rounded-full">
            Analytics Showcase &middot; TRREB &amp; BoC Benchmarks
          </span>
        </div>

        {/* Editorial Header */}
        <header className="mb-8 max-w-3xl">
          <div className="flex items-center gap-3 mb-3">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-terracotta">
              Greater Toronto Area Real Estate
            </span>
            <span className="h-px w-10 bg-paper-border" />
            <span className="font-mono text-xs text-ink-muted">2019–2026</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-ink leading-[1.1] mb-4">
            GTA Housing Market Timing &amp; Median Price Analytics
          </h1>
          <p className="text-base text-ink-secondary leading-relaxed">
            An interactive decision model tracking Greater Toronto Area median home prices,
            buyer-vs-seller supply balance, and Bank of Canada mortgage cycles to evaluate
            when conditions favor entering the market versus waiting on the sidelines.
          </p>
        </header>

        {/* Interactive Stack */}
        <div className="space-y-6">
          <FilterControls
            region={region}
            propertyType={propertyType}
            timeframe={timeframe}
            scenario={scenario}
            onRegionChange={setRegion}
            onPropertyTypeChange={setPropertyType}
            onTimeframeChange={setTimeframe}
            onScenarioChange={setScenario}
          />

          <MarketVerdictBanner
            latest={latest}
            region={region}
            propertyType={propertyType}
            scenario={scenario}
          />

          <MedianPriceChart
            data={chartSeries}
            regionLabel={regionMeta.label}
            propertyLabel={propMeta.label}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <SignalBreakdownCard
              pillars={latest.pillars}
              compositeScore={latest.compositeScore}
            />
            <RegionComparisonTable
              rows={regionRows}
              activeRegion={region}
              propertyLabel={propMeta.label}
              onSelectRegion={setRegion}
            />
          </div>

          <MethodologySection
            backtest={backtest}
            regionLabel={regionMeta.label}
            propertyLabel={propMeta.label}
          />
        </div>
      </PageTransition>
    </div>
  );
}
