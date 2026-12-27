import type {Metadata} from 'next';
import localFont from 'next/font/local';
import './globals.css';
import './portal.css';
import { cn } from '@/lib/utils';
import { Toaster } from "@/components/ui/toaster"
import { Analytics } from '@vercel/analytics/next';
import { BOOT_SCRIPT } from '@/lib/motion-boot';
import { Portal } from '@/components/shared/portal';
import { SpeculationRules } from '@/components/shared/speculation-rules';

// Self-hosted via next/font so it is preloaded and swaps without layout shift.
// Licence: free for personal use only (Letterara Studio) - commercial use needs
// a licence, see the vendor's READ ME.
const eagleHorizon = localFont({
  src: './fonts/EagleHorizonP.ttf',
  variable: '--font-eagle-horizon',
  display: 'swap',
  weight: '400',
  style: 'normal',
});

export const metadata: Metadata = {
  title: 'Sunny Gogoi',
  description: 'Portfolio of Sunny Gogoi, a Software Developer, Machine Learning Engineer, and Data Scientist.',
  icons: {
    icon: [
      { url: '/favicon/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon/favicon.png', type: 'image/png' },
    ],
    shortcut: '/favicon/favicon.png',
    apple: '/favicon/favicon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: the boot script sets data-reduced / data-arriving before React hydrates.
    <html lang="en" className={cn('dark', eagleHorizon.variable)} suppressHydrationWarning>
      <head>
        {/* Resolves reduced motion and covers the page for a portal arrival before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://api.fontshare.com/v2/css?f[]=clash-grotesk@400,500,700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Space+Grotesk:wght@400;500;700&family=Manrope:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-body antialiased bg-background text-foreground min-h-screen main-scrollbar-hide")}>
        {children}
        <Toaster />
        {/* Colour iris for links to the other sites (data-portal), and prefetch on hover. */}
        <Portal current="portfolio" />
        <SpeculationRules />
        <Analytics />
      </body>
    </html>
  );
}
