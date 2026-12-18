import type { Metadata } from 'next';
import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy | SoloStackLM',
  description:
    'Privacy Policy detailing client-side calculation processing, email newsletter opt-in, and CCPA/CAN-SPAM rights.',
  path: '/privacy/',
});

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-[var(--color-primary-navy)]">
      <Link href="/" className="text-xs font-semibold text-[var(--color-primary-navy)] hover:underline">← Back to Calculator</Link>
      <h1 className="mt-4 text-3xl font-extrabold">Privacy Policy</h1>
      <p className="mt-2 text-xs text-slate-500">Last Updated: December 15, 2026</p>

      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">1. Client-Side Calculator Architecture</h2>
        <p>
          SoloStackLM processes all software cost calculations and PDF report generation locally
          within your web browser. We do not store your selected software stack, hourly rate, or
          tax bracket inputs on a central backend database. Shareable URLs encode parameters strictly
          within the link query string.
        </p>
        <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">2. Email Collection &amp; Newsletter Delivery</h2>
        <p>
          If you voluntarily submit your email address and optional first name to export a PDF audit
          report or download our free Notion/Make templates, your contact information is securely
          transmitted to and managed by our email service provider, <strong>Kit (ConvertKit)</strong>.
        </p>
        <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">3. Your Rights (CAN-SPAM &amp; CCPA)</h2>
        <p>
          We never sell, rent, or trade your email address to third parties. Every email sent by
          SoloStackLM includes a single-click unsubscribe link at the bottom in compliance with the
          US CAN-SPAM Act. California residents (CCPA) may request data access or deletion at any
          time by emailing <strong>hello@solostacklm.com</strong>.
        </p>
      </div>
    </main>
  );
}
