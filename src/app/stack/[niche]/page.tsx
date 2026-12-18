import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CalculatorClientShell from '@/components/CalculatorClientShell';
import SiteHeader from '@/components/SiteHeader';
import { getNicheBySlug, SOLOPRENEUR_NICHES } from '@/data/niches';
import { buildPageMetadata } from '@/lib/seo';
import { getContextualToolsForNiche } from '@/lib/tools/tool-catalog';

interface PageProps {
  params: Promise<{ niche: string }>;
}

export async function generateStaticParams() {
  return SOLOPRENEUR_NICHES.map((niche) => ({
    niche: niche.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { niche: slug } = await params;
  const niche = getNicheBySlug(slug);
  if (!niche) return {};

  return buildPageMetadata({
    title: `Best Lean Tech Stack for ${niche.roleLabel} (2026 Cost Audit) | SoloStackLM`,
    description: `${niche.summary} Compare real monthly SaaS pricing and calculate your annual savings.`,
    path: `/stack/${niche.slug}/`,
  });
}

export default async function NicheStackPage({ params }: PageProps) {
  const { niche: slug } = await params;
  const niche = getNicheBySlug(slug);
  if (!niche) notFound();

  const relatedNiches = SOLOPRENEUR_NICHES.filter(
    (item) => item.group === niche.group && item.slug !== niche.slug
  ).slice(0, 4);

  const contextualTools = getContextualToolsForNiche(niche.group, niche.slug);

  const canonicalUrl = `https://solostacklm.com/stack/${niche.slug}/`;

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Solopreneur Stack Calculator for ${niche.roleLabel}`,
        url: canonicalUrl,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        description: niche.summary,
      },
      {
        '@type': 'FAQPage',
        url: canonicalUrl,
        mainEntity: [
          {
            '@type': 'Question',
            name: niche.faqQuestion,
            acceptedAnswer: {
              '@type': 'Answer',
              text: niche.faqAnswer,
            },
          },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] text-[var(--color-primary-navy)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <SiteHeader active="niche" />

      <header className="border-b border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/" className="text-xs font-semibold text-[var(--color-primary-navy)] hover:underline">
              ← Back to Full Calculator
            </Link>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {niche.group}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--color-primary-navy)] sm:text-4xl">
            Best Lean Tech Stack for {niche.title} (2026)
          </h1>
          <p className="mt-3 max-w-3xl text-base text-slate-600">{niche.summary}</p>
        </div>
      </header>

      <CalculatorClientShell
        initialToolIds={niche.defaultToolIds}
        initialHourlyRate={niche.defaultHourlyRate}
        initialTaxBracketPercent={niche.defaultTaxBracketPercent}
        placementSubId={`seo_${niche.slug}`}
      />

      <section className="mx-auto max-w-6xl space-y-6 px-4 pb-16">
        <div className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">{niche.faqQuestion}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{niche.faqAnswer}</p>
        </div>

        <div className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Recommended Free Calculators for {niche.roleLabel}
            </h2>
            <Link href="/tools" className="text-xs font-semibold text-[var(--color-primary-navy)] hover:underline">
              View All 8 Free Tools →
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {contextualTools.map((tool) => (
              <Link
                key={tool.slug}
                href={tool.href}
                className="group flex flex-col justify-between rounded-[8px] border border-slate-200 p-4 transition-colors hover:border-[var(--color-accent-gold-hover)] hover:bg-[var(--bg-canvas)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[var(--color-primary-navy)] group-hover:text-[var(--color-primary-navy-hover)]">
                      {tool.shortTitle}
                    </p>
                    <span className="shrink-0 rounded bg-[var(--bg-warm-ivory)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--color-savings)]">
                      {tool.badge}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{tool.description}</p>
                </div>
                <p className="mt-3 text-xs font-semibold text-[var(--color-primary-navy)]">Open Tool →</p>
              </Link>
            ))}
          </div>
        </div>

        {relatedNiches.length > 0 && (
          <div className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Related {niche.group} Stack Audits
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {relatedNiches.map((related) => (
                <Link
                  key={related.slug}
                  href={`/stack/${related.slug}`}
                  className="rounded-[8px] border border-slate-200 p-3 text-xs transition-colors hover:border-[var(--color-accent-gold-hover)] hover:bg-[var(--bg-canvas)]"
                >
                  <p className="font-bold text-[var(--color-primary-navy)]">{related.title} →</p>
                  <p className="mt-1 line-clamp-2 text-slate-600">{related.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
