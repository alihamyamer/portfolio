import type { Metadata } from 'next';
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import '../styles/globals.css';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import SmoothScroll from '@/components/SmoothScroll';
import CommandPaletteProvider from '@/components/CommandPaletteProvider';

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-newsreader',
  style: ['normal', 'italic'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  weight: ['400', '500'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Ali Amer — AI Ops Engineer, Endurance Athlete, and Writer',
  description:
    'Portfolio of Ali Amer — AI Ops Engineer, Endurance Athlete, and Writer based in Toronto, Canada.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-paper font-sans text-ink selection:bg-terracotta-soft selection:text-terracotta">
        {/* Warm archival top wash + subtle editorial dot texture */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[-1] pointer-events-none editorial-paper-grid [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,#000_60%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className="fixed inset-x-0 top-0 h-[420px] z-[-1] pointer-events-none bg-gradient-to-b from-[#F3E9DC]/60 via-[#FAF7F2]/30 to-transparent"
        />

        <SmoothScroll />
        <CommandPaletteProvider />
        <Navigation />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
