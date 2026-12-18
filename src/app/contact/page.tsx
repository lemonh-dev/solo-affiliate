import type { Metadata } from 'next';
import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact Us | SoloStackLM',
  description:
    'Get in touch with the SoloStackLM team for pricing updates, partnerships, or support.',
  path: '/contact/',
});

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-[var(--color-primary-navy)]">
      <Link href="/" className="text-xs font-semibold text-[var(--color-primary-navy)] hover:underline">← Back to Calculator</Link>
      <h1 className="mt-4 text-3xl font-extrabold">Contact SoloStackLM</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>
          Have a suggestion for a SaaS tool to add to our pricing database, noticed a recent tier
          change, or want to inquire about partnership opportunities? Reach out directly:
        </p>
        <div className="rounded-[12px] border border-slate-200 bg-white p-6">
          <p className="font-semibold text-[var(--color-primary-navy)]">General &amp; Editorial Inquiries</p>
          <p className="mt-1 font-mono text-sm text-[var(--color-primary-navy)]">hello@solostacklm.com</p>
          <p className="mt-4 font-semibold text-[var(--color-primary-navy)]">SaaS Partnerships &amp; Affiliate Relations</p>
          <p className="mt-1 font-mono text-sm text-[var(--color-primary-navy)]">partners@solostacklm.com</p>
          <p className="mt-4 text-xs text-slate-500">
            Response window: Monday – Friday, 9:00 AM – 5:00 PM EST.
          </p>
        </div>
      </div>
    </main>
  );
}
