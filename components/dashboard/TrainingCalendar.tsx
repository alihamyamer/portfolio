'use client';

import { useMemo, useState } from 'react';
import type { DailyActivities, ActivitySummary } from '@/lib/activity-providers/types';

interface TrainingCalendarProps {
  daily: DailyActivities[];
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}h${minutes > 0 ? ` ${minutes}m` : ''}`;
  }
  return `${minutes}m`;
}

function getEmojiForSport(sportType: string): string {
  switch (sportType) {
    case 'running':
      return '🏃';
    case 'cycling':
      return '🚴';
    case 'swimming':
      return '🏊';
    default:
      return '💪';
  }
}

export default function TrainingCalendar({ daily }: TrainingCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const activitiesByDate = useMemo(() => {
    const map = new Map<string, ActivitySummary[]>();
    for (const day of daily) {
      map.set(day.date, day.activities);
    }
    return map;
  }, [daily]);

  const year = currentMonth.getFullYear();
  const monthIndex = currentMonth.getMonth();

  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const firstWeekday = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const calendarCells: Array<{ dateStr: string | null; dayNumber: number | null }> = [];

  for (let i = 0; i < firstWeekday; i++) {
    calendarCells.push({ dateStr: null, dayNumber: null });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const monthStr = String(monthIndex + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const dateStr = `${year}-${monthStr}-${dayStr}`;
    calendarCells.push({ dateStr, dayNumber: day });
  }

  const selectedActivities =
    selectedDate && activitiesByDate.has(selectedDate)
      ? activitiesByDate.get(selectedDate) ?? []
      : [];

  const monthLabel = currentMonth.toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });

  const goToPreviousMonth = () => {
    setCurrentMonth((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() - 1);
      return d;
    });
  };

  const goToNextMonth = () => {
    setCurrentMonth((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() + 1);
      return d;
    });
  };

  return (
    <div className="rounded-2xl bg-paper-card border border-paper-border p-7 shadow-editorial">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
            Daily Log
          </p>
          <h3 className="font-serif text-xl font-medium text-ink">
            Training Calendar
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToPreviousMonth}
            className="w-8 h-8 rounded-full border border-paper-border bg-paper text-ink-secondary hover:border-ink-muted hover:text-ink transition-colors flex items-center justify-center"
            aria-label="Previous month"
          >
            &lsaquo;
          </button>
          <span className="font-mono text-xs uppercase tracking-wider text-ink font-medium min-w-[130px] text-center tabular-nums">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={goToNextMonth}
            className="w-8 h-8 rounded-full border border-paper-border bg-paper text-ink-secondary hover:border-ink-muted hover:text-ink transition-colors flex items-center justify-center"
            aria-label="Next month"
          >
            &rsaquo;
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-2">
        <div className="text-center">Sun</div>
        <div className="text-center">Mon</div>
        <div className="text-center">Tue</div>
        <div className="text-center">Wed</div>
        <div className="text-center">Thu</div>
        <div className="text-center">Fri</div>
        <div className="text-center">Sat</div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {calendarCells.map((cell, idx) => {
          if (!cell.dateStr || cell.dayNumber === null) {
            return <div key={idx} className="h-16 rounded-xl bg-transparent" />;
          }

          const activities = activitiesByDate.get(cell.dateStr) ?? [];
          const isSelected = selectedDate === cell.dateStr;
          const hasActivities = activities.length > 0;

          return (
            <button
              key={cell.dateStr}
              type="button"
              onClick={() => setSelectedDate(cell.dateStr!)}
              className={`h-16 rounded-xl border text-left px-2.5 py-1.5 flex flex-col justify-between transition-colors ${
                isSelected
                  ? 'bg-ink border-ink text-paper-card'
                  : hasActivities
                    ? 'bg-forest-soft border-forest-border text-ink hover:border-forest'
                    : 'bg-paper/60 border-paper-border/80 text-ink-secondary hover:bg-paper-subtle'
              }`}
            >
              <span className="font-mono text-[11px] font-medium tabular-nums">
                {cell.dayNumber}
              </span>
              <div className="text-sm leading-none">
                {hasActivities ? (
                  <span className="flex flex-wrap gap-0.5">
                    {activities.map((a, i) => (
                      <span key={`${a.id}-${i}`}>{getEmojiForSport(a.sportType)}</span>
                    ))}
                  </span>
                ) : (
                  <span
                    className={`text-[10px] ${
                      isSelected ? 'text-paper-card/50' : 'text-ink-muted/40'
                    }`}
                  >
                    &mdash;
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-5 pt-5 border-t border-paper-muted">
        {selectedDate && selectedActivities.length > 0 ? (
          <div>
            <h4 className="font-mono text-xs uppercase tracking-wider text-ink-secondary mb-3">
              Activities on{' '}
              {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </h4>
            <ul className="space-y-2 text-sm text-ink">
              {selectedActivities.map((activity) => (
                <li
                  key={activity.id}
                  className="flex items-center justify-between gap-3 bg-paper rounded-xl border border-paper-border px-4 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base shrink-0">
                      {getEmojiForSport(activity.sportType)}
                    </span>
                    <span className="font-medium truncate">
                      {activity.name}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-ink-secondary tabular-nums shrink-0">
                    {formatDuration(activity.movingTimeSeconds)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="font-mono text-xs text-ink-muted">
            Select a day to inspect logged sessions and duration.
          </p>
        )}
      </div>
    </div>
  );
}
