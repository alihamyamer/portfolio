interface ConnectStravaButtonProps {
  connected: boolean;
}

export default function ConnectStravaButton({ connected }: ConnectStravaButtonProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {connected ? (
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forest-soft text-forest font-mono text-xs uppercase tracking-wider border border-forest-border">
          <span className="inline-block w-2 h-2 rounded-full bg-forest" />
          Connected
        </div>
      ) : (
        <a
          href="/api/auth/strava"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-terracotta text-paper-card font-medium text-sm hover:bg-terracotta-hover transition-colors shadow-editorial"
        >
          <span>Connect Strava</span>
          <span aria-hidden="true">&rarr;</span>
        </a>
      )}
      <button
        type="button"
        disabled
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-paper-subtle border border-paper-border text-ink-muted font-mono text-xs cursor-not-allowed"
        title="Garmin Connect API requires developer approval"
      >
        Connect Garmin (Coming soon)
      </button>
    </div>
  );
}
