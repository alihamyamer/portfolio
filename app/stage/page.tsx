import type { Metadata } from 'next';
import PageTransition from '@/components/PageTransition';
import StagingStudio from '@/components/staging/StagingStudio';

export const metadata: Metadata = {
  title: 'Staging Studio — Ali Amer',
  description:
    'Stage a listing photo with furniture, art, and paint. The room shell stays as photographed, and the export can be marked virtually staged.',
};

export default function StagePage() {
  return (
    <div className="min-h-screen pt-28 pb-16">
      <PageTransition className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="mb-8 border-b border-paper-border pb-8 pt-6">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
            Project / For sale
          </p>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h1 className="font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
              Staging Studio
            </h1>
            <p className="max-w-md text-sm text-ink-secondary sm:text-base">
              Dress an empty room for a listing. Pick a style, optionally a wall color, and compare it with the photograph you started from.
            </p>
          </div>
        </header>
        <StagingStudio />
      </PageTransition>
    </div>
  );
}
