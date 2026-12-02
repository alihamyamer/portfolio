'use client';

import { useEffect, useState } from 'react';
import type { Race } from '@/data/races';

interface UpcomingRacesCardProps {
  races: Race[];
}

export default function UpcomingRacesCard({ races }: UpcomingRacesCardProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 150);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className={`rounded-2xl bg-paper-card border border-paper-border p-7 shadow-editorial transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      <div className="mb-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
          Schedule
        </p>
        <h3 className="font-serif text-xl font-medium text-ink">
          Upcoming Goal Races
        </h3>
      </div>

      <div className="space-y-3">
        {races.map((race, i) => (
          <a
            key={race.id}
            href={race.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-xl bg-paper border border-paper-border p-4 transition-all duration-300 hover:border-terracotta-border hover:bg-terracotta-soft/50 group"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateX(0)' : 'translateX(-10px)',
              transitionDelay: `${250 + i * 100}ms`,
            }}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-serif text-lg font-medium text-ink group-hover:text-terracotta transition-colors">
                  {race.name}
                </div>
                <div className="font-mono text-xs text-ink-muted mt-1">
                  {race.date} &middot; {race.location}
                </div>
              </div>
              <svg
                className="w-4 h-4 text-ink-muted group-hover:text-terracotta transition-colors flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.75}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
