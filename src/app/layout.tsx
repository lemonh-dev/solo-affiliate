import type { Metadata } from 'next';
import Script from 'next/script';
import SiteFooter from '@/components/SiteFooter';
import { DEFAULT_OG_IMAGE_PATH, DEFAULT_OG_IMAGES, SITE_NAME } from '@/lib/seo';
import './globals.css';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://solostacklm.com').replace(/\/+$/, '');
const gtmId = (process.env.NEXT_PUBLIC_GTM_ID || 'GTM-WJFVDWVM').trim();
const isValidGtmId = /^GTM-[A-Z0-9]+$/i.test(gtmId);

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Solopreneur Subscription Calculator: Find Your SaaS Bloat | SoloStackLM',
  description:
    'Select the software you already pay for. See your monthly subscription bloat, potential cash savings, time value, and estimated Schedule C tax effect. Free, with no signup required to view your result.',
  openGraph: {
    siteName: SITE_NAME,
    type: 'website',
    url: '/',
    images: DEFAULT_OG_IMAGES,
  },
  twitter: {
    card: 'summary_large_image',
    images: [DEFAULT_OG_IMAGE_PATH],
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
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="flex min-h-screen flex-col bg-[var(--bg-canvas)] font-sans text-[var(--color-primary-navy)] antialiased"
      >
        {isValidGtmId && (
          <Script id="gtm-script" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmId}');`}
          </Script>
        )}
        {isValidGtmId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
