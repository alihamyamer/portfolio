import Link from 'next/link';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-paper-border bg-paper-card/60 mt-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <Link
            href="/"
            className="font-serif text-lg font-medium tracking-tight text-ink hover:text-terracotta transition-colors"
          >
            ali-amer<span className="text-terracotta">.</span>
          </Link>
          <p className="font-mono text-xs text-ink-muted mt-1 tracking-wide">
            TORONTO, ON &middot; AI OPS, ENDURANCE &amp; WRITING
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-secondary">
          <Link href="/about" className="hover:text-terracotta transition-colors">
            About
          </Link>
          <Link href="/projects" className="hover:text-terracotta transition-colors">
            Projects
          </Link>
          <Link href="/writing" className="hover:text-terracotta transition-colors">
            Writing
          </Link>
          <Link href="/dashboard" className="hover:text-terracotta transition-colors">
            Training
          </Link>
          <a
            href="https://github.com/alihamyamer"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-terracotta transition-colors"
          >
            GitHub &#8599;
          </a>
          <a
            href="mailto:alihamyamer@gmail.com"
            className="hover:text-terracotta transition-colors"
          >
            Email
          </a>
        </div>

        <p className="font-mono text-xs text-ink-muted">
          &copy; {year} Ali Amer
        </p>
      </div>
    </footer>
  );
}
