import Link from 'next/link';
import { Project } from '@/data/projects';

interface ProjectCardProps {
  project: Project;
  index?: number;
}

export default function ProjectCard({ project, index }: ProjectCardProps) {
  const isInternalLive = project.liveLink?.startsWith('/');

  return (
    <article className="group relative flex flex-col justify-between bg-paper-card rounded-2xl border border-paper-border p-7 shadow-editorial hover:shadow-editorial-hover hover:border-terracotta-border transition-all duration-300">
      <div>
        <div className="flex items-center justify-between mb-5">
          <span className="font-mono text-xs tracking-widest text-ink-muted">
            {index !== undefined ? String(index + 1).padStart(2, '0') : 'PRJ'}
          </span>
          <span className="h-px flex-1 mx-4 bg-paper-border group-hover:bg-terracotta-border transition-colors" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-forest">
            {project.liveLink ? 'Live' : 'Repository'}
          </span>
        </div>

        <h3 className="font-serif text-2xl font-medium text-ink tracking-tight mb-3 group-hover:text-terracotta transition-colors">
          {project.title}
        </h3>
        <p className="text-ink-secondary text-sm leading-relaxed mb-7">
          {project.description}
        </p>
      </div>

      <div className="flex items-center gap-3 flex-wrap pt-4 border-t border-paper-muted/70">
        {project.liveLink && (
          <Link
            href={project.liveLink}
            target={isInternalLive ? undefined : '_blank'}
            rel={isInternalLive ? undefined : 'noopener noreferrer'}
            className="inline-flex items-center gap-1.5 bg-ink text-paper-card px-4 py-2 rounded-full hover:bg-terracotta transition-colors font-medium text-xs tracking-wide"
          >
            <span>{isInternalLive ? 'Open App' : 'Live Demo'}</span>
            <span aria-hidden="true">{isInternalLive ? '\u2192' : '\u2197'}</span>
          </Link>
        )}
        {project.githubLink && (
          <Link
            href={project.githubLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-paper-subtle text-ink-secondary border border-paper-border px-4 py-2 rounded-full hover:border-ink-muted hover:text-ink transition-colors font-medium text-xs tracking-wide"
          >
            <span>GitHub</span>
            <span aria-hidden="true">&#8599;</span>
          </Link>
        )}
      </div>
    </article>
  );
}
