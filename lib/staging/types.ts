export const ROOM_TYPES = ['living', 'bedroom', 'dining'] as const;
export type RoomType = (typeof ROOM_TYPES)[number];

export const STYLE_IDS = [
  'scandinavian',
  'modern',
  'japandi',
  'midcentury',
  'farmhouse',
  'luxury',
] as const;
export type StyleId = (typeof STYLE_IDS)[number];

export const OPERATIONS = ['stage', 'paint', 'declutter'] as const;
export type Operation = (typeof OPERATIONS)[number];

export const ASSET_IDS = [
  'sofa',
  'armchair',
  'coffee-table',
  'plant',
  'art',
  'lamp',
  'rug',
  'bed',
  'dining-set',
  'sideboard',
] as const;
export type AssetId = (typeof ASSET_IDS)[number];

export type PaintRegion = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
};

export type Placement = {
  asset: AssetId;
  x: number;
  y: number;
  w: number;
  z: number;
  /** Vertical squash so a top-down rug reads as lying on the floor. */
  flat?: number;
};

export type StageInput = {
  roomType: RoomType;
  style: StyleId | null;
  operation: Operation;
  paintHex: string | null;
  accentOnly: boolean;
  region: PaintRegion;
  wallHex: string | null;
};

export type StagePlan = {
  provider: 'on-device';
  operation: Operation;
  roomType: RoomType;
  style: StyleId | null;
  placements: Placement[];
  paint: {
    hex: string;
    name: string;
    accentOnly: boolean;
    region: PaintRegion;
    wallHex: string | null;
  } | null;
  grade: { color: string; alpha: number } | null;
  pieces: string[];
};
