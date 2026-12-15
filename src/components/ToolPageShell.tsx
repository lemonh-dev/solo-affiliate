import React from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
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
    url: `https://solostack.io/tools/${toolSlug}/`,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description: jsonLdDescription,
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader active="tools" />

      <nav
        aria-label="Breadcrumb navigation"
        className="border-b border-slate-200 bg-[#F8FAFC]"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 text-xs font-medium text-slate-600">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/tools"
              className="hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              Free Tools
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate font-semibold text-[#0F172A]">{jsonLdName}</span>
          </div>
          <Link
            href={mainCalculatorUrl}
            className="hidden text-xs font-semibold text-[#1D4ED8] hover:underline sm:inline-block"
          >
            Audit Full Stack →
          </Link>
        </div>
      </nav>

      <header className="border-b border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <span className="inline-block rounded-full border border-emerald-200 bg-[#ECFDF5] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#047857]">
            {badgeText}
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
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
        <div className="space-y-6 rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div
            role="note"
            className={`rounded-[8px] border p-4 text-xs leading-relaxed ${
              isTaxTool
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : 'border-slate-200 bg-[#F8FAFC] text-slate-700'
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

          <div className="border-t border-slate-200 pt-6">
            <p className="rounded-[8px] bg-[#F1F5F9] px-3 py-2 text-xs leading-snug text-slate-700">
              <strong>FTC Disclosure:</strong> Some links below are affiliate links via our
              tracking domain (go.solostack.io). If you sign up or upgrade through them, SoloStack.io
              may earn a commission at zero extra cost to you.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {affiliateCtas.map((cta) => (
                <div
                  key={cta.slug}
                  className="flex flex-col justify-between rounded-[10px] border border-slate-200 bg-[#F8FAFC] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[#0F172A]">{cta.title}</h2>
                      {cta.badge && (
                        <span className="rounded bg-[#ECFDF5] px-2 py-0.5 font-mono text-[11px] font-bold text-[#047857]">
                          {cta.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600">{cta.description}</p>
                  </div>
                  <div className="mt-4">
                    <a
                      href={buildAffiliateUrl(cta.slug, toolSlug)}
                      target="_blank"
                      rel="nofollow sponsored noopener"
                      className="inline-flex w-full items-center justify-center rounded-[8px] bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                    >
                      {cta.ctaLabel}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 rounded-[10px] border border-emerald-200 bg-[#ECFDF5] p-5 sm:flex-row">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                Ready to cut overlapping SaaS subscriptions?
              </p>
              <p className="mt-0.5 text-xs text-slate-700">
                Carry your numbers into our main Subscription Bloat &amp; Lean Stack Calculator.
              </p>
            </div>
            <Link
              href={mainCalculatorUrl}
              className="shrink-0 rounded-[8px] bg-[#047857] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              {mainCalculatorCtaLabel}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-10 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <p>© 2026 SoloStack.io. Independent software benchmarking for US solopreneurs.</p>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-5 font-medium text-slate-600"
          >
            <Link href="/" className="hover:text-[#0F172A]">
              Stack Calculator
            </Link>
            <Link href="/about" className="hover:text-[#0F172A]">
              About
            </Link>
            <Link href="/contact" className="hover:text-[#0F172A]">
              Contact
            </Link>
            <Link href="/privacy" className="hover:text-[#0F172A]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#0F172A]">
              Terms &amp; FTC Disclosure
            </Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
