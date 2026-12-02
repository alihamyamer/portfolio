import PageTransition from '@/components/PageTransition';
import { aboutData } from '@/data/about';

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-28 pb-12">
      <PageTransition className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Editorial Header */}
        <header className="pt-6 pb-10 border-b border-paper-border mb-12">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta mb-3">
            01 / Profile
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-ink mb-4">
            About
          </h1>
          <p className="font-serif italic text-xl text-ink-secondary max-w-2xl">
            AI Ops Engineer, Endurance Athlete, and Writer based in Toronto, Canada.
          </p>
        </header>

        <div className="space-y-12">
          {/* Who I Am */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 pb-12 border-b border-paper-border">
            <div className="md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
                Biography
              </p>
              <h2 className="font-serif text-2xl font-medium text-ink">
                Who I Am
              </h2>
            </div>
            <div className="md:col-span-8 bg-paper-card rounded-2xl border border-paper-border shadow-editorial p-7 sm:p-8 space-y-4 text-ink-secondary leading-relaxed">
              {aboutData.whoIAm.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* Skills */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 pb-12 border-b border-paper-border">
            <div className="md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
                Toolkit
              </p>
              <h2 className="font-serif text-2xl font-medium text-ink">
                Skills
              </h2>
            </div>
            <div className="md:col-span-8 bg-paper-card rounded-2xl border border-paper-border shadow-editorial p-7 sm:p-8 space-y-6">
              {aboutData.skillGroups.map((group, idx) => (
                <div
                  key={group.title}
                  className={idx > 0 ? 'pt-5 border-t border-paper-muted' : undefined}
                >
                  <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-ink-muted mb-3">
                    {group.title}
                  </h3>
                  {group.variant === 'highlight' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {group.skills.map((skill) => (
                        <div
                          key={skill}
                          className="px-4 py-2.5 rounded-xl bg-forest-soft text-forest border border-forest-border text-sm font-medium"
                        >
                          {skill}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2.5">
                      {group.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-4 py-2 rounded-full bg-paper-subtle text-ink border border-paper-border text-sm font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Experience */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 pb-12 border-b border-paper-border">
            <div className="md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
                Career
              </p>
              <h2 className="font-serif text-2xl font-medium text-ink">
                Experience
              </h2>
            </div>
            <div className="md:col-span-8 bg-paper-card rounded-2xl border border-paper-border shadow-editorial p-7 sm:p-8 space-y-8">
              {aboutData.experience.map((job, idx) => (
                <div
                  key={`${job.company}-${job.role}-${job.period}`}
                  className={idx > 0 ? 'border-t border-paper-muted pt-8' : undefined}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-1">
                    <h3 className="font-serif text-xl font-medium text-ink">
                      {job.role}
                    </h3>
                    <span className="font-mono text-xs text-ink-muted">
                      {job.period}
                    </span>
                  </div>
                  <p className="font-mono text-xs uppercase tracking-wider text-terracotta mb-4">
                    {job.company} &mdash; {job.location}
                  </p>
                  <ul className="text-ink-secondary text-sm leading-relaxed space-y-2.5 list-disc pl-4 marker:text-terracotta">
                    {job.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Education */}
          <section
            className={`grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10${
              aboutData.volunteering.length > 0 ? ' pb-12 border-b border-paper-border' : ''
            }`}
          >
            <div className="md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
                Academic
              </p>
              <h2 className="font-serif text-2xl font-medium text-ink">
                Education
              </h2>
            </div>
            <div className="md:col-span-8 bg-paper-card rounded-2xl border border-paper-border shadow-editorial p-7 sm:p-8 space-y-6">
              {aboutData.education.map((edu, idx) => (
                <div
                  key={`${edu.institution}-${edu.degree}-${edu.period}`}
                  className={idx > 0 ? 'border-t border-paper-muted pt-6' : undefined}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-1">
                    <h3 className="font-serif text-xl font-medium text-ink">
                      {edu.degree}
                    </h3>
                    <span className="font-mono text-xs text-ink-muted">
                      {edu.period}
                    </span>
                  </div>
                  <p className="font-mono text-xs uppercase tracking-wider text-forest mb-4">
                    {edu.institution}
                  </p>
                  <div className="space-y-2 text-ink-secondary text-sm leading-relaxed">
                    {edu.details.map((detail) => (
                      <p key={detail}>{detail}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Volunteering */}
          {aboutData.volunteering.length > 0 ? (
            <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10">
              <div className="md:col-span-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
                  Community
                </p>
                <h2 className="font-serif text-2xl font-medium text-ink">
                  Volunteering
                </h2>
              </div>
              <div className="md:col-span-8 bg-paper-card rounded-2xl border border-paper-border shadow-editorial p-7 sm:p-8 space-y-6">
                {aboutData.volunteering.map((item, idx) => (
                  <div
                    key={`${item.organization}-${item.role}-${item.period}`}
                    className={idx > 0 ? 'border-t border-paper-muted pt-6' : undefined}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-1">
                      <h3 className="font-serif text-xl font-medium text-ink">
                        {item.role}
                      </h3>
                      <span className="font-mono text-xs text-ink-muted">
                        {item.period}
                      </span>
                    </div>
                    <p className="font-mono text-xs uppercase tracking-wider text-forest mb-2">
                      {item.organization}
                    </p>
                    <p className="text-ink-secondary text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </PageTransition>
    </div>
  );
}
