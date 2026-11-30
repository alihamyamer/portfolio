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
    <div className={`rounded-2xl bg-cream-surface border border-cream-200/25 p-6 shadow-sm transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <h3 className="text-lg font-medium text-cream-200 mb-4">
        Upcoming Goal Races
      </h3>
      <div className="space-y-3">
        {races.map((race, i) => (
          <a
            key={race.id}
            href={race.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-xl bg-[#14110D]/70 border border-cream-200/20 p-4 transition-all duration-500 hover:border-cream-200/45 hover:bg-cream-surface-hover group"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateX(0)' : 'translateX(-12px)',
              transitionDelay: `${300 + i * 120}ms`,
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-cream-100 group-hover:text-cream-50 transition-colors">
                  {race.name}
                </div>
                <div className="text-sm text-cream-400 mt-1">
                  {race.date} &bull; {race.location}
                </div>
              </div>
              <svg
                className="w-4 h-4 text-cream-400 group-hover:text-cream-100 transition-colors flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
