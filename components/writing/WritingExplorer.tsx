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
      <div className="flex flex-wrap items-center justify-between gap-3 bg-paper-card rounded-2xl border border-paper-border px-5 py-3.5 text-xs shadow-editorial">
        <div className="flex flex-wrap items-center gap-2.5 text-ink-secondary">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              syncMode === 'live' ? 'bg-forest' : 'bg-terracotta'
            }`}
          />
          <span>
            {syncMode === 'live' ? 'Synced with ' : 'Cached snapshot from '}
            <a
              href={publication.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink font-medium hover:text-terracotta transition-colors"
            >
              {publication.name}
            </a>
          </span>
          <span className="text-paper-border">/</span>
          <span className="font-mono text-ink-muted">
            Updated {formatPublishedDate(lastSyncedAt)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {syncFeedback ? (
            <span className="font-mono text-forest font-medium">{syncFeedback}</span>
          ) : null}
          <button
            type="button"
            onClick={handleSyncNow}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-paper-subtle hover:bg-paper-muted border border-paper-border text-ink font-mono text-[11px] uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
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
                strokeWidth={1.75}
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
                className={`px-3.5 py-1.5 rounded-full font-mono text-xs transition-colors cursor-pointer ${
                  selectedTag === null
                    ? 'bg-ink text-paper-card shadow-sm'
                    : 'bg-paper-card text-ink-secondary border border-paper-border hover:border-ink-muted hover:text-ink'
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
                  className={`px-3.5 py-1.5 rounded-full font-mono text-xs transition-colors cursor-pointer ${
                    selectedTag === tag
                      ? 'bg-terracotta text-paper-card shadow-sm'
                      : 'bg-paper-card text-ink-secondary border border-paper-border hover:border-ink-muted hover:text-ink'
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
              className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.75}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search essays..."
              aria-label="Search essays"
              className="w-full pl-9 pr-4 py-2 rounded-full bg-paper-card border border-paper-border text-sm text-ink placeholder-ink-muted focus:outline-none focus:ring-2 focus:ring-terracotta/25 focus:border-terracotta"
            />
          </div>
        </div>
      ) : null}

      {/* Essays List */}
      {filteredPosts.length === 0 ? (
        <div className="bg-paper-card rounded-2xl border border-paper-border p-10 text-center shadow-editorial">
          <p className="text-ink-secondary text-sm mb-3">
            No essays matched your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTag(null);
              setSearchQuery('');
            }}
            className="font-mono text-xs uppercase tracking-wider text-terracotta hover:text-terracotta-hover cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="group bg-paper-card rounded-2xl border border-paper-border hover:border-terracotta-border shadow-editorial hover:shadow-editorial-hover p-7 md:p-8 transition-all duration-300"
            >
              <div className="flex flex-col md:flex-row gap-6 justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-muted mb-3">
                    <time dateTime={post.publishedAt}>
                      {formatPublishedDate(post.publishedAt)}
                    </time>
                    <span aria-hidden="true">&middot;</span>
                    <span>{post.readingTimeMinutes} min read</span>
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-terracotta-soft text-terracotta border border-terracotta-border text-[11px]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl font-medium text-ink group-hover:text-terracotta transition-colors mb-2 leading-snug">
                    <Link href={`/writing/${post.slug}`}>{post.title}</Link>
                  </h2>

                  {post.subtitle ? (
                    <p className="font-serif italic text-ink-secondary text-base mb-3">
                      {post.subtitle}
                    </p>
                  ) : null}

                  <p className="text-ink-secondary text-sm leading-relaxed mb-5">
                    {post.excerpt}
                  </p>

                  <div className="flex flex-wrap items-center gap-5 font-mono text-xs">
                    <Link
                      href={`/writing/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-terracotta hover:text-terracotta-hover uppercase tracking-wider font-medium transition-colors"
                    >
                      Read essay
                      <span aria-hidden="true">&rarr;</span>
                    </Link>

                    <a
                      href={post.canonicalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-ink-muted hover:text-ink transition-colors"
                    >
                      {post.source === 'substack'
                        ? 'Open on Substack'
                        : 'Permalink'}
                      <span aria-hidden="true">&#8599;</span>
                    </a>
                  </div>
                </div>

                {post.coverImage ? (
                  <Link
                    href={`/writing/${post.slug}`}
                    className="md:w-48 md:h-36 shrink-0 overflow-hidden rounded-xl border border-paper-border bg-paper-subtle"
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
      <section className="bg-paper-card rounded-2xl border border-paper-border shadow-editorial p-7 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-forest mb-1">
            Newsletter
          </p>
          <h2 className="font-serif text-2xl font-medium text-ink mb-1.5">
            Subscribe to {publication.name}
          </h2>
          <p className="text-ink-secondary text-sm leading-relaxed max-w-xl">
            Get new essays on building AI systems, unlearning, curiosity, and endurance delivered straight to your inbox via Substack.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={publication.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 rounded-full bg-ink text-paper-card hover:bg-terracotta transition-colors font-medium text-sm shadow-editorial"
          >
            Subscribe on Substack
          </a>
          <a
            href="/writing/feed.xml"
            className="px-4 py-2.5 rounded-full bg-paper-subtle border border-paper-border text-ink-secondary hover:border-ink-muted hover:text-ink transition-colors font-mono text-xs uppercase tracking-wider"
          >
            RSS
          </a>
        </div>
      </section>
    </div>
  );
}
