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
    <div className="min-h-screen pt-28">
      <PageTransition className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-4xl md:text-5xl font-bold text-cream-100 mb-4">
          Get in Touch
        </h1>
        <p className="text-cream-200 mb-10">
          Have a project in mind, want to collaborate, or just want to say hi? Drop me a message.
        </p>

        {submitted ? (
          <div className="bg-cream-surface border border-cream-300/35 rounded-2xl p-8 text-center">
            <div className="text-cream-100 font-semibold text-lg mb-2">Message sent!</div>
            <p className="text-cream-200 text-sm">
              Thanks for reaching out. I&apos;ll get back to you as soon as I can.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-cream-surface rounded-2xl border border-cream-200/25 shadow-sm p-6 md:p-8 space-y-6"
          >
            <input type="hidden" name="_subject" value="New message from ali-amer.org" />
            <input type="text" name="_honey" className="hidden" />
            <input type="hidden" name="_captcha" value="false" />

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-cream-100 mb-1.5">
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-cream-200/25 bg-[#14110D] text-cream-100 placeholder-cream-500 focus:outline-none focus:ring-2 focus:ring-cream-300/50 focus:border-cream-300"
                placeholder="Your name"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-cream-100 mb-1.5">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-cream-200/25 bg-[#14110D] text-cream-100 placeholder-cream-500 focus:outline-none focus:ring-2 focus:ring-cream-300/50 focus:border-cream-300"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-cream-100 mb-1.5">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={5}
                className="w-full px-4 py-2.5 rounded-xl border border-cream-200/25 bg-[#14110D] text-cream-100 placeholder-cream-500 focus:outline-none focus:ring-2 focus:ring-cream-300/50 focus:border-cream-300 resize-none"
                placeholder="Tell me about your project or idea..."
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-400/30 text-red-200 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="w-full px-6 py-3 rounded-full bg-white text-slate-950 font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href="mailto:alihamyamer@gmail.com"
            className="bg-cream-surface rounded-2xl border border-cream-200/25 shadow-sm p-5 hover:border-cream-200/45 hover:bg-cream-surface-hover transition-colors group"
          >
            <div className="text-sm text-cream-400 mb-1">Email</div>
            <div className="text-cream-100 font-medium group-hover:text-cream-50 transition-colors">
              alihamyamer@gmail.com
            </div>
          </a>
          <a
            href="https://github.com/alihamyamer"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-cream-surface rounded-2xl border border-cream-200/25 shadow-sm p-5 hover:border-cream-200/45 hover:bg-cream-surface-hover transition-colors group"
          >
            <div className="text-sm text-cream-400 mb-1">GitHub</div>
            <div className="text-cream-200 font-medium group-hover:text-cream-100 transition-colors">
              github.com/alihamyamer
            </div>
          </a>
        </div>
      </PageTransition>
    </div>
  );
}
