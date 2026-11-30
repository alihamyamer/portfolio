import { DEFAULT_SITE_URL } from '@/lib/substack';
import { getWritingData } from '@/lib/writing';

export const revalidate = 900;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapCdata(value: string): string {
  return `<![CDATA[${value.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
}

export async function GET() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(
    /\/+$/,
    ''
  );
  const { data } = await getWritingData();

  const itemsXml = data.posts
    .map((post) => {
      const link = `${siteUrl}/writing/${post.slug}`;
      const pubDate = new Date(post.publishedAt).toUTCString();
      const categoriesXml = post.tags
        .map((tag) => `<category>${escapeXml(tag)}</category>`)
        .join('');
      const contentEncoded = post.contentHtml
        ? `<content:encoded>${wrapCdata(post.contentHtml)}</content:encoded>`
        : '';

      return [
        '<item>',
        `  <title>${wrapCdata(post.title)}</title>`,
        `  <description>${wrapCdata(post.subtitle || post.excerpt)}</description>`,
        `  <link>${escapeXml(link)}</link>`,
        `  <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `  <dc:creator>${wrapCdata(data.publication.author)}</dc:creator>`,
        `  <pubDate>${escapeXml(pubDate)}</pubDate>`,
        categoriesXml ? `  ${categoriesXml}` : '',
        contentEncoded ? `  ${contentEncoded}` : '',
        '</item>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  const rssXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">',
    '<channel>',
    `  <title>${wrapCdata(`${data.publication.author} — Writing`)}</title>`,
    `  <description>${wrapCdata(
      data.publication.description || 'Essays and notes by Ali Amer'
    )}</description>`,
    `  <link>${escapeXml(`${siteUrl}/writing`)}</link>`,
    `  <atom:link href="${escapeXml(
      `${siteUrl}/writing/feed.xml`
    )}" rel="self" type="application/rss+xml" />`,
    `  <lastBuildDate>${escapeXml(
      new Date(data.lastSyncedAt).toUTCString()
    )}</lastBuildDate>`,
    '  <language>en</language>',
    itemsXml,
    '</channel>',
    '</rss>',
  ].join('\n');

  return new Response(rssXml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
    },
  });
}
