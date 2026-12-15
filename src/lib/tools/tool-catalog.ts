export type ToolCategory =
  | 'Freelance Pricing & Operations'
  | 'Creator Growth & Margins'
  | '2026 US Tax & Schedule C';

export interface ToolCatalogItem {
  slug: string;
  href: string;
  title: string;
  shortTitle: string;
  category: ToolCategory;
  badge: string;
  description: string;
}

export const FREE_TOOLS_CATALOG: ToolCatalogItem[] = [
  {
    slug: 'hourly-rate-roi-calculator',
    href: '/tools/hourly-rate-roi-calculator',
    title: 'Minimum Hourly Rate & Time ROI Calculator',
    shortTitle: 'Hourly Rate & Time ROI',
    category: 'Freelance Pricing & Operations',
    badge: 'Rate & ROI',
    description:
      'Factor in vacation weeks and non-billable admin hours to set your minimum hourly rate and quantify automation ROI.',
  },
  {
    slug: 'salary-to-freelance-rate',
    href: '/tools/salary-to-freelance-rate',
    title: 'Full-Time Salary to Freelance Rate Converter',
    shortTitle: 'W-2 to 1099 Rate Converter',
    category: 'Freelance Pricing & Operations',
    badge: 'W-2 → 1099',
    description:
      'Convert a W-2 salary into 1099 hourly and day rates after 15.3% SE tax, health insurance, PTO, and software.',
  },
  {
    slug: 'email-list-cost-calculator',
    href: '/tools/email-list-cost-calculator',
    title: 'Email List Cost & Tier Break-Even Calculator',
    shortTitle: 'Email List Cost Break-Even',
    category: 'Creator Growth & Margins',
    badge: '1K–25K+ Subs',
    description:
      'Compare 2026 pricing across Kit, Beehiiv, MailerLite, and Mailchimp as your subscriber list scales.',
  },
  {
    slug: 'creator-net-margin-calculator',
    href: '/tools/creator-net-margin-calculator',
    title: 'Creator Net Margin & Platform Fee Calculator',
    shortTitle: 'Creator Net Margin',
    category: 'Creator Growth & Margins',
    badge: 'Line 10 vs 27b',
    description:
      'Separate payment processing fees (Schedule C Line 10) from SaaS overhead (Line 27b) to audit true profit margin.',
  },
  {
    slug: 'mileage-home-office-calculator',
    href: '/tools/mileage-home-office-calculator',
    title: '2026 Mileage & Home Office Write-Off Estimator',
    shortTitle: '2026 Mileage & Home Office',
    category: '2026 US Tax & Schedule C',
    badge: 'Line 9 & 30',
    description:
      'Calculate 2026 IRS split mileage ($0.725 H1 / $0.76 H2) and simplified home office ($5/sq ft up to 300 sq ft).',
  },
  {
    slug: 'quarterly-tax-calculator-2026',
    href: '/tools/quarterly-tax-calculator-2026',
    title: '2026 Quarterly Estimated Tax & SE Tax Calculator',
    shortTitle: '2026 Quarterly Tax & SE Tax',
    category: '2026 US Tax & Schedule C',
    badge: 'Form 1040-ES',
    description:
      'Estimate Apr 15, Jun 15, Sep 15, and Jan 15 IRS payments with the 2026 $184,500 Social Security cap.',
  },
  {
    slug: 'schedule-c-deduction-checklist',
    href: '/tools/schedule-c-deduction-checklist',
    title: 'Profession-Specific Schedule C Deduction Checklist',
    shortTitle: 'Schedule C Checklist',
    category: '2026 US Tax & Schedule C',
    badge: '40 Niches + PDF',
    description:
      'Pre-checked IRS Schedule C deduction lines (Line 8–30, 50% meals) tailored to your profession with PDF export.',
  },
  {
    slug: 'scorp-tax-savings-estimator',
    href: '/tools/scorp-tax-savings-estimator',
    title: 'S-Corp vs. Sole Proprietor Tax Savings Estimator',
    shortTitle: 'S-Corp vs. Sole Prop',
    category: '2026 US Tax & Schedule C',
    badge: '$100K–$300K+',
    description:
      'Compare Sole Proprietor 15.3% SE tax against S-Corp Reasonable Salary FICA tax and annual payroll overhead.',
  },
];

const TOOL_BY_SLUG = new Map(FREE_TOOLS_CATALOG.map((t) => [t.slug, t]));

export function getContextualToolsForNiche(group: string, slug: string): ToolCatalogItem[] {
  let targetSlugs: string[];

  if (group === 'Content & Media Creators') {
    targetSlugs = [
      'email-list-cost-calculator',
      'creator-net-margin-calculator',
      'schedule-c-deduction-checklist',
    ];
  } else if (group === 'Consulting, Coaching & Tech') {
    if (slug === 'business-coach' || slug === 'life-coach') {
      targetSlugs = [
        'hourly-rate-roi-calculator',
        'creator-net-margin-calculator',
        'scorp-tax-savings-estimator',
      ];
    } else {
      targetSlugs = [
        'hourly-rate-roi-calculator',
        'scorp-tax-savings-estimator',
        'quarterly-tax-calculator-2026',
      ];
    }
  } else if (group === 'Creative & Writing Services') {
    targetSlugs = [
      'salary-to-freelance-rate',
      'hourly-rate-roi-calculator',
      'schedule-c-deduction-checklist',
    ];
  } else {
    // Commerce, Real Estate & Specialized
    if (slug === 'ecommerce-seller' || slug === 'etsy-seller') {
      targetSlugs = [
        'creator-net-margin-calculator',
        'email-list-cost-calculator',
        'schedule-c-deduction-checklist',
      ];
    } else {
      targetSlugs = [
        'mileage-home-office-calculator',
        'schedule-c-deduction-checklist',
        'quarterly-tax-calculator-2026',
      ];
    }
  }

  return targetSlugs
    .map((s) => TOOL_BY_SLUG.get(s))
    .filter((item): item is ToolCatalogItem => Boolean(item));
}
