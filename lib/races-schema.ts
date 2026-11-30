import { z } from 'zod';

export const RaceSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    date: z.string().min(1),
    location: z.string().min(1),
    url: z
      .string()
      .regex(
        /^$|^https?:\/\/\S+$/,
        'Expected valid http(s) URL or empty string'
      ),
  })
  .strict();

export const RacesDataSchema = z
  .object({
    lastUpdated: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected ISO date YYYY-MM-DD'),
    races: z.array(RaceSchema),
  })
  .strict()
  .superRefine((data, ctx) => {
    const seenIds = new Set<string>();
    data.races.forEach((race, index) => {
      if (seenIds.has(race.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['races', index, 'id'],
          message: `Duplicate race id "${race.id}"`,
        });
      }
      seenIds.add(race.id);
    });
  });

export type Race = z.infer<typeof RaceSchema>;
export type RacesData = z.infer<typeof RacesDataSchema>;

/**
 * Strict JSON Schema used for LLM structured tool/schema extraction,
 * paired with runtime `RacesDataSchema.parse(...)` validation after extraction.
 */
export const RACES_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['lastUpdated', 'races'],
  properties: {
    lastUpdated: {
      type: 'string',
      description: 'Date of sync in YYYY-MM-DD format.',
    },
    races: {
      type: 'array',
      description:
        'Upcoming goal races ordered chronologically from earliest to latest.',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'name', 'date', 'location', 'url'],
        properties: {
          id: {
            type: 'string',
            description:
              'Unique string identifier (e.g. "1", "2", "3" in chronological order).',
          },
          name: {
            type: 'string',
            description: 'Official or common race name (e.g. "BMO Marathon").',
          },
          date: {
            type: 'string',
            description:
              'Human-readable race date (e.g. "May 3, 2026" or "September 20, 2026").',
          },
          location: {
            type: 'string',
            description:
              'Concise city or region for the race (e.g. "Vancouver", "North Vancouver", "Tri-Cities").',
          },
          url: {
            type: 'string',
            description:
              'Official http(s) race website URL, or empty string "" if unknown.',
          },
        },
      },
    },
  },
} as const;
