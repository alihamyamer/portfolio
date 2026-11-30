import Link from 'next/link';
import PageTransition from '@/components/PageTransition';

export default function Home() {
  return (
    <div className="min-h-screen pt-28 flex items-center justify-center">
      <PageTransition className="text-center max-w-2xl px-4">
        <h1 className="text-5xl md:text-6xl font-bold text-stone-900 mb-6">
          ali-amer
        </h1>
        <p className="text-xl text-stone-900 mb-4">
          Software developer, endurance athlete, and automation enthusiast.
        </p>
        <p className="text-lg text-stone-900/80 mb-8">
          I build tools and applications that solve real problems. Currently training for an Ironman while shipping code.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/projects"
            className="bg-white text-slate-950 ring-1 ring-stone-900/10 shadow-sm px-8 py-3 rounded-full hover:bg-cream-100 transition-colors font-medium text-lg inline-block"
          >
            View Projects
          </Link>
          <Link
            href="/writing"
            className="bg-white/50 text-stone-900/90 border border-stone-900/20 px-8 py-3 rounded-full hover:bg-white/70 transition-colors font-medium text-lg inline-block"
          >
            Read Writing
          </Link>
          <Link
            href="/dashboard"
            className="bg-white/50 text-stone-900/90 border border-stone-900/20 px-8 py-3 rounded-full hover:bg-white/70 transition-colors font-medium text-lg inline-block"
          >
            Training Dashboard
          </Link>
        </div>
      </PageTransition>
    </div>
  );
}
