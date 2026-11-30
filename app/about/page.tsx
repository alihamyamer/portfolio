import PageTransition from '@/components/PageTransition';
import { aboutData } from '@/data/about';

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-28">
      <PageTransition className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl md:text-5xl font-bold text-stone-900 mb-8">
          About
        </h1>

        <div className="space-y-8">
          <section className="bg-white/50 rounded-2xl border border-stone-900/10 shadow-sm p-6 md:p-8">
            <h2 className="text-2xl font-bold text-stone-900 mb-4">Who I Am</h2>
            {aboutData.whoIAm.paragraphs.map((paragraph, idx) => (
              <p
                key={paragraph}
                className={`text-stone-900/80 leading-relaxed${
                  idx < aboutData.whoIAm.paragraphs.length - 1 ? ' mb-4' : ''
                }`}
              >
                {paragraph}
              </p>
            ))}
          </section>

          <section className="bg-white/50 rounded-2xl border border-stone-900/10 shadow-sm p-6 md:p-8">
            <h2 className="text-2xl font-bold text-stone-900 mb-4">Skills</h2>
            {aboutData.skillGroups.map((group, idx) => (
              <div
                key={group.title}
                className={idx < aboutData.skillGroups.length - 1 ? 'mb-4' : undefined}
              >
                <h3 className="text-sm font-semibold text-stone-900/60 uppercase tracking-wide mb-3">
                  {group.title}
                </h3>
                <div
                  className={
                    group.variant === 'highlight'
                      ? 'grid grid-cols-2 md:grid-cols-4 gap-3'
                      : 'grid grid-cols-2 md:grid-cols-3 gap-3'
                  }
                >
                  {group.skills.map((skill) => (
                    <div
                      key={skill}
                      className={
                        group.variant === 'highlight'
                          ? 'px-4 py-2.5 rounded-xl bg-cream-50 text-cream-900 border border-cream-400 text-sm font-medium text-center'
                          : 'px-4 py-2.5 rounded-xl bg-white/70 text-stone-900/90 text-sm font-medium text-center'
                      }
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="bg-white/50 rounded-2xl border border-stone-900/10 shadow-sm p-6 md:p-8">
            <h2 className="text-2xl font-bold text-stone-900 mb-4">Experience</h2>
            <div className="space-y-6">
              {aboutData.experience.map((job, idx) => (
                <div
                  key={`${job.company}-${job.role}-${job.period}`}
                  className={idx > 0 ? 'border-t border-stone-900/10 pt-6' : undefined}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-stone-900">{job.role}</h3>
                    <span className="text-sm text-stone-900/60">{job.period}</span>
                  </div>
                  <p className="text-sm text-cream-900 font-medium mb-2">
                    {job.company} — {job.location}
                  </p>
                  <ul className="text-stone-900/80 text-sm leading-relaxed space-y-2">
                    {job.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white/50 rounded-2xl border border-stone-900/10 shadow-sm p-6 md:p-8">
            <h2 className="text-2xl font-bold text-stone-900 mb-4">Education</h2>
            <div className="space-y-6">
              {aboutData.education.map((edu, idx) => (
                <div
                  key={`${edu.institution}-${edu.degree}-${edu.period}`}
                  className={idx > 0 ? 'border-t border-stone-900/10 pt-6' : undefined}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-stone-900">{edu.degree}</h3>
                    <span className="text-sm text-stone-900/60">{edu.period}</span>
                  </div>
                  <p className="text-sm text-cream-900 font-medium mb-2">
                    {edu.institution}
                  </p>
                  {edu.details.map((detail, detailIdx) => (
                    <p
                      key={detail}
                      className={`text-stone-900/80 text-sm leading-relaxed${
                        detailIdx < edu.details.length - 1 ? ' mb-2' : ''
                      }`}
                    >
                      {detail}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </section>

          {aboutData.volunteering.length > 0 ? (
            <section className="bg-white/50 rounded-2xl border border-stone-900/10 shadow-sm p-6 md:p-8">
              <h2 className="text-2xl font-bold text-stone-900 mb-4">Volunteering</h2>
              <div className="space-y-6">
                {aboutData.volunteering.map((item, idx) => (
                  <div
                    key={`${item.organization}-${item.role}-${item.period}`}
                    className={idx > 0 ? 'border-t border-stone-900/10 pt-6' : undefined}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-stone-900">{item.role}</h3>
                      <span className="text-sm text-stone-900/60">{item.period}</span>
                    </div>
                    <p className="text-sm text-cream-900 font-medium mb-2">
                      {item.organization}
                    </p>
                    <p className="text-stone-900/80 text-sm leading-relaxed">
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
