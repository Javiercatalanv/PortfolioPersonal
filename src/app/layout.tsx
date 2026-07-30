import type { Metadata, Viewport } from 'next';

import { StudioToolbar } from '@/components/editor/StudioToolbar';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { defaultContent } from '@/content/defaults';
import { sections } from '@/content/sections';
import { ContentProvider } from '@/state/ContentProvider';
import { EditModeProvider } from '@/state/EditModeProvider';
import { SessionProvider } from '@/state/SessionProvider';
import { ThemeProvider } from '@/state/ThemeProvider';
import { ToastProvider } from '@/state/ToastProvider';

import './globals.css';

/**
 * No webfont is loaded. The platform's system font already ships optical sizing,
 * per-size tracking tables and legibility tuning that a downloaded face would
 * discard, and it costs nothing to fetch. Overriding it needs a reason.
 */

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://example.com';
const { name, role, location } = defaultContent.identity;
const description = `${role} based in ${location}. Selected projects, experience and education.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${name} — ${role}`, template: `%s · ${name}` },
  description,
  keywords: [name, role, 'portfolio', 'backend', 'fullstack', location],
  authors: [{ name }],
  openGraph: {
    type: 'website',
    url: siteUrl,
    title: `${name} — ${role}`,
    description,
    locale: 'en',
  },
  twitter: { card: 'summary_large_image', title: `${name} — ${role}`, description },
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Zoom stays available, and text scaling is respected throughout.
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
    { media: '(prefers-color-scheme: light)', color: '#f2f2f7' },
  ],
};

/** Applies the saved appearance before first paint: no brightness jump on load. */
const appearanceScript = `
(function(){try{var s=localStorage.getItem('portfolio.theme.v1');var t=s==='light'||s==='dark'?s:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){}})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <script dangerouslySetInnerHTML={{ __html: appearanceScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-focusable fixed left-4 top-4 z-toast rounded-capsule bg-accent px-4 py-2 text-subhead font-medium text-on-accent"
        >
          Skip to content
        </a>

        <ThemeProvider>
          <ToastProvider>
            <SessionProvider>
              <ContentProvider>
                <EditModeProvider>
                  <SiteHeader sections={sections} />
                  <main id="main">{children}</main>
                  <SiteFooter />
                  <StudioToolbar />
                </EditModeProvider>
              </ContentProvider>
            </SessionProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
