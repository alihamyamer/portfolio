'use client';

interface ConnectStravaButtonProps {
  connected: boolean;
}

export default function ConnectStravaButton({ connected }: ConnectStravaButtonProps) {
  return (
    <div className="flex items-center gap-2">
      {connected ? (
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream-50 text-cream-900 font-medium border border-cream-400">
          <span className="inline-block w-2 h-2 rounded-full bg-cream-500" />
          Connected
        </div>
      ) : (
        <a
          href="/api/auth/strava"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-slate-950 ring-1 ring-stone-900/10 shadow-sm font-medium hover:bg-cream-100 transition-colors"
        >
          Connect Strava
          <span aria-hidden>→</span>
        </a>
      )}
      <button
        type="button"
        disabled
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 text-stone-900/50 font-medium cursor-not-allowed text-sm"
        title="Garmin Connect API requires developer approval"
      >
        Connect Garmin (Coming soon)
      </button>
    </div>
  );
}
