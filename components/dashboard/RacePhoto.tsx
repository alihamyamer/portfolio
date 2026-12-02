'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

export default function RacePhoto() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 200);
    return () => clearTimeout(t);
  }, []);

  return (
    <figure
      className="rounded-2xl overflow-hidden bg-paper-card border border-paper-border p-3 shadow-editorial transition-all duration-700 ease-out"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
      }}
    >
      <div className="rounded-xl overflow-hidden bg-paper-subtle">
        <Image
          src="/images/ironman-finish.png"
          alt="Ironman 70.3 Victoria finish — May 2025"
          width={800}
          height={1000}
          className="w-full h-auto object-cover"
          priority
        />
      </div>
      <figcaption className="flex items-center justify-between px-2 pt-3 pb-1">
        <span className="font-serif italic text-sm text-ink-secondary">
          Ironman 70.3 Victoria &mdash; May 2025
        </span>
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
          FIG. 01
        </span>
      </figcaption>
    </figure>
  );
}
