'use client';

import { useEffect, useState } from 'react';
import type { MonthlyVolume } from '@/lib/activity-providers/types';
import { useAnimatedNumber } from '@/lib/useAnimatedNumber';

interface MonthlyVolumeCardProps {
  monthly: MonthlyVolume[];
  year: number;
}

function formatMonth(monthStr: string): string {
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1);
  return date.toLocaleString('default', { month: 'short' });
}

function AnimatedBar({ widthPct, delay }: { widthPct: number; delay: number }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      className="h-full bg-forest rounded-md transition-all ease-out"
      style={{
        width: mounted ? `${Math.max(widthPct, 2)}%` : '0%',
        transitionDuration: '1200ms',
      }}
    />
  );
}

function AnimatedHours({ hours }: { hours: number }) {
  const animated = useAnimatedNumber(hours, 1400);
  return <>{animated.toFixed(1)}h</>;
}

export default function MonthlyVolumeCard({ monthly, year }: MonthlyVolumeCardProps) {
  const maxSeconds = Math.max(...monthly.map((m) => m.totalSeconds), 1);

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className={`rounded-2xl bg-paper-card border border-paper-border p-7 shadow-editorial transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
            Distribution
          </p>
          <h3 className="font-serif text-xl font-medium text-ink">
            Monthly Training Volume
          </h3>
        </div>
        <span className="font-mono text-xs text-ink-muted">{year}</span>
      </div>

      {monthly.length === 0 ? (
        <div className="h-36 flex items-center justify-center font-mono text-xs text-ink-muted border border-dashed border-paper-border rounded-xl bg-paper/60">
          No recorded training volume for {year}
        </div>
      ) : (
        <div className="space-y-3">
          {monthly.map(({ month, totalSeconds }, i) => {
            const hours = totalSeconds / 3600;
            const widthPct = (totalSeconds / maxSeconds) * 100;
            return (
              <div key={month} className="flex items-center gap-3.5">
                <span className="font-mono text-xs uppercase text-ink-secondary w-11">
                  {formatMonth(month)}
                </span>
                <div className="flex-1 h-6 bg-paper-subtle border border-paper-border/70 rounded-md overflow-hidden p-0.5">
                  <AnimatedBar widthPct={widthPct} delay={300 + i * 90} />
                </div>
                <span className="font-mono text-xs text-ink font-medium w-14 text-right tabular-nums">
                  <AnimatedHours hours={hours} />
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
