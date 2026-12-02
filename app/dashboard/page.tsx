'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import PageTransition from '@/components/PageTransition';
import TimePeriodFilters from '@/components/dashboard/TimePeriodFilters';
import LiveIndicator from '@/components/dashboard/LiveIndicator';
import TotalVolumeCard from '@/components/dashboard/TotalVolumeCard';
import UpcomingRacesCard from '@/components/dashboard/UpcomingRacesCard';
import MonthlyVolumeCard from '@/components/dashboard/MonthlyVolumeCard';
import TrainingCalendar from '@/components/dashboard/TrainingCalendar';
import { races } from '@/data/races';
import type { Period, ActivitiesResponse } from '@/lib/activity-providers/types';

function DashboardContent() {
  const [period, setPeriod] = useState<Period>('ytd');
  const [year, setYear] = useState(new Date().getFullYear());
  const [data, setData] = useState<ActivitiesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    const err = searchParams.get('error');
    if (err) {
      setError(
        err === 'config'
          ? 'Strava API not configured. Set STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET.'
          : err === 'missing_code'
            ? 'Authorization was denied or no code received.'
            : err === 'token_exchange'
              ? 'Failed to exchange authorization code.'
              : err
      );
      window.history.replaceState({}, '', '/dashboard');
    }
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/activities?period=${period}&year=${year}`)
      .then(async (res) => {
        const d = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(d.error || 'Failed to load activities');
        return d;
      })
      .then((d) => setData(d))
      .catch((err) => {
        setError(err.message || 'Failed to load activities');
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [period, year]);

  return (
    <DashboardLayout>
      <PageTransition className="max-w-6xl mx-auto px-5 sm:px-8 pt-28 pb-12">
        {/* Editorial Header */}
        <header className="pt-6 pb-8 border-b border-paper-border mb-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
                04 / Field Log
              </span>
              <span className="text-paper-border">/</span>
              <LiveIndicator
                source={data?.connected ? data.source : null}
                lastUpdated={data?.lastUpdated}
              />
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-ink">
              Training Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <TimePeriodFilters
              period={period}
              year={year}
              onPeriodChange={setPeriod}
              onYearChange={setYear}
            />
          </div>
        </header>

        {loading && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-paper-card border border-paper-border text-ink-secondary font-mono text-xs shadow-editorial">
            Syncing training activities...
          </div>
        )}

        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Cards grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TotalVolumeCard
            totalSeconds={data?.totalSeconds ?? 0}
            bySport={data?.bySport ?? { cycling: 0, running: 0, swimming: 0, other: 0 }}
            year={year}
          />
          <UpcomingRacesCard races={races} />
        </div>

        <div className="mt-6 space-y-6">
          <MonthlyVolumeCard
            monthly={data?.monthly ?? []}
            year={year}
          />
          <TrainingCalendar daily={data?.daily ?? []} />
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="dashboard-theme min-h-screen pt-28 flex items-center justify-center font-mono text-xs uppercase tracking-widest text-ink-muted">
          Loading field log...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
