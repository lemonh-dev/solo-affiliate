import type { Metadata } from 'next';
import Link from 'next/link';
import CalculatorClientShell from '@/components/CalculatorClientShell';
import SiteHeader from '@/components/SiteHeader';
import { SOLOPRENEUR_NICHES } from '@/data/niches';

export const metadata: Metadata = {
  title: 'Solopreneur Stack & Subscription Bloat Calculator (2026) | SoloStackLM',
  description:
    'Audit overlapping SaaS subscriptions, calculate your Hourly Rate ROI, and estimate US Schedule C software tax write-offs in under 30 seconds.',
  alternates: {
    canonical: '/',
  },
};

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Solopreneur Subscription Bloat Calculator',
    url: 'https://solostacklm.com/',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description:
      'Free calculator helping US solopreneurs, freelancers, and creators consolidate overlapping SaaS tools and calculate time and tax savings.',
  };

  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] text-[var(--color-primary-navy)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader active="home" />

      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)] py-12">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <span className="inline-block rounded-full border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--color-primary-navy)]">
            2026 US Solopreneur Benchmark Tool • 100% Free
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-[var(--color-primary-navy)] sm:text-5xl">
            Stop Paying Enterprise Prices for a One-Person Business
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
            Audit your monthly SaaS bloat, quantify reclaimed admin hours at your hourly rate, and
            estimate your Schedule C tax deduction—no signup required.
          </p>
        </div>
      </header>

      <CalculatorClientShell placementSubId="home_main_calc" />

      <section className="mx-auto max-w-6xl px-4 pt-6">
        <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 shadow-sm">
          <h2 className="text-xl font-bold text-[var(--color-primary-navy)]">
            Free 2026 Solopreneur Financial &amp; Tax Calculators (8 Tools)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Instant client-side calculators for freelance rates, email tier break-even, creator
            margins, and 2026 IRS Schedule C estimates—no signup required:
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                href: '/tools/hourly-rate-roi-calculator',
                title: 'Hourly Rate & Time ROI',
                desc: 'Minimum billable rate & automation ROI',
              },
              {
                href: '/tools/email-list-cost-calculator',
                title: 'Email List Cost Break-Even',
                desc: 'Kit vs. Beehiiv, MailerLite & Mailchimp',
              },
              {
                href: '/tools/salary-to-freelance-rate',
                title: 'W-2 to 1099 Rate Converter',
                desc: 'Account for 15.3% SE tax & benefits',
              },
              {
                href: '/tools/creator-net-margin-calculator',
                title: 'Creator Net Margin',
                desc: 'Line 10 gateway fees vs. Line 27b SaaS',
              },
              {
                href: '/tools/mileage-home-office-calculator',
                title: '2026 Mileage & Home Office',
                desc: 'Split $0.725/$0.76 rates & $5/sq ft',
              },
              {
                href: '/tools/quarterly-tax-calculator-2026',
                title: '2026 Quarterly Tax & SE Tax',
                desc: 'Apr 15, Jun 15, Sep 15 & Jan 15 estimates',
              },
              {
                href: '/tools/schedule-c-deduction-checklist',
                title: 'Schedule C Checklist',
                desc: '40-profession write-off audit + PDF',
              },
              {
                href: '/tools/scorp-tax-savings-estimator',
                title: 'S-Corp vs. Sole Prop',
                desc: 'Reasonable salary FICA savings estimator',
              },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group rounded-[8px] border border-[var(--border-subtle)] p-4 transition-colors hover:border-[var(--color-accent-gold-hover)] hover:bg-[var(--bg-warm-ivory)]"
              >
                <p className="text-sm font-bold text-[var(--color-primary-navy)] group-hover:text-[var(--color-primary-navy-hover)]">
                  {tool.title} →
                </p>
                <p className="mt-1 text-xs text-slate-600">{tool.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 shadow-sm">
          <h2 className="text-xl font-bold text-[var(--color-primary-navy)]">
            Pre-Configured Lean Tech Stacks by Solo Business Model ({SOLOPRENEUR_NICHES.length} Niches)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Load an industry-specific software audit tailored to your daily workflow:
          </p>
          <div className="mt-8 space-y-8">
            {Array.from(new Set(SOLOPRENEUR_NICHES.map((n) => n.group))).map((groupName) => (
              <div key={groupName}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {groupName}
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {SOLOPRENEUR_NICHES.filter((n) => n.group === groupName).map((niche) => (
                    <Link
                      key={niche.slug}
                      href={`/stack/${niche.slug}`}
                      className="group rounded-[8px] border border-[var(--border-subtle)] p-4 transition-colors hover:border-[var(--color-accent-gold-hover)] hover:bg-[var(--bg-warm-ivory)]"
                    >
                      <p className="font-bold text-[var(--color-primary-navy)] group-hover:text-[var(--color-primary-navy-hover)]">
                        {niche.title} →
                      </p>
                      <p className="mt-1 text-xs text-slate-600">{niche.summary}</p>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)] py-10 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <p>© 2026 SoloStackLM. Independent software benchmarking for US solopreneurs.</p>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-5 font-medium text-slate-600">
            <Link href="/about" className="hover:text-[var(--color-primary-navy)]">About</Link>
            <Link href="/contact" className="hover:text-[var(--color-primary-navy)]">Contact</Link>
            <Link href="/privacy" className="hover:text-[var(--color-primary-navy)]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[var(--color-primary-navy)]">Terms &amp; FTC Disclosure</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
