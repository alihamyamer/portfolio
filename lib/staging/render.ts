import { ASSETS } from './catalog';
import type { PaintRegion, Placement, StagePlan } from './types';

const MAX_EDGE = 1600;
const KEY_MIN = 236;
const KEY_SPREAD = 16;

export type RoomReading = {
  wallHex: string;
  brightness: number;
  light: 'Bright' | 'Even' | 'Dim';
};

export type RenderResult = {
  canvas: HTMLCanvasElement;
  ceilingShift: number;
};

const spriteCache = new Map<string, HTMLCanvasElement>();

export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not read that photo.'));
    image.src = src;
  });
}

export function readRoom(
  image: CanvasImageSource,
  width: number,
  height: number,
  region: PaintRegion
): RoomReading {
  const sampleWidth = 180;
  const sampleHeight = Math.max(1, Math.round((sampleWidth * height) / width));
  const canvas = document.createElement('canvas');
  canvas.width = sampleWidth;
  canvas.height = sampleHeight;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Could not read that photo.');
  context.drawImage(image, 0, 0, sampleWidth, sampleHeight);
  const { data } = context.getImageData(0, 0, sampleWidth, sampleHeight);

  let lumSum = 0;
  let count = 0;
  let wallR = 0;
  let wallG = 0;
  let wallB = 0;
  let wallCount = 0;

  const x0 = Math.floor(region.x0 * sampleWidth);
  const x1 = Math.ceil(region.x1 * sampleWidth);
  const y0 = Math.floor(region.y0 * sampleHeight);
  const y1 = Math.ceil(region.y1 * sampleHeight);

  for (let y = 0; y < sampleHeight; y += 1) {
    for (let x = 0; x < sampleWidth; x += 1) {
      const offset = (y * sampleWidth + x) * 4;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      const lum = luminance(r, g, b);
      lumSum += lum;
      count += 1;
      const inRegion = x >= x0 && x < x1 && y >= y0 && y < y1;
      if (!inRegion || lum < 150 || lum > 236 || saturation(r, g, b) > 0.22) continue;
      wallR += r;
      wallG += g;
      wallB += b;
      wallCount += 1;
    }
  }

  const brightness = count === 0 ? 0 : lumSum / count;
  const wallHex =
    wallCount === 0
      ? '#f4f1ea'
      : rgbToHex(wallR / wallCount, wallG / wallCount, wallB / wallCount);

  return {
    wallHex,
    brightness,
    light: brightness >= 185 ? 'Bright' : brightness >= 130 ? 'Even' : 'Dim',
  };
}

export async function renderStaging(
  image: HTMLImageElement,
  plan: StagePlan
): Promise<RenderResult> {
  if (typeof document === 'undefined') {
    throw new Error('Staging renders in the browser.');
  }

  const scale = Math.min(1, MAX_EDGE / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Could not stage that photo.');

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, width, height);

  const ceilingHeight = Math.max(1, Math.round(height * 0.035));
  const ceilingBefore = context.getImageData(
    Math.round(width * 0.4),
    0,
    Math.max(1, Math.round(width * 0.2)),
    ceilingHeight
  );

  if (plan.paint) {
    paintWalls(context, width, height, plan.paint);
  }

  const placements = [...plan.placements].sort((a, b) => a.z - b.z);
  for (const placement of placements) {
    const sprite = await keyedSprite(ASSETS[placement.asset].src);
    drawPlacement(context, sprite, placement, width, height, ASSETS[placement.asset].ground);
  }

  if (plan.grade) {
    context.save();
    context.globalCompositeOperation = 'soft-light';
    context.globalAlpha = plan.grade.alpha;
    context.fillStyle = plan.grade.color;
    context.fillRect(0, Math.round(height * 0.06), width, height);
    context.restore();
  }

  const ceilingAfter = context.getImageData(
    Math.round(width * 0.4),
    0,
    Math.max(1, Math.round(width * 0.2)),
    ceilingHeight
  );

  return { canvas, ceilingShift: meanAbsDiff(ceilingBefore.data, ceilingAfter.data) };
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not export the photo.'))),
      'image/jpeg',
      0.92
    );
  });
}

export async function withDisclosure(src: string): Promise<Blob> {
  const image = await loadHtmlImage(src);
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not export the photo.');
  context.drawImage(image, 0, 0);
  drawDisclosure(context, canvas.width, canvas.height);
  return canvasToBlob(canvas);
}

function drawDisclosure(context: CanvasRenderingContext2D, width: number, height: number) {
  const label = 'VIRTUALLY STAGED';
  const fontSize = Math.max(12, Math.round(width * 0.018));
  context.save();
  context.font = `600 ${fontSize}px ui-sans-serif, system-ui, sans-serif`;
  const padX = fontSize;
  const padY = fontSize * 0.55;
  const textWidth = context.measureText(label).width;
  const boxWidth = textWidth + padX * 2;
  const boxHeight = fontSize + padY * 2;
  const x = Math.round(width * 0.028);
  const y = height - boxHeight - Math.round(height * 0.035);
  context.fillStyle = 'rgba(28, 25, 23, 0.78)';
  roundRect(context, x, y, boxWidth, boxHeight, boxHeight / 2);
  context.fill();
  context.fillStyle = '#faf7f2';
  context.textBaseline = 'middle';
  context.fillText(label, x + padX, y + boxHeight / 2);
  context.restore();
}

async function keyedSprite(src: string): Promise<HTMLCanvasElement> {
  const cached = spriteCache.get(src);
  if (cached) return cached;

  const image = await loadHtmlImage(src);
  const source = document.createElement('canvas');
  source.width = image.naturalWidth;
  source.height = image.naturalHeight;
  const sourceContext = source.getContext('2d', { willReadFrequently: true });
  if (!sourceContext) throw new Error('Could not prepare a furnishing.');
  sourceContext.drawImage(image, 0, 0);
  const imageData = sourceContext.getImageData(0, 0, source.width, source.height);
  knockOutBackground(imageData);
  sourceContext.putImageData(imageData, 0, 0);

  const bounds = opaqueBounds(imageData);
  if (!bounds) throw new Error('A furnishing came through blank.');

  const cropped = document.createElement('canvas');
  cropped.width = bounds.width;
  cropped.height = bounds.height;
  const croppedContext = cropped.getContext('2d');
  if (!croppedContext) throw new Error('Could not prepare a furnishing.');
  croppedContext.drawImage(
    source,
    bounds.x,
    bounds.y,
    bounds.width,
    bounds.height,
    0,
    0,
    bounds.width,
    bounds.height
  );
  spriteCache.set(src, cropped);
  return cropped;
}

function knockOutBackground(imageData: ImageData) {
  const { width, height, data } = imageData;
  const total = width * height;
  const background = new Uint8Array(total);
  const stack = new Int32Array(total);
  let pointer = 0;

  const push = (x: number, y: number) => {
    const index = y * width + x;
    if (background[index] || !isBackdrop(data, index)) return;
    background[index] = 1;
    stack[pointer] = index;
    pointer += 1;
  };

  for (let x = 0; x < width; x += 1) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    push(0, y);
    push(width - 1, y);
  }

  while (pointer > 0) {
    pointer -= 1;
    const index = stack[pointer];
    const x = index % width;
    const y = (index - x) / width;
    if (x > 0) push(x - 1, y);
    if (x + 1 < width) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y + 1 < height) push(x, y + 1);
  }

  for (let pass = 0; pass < 2; pass += 1) {
    for (let index = 0; index < total; index += 1) {
      if (background[index]) continue;
      const x = index % width;
      const y = (index - x) / width;
      const neighbor =
        (x > 0 && background[index - 1]) ||
        (x + 1 < width && background[index + 1]) ||
        (y > 0 && background[index - width]) ||
        (y + 1 < height && background[index + width]);
      if (!neighbor) continue;
      const offset = index * 4;
      const min = Math.min(data[offset], data[offset + 1], data[offset + 2]);
      if (min > 228) background[index] = 1;
    }
  }

  for (let index = 0; index < total; index += 1) {
    if (background[index]) data[index * 4 + 3] = 0;
  }
}

function isBackdrop(data: Uint8ClampedArray, index: number): boolean {
  const offset = index * 4;
  const r = data[offset];
  const g = data[offset + 1];
  const b = data[offset + 2];
  const min = Math.min(r, g, b);
  const max = Math.max(r, g, b);
  return min >= KEY_MIN && max - min <= KEY_SPREAD;
}

function opaqueBounds(imageData: ImageData) {
  const { width, height, data } = imageData;
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] < 16) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX || maxY < minY) return null;
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

function drawPlacement(
  context: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  placement: Placement,
  width: number,
  height: number,
  ground: boolean
) {
  const drawWidth = placement.w * width;
  const aspect = sprite.height / sprite.width;
  const squash = placement.flat ?? 1;
  const drawHeight = drawWidth * aspect * squash;
  const x = placement.x * width - drawWidth / 2;
  const y = placement.y * height - drawHeight;

  if (ground && !placement.flat) {
    context.save();
    context.translate(x + drawWidth / 2, y + drawHeight - 2);
    context.scale(1, 0.22);
    context.fillStyle = 'rgba(48, 32, 18, 0.2)';
    context.beginPath();
    context.ellipse(0, 0, drawWidth * 0.34, drawWidth * 0.34, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  context.save();
  if (placement.asset === 'art') {
    context.shadowColor = 'rgba(28, 25, 23, 0.22)';
    context.shadowBlur = 14;
    context.shadowOffsetY = 6;
  }
  context.drawImage(sprite, x, y, drawWidth, drawHeight);
  context.restore();
}

function paintWalls(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  paint: NonNullable<StagePlan['paint']>
) {
  const imageData = context.getImageData(0, 0, width, height);
  const { data } = imageData;
  const [targetR, targetG, targetB] = hexToRgb(paint.hex);
  const targetLum = Math.max(1, luminance(targetR, targetG, targetB));
  const wall = paint.wallHex ? hexToRgb(paint.wallHex) : [232, 230, 226];
  const fade = 0.045;

  for (let y = 0; y < height; y += 1) {
    const ny = y / height;
    if (ny > 0.72) continue;
    for (let x = 0; x < width; x += 1) {
      const nx = x / width;
      const offset = (y * width + x) * 4;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      const lum = luminance(r, g, b);
      if (lum < 90 || lum > 252) continue;
      if (saturation(r, g, b) > 0.28) continue;
      if (chromaDistance(r, g, b, wall) > 0.05) continue;

      let mask = 1;
      if (paint.accentOnly) {
        mask = feather(nx, ny, paint.region, fade);
        if (mask <= 0) continue;
      }

      const scale = lum / targetLum;
      data[offset] = clamp(r + (targetR * scale - r) * mask);
      data[offset + 1] = clamp(g + (targetG * scale - g) * mask);
      data[offset + 2] = clamp(b + (targetB * scale - b) * mask);
    }
  }

  context.putImageData(imageData, 0, 0);
}

function chromaDistance(r: number, g: number, b: number, wall: [number, number, number]): number {
  const sum = r + g + b || 1;
  const wallSum = wall[0] + wall[1] + wall[2] || 1;
  return Math.hypot(r / sum - wall[0] / wallSum, g / sum - wall[1] / wallSum, b / sum - wall[2] / wallSum);
}

function feather(
  nx: number,
  ny: number,
  region: { x0: number; y0: number; x1: number; y1: number },
  fade: number
): number {
  const dx = Math.min(nx - region.x0, region.x1 - nx);
  const dy = Math.min(ny - region.y0, region.y1 - ny);
  const edge = Math.min(dx, dy);
  if (edge <= 0) return 0;
  if (edge >= fade) return 1;
  return edge / fade;
}

function meanAbsDiff(left: Uint8ClampedArray, right: Uint8ClampedArray): number {
  const length = Math.min(left.length, right.length);
  if (length === 0) return 0;
  let sum = 0;
  let count = 0;
  for (let index = 0; index < length; index += 4) {
    sum += Math.abs(left[index] - right[index]);
    sum += Math.abs(left[index + 1] - right[index + 1]);
    sum += Math.abs(left[index + 2] - right[index + 2]);
    count += 3;
  }
  return count === 0 ? 0 : sum / count;
}

function luminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function saturation(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((channel) => clamp(channel).toString(16).padStart(2, '0')).join('')}`;
}

function hexToRgb(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function clamp(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function roundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}
