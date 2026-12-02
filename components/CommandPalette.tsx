'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

const links = [
  { href: '/', label: 'Home', section: '00', subtitle: 'Overview & dispatches' },
  { href: '/about', label: 'About', section: '01', subtitle: 'Background & experience' },
  { href: '/projects', label: 'Projects', section: '02', subtitle: 'Selected engineering work' },
  { href: '/stage', label: 'Staging Studio', section: '02', subtitle: 'Virtually stage a room for sale' },
  { href: '/writing', label: 'Writing', section: '03', subtitle: 'Essays & Substack dispatches' },
  { href: '/dashboard', label: 'Training Dashboard', section: '04', subtitle: 'Live Strava volume & calendar' },
  { href: '/races', label: 'Races', section: '05', subtitle: 'Upcoming endurance calendar' },
  { href: '/contact', label: 'Get in Touch', section: '06', subtitle: 'Start a conversation' },
];

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredLinks = links.filter(
    (link) =>
      link.label.toLowerCase().includes(query.toLowerCase()) ||
      link.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredLinks.length > 0) {
          setSelectedIndex((prev) => (prev + 1) % filteredLinks.length);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredLinks.length > 0) {
          setSelectedIndex((prev) => (prev - 1 + filteredLinks.length) % filteredLinks.length);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredLinks[selectedIndex]) {
          router.push(filteredLinks[selectedIndex].href);
          onClose();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredLinks, selectedIndex, router, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[14vh] px-4 sm:px-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/35 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-xl bg-paper-card border border-paper-border rounded-2xl shadow-editorial-hover overflow-hidden">
        <div className="flex items-center px-5 border-b border-paper-border">
          <svg className="w-4 h-4 text-ink-muted shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="w-full px-3.5 py-4 bg-transparent text-ink placeholder-ink-muted text-sm focus:outline-none"
            placeholder="Jump to a page..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-[11px] font-mono text-ink-muted bg-paper-subtle border border-paper-border rounded hover:text-ink transition-colors"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filteredLinks.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-ink-muted">
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            <div className="space-y-0.5">
              {filteredLinks.map((link, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <button
                    key={link.href}
                    type="button"
                    className={`w-full flex items-center justify-between gap-4 px-4 py-3 rounded-xl text-left transition-colors ${
                      isSelected
                        ? 'bg-terracotta-soft text-terracotta'
                        : 'text-ink hover:bg-paper-subtle/70'
                    }`}
                    onClick={() => {
                      router.push(link.href);
                      onClose();
                    }}
                    onMouseEnter={() => setSelectedIndex(index)}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`font-mono text-xs ${
                          isSelected ? 'text-terracotta' : 'text-ink-muted'
                        }`}
                      >
                        {link.section}
                      </span>
                      <div className="min-w-0">
                        <div className="font-medium text-sm">{link.label}</div>
                        <div
                          className={`text-xs truncate ${
                            isSelected ? 'text-terracotta/80' : 'text-ink-muted'
                          }`}
                        >
                          {link.subtitle}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-mono transition-opacity ${
                        isSelected ? 'opacity-100 text-terracotta' : 'opacity-0'
                      }`}
                    >
                      &crarr;
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
