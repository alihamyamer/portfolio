import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageTransition from '@/components/PageTransition';
import { writingSnapshot } from '@/data/writing';
import { getWritingPostBySlug } from '@/lib/writing';

export const revalidate = 900;
export const dynamicParams = true;

interface EssayPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return writingSnapshot.posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: EssayPageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await getWritingPostBySlug(slug);
  if (!resolved) {
    return {
      title: 'Essay Not Found | Ali Amer',
    };
  }

  const { post } = resolved;
  return {
    title: `${post.title} | Ali Amer`,
    description: post.subtitle || post.excerpt,
    alternates: {
      canonical: post.canonicalUrl,
    },
    openGraph: {
      title: post.title,
      description: post.subtitle || post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt,
      ...(post.coverImage ? { images: [{ url: post.coverImage }] } : {}),
    },
  };
}

function formatFullDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function bodyAlreadyIncludesImage(
  contentHtml: string | undefined,
  coverImage: string | null
): boolean {
  if (!contentHtml || !coverImage) return false;
  if (contentHtml.includes(coverImage)) return true;

  const decodedCover = decodeURIComponent(coverImage);
  const match = decodedCover.match(/\/public\/images\/([^/?#"']+)/i);
  if (!match) return false;

  return decodeURIComponent(contentHtml).includes(match[1]);
}

export default async function EssayPage({ params }: EssayPageProps) {
  const { slug } = await params;
  const resolved = await getWritingPostBySlug(slug);

  if (!resolved) {
    notFound();
  }

  const { post, data } = resolved;
  const showHeaderCover =
    Boolean(post.coverImage) &&
    !bodyAlreadyIncludesImage(post.contentHtml, post.coverImage);

  return (
    <div className="min-h-screen pt-28 pb-12">
      <PageTransition className="max-w-3xl mx-auto px-5 sm:px-8 pt-6">
        <div className="mb-8">
          <Link
            href="/writing"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-ink-muted hover:text-terracotta transition-colors"
          >
            <span aria-hidden="true">&larr;</span>
            Back to Writing
          </Link>
        </div>

        <article className="bg-paper-card rounded-2xl border border-paper-border shadow-editorial p-7 sm:p-10 md:p-12">
          <header className="border-b border-paper-border pb-7 mb-9">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-ink-muted mb-5">
              <time dateTime={post.publishedAt}>
                {formatFullDate(post.publishedAt)}
              </time>
              <span aria-hidden="true">&middot;</span>
              <span>{post.readingTimeMinutes} min read</span>
              <span aria-hidden="true">&middot;</span>
              <span>{data.publication.author}</span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-terracotta-soft text-terracotta border border-terracotta-border font-mono text-[11px]"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium text-ink leading-tight tracking-tight mb-4">
              {post.title}
            </h1>

            {post.subtitle ? (
              <p className="font-serif italic text-xl text-ink-secondary leading-relaxed">
                {post.subtitle}
              </p>
            ) : null}
          </header>

          {showHeaderCover && post.coverImage ? (
            <div className="mb-9">
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full max-h-[30rem] object-cover rounded-xl border border-paper-border"
              />
            </div>
          ) : null}

          {post.contentHtml ? (
            <div
              className="writing-prose"
              dangerouslySetInnerHTML={{ __html: post.contentHtml }}
            />
          ) : (
            <div className="space-y-6">
              <p className="text-ink-secondary leading-relaxed text-lg">
                {post.excerpt}
              </p>
              <a
                href={post.canonicalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink text-paper-card hover:bg-terracotta transition-colors font-medium text-sm"
              >
                Continue reading on Substack
                <span aria-hidden="true">&#8599;</span>
              </a>
            </div>
          )}
        </article>

        {/* Footer CTA linking back to Substack */}
        <div className="mt-8 bg-paper-card rounded-2xl border border-paper-border shadow-editorial p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-serif text-lg font-medium text-ink mb-1">
              {post.source === 'substack'
                ? `Originally published on ${data.publication.name}`
                : 'Enjoyed this essay?'}
            </div>
            <p className="text-xs text-ink-secondary">
              Subscribe on Substack to get future essays in your inbox or join the discussion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {post.source === 'substack' ? (
              <a
                href={post.canonicalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full bg-paper-subtle border border-paper-border text-ink-secondary hover:border-ink-muted hover:text-ink transition-colors text-xs font-medium"
              >
                View on Substack &#8599;
              </a>
            ) : null}
            <a
              href={data.publication.subscribeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2 rounded-full bg-ink text-paper-card hover:bg-terracotta transition-colors text-xs font-medium"
            >
              Subscribe
            </a>
          </div>
        </div>
      </PageTransition>
    </div>
  );
}
