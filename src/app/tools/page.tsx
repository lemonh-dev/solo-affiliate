import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { FREE_TOOLS_CATALOG, ToolCategory } from '@/lib/tools/tool-catalog';

export const metadata: Metadata = {
  title: 'Free 2026 Solopreneur Financial & Tax Calculators (8 Tools) | SoloStack.io',
  description:
    'Free instant calculators for US freelancers, consultants, and creators: hourly rate ROI, email list cost break-even, 2026 quarterly taxes, mileage, and S-Corp savings.',
};

const CATEGORIES: ToolCategory[] = [
  'Freelance Pricing & Operations',
  'Creator Growth & Margins',
  '2026 US Tax & Schedule C',
];

export default function ToolsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Free 2026 Solopreneur Financial & Tax Calculators',
    url: 'https://solostack.io/tools/',
    description:
      'Suite of 8 free client-side calculators for US solopreneurs, freelancers, and digital creators.',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: FREE_TOOLS_CATALOG.map((tool, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: tool.title,
        url: `https://solostack.io${tool.href}/`,
      })),
    },
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader active="tools" />

      <header className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <span className="inline-block rounded-full border border-emerald-200 bg-[#ECFDF5] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#047857]">
            100% Free • No Signup Required • 2026 IRS &amp; SaaS Benchmarks
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl">
            Free Solopreneur Calculators &amp; Tax Tools
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
            Price your freelance services, audit email &amp; platform fee drag, and estimate 2026 US
            Schedule C &amp; S-Corp taxes in seconds.
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-6xl space-y-10 px-4 py-12">
        {CATEGORIES.map((category) => (
          <div key={category}>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {category}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
              {FREE_TOOLS_CATALOG.filter((t) => t.category === category).map((tool) => (
                <Link
                  key={tool.slug}
                  href={tool.href}
                  className="group flex flex-col justify-between rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-[#1D4ED8]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-[#0F172A] group-hover:text-[#1D4ED8]">
                        {tool.title}
                      </h3>
                      <span className="shrink-0 rounded bg-[#ECFDF5] px-2 py-0.5 font-mono text-[11px] font-bold text-[#047857]">
                        {tool.badge}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{tool.description}</p>
                  </div>
                  <p className="mt-4 text-xs font-bold text-[#1D4ED8]">Open Calculator →</p>
                </Link>
              ))}
            </div>
          </div>
        ))}

        <div className="flex flex-col items-center justify-between gap-4 rounded-[12px] border border-emerald-200 bg-[#ECFDF5] p-6 sm:flex-row">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Want to audit all your recurring SaaS subscriptions at once?
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Use our flagship Subscription Bloat &amp; Lean Stack Calculator to spot overlapping
              tools across 40 solo business models.
            </p>
          </div>
          <Link
            href="/"
            className="shrink-0 rounded-[8px] bg-[#047857] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            Open Stack Calculator →
          </Link>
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
