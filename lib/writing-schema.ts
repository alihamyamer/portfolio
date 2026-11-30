import { z } from 'zod';

const HttpUrlSchema = z
  .string()
  .regex(/^https?:\/\/\S+$/, 'Expected valid HTTP(S) URL');

const IsoDateTimeOrDateSchema = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2}))?$/,
    'Expected ISO 8601 date or datetime'
  );

export const WritingPostSourceSchema = z.enum(['substack', 'local']);

export const WritingPostSchema = z
  .object({
    slug: z
      .string()
      .min(1)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Expected URL-safe kebab-case slug'),
    title: z.string().min(1),
    subtitle: z.string(),
    excerpt: z.string().min(1),
    publishedAt: IsoDateTimeOrDateSchema,
    canonicalUrl: HttpUrlSchema,
    coverImage: HttpUrlSchema.nullable(),
    readingTimeMinutes: z.number().int().min(1),
    wordCount: z.number().int().nonnegative(),
    tags: z.array(z.string().min(1)),
    source: WritingPostSourceSchema,
    contentHtml: z.string().min(1).optional(),
  })
  .strict();

export const WritingPublicationSchema = z
  .object({
    name: z.string().min(1),
    description: z.string(),
    url: HttpUrlSchema,
    rssUrl: HttpUrlSchema,
    subscribeUrl: HttpUrlSchema,
    author: z.string().min(1),
  })
  .strict();

export const WritingDataSchema = z
  .object({
    lastSyncedAt: IsoDateTimeOrDateSchema,
    publication: WritingPublicationSchema,
    posts: z.array(WritingPostSchema),
  })
  .strict();

export type WritingPostSource = z.infer<typeof WritingPostSourceSchema>;
export type WritingPost = z.infer<typeof WritingPostSchema>;
export type WritingPublication = z.infer<typeof WritingPublicationSchema>;
export type WritingData = z.infer<typeof WritingDataSchema>;
