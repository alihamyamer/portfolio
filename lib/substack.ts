import {
  WritingDataSchema,
  type WritingData,
  type WritingPost,
  type WritingPublication,
} from '@/lib/writing-schema';

export const DEFAULT_SUBSTACK_URL = 'https://alihamyamer.substack.com';
export const DEFAULT_SITE_URL = 'https://ali-amer.org';

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
  copy: '©',
};

export function normalizeSubstackUrl(overrideUrl?: string): string {
  const candidate = (
    overrideUrl ||
    process.env.SUBSTACK_URL ||
    process.env.NEXT_PUBLIC_SUBSTACK_URL ||
    DEFAULT_SUBSTACK_URL
  )
    .trim()
    .replace(/\/+$/, '');

  if (!candidate) {
    return DEFAULT_SUBSTACK_URL;
  }

  if (/^https?:\/\//i.test(candidate)) {
    return candidate.replace(/\/feed$/i, '');
  }

  if (candidate.includes('.')) {
    return `https://${candidate.replace(/\/feed$/i, '')}`;
  }

  return `https://${candidate}.substack.com`;
}

export function decodeHtmlEntities(input: string): string {
  return input.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (full, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : full;
    }
    if (entity.startsWith('#')) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : full;
    }
    return NAMED_ENTITIES[entity] ?? full;
  });
}

function removeBalancedDivByClass(html: string, targetClassSubstring: string): string {
  let result = html;
  const openRegex = new RegExp(
    `<div\\b[^>]*\\bclass=["'][^"']*${targetClassSubstring}[^"']*["'][^>]*>`,
    'i'
  );

  let guard = 0;
  while (guard < 50) {
    guard += 1;
    const match = openRegex.exec(result);
    if (!match || match.index === undefined) break;

    const startIdx = match.index;
    const tagRegex = /<\/?div\b[^>]*>/gi;
    tagRegex.lastIndex = startIdx + match[0].length;

    let depth = 1;
    let endIdx = -1;
    let tagMatch: RegExpExecArray | null;

    while ((tagMatch = tagRegex.exec(result)) !== null) {
      if (tagMatch[0].startsWith('</')) {
        depth -= 1;
      } else if (!tagMatch[0].endsWith('/>')) {
        depth += 1;
      }
      if (depth === 0) {
        endIdx = tagMatch.index + tagMatch[0].length;
        break;
      }
    }

    if (endIdx === -1) {
      result = result.slice(0, startIdx);
      break;
    }

    result = result.slice(0, startIdx) + result.slice(endIdx);
  }

  return result;
}

function simplifyCaptionedImages(html: string): string {
  return html.replace(
    /<div\b[^>]*class=["'][^"']*captioned-image-container[^"']*["'][^>]*>([\s\S]*?)<\/figure>\s*<\/div>/gi,
    (_full, inner: string) => {
      const imgTagMatch = inner.match(/<img\b[^>]*>/i);
      if (!imgTagMatch) return '';

      const srcMatch = imgTagMatch[0].match(/\bsrc=["']([^"']+)["']/i);
      if (!srcMatch) return '';

      const altMatch = imgTagMatch[0].match(/\balt=["']([^"']*)["']/i);
      const captionMatch = inner.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i);

      const safeSrc = srcMatch[1];
      const safeAlt = altMatch ? altMatch[1] : '';
      const captionHtml = captionMatch
        ? `<figcaption>${captionMatch[1].trim()}</figcaption>`
        : '';

      return `<figure><img src="${safeSrc}" alt="${safeAlt}" loading="lazy" />${captionHtml}</figure>`;
    }
  );
}

export function cleanSubstackHtml(rawHtml: string): string {
  let html = rawHtml;

  html = removeBalancedDivByClass(html, 'subscription-widget-wrap-editor');
  html = removeBalancedDivByClass(html, 'subscription-widget');
  html = removeBalancedDivByClass(html, 'image-link-expand');
  html = simplifyCaptionedImages(html);

  html = html.replace(
    /<p\b[^>]*class=["'][^"']*button-wrapper[^"']*["'][^>]*>[\s\S]*?<\/p>/gi,
    ''
  );

  html = html.replace(/<(script|style|iframe|form|input|button)\b[\s\S]*?<\/\1>/gi, '');
  html = html.replace(/<(input|hr|br)\b[^>]*\/?>/gi, (tag) => {
    if (/^<hr/i.test(tag)) return '<hr />';
    if (/^<br/i.test(tag)) return '<br />';
    return '';
  });

  html = html.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  html = html.replace(/\s+data-(?:attrs|component-name)\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
  html = html.replace(/href\s*=\s*(["'])\s*javascript:[^"']*\1/gi, 'href="#"');

  html = html.replace(/<div>\s*(<hr\s*\/?>)\s*<\/div>/gi, '$1');
  html = html.replace(/<p>\s*(?:&nbsp;|\u00a0)?\s*<\/p>/gi, '');
  html = html.replace(/^(?:<hr\s*\/?>\s*)+/i, '');
  html = html.replace(/(?:\s*<hr\s*\/?>)+$/i, '');

  return html.trim();
}

export function stripHtmlToText(html: string): string {
  const withBlockBreaks = html
    .replace(/<\/(p|div|li|h[1-6]|blockquote|tr)>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '');

  return decodeHtmlEntities(withBlockBreaks)
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildExcerpt(plainText: string, maxLength = 220): string {
  const cleaned = plainText.trim();
  if (!cleaned) return '';
  if (cleaned.length <= maxLength) return cleaned;

  const sliced = cleaned.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const cutoff = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cutoff.replace(/[.,;:!?-]+$/, '')}…`;
}

export function countWords(plainText: string): number {
  const trimmed = plainText.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function estimateReadingTimeMinutes(wordCount: number): number {
  return Math.max(1, Math.round(wordCount / 200));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extractSlugFromUrl(url: string, fallbackTitle: string): string {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split('/').filter(Boolean);
    const pIndex = segments.indexOf('p');
    if (pIndex !== -1 && segments[pIndex + 1]) {
      return slugify(segments[pIndex + 1]);
    }
    if (segments.length > 0) {
      return slugify(segments[segments.length - 1]);
    }
  } catch {
    // Fall back to slugified title
  }
  return slugify(fallbackTitle) || 'post';
}

function extractXmlTag(xml: string, tagName: string): string | undefined {
  const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(
    `<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`,
    'i'
  );
  const match = regex.exec(xml);
  if (!match) return undefined;

  const inner = match[1].trim();
  const cdataMatch = inner.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
  return cdataMatch ? cdataMatch[1].trim() : decodeHtmlEntities(inner);
}

function extractAllXmlTags(xml: string, tagName: string): string[] {
  const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(
    `<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`,
    'gi'
  );
  const results: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(xml)) !== null) {
    const inner = match[1].trim();
    const cdataMatch = inner.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
    const value = cdataMatch ? cdataMatch[1].trim() : decodeHtmlEntities(inner);
    if (value) results.push(value);
  }
  return results;
}

function extractEnclosureImageUrl(itemXml: string): string | null {
  const match = itemXml.match(/<enclosure\b([^>]*)\/?>/i);
  if (!match) return null;

  const attrs = match[1];
  const typeMatch = attrs.match(/\btype=["']([^"']+)["']/i);
  if (typeMatch && !typeMatch[1].toLowerCase().startsWith('image/')) {
    return null;
  }

  const urlMatch = attrs.match(/\burl=["']([^"']+)["']/i);
  if (!urlMatch) return null;
  const decoded = decodeHtmlEntities(urlMatch[1].trim());
  return /^https?:\/\//i.test(decoded) ? decoded : null;
}

interface RssParsedFeed {
  publication: WritingPublication;
  channelImageUrl: string | null;
  items: Array<{
    slug: string;
    title: string;
    subtitle: string;
    canonicalUrl: string;
    publishedAt: string;
    enclosureUrl: string | null;
    categories: string[];
    contentHtml?: string;
    plainText: string;
  }>;
}

export function parseSubstackRss(xml: string, baseUrl: string): RssParsedFeed {
  const firstItemIdx = xml.search(/<item[\s>]/i);
  const channelHeader = firstItemIdx !== -1 ? xml.slice(0, firstItemIdx) : xml;

  const channelTitle = extractXmlTag(channelHeader, 'title') || "Ali's Substack";
  const channelDescription = extractXmlTag(channelHeader, 'description') || '';
  const channelLink = (extractXmlTag(channelHeader, 'link') || baseUrl).replace(
    /\/+$/,
    ''
  );
  const channelAuthor =
    extractXmlTag(channelHeader, 'itunes:author') ||
    extractXmlTag(channelHeader, 'dc:creator') ||
    extractXmlTag(channelHeader, 'copyright') ||
    'Ali Amer';

  const channelImageBlock = extractXmlTag(channelHeader, 'image') || '';
  const channelImageUrl = extractXmlTag(channelImageBlock, 'url') || null;

  const itemRegex = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
  const items: RssParsedFeed['items'] = [];
  let itemMatch: RegExpExecArray | null;

  while ((itemMatch = itemRegex.exec(xml)) !== null) {
    const itemXml = itemMatch[1];
    const title = extractXmlTag(itemXml, 'title');
    const link = extractXmlTag(itemXml, 'link') || extractXmlTag(itemXml, 'guid');
    if (!title || !link) continue;

    const rawSubtitle = extractXmlTag(itemXml, 'description') || '';
    const rawPubDate = extractXmlTag(itemXml, 'pubDate');
    const parsedDate = rawPubDate ? new Date(rawPubDate) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const rawContentEncoded = extractXmlTag(itemXml, 'content:encoded');
    const cleanedHtml = rawContentEncoded
      ? cleanSubstackHtml(rawContentEncoded)
      : undefined;
    const plainText = cleanedHtml
      ? stripHtmlToText(cleanedHtml)
      : stripHtmlToText(rawSubtitle);

    const enclosureUrl = extractEnclosureImageUrl(itemXml);
    const categories = extractAllXmlTags(itemXml, 'category');
    const slug = extractSlugFromUrl(link, title);

    items.push({
      slug,
      title,
      subtitle: stripHtmlToText(rawSubtitle),
      canonicalUrl: link,
      publishedAt,
      enclosureUrl,
      categories,
      contentHtml: cleanedHtml || undefined,
      plainText,
    });
  }

  return {
    publication: {
      name: channelTitle,
      description: channelDescription,
      url: channelLink || baseUrl,
      rssUrl: `${channelLink || baseUrl}/feed`,
      subscribeUrl: `${channelLink || baseUrl}/subscribe`,
      author: channelAuthor,
    },
    channelImageUrl,
    items,
  };
}

interface SubstackArchivePost {
  slug?: string;
  title?: string;
  subtitle?: string | null;
  description?: string | null;
  canonical_url?: string;
  post_date?: string;
  cover_image?: string | null;
  wordcount?: number | null;
  truncated_body_text?: string | null;
  audience?: string;
  postTags?: Array<{
    name?: string;
    slug?: string;
    hidden?: boolean;
  }>;
  publishedBylines?: Array<{
    name?: string;
    publicationUsers?: Array<{
      publication?: {
        name?: string;
        hero_text?: string;
        logo_url?: string;
      };
    }>;
  }>;
}

const FETCH_HEADERS = {
  'User-Agent': 'ali-amer-portfolio/1.0 (+https://ali-amer.org)',
  Accept: 'application/rss+xml, application/xml, text/xml, application/json, */*',
};

export interface FetchSubstackOptions {
  substackUrl?: string;
  revalidateSeconds?: number;
  cacheTags?: string[];
  timeoutMs?: number;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit & { next?: { revalidate?: number; tags?: string[] } },
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

function isSameSubstackAsset(urlA: string | null, urlB: string | null): boolean {
  if (!urlA || !urlB) return false;
  if (urlA === urlB) return true;

  const extractS3Filename = (u: string): string | null => {
    const decoded = decodeURIComponent(u);
    const match = decoded.match(/\/public\/images\/([^/?#"']+)/i);
    return match ? match[1] : null;
  };

  const fileA = extractS3Filename(urlA);
  const fileB = extractS3Filename(urlB);
  return Boolean(fileA && fileB && fileA === fileB);
}

export async function fetchSubstackWriting(
  options: FetchSubstackOptions = {}
): Promise<WritingData> {
  const baseUrl = normalizeSubstackUrl(options.substackUrl);
  const timeoutMs = options.timeoutMs ?? 10_000;
  const nextFetchConfig =
    options.revalidateSeconds !== undefined
      ? {
          revalidate: options.revalidateSeconds,
          tags: options.cacheTags ?? ['substack-writing'],
        }
      : undefined;

  const [rssResult, archiveResult] = await Promise.allSettled([
    fetchWithTimeout(
      `${baseUrl}/feed`,
      {
        headers: FETCH_HEADERS,
        ...(nextFetchConfig ? { next: nextFetchConfig } : { cache: 'no-store' }),
      },
      timeoutMs
    ).then(async (res) => {
      if (!res.ok) {
        throw new Error(`Substack RSS responded with HTTP ${res.status}`);
      }
      return res.text();
    }),
    (async () => {
      const collected: SubstackArchivePost[] = [];
      const pageSize = 12;
      const maxPages = 5;

      for (let page = 0; page < maxPages; page += 1) {
        const offset = page * pageSize;
        const archiveQuery =
          offset > 0
            ? `sort=new&offset=${offset}&limit=${pageSize}`
            : `sort=new&limit=${pageSize}`;
        const res = await fetchWithTimeout(
          `${baseUrl}/api/v1/archive?${archiveQuery}`,
          {
            headers: {
              ...FETCH_HEADERS,
              Accept: 'application/json',
            },
            ...(nextFetchConfig ? { next: nextFetchConfig } : { cache: 'no-store' }),
          },
          timeoutMs
        );
        if (!res.ok) {
          if (page === 0) {
            throw new Error(`Substack archive API responded with HTTP ${res.status}`);
          }
          break;
        }
        const json = (await res.json()) as unknown;
        let batch: SubstackArchivePost[] = [];
        if (Array.isArray(json)) {
          batch = json as SubstackArchivePost[];
        } else if (
          json &&
          typeof json === 'object' &&
          'posts' in json &&
          Array.isArray((json as { posts: unknown }).posts)
        ) {
          batch = (json as { posts: SubstackArchivePost[] }).posts;
        }
        collected.push(...batch);
        if (batch.length < pageSize) {
          break;
        }
      }

      return collected;
    })(),
  ]);

  if (rssResult.status === 'rejected' && archiveResult.status === 'rejected') {
    throw new Error(
      `Unable to reach Substack at ${baseUrl}: RSS (${String(
        rssResult.reason
      )}); Archive (${String(archiveResult.reason)})`
    );
  }

  const parsedRss =
    rssResult.status === 'fulfilled'
      ? parseSubstackRss(rssResult.value, baseUrl)
      : null;

  const archivePosts =
    archiveResult.status === 'fulfilled' ? archiveResult.value : [];

  const archiveBySlug = new Map<string, SubstackArchivePost>();
  let archiveLogoUrl: string | null = null;
  let archivePublicationName: string | undefined;
  let archiveHeroText: string | undefined;
  let archiveAuthorName: string | undefined;

  for (const item of archivePosts) {
    if (item.slug && item.title) {
      archiveBySlug.set(slugify(item.slug), item);
    }
    const byline = item.publishedBylines?.[0];
    if (byline?.name && !archiveAuthorName) {
      archiveAuthorName = byline.name;
    }
    const pub = byline?.publicationUsers?.[0]?.publication;
    if (pub) {
      archivePublicationName ||= pub.name;
      archiveHeroText ||= pub.hero_text;
      archiveLogoUrl ||= pub.logo_url ?? null;
    }
  }

  const publication: WritingPublication = parsedRss?.publication ?? {
    name: archivePublicationName || "Ali's Substack",
    description: archiveHeroText || 'My personal Substack',
    url: baseUrl,
    rssUrl: `${baseUrl}/feed`,
    subscribeUrl: `${baseUrl}/subscribe`,
    author: archiveAuthorName || 'Ali Amer',
  };

  const logoCandidate = parsedRss?.channelImageUrl || archiveLogoUrl;
  const postsBySlug = new Map<string, WritingPost>();

  for (const rssItem of parsedRss?.items ?? []) {
    const archiveItem = archiveBySlug.get(rssItem.slug);

    const archiveTags =
      archiveItem?.postTags
        ?.filter((t) => !t.hidden && t.name)
        .map((t) => t.name!.trim()) ?? [];

    const mergedTags = Array.from(
      new Set([...archiveTags, ...rssItem.categories].filter(Boolean))
    );

    let coverImage: string | null = null;
    if (archiveItem !== undefined) {
      coverImage =
        archiveItem.cover_image && /^https?:\/\//i.test(archiveItem.cover_image)
          ? archiveItem.cover_image
          : null;
    } else if (
      rssItem.enclosureUrl &&
      !isSameSubstackAsset(rssItem.enclosureUrl, logoCandidate)
    ) {
      coverImage = rssItem.enclosureUrl;
    }

    const computedWords = countWords(rssItem.plainText);
    const wordCount =
      archiveItem?.wordcount && archiveItem.wordcount > 0
        ? archiveItem.wordcount
        : computedWords;

    const subtitle =
      (archiveItem?.subtitle ?? archiveItem?.description ?? rssItem.subtitle)?.trim() ||
      '';

    const excerptSource =
      rssItem.plainText ||
      archiveItem?.truncated_body_text?.trim() ||
      subtitle ||
      rssItem.title;

    const publishedAt = archiveItem?.post_date
      ? new Date(archiveItem.post_date).toISOString()
      : rssItem.publishedAt;

    postsBySlug.set(rssItem.slug, {
      slug: rssItem.slug,
      title: rssItem.title,
      subtitle,
      excerpt: buildExcerpt(excerptSource),
      publishedAt,
      canonicalUrl: archiveItem?.canonical_url || rssItem.canonicalUrl,
      coverImage,
      readingTimeMinutes: estimateReadingTimeMinutes(wordCount),
      wordCount,
      tags: mergedTags,
      source: 'substack',
      ...(rssItem.contentHtml ? { contentHtml: rssItem.contentHtml } : {}),
    });
  }

  for (const [slug, archiveItem] of Array.from(archiveBySlug.entries())) {
    if (postsBySlug.has(slug)) continue;
    if (!archiveItem.title || !archiveItem.canonical_url) continue;

    const subtitle = (archiveItem.subtitle ?? archiveItem.description ?? '').trim();
    const excerptSource =
      archiveItem.truncated_body_text?.trim() || subtitle || archiveItem.title;
    const wordCount = archiveItem.wordcount ?? countWords(excerptSource);
    const tags =
      archiveItem.postTags
        ?.filter((t) => !t.hidden && t.name)
        .map((t) => t.name!.trim()) ?? [];

    postsBySlug.set(slug, {
      slug,
      title: archiveItem.title,
      subtitle,
      excerpt: buildExcerpt(excerptSource),
      publishedAt: archiveItem.post_date
        ? new Date(archiveItem.post_date).toISOString()
        : new Date().toISOString(),
      canonicalUrl: archiveItem.canonical_url,
      coverImage:
        archiveItem.cover_image && /^https?:\/\//i.test(archiveItem.cover_image)
          ? archiveItem.cover_image
          : null,
      readingTimeMinutes: estimateReadingTimeMinutes(wordCount),
      wordCount,
      tags,
      source: 'substack',
    });
  }

  const sortedPosts = Array.from(postsBySlug.values()).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return WritingDataSchema.parse({
    lastSyncedAt: new Date().toISOString(),
    publication,
    posts: sortedPosts,
  });
}
