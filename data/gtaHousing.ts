export type GtaRegionId = 'gta' | 'toronto' | 'peel' | 'york' | 'halton-durham';

export type PropertyTypeId = 'all' | 'detached' | 'townhouse' | 'condo';

export type TimeframeId = '1y' | '3y' | '5y' | 'all';

export interface RegionMeta {
  id: GtaRegionId;
  label: string;
  shortLabel: string;
  subtitle: string;
}

export interface PropertyTypeMeta {
  id: PropertyTypeId;
  label: string;
  shortLabel: string;
}

export interface MonthlyMarketObservation {
  /** YYYY-MM */
  date: string;
  /** Median sale price in CAD */
  medianPrice: number;
  /** Monthly closed sales volume */
  sales: number;
  /** Monthly new listings */
  newListings: number;
  /** End-of-month active listings */
  activeListings: number;
  /** Sales-to-New-Listings Ratio (%) */
  snlr: number;
  /** Months of Inventory */
  moi: number;
  /** Bank of Canada overnight policy rate (%) */
  bocRate: number;
  /** Typical 5-year fixed insured/conventional benchmark rate (%) */
  mortgageRate5yr: number;
}

export const GTA_REGIONS: RegionMeta[] = [
  {
    id: 'gta',
    label: 'GTA Overall',
    shortLabel: 'GTA All',
    subtitle: 'Full Toronto Regional Real Estate Board footprint',
  },
  {
    id: 'toronto',
    label: 'City of Toronto (416)',
    shortLabel: 'Toronto 416',
    subtitle: 'Urban core, high condo concentration & tight detached stock',
  },
  {
    id: 'peel',
    label: 'Peel Region',
    shortLabel: 'Peel',
    subtitle: 'Mississauga, Brampton & Caledon',
  },
  {
    id: 'york',
    label: 'York Region',
    shortLabel: 'York',
    subtitle: 'Markham, Vaughan, Richmond Hill & Aurora',
  },
  {
    id: 'halton-durham',
    label: 'Halton & Durham',
    shortLabel: 'Halton / Durham',
    subtitle: 'Oakville, Burlington, Ajax, Whitby & Oshawa',
  },
];

export const PROPERTY_TYPES: PropertyTypeMeta[] = [
  { id: 'all', label: 'All Home Types', shortLabel: 'All Types' },
  { id: 'detached', label: 'Detached', shortLabel: 'Detached' },
  { id: 'townhouse', label: 'Townhouse', shortLabel: 'Townhouse' },
  { id: 'condo', label: 'Condo Apt', shortLabel: 'Condo' },
];

export const TIMEFRAMES: { id: TimeframeId; label: string; months: number | null }[] = [
  { id: '1y', label: '1Y', months: 12 },
  { id: '3y', label: '3Y', months: 36 },
  { id: '5y', label: '5Y', months: 60 },
  { id: 'all', label: 'All (2019–26)', months: null },
];

interface BaselineRow {
  date: string;
  medianPrice: number;
  sales: number;
  newListings: number;
  activeListings: number;
  bocRate: number;
  mortgageRate5yr: number;
}

/**
 * Curated monthly GTA All-Homes baseline series (Jan 2019 – Nov 2026)
 * Modeled on TRREB Market Watch seasonal patterns and Bank of Canada policy rate cycles.
 * Units: medianPrice (CAD), sales/listings (count), rates (%).
 */
const GTA_BASELINE_SERIES: BaselineRow[] = [
  // 2019 — Post-B20 balanced recovery
  { date: '2019-01', medianPrice: 752000, sales: 4009, newListings: 9468, activeListings: 11920, bocRate: 1.75, mortgageRate5yr: 3.39 },
  { date: '2019-02', medianPrice: 781000, sales: 5025, newListings: 9828, activeListings: 13260, bocRate: 1.75, mortgageRate5yr: 3.34 },
  { date: '2019-03', medianPrice: 789000, sales: 7187, newListings: 13996, activeListings: 15810, bocRate: 1.75, mortgageRate5yr: 3.24 },
  { date: '2019-04', medianPrice: 804000, sales: 9042, newListings: 17213, activeListings: 18440, bocRate: 1.75, mortgageRate5yr: 3.09 },
  { date: '2019-05', medianPrice: 816000, sales: 9989, newListings: 19386, activeListings: 20470, bocRate: 1.75, mortgageRate5yr: 2.99 },
  { date: '2019-06', medianPrice: 812000, sales: 8860, newListings: 15816, activeListings: 19680, bocRate: 1.75, mortgageRate5yr: 2.89 },
  { date: '2019-07', medianPrice: 794000, sales: 8595, newListings: 14412, activeListings: 18090, bocRate: 1.75, mortgageRate5yr: 2.84 },
  { date: '2019-08', medianPrice: 786000, sales: 7711, newListings: 11857, activeListings: 15850, bocRate: 1.75, mortgageRate5yr: 2.79 },
  { date: '2019-09', medianPrice: 814000, sales: 7825, newListings: 15611, activeListings: 17260, bocRate: 1.75, mortgageRate5yr: 2.84 },
  { date: '2019-10', medianPrice: 826000, sales: 8491, newListings: 13050, activeListings: 15380, bocRate: 1.75, mortgageRate5yr: 2.89 },
  { date: '2019-11', medianPrice: 822000, sales: 7090, newListings: 8654, activeListings: 11990, bocRate: 1.75, mortgageRate5yr: 2.89 },
  { date: '2019-12', medianPrice: 819000, sales: 4399, newListings: 4464, activeListings: 7760, bocRate: 1.75, mortgageRate5yr: 2.89 },

  // 2020 — Pandemic shock followed by emergency rate cuts & suburban boom
  { date: '2020-01', medianPrice: 834000, sales: 4581, newListings: 7836, activeListings: 7770, bocRate: 1.75, mortgageRate5yr: 2.89 },
  { date: '2020-02', medianPrice: 892000, sales: 7256, newListings: 10613, activeListings: 8680, bocRate: 1.75, mortgageRate5yr: 2.74 },
  { date: '2020-03', medianPrice: 886000, sales: 8012, newListings: 14424, activeListings: 11260, bocRate: 0.75, mortgageRate5yr: 2.64 },
  { date: '2020-04', medianPrice: 818000, sales: 2975, newListings: 6174, activeListings: 9540, bocRate: 0.25, mortgageRate5yr: 2.49 },
  { date: '2020-05', medianPrice: 851000, sales: 4606, newListings: 9104, activeListings: 11180, bocRate: 0.25, mortgageRate5yr: 2.34 },
  { date: '2020-06', medianPrice: 904000, sales: 8701, newListings: 16151, activeListings: 14030, bocRate: 0.25, mortgageRate5yr: 2.19 },
  { date: '2020-07', medianPrice: 918000, sales: 11081, newListings: 18153, activeListings: 15050, bocRate: 0.25, mortgageRate5yr: 2.09 },
  { date: '2020-08', medianPrice: 929000, sales: 10775, newListings: 18491, activeListings: 16560, bocRate: 0.25, mortgageRate5yr: 1.99 },
  { date: '2020-09', medianPrice: 938000, sales: 11083, newListings: 20420, activeListings: 18060, bocRate: 0.25, mortgageRate5yr: 1.94 },
  { date: '2020-10', medianPrice: 944000, sales: 10563, newListings: 17802, activeListings: 17200, bocRate: 0.25, mortgageRate5yr: 1.89 },
  { date: '2020-11', medianPrice: 939000, sales: 8766, newListings: 11545, activeListings: 13260, bocRate: 0.25, mortgageRate5yr: 1.84 },
  { date: '2020-12', medianPrice: 926000, sales: 7180, newListings: 5835, activeListings: 7780, bocRate: 0.25, mortgageRate5yr: 1.79 },

  // 2021 — Historic low-rate seller's market frenzy
  { date: '2021-01', medianPrice: 954000, sales: 6928, newListings: 9430, activeListings: 7490, bocRate: 0.25, mortgageRate5yr: 1.79 },
  { date: '2021-02', medianPrice: 1018000, sales: 10970, newListings: 15137, activeListings: 8730, bocRate: 0.25, mortgageRate5yr: 1.84 },
  { date: '2021-03', medianPrice: 1066000, sales: 15652, newListings: 22709, activeListings: 10600, bocRate: 0.25, mortgageRate5yr: 1.99 },
  { date: '2021-04', medianPrice: 1062000, sales: 13663, newListings: 20825, activeListings: 11790, bocRate: 0.25, mortgageRate5yr: 2.04 },
  { date: '2021-05', medianPrice: 1078000, sales: 11951, newListings: 18586, activeListings: 12070, bocRate: 0.25, mortgageRate5yr: 2.09 },
  { date: '2021-06', medianPrice: 1065000, sales: 11106, newListings: 16189, activeListings: 11260, bocRate: 0.25, mortgageRate5yr: 2.09 },
  { date: '2021-07', medianPrice: 1044000, sales: 9390, newListings: 12551, activeListings: 9850, bocRate: 0.25, mortgageRate5yr: 2.04 },
  { date: '2021-08', medianPrice: 1052000, sales: 8596, newListings: 10609, activeListings: 8200, bocRate: 0.25, mortgageRate5yr: 2.04 },
  { date: '2021-09', medianPrice: 1098000, sales: 9046, newListings: 13483, activeListings: 9190, bocRate: 0.25, mortgageRate5yr: 2.09 },
  { date: '2021-10', medianPrice: 1124000, sales: 9783, newListings: 11740, activeListings: 7740, bocRate: 0.25, mortgageRate5yr: 2.24 },
  { date: '2021-11', medianPrice: 1138000, sales: 9017, newListings: 10036, activeListings: 6150, bocRate: 0.25, mortgageRate5yr: 2.39 },
  { date: '2021-12', medianPrice: 1132000, sales: 6031, newListings: 5174, activeListings: 3230, bocRate: 0.25, mortgageRate5yr: 2.49 },

  // 2022 — Feb cycle peak followed by aggressive BoC tightening
  { date: '2022-01', medianPrice: 1188000, sales: 5636, newListings: 7979, activeListings: 4140, bocRate: 0.25, mortgageRate5yr: 2.74 },
  { date: '2022-02', medianPrice: 1248000, sales: 9097, newListings: 14147, activeListings: 6980, bocRate: 0.25, mortgageRate5yr: 2.99 },
  { date: '2022-03', medianPrice: 1226000, sales: 10955, newListings: 20038, activeListings: 10170, bocRate: 0.50, mortgageRate5yr: 3.39 },
  { date: '2022-04', medianPrice: 1182000, sales: 8008, newListings: 18413, activeListings: 13090, bocRate: 1.00, mortgageRate5yr: 3.89 },
  { date: '2022-05', medianPrice: 1146000, sales: 7283, newListings: 18679, activeListings: 15430, bocRate: 1.00, mortgageRate5yr: 4.24 },
  { date: '2022-06', medianPrice: 1098000, sales: 6474, newListings: 16347, activeListings: 16080, bocRate: 1.50, mortgageRate5yr: 4.74 },
  { date: '2022-07', medianPrice: 1046000, sales: 4912, newListings: 12046, activeListings: 15330, bocRate: 2.50, mortgageRate5yr: 4.89 },
  { date: '2022-08', medianPrice: 1052000, sales: 5627, newListings: 10572, activeListings: 13300, bocRate: 2.50, mortgageRate5yr: 4.79 },
  { date: '2022-09', medianPrice: 1058000, sales: 5038, newListings: 11237, activeListings: 13530, bocRate: 3.25, mortgageRate5yr: 4.99 },
  { date: '2022-10', medianPrice: 1064000, sales: 4961, newListings: 10390, activeListings: 13000, bocRate: 3.75, mortgageRate5yr: 5.29 },
  { date: '2022-11', medianPrice: 1048000, sales: 4544, newListings: 8880, activeListings: 11910, bocRate: 3.75, mortgageRate5yr: 5.39 },
  { date: '2022-12', medianPrice: 1022000, sales: 3117, newListings: 4074, activeListings: 8690, bocRate: 4.25, mortgageRate5yr: 5.29 },

  // 2023 — Spring bounce, then 5.00% peak rate squeeze
  { date: '2023-01', medianPrice: 1018000, sales: 3100, newListings: 7688, activeListings: 9290, bocRate: 4.50, mortgageRate5yr: 5.14 },
  { date: '2023-02', medianPrice: 1062000, sales: 4783, newListings: 8367, activeListings: 9640, bocRate: 4.50, mortgageRate5yr: 4.99 },
  { date: '2023-03', medianPrice: 1078000, sales: 6896, newListings: 11184, activeListings: 10120, bocRate: 4.50, mortgageRate5yr: 4.89 },
  { date: '2023-04', medianPrice: 1112000, sales: 7531, newListings: 11364, activeListings: 10370, bocRate: 4.50, mortgageRate5yr: 4.79 },
  { date: '2023-05', medianPrice: 1144000, sales: 9012, newListings: 15194, activeListings: 11860, bocRate: 4.50, mortgageRate5yr: 4.94 },
  { date: '2023-06', medianPrice: 1134000, sales: 7481, newListings: 15865, activeListings: 14100, bocRate: 4.75, mortgageRate5yr: 5.34 },
  { date: '2023-07', medianPrice: 1086000, sales: 5250, newListings: 13712, activeListings: 15380, bocRate: 5.00, mortgageRate5yr: 5.59 },
  { date: '2023-08', medianPrice: 1062000, sales: 5294, newListings: 12296, activeListings: 15460, bocRate: 5.00, mortgageRate5yr: 5.79 },
  { date: '2023-09', medianPrice: 1084000, sales: 4642, newListings: 16258, activeListings: 18940, bocRate: 5.00, mortgageRate5yr: 5.94 },
  { date: '2023-10', medianPrice: 1088000, sales: 4646, newListings: 14397, activeListings: 19540, bocRate: 5.00, mortgageRate5yr: 6.09 },
  { date: '2023-11', medianPrice: 1054000, sales: 4236, newListings: 10545, activeListings: 16750, bocRate: 5.00, mortgageRate5yr: 5.79 },
  { date: '2023-12', medianPrice: 1048000, sales: 3444, newListings: 3886, activeListings: 10520, bocRate: 5.00, mortgageRate5yr: 5.39 },

  // 2024 — Inventory builds, BoC begins cutting cycle in June
  { date: '2024-01', medianPrice: 1004000, sales: 4223, newListings: 8312, activeListings: 10090, bocRate: 5.00, mortgageRate5yr: 5.19 },
  { date: '2024-02', medianPrice: 1068000, sales: 5607, newListings: 11396, activeListings: 11100, bocRate: 5.00, mortgageRate5yr: 5.14 },
  { date: '2024-03', medianPrice: 1082000, sales: 6560, newListings: 13120, activeListings: 12450, bocRate: 5.00, mortgageRate5yr: 5.09 },
  { date: '2024-04', medianPrice: 1108000, sales: 7114, newListings: 16941, activeListings: 16890, bocRate: 5.00, mortgageRate5yr: 5.19 },
  { date: '2024-05', medianPrice: 1114000, sales: 7013, newListings: 18612, activeListings: 21760, bocRate: 5.00, mortgageRate5yr: 5.09 },
  { date: '2024-06', medianPrice: 1106000, sales: 6213, newListings: 17964, activeListings: 23610, bocRate: 4.75, mortgageRate5yr: 4.94 },
  { date: '2024-07', medianPrice: 1068000, sales: 5391, newListings: 16296, activeListings: 23870, bocRate: 4.50, mortgageRate5yr: 4.79 },
  { date: '2024-08', medianPrice: 1044000, sales: 4975, newListings: 12547, activeListings: 22650, bocRate: 4.50, mortgageRate5yr: 4.59 },
  { date: '2024-09', medianPrice: 1068000, sales: 4996, newListings: 18089, activeListings: 25610, bocRate: 4.25, mortgageRate5yr: 4.44 },
  { date: '2024-10', medianPrice: 1086000, sales: 6658, newListings: 15328, activeListings: 24480, bocRate: 3.75, mortgageRate5yr: 4.39 },
  { date: '2024-11', medianPrice: 1064000, sales: 5875, newListings: 11592, activeListings: 21820, bocRate: 3.75, mortgageRate5yr: 4.34 },
  { date: '2024-12', medianPrice: 1038000, sales: 3359, newListings: 4720, activeListings: 15390, bocRate: 3.25, mortgageRate5yr: 4.29 },

  // 2025 — Rate normalization, high buyer inventory, gradual price digestion
  { date: '2025-01', medianPrice: 1016000, sales: 3847, newListings: 12392, activeListings: 17160, bocRate: 3.00, mortgageRate5yr: 4.24 },
  { date: '2025-02', medianPrice: 1042000, sales: 4037, newListings: 12066, activeListings: 19540, bocRate: 3.00, mortgageRate5yr: 4.19 },
  { date: '2025-03', medianPrice: 1054000, sales: 5011, newListings: 17263, activeListings: 23460, bocRate: 2.75, mortgageRate5yr: 4.09 },
  { date: '2025-04', medianPrice: 1062000, sales: 5601, newListings: 18836, activeListings: 27380, bocRate: 2.75, mortgageRate5yr: 4.14 },
  { date: '2025-05', medianPrice: 1068000, sales: 6244, newListings: 21819, activeListings: 30960, bocRate: 2.75, mortgageRate5yr: 4.19 },
  { date: '2025-06', medianPrice: 1056000, sales: 6243, newListings: 19839, activeListings: 31600, bocRate: 2.50, mortgageRate5yr: 4.09 },
  { date: '2025-07', medianPrice: 1038000, sales: 6100, newListings: 17613, activeListings: 30220, bocRate: 2.50, mortgageRate5yr: 4.04 },
  { date: '2025-08', medianPrice: 1024000, sales: 5211, newListings: 14038, activeListings: 27490, bocRate: 2.50, mortgageRate5yr: 3.99 },
  { date: '2025-09', medianPrice: 1036000, sales: 5592, newListings: 19260, activeListings: 29390, bocRate: 2.50, mortgageRate5yr: 3.99 },
  { date: '2025-10', medianPrice: 1042000, sales: 6138, newListings: 16069, activeListings: 27850, bocRate: 2.25, mortgageRate5yr: 3.94 },
  { date: '2025-11', medianPrice: 1031000, sales: 5420, newListings: 12140, activeListings: 24210, bocRate: 2.25, mortgageRate5yr: 3.94 },
  { date: '2025-12', medianPrice: 1018000, sales: 3780, newListings: 5380, activeListings: 17840, bocRate: 2.25, mortgageRate5yr: 3.89 },

  // 2026 — Trough stabilization, easing carrying costs & selective buyer leverage
  { date: '2026-01', medianPrice: 1012000, sales: 4190, newListings: 11280, activeListings: 18620, bocRate: 2.25, mortgageRate5yr: 3.89 },
  { date: '2026-02', medianPrice: 1026000, sales: 4920, newListings: 12450, activeListings: 20180, bocRate: 2.25, mortgageRate5yr: 3.84 },
  { date: '2026-03', medianPrice: 1038000, sales: 6140, newListings: 16210, activeListings: 22940, bocRate: 2.00, mortgageRate5yr: 3.79 },
  { date: '2026-04', medianPrice: 1046000, sales: 6780, newListings: 17590, activeListings: 25410, bocRate: 2.00, mortgageRate5yr: 3.79 },
  { date: '2026-05', medianPrice: 1052000, sales: 7120, newListings: 18920, activeListings: 27340, bocRate: 2.00, mortgageRate5yr: 3.84 },
  { date: '2026-06', medianPrice: 1048000, sales: 6690, newListings: 17420, activeListings: 27190, bocRate: 2.00, mortgageRate5yr: 3.84 },
  { date: '2026-07', medianPrice: 1036000, sales: 6180, newListings: 15640, activeListings: 25820, bocRate: 2.00, mortgageRate5yr: 3.79 },
  { date: '2026-08', medianPrice: 1031000, sales: 5640, newListings: 13890, activeListings: 24360, bocRate: 2.00, mortgageRate5yr: 3.79 },
  { date: '2026-09', medianPrice: 1039000, sales: 6050, newListings: 16480, activeListings: 25120, bocRate: 2.00, mortgageRate5yr: 3.74 },
  { date: '2026-10', medianPrice: 1044000, sales: 6420, newListings: 15120, activeListings: 24180, bocRate: 2.00, mortgageRate5yr: 3.74 },
  { date: '2026-11', medianPrice: 1041000, sales: 5890, newListings: 13410, activeListings: 22460, bocRate: 2.00, mortgageRate5yr: 3.74 },
];

interface SliceProfile {
  priceMult: number;
  volumeShare: number;
  /** Shift applied to sales-to-new-listings ratio (percentage points) */
  snlrOffset: number;
  /** Multiplier applied to active listings relative to volumeShare */
  inventoryFactor: number;
  /** Extra cyclical amplitude during 2021-2022 surge & 2024-2026 digestion */
  boomAmp: number;
  post2024Drift: number;
}

const REGION_PROFILES: Record<GtaRegionId, SliceProfile> = {
  gta: {
    priceMult: 1.0,
    volumeShare: 1.0,
    snlrOffset: 0,
    inventoryFactor: 1.0,
    boomAmp: 1.0,
    post2024Drift: 0,
  },
  toronto: {
    priceMult: 1.02,
    volumeShare: 0.38,
    snlrOffset: -4.2,
    inventoryFactor: 1.18,
    boomAmp: 0.92,
    post2024Drift: -0.045,
  },
  peel: {
    priceMult: 0.95,
    volumeShare: 0.2,
    snlrOffset: -2.4,
    inventoryFactor: 1.08,
    boomAmp: 1.12,
    post2024Drift: -0.028,
  },
  york: {
    priceMult: 1.21,
    volumeShare: 0.19,
    snlrOffset: 3.8,
    inventoryFactor: 0.86,
    boomAmp: 1.08,
    post2024Drift: 0.022,
  },
  'halton-durham': {
    priceMult: 0.91,
    volumeShare: 0.23,
    snlrOffset: 1.5,
    inventoryFactor: 0.94,
    boomAmp: 1.14,
    post2024Drift: -0.015,
  },
};

const PROPERTY_PROFILES: Record<PropertyTypeId, SliceProfile> = {
  all: {
    priceMult: 1.0,
    volumeShare: 1.0,
    snlrOffset: 0,
    inventoryFactor: 1.0,
    boomAmp: 1.0,
    post2024Drift: 0,
  },
  detached: {
    priceMult: 1.33,
    volumeShare: 0.46,
    snlrOffset: 4.5,
    inventoryFactor: 0.84,
    boomAmp: 1.12,
    post2024Drift: 0.03,
  },
  townhouse: {
    priceMult: 0.94,
    volumeShare: 0.19,
    snlrOffset: 1.6,
    inventoryFactor: 0.92,
    boomAmp: 1.06,
    post2024Drift: -0.005,
  },
  condo: {
    priceMult: 0.65,
    volumeShare: 0.28,
    snlrOffset: -7.5,
    inventoryFactor: 1.38,
    boomAmp: 0.78,
    post2024Drift: -0.075,
  },
};

function roundToNearest(value: number, step: number): number {
  return Math.round(value / step) * step;
}

/**
 * Generates a deterministic, internally consistent monthly series for any
 * (region, propertyType) combination using the curated GTA baseline and
 * empirically grounded structural profiles.
 */
export function getMarketSeries(
  region: GtaRegionId,
  propertyType: PropertyTypeId
): MonthlyMarketObservation[] {
  const reg = REGION_PROFILES[region];
  const prop = PROPERTY_PROFILES[propertyType];

  const baseAnchor = GTA_BASELINE_SERIES[0].medianPrice;

  return GTA_BASELINE_SERIES.map((row, index) => {
    const year = parseInt(row.date.slice(0, 4), 10);
    const month = parseInt(row.date.slice(5, 7), 10);

    // Cycle-sensitive price modulation (e.g. suburbs boomed harder in 2021-22;
    // Toronto condos experienced deeper supply-led digestion in 2024-26)
    const cycleRatio = row.medianPrice / baseAnchor - 1;
    const combinedBoomAmp = (reg.boomAmp + prop.boomAmp) / 2;
    const adjustedCycle = 1 + cycleRatio * combinedBoomAmp;

    // Gradual post-2023 structural divergence (ramps from Jan 2024 onward)
    const monthsSince2024 = Math.max(0, (year - 2024) * 12 + (month - 1));
    const driftProgress = Math.min(1, monthsSince2024 / 30);
    const structuralDrift = 1 + (reg.post2024Drift + prop.post2024Drift) * driftProgress;

    // Subtle deterministic micro-variation so slices aren't identical clones
    const wave =
      region === 'gta' && propertyType === 'all'
        ? 1
        : 1 + Math.sin((index + reg.volumeShare * 10 + prop.volumeShare * 7) * 0.75) * 0.006;

    const rawPrice =
      region === 'gta' && propertyType === 'all'
        ? row.medianPrice
        : baseAnchor * adjustedCycle * reg.priceMult * prop.priceMult * structuralDrift * wave;

    const medianPrice = roundToNearest(rawPrice, 1000);

    // Volume & SNLR calculations
    const share = reg.volumeShare * prop.volumeShare;
    const baseSnlr = (row.sales / Math.max(row.newListings, 1)) * 100;

    // Extra buyer-side inventory pressure in 2024–2026 for condos and Toronto 416
    const supplyPressure =
      (propertyType === 'condo' ? -4.5 : 0) * driftProgress +
      (region === 'toronto' ? -2.2 : 0) * driftProgress;

    const targetSnlr = Math.max(
      20,
      Math.min(86, baseSnlr + reg.snlrOffset + prop.snlrOffset + supplyPressure)
    );

    const sales = Math.max(85, Math.round(row.sales * share));
    const newListings =
      region === 'gta' && propertyType === 'all'
        ? row.newListings
        : Math.max(150, Math.round((sales / targetSnlr) * 100));

    const invFactor =
      reg.inventoryFactor *
      prop.inventoryFactor *
      (1 + (propertyType === 'condo' ? 0.25 : 0) * driftProgress);

    const activeListings =
      region === 'gta' && propertyType === 'all'
        ? row.activeListings
        : Math.max(200, Math.round(row.activeListings * share * invFactor));

    const snlr = Number(((sales / Math.max(newListings, 1)) * 100).toFixed(1));
    const moi = Number((activeListings / Math.max(sales, 1)).toFixed(2));

    return {
      date: row.date,
      medianPrice,
      sales,
      newListings,
      activeListings,
      snlr,
      moi,
      bocRate: row.bocRate,
      mortgageRate5yr: row.mortgageRate5yr,
    };
  });
}

export function getRegionMeta(region: GtaRegionId): RegionMeta {
  return GTA_REGIONS.find((r) => r.id === region) ?? GTA_REGIONS[0];
}

export function getPropertyTypeMeta(propertyType: PropertyTypeId): PropertyTypeMeta {
  return PROPERTY_TYPES.find((p) => p.id === propertyType) ?? PROPERTY_TYPES[0];
}
