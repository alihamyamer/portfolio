import Link from 'next/link';
import { Project } from '@/data/projects';

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const isInternalLive = project.liveLink?.startsWith('/');

  return (
    <div className="bg-white/50 rounded-2xl shadow-sm p-6 hover:shadow-md transition-shadow duration-300 border border-stone-900/10">
      <h3 className="text-2xl font-bold text-stone-900 mb-3">{project.title}</h3>
      <p className="text-stone-900/70 mb-4">{project.description}</p>
      <div className="flex gap-3 flex-wrap">
        {project.liveLink && (
          <Link
            href={project.liveLink}
            target={isInternalLive ? undefined : '_blank'}
            rel={isInternalLive ? undefined : 'noopener noreferrer'}
            className="bg-white text-slate-950 ring-1 ring-stone-900/10 shadow-sm px-4 py-2 rounded-full hover:bg-cream-100 transition-colors font-medium text-sm"
          >
            {isInternalLive ? 'Open App' : 'Live Demo'}
          </Link>
        )}
        {project.githubLink && (
          <Link
            href={project.githubLink}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white/50 border border-stone-900/20 text-stone-900/80 px-4 py-2 rounded-full hover:bg-white/50 transition-colors font-medium text-sm"
          >
            GitHub
          </Link>
        )}
      </div>
    </div>
  );
}
