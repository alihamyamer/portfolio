import {
  GTA_REGIONS,
  GtaRegionId,
  MonthlyMarketObservation,
  PropertyTypeId,
  TimeframeId,
  TIMEFRAMES,
  getMarketSeries,
  getPropertyTypeMeta,
  getRegionMeta,
} from '@/data/gtaHousing';

export type MarketVerdict = 'buy' | 'selective' | 'hold';

export interface BuyerScenario {
  /** Down payment percentage (e.g., 10, 15, 20, 25, 30) */
  downPaymentPct: number;
  /** Optional mortgage rate adjustment in percentage points (e.g., -0.5, 0, +1.0) */
  rateDeltaPct: number;
  /** Amortization period in years (default 25) */
  amortizationYears: number;
}

export const DEFAULT_BUYER_SCENARIO: BuyerScenario = {
  downPaymentPct: 20,
  rateDeltaPct: 0,
  amortizationYears: 25,
};

export interface PillarScore {
  id: 'valuation' | 'leverage' | 'affordability' | 'momentum';
  label: string;
  weight: number; // 0-1
  score: number; // 0-100
  reading: string;
  benchmark: string;
  status: MarketVerdict;
  rationale: string;
}

export interface EvaluatedMonth extends MonthlyMarketObservation {
  ma12: number;
  ma24: number;
  yoyChangePct: number | null;
  drawdownFromPeakPct: number;
  trendDeviationPct: number;
  effectiveMortgageRate: number;
  monthlyPayment: number;
  paymentToIncomePct: number;
  compositeScore: number;
  verdict: MarketVerdict;
  pillars: PillarScore[];
}

export interface BacktestRegimeStats {
  verdict: MarketVerdict;
  monthsCount: number;
  avgForward12mPct: number | null;
  minForward12mPct: number | null;
  maxForward12mPct: number | null;
  avgSnlr: number | null;
}

export interface BacktestSummary {
  totalEvaluatedMonths: number;
  buy: BacktestRegimeStats;
  selective: BacktestRegimeStats;
  hold: BacktestRegimeStats;
  peakWarningDate: string | null;
  peakWarningScore: number | null;
  peakToTroughDrawdownPct: number;
}

export interface RegionComparisonRow {
  regionId: GtaRegionId;
  regionLabel: string;
  shortLabel: string;
  medianPrice: number;
  yoyChangePct: number | null;
  drawdownFromPeakPct: number;
  snlr: number;
  moi: number;
  monthlyPayment: number;
  compositeScore: number;
  verdict: MarketVerdict;
}

export interface VerdictMeta {
  verdict: MarketVerdict;
  label: string;
  shortLabel: string;
  actionTag: string;
}

export const VERDICT_META: Record<MarketVerdict, VerdictMeta> = {
  buy: {
    verdict: 'buy',
    label: 'Good Time to Buy',
    shortLabel: 'Buy Window',
    actionTag: 'FAVORABLE ENTRY',
  },
  selective: {
    verdict: 'selective',
    label: 'Selective / Watch',
    shortLabel: 'Selective',
    actionTag: 'BALANCED / NEGOTIATE',
  },
  hold: {
    verdict: 'hold',
    label: 'Hold — Do Not Enter',
    shortLabel: 'Hold / Wait',
    actionTag: 'CAUTION — WAIT',
  },
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function classifyScore(score: number): MarketVerdict {
  if (score >= 65) return 'buy';
  if (score >= 40) return 'selective';
  return 'hold';
}

/**
 * Canadian fixed-rate mortgage payment using statutory semi-annual compounding.
 */
export function calculateMonthlyMortgage(
  homePrice: number,
  annualRatePct: number,
  downPaymentPct = 20,
  amortizationYears = 25
): number {
  const principal = Math.max(0, homePrice * (1 - clamp(downPaymentPct, 5, 80) / 100));
  if (principal === 0) return 0;

  const rAnnual = Math.max(0.001, annualRatePct / 100);
  const monthlyRate = Math.pow(1 + rAnnual / 2, 2 / 12) - 1;
  const totalPayments = amortizationYears * 12;

  const factor = Math.pow(1 + monthlyRate, totalPayments);
  return Math.round((principal * (monthlyRate * factor)) / (factor - 1));
}

/**
 * Estimates benchmark GTA dual-earner / buyer household gross annual income
 * growing at ~3.1% annually from a 2019 base of $108,000.
 */
function estimateGtaBenchmarkIncome(dateStr: string): number {
  const year = parseInt(dateStr.slice(0, 4), 10);
  const month = parseInt(dateStr.slice(5, 7), 10);
  const yearsSince2019 = year - 2019 + (month - 1) / 12;
  return 108000 * Math.pow(1.031, Math.max(0, yearsSince2019));
}

/**
 * Evaluates every month in a historical series using strictly point-in-time
 * lookbacks (no lookahead bias) to compute the 4-pillar Market Entry Score.
 */
export function evaluateMarketSeries(
  series: MonthlyMarketObservation[],
  scenario: BuyerScenario = DEFAULT_BUYER_SCENARIO
): EvaluatedMonth[] {
  let runningPeak = 0;

  return series.map((obs, idx) => {
    runningPeak = Math.max(runningPeak, obs.medianPrice);

    // Trailing 12m and 24m moving averages
    const start12 = Math.max(0, idx - 11);
    const slice12 = series.slice(start12, idx + 1);
    const ma12 = Math.round(
      slice12.reduce((acc, row) => acc + row.medianPrice, 0) / slice12.length
    );

    const start24 = Math.max(0, idx - 23);
    const slice24 = series.slice(start24, idx + 1);
    const ma24 = Math.round(
      slice24.reduce((acc, row) => acc + row.medianPrice, 0) / slice24.length
    );

    const yoyChangePct =
      idx >= 12
        ? Number(
            (
              ((obs.medianPrice - series[idx - 12].medianPrice) /
                series[idx - 12].medianPrice) *
              100
            ).toFixed(1)
          )
        : null;

    const drawdownFromPeakPct = Number(
      (((obs.medianPrice - runningPeak) / runningPeak) * 100).toFixed(1)
    );
    const trendDeviationPct = Number(
      (((obs.medianPrice - ma24) / ma24) * 100).toFixed(1)
    );

    // 1. VALUATION PILLAR (30%)
    // Rewards discount from trailing peak & prices at/below 24m trend; penalizes parabolic stretch.
    const trendSub = clamp(62 - trendDeviationPct * 2.8, 5, 96);
    const peakSub = clamp(32 + Math.abs(Math.min(0, drawdownFromPeakPct)) * 3.4, 25, 95);
    const valuationScore = Math.round(trendSub * 0.58 + peakSub * 0.42);

    // 2. BUYER LEVERAGE PILLAR (30%) — SNLR & Months of Inventory
    // TRREB canonical regimes: SNLR < 40% buyer's market, 40–60% balanced, > 60% seller's market.
    const snlrSub = clamp(100 - (obs.snlr - 28) * 2.15, 5, 98);
    const moiSub = clamp(12 + (obs.moi - 0.8) * 21.5, 5, 98);
    const leverageScore = Math.round(snlrSub * 0.6 + moiSub * 0.4);

    // 3. AFFORDABILITY & RATE TRAJECTORY PILLAR (25%)
    const effectiveMortgageRate = Number(
      Math.max(0.75, obs.mortgageRate5yr + scenario.rateDeltaPct).toFixed(2)
    );
    const monthlyPayment = calculateMonthlyMortgage(
      obs.medianPrice,
      effectiveMortgageRate,
      scenario.downPaymentPct,
      scenario.amortizationYears
    );
    const estMonthlyIncome = estimateGtaBenchmarkIncome(obs.date) / 12;
    const paymentToIncomePct = Number(((monthlyPayment / estMonthlyIncome) * 100).toFixed(1));

    const prevRate6m = series[Math.max(0, idx - 6)].mortgageRate5yr;
    const rateChange6m = Number((obs.mortgageRate5yr - prevRate6m).toFixed(2));

    // Payment-to-income: ~32% is comfortable (~85 pts), ~45% is neutral (~52 pts), ~62%+ is severe stretch (~10 pts)
    const ptiSub = clamp(120 - (paymentToIncomePct - 24) * 2.65, 6, 95);
    // Rate momentum adjustment: easing rates add tailwind, steep hikes penalize
    const rateMomentumAdj = clamp(-rateChange6m * 11, -18, 14);
    const affordabilityScore = Math.round(clamp(ptiSub + rateMomentumAdj, 5, 96));

    // 4. PRICE STABILIZATION / MOMENTUM PILLAR (15%)
    const prev3m = series[Math.max(0, idx - 3)].medianPrice;
    const prev6m = series[Math.max(0, idx - 6)].medianPrice;
    const change3mPct = ((obs.medianPrice - prev3m) / prev3m) * 100;
    const change6mPct = ((obs.medianPrice - prev6m) / prev6m) * 100;

    let momentumScore: number;
    if (change3mPct < -5.5) {
      // Falling knife penalty
      momentumScore = clamp(32 + (change3mPct + 5.5) * 3.5, 10, 32);
    } else if (change3mPct > 6.5) {
      // Overheated FOMO spike penalty
      momentumScore = clamp(34 - (change3mPct - 6.5) * 3.2, 10, 34);
    } else if (change3mPct >= -2.5 && change3mPct <= 2.2) {
      // Stabilized base / trough consolidation
      momentumScore = 82 - Math.abs(change6mPct) * 1.4;
    } else if (change3mPct < -2.5) {
      // Gentle softening
      momentumScore = 60 + (change3mPct + 2.5) * 8;
    } else {
      // Moderate uptrend
      momentumScore = 66 - (change3mPct - 2.2) * 7;
    }
    momentumScore = Math.round(clamp(momentumScore, 10, 92));

    const compositeScore = Math.round(
      valuationScore * 0.3 +
        leverageScore * 0.3 +
        affordabilityScore * 0.25 +
        momentumScore * 0.15
    );
    const verdict = classifyScore(compositeScore);

    const pillars: PillarScore[] = [
      {
        id: 'valuation',
        label: 'Valuation vs. Cycle',
        weight: 0.3,
        score: valuationScore,
        reading: `${drawdownFromPeakPct <= -0.5 ? `${drawdownFromPeakPct}% off peak` : 'At cycle high'} · ${trendDeviationPct >= 0 ? '+' : ''}${trendDeviationPct}% vs 24m MA`,
        benchmark: 'Discounted from peak & near/below 24m trend favors entry',
        status: classifyScore(valuationScore),
        rationale:
          drawdownFromPeakPct <= -12
            ? 'Prices sit well below prior cycle highs, offering a meaningful valuation cushion.'
            : trendDeviationPct >= 8
              ? 'Median price is stretched sharply above its 24-month trend, increasing mean-reversion risk.'
              : 'Pricing sits within a moderate band relative to its trailing 2-year trend.',
      },
      {
        id: 'leverage',
        label: 'Buyer Leverage (SNLR & MOI)',
        weight: 0.3,
        score: leverageScore,
        reading: `${obs.snlr.toFixed(1)}% SNLR · ${obs.moi.toFixed(1)} mo inventory`,
        benchmark: 'TRREB: <40% SNLR Buyer · 40–60% Balanced · >60% Seller',
        status: classifyScore(leverageScore),
        rationale:
          obs.snlr < 40
            ? 'Sub-40% sales-to-new-listings and elevated supply give buyers room for conditions and price negotiation.'
            : obs.snlr > 60
              ? 'Tight supply and >60% SNLR indicate seller dominance and heightened bidding competition.'
              : 'Supply and demand are roughly balanced; well-priced listings move without extreme frenzy.',
      },
      {
        id: 'affordability',
        label: 'Affordability & Rate Trend',
        weight: 0.25,
        score: affordabilityScore,
        reading: `${formatCurrency(monthlyPayment)}/mo · ${effectiveMortgageRate.toFixed(2)}% (${rateChange6m > 0 ? '+' : ''}${rateChange6m.toFixed(2)}% 6m)`,
        benchmark: `Est. ${paymentToIncomePct}% of benchmark GTA gross income (${scenario.downPaymentPct}% down)`,
        status: classifyScore(affordabilityScore),
        rationale:
          rateChange6m <= -0.25
            ? 'Easing 5-year mortgage rates are improving carrying costs and reducing monthly payment pressure.'
            : rateChange6m >= 0.5
              ? 'Rapidly rising borrowing costs are squeezing affordability and pressuring buyer budgets.'
              : paymentToIncomePct > 48
                ? 'Carrying costs remain elevated relative to benchmark household income at this price tier.'
                : 'Stable rates and moderate payment-to-income ratio support sustainable ownership.',
      },
      {
        id: 'momentum',
        label: 'Price Stabilization',
        weight: 0.15,
        score: momentumScore,
        reading: `${change3mPct >= 0 ? '+' : ''}${change3mPct.toFixed(1)}% (3m) · ${change6mPct >= 0 ? '+' : ''}${change6mPct.toFixed(1)}% (6m)`,
        benchmark: 'Flat-to-firming base (-2.5% to +2.2% / 3m) avoids falling knives & FOMO spikes',
        status: classifyScore(momentumScore),
        rationale:
          change3mPct < -5.5
            ? 'Sharp recent drawdown suggests waiting for prices to find a clearer floor.'
            : change3mPct > 6.5
              ? 'Rapid short-term price acceleration reflects overheated momentum.'
              : 'Contained 3-month velocity signals a stabilizing market without disorderly swings.',
      },
    ];

    return {
      ...obs,
      ma12,
      ma24,
      yoyChangePct,
      drawdownFromPeakPct,
      trendDeviationPct,
      effectiveMortgageRate,
      monthlyPayment,
      paymentToIncomePct,
      compositeScore,
      verdict,
      pillars,
    };
  });
}

export function filterSeriesByTimeframe(
  evaluated: EvaluatedMonth[],
  timeframe: TimeframeId
): EvaluatedMonth[] {
  const tf = TIMEFRAMES.find((t) => t.id === timeframe);
  if (!tf || tf.months === null) return evaluated;
  return evaluated.slice(-tf.months);
}

/**
 * Generates a concise, plain-English thesis tailored to the active market slice.
 */
export function buildMarketThesis(
  latest: EvaluatedMonth,
  region: GtaRegionId,
  propertyType: PropertyTypeId,
  scenario: BuyerScenario
): string {
  const regionName = getRegionMeta(region).label;
  const propName = getPropertyTypeMeta(propertyType).label.toLowerCase();

  if (latest.verdict === 'buy') {
    return `${regionName} (${propName}) scores ${latest.compositeScore}/100, signaling a favorable buyer window. With median prices ${Math.abs(latest.drawdownFromPeakPct).toFixed(1)}% below cycle peak, ${latest.moi.toFixed(1)} months of inventory, and a ${latest.snlr.toFixed(1)}% SNLR, buyers hold meaningful negotiating leverage while 5-year rates (${latest.effectiveMortgageRate.toFixed(2)}%) stabilize carrying costs at ~${formatCurrency(latest.monthlyPayment)}/mo (${scenario.downPaymentPct}% down).`;
  }

  if (latest.verdict === 'selective') {
    return `${regionName} (${propName}) scores ${latest.compositeScore}/100 — a selective, balanced environment. Inventory sits at ${latest.moi.toFixed(1)} months (${latest.snlr.toFixed(1)}% SNLR) with median prices at ${formatCurrency(latest.medianPrice)}. Long-horizon buyers can transact opportunistically on well-priced listings, though estimated monthly payments (${formatCurrency(latest.monthlyPayment)}/mo) warrant disciplined bidding.`;
  }

  return `${regionName} (${propName}) scores ${latest.compositeScore}/100, signaling caution against entering right now. Stretched carrying costs (~${formatCurrency(latest.monthlyPayment)}/mo at ${latest.effectiveMortgageRate.toFixed(2)}%) and tight valuation or seller-tilted dynamics (${latest.snlr.toFixed(1)}% SNLR) tilt risk-reward against buyers until inventory loosens or affordability improves.`;
}

function summarizeRegime(
  rows: { verdict: MarketVerdict; forward12mPct: number; snlr: number }[],
  verdict: MarketVerdict
): BacktestRegimeStats {
  const matching = rows.filter((r) => r.verdict === verdict);
  if (matching.length === 0) {
    return {
      verdict,
      monthsCount: 0,
      avgForward12mPct: null,
      minForward12mPct: null,
      maxForward12mPct: null,
      avgSnlr: null,
    };
  }
  const forwards = matching.map((m) => m.forward12mPct);
  const avg = forwards.reduce((a, b) => a + b, 0) / forwards.length;
  const avgSnlr = matching.reduce((a, b) => a + b.snlr, 0) / matching.length;
  return {
    verdict,
    monthsCount: matching.length,
    avgForward12mPct: Number(avg.toFixed(1)),
    minForward12mPct: Number(Math.min(...forwards).toFixed(1)),
    maxForward12mPct: Number(Math.max(...forwards).toFixed(1)),
    avgSnlr: Number(avgSnlr.toFixed(1)),
  };
}

/**
 * Evaluates historical 12-month forward outcomes across every month with a
 * full 12-month forward window available.
 */
export function computeBacktestSummary(evaluated: EvaluatedMonth[]): BacktestSummary {
  const forwardRows: { verdict: MarketVerdict; forward12mPct: number; snlr: number }[] = [];

  for (let i = 0; i < evaluated.length - 12; i++) {
    const curr = evaluated[i];
    const next12 = evaluated[i + 12];
    const forward12mPct = ((next12.medianPrice - curr.medianPrice) / curr.medianPrice) * 100;
    forwardRows.push({
      verdict: curr.verdict,
      forward12mPct,
      snlr: curr.snlr,
    });
  }

  // Locate the 2022 cycle peak and check what the model signaled there
  let peakIdx = 0;
  for (let i = 1; i < evaluated.length; i++) {
    if (evaluated[i].medianPrice > evaluated[peakIdx].medianPrice) {
      peakIdx = i;
    }
  }
  let postPeakTrough = evaluated[peakIdx].medianPrice;
  for (let i = peakIdx + 1; i < evaluated.length; i++) {
    postPeakTrough = Math.min(postPeakTrough, evaluated[i].medianPrice);
  }
  const peakToTroughDrawdownPct = Number(
    (((postPeakTrough - evaluated[peakIdx].medianPrice) / evaluated[peakIdx].medianPrice) * 100).toFixed(1)
  );

  // Earliest Hold signal in the 2021-2022 run-up
  const prePeakHold = evaluated
    .slice(Math.max(0, peakIdx - 12), peakIdx + 1)
    .find((m) => m.verdict === 'hold');

  return {
    totalEvaluatedMonths: forwardRows.length,
    buy: summarizeRegime(forwardRows, 'buy'),
    selective: summarizeRegime(forwardRows, 'selective'),
    hold: summarizeRegime(forwardRows, 'hold'),
    peakWarningDate: prePeakHold?.date ?? evaluated[peakIdx]?.date ?? null,
    peakWarningScore: prePeakHold?.compositeScore ?? evaluated[peakIdx]?.compositeScore ?? null,
    peakToTroughDrawdownPct,
  };
}

/**
 * Compares the latest month across all 5 GTA regions for the active property type.
 */
export function getRegionComparison(
  propertyType: PropertyTypeId,
  scenario: BuyerScenario = DEFAULT_BUYER_SCENARIO
): RegionComparisonRow[] {
  return GTA_REGIONS.map((region) => {
    const series = getMarketSeries(region.id, propertyType);
    const evaluated = evaluateMarketSeries(series, scenario);
    const latest = evaluated[evaluated.length - 1];

    return {
      regionId: region.id,
      regionLabel: region.label,
      shortLabel: region.shortLabel,
      medianPrice: latest.medianPrice,
      yoyChangePct: latest.yoyChangePct,
      drawdownFromPeakPct: latest.drawdownFromPeakPct,
      snlr: latest.snlr,
      moi: latest.moi,
      monthlyPayment: latest.monthlyPayment,
      compositeScore: latest.compositeScore,
      verdict: latest.verdict,
    };
  });
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCompactCurrency(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
  return `$${Math.round(value / 1_000)}k`;
}

export function formatMonthLabel(dateStr: string, style: 'short' | 'long' = 'short'): string {
  const [yearStr, monthStr] = dateStr.split('-');
  const date = new Date(parseInt(yearStr, 10), parseInt(monthStr, 10) - 1, 1);
  return date.toLocaleDateString('en-CA', {
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
  });
}
