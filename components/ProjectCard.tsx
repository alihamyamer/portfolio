import Link from 'next/link';
import { Project } from '@/data/projects';

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <div className="bg-cream-surface rounded-2xl shadow-sm p-6 hover:bg-cream-surface-hover hover:border-cream-200/40 transition-all duration-300 border border-cream-200/25">
      <h3 className="text-2xl font-bold text-cream-100 mb-3">{project.title}</h3>
      <p className="text-cream-200 mb-4">{project.description}</p>
      <div className="flex gap-3 flex-wrap">
        {project.liveLink && (
          <Link
            href={project.liveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white text-slate-950 px-4 py-2 rounded-full hover:bg-neutral-200 transition-colors font-medium text-sm shadow-sm"
          >
            Live Demo
          </Link>
        )}
        {project.githubLink && (
          <Link
            href={project.githubLink}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-neutral-100 border border-white text-slate-900 px-4 py-2 rounded-full hover:bg-white transition-colors font-medium text-sm"
          >
            GitHub
          </Link>
        )}
      </div>
    </div>
  );
}
