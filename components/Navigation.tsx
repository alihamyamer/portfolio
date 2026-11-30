'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/writing', label: 'Writing' },
  { href: '/dashboard', label: 'Training' },
  { href: '/races', label: 'Races' },
  { href: '/contact', label: 'Get in Touch' },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-6xl rounded-full bg-cream-50/80 backdrop-blur-md border border-stone-900/10 shadow-lg shadow-stone-900/5">
      <div className="px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Brand */}
          <Link
            href="/"
            className="px-4 py-1.5 rounded-full border border-cream-500/30 text-cream-900 font-medium hover:border-cream-400 hover:bg-cream-100/10 transition-colors whitespace-nowrap"
          >
            ali-amer
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-0.5 lg:gap-1">
            {navLinks.map(({ href, label }) => {
              const isActive =
                pathname === href ||
                (href !== '/' && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`px-2.5 lg:px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-cream-500/20 text-cream-900'
                      : 'text-stone-900/60 hover:text-stone-800 hover:bg-white/60'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>

          {/* CTA & Command Hint */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/60 border border-stone-900/10 text-stone-900/60 text-xs font-medium hover:bg-white/70 hover:text-stone-900/50 transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <div className="flex items-center gap-0.5">
                <kbd className="font-sans">⌘</kbd>
                <kbd className="font-sans">K</kbd>
              </div>
            </button>
            <Link
              href="/contact"
              className="px-5 py-1.5 rounded-full bg-white text-slate-950 ring-1 ring-stone-900/10 shadow-sm font-medium hover:bg-cream-100 transition-colors flex items-center gap-2 text-sm whitespace-nowrap shadow-md hover:shadow-lg"
            >
              Start a Project
              <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
