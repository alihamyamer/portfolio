import type { Metadata } from 'next';
import PageTransition from '@/components/PageTransition';
import WritingExplorer, {
  type WritingPostSummary,
} from '@/components/writing/WritingExplorer';
import { getWritingData } from '@/lib/writing';

export const revalidate = 900;

export const metadata: Metadata = {
  title: 'Writing | Ali Amer',
  description:
    'Essays and reflections on building with AI, unlearning, curiosity, and endurance — synced with Substack.',
  alternates: {
    types: {
      'application/rss+xml': '/writing/feed.xml',
    },
  },
};

export default async function WritingPage() {
  const { data, syncMode } = await getWritingData();

  const summaries: WritingPostSummary[] = data.posts.map(
    ({ contentHtml: _ignored, ...summary }) => summary
  );

  return (
    <div className="min-h-screen pt-28 pb-12">
      <PageTransition className="max-w-5xl mx-auto px-5 sm:px-8">
        <header className="pt-6 pb-10 border-b border-paper-border mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta mb-3">
              03 / Essays &amp; Dispatches
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-ink mb-3">
              Writing
            </h1>
            <p className="text-ink-secondary text-sm sm:text-base max-w-xl leading-relaxed">
              Essays and notes on curiosity, unlearning, building with AI, and endurance training &mdash; synced with Substack.
            </p>
          </div>

          <a
            href={data.publication.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start sm:self-auto px-6 py-2.5 rounded-full bg-ink text-paper-card hover:bg-terracotta transition-colors font-medium text-sm whitespace-nowrap shadow-editorial"
          >
            Subscribe &#8599;
          </a>
        </header>

        <WritingExplorer
          initialPosts={summaries}
          publication={data.publication}
          initialLastSyncedAt={data.lastSyncedAt}
          initialSyncMode={syncMode}
        />
      </PageTransition>
    </div>
  );
}
