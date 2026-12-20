import type { Metadata, Viewport } from 'next';
import { Inter, Outfit } from 'next/font/google';
import { content, site } from '@/content';
import { MOBILE_QUERY, STAGE } from '@/story/config';
import { themeScript } from '@/lib/theme';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const outfit = Outfit({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-outfit', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  applicationName: content.company,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: content.company,
    title: site.title,
    description: site.description,
    locale: 'en',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `${content.company} — ${content.tagline}` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0F2251',
};

/**
 * Runs before first paint: picks the desktop or mobile stage and sets the
 * scale/offset CSS variables so the stage never renders at the wrong size.
 */
const stageScript = `(function(){var d=document.documentElement,q=matchMedia(${JSON.stringify(
  MOBILE_QUERY,
)});function f(){var m=q.matches,W=m?${STAGE.mob.w}:${STAGE.desk.w},H=m?${STAGE.mob.h}:${STAGE.desk.h},w=innerWidth,h=innerHeight,s=Math.min(w/W,h/H);d.style.setProperty('--ss',s);d.style.setProperty('--sx',(w-W*s)/2+'px');d.style.setProperty('--sy',(h-H*s)/2+'px')}f();addEventListener('resize',f);if(q.addEventListener)q.addEventListener('change',f)})();`;

/** Optional privacy-friendly analytics: set NEXT_PUBLIC_PLAUSIBLE_DOMAIN at build time. */
const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + stageScript }} />
        {plausibleDomain && <script defer data-domain={plausibleDomain} src="https://plausible.io/js/script.js" />}
      </head>
      <body>{children}</body>
    </html>
  );
}
