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
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/5 rounded-2xl border border-white/10 px-4 py-3 text-xs text-white/70">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              syncMode === 'live'
                ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]'
                : 'bg-amber-400'
            }`}
          />
          <span>
            {syncMode === 'live' ? 'Synced with ' : 'Cached snapshot from '}
            <a
              href={publication.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white font-medium hover:text-green-400 transition-colors"
            >
              {publication.name}
            </a>
          </span>
          <span className="text-white/30">•</span>
          <span className="text-white/50">
            Updated {formatPublishedDate(lastSyncedAt)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {syncFeedback ? (
            <span className="text-green-400 font-medium">{syncFeedback}</span>
          ) : null}
          <button
            type="button"
            onClick={handleSyncNow}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-white/90 font-medium transition-colors disabled:opacity-50 cursor-pointer"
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
                    ? 'bg-green-600 text-white'
                    : 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 hover:text-white'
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
                      ? 'bg-green-600 text-white'
                      : 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 hover:text-white'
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
              className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
              className="w-full pl-9 pr-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-green-500/40 focus:border-green-500/50"
            />
          </div>
        </div>
      ) : null}

      {/* Essays List */}
      {filteredPosts.length === 0 ? (
        <div className="bg-white/5 rounded-2xl border border-white/10 p-10 text-center">
          <p className="text-white/70 mb-3">
            No essays matched your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTag(null);
              setSearchQuery('');
            }}
            className="text-sm text-green-400 hover:text-green-300 font-medium cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="group bg-white/5 rounded-2xl border border-white/10 hover:border-green-500/30 shadow-sm p-6 md:p-8 transition-colors"
            >
              <div className="flex flex-col md:flex-row gap-6 justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-white/60 mb-3">
                    <time dateTime={post.publishedAt}>
                      {formatPublishedDate(post.publishedAt)}
                    </time>
                    <span aria-hidden>•</span>
                    <span>{post.readingTimeMinutes} min read</span>
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20 font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <h2 className="text-2xl font-bold text-white group-hover:text-green-400 transition-colors mb-1.5">
                    <Link href={`/writing/${post.slug}`}>{post.title}</Link>
                  </h2>

                  {post.subtitle ? (
                    <p className="text-white/90 font-medium text-sm mb-3">
                      {post.subtitle}
                    </p>
                  ) : null}

                  <p className="text-white/70 text-sm leading-relaxed mb-5">
                    {post.excerpt}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
                    <Link
                      href={`/writing/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-green-400 hover:text-green-300 transition-colors"
                    >
                      Read essay
                      <span aria-hidden>→</span>
                    </Link>

                    <a
                      href={post.canonicalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-white/60 hover:text-white transition-colors"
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
                    className="md:w-44 md:h-36 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-slate-900/60"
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
      <section className="bg-white/5 rounded-2xl border border-white/10 shadow-sm p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold text-white mb-1.5">
            Subscribe to {publication.name}
          </h2>
          <p className="text-white/70 text-sm leading-relaxed max-w-xl">
            Get new essays on building AI systems, unlearning, curiosity, and endurance delivered straight to your inbox via Substack.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={publication.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 rounded-full bg-green-600 text-white font-medium hover:bg-green-500 transition-colors text-sm"
          >
            Subscribe on Substack
          </a>
          <a
            href="/writing/feed.xml"
            className="px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-white/80 hover:bg-white/10 hover:text-white transition-colors text-sm font-medium"
          >
            RSS
          </a>
        </div>
      </section>
    </div>
  );
}
