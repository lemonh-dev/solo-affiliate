import type { Metadata } from 'next';
import Link from 'next/link';
import CalculatorClientShell from '@/components/CalculatorClientShell';
import SiteHeader from '@/components/SiteHeader';
import { SOLOPRENEUR_NICHES } from '@/data/niches';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Solopreneur Subscription Calculator: Find Your SaaS Bloat | SoloStackLM',
  description:
    'Select the software you already pay for. See your monthly subscription bloat, potential cash savings, time value, and estimated Schedule C tax effect. Free, with no signup required to view your result.',
  path: '/',
});

const FAQ_ITEMS = [
  {
    question: 'Is this calculator free to use?',
    answer:
      'Yes. The calculator is free to use and requires no account or email signup to view your full audit, cash savings estimate, time value, and estimated tax effect.',
  },
  {
    question: 'Do I need to switch to every recommended tool?',
    answer:
      'No. The recommendations highlight where your current subscriptions overlap so you can compare workflows, plan limits, and migration effort before making any changes.',
  },
  {
    question: 'Why is time value shown separately from cash savings?',
    answer:
      'Reclaimed admin hours are an optional productivity estimate, not guaranteed cash income. Keeping time value separate ensures your subscription savings stay realistic and transparent.',
  },
  {
    question: 'Are business software subscriptions tax-deductible?',
    answer:
      'Ordinary and necessary software used for a US sole proprietorship or freelance business is generally deductible on IRS Schedule C (Form 1040). Tax rules vary by situation, so confirm deductibility with a qualified CPA.',
  },
  {
    question: 'Are the listed tool prices guaranteed?',
    answer:
      'No. Listed prices reflect publicly listed standard tiers as of our last update, and software vendors change prices and plan limits over time. Always confirm current pricing on the vendor website before subscribing.',
  },
];

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'Solopreneur Subscription Calculator',
        url: 'https://solostacklm.com/',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        description:
          'Free calculator helping US solopreneurs find overlapping SaaS subscriptions, estimate potential cash savings, and view time value and Schedule C tax effects separately.',
      },
      {
        '@type': 'FAQPage',
        url: 'https://solostacklm.com/',
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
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
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-accent-gold-hover)] bg-[var(--color-accent-gold)] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--color-primary-navy)] shadow-sm ring-4 ring-[var(--color-accent-gold)]/25">
            <span
              className="h-2 w-2 rounded-full bg-[var(--color-primary-navy)]"
              aria-hidden="true"
            />
            <span>FREE SOLOPRENEUR SOFTWARE AUDIT</span>
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-[var(--color-primary-navy)] sm:text-5xl">
            Stop Paying Enterprise Prices for a One-Person Business
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
            Select the tools you already pay for. We will show where subscriptions overlap, what a
            leaner stack could cost, and how much cash you could keep each month.
          </p>
          <p className="mt-3 text-sm font-medium text-slate-700">
            Free to use. No signup required to see your result.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#calculator-inputs"
              className="rounded-[8px] bg-[var(--color-primary-navy)] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] focus-visible:ring-offset-2"
            >
              Start my audit
            </a>
            <a
              href="#audit-results"
              className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-3 text-sm font-semibold text-[var(--color-primary-navy)] transition-colors hover:border-[var(--color-accent-gold-hover)] hover:bg-[var(--bg-warm-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] focus-visible:ring-offset-2"
            >
              See an example
            </a>
          </div>
        </div>
      </header>

      <CalculatorClientShell placementSubId="home_main_calc" startInExampleMode />

      {/* HOW THIS ESTIMATE WORKS */}
      <section
        aria-label="How this estimate works"
        className="mx-auto max-w-6xl px-4 pt-2 pb-6"
      >
        <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-[var(--color-primary-navy)]">
            How this estimate works
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            We keep direct subscription cash savings, optional time value, and estimated tax effects
            separate so you can evaluate each figure on its own merits.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] p-4">
              <h3 className="text-sm font-bold text-[var(--color-primary-navy)]">Cash savings</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                Your current monthly subscriptions minus the monthly cost of the recommended lean
                stack, multiplied by 12 for the yearly figure. Optional tools you did not match with
                are excluded from the lean stack total.
              </p>
            </div>
            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] p-4">
              <h3 className="text-sm font-bold text-[var(--color-primary-navy)]">Time value</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                Estimated admin hours saved per week multiplied by your hourly rate and 52 weeks.
                This is an optional productivity estimate—never guaranteed income and never added to
                cash savings.
              </p>
            </div>
            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] p-4">
              <h3 className="text-sm font-bold text-[var(--color-primary-navy)]">Tax effect</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                Your annual lean stack cost multiplied by your selected federal tax bracket. It
                estimates the potential tax value of deductible business software on Schedule C and
                is never presented as switching savings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section aria-label="Frequently asked questions" className="mx-auto max-w-6xl px-4 py-6">
        <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-[var(--color-primary-navy)]">
            Frequently asked questions
          </h2>
          <dl className="mt-5 divide-y divide-slate-200">
            {FAQ_ITEMS.map((item) => (
              <div key={item.question} className="py-4 first:pt-0 last:pb-0">
                <dt className="text-sm font-bold text-[var(--color-primary-navy)]">
                  {item.question}
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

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
    </main>
  );
}
