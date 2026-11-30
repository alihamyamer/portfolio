'use client';

interface ConnectStravaButtonProps {
  connected: boolean;
}

export default function ConnectStravaButton({ connected }: ConnectStravaButtonProps) {
  return (
    <div className="flex items-center gap-2">
      {connected ? (
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream-200/15 text-cream-100 font-medium border border-cream-300/35">
          <span className="inline-block w-2 h-2 rounded-full bg-cream-300" />
          Connected
        </div>
      ) : (
        <a
          href="/api/auth/strava"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-slate-950 font-medium hover:bg-neutral-200 transition-colors"
        >
          Connect Strava
          <span aria-hidden>→</span>
        </a>
      )}
      <button
        type="button"
        disabled
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 text-slate-900/70 font-medium cursor-not-allowed text-sm"
        title="Garmin Connect API requires developer approval"
      >
        Connect Garmin (Coming soon)
      </button>
    </div>
  );
}
