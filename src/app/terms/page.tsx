import type { Metadata } from 'next';
import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms of Service & FTC Affiliate Disclosure | SoloStackLM',
  description:
    'Terms of use, financial/tax estimate disclaimers, and FTC affiliate disclosure for SoloStackLM.',
  path: '/terms/',
});

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-[var(--color-primary-navy)]">
      <Link href="/" className="text-xs font-semibold text-[var(--color-primary-navy)] hover:underline">← Back to Calculator</Link>
      <h1 className="mt-4 text-3xl font-extrabold">Terms of Service &amp; FTC Disclosure</h1>
      <p className="mt-2 text-xs text-slate-500">Last Updated: December 15, 2026</p>

      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <div className="rounded-[8px] border border-slate-200 bg-white p-4">
          <h2 className="text-base font-bold text-[var(--color-primary-navy)]">FTC Affiliate Disclosure</h2>
          <p className="mt-1">
            In compliance with the Federal Trade Commission (FTC) guidelines (16 CFR Part 255),
            please assume that outbound links to software providers (including Bonsai, Kit,
            Systeme.io, Make.com, and Keeper Tax) on SoloStackLM are affiliate links. If you click
            through and purchase a paid subscription, SoloStackLM may receive a recurring referral
            commission at no additional cost to you.
          </p>
        </div>

        <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">No Financial, Legal, or Tax Advice</h2>
        <p>
          The cost savings, hourly rate ROI, and Schedule C tax write-off calculations provided by
          SoloStackLM are estimates for educational and informational purposes only. They do not
          constitute certified public accounting (CPA), tax, or legal advice. Always consult a
          qualified US tax professional regarding your specific business deductions.
        </p>

        <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">Pricing Accuracy</h2>
        <p>
          SaaS vendors frequently update their subscription tiers and promotional pricing. While we
          audit our pricing database monthly, final pricing is governed by the respective vendor&apos;s
          checkout page.
        </p>
      </div>
    </main>
  );
}
