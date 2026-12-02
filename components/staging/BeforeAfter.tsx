'use client';

import { useState } from 'react';

interface BeforeAfterProps {
  before: string;
  after: string | null;
  beforeAlt: string;
  afterAlt: string;
  showBadge: boolean;
}

export default function BeforeAfter({
  before,
  after,
  beforeAlt,
  afterAlt,
  showBadge,
}: BeforeAfterProps) {
  const [position, setPosition] = useState(14);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-paper-border bg-paper-subtle shadow-editorial">
      <img src={after ?? before} alt={after ? afterAlt : beforeAlt} className="block w-full h-auto" />

      {after ? (
        <>
          <img
            src={before}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          />
          <div
            className="pointer-events-none absolute inset-y-0 z-10"
            style={{ left: `${position}%` }}
          >
            <div className="absolute inset-y-0 -ml-px w-0.5 bg-paper-card shadow-[0_0_0_1px_rgba(28,25,23,0.25)]" />
            <div className="absolute top-1/2 -ml-4 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-paper-card text-ink shadow-editorial font-mono text-[10px]">
              ↔
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={position}
            aria-label="Reveal the original photo"
            aria-valuetext={`${position}% original`}
            onChange={(event) => setPosition(Number(event.target.value))}
            className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
          />
          <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-paper-card/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-secondary">
            Before
          </div>
          <div className="pointer-events-none absolute right-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-paper-card">
            After
          </div>
        </>
      ) : null}

      {showBadge ? (
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-ink/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-paper-card">
          Virtually staged
        </span>
      ) : null}
    </div>
  );
}
