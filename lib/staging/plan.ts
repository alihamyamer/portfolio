import { z } from 'zod';
import { ASSETS, LAYOUTS, PAINTS, ROOM_LABELS, STYLES } from './catalog';
import {
  OPERATIONS,
  ROOM_TYPES,
  STYLE_IDS,
  type Operation,
  type PaintRegion,
  type Placement,
  type StageInput,
  type StagePlan,
  type StyleId,
} from './types';

const HEX = /^#[0-9A-Fa-f]{6}$/;

const regionSchema = z
  .object({
    x0: z.number().min(0).max(1),
    y0: z.number().min(0).max(1),
    x1: z.number().min(0).max(1),
    y1: z.number().min(0).max(1),
  })
  .refine((region) => region.x1 > region.x0 && region.y1 > region.y0, {
    message: 'Paint region is empty.',
  });

export const stageRequestSchema = z
  .object({
    roomType: z.enum(ROOM_TYPES),
    style: z.enum(STYLE_IDS).nullable(),
    operation: z.enum(OPERATIONS),
    paintHex: z.string().regex(HEX).nullable(),
    accentOnly: z.boolean(),
    region: regionSchema,
    wallHex: z.string().regex(HEX).nullable(),
  })
  .superRefine((input, ctx) => {
    if (input.operation === 'stage' && !input.style) {
      ctx.addIssue({
        code: 'custom',
        path: ['style'],
        message: 'Choose a style to stage the room.',
      });
    }
    if (input.operation === 'paint' && !input.paintHex) {
      ctx.addIssue({
        code: 'custom',
        path: ['paintHex'],
        message: 'Choose a paint color.',
      });
    }
  });

export function paintName(hex: string): string {
  const match = PAINTS.find((paint) => paint.hex.toLowerCase() === hex.toLowerCase());
  return match ? match.name : 'Custom';
}

function uniquePieces(placements: Placement[]): string[] {
  const seen = new Set<string>();
  const labels: string[] = [];
  const ordered = [...placements].sort((a, b) => a.z - b.z);
  for (const placement of ordered) {
    const label = ASSETS[placement.asset].label;
    if (seen.has(label)) continue;
    seen.add(label);
    labels.push(label);
  }
  return labels;
}

function paintBlock(input: StageInput): StagePlan['paint'] {
  if (!input.paintHex) return null;
  if (input.operation === 'declutter') return null;
  return {
    hex: input.paintHex,
    name: paintName(input.paintHex),
    accentOnly: input.accentOnly,
    region: input.region,
    wallHex: input.wallHex,
  };
}

export function buildPlan(input: StageInput): StagePlan {
  const style: StyleId | null = input.operation === 'stage' ? input.style : null;
  const placements =
    input.operation === 'stage' && input.style
      ? LAYOUTS[input.style][input.roomType]
      : [];
  const grade =
    input.operation === 'stage' && input.style
      ? STYLES.find((item) => item.id === input.style)?.grade ?? null
      : null;

  return {
    provider: 'on-device',
    operation: input.operation,
    roomType: input.roomType,
    style,
    placements,
    paint: paintBlock(input),
    grade,
    pieces: uniquePieces(placements),
  };
}

export function buildHostedPrompt(input: StageInput): string {
  const room = ROOM_LABELS[input.roomType].toLowerCase();
  const style = STYLES.find((item) => item.id === input.style);
  const paint = input.paintHex
    ? `Repaint the walls ${paintName(input.paintHex)} (${input.paintHex}), preserving shading and the way light falls.`
    : 'Keep the existing wall color.';
  const furnish =
    input.operation === 'paint'
      ? 'Do not add or remove furniture.'
      : input.operation === 'declutter'
        ? 'Remove furniture, clutter, and decor. Leave the architecture and floor bare.'
        : `Furnish it ${style?.prompt ?? 'in a calm, saleable interior style'}. Add a rug and artwork where the wall is blank.`;

  return [
    `Edit this real-estate photo of a ${room}.`,
    furnish,
    paint,
    'Preserve the exact architecture: windows, the view through the windows, doors, ceiling, floor boundaries, camera angle, and framing.',
    'Do not add people, pets, text, logos, or watermarks.',
    'Photorealistic daylight and natural contact shadows.',
  ].join(' ');
}

export function parseStageInput(payload: unknown): StageInput {
  return stageRequestSchema.parse(payload);
}

export function formatStageError(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'The staging request was not valid.';
}

export function regionFromUnknown(value: unknown): PaintRegion | null {
  const parsed = regionSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
