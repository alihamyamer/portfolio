'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import type { WritingPost, WritingPublication } from '@/lib/writing-schema';

export type WritingPostSummary = Omit<WritingPost, 'contentHtml'>;

interface WritingExplorerProps {
  initialPosts: WritingPostSummary[];
  publication: WritingPublication;
  initialLastSyncedAt: string;
  initialSyncMode: 'live' | 'snapshot';
}

function formatPublishedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function WritingExplorer({
  initialPosts,
  publication,
  initialLastSyncedAt,
  initialSyncMode,
}: WritingExplorerProps) {
  const router = useRouter();
  const [posts, setPosts] = useState<WritingPostSummary[]>(initialPosts);
  const [lastSyncedAt, setLastSyncedAt] = useState(initialLastSyncedAt);
  const [syncMode, setSyncMode] = useState<'live' | 'snapshot'>(initialSyncMode);
  const [syncing, setSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    for (const post of posts) {
      for (const tag of post.tags) {
        tagSet.add(tag);
      }
    }
    return Array.from(tagSet).sort((a, b) => a.localeCompare(b));
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedTag && !post.tags.includes(selectedTag)) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      return (
        post.title.toLowerCase().includes(normalizedQuery) ||
        post.subtitle.toLowerCase().includes(normalizedQuery) ||
        post.excerpt.toLowerCase().includes(normalizedQuery) ||
        post.tags.some((t) => t.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [posts, selectedTag, searchQuery]);

  async function handleSyncNow() {
    setSyncing(true);
    setSyncFeedback(null);
    try {
      const response = await fetch('/api/writing/sync', { method: 'POST' });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || 'Could not reach Substack feed');
      }

      const nextSummaries: WritingPostSummary[] = Array.isArray(payload.posts)
        ? payload.posts.map(
            ({ contentHtml: _ignored, ...summary }: WritingPost) => summary
          )
        : posts;

      setPosts(nextSummaries);
      if (typeof payload.lastSyncedAt === 'string') {
        setLastSyncedAt(payload.lastSyncedAt);
      }
      setSyncMode('live');
      setSyncFeedback(`Synced ${nextSummaries.length} essays from Substack`);
      router.refresh();
    } catch (error) {
      setSyncFeedback(
        error instanceof Error ? error.message : 'Sync failed — try again shortly'
      );
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Substack Sync Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/50 rounded-2xl border border-stone-900/10 px-4 py-3 text-xs text-stone-900/70">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              syncMode === 'live'
                ? 'bg-cream-500 shadow-[0_0_8px_rgba(168,139,82,0.8)]'
                : 'bg-amber-400'
            }`}
          />
          <span>
            {syncMode === 'live' ? 'Synced with ' : 'Cached snapshot from '}
            <a
              href={publication.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-900 font-medium hover:text-cream-700 transition-colors"
            >
              {publication.name}
            </a>
          </span>
          <span className="text-stone-900/30">•</span>
          <span className="text-stone-900/50">
            Updated {formatPublishedDate(lastSyncedAt)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {syncFeedback ? (
            <span className="text-cream-900 font-medium">{syncFeedback}</span>
          ) : null}
          <button
            type="button"
            onClick={handleSyncNow}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 hover:bg-white/80 border border-stone-900/10 text-stone-900/90 font-medium transition-colors disabled:opacity-50 cursor-pointer"
          >
            <svg
              className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            {syncing ? 'Syncing...' : 'Sync Substack'}
          </button>
        </div>
      </div>

      {/* Search & Tag Filters */}
      {posts.length > 1 || allTags.length > 0 ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {allTags.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  selectedTag === null
                    ? 'bg-white text-slate-950 ring-1 ring-stone-900/10 shadow-sm'
                    : 'bg-white/50 text-stone-900/70 border border-stone-900/10 hover:bg-white/70 hover:text-stone-900'
                }`}
              >
                All ({posts.length})
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setSelectedTag((prev) => (prev === tag ? null : tag))
                  }
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    selectedTag === tag
                      ? 'bg-white text-slate-950 ring-1 ring-stone-900/10 shadow-sm'
                      : 'bg-white/50 text-stone-900/70 border border-stone-900/10 hover:bg-white/70 hover:text-stone-900'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          ) : (
            <div />
          )}

          <div className="relative w-full sm:w-64">
            <svg
              className="w-4 h-4 text-stone-900/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search essays..."
              aria-label="Search essays"
              className="w-full pl-9 pr-4 py-2 rounded-full bg-white/50 border border-stone-900/10 text-sm text-stone-900 placeholder-stone-900/40 focus:outline-none focus:ring-2 focus:ring-cream-500/40 focus:border-cream-500/50"
            />
          </div>
        </div>
      ) : null}

      {/* Essays List */}
      {filteredPosts.length === 0 ? (
        <div className="bg-white/50 rounded-2xl border border-stone-900/10 p-10 text-center">
          <p className="text-stone-900/70 mb-3">
            No essays matched your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTag(null);
              setSearchQuery('');
            }}
            className="text-sm text-cream-900 hover:text-cream-700 font-medium cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="group bg-white/50 rounded-2xl border border-stone-900/10 hover:border-cream-500/30 shadow-sm p-6 md:p-8 transition-colors"
            >
              <div className="flex flex-col md:flex-row gap-6 justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-900/60 mb-3">
                    <time dateTime={post.publishedAt}>
                      {formatPublishedDate(post.publishedAt)}
                    </time>
                    <span aria-hidden>•</span>
                    <span>{post.readingTimeMinutes} min read</span>
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-cream-500/20 text-cream-900 border border-cream-500/20 font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <h2 className="text-2xl font-bold text-stone-900 group-hover:text-cream-700 transition-colors mb-1.5">
                    <Link href={`/writing/${post.slug}`}>{post.title}</Link>
                  </h2>

                  {post.subtitle ? (
                    <p className="text-stone-900/90 font-medium text-sm mb-3">
                      {post.subtitle}
                    </p>
                  ) : null}

                  <p className="text-stone-900/70 text-sm leading-relaxed mb-5">
                    {post.excerpt}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
                    <Link
                      href={`/writing/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-cream-900 hover:text-cream-700 transition-colors"
                    >
                      Read essay
                      <span aria-hidden>→</span>
                    </Link>

                    <a
                      href={post.canonicalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-stone-900/60 hover:text-stone-900 transition-colors"
                    >
                      {post.source === 'substack'
                        ? 'Open on Substack'
                        : 'Permalink'}
                      <span aria-hidden>↗</span>
                    </a>
                  </div>
                </div>

                {post.coverImage ? (
                  <Link
                    href={`/writing/${post.slug}`}
                    className="md:w-44 md:h-36 shrink-0 overflow-hidden rounded-xl border border-stone-900/10 bg-cream-100"
                  >
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      loading="lazy"
                      className="w-full h-48 md:h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Substack Newsletter Callout */}
      <section className="bg-white/50 rounded-2xl border border-stone-900/10 shadow-sm p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold text-stone-900 mb-1.5">
            Subscribe to {publication.name}
          </h2>
          <p className="text-stone-900/70 text-sm leading-relaxed max-w-xl">
            Get new essays on building AI systems, unlearning, curiosity, and endurance delivered straight to your inbox via Substack.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={publication.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 rounded-full bg-white text-slate-950 ring-1 ring-stone-900/10 shadow-sm font-medium hover:bg-cream-100 transition-colors text-sm"
          >
            Subscribe on Substack
          </a>
          <a
            href="/writing/feed.xml"
            className="px-4 py-2.5 rounded-full bg-white/50 border border-stone-900/15 text-stone-900/80 hover:bg-white/70 hover:text-stone-900 transition-colors text-sm font-medium"
          >
            RSS
          </a>
        </div>
      </section>
    </div>
  );
}
