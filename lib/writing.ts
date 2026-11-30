import fs from 'node:fs';
import path from 'node:path';
import * as React from 'react';
import { writingSnapshot } from '@/data/writing';
import { parseMarkdownWithFrontmatter } from '@/lib/markdown';
import {
  DEFAULT_SITE_URL,
  buildExcerpt,
  countWords,
  estimateReadingTimeMinutes,
  fetchSubstackWriting,
  slugify,
  stripHtmlToText,
} from '@/lib/substack';
import {
  WritingDataSchema,
  type WritingData,
  type WritingPost,
} from '@/lib/writing-schema';

const WRITING_DIR = path.join(process.cwd(), 'writing');

export function loadLocalMarkdownPosts(
  siteUrl: string = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL
): WritingPost[] {
  if (!fs.existsSync(WRITING_DIR)) {
    return [];
  }

  const normalizedSiteUrl = siteUrl.replace(/\/+$/, '');
  const entries = fs.readdirSync(WRITING_DIR);
  const posts: WritingPost[] = [];

  for (const entry of entries) {
    if (
      entry.toLowerCase() === 'readme.md' ||
      entry.startsWith('.') ||
      entry.startsWith('_') ||
      path.extname(entry).toLowerCase() !== '.md'
    ) {
      continue;
    }

    const fullPath = path.join(WRITING_DIR, entry);
    if (!fs.statSync(fullPath).isFile()) continue;

    const raw = fs.readFileSync(fullPath, 'utf8');
    const parsed = parseMarkdownWithFrontmatter(raw);

    if (parsed.frontmatter.draft) {
      continue;
    }

    const baseName = path.basename(entry, '.md');
    const slug = slugify(parsed.frontmatter.slug || baseName);
    if (!slug) continue;

    const title = parsed.frontmatter.title || baseName.replace(/-/g, ' ');
    const subtitle = parsed.frontmatter.subtitle || '';
    const plainText = stripHtmlToText(parsed.contentHtml);
    const wordCount = countWords(plainText);
    const excerpt =
      parsed.frontmatter.excerpt ||
      buildExcerpt(plainText || subtitle || title);

    const publishedAt = parsed.frontmatter.date
      ? /^\d{4}-\d{2}-\d{2}$/.test(parsed.frontmatter.date)
        ? parsed.frontmatter.date
        : new Date(parsed.frontmatter.date).toISOString()
      : new Date(fs.statSync(fullPath).mtimeMs).toISOString();

    const canonicalUrl =
      parsed.frontmatter.canonicalUrl ||
      `${normalizedSiteUrl}/writing/${slug}`;

    const coverImage = parsed.frontmatter.coverImage || null;

    posts.push({
      slug,
      title,
      subtitle,
      excerpt,
      publishedAt,
      canonicalUrl,
      coverImage,
      readingTimeMinutes: estimateReadingTimeMinutes(wordCount),
      wordCount,
      tags: parsed.frontmatter.tags ?? [],
      source: 'local',
      ...(parsed.contentHtml ? { contentHtml: parsed.contentHtml } : {}),
    });
  }

  return posts;
}

export function mergeWritingPosts(
  substackPosts: WritingPost[],
  existingSnapshotPosts: WritingPost[],
  localMarkdownPosts: WritingPost[]
): WritingPost[] {
  const merged = new Map<string, WritingPost>();

  for (const post of existingSnapshotPosts) {
    if (post.source === 'local') {
      merged.set(post.slug, post);
    }
  }

  for (const localPost of localMarkdownPosts) {
    merged.set(localPost.slug, localPost);
  }

  for (const substackPost of substackPosts) {
    const previous = merged.get(substackPost.slug) ??
      existingSnapshotPosts.find((p) => p.slug === substackPost.slug);

    merged.set(substackPost.slug, {
      ...substackPost,
      contentHtml: substackPost.contentHtml ?? previous?.contentHtml,
      tags:
        substackPost.tags.length > 0
          ? substackPost.tags
          : previous?.tags ?? [],
    });
  }

  return Array.from(merged.values()).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export interface ResolvedWritingData {
  data: WritingData;
  syncMode: 'live' | 'snapshot';
}

const cacheFn: <T extends (...args: never[]) => unknown>(fn: T) => T =
  typeof (React as { cache?: unknown }).cache === 'function'
    ? ((React as unknown as { cache: <T extends (...args: never[]) => unknown>(fn: T) => T }).cache)
    : (fn) => fn;

export const getWritingData = cacheFn(async function getWritingData(options?: {
  revalidateSeconds?: number;
}): Promise<ResolvedWritingData> {
  const localPosts = loadLocalMarkdownPosts();

  try {
    const liveData = await fetchSubstackWriting({
      revalidateSeconds: options?.revalidateSeconds ?? 900,
      cacheTags: ['substack-writing'],
    });

    const mergedPosts = mergeWritingPosts(
      liveData.posts,
      writingSnapshot.posts,
      localPosts
    );

    const validated = WritingDataSchema.parse({
      lastSyncedAt: liveData.lastSyncedAt,
      publication: liveData.publication,
      posts: mergedPosts,
    });

    return {
      data: validated,
      syncMode: 'live',
    };
  } catch (error) {
    console.warn(
      '[writing] Falling back to committed data/writing.json snapshot:',
      error instanceof Error ? error.message : error
    );

    const fallbackPosts = mergeWritingPosts(
      writingSnapshot.posts.filter((p) => p.source === 'substack'),
      writingSnapshot.posts,
      localPosts
    );

    return {
      data: WritingDataSchema.parse({
        ...writingSnapshot,
        posts: fallbackPosts,
      }),
      syncMode: 'snapshot',
    };
  }
});

export async function getWritingPostBySlug(
  slug: string
): Promise<{ post: WritingPost; data: WritingData; syncMode: 'live' | 'snapshot' } | null> {
  const resolved = await getWritingData();
  const post = resolved.data.posts.find((item) => item.slug === slug);
  if (!post) return null;
  return {
    post,
    data: resolved.data,
    syncMode: resolved.syncMode,
  };
}
