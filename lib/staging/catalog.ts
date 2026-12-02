import type { AssetId, PaintRegion, Placement, RoomType, StyleId } from './types';

export type StyleDefinition = {
  id: StyleId;
  name: string;
  note: string;
  grade: { color: string; alpha: number };
  prompt: string;
};

export const STYLES: StyleDefinition[] = [
  {
    id: 'scandinavian',
    name: 'Scandinavian',
    note: 'Linen, pale oak, and room to walk',
    grade: { color: '#f4efe6', alpha: 0.16 },
    prompt: 'Scandinavian, with a linen sofa, pale oak, and plenty of open floor',
  },
  {
    id: 'modern',
    name: 'Modern',
    note: 'Low seating and one strong artwork',
    grade: { color: '#d7e0e6', alpha: 0.14 },
    prompt: 'modern and restrained, with low seating and a single artwork',
  },
  {
    id: 'japandi',
    name: 'Japandi',
    note: 'Fewer pieces, quiet color',
    grade: { color: '#e3e1d6', alpha: 0.18 },
    prompt: 'Japandi, sparse, low, and quiet',
  },
  {
    id: 'midcentury',
    name: 'Mid-century',
    note: 'Walnut, leather, and a long sideboard',
    grade: { color: '#e7c8a4', alpha: 0.18 },
    prompt: 'mid-century modern, with walnut, leather, and tapered legs',
  },
  {
    id: 'farmhouse',
    name: 'Farmhouse',
    note: 'Warm wood, a pulled-in chair, a plant',
    grade: { color: '#f0d4b6', alpha: 0.16 },
    prompt: 'modern farmhouse, warm wood and lived-in but tidy',
  },
  {
    id: 'luxury',
    name: 'Luxury',
    note: 'A full arrangement and a deeper tone',
    grade: { color: '#cbb59a', alpha: 0.2 },
    prompt: 'quiet luxury, tailored upholstery and a deeper warm tone',
  },
];

export const PAINTS = [
  { id: 'swiss', name: 'Swiss coffee', hex: '#E6DFD2' },
  { id: 'oak', name: 'Pale oak', hex: '#D8CBB8' },
  { id: 'sage', name: 'Sage', hex: '#8C9B86' },
  { id: 'sea', name: 'Slate water', hex: '#6E8B96' },
  { id: 'naval', name: 'Naval', hex: '#2C3A4A' },
  { id: 'clay', name: 'Clay', hex: '#C46B4A' },
  { id: 'forest', name: 'Forest', hex: '#2D5A43' },
] as const;

export const ROOM_LABELS: Record<RoomType, string> = {
  living: 'Living room',
  bedroom: 'Bedroom',
  dining: 'Dining room',
};

export const ASSETS: Record<AssetId, { src: string; label: string; ground: boolean }> = {
  sofa: { src: '/images/staging/sprites/sofa.jpg', label: 'Sofa', ground: true },
  armchair: { src: '/images/staging/sprites/armchair.jpg', label: 'Armchair', ground: true },
  'coffee-table': { src: '/images/staging/sprites/coffee-table.jpg', label: 'Coffee table', ground: true },
  plant: { src: '/images/staging/sprites/plant.jpg', label: 'Plant', ground: true },
  art: { src: '/images/staging/sprites/art.jpg', label: 'Artwork', ground: false },
  lamp: { src: '/images/staging/sprites/lamp.jpg', label: 'Lamp', ground: true },
  rug: { src: '/images/staging/sprites/rug.jpg', label: 'Rug', ground: false },
  bed: { src: '/images/staging/sprites/bed.jpg', label: 'Bed', ground: true },
  'dining-set': { src: '/images/staging/sprites/dining-set.jpg', label: 'Dining set', ground: true },
  sideboard: { src: '/images/staging/sprites/sideboard.jpg', label: 'Sideboard', ground: true },
};

export const DEFAULT_PAINT_REGION: PaintRegion = {
  x0: 0.28,
  y0: 0.16,
  x1: 0.74,
  y1: 0.66,
};

export type SampleRoom = {
  id: string;
  name: string;
  roomType: RoomType;
  src: string;
  paintRegion: PaintRegion;
};

export const SAMPLE_ROOMS: SampleRoom[] = [
  {
    id: 'sample-living',
    name: 'Living room',
    roomType: 'living',
    src: '/images/staging/rooms/living.jpg',
    paintRegion: { x0: 0.24, y0: 0.16, x1: 0.8, y1: 0.67 },
  },
  {
    id: 'sample-bedroom',
    name: 'Bedroom',
    roomType: 'bedroom',
    src: '/images/staging/rooms/bedroom.jpg',
    paintRegion: { x0: 0.64, y0: 0.16, x1: 0.93, y1: 0.68 },
  },
  {
    id: 'sample-dining',
    name: 'Dining room',
    roomType: 'dining',
    src: '/images/staging/rooms/dining.jpg',
    paintRegion: { x0: 0.26, y0: 0.16, x1: 0.72, y1: 0.67 },
  },
];

const piece = (
  asset: AssetId,
  x: number,
  y: number,
  w: number,
  z: number,
  flat?: number
): Placement => (flat === undefined ? { asset, x, y, w, z } : { asset, x, y, w, z, flat });

const livingRug = piece('rug', 0.5, 0.98, 0.52, 0, 0.36);
const bedroomRug = piece('rug', 0.52, 0.99, 0.56, 0, 0.38);
const diningRug = piece('rug', 0.48, 0.98, 0.46, 0, 0.38);

export const LAYOUTS: Record<StyleId, Record<RoomType, Placement[]>> = {
  scandinavian: {
    living: [
      livingRug,
      piece('art', 0.5, 0.42, 0.145, 1),
      piece('sofa', 0.5, 0.825, 0.38, 2),
      piece('plant', 0.15, 0.97, 0.105, 3),
      piece('coffee-table', 0.5, 0.93, 0.19, 4),
    ],
    bedroom: [
      bedroomRug,
      piece('art', 0.8, 0.5, 0.11, 1),
      piece('bed', 0.5, 0.97, 0.5, 2),
      piece('plant', 0.86, 0.9, 0.085, 3),
    ],
    dining: [
      diningRug,
      piece('art', 0.46, 0.4, 0.12, 1),
      piece('sideboard', 0.46, 0.84, 0.28, 2),
      piece('plant', 0.22, 0.9, 0.08, 3),
      piece('dining-set', 0.5, 0.95, 0.4, 4),
    ],
  },
  modern: {
    living: [
      livingRug,
      piece('art', 0.5, 0.4, 0.15, 1),
      piece('sofa', 0.46, 0.825, 0.36, 2),
      piece('armchair', 0.8, 0.96, 0.155, 3),
      piece('coffee-table', 0.52, 0.92, 0.17, 4),
    ],
    bedroom: [
      bedroomRug,
      piece('art', 0.8, 0.48, 0.12, 1),
      piece('bed', 0.48, 0.97, 0.5, 2),
    ],
    dining: [
      diningRug,
      piece('art', 0.5, 0.48, 0.14, 1),
      piece('dining-set', 0.48, 0.94, 0.42, 2),
    ],
  },
  japandi: {
    living: [
      livingRug,
      piece('art', 0.55, 0.4, 0.11, 1),
      piece('sofa', 0.48, 0.8, 0.34, 2),
      piece('plant', 0.18, 0.96, 0.09, 3),
    ],
    bedroom: [
      bedroomRug,
      piece('art', 0.78, 0.48, 0.09, 1),
      piece('bed', 0.5, 0.97, 0.46, 2),
      piece('plant', 0.84, 0.86, 0.07, 3),
    ],
    dining: [
      diningRug,
      piece('art', 0.52, 0.46, 0.1, 1),
      piece('plant', 0.32, 0.78, 0.07, 2),
      piece('dining-set', 0.5, 0.94, 0.36, 3),
    ],
  },
  midcentury: {
    living: [
      livingRug,
      piece('art', 0.46, 0.36, 0.11, 1),
      piece('sideboard', 0.58, 0.82, 0.26, 2),
      piece('lamp', 0.68, 0.48, 0.048, 3),
      piece('sofa', 0.36, 0.9, 0.32, 4),
      piece('armchair', 0.78, 0.97, 0.15, 5),
    ],
    bedroom: [
      bedroomRug,
      piece('art', 0.8, 0.48, 0.11, 1),
      piece('lamp', 0.78, 0.9, 0.05, 2),
      piece('bed', 0.46, 0.97, 0.48, 3),
    ],
    dining: [
      diningRug,
      piece('art', 0.34, 0.38, 0.11, 1),
      piece('sideboard', 0.48, 0.84, 0.28, 2),
      piece('lamp', 0.64, 0.5, 0.045, 3),
      piece('dining-set', 0.46, 0.95, 0.38, 4),
    ],
  },
  farmhouse: {
    living: [
      livingRug,
      piece('art', 0.5, 0.42, 0.13, 1),
      piece('sofa', 0.48, 0.8, 0.36, 2),
      piece('plant', 0.16, 0.97, 0.1, 3),
      piece('armchair', 0.8, 0.96, 0.15, 4),
      piece('coffee-table', 0.5, 0.93, 0.17, 5),
    ],
    bedroom: [
      bedroomRug,
      piece('art', 0.8, 0.5, 0.11, 1),
      piece('bed', 0.48, 0.97, 0.5, 2),
      piece('plant', 0.84, 0.9, 0.09, 3),
      piece('lamp', 0.22, 0.9, 0.05, 4),
    ],
    dining: [
      diningRug,
      piece('art', 0.46, 0.4, 0.12, 1),
      piece('sideboard', 0.46, 0.84, 0.26, 2),
      piece('plant', 0.22, 0.9, 0.08, 3),
      piece('dining-set', 0.5, 0.95, 0.4, 4),
    ],
  },
  luxury: {
    living: [
      livingRug,
      piece('art', 0.5, 0.4, 0.14, 1),
      piece('sofa', 0.46, 0.82, 0.36, 2),
      piece('plant', 0.15, 0.97, 0.1, 3),
      piece('armchair', 0.8, 0.96, 0.15, 4),
      piece('coffee-table', 0.5, 0.93, 0.17, 5),
    ],
    bedroom: [
      bedroomRug,
      piece('art', 0.8, 0.48, 0.12, 1),
      piece('lamp', 0.76, 0.9, 0.05, 2),
      piece('bed', 0.46, 0.97, 0.5, 3),
      piece('plant', 0.88, 0.88, 0.08, 4),
    ],
    dining: [
      diningRug,
      piece('art', 0.34, 0.38, 0.12, 1),
      piece('sideboard', 0.48, 0.84, 0.28, 2),
      piece('lamp', 0.64, 0.5, 0.045, 3),
      piece('plant', 0.22, 0.9, 0.075, 4),
      piece('dining-set', 0.46, 0.95, 0.4, 5),
    ],
  },
};
