import { z } from 'zod';

export const SkillGroupVariantSchema = z.enum(['highlight', 'neutral']);

export const SkillGroupSchema = z
  .object({
    title: z.string().min(1),
    variant: SkillGroupVariantSchema,
    skills: z.array(z.string().min(1)).min(1),
  })
  .strict();

export const ExperienceItemSchema = z
  .object({
    role: z.string().min(1),
    company: z.string().min(1),
    location: z.string().min(1),
    period: z.string().min(1),
    highlights: z.array(z.string().min(1)).min(1),
  })
  .strict();

export const EducationItemSchema = z
  .object({
    degree: z.string().min(1),
    institution: z.string().min(1),
    period: z.string().min(1),
    details: z.array(z.string().min(1)),
  })
  .strict();

export const VolunteeringItemSchema = z
  .object({
    role: z.string().min(1),
    organization: z.string().min(1),
    period: z.string().min(1),
    description: z.string().min(1),
  })
  .strict();

export const WhoIAmSchema = z
  .object({
    paragraphs: z.array(z.string().min(1)).min(1),
  })
  .strict();

export const AboutDataSchema = z
  .object({
    lastUpdated: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected ISO date YYYY-MM-DD'),
    whoIAm: WhoIAmSchema,
    skillGroups: z.array(SkillGroupSchema).min(1),
    experience: z.array(ExperienceItemSchema).min(1),
    education: z.array(EducationItemSchema).min(1),
    volunteering: z.array(VolunteeringItemSchema),
  })
  .strict();

export type SkillGroupVariant = z.infer<typeof SkillGroupVariantSchema>;
export type SkillGroup = z.infer<typeof SkillGroupSchema>;
export type ExperienceItem = z.infer<typeof ExperienceItemSchema>;
export type EducationItem = z.infer<typeof EducationItemSchema>;
export type VolunteeringItem = z.infer<typeof VolunteeringItemSchema>;
export type WhoIAm = z.infer<typeof WhoIAmSchema>;
export type AboutData = z.infer<typeof AboutDataSchema>;

/**
 * Strict JSON Schema compatible with OpenAI Structured Outputs (`strict: true`),
 * paired with runtime `AboutDataSchema.parse(...)` validation after extraction.
 */
export const ABOUT_OPENAI_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'lastUpdated',
    'whoIAm',
    'skillGroups',
    'experience',
    'education',
    'volunteering',
  ],
  properties: {
    lastUpdated: {
      type: 'string',
      description: 'Date of sync in YYYY-MM-DD format.',
    },
    whoIAm: {
      type: 'object',
      additionalProperties: false,
      required: ['paragraphs'],
      properties: {
        paragraphs: {
          type: 'array',
          description: 'First-person bio paragraphs for the Who I Am card.',
          items: { type: 'string' },
        },
      },
    },
    skillGroups: {
      type: 'array',
      description:
        'Categorized skill groups. Use variant "highlight" for core competencies and "neutral" for technical/data tools.',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['title', 'variant', 'skills'],
        properties: {
          title: { type: 'string' },
          variant: { type: 'string', enum: ['highlight', 'neutral'] },
          skills: {
            type: 'array',
            items: { type: 'string' },
          },
        },
      },
    },
    experience: {
      type: 'array',
      description: 'Work experience ordered from most recent to oldest.',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['role', 'company', 'location', 'period', 'highlights'],
        properties: {
          role: { type: 'string' },
          company: { type: 'string' },
          location: { type: 'string' },
          period: { type: 'string' },
          highlights: {
            type: 'array',
            items: { type: 'string' },
          },
        },
      },
    },
    education: {
      type: 'array',
      description: 'Academic degrees and education history.',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['degree', 'institution', 'period', 'details'],
        properties: {
          degree: { type: 'string' },
          institution: { type: 'string' },
          period: { type: 'string' },
          details: {
            type: 'array',
            items: { type: 'string' },
          },
        },
      },
    },
    volunteering: {
      type: 'array',
      description: 'Community involvement and mentorship roles.',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['role', 'organization', 'period', 'description'],
        properties: {
          role: { type: 'string' },
          organization: { type: 'string' },
          period: { type: 'string' },
          description: { type: 'string' },
        },
      },
    },
  },
} as const;
