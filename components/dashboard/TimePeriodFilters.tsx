'use client';

import type { Period } from '@/lib/activity-providers/types';

const FILTERS: { value: Period; label: string }[] = [
  { value: 'last_4_weeks', label: 'Last 4 weeks' },
  { value: 'last_90_days', label: 'Last 90 days' },
  { value: 'ytd', label: 'YTD' },
];

interface TimePeriodFiltersProps {
  period: Period;
  year: number;
  onPeriodChange: (period: Period) => void;
  onYearChange: (year: number) => void;
}

export default function TimePeriodFilters({
  period,
  year,
  onPeriodChange,
  onYearChange,
}: TimePeriodFiltersProps) {
  const currentYear = new Date().getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center p-1 rounded-full bg-paper-subtle border border-paper-border">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => onPeriodChange(value)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-mono tracking-wide transition-colors ${
              period === value
                ? 'bg-ink text-paper-card shadow-sm'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <select
        value={year}
        onChange={(e) => onYearChange(parseInt(e.target.value, 10))}
        aria-label="Select training year"
        className="px-3.5 py-2 rounded-full bg-paper-card text-ink border border-paper-border text-xs font-mono focus:outline-none focus:ring-2 focus:ring-terracotta/25 focus:border-terracotta"
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}
