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
      title: 'Essay Not Found | ali-amer',
    };
  }

  const { post } = resolved;
  return {
    title: `${post.title} | ali-amer`,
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
    <div className="min-h-screen pt-28">
      <PageTransition className="max-w-3xl mx-auto px-4 py-12">
        <div className="mb-8">
          <Link
            href="/writing"
            className="inline-flex items-center gap-2 text-sm text-stone-900/60 hover:text-cream-700 transition-colors font-medium"
          >
            <span aria-hidden>←</span>
            Back to Writing
          </Link>
        </div>

        <article className="bg-white/50 rounded-2xl border border-stone-900/10 shadow-sm p-6 sm:p-8 md:p-10">
          <header className="border-b border-stone-900/10 pb-6 mb-8">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-stone-900/60 mb-4">
              <time dateTime={post.publishedAt}>
                {formatFullDate(post.publishedAt)}
              </time>
              <span aria-hidden>•</span>
              <span>{post.readingTimeMinutes} min read</span>
              <span aria-hidden>•</span>
              <span>{data.publication.author}</span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-cream-500/20 text-cream-900 border border-cream-500/20 font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-stone-900 leading-tight mb-3">
              {post.title}
            </h1>

            {post.subtitle ? (
              <p className="text-lg text-stone-900/75 leading-relaxed">
                {post.subtitle}
              </p>
            ) : null}
          </header>

          {showHeaderCover && post.coverImage ? (
            <div className="mb-8">
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full max-h-[30rem] object-cover rounded-2xl border border-stone-900/10"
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
              <p className="text-stone-900/80 leading-relaxed text-lg">
                {post.excerpt}
              </p>
              <a
                href={post.canonicalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-slate-950 ring-1 ring-stone-900/10 shadow-sm font-medium hover:bg-cream-100 transition-colors text-sm"
              >
                Continue reading on Substack
                <span aria-hidden>↗</span>
              </a>
            </div>
          )}
        </article>

        {/* Footer CTA linking back to Substack */}
        <div className="mt-8 bg-white/50 rounded-2xl border border-stone-900/10 p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-stone-900 mb-1">
              {post.source === 'substack'
                ? `Originally published on ${data.publication.name}`
                : `Enjoyed this essay?`}
            </div>
            <p className="text-xs text-stone-900/65">
              Subscribe on Substack to get future essays in your inbox or join the discussion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {post.source === 'substack' ? (
              <a
                href={post.canonicalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full bg-white/50 border border-stone-900/15 text-stone-900/85 hover:bg-white/70 hover:text-stone-900 transition-colors text-xs font-medium"
              >
                View on Substack ↗
              </a>
            ) : null}
            <a
              href={data.publication.subscribeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2 rounded-full bg-white text-slate-950 ring-1 ring-stone-900/10 shadow-sm hover:bg-cream-100 transition-colors text-xs font-medium"
            >
              Subscribe
            </a>
          </div>
        </div>
      </PageTransition>
    </div>
  );
}
