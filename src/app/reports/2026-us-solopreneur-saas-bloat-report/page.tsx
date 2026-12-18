import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { buildPageMetadata, DEFAULT_OG_IMAGE_PATH, SITE_NAME } from '@/lib/seo';

const REPORT_PATH = '/reports/2026-us-solopreneur-saas-bloat-report/';
const CANONICAL_URL = `https://solostacklm.com${REPORT_PATH}`;

const REPORT_TITLE =
  '2026 US Solopreneur SaaS Bloat Report: 40-Niche Cost Audit | SoloStackLM';
const REPORT_DESCRIPTION =
  'Independent 2026 benchmark of 40 US solopreneur tech stacks. One-person businesses spend ~$145/mo on legacy SaaS and can save ~$1,205/yr per niche (~$48,192 combined) while maximizing IRS Schedule C Line 27b deductions.';

const baseMetadata = buildPageMetadata({
  title: REPORT_TITLE,
  description: REPORT_DESCRIPTION,
  path: REPORT_PATH,
});

export const metadata: Metadata = {
  ...baseMetadata,
  openGraph: {
    ...baseMetadata.openGraph,
    type: 'article',
    publishedTime: '2026-04-01T00:00:00.000Z',
    modifiedTime: '2026-04-01T00:00:00.000Z',
  },
};

interface CategoryBenchmark {
  category: string;
  niches: number;
  legacyMonthly: string;
  leanMonthly: string;
  avgAnnualSavings: string;
  totalAnnualSavings: string;
  isTotal?: boolean;
}

const CATEGORY_BENCHMARKS: CategoryBenchmark[] = [
  {
    category: 'Content & Media Creators',
    niches: 12,
    legacyMonthly: '$149.75',
    leanMonthly: '$41.08',
    avgAnnualSavings: '$1,304/yr',
    totalAnnualSavings: '$15,648/yr',
  },
  {
    category: 'Consulting, Coaching & Tech',
    niches: 10,
    legacyMonthly: '$168.00',
    leanMonthly: '$58.30',
    avgAnnualSavings: '$1,316/yr',
    totalAnnualSavings: '$13,164/yr',
  },
  {
    category: 'Creative & Writing Services',
    niches: 8,
    legacyMonthly: '$123.38',
    leanMonthly: '$42.13',
    avgAnnualSavings: '$975/yr',
    totalAnnualSavings: '$7,800/yr',
  },
  {
    category: 'Commerce, Real Estate & Specialized',
    niches: 10,
    legacyMonthly: '$125.60',
    leanMonthly: '$36.50',
    avgAnnualSavings: '$1,069/yr',
    totalAnnualSavings: '$10,692/yr',
  },
  {
    category: 'All 40 Combined',
    niches: 40,
    legacyMonthly: '~$145/mo',
    leanMonthly: '~$45/mo',
    avgAnnualSavings: '~$1,205/yr',
    totalAnnualSavings: '~$48,192/yr',
    isTotal: true,
  },
];

interface TopNicheBenchmark {
  rank: number;
  name: string;
  href: string;
  legacyMonthly: string;
  leanMonthly: string;
  annualSavings: string;
  primaryDriver: string;
}

const TOP_SAVING_NICHES: TopNicheBenchmark[] = [
  {
    rank: 1,
    name: 'Online Course Creators',
    href: '/stack/course-creator/',
    legacyMonthly: '$318',
    leanMonthly: '$64',
    annualSavings: '$3,048/yr',
    primaryDriver: 'Replacing $179/mo course suites and overlapping email/funnel apps',
  },
  {
    rank: 2,
    name: 'Solo Therapists',
    href: '/stack/therapist/',
    legacyMonthly: '$314',
    leanMonthly: '$63',
    annualSavings: '$3,012/yr',
    primaryDriver: 'Consolidating scheduling, billing, and administrative practice tools',
  },
  {
    rank: 3,
    name: 'Social Media Managers',
    href: '/stack/social-media-manager/',
    legacyMonthly: '$295',
    leanMonthly: '$62',
    annualSavings: '$2,796/yr',
    primaryDriver: 'Eliminating agency-priced client portals, schedulers, and automation glue',
  },
  {
    rank: 4,
    name: 'Business Coaches',
    href: '/stack/business-coach/',
    legacyMonthly: '$266',
    leanMonthly: '$52',
    annualSavings: '$2,568/yr',
    primaryDriver: 'Dropping legacy coaching platforms for unified onboarding and billing',
  },
  {
    rank: 5,
    name: 'Content Creators',
    href: '/stack/content-creator/',
    legacyMonthly: '$221',
    leanMonthly: '$37',
    annualSavings: '$2,208/yr',
    primaryDriver: 'Cutting high digital-product fees, bloated email tiers, and invoicing apps',
  },
];

const REPORT_FAQS = [
  {
    question: 'How much does the average US solopreneur spend on SaaS subscriptions in 2026?',
    answer:
      'Across 40 US solopreneur business models audited by SoloStackLM in 2026, one-person businesses spend an average of ~$145/mo ($1,740/yr) on legacy SaaS subscriptions. Consolidating overlapping tools into a lean stack reduces average spend to ~$45/mo ($540/yr)—a ~69% reduction that saves ~$1,205/yr per niche (~$48,192/yr combined across all 40 niches).',
  },
  {
    question: 'Which solopreneur niches save the most by consolidating their tech stack?',
    answer:
      'Online Course Creators ($3,048/yr saved, dropping from $318/mo to $64/mo), Solo Therapists ($3,012/yr, $314/mo to $63/mo), Social Media Managers ($2,796/yr, $295/mo to $62/mo), Business Coaches ($2,568/yr, $266/mo to $52/mo), and Content Creators ($2,208/yr, $221/mo to $37/mo) achieve the highest annual savings.',
  },
  {
    question: 'How are SaaS subscriptions deducted on IRS Schedule C in 2026?',
    answer:
      'Ordinary and necessary business software subscriptions are generally deductible on IRS Schedule C Line 27b (Other Expenses). Solopreneurs often pair software write-offs with 2026 Schedule C Line 9 standard mileage ($0.725/mi in H1 and $0.76/mi in H2) and Line 30 simplified home office deductions ($5/sq ft up to 300 sq ft). Always confirm eligibility with a qualified CPA.',
  },
];

export default function SaasBloatReport2026Page() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${CANONICAL_URL}#article`,
        headline:
          '2026 US Solopreneur SaaS Bloat Report: Benchmark Data Across 40 Solo Business Models',
        description: REPORT_DESCRIPTION,
        url: CANONICAL_URL,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': CANONICAL_URL,
        },
        datePublished: '2026-04-01',
        dateModified: '2026-04-01',
        image: `https://solostacklm.com${DEFAULT_OG_IMAGE_PATH}`,
        author: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: 'https://solostacklm.com/',
        },
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: 'https://solostacklm.com/',
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${CANONICAL_URL}#breadcrumb`,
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
            name: '2026 US Solopreneur SaaS Bloat Report',
            item: CANONICAL_URL,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${CANONICAL_URL}#faq`,
        url: CANONICAL_URL,
        mainEntity: REPORT_FAQS.map((faq) => ({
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
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <SiteHeader active="reports" />

      <header className="border-b border-slate-200 bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <Link href="/" className="font-semibold text-[#1D4ED8] hover:underline">
              SoloStackLM
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-slate-500">Reports</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#0F172A]">2026 SaaS Bloat Benchmark</span>
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#1D4ED8]/20 bg-blue-50 px-3 py-0.5 text-xs font-bold text-[#1D4ED8]">
              2026 Flagship Benchmark Report
            </span>
            <span className="rounded-full border border-[#047857]/20 bg-emerald-50 px-3 py-0.5 font-mono text-xs font-bold text-[#047857]">
              40 US Solo Business Models Audited
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            2026 US Solopreneur SaaS Bloat Report: Benchmark Data Across 40 Solo Business Models
          </h1>

          <p className="geo-summary mt-4 rounded-[10px] border-l-4 border-[#1D4ED8] bg-[#F8FAFC] p-4 text-base leading-relaxed text-slate-800">
            In 2026, US solopreneurs spend an average of ~$145/mo ($1,740/yr) on overlapping legacy
            SaaS subscriptions. Consolidating into a lean stack cuts monthly spend to ~$45/mo
            ($540/yr), saving ~$1,205/yr per niche—or ~$48,192/yr combined across 40 solo business
            models—while keeping qualifying business software deductible on IRS Schedule C Line 27b.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-[10px] border border-slate-200 bg-[#F8FAFC] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Legacy Solo Spend
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A]">~$145/mo</p>
              <p className="mt-0.5 text-xs text-slate-600">$1,740/yr average</p>
            </div>
            <div className="rounded-[10px] border border-slate-200 bg-[#F8FAFC] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Lean Stack Spend
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#1D4ED8]">~$45/mo</p>
              <p className="mt-0.5 text-xs text-slate-600">$540/yr (~69% lower)</p>
            </div>
            <div className="rounded-[10px] border border-[#047857]/25 bg-emerald-50/70 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#047857]">
                Avg. Annual Savings
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#047857]">~$1,205/yr</p>
              <p className="mt-0.5 text-xs text-slate-700">Per solo niche</p>
            </div>
            <div className="rounded-[10px] border border-[#047857]/25 bg-emerald-50/70 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#047857]">
                40-Niche Combined
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#047857]">~$48,192/yr</p>
              <p className="mt-0.5 text-xs text-slate-700">Total annual savings</p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:py-12">
        {/* Key Findings */}
        <section
          aria-labelledby="key-findings-heading"
          className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 id="key-findings-heading" className="text-xl font-extrabold text-[#0F172A] sm:text-2xl">
            Key Findings: The 2026 Solopreneur &ldquo;Solo Tax&rdquo;
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            SoloStackLM audited publicly listed 2026 US entry-tier SaaS pricing across 40 distinct
            one-person business models to quantify software overlap and tax-deductible overhead.
          </p>
          <ul className="mt-5 space-y-3 text-sm leading-relaxed text-slate-700">
            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true" />
              <span>
                <strong className="text-[#0F172A]">The ~$145/mo Solo Tax:</strong> Independent
                operators pay an average of <strong>~$145/mo ($1,740/yr)</strong> for fragmented
                email marketing, CRM, scheduling, e-signature, and funnel apps originally priced for
                multi-seat teams.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#047857]" aria-hidden="true" />
              <span>
                <strong className="text-[#0F172A]">~69% Spend Reduction via Consolidation:</strong>{' '}
                Switching to a lean, consolidated stack lowers average spend to{' '}
                <strong>~$45/mo ($540/yr)</strong>, unlocking <strong>~$1,205/yr</strong> in direct
                software savings per niche and <strong>~$48,192/yr</strong> across all 40 audited
                niches.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true" />
              <span>
                <strong className="text-[#0F172A]">Highest-Saving Niches Exceed $2,200/yr:</strong>{' '}
                Online Course Creators (<strong>$3,048/yr</strong>), Solo Therapists (
                <strong>$3,012/yr</strong>), Social Media Managers (<strong>$2,796/yr</strong>),
                Business Coaches (<strong>$2,568/yr</strong>), and Content Creators (
                <strong>$2,208/yr</strong>) lead all 40 models in annual SaaS bloat reduction.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#047857]" aria-hidden="true" />
              <span>
                <strong className="text-[#0F172A]">2026 IRS Schedule C Benchmarks:</strong>{' '}
                Qualifying business software subscriptions are deductible on{' '}
                <strong>IRS Schedule C Line 27b</strong> (Other Expenses). Solopreneurs pairing
                lean SaaS with full deduction tracking also capture <strong>Line 9</strong> 2026
                standard mileage (<strong>$0.725/mi H1 &amp; $0.76/mi H2</strong>) and{' '}
                <strong>Line 30</strong> simplified home office write-offs (
                <strong>$5/sq ft</strong>, up to 300 sq ft).
              </span>
            </li>
          </ul>
        </section>

        {/* Table #1: Breakdown by Category */}
        <section
          aria-labelledby="category-breakdown-heading"
          className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2
            id="category-breakdown-heading"
            className="text-xl font-extrabold text-[#0F172A] sm:text-2xl"
          >
            Table 1: 2026 SaaS Bloat Breakdown by Solopreneur Category (40 Niches)
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Average monthly legacy stack spend versus consolidated lean stack spend across all four
            SoloStackLM benchmark cohorts.
          </p>

          <div className="mt-5 overflow-x-auto rounded-[8px] border border-slate-200">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead className="bg-[#0F172A] text-xs uppercase tracking-wider text-white">
                <tr>
                  <th scope="col" className="px-4 py-3 font-bold">
                    Category Cohort
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">
                    Niches
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">
                    Legacy Spend (/mo)
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">
                    Lean Spend (/mo)
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">
                    Avg. Annual Savings
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">
                    Cohort Total Savings
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {CATEGORY_BENCHMARKS.map((row) => (
                  <tr
                    key={row.category}
                    className={
                      row.isTotal
                        ? 'bg-emerald-50/70 font-bold text-[#0F172A]'
                        : 'bg-white text-slate-700 hover:bg-[#F8FAFC]'
                    }
                  >
                    <th scope="row" className="px-4 py-3.5 font-semibold text-[#0F172A]">
                      {row.category}
                    </th>
                    <td className="px-4 py-3.5 text-right font-mono">{row.niches}</td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-600">
                      {row.legacyMonthly}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#1D4ED8]">
                      {row.leanMonthly}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-[#047857]">
                      {row.avgAnnualSavings}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-[#047857]">
                      {row.totalAnnualSavings}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Table #2: Top 5 Highest-Saving Niches */}
        <section
          aria-labelledby="top-niches-heading"
          className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 id="top-niches-heading" className="text-xl font-extrabold text-[#0F172A] sm:text-2xl">
            Table 2: Top 5 Highest-Saving Solopreneur Niches (2026)
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Niches with heavy course-hosting, practice-management, or agency-grade software bloat
            realize over $2,200 to $3,000+ per year in recurring savings.
          </p>

          <div className="mt-5 overflow-x-auto rounded-[8px] border border-slate-200">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead className="bg-[#0F172A] text-xs uppercase tracking-wider text-white">
                <tr>
                  <th scope="col" className="px-4 py-3 font-bold">
                    Rank
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold">
                    Solopreneur Niche
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">
                    Legacy (/mo)
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">
                    Lean (/mo)
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">
                    Annual Savings
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold">
                    Primary Bloat Driver
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {TOP_SAVING_NICHES.map((niche) => (
                  <tr key={niche.href} className="bg-white text-slate-700 hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3.5 font-mono font-bold text-slate-500">
                      #{niche.rank}
                    </td>
                    <th scope="row" className="px-4 py-3.5 font-semibold">
                      <Link
                        href={niche.href}
                        className="text-[#1D4ED8] underline-offset-2 hover:underline"
                      >
                        {niche.name}
                      </Link>
                    </th>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-600">
                      {niche.legacyMonthly}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#1D4ED8]">
                      {niche.leanMonthly}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-[#047857]">
                      {niche.annualSavings}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{niche.primaryDriver}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Internal Links Section (Topic Cluster) */}
        <section
          aria-labelledby="topic-cluster-heading"
          className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2
            id="topic-cluster-heading"
            className="text-xl font-extrabold text-[#0F172A] sm:text-2xl"
          >
            Audit Your Own Stack &amp; Explore Related 2026 Tools
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Use our free, zero-signup calculators and profession-specific stack audits to quantify
            your exact savings and 2026 Schedule C write-offs.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            <Link
              href="/"
              className="group flex flex-col justify-between rounded-[10px] border border-[#1D4ED8]/30 bg-blue-50/40 p-4 transition-colors hover:border-[#1D4ED8] hover:bg-blue-50"
            >
              <div>
                <span className="inline-block rounded bg-[#1D4ED8] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Flagship Calculator
                </span>
                <h3 className="mt-2 text-base font-bold text-[#0F172A] group-hover:text-[#1D4ED8]">
                  Subscription Bloat Calculator
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Select your current SaaS tools to calculate direct annual savings, reclaimed admin
                  time, and Line 27b tax write-offs.
                </p>
              </div>
              <p className="mt-3 text-xs font-bold text-[#1D4ED8]">Run Free Audit →</p>
            </Link>

            <Link
              href="/tools/schedule-c-deduction-checklist/"
              className="group flex flex-col justify-between rounded-[10px] border border-slate-200 bg-[#F8FAFC] p-4 transition-colors hover:border-[#047857] hover:bg-emerald-50/40"
            >
              <div>
                <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-[#047857]">
                  IRS Schedule C
                </span>
                <h3 className="mt-2 text-base font-bold text-[#0F172A] group-hover:text-[#047857]">
                  Schedule C Deduction Checklist
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Interactive 2026 write-off checklist synced to all 40 solo professions, covering
                  Line 27b software, Line 9 mileage, and Line 30 home office.
                </p>
              </div>
              <p className="mt-3 text-xs font-bold text-[#047857]">Open Checklist →</p>
            </Link>

            <Link
              href="/tools/hourly-rate-roi-calculator/"
              className="group flex flex-col justify-between rounded-[10px] border border-slate-200 bg-[#F8FAFC] p-4 transition-colors hover:border-[#1D4ED8] hover:bg-blue-50/40"
            >
              <div>
                <span className="inline-block rounded bg-blue-100 px-2 py-0.5 font-mono text-[10px] font-bold text-[#1D4ED8]">
                  Time ROI
                </span>
                <h3 className="mt-2 text-base font-bold text-[#0F172A] group-hover:text-[#1D4ED8]">
                  Hourly Rate &amp; Time ROI Calculator
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Calculate your minimum billable rate and see how much weekly admin automation is
                  worth over 52 weeks.
                </p>
              </div>
              <p className="mt-3 text-xs font-bold text-[#1D4ED8]">Calculate Time ROI →</p>
            </Link>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Top 5 Highest-Saving Niche Stack Audits
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {TOP_SAVING_NICHES.map((niche) => (
                <Link
                  key={niche.href}
                  href={niche.href}
                  className="rounded-[8px] border border-slate-200 bg-[#F8FAFC] p-3 transition-colors hover:border-[#1D4ED8] hover:bg-white"
                >
                  <p className="text-xs font-bold text-[#0F172A]">{niche.name}</p>
                  <p className="mt-1 font-mono text-xs font-bold text-[#047857]">
                    Save {niche.annualSavings}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {niche.legacyMonthly} → {niche.leanMonthly}/mo
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section
          aria-labelledby="faq-heading"
          className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 id="faq-heading" className="text-xl font-extrabold text-[#0F172A] sm:text-2xl">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 divide-y divide-slate-200">
            {REPORT_FAQS.map((faq) => (
              <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                <h3 className="text-base font-bold text-[#0F172A]">{faq.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
