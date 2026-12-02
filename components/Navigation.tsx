'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/writing', label: 'Writing' },
  { href: '/dashboard', label: 'Training' },
  { href: '/races', label: 'Races' },
];

export default function Navigation() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const openCommandPalette = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-paper/85 backdrop-blur-md border-b border-paper-border">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Editorial Wordmark */}
          <Link href="/" className="flex items-baseline gap-2.5 group">
            <span className="font-serif text-xl font-medium tracking-tight text-ink group-hover:text-terracotta transition-colors">
              ali-amer<span className="text-terracotta">.</span>
            </span>
            <span className="hidden lg:inline font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted border-l border-paper-border pl-2.5">
              YYZ
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map(({ href, label }) => {
              const isActive =
                pathname === href ||
                (href !== '/' && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`relative px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-ink'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {label}
                  {isActive && (
                    <span className="absolute inset-x-3.5 -bottom-[13px] h-[2px] bg-terracotta rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={openCommandPalette}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-paper-card border border-paper-border text-ink-secondary text-xs font-mono hover:border-ink-muted hover:text-ink transition-colors cursor-pointer"
              aria-label="Open command palette"
            >
              <svg className="w-3.5 h-3.5 text-ink-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="tracking-tight">&#8984;K</span>
            </button>

            <Link
              href="/contact"
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors inline-flex items-center gap-1.5 ${
                pathname === '/contact'
                  ? 'bg-terracotta text-paper-card'
                  : 'bg-ink text-paper-card hover:bg-terracotta'
              }`}
            >
              <span>Get in Touch</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-paper-border bg-paper-card text-ink hover:bg-paper-subtle transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-paper-border bg-paper-card px-5 py-4 shadow-editorial">
          <div className="flex flex-col space-y-1">
            {[...navLinks, { href: '/contact', label: 'Get in Touch' }].map(({ href, label }, idx) => {
              const isActive =
                pathname === href ||
                (href !== '/' && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-terracotta-soft text-terracotta'
                      : 'text-ink-secondary hover:bg-paper-subtle hover:text-ink'
                  }`}
                >
                  <span>{label}</span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
