import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/SiteHeader';
import TemplateDetailCta from '@/components/TemplateDetailCta';
import { getTemplateBySlug, SOLOPRENEUR_TEMPLATES } from '@/data/templates';
import { DEFAULT_OG_IMAGE_PATH, DEFAULT_OG_IMAGES, SITE_NAME } from '@/lib/seo';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): Array<{ slug: string }> {
  return SOLOPRENEUR_TEMPLATES.map((tpl) => ({ slug: tpl.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tpl = getTemplateBySlug(slug);
  if (!tpl) return {};

  const canonicalUrl = `https://solostacklm.com/templates/${tpl.slug}/`;

  return {
    title: tpl.seoTitle,
    description: tpl.seoDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: tpl.seoTitle,
      description: tpl.seoDescription,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: 'website',
      images: DEFAULT_OG_IMAGES,
    },
    twitter: {
      card: 'summary_large_image',
      title: tpl.seoTitle,
      description: tpl.seoDescription,
      images: [DEFAULT_OG_IMAGE_PATH],
    },
  };
}

export default async function TemplateDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const tpl = getTemplateBySlug(slug);

  if (!tpl) {
    notFound();
  }

  const canonicalUrl = `https://solostacklm.com/templates/${tpl.slug}/`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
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
            item: 'https://solostacklm.com/templates/',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: tpl.shortTitle,
            item: canonicalUrl,
          },
        ],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${canonicalUrl}#software`,
        name: tpl.title,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web Browser / Google Sheets',
        url: canonicalUrl,
        description: tpl.seoDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'HowTo',
        '@id': `${canonicalUrl}#howto`,
        name: `How to Use the ${tpl.shortTitle} in 3 Steps`,
        description: tpl.outcomeSummary,
        step: tpl.howToSteps.map((step, index) => ({
          '@type': 'HowToStep',
          position: index + 1,
          name: step.name,
          text: step.text,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: tpl.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#FAFAFC] text-[var(--color-primary-navy)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader active="templates" />

      {/* Above-the-Fold Hero */}
      <header className="border-b border-[var(--border-subtle)] bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 text-center">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500"
          >
            <Link href="/" className="hover:text-[var(--color-primary-navy)]">
              Home
            </Link>
            <span aria-hidden="true">→</span>
            <Link href="/templates/" className="hover:text-[var(--color-primary-navy)]">
              Free Templates
            </Link>
            <span aria-hidden="true">→</span>
            <span className="font-semibold text-[var(--color-primary-navy)]">
              {tpl.shortTitle}
            </span>
          </nav>

          {/* Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-block rounded-full border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--color-savings)]">
              Free Google Sheet Template
            </span>
            <span className="inline-block rounded-full bg-[var(--color-primary-navy)] px-3 py-1 font-mono text-xs font-bold text-[var(--color-accent-gold)]">
              {tpl.yearLabel}
            </span>
          </div>

          <h1 className="mx-auto mt-4 max-w-4xl text-2xl font-extrabold tracking-tight text-[var(--color-primary-navy)] sm:text-4xl">
            {tpl.title}
          </h1>

          <p className="geo-summary mx-auto mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {tpl.geoSummary}
          </p>

          <p className="mt-2 text-xs font-medium text-slate-500">
            Built for: <strong className="text-[var(--color-primary-navy)]">{tpl.targetAudience}</strong>
          </p>

          <TemplateDetailCta template={tpl} variant="hero" />
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
        {/* Visual Preview & Tabs Breakdown */}
        <section
          id="tabs-preview"
          aria-labelledby="tabs-preview-heading"
          className="rounded-[12px] border border-[var(--border-subtle)] bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2
                id="tabs-preview-heading"
                className="text-xl font-extrabold text-[var(--color-primary-navy)]"
              >
                Workbook Preview &amp; Included Tabs ({tpl.tabs.length})
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Inspect the spreadsheet layout, sample demo figures, and every tab before making
                your private copy.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-500">
              Google Sheets + Excel (.xlsx) Export
            </span>
          </div>

          {/* Sample Highlights KPI Strip */}
          <div className="mt-5 rounded-[10px] border border-[var(--color-accent-gold)]/70 bg-[var(--bg-warm-ivory)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-primary-navy)]">
                Sample Demo Figures (Pre-Loaded in Template)
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                Editable in your own copy
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {tpl.sampleHighlights.map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-[8px] border border-[var(--border-subtle)] bg-white p-3"
                >
                  <p className="text-[11px] font-medium text-slate-500">{kpi.label}</p>
                  <p
                    className={`mt-1 font-mono text-base font-extrabold ${
                      kpi.tone === 'emerald'
                        ? 'text-[var(--color-savings)]'
                        : kpi.tone === 'red'
                          ? 'text-[var(--color-bloat)]'
                          : 'text-[var(--color-primary-navy)]'
                    }`}
                  >
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 16:9 Spreadsheet Preview */}
          <div className="mt-5 overflow-hidden rounded-[10px] border border-[var(--border-subtle)] bg-[#F8FAFC] p-3">
            <Image
              src={tpl.previewImage}
              alt={tpl.previewAlt}
              width={640}
              height={360}
              className="mx-auto h-auto w-full max-w-3xl rounded-[6px] border border-slate-200/80"
            />
          </div>

          {/* Tab Pills */}
          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Workbook Tabs
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {tpl.tabs.map((tab) => (
                <span
                  key={tab}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary-navy)]"
                >
                  {tab}
                </span>
              ))}
            </div>
          </div>

          {/* Detailed Tab Breakdown */}
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {tpl.tabDetails.map((tab, idx) => (
              <li
                key={tab.name}
                className="rounded-[8px] border border-[var(--border-subtle)] bg-[#FAFAFC] p-4"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--color-primary-navy)] font-mono text-[10px] font-bold text-[var(--color-accent-gold)]">
                    {idx + 1}
                  </span>
                  <h3 className="text-sm font-bold text-[var(--color-primary-navy)]">{tab.name}</h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{tab.description}</p>
              </li>
            ))}
          </ul>

          {/* IRS 2026 Tax Notes (only on tax templates with taxNotes) */}
          {tpl.taxNotes && tpl.taxNotes.length > 0 && (
            <div className="mt-6 rounded-[10px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary-navy)]">
                2026 IRS Benchmark Rules Pre-Built Into Formulas
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                {tpl.taxNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2">
                    <span className="font-bold text-[var(--color-savings)]" aria-hidden="true">
                      ✓
                    </span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* How to Use in 3 Steps */}
        <section
          id="how-to"
          aria-labelledby="how-to-heading"
          className="rounded-[12px] border border-[var(--border-subtle)] bg-white p-6 shadow-xs sm:p-8"
        >
          <h2
            id="how-to-heading"
            className="text-xl font-extrabold text-[var(--color-primary-navy)]"
          >
            How to Use in 3 Steps
          </h2>
          <ol className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {tpl.howToSteps.map((step, index) => (
              <li
                key={step.name}
                className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] p-5"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-primary-navy)] font-mono text-xs font-bold text-[var(--color-accent-gold)]">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-sm font-bold text-[var(--color-primary-navy)]">
                  {step.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[10px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-bold text-[var(--color-primary-navy)]">
                Ready to customize {tpl.shortTitle}?
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                Instant View-only Google Drive <code className="font-mono">/copy</code> link—free
                forever, zero login required.
              </p>
            </div>
            <TemplateDetailCta template={tpl} variant="footer" />
          </div>
        </section>

        {/* Related Calculators & Stacks */}
        <section aria-labelledby="related-tools-heading">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2
                id="related-tools-heading"
                className="text-xl font-extrabold text-[var(--color-primary-navy)]"
              >
                Related Free Calculators &amp; Stacks
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Pair this spreadsheet with our interactive client-side tools on SoloStackLM.
              </p>
            </div>
            <Link
              href="/templates/"
              className="text-xs font-bold text-[var(--color-primary-navy)] underline decoration-[var(--color-accent-gold)] underline-offset-2 hover:text-[var(--color-savings)]"
            >
              ← Browse All 6 Free Templates
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {tpl.relatedTools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group flex flex-col justify-between rounded-[12px] border border-[var(--border-subtle)] bg-white p-5 shadow-xs transition-colors hover:border-[var(--color-accent-gold-hover)]"
              >
                <div>
                  <h3 className="text-sm font-bold text-[var(--color-primary-navy)] group-hover:text-[var(--color-savings)]">
                    {tool.label}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {tool.description}
                  </p>
                </div>
                <span className="mt-3 text-xs font-bold text-[var(--color-primary-navy)]">
                  Open Resource →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section
          aria-labelledby="faq-heading"
          className="rounded-[12px] border border-[var(--border-subtle)] bg-white p-6 shadow-xs sm:p-8"
        >
          <h2 id="faq-heading" className="text-xl font-extrabold text-[var(--color-primary-navy)]">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 space-y-4">
            {tpl.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-[10px] border border-[var(--border-subtle)] bg-[#FAFAFC] p-4"
              >
                <h3 className="text-sm font-bold text-[var(--color-primary-navy)]">
                  {faq.question}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Compliance Footer Box */}
        <section
          aria-label="Disclosure and compliance notice"
          className="space-y-3 rounded-[10px] border border-[var(--color-accent-gold)]/70 bg-[var(--bg-warm-ivory)] p-5 text-xs leading-relaxed text-slate-700"
        >
          <p>
            <strong className="text-[var(--color-primary-navy)]">FTC Affiliate Disclosure:</strong>{' '}
            Some outbound links in our tools and templates are affiliate links, meaning SoloStackLM
            may earn a commission at no extra cost to you if you subscribe to a recommended
            platform.{' '}
            <Link
              href="/terms/"
              className="font-semibold text-[var(--color-primary-navy)] underline decoration-[var(--color-accent-gold)] underline-offset-2 hover:text-[var(--color-savings)]"
            >
              Read our Terms &amp; FTC Disclosure.
            </Link>
          </p>

          {tpl.isTaxTemplate && (
            <p className="border-t border-[var(--color-accent-gold)]/40 pt-3">
              <strong className="text-[var(--color-primary-navy)]">Tax Disclaimer:</strong>{' '}
              Estimates only — not tax, legal, accounting, or financial advice. Always verify your
              IRS filings with a qualified CPA.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
