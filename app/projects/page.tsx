import { projects } from '@/data/projects';
import ProjectsGrid from '@/components/ProjectsGrid';
import PageTransition from '@/components/PageTransition';

export default function ProjectsPage() {
  return (
    <div className="min-h-screen pt-28 pb-12">
      <PageTransition className="max-w-6xl mx-auto px-5 sm:px-8">
        <header className="pt-6 pb-10 border-b border-paper-border mb-12">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta mb-3">
            02 / Selected Work
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-ink">
              Projects
            </h1>
            <p className="text-ink-secondary text-sm sm:text-base max-w-md">
              A curated index of tools, APIs, and interactive systems built to solve real operational and endurance-training problems.
            </p>
          </div>
        </header>

        <ProjectsGrid projects={projects} />
      </PageTransition>
    </div>
  );
}
