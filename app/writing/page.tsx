import type { Metadata } from 'next';
import PageTransition from '@/components/PageTransition';
import WritingExplorer, {
  type WritingPostSummary,
} from '@/components/writing/WritingExplorer';
import { getWritingData } from '@/lib/writing';

export const revalidate = 900;

export const metadata: Metadata = {
  title: 'Writing | ali-amer',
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
    <div className="min-h-screen pt-28">
      <PageTransition className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-stone-900 mb-3">
              Writing
            </h1>
            <p className="text-stone-900/70 max-w-2xl">
              Essays and notes on curiosity, unlearning, building with AI, and endurance training — synced with my Substack.
            </p>
          </div>

          <a
            href={data.publication.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start sm:self-auto px-5 py-2.5 rounded-full bg-white text-slate-950 ring-1 ring-stone-900/10 shadow-sm font-medium hover:bg-cream-100 transition-colors text-sm whitespace-nowrap"
          >
            Subscribe ↗
          </a>
        </div>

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
