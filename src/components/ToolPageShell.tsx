import React from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import TrackedAffiliateLink from '@/components/TrackedAffiliateLink';
import { AffiliateCtaItem, buildAffiliateUrl } from '@/lib/tools-shared';

interface ToolPageShellProps {
  toolSlug: string;
  badgeText: string;
  title: string;
  subtitle: string;
  jsonLdName: string;
  jsonLdDescription: string;
  jsonLdCategory?: string;
  isTaxTool?: boolean;
  cpaDisclaimerText?: string;
  affiliateCtas: AffiliateCtaItem[];
  mainCalculatorUrl?: string;
  mainCalculatorCtaLabel?: string;
  children: React.ReactNode;
}

export default function ToolPageShell({
  toolSlug,
  badgeText,
  title,
  subtitle,
  jsonLdName,
  jsonLdDescription,
  jsonLdCategory = 'BusinessApplication',
  isTaxTool = false,
  cpaDisclaimerText,
  affiliateCtas,
  mainCalculatorUrl = '/',
  mainCalculatorCtaLabel = 'Audit Your Full SaaS Stack in the Main Calculator →',
  children,
}: ToolPageShellProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: jsonLdName,
    applicationCategory: jsonLdCategory,
    operatingSystem: 'Web',
    url: `https://solostacklm.com/tools/${toolSlug}/`,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description: jsonLdDescription,
  };

  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] text-[var(--color-primary-navy)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader active="tools" />

      <nav
        aria-label="Breadcrumb navigation"
        className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 text-xs font-medium text-slate-600">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hover:text-[var(--color-primary-navy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/tools"
              className="hover:text-[var(--color-primary-navy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
            >
              Free Tools
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate font-semibold text-[var(--color-primary-navy)]">{jsonLdName}</span>
          </div>
          <Link
            href={mainCalculatorUrl}
            className="hidden text-xs font-semibold text-[var(--color-primary-navy)] hover:underline sm:inline-block"
          >
            Audit Full Stack →
          </Link>
        </div>
      </nav>

      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)] py-10">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <span className="inline-block rounded-full border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--color-primary-navy)]">
            {badgeText}
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-[var(--color-primary-navy)] sm:text-4xl">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600">{subtitle}</p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8">{children}</div>

      <section
        aria-label="Recommended tools and compliance disclosures"
        className="mx-auto max-w-6xl px-4 pb-12"
      >
        <div className="space-y-6 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-8">
          <div
            role="note"
            className={`rounded-[8px] border p-4 text-xs leading-relaxed ${
              isTaxTool
                ? 'border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] text-[var(--color-primary-navy)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] text-slate-700'
            }`}
          >
            <p className="font-bold">
              {isTaxTool ? 'CPA & IRS Tax Educational Disclaimer' : 'Educational & Financial Disclaimer'}
            </p>
            <p className="mt-1">
              {cpaDisclaimerText ||
                (isTaxTool
                  ? 'This calculator provides educational estimates based on 2026 US IRS published rates and standard assumptions. It does not constitute legal, tax, or CPA advice. Consult a licensed Certified Public Accountant (CPA) or tax professional regarding your specific Schedule C, self-employment, or S-Corp filings.'
                  : 'All figures are educational benchmarks for US solopreneurs and freelancers. Actual savings, fees, and tax deductions depend on your specific business structure and vendor billing; consult a licensed CPA for tax advice.')}
            </p>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-6">
            <p className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] px-3 py-2 text-xs leading-snug text-slate-700">
              <strong>FTC Disclosure:</strong> Some links below are affiliate links via our
              tracking domain (go.solostacklm.com). If you sign up or upgrade through them, SoloStackLM
              may earn a commission at zero extra cost to you.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {affiliateCtas.map((cta) => (
                <div
                  key={cta.slug}
                  className="flex flex-col justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[var(--color-primary-navy)]">{cta.title}</h2>
                      {cta.badge && (
                        <span className="rounded border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--color-savings)]">
                          {cta.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600">{cta.description}</p>
                  </div>
                  <div className="mt-4">
                    <TrackedAffiliateLink
                      href={buildAffiliateUrl(cta.slug, toolSlug)}
                      slug={cta.slug}
                      placementSubId={toolSlug}
                      className="inline-flex w-full items-center justify-center rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                    >
                      {cta.ctaLabel}
                    </TrackedAffiliateLink>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 rounded-[10px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] p-5 sm:flex-row">
            <div>
              <p className="text-sm font-bold text-[var(--color-primary-navy)]">
                Ready to cut overlapping SaaS subscriptions?
              </p>
              <p className="mt-0.5 text-xs text-slate-700">
                Carry your numbers into our main Subscription Bloat &amp; Lean Stack Calculator.
              </p>
            </div>
            <Link
              href={mainCalculatorUrl}
              className="shrink-0 rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
            >
              {mainCalculatorCtaLabel}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)] py-10 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <p>© 2026 SoloStackLM. Independent software benchmarking for US solopreneurs.</p>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-5 font-medium text-slate-600"
          >
            <Link href="/" className="hover:text-[var(--color-primary-navy)]">
              Stack Calculator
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
      </footer>
    </main>
  );
}
