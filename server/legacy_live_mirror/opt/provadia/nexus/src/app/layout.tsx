import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Space_Grotesk } from 'next/font/google';

import './globals.css';

/**
 * Type pairing:
 *   Space Grotesk — geometric grotesque with just enough character for the
 *                   display layer. Reads as engineered, not corporate.
 *   JetBrains Mono — every number, label and readout. Tabular by default, which
 *                   is why telemetry never jitters as values change.
 *
 * Both self-hosted by next/font: zero layout shift, no third-party request, and
 * the canvas card compositor can rely on them being available.
 */

const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-display',
  display: 'swap',
});

const code = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-code',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NEXUS — Spatial Computing Environment',
  description:
    'A gesture-driven spatial operating system for the web. Ten holographic modules in orbit, controlled entirely by hand.',
  applicationName: 'NEXUS',
  authors: [{ name: 'NEXUS' }],
  keywords: ['spatial computing', 'hand tracking', 'WebGL', 'gesture interface'],
  openGraph: {
    title: 'NEXUS — Spatial Computing Environment',
    description: 'Control a holographic operating system with your hands.',
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#04040c',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${code.variable}`} suppressHydrationWarning>
      <head>
        {/* The landmark model and WASM come from these origins the moment the
            user enables tracking — warm the connections during boot. */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://storage.googleapis.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
