import type { Metadata } from 'next';
import './globals.css';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://solostacklm.com').replace(/\/+$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'SoloStackLM | Solopreneur Tech Stack & Subscription Bloat Calculator',
  description:
    'Audit overlapping SaaS subscriptions, quantify Hourly Rate ROI, and estimate US Schedule C tax write-offs in under 30 seconds.',
  openGraph: {
    siteName: 'SoloStackLM',
    type: 'website',
  },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--bg-canvas)] font-sans text-[var(--color-primary-navy)] antialiased">
        {children}
      </body>
    </html>
  );
}
