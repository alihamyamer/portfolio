'use client';

import { useEffect, useState } from 'react';
import type { VolumeBySport } from '@/lib/activity-providers/types';
import { useAnimatedNumber } from '@/lib/useAnimatedNumber';

function AnimatedDuration({ seconds }: { seconds: number }) {
  const animated = useAnimatedNumber(seconds, 1400);
  const h = Math.floor(animated / 3600);
  const m = Math.floor((animated % 3600) / 60);
  if (h > 0) return <>{h}h {m}m</>;
  return <>{m}m</>;
}

interface TotalVolumeCardProps {
  totalSeconds: number;
  bySport: VolumeBySport;
  year: number;
}

export default function TotalVolumeCard({
  totalSeconds,
  bySport,
  year,
}: TotalVolumeCardProps) {
  const animatedHours = useAnimatedNumber(totalSeconds / 3600, 1600);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  const sports = [
    {
      label: 'Cycling',
      seconds: bySport.cycling,
      dotColor: 'bg-terracotta',
      textColor: 'text-terracotta',
    },
    {
      label: 'Running',
      seconds: bySport.running,
      dotColor: 'bg-forest',
      textColor: 'text-forest',
    },
    {
      label: 'Swimming',
      seconds: bySport.swimming,
      dotColor: 'bg-slatewater',
      textColor: 'text-slatewater',
    },
  ];

  return (
    <div
      className={`rounded-2xl bg-paper-card border border-paper-border p-7 shadow-editorial transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
            Cumulative Output
          </p>
          <h3 className="font-serif text-xl font-medium text-ink">
            Total Training Volume ({year})
          </h3>
        </div>
        <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-forest-soft text-forest border border-forest-border">
          HRS
        </span>
      </div>

      <div className="mb-7 pb-6 border-b border-paper-muted">
        <span className="font-serif text-5xl sm:text-6xl font-medium text-ink tabular-nums tracking-tight">
          {animatedHours.toFixed(1)}
        </span>
        <span className="font-serif italic text-xl text-ink-muted ml-2.5">
          hours
        </span>
      </div>

      <div className="space-y-3">
        {sports.map(({ label, seconds, dotColor, textColor }) => (
          <div
            key={label}
            className="flex items-center justify-between py-2 border-b border-paper-muted/70 last:border-0"
          >
            <span className={`inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] font-medium ${textColor}`}>
              <span className={`w-2 h-2 rounded-full ${dotColor}`} />
              {label}
            </span>
            <span className="font-mono text-sm text-ink font-medium tabular-nums">
              <AnimatedDuration seconds={seconds} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
