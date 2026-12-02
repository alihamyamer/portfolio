import Link from 'next/link';
import PageTransition from '@/components/PageTransition';
import { projects } from '@/data/projects';
import { races } from '@/data/races';

const pillars = [
  {
    index: '01',
    label: 'AI Ops',
    title: 'Operational AI & Agents',
    description:
      'Turning fragmented workflows into durable LLM pipelines, shared agent libraries, and data systems that teams actually adopt.',
    href: '/projects',
    cta: 'Explore builds',
  },
  {
    index: '02',
    label: 'Endurance',
    title: 'Long-Distance Training',
    description:
      'Logging miles across swimming, cycling, and running toward upcoming marathons and Ironman 70.3 starts.',
    href: '/dashboard',
    cta: 'View training log',
  },
  {
    index: '03',
    label: 'Writing',
    title: 'Essays & Field Notes',
    description:
      'Essays on building with AI, curiosity, unlearning, and the quiet discipline of endurance sport — synced with Substack.',
    href: '/writing',
    cta: 'Read essays',
  },
];

export default function Home() {
  const featuredProjects = projects.slice(0, 2);

  return (
    <div className="min-h-screen pt-28 pb-10">
      <PageTransition className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Editorial Hero */}
        <section className="pt-8 sm:pt-14 pb-16 sm:pb-20 border-b border-paper-border">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.18em] text-ink-muted mb-7">
              <span className="inline-block w-2 h-2 rounded-full bg-forest" />
              <span>Toronto, ON</span>
              <span className="text-paper-border">/</span>
              <span>Portfolio &amp; Field Log</span>
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-medium tracking-tight text-ink leading-[1.05] mb-6">
              Ali Amer<span className="text-terracotta">.</span>
            </h1>

            <p className="font-serif italic text-2xl sm:text-3xl text-terracotta leading-snug mb-6">
              AI Ops Engineer, Endurance Athlete, and Writer
            </p>

            <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-2xl mb-10">
              I design and ship applied AI pipelines, production agents, and workflow
              automations that turn operational friction into durable leverage. Outside the
              terminal, I train for marathons and triathlons and publish essays on technology,
              curiosity, and long-horizon discipline.
            </p>

            <div className="flex items-center gap-3.5 flex-wrap">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 bg-ink text-paper-card px-7 py-3 rounded-full hover:bg-terracotta transition-colors font-medium text-sm tracking-wide shadow-editorial"
              >
                <span>View Projects</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link
                href="/writing"
                className="inline-flex items-center gap-2 bg-paper-card text-ink border border-paper-border px-7 py-3 rounded-full hover:border-ink-muted hover:bg-paper-subtle transition-colors font-medium text-sm tracking-wide"
              >
                <span>Read Writing</span>
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-ink-secondary hover:text-terracotta transition-colors"
              >
                <span>Training Dashboard</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Three Pillars Index */}
        <section className="py-14 border-b border-paper-border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {pillars.map((pillar) => (
              <div key={pillar.index} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="font-mono text-xs text-terracotta font-medium">
                      {pillar.index}
                    </span>
                    <span className="h-px flex-1 bg-paper-border" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                      {pillar.label}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl font-medium text-ink mb-2.5">
                    {pillar.title}
                  </h2>
                  <p className="text-sm text-ink-secondary leading-relaxed mb-5">
                    {pillar.description}
                  </p>
                </div>
                <Link
                  href={pillar.href}
                  className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-ink hover:text-terracotta transition-colors"
                >
                  <span>{pillar.cta}</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Selected Work & Upcoming Races Dispatch */}
        <section className="pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Selected Projects */}
          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between mb-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
                  Selected Work
                </p>
                <h2 className="font-serif text-3xl font-medium text-ink">
                  Recent Builds
                </h2>
              </div>
              <Link
                href="/projects"
                className="font-mono text-xs text-terracotta hover:text-terracotta-hover transition-colors"
              >
                All projects &rarr;
              </Link>
            </div>

            <div className="space-y-4">
              {featuredProjects.map((project, idx) => (
                <div
                  key={project.id}
                  className="bg-paper-card border border-paper-border rounded-2xl p-6 shadow-editorial hover:border-terracotta-border transition-colors"
                >
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3 className="font-serif text-xl font-medium text-ink">
                      {project.title}
                    </h3>
                    <span className="font-mono text-xs text-ink-muted shrink-0">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed mb-4">
                    {project.description}
                  </p>
                  <div className="flex items-center gap-4 text-xs font-mono">
                    {project.liveLink && (
                      <Link
                        href={project.liveLink}
                        className="text-terracotta hover:underline"
                      >
                        Open &rarr;
                      </Link>
                    )}
                    {project.githubLink && (
                      <a
                        href={project.githubLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-ink-secondary hover:text-ink"
                      >
                        Source &#8599;
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Race Schedule */}
          <div className="lg:col-span-5">
            <div className="flex items-baseline justify-between mb-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
                  Endurance Calendar
                </p>
                <h2 className="font-serif text-3xl font-medium text-ink">
                  On the Horizon
                </h2>
              </div>
              <Link
                href="/races"
                className="font-mono text-xs text-forest hover:text-forest-hover transition-colors"
              >
                All races &rarr;
              </Link>
            </div>

            <div className="bg-paper-card border border-paper-border rounded-2xl divide-y divide-paper-muted shadow-editorial overflow-hidden">
              {races.map((race) => (
                <a
                  key={race.id}
                  href={race.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 p-5 hover:bg-paper-subtle/60 transition-colors group"
                >
                  <div>
                    <div className="font-serif text-lg font-medium text-ink group-hover:text-terracotta transition-colors">
                      {race.name}
                    </div>
                    <div className="font-mono text-xs text-ink-muted mt-1">
                      {race.date} &middot; {race.location}
                    </div>
                  </div>
                  <span className="text-ink-muted group-hover:text-terracotta transition-colors text-sm">
                    &#8599;
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </PageTransition>
    </div>
  );
}
