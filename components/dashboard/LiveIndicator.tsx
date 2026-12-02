interface LiveIndicatorProps {
  source: 'strava' | 'garmin' | null;
  lastUpdated?: string;
}

export default function LiveIndicator({ source, lastUpdated }: LiveIndicatorProps) {
  if (!source) {
    return (
      <div className="inline-flex items-center gap-2 font-mono text-xs text-ink-muted">
        <span className="inline-block w-2 h-2 rounded-full bg-paper-muted border border-ink-muted/40" />
        <span className="uppercase tracking-wider">Not connected</span>
      </div>
    );
  }

  const time = lastUpdated
    ? new Date(lastUpdated).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    : '--';

  return (
    <div className="inline-flex items-center gap-2 font-mono text-xs">
      <span className="inline-block w-2 h-2 rounded-full bg-forest animate-pulse" />
      <span className="font-medium uppercase tracking-wider text-forest">
        Live from {source}
      </span>
      <span className="text-ink-muted">&middot; {time}</span>
    </div>
  );
}
