import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import TemplatesGridClient from '@/components/TemplatesGridClient';
import { SOLOPRENEUR_TEMPLATES } from '@/data/templates';
import { DEFAULT_OG_IMAGE_PATH, DEFAULT_OG_IMAGES, SITE_NAME } from '@/lib/seo';

const PAGE_URL = 'https://solostacklm.com/templates/';
const PAGE_TITLE = 'Free Google Sheets Templates for US Solopreneurs (2027) | SoloStackLM';
const PAGE_DESCRIPTION =
  'Free downloadable Google Sheets templates built for US freelancers and one-person businesses: 2026-2027 quarterly tax reserve, IRS Schedule C mileage log, and 2027 90-day business plan.';

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: SITE_NAME,
    type: 'website',
    images: DEFAULT_OG_IMAGES,
  },
  twitter: {
    card: 'summary_large_image',
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE_PATH],
  },
};

const HOW_TO_STEPS = [
  {
    step: 1,
    name: 'Preview template structure & click Get Free Copy',
    text: 'Review the public tab list, IRS formulas, and spreadsheet preview on any template card, then click Get Free Copy (or Join Waitlist for upcoming releases).',
  },
  {
    step: 2,
    name: 'Enter your email to unlock the View-only /copy link',
    text: 'Submit your email address in the Kit popup to immediately unlock the direct Google Drive /copy link and receive a backup link in your inbox.',
  },
  {
    step: 3,
    name: 'Click Make a copy in Google Drive',
    text: 'Open the unlocked link, click Make a copy in your own Google Drive account, and customize your private sheet with your 2026–2027 numbers.',
  },
];

const INTERNAL_RESOURCES = [
  {
    href: '/',
    title: 'Main SaaS Subscription Bloat Calculator',
    description: 'Audit overlapping monthly tools and calculate annual software savings + Time ROI.',
  },
  {
    href: '/tools/quarterly-tax-calculator-2026/',
    title: '2026 Quarterly Estimated Tax & SE Tax Calculator',
    description: 'Estimate 2026 Form 1040-ES quarterly payments and 15.3% self-employment tax.',
  },
  {
    href: '/tools/mileage-home-office-calculator/',
    title: '2026 Mileage & Home Office Write-Off Estimator',
    description: 'Calculate IRS Schedule C Line 9 split mileage ($0.725 H1 / $0.76 H2) and Line 30.',
  },
  {
    href: '/tools/hourly-rate-roi-calculator/',
    title: 'Minimum Hourly Rate & Time ROI Calculator',
    description: 'Quantify your billable hourly rate and annual workflow automation Time ROI.',
  },
  {
    href: '/tools/schedule-c-deduction-checklist/',
    title: 'Profession-Specific Schedule C Deduction Checklist',
    description: 'Interactive 2026 IRS Schedule C write-off checklist tailored to 40 solo professions.',
  },
  {
    href: '/reports/2026-us-solopreneur-saas-bloat-report/',
    title: '2026 US Solopreneur SaaS Bloat Report',
    description: '40-niche benchmark study comparing legacy SaaS spend against lean solo stacks.',
  },
];

export default function TemplatesHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${PAGE_URL}#collection`,
        name: PAGE_TITLE,
        url: PAGE_URL,
        description: PAGE_DESCRIPTION,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: SOLOPRENEUR_TEMPLATES.length,
          itemListElement: SOLOPRENEUR_TEMPLATES.map((tpl, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: tpl.title,
            description: tpl.outcomeSummary,
            url: `https://solostacklm.com/templates/${tpl.slug}/`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://solostacklm.com/',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Free Templates',
            item: PAGE_URL,
          },
        ],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${PAGE_URL}#software`,
        name: 'SoloStackLM Free Google Sheets Templates for US Solopreneurs (2027)',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web / Google Sheets',
        url: PAGE_URL,
        description: PAGE_DESCRIPTION,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'HowTo',
        '@id': `${PAGE_URL}#howto`,
        name: 'How to Copy and Use SoloStackLM Google Sheets Templates',
        description:
          'Three quick steps to preview, unlock, and copy a free SoloStackLM Google Sheets template into your own Google Drive.',
        step: HOW_TO_STEPS.map((s) => ({
          '@type': 'HowToStep',
          position: s.step,
          name: s.name,
          text: s.text,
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

      <SiteHeader active="templates" />

      {/* Hero Header */}
      <header className="border-b border-[var(--border-subtle)] bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center justify-center gap-2 text-xs text-slate-500"
          >
            <Link href="/" className="hover:text-[var(--color-primary-navy)]">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[var(--color-primary-navy)]">Free Templates</span>
          </nav>

          <span className="inline-block rounded-full border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--color-savings)]">
            6 Live Free Google Sheets • Built for 2026–2027 US Solopreneurs
          </span>

          <h1 className="mx-auto mt-4 max-w-4xl text-3xl font-extrabold tracking-tight text-[var(--color-primary-navy)] sm:text-5xl">
            Free Google Sheets Templates for US Solopreneurs &amp; 1099 Freelancers (2027)
          </h1>

          <p className="geo-summary mx-auto mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
            SoloStackLM offers 6 free Google Sheets templates built for US one-person businesses and
            1099 freelancers—including a 2026–2027 quarterly tax reserve tracker, Tax Year 2026 IRS
            Schedule C expense and mileage log ($0.725/mi H1, $0.76/mi H2, $2,000 1099-NEC
            threshold), and 2027 90-day business plan. Preview every tab structure publicly and make
            a free private copy via Google Drive.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        {/* Inline FTC Disclosure Above CTA Area */}
        <div
          role="note"
          className="rounded-[10px] border border-[var(--color-accent-gold)]/70 bg-[var(--bg-warm-ivory)] px-4 py-3 text-xs leading-relaxed text-slate-700"
        >
          <strong className="text-[var(--color-primary-navy)]">Disclosure:</strong> Some outbound
          links in our tools and templates are affiliate links, meaning we may earn a commission at
          no extra cost to you if you subscribe to a recommended platform.{' '}
          <Link
            href="/terms/"
            className="font-semibold text-[var(--color-primary-navy)] underline decoration-[var(--color-accent-gold)] underline-offset-2 hover:text-[var(--color-savings)]"
          >
            See our Terms &amp; FTC Disclosure.
          </Link>
        </div>

        {/* Public Template Grid */}
        <section aria-labelledby="templates-grid-heading">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2
                id="templates-grid-heading"
                className="text-xl font-extrabold text-[var(--color-primary-navy)] sm:text-2xl"
              >
                Solopreneur Google Sheets Template Library
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Inspect every included tab and formula before requesting your private Google Drive
                copy.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[var(--color-savings)]">
              All 6 Live Now • Instant Free Copy
            </span>
          </div>

          <TemplatesGridClient templates={SOLOPRENEUR_TEMPLATES} />
        </section>

        {/* How-To Section (3 Steps) */}
        <section
          aria-labelledby="how-to-heading"
          className="rounded-[12px] border border-[var(--border-subtle)] bg-white p-6 sm:p-8"
        >
          <h2
            id="how-to-heading"
            className="text-xl font-extrabold text-[var(--color-primary-navy)]"
          >
            How to Copy Your Free Google Sheet in 3 Steps
          </h2>
          <ol className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {HOW_TO_STEPS.map((item) => (
              <li
                key={item.step}
                className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] p-5"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-primary-navy)] font-mono text-xs font-bold text-[var(--color-accent-gold)]">
                  {item.step}
                </span>
                <h3 className="mt-3 text-sm font-bold text-[var(--color-primary-navy)]">
                  {item.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Internal Links Section */}
        <section aria-labelledby="companion-tools-heading">
          <h2
            id="companion-tools-heading"
            className="text-xl font-extrabold text-[var(--color-primary-navy)]"
          >
            Pair Your Templates With Free 2026 Calculators &amp; Benchmarks
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Run instant scenarios in your browser before pasting final figures into your Google
            Sheets tracker.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {INTERNAL_RESOURCES.map((resource) => (
              <Link
                key={resource.href}
                href={resource.href}
                className="group flex flex-col justify-between rounded-[12px] border border-[var(--border-subtle)] bg-white p-5 shadow-xs transition-colors hover:border-[var(--color-accent-gold-hover)]"
              >
                <div>
                  <h3 className="text-sm font-bold text-[var(--color-primary-navy)] group-hover:text-[var(--color-savings)]">
                    {resource.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {resource.description}
                  </p>
                </div>
                <span className="mt-3 text-xs font-bold text-[var(--color-primary-navy)]">
                  Open Resource →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Mandatory Tax Disclaimer Callout */}
        <section
          aria-label="Tax and compliance notice"
          className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] p-5 text-xs leading-relaxed text-slate-700"
        >
          <p className="font-semibold text-[var(--color-primary-navy)]">
            Tax &amp; Financial Disclaimer
          </p>
          <p className="mt-1">
            Estimates only — not tax, legal, accounting, or financial advice. Always verify your IRS
            filings with a qualified CPA.
          </p>
        </section>
      </div>
    </main>
  );
}
