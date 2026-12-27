import React from 'react';
import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--border-subtle)] bg-[var(--bg-card)] py-10 text-xs text-slate-600">
      <div className="mx-auto max-w-6xl space-y-6 px-4">
        <div className="space-y-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] p-4 leading-relaxed text-slate-700">
          <p>
            <strong className="text-[var(--color-primary-navy)]">Disclaimer &amp; Tax Notice:</strong>{' '}
            SoloStackLM provides interactive cost benchmarks and IRS Schedule C deduction estimates
            for informational and educational purposes only. Nothing on this website constitutes
            legal, tax, accounting, or financial advice. Tax rules, standard mileage rates, and
            deductibility vary by individual situation; always verify your filings with a qualified
            CPA or licensed tax professional.
          </p>
          <p>
            <strong className="text-[var(--color-primary-navy)]">Affiliate Disclosure:</strong>{' '}
            SoloStackLM is reader-supported. Some outbound links on this site (including links via{' '}
            <code className="font-mono text-[11px]">go.solostacklm.com</code>) are affiliate links,
            meaning we may earn a commission at no extra cost to you if you subscribe to a
            recommended tool. Our pricing comparisons remain independent and reflect publicly listed
            2026 rates.
          </p>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-slate-500 sm:flex-row">
          <p>© 2026 SoloStackLM. Independent software benchmarking for US solopreneurs.</p>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-5 font-medium text-slate-600"
          >
            <Link href="/" className="hover:text-[var(--color-primary-navy)]">
              Stack Calculator
            </Link>
            <Link href="/tools" className="hover:text-[var(--color-primary-navy)]">
              Free Tools
            </Link>
            <Link href="/templates/" className="hover:text-[var(--color-primary-navy)]">
              Templates
            </Link>
            <Link href="/about" className="hover:text-[var(--color-primary-navy)]">
              About
            </Link>
            <Link href="/contact" className="hover:text-[var(--color-primary-navy)]">
              Contact
            </Link>
            <Link href="/privacy" className="hover:text-[var(--color-primary-navy)]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[var(--color-primary-navy)]">
              Terms &amp; FTC Disclosure
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
