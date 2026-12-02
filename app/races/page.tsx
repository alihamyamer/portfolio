import DashboardLayout from '@/components/dashboard/DashboardLayout';
import UpcomingRacesCard from '@/components/dashboard/UpcomingRacesCard';
import RacePhoto from '@/components/dashboard/RacePhoto';
import PageTransition from '@/components/PageTransition';
import { races } from '@/data/races';

export default function RacesPage() {
  return (
    <DashboardLayout>
      <PageTransition className="max-w-6xl mx-auto px-5 sm:px-8 pt-28 pb-12">
        <header className="pt-6 pb-10 border-b border-paper-border mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta mb-3">
            05 / Endurance Calendar
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-ink">
              Races
            </h1>
            <p className="text-ink-secondary text-sm sm:text-base max-w-md">
              Upcoming marathons, trail ultras, and Ironman 70.3 starts on the schedule.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <UpcomingRacesCard races={races} />
          <RacePhoto />
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
