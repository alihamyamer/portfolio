'use client';

import { useState } from 'react';
import PageTransition from '@/components/PageTransition';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError(null);

    const form = e.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch('https://formsubmit.co/ajax/alihamyamer@gmail.com', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen pt-28 pb-12">
      <PageTransition className="max-w-3xl mx-auto px-5 sm:px-8">
        <header className="pt-6 pb-10 border-b border-paper-border mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta mb-3">
            06 / Correspondence
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-ink mb-4">
            Get in Touch
          </h1>
          <p className="text-ink-secondary text-base max-w-xl leading-relaxed">
            Have an AI Ops challenge, writing collaboration, or project in mind? Send a note below or reach out directly.
          </p>
        </header>

        {submitted ? (
          <div className="bg-forest-soft border border-forest-border rounded-2xl p-8 text-center shadow-editorial">
            <div className="font-serif text-2xl font-medium text-forest mb-2">
              Message received.
            </div>
            <p className="text-ink-secondary text-sm">
              Thanks for reaching out. I&apos;ll reply as soon as I can.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-paper-card rounded-2xl border border-paper-border shadow-editorial p-7 sm:p-9 space-y-6"
          >
            <input type="hidden" name="_subject" value="New message from ali-amer.org" />
            <input type="text" name="_honey" className="hidden" />
            <input type="hidden" name="_captcha" value="false" />

            <div>
              <label
                htmlFor="name"
                className="block font-mono text-xs uppercase tracking-[0.14em] text-ink-secondary mb-2"
              >
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                className="w-full px-4 py-3 rounded-xl border border-paper-border bg-paper text-ink placeholder-ink-muted text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/25 focus:border-terracotta transition-colors"
                placeholder="Your name"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block font-mono text-xs uppercase tracking-[0.14em] text-ink-secondary mb-2"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                className="w-full px-4 py-3 rounded-xl border border-paper-border bg-paper text-ink placeholder-ink-muted text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/25 focus:border-terracotta transition-colors"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="block font-mono text-xs uppercase tracking-[0.14em] text-ink-secondary mb-2"
              >
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={5}
                className="w-full px-4 py-3 rounded-xl border border-paper-border bg-paper text-ink placeholder-ink-muted text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/25 focus:border-terracotta transition-colors resize-none"
                placeholder="Tell me about your project, system, or idea..."
              />
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="w-full px-6 py-3.5 rounded-full bg-ink text-paper-card font-medium text-sm tracking-wide hover:bg-terracotta transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-editorial"
            >
              {sending ? 'Sending...' : 'Send Message \u2192'}
            </button>
          </form>
        )}

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href="mailto:alihamyamer@gmail.com"
            className="bg-paper-card rounded-2xl border border-paper-border shadow-editorial p-5 hover:border-terracotta-border hover:bg-terracotta-soft/40 transition-colors group"
          >
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
              Email
            </div>
            <div className="text-ink font-medium text-sm group-hover:text-terracotta transition-colors">
              alihamyamer@gmail.com
            </div>
          </a>
          <a
            href="https://github.com/alihamyamer"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-paper-card rounded-2xl border border-paper-border shadow-editorial p-5 hover:border-terracotta-border hover:bg-terracotta-soft/40 transition-colors group"
          >
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted mb-1">
              GitHub
            </div>
            <div className="text-ink font-medium text-sm group-hover:text-terracotta transition-colors">
              github.com/alihamyamer &#8599;
            </div>
          </a>
        </div>
      </PageTransition>
    </div>
  );
}
