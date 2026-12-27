import { z } from 'zod';

export const TemplateStatusSchema = z.enum(['live', 'coming_soon']);
export type TemplateStatus = z.infer<typeof TemplateStatusSchema>;

export const TemplateDisclosureSchema = z.enum(['ftc', 'ftc-tax']);
export type TemplateDisclosure = z.infer<typeof TemplateDisclosureSchema>;

export const TemplateTabDetailSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
});
export type TemplateTabDetail = z.infer<typeof TemplateTabDetailSchema>;

export const TemplateHighlightSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  tone: z.enum(['navy', 'emerald', 'red']).optional(),
});
export type TemplateHighlight = z.infer<typeof TemplateHighlightSchema>;

export const TemplateHowToStepSchema = z.object({
  name: z.string().min(1),
  text: z.string().min(1),
});
export type TemplateHowToStep = z.infer<typeof TemplateHowToStepSchema>;

export const TemplateFaqSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
});
export type TemplateFaq = z.infer<typeof TemplateFaqSchema>;

export const TemplateRelatedToolSchema = z.object({
  href: z.string().startsWith('/'),
  label: z.string().min(1),
  description: z.string().min(1),
});
export type TemplateRelatedTool = z.infer<typeof TemplateRelatedToolSchema>;

export const TemplateItemSchema = z
  .object({
    id: z.number().int().positive(),
    slug: z.string().min(1),
    title: z.string().min(1),
    shortTitle: z.string().min(1),
    yearLabel: z.string().min(1),
    seoTitle: z.string().min(1),
    seoDescription: z.string().min(1),
    geoSummary: z.string().min(1),
    targetAudience: z.string().min(1),
    status: TemplateStatusSchema,
    outcomeSummary: z.string().min(1),
    tabs: z.array(z.string().min(1)).min(1),
    tabDetails: z.array(TemplateTabDetailSchema).min(1),
    keyFormulas: z.array(z.string().min(1)).min(1),
    sampleHighlights: z.array(TemplateHighlightSchema).min(1),
    taxNotes: z.array(z.string().min(1)).optional(),
    howToSteps: z.array(TemplateHowToStepSchema).length(3),
    faqs: z.array(TemplateFaqSchema).length(3),
    relatedToolUrl: z.string().startsWith('/'),
    relatedToolLabel: z.string().min(1),
    relatedTools: z.array(TemplateRelatedToolSchema).min(1),
    isTaxTemplate: z.boolean(),
    kitTag: z.string().startsWith('tpl_'),
    copyUrl: z
      .string()
      .url()
      .refine((url) => url.startsWith('https://docs.google.com/spreadsheets/d/') && url.endsWith('/copy'), {
        message: 'Live template copyUrl must be a valid Google Sheets /copy URL',
      })
      .nullable(),
    previewUrl: z
      .string()
      .url()
      .refine((url) => url.startsWith('https://docs.google.com/spreadsheets/d/') && url.endsWith('/preview'), {
        message: 'Live template previewUrl must be a valid Google Sheets /preview URL',
      })
      .nullable(),
    disclosureType: TemplateDisclosureSchema,
    previewImage: z.string().startsWith('/images/templates/'),
    previewAlt: z.string().min(1),
  })
  .superRefine((item, ctx) => {
    if (item.status === 'live' && !item.copyUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Live template "${item.slug}" must have a valid copyUrl.`,
        path: ['copyUrl'],
      });
    }
    if (item.status === 'live' && !item.previewUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Live template "${item.slug}" must have a valid previewUrl.`,
        path: ['previewUrl'],
      });
    }
    if (item.status === 'coming_soon' && item.copyUrl !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Coming soon template "${item.slug}" must have copyUrl set to null.`,
        path: ['copyUrl'],
      });
    }
    if (item.status === 'coming_soon' && item.previewUrl !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Coming soon template "${item.slug}" must have previewUrl set to null.`,
        path: ['previewUrl'],
      });
    }
    if (item.tabs.length !== item.tabDetails.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Template "${item.slug}" must have matching tabs and tabDetails counts.`,
        path: ['tabDetails'],
      });
    }
  });

export type TemplateItem = z.infer<typeof TemplateItemSchema>;

const RAW_TEMPLATES: TemplateItem[] = [
  {
    id: 1,
    slug: '2027-solo-business-plan',
    title: '2027 Solo Business Plan & 90-Day Goal Tracker (Free Template — SoloStackLM)',
    shortTitle: '2027 Solo Business Plan & 90-Day Goal Tracker',
    yearLabel: '2027 Edition',
    seoTitle: '2027 Solo Business Plan & 90-Day Goal Tracker (Free Google Sheet) | SoloStackLM',
    seoDescription:
      'Free 2027 solo business plan Google Sheets template for US freelancers and one-person businesses. Plan offers, pricing, 90-day sprints, and monthly revenue goals.',
    geoSummary:
      'The 2027 Solo Business Plan & 90-Day Goal Tracker is a free Google Sheets workbook built for US solopreneurs, consultants, and freelancers. It automates annual offer-mix revenue math, monthly pacing variance, and 90-day sprint progress across five structured tabs—so you can execute your one-person business plan without bloated planning software.',
    targetAudience: 'US solopreneurs, independent consultants, and freelancers planning 2027 revenue',
    status: 'live',
    outcomeSummary:
      'Map your 2027 offer ladder, monthly revenue targets, and weekly 90-day execution sprints in one lightweight solo operating dashboard.',
    tabs: [
      'KPI Dashboard',
      'Offer & Pricing',
      '90-Day Execution Roadmap',
      'Monthly Revenue Goal',
      'About SoloStackLM',
    ],
    tabDetails: [
      {
        name: 'KPI Dashboard',
        description:
          'Executive rollup of your 2027 annual revenue target, active sprint completion rate, and monthly pacing status.',
      },
      {
        name: 'Offer & Pricing',
        description:
          'Model core retainers, strategy sprints, and digital offers against weekly delivery capacity to confirm your revenue math.',
      },
      {
        name: '90-Day Execution Roadmap',
        description:
          'Break quarterly priorities into weekly milestones with owner checkboxes and completion percentages.',
      },
      {
        name: 'Monthly Revenue Goal',
        description:
          'Track actual invoiced revenue against monthly targets with automated variance and year-to-date progress formulas.',
      },
      {
        name: 'About SoloStackLM',
        description:
          'Quick-start instructions, companion calculator links, and FTC disclosure reference.',
      },
    ],
    keyFormulas: [
      'Offer mix capacity vs. annual solo revenue target gap',
      '90-day sprint milestone completion rate & weekly velocity',
      'Monthly revenue goal pacing with variance alerts',
    ],
    sampleHighlights: [
      { label: '2027 Revenue Target', value: '$150,000', tone: 'navy' },
      { label: 'Monthly Target Pace', value: '$12,500 / mo', tone: 'navy' },
      { label: '90-Day Sprint Progress', value: '82% On Track', tone: 'emerald' },
      { label: 'Core Offers Modeled', value: '3 Tiers', tone: 'navy' },
    ],
    howToSteps: [
      {
        name: 'Make your private Google Sheets copy',
        text: 'Click Get Free Copy, enter your email to unlock the View-only /copy link, and save the workbook directly into your own Google Drive.',
      },
      {
        name: 'Set your 2027 offers & monthly targets',
        text: 'Replace the sample offers in the Offer & Pricing tab and set monthly revenue goals to match your solo billable capacity.',
      },
      {
        name: 'Run weekly 90-day sprint reviews',
        text: 'Update your 90-Day Execution Roadmap every Friday to watch KPI Dashboard completion percentages and revenue pacing update automatically.',
      },
    ],
    faqs: [
      {
        question: 'How do I copy this 2027 Solo Business Plan into my Google Drive?',
        answer:
          'Click Get Free Copy on this page, submit your email, and click the unlocked Google Drive /copy button. Google Sheets will prompt you to click Make a copy so you own a private, editable version.',
      },
      {
        question: 'Can I use this template in Microsoft Excel instead of Google Sheets?',
        answer:
          'Yes. After making your free Google Sheets copy, click File → Download → Microsoft Excel (.xlsx). All standard SUM, IF, and pacing formulas export cleanly to Excel.',
      },
      {
        question: 'Is this 2027 Solo Business Plan template really free forever?',
        answer:
          'Yes—100% free with zero recurring fees or paid upsells. SoloStackLM is reader-supported via clearly disclosed software affiliate links.',
      },
    ],
    relatedToolUrl: '/tools/hourly-rate-roi-calculator/',
    relatedToolLabel: 'Minimum Hourly Rate & Time ROI Calculator',
    relatedTools: [
      {
        href: '/tools/hourly-rate-roi-calculator/',
        label: 'Minimum Hourly Rate & Time ROI Calculator',
        description:
          'Verify your minimum billable hourly rate and quantify reclaimed admin hours before locking 2027 offer prices.',
      },
      {
        href: '/?t=calendly%2Cdocusign%2Cfreshbooks',
        label: 'SaaS Bloat Calculator (Preset: Calendly + DocuSign + FreshBooks)',
        description:
          'Audit common solo client-ops subscriptions and see how much overhead you can cut in 2027.',
      },
    ],
    isTaxTemplate: false,
    kitTag: 'tpl_biz_plan_2027',
    copyUrl:
      'https://docs.google.com/spreadsheets/d/1rzVL46bSBWGpGfoap_SAOR2FbtOOjB0XLLeTeq6ErUU/copy',
    previewUrl:
      'https://docs.google.com/spreadsheets/d/1rzVL46bSBWGpGfoap_SAOR2FbtOOjB0XLLeTeq6ErUU/preview',
    disclosureType: 'ftc',
    previewImage: '/images/templates/solo-business-plan-2027.svg',
    previewAlt:
      'Preview of the 2027 Solo Business Plan & 90-Day Goal Tracker Google Sheet showing KPI Dashboard, Offer & Pricing, 90-Day Execution Roadmap, and Monthly Revenue Goal tabs',
  },
  {
    id: 2,
    slug: 'saas-subscription-audit-tracker',
    title: 'SaaS Subscription Audit & Bloat Tracker (Free Template — SoloStackLM)',
    shortTitle: 'SaaS Subscription Audit & Bloat Tracker',
    yearLabel: '2026–2027 Edition',
    seoTitle: 'SaaS Subscription Audit & Bloat Tracker (Free Google Sheet) | SoloStackLM',
    seoDescription:
      'Free Google Sheets SaaS subscription audit template for US solopreneurs. Spot duplicate tools, quantify annual software savings, and track renewal cancellations.',
    geoSummary:
      'The SaaS Subscription Audit & Bloat Tracker is a free Google Sheets template built for US solopreneurs and freelancers paying for overlapping software. It inventories every recurring charge, flags duplicate categories, and automates monthly-to-annual cash savings math across five tabs so you cancel bloat before auto-renewals hit.',
    targetAudience: 'Solopreneurs, creators, and freelancers auditing recurring SaaS bills',
    status: 'live',
    outcomeSummary:
      'Inventory every recurring SaaS charge, flag overlapping features, and track renewal cancellation deadlines before auto-billing hits.',
    tabs: [
      'Audit Dashboard',
      'Subscription Inventory',
      'Consolidation Plan',
      'Renewal & Cancel Log',
      'About SoloStackLM',
    ],
    tabDetails: [
      {
        name: 'Audit Dashboard',
        description:
          'Live KPI summary comparing current monthly SaaS burn, potential monthly savings, annual cash reclaimed, and duplicate tool count.',
      },
      {
        name: 'Subscription Inventory',
        description:
          'Central ledger of every monthly and annual software tool categorized by function, billing cycle, and Keep/Cut/Consolidate status.',
      },
      {
        name: 'Consolidation Plan',
        description:
          'Side-by-side mapping of bloated single-purpose apps into lean all-in-one replacements with net monthly savings.',
      },
      {
        name: 'Renewal & Cancel Log',
        description:
          'Track renewal dates, cancellation confirmation IDs, and actual dollars saved year-to-date.',
      },
      {
        name: 'About SoloStackLM',
        description:
          'Audit instructions, links to the interactive SaaS Bloat Calculator, and FTC disclosure.',
      },
    ],
    keyFormulas: [
      'Annualized SaaS burn & monthly-to-annual savings delta',
      'Category overlap flags across CRM, email, funnel, and automation',
      'Renewal countdown & cancelled spend reclaimed YTD',
    ],
    sampleHighlights: [
      { label: 'Current Monthly Spend', value: '$251.98', tone: 'red' },
      { label: 'Potential Monthly Savings', value: '$186.40', tone: 'emerald' },
      { label: 'Annual Cash Savings', value: '$2,236.80', tone: 'emerald' },
      { label: 'Bloat & Duplicate Tools', value: '6 Tools', tone: 'navy' },
    ],
    howToSteps: [
      {
        name: 'Unlock & copy the Google Sheet',
        text: 'Click Get Free Copy, enter your email, and click Make a copy in Google Drive to save your private audit workbook.',
      },
      {
        name: 'Paste your recurring bank/card SaaS charges',
        text: 'Log every active subscription in Subscription Inventory and mark overlapping or unused tools for cancellation or consolidation.',
      },
      {
        name: 'Execute your Consolidation Plan & cancel log',
        text: 'Use the Consolidation Plan tab to replace redundant tools and record cancellation dates in Renewal & Cancel Log before renewal.',
      },
    ],
    faqs: [
      {
        question: 'How do I copy the SaaS Subscription Audit Tracker to Google Drive?',
        answer:
          'Click Get Free Copy, enter your email to reveal the /copy link, and select Make a copy in Google Drive. Your sheet stays 100% private in your own account.',
      },
      {
        question: 'Does this SaaS audit spreadsheet work in Microsoft Excel?',
        answer:
          'Yes. Open your Google Sheets copy and choose File → Download → Microsoft Excel (.xlsx) to keep all summary totals and category formulas offline.',
      },
      {
        question: 'Is this template free forever with no hidden paywall?',
        answer:
          'Yes—every SoloStackLM Google Sheet template is free forever with no account login or subscription required.',
      },
    ],
    relatedToolUrl: '/',
    relatedToolLabel: 'Main Subscription Bloat Calculator',
    relatedTools: [
      {
        href: '/',
        label: 'Main SaaS Subscription Bloat Calculator',
        description:
          'Instantly benchmark your current tools against lean solopreneur stacks with live savings and Schedule C tax math.',
      },
      {
        href: '/reports/2026-us-solopreneur-saas-bloat-report/',
        label: '2026 US Solopreneur SaaS Bloat Report',
        description:
          'Compare your software burn against our 40-niche benchmark study ($145/mo legacy avg vs. $45/mo lean stack).',
      },
    ],
    isTaxTemplate: false,
    kitTag: 'tpl_saas_audit_2027',
    copyUrl:
      'https://docs.google.com/spreadsheets/d/13ngTz8XY8nxPoKDJvNwsBiFNYwogXZFeCBb9T_TrXM4/copy',
    previewUrl:
      'https://docs.google.com/spreadsheets/d/13ngTz8XY8nxPoKDJvNwsBiFNYwogXZFeCBb9T_TrXM4/preview',
    disclosureType: 'ftc',
    previewImage: '/images/templates/saas-subscription-audit-2027.svg',
    previewAlt:
      'Preview of the SaaS Subscription Audit & Bloat Tracker Google Sheet showing Audit Dashboard, Subscription Inventory, Consolidation Plan, and Renewal & Cancel Log tabs',
  },
  {
    id: 3,
    slug: 'schedule-c-expense-mileage-tracker',
    title: 'Tax Year 2026 IRS Schedule C Expense & Mileage Tracker (Free Template — SoloStackLM)',
    shortTitle: 'Tax Year 2026 IRS Schedule C Expense & Mileage Tracker',
    yearLabel: 'Tax Year 2026–2027',
    seoTitle: 'Tax Year 2026 IRS Schedule C Expense & Mileage Tracker (Free Sheet) | SoloStackLM',
    seoDescription:
      'Free Tax Year 2026 IRS Schedule C Google Sheets tracker for US 1099 freelancers: split mileage ($0.725 H1 / $0.760 H2), $2,000 1099-NEC log, Line 27b & Line 10.',
    geoSummary:
      'The Tax Year 2026 IRS Schedule C Expense & Mileage Tracker is a free Google Sheets template built for US 1099 freelancers and sole proprietors. It automates 2026 split standard mileage ($0.725/mi H1 and $0.760/mi H2), tracks the $2,000 1099-NEC threshold, separates Line 27b software from Line 10 fees, and rolls forward into 2027.',
    targetAudience: 'US 1099 freelancers, sole proprietors, and single-member LLCs filing Schedule C',
    status: 'live',
    outcomeSummary:
      'Categorize 1099-NEC income, Schedule C Line 27b SaaS & Line 10 fees, and split-rate 2026 business mileage for clean CPA handoff.',
    tabs: [
      'Dashboard (Tax Year 2026)',
      'Income & 1099-NEC Log',
      'Expense Log (Line 27b & 10)',
      '2026 Mileage Log',
      '2027 Tracker',
      'About SoloStackLM',
    ],
    tabDetails: [
      {
        name: 'Dashboard (Tax Year 2026)',
        description:
          'Tax-ready summary of gross 1099 income, Schedule C expense lines, split mileage deduction, and estimated net profit.',
      },
      {
        name: 'Income & 1099-NEC Log',
        description:
          'Log client payments and automatically flag payers crossing the 2026 $2,000 Form 1099-NEC reporting threshold.',
      },
      {
        name: 'Expense Log (Line 27b & 10)',
        description:
          'Categorize business expenses with dedicated separation for Schedule C Line 27b SaaS subscriptions and Line 10 merchant/platform fees.',
      },
      {
        name: '2026 Mileage Log',
        description:
          'IRS-compliant trip log that automatically applies $0.725/mi for H1 2026 (Jan–Jun) and $0.760/mi for H2 2026 (Jul–Dec).',
      },
      {
        name: '2027 Tracker',
        description:
          'Clean forward-looking ledger ready to roll your bookkeeping straight into Tax Year 2027 without rebuilding sheets.',
      },
      {
        name: 'About SoloStackLM',
        description:
          'IRS reference notes, companion tax calculator links, FTC disclosure, and CPA disclaimer.',
      },
    ],
    keyFormulas: [
      '2026 IRS split mileage rate ($0.725/mi H1 & $0.760/mi H2)',
      'Schedule C Line 27b software vs. Line 10 payment processing rollups',
      '$2,000 1099-NEC payer reporting threshold & $5/sq ft Home Office reference',
    ],
    sampleHighlights: [
      { label: 'H1 2026 Mileage Rate', value: '$0.725 / mi', tone: 'emerald' },
      { label: 'H2 2026 Mileage Rate', value: '$0.760 / mi', tone: 'emerald' },
      { label: '2026 1099-NEC Threshold', value: '$2,000', tone: 'navy' },
      { label: 'Simplified Home Office', value: '$5/sq ft (Max $1,500)', tone: 'navy' },
    ],
    taxNotes: [
      '2026 IRS Standard Business Mileage (Line 9): $0.725/mi for H1 2026 (Jan 1 – Jun 30) and $0.760/mi for H2 2026 (Jul 1 – Dec 31).',
      '2026 Form 1099-NEC Reporting Threshold: $2,000 per payer.',
      'Simplified Home Office Deduction (Line 30): $5 per square foot up to 300 sq ft ($1,500 maximum).',
    ],
    howToSteps: [
      {
        name: 'Copy the 2026 Schedule C workbook',
        text: 'Click Get Free Copy, enter your email to unlock the Google Drive /copy link, and save your own private copy.',
      },
      {
        name: 'Log 1099 income, expenses & business miles',
        text: 'Enter client invoices in Income & 1099-NEC Log, SaaS/platform fees in Expense Log, and dated trips in 2026 Mileage Log.',
      },
      {
        name: 'Export your Dashboard summary for your CPA',
        text: 'Review the Dashboard (Tax Year 2026) rollups by Schedule C line and share or export to PDF/Excel at tax time.',
      },
    ],
    faqs: [
      {
        question: 'How do I copy this Schedule C tracker into my Google Drive?',
        answer:
          'Click Get Free Copy, enter your email, and open the unlocked Google Sheets /copy link. Click Make a copy to store your private tax ledger in your own Google Drive.',
      },
      {
        question: 'Can I download this Schedule C template for Microsoft Excel?',
        answer:
          'Yes. Once you make your Google Sheets copy, go to File → Download → Microsoft Excel (.xlsx) to keep an offline copy for your CPA.',
      },
      {
        question: 'Is this 2026 Schedule C Expense & Mileage Tracker free forever?',
        answer:
          'Yes, it is 100% free forever with no software subscription required. Please verify all final IRS filings with a qualified CPA.',
      },
    ],
    relatedToolUrl: '/tools/mileage-home-office-calculator/',
    relatedToolLabel: '2026 Mileage & Home Office Write-Off Estimator',
    relatedTools: [
      {
        href: '/tools/schedule-c-deduction-checklist/',
        label: 'Profession-Specific Schedule C Deduction Checklist',
        description:
          'Review every 2026 IRS Schedule C write-off tailored to your exact solo profession with PDF export.',
      },
      {
        href: '/tools/mileage-home-office-calculator/',
        label: '2026 Mileage & Home Office Write-Off Estimator',
        description:
          'Quickly calculate Line 9 split mileage ($0.725 H1 / $0.760 H2) and Line 30 simplified home office deductions.',
      },
    ],
    isTaxTemplate: true,
    kitTag: 'tpl_schedule_c_2026',
    copyUrl:
      'https://docs.google.com/spreadsheets/d/1CIA8u6yi52GFERJkOiAU6Rekhlme7hARKcYH3YGR5Xo/copy',
    previewUrl:
      'https://docs.google.com/spreadsheets/d/1CIA8u6yi52GFERJkOiAU6Rekhlme7hARKcYH3YGR5Xo/preview',
    disclosureType: 'ftc-tax',
    previewImage: '/images/templates/schedule-c-expense-mileage-2026.svg',
    previewAlt:
      'Preview of the Tax Year 2026 IRS Schedule C Expense & Mileage Tracker Google Sheet showing Dashboard, Income & 1099-NEC Log, Expense Log, 2026 Mileage Log, and 2027 Tracker tabs',
  },
  {
    id: 4,
    slug: 'freelancer-quarterly-tax-reserve-tracker',
    title:
      '2026-2027 Freelancer Income, Rate & Quarterly Tax Reserve Tracker (Free Template — SoloStackLM)',
    shortTitle: '2026-2027 Freelancer Income, Rate & Quarterly Tax Reserve Tracker',
    yearLabel: '2026–2027 Edition',
    seoTitle:
      '2026-2027 Freelancer Income, Rate & Quarterly Tax Reserve Tracker (Free) | SoloStackLM',
    seoDescription:
      'Free 2026-2027 freelancer Google Sheets template for US 1099 earners: calculate W-2 to 1099 rates, 15.3% SE tax, and Form 1040-ES quarterly tax reserves.',
    geoSummary:
      'The 2026–2027 Freelancer Income, Rate & Quarterly Tax Reserve Tracker is a free Google Sheets workbook for US 1099 freelancers and independent contractors. It converts W-2 salary targets into profitable 1099 billing rates, calculates 15.3% self-employment tax, and tracks Form 1040-ES quarterly reserves as client retainers clear.',
    targetAudience: 'US 1099 freelancers, contractors, and solo consultants managing quarterly taxes',
    status: 'live',
    outcomeSummary:
      'Set profitable 1099 billing rates and automatically reserve federal, state, and 15.3% SE tax every time an invoice clears.',
    tabs: [
      'Quarterly Tax Calculator',
      'Rate Calculator (W2 to 1099)',
      'Income & Retainer Log',
      'Cash Flow & Tax Reserve',
      'About SoloStackLM',
    ],
    tabDetails: [
      {
        name: 'Quarterly Tax Calculator',
        description:
          'Estimate 15.3% self-employment tax, federal income tax, and quarterly Form 1040-ES payment amounts for Apr 15, Jun 15, Sep 15, and Jan 15.',
      },
      {
        name: 'Rate Calculator (W2 to 1099)',
        description:
          'Convert a target W-2 salary into a minimum 1099 hourly and day rate factoring in SE tax, health insurance, PTO, and software overhead.',
      },
      {
        name: 'Income & Retainer Log',
        description:
          'Track client retainers, project milestones, paid dates, and per-invoice tax reserve allocations.',
      },
      {
        name: 'Cash Flow & Tax Reserve',
        description:
          'Monitor operating cash versus dedicated tax-vault savings so quarterly IRS payments never surprise your cash flow.',
      },
      {
        name: 'About SoloStackLM',
        description:
          'Setup notes, companion tax calculator links, FTC disclosure, and CPA disclaimer.',
      },
    ],
    keyFormulas: [
      '15.3% SE tax on 92.35% net profit (2026 $184,500 SS wage base)',
      'Form 1040-ES quarterly reserve split (Apr 15, Jun 15, Sep 15, Jan 15)',
      'W-2 salary to 1099 minimum billable hourly & day rate conversion',
    ],
    sampleHighlights: [
      { label: 'SE Tax Rate (92.35% Base)', value: '15.3%', tone: 'navy' },
      { label: '2026 SS Wage Base Cap', value: '$184,500', tone: 'navy' },
      { label: 'Form 1040-ES Deadlines', value: '4 Quarters / Yr', tone: 'emerald' },
      { label: 'W-2 → 1099 Rate Model', value: 'Built-In', tone: 'emerald' },
    ],
    taxNotes: [
      'Models 15.3% Self-Employment Tax (12.4% Social Security up to the 2026 $184,500 wage base + 2.9% Medicare) on 92.35% of net self-employment earnings.',
      'Aligns quarterly reserve targets with IRS Form 1040-ES due dates (April 15, June 15, September 15, and January 15).',
    ],
    howToSteps: [
      {
        name: 'Make your private Google Drive copy',
        text: 'Click Get Free Copy, enter your email to unlock the View-only /copy URL, and click Make a copy in Google Drive.',
      },
      {
        name: 'Dial in your 1099 billing rate & tax bracket',
        text: 'Enter your target take-home income in Rate Calculator (W2 to 1099) and adjust filing status and state rate in Quarterly Tax Calculator.',
      },
      {
        name: 'Set aside reserves on every paid invoice',
        text: 'Log cleared client payments in Income & Retainer Log and transfer the calculated reserve amount into a separate tax savings account.',
      },
    ],
    faqs: [
      {
        question: 'How do I copy the Quarterly Tax Reserve Tracker into Google Sheets?',
        answer:
          'Click Get Free Copy, submit your email, and click the unlocked Google Drive /copy button. Choose Make a copy to save a private version in your account.',
      },
      {
        question: 'Can I export this tax reserve workbook to Microsoft Excel?',
        answer:
          'Yes. From your Google Sheets copy, click File → Download → Microsoft Excel (.xlsx) to use the rate and quarterly reserve formulas offline in Excel.',
      },
      {
        question: 'Is this freelancer tax reserve template free forever?',
        answer:
          'Yes—100% free forever with zero paywalls. Always confirm your final Form 1040-ES estimated payments with a qualified CPA.',
      },
    ],
    relatedToolUrl: '/tools/quarterly-tax-calculator-2026/',
    relatedToolLabel: '2026 Quarterly Tax & SE Tax Calculator',
    relatedTools: [
      {
        href: '/tools/quarterly-tax-calculator-2026/',
        label: '2026 Quarterly Estimated Tax & SE Tax Calculator',
        description:
          'Run instant Form 1040-ES quarterly tax and 15.3% SE tax estimates in your browser.',
      },
      {
        href: '/tools/salary-to-freelance-rate/',
        label: 'Full-Time Salary to Freelance Rate Converter',
        description:
          'Calculate the exact 1099 hourly and day rate required to replace your W-2 salary and benefits.',
      },
    ],
    isTaxTemplate: true,
    kitTag: 'tpl_tax_reserve_2027',
    copyUrl:
      'https://docs.google.com/spreadsheets/d/10ijF-jiaztQ6LhvOm3mCQWLbZYaoyVSe0el_iq_VJvU/copy',
    previewUrl:
      'https://docs.google.com/spreadsheets/d/10ijF-jiaztQ6LhvOm3mCQWLbZYaoyVSe0el_iq_VJvU/preview',
    disclosureType: 'ftc-tax',
    previewImage: '/images/templates/freelancer-tax-rate-tracker.svg',
    previewAlt:
      'Preview of the 2026-2027 Freelancer Income, Rate & Quarterly Tax Reserve Tracker Google Sheet showing Quarterly Tax Calculator, Rate Calculator, Income Log, and Tax Reserve tabs',
  },
  {
    id: 5,
    slug: 'course-launch-cost-sheet',
    title: 'Digital Creator & Course Launch Cost Sheet (Free Template — SoloStackLM)',
    shortTitle: 'Digital Creator & Course Launch Cost Sheet',
    yearLabel: '2026–2027 Edition',
    seoTitle: 'Digital Creator & Course Launch Cost Sheet (Free Google Sheet) | SoloStackLM',
    seoDescription:
      'Free Google Sheets course launch cost & profit calculator for digital creators. Compare platform fees, fixed SaaS overhead, break-even units, and take-home profit.',
    geoSummary:
      'The Digital Creator & Course Launch Cost Sheet is a free Google Sheets template for US course creators and digital product sellers. It models month-one fixed SaaS costs, compares checkout platform fees, and calculates exact break-even enrollments and take-home profit across five tabs before you commit to expensive course platforms.',
    targetAudience: 'Digital creators, coaches, and solo educators launching online courses',
    status: 'live',
    outcomeSummary:
      'Model fixed SaaS costs, compare platform checkout fees, and calculate break-even enrollments before launching your next course.',
    tabs: [
      'Launch Dashboard',
      'Fixed SaaS Costs',
      'Platform Fee Comparison',
      'Break-Even & Promo Checklist',
      'About SoloStackLM',
    ],
    tabDetails: [
      {
        name: 'Launch Dashboard',
        description:
          'At-a-glance launch P&L showing month-one lean launch cost, course price, break-even unit count, and estimated take-home profit.',
      },
      {
        name: 'Fixed SaaS Costs',
        description:
          'Compare lean creator stacks against bloated $179+/mo all-in-one course platforms to keep fixed overhead low.',
      },
      {
        name: 'Platform Fee Comparison',
        description:
          'Side-by-side breakdown of Stripe processing fees, marketplace cuts, and transaction percentages per course sale.',
      },
      {
        name: 'Break-Even & Promo Checklist',
        description:
          'Calculate exact unit sales needed to cover launch costs and check off organic email and content launch milestones.',
      },
      {
        name: 'About SoloStackLM',
        description:
          'Creator stack resources, companion net-margin calculator links, and FTC disclosure.',
      },
    ],
    keyFormulas: [
      'Net take-home profit after fixed SaaS & payment processing fees',
      'Break-even student count at your exact course price point',
      'Side-by-side platform transaction fee drag across creator tools',
    ],
    sampleHighlights: [
      { label: 'Lean Launch Cost (Mo 1)', value: '$187.59', tone: 'navy' },
      { label: 'Course Price', value: '$197.00', tone: 'navy' },
      { label: 'Break-Even Units', value: '2 Sales', tone: 'emerald' },
      { label: 'Est. Take-Home Profit', value: '$6,751.49', tone: 'emerald' },
    ],
    howToSteps: [
      {
        name: 'Unlock & copy the Course Launch Cost Sheet',
        text: 'Click Get Free Copy, submit your email, and click Make a copy in Google Drive to own your private launch budget workbook.',
      },
      {
        name: 'Enter your course price & fixed SaaS stack',
        text: 'Update Fixed SaaS Costs and Platform Fee Comparison with your chosen email, hosting, and payment processor rates.',
      },
      {
        name: 'Check break-even units & run your launch checklist',
        text: 'Verify your break-even enrollments on Launch Dashboard and execute your organic launch milestones in Break-Even & Promo Checklist.',
      },
    ],
    faqs: [
      {
        question: 'How do I copy the Course Launch Cost Sheet into Google Drive?',
        answer:
          'Click Get Free Copy, enter your email to unlock the Google Drive /copy link, and click Make a copy to save an editable copy to your Drive.',
      },
      {
        question: 'Can I open this course launch spreadsheet in Microsoft Excel?',
        answer:
          'Yes. After saving your Google Sheets copy, click File → Download → Microsoft Excel (.xlsx) to edit your launch P&L offline in Excel.',
      },
      {
        question: 'Is this Digital Creator & Course Launch Cost Sheet free forever?',
        answer:
          'Yes—it is completely free forever with zero upsells or hidden fees.',
      },
    ],
    relatedToolUrl: '/stack/course-creator/',
    relatedToolLabel: 'Lean Stack for Online Course Creators',
    relatedTools: [
      {
        href: '/stack/course-creator/',
        label: 'Lean Stack for Online Course Creators',
        description:
          'See how course creators replace $179/mo bloated platforms with a lean course, funnel, and email stack.',
      },
      {
        href: '/tools/creator-net-margin-calculator/',
        label: 'Creator Net Margin & Platform Fee Calculator',
        description:
          'Separate Schedule C Line 10 payment fees from Line 27b SaaS overhead to calculate true creator net margin.',
      },
    ],
    isTaxTemplate: false,
    kitTag: 'tpl_course_launch',
    copyUrl:
      'https://docs.google.com/spreadsheets/d/1QZp9og81wH1HicuwVubhZeWObanffKmTYc6F-xkWix4/copy',
    previewUrl:
      'https://docs.google.com/spreadsheets/d/1QZp9og81wH1HicuwVubhZeWObanffKmTYc6F-xkWix4/preview',
    disclosureType: 'ftc',
    previewImage: '/images/templates/course-launch-budget-tracker.svg',
    previewAlt:
      'Preview of the Digital Creator & Course Launch Cost Sheet Google Sheet showing Launch Dashboard, Fixed SaaS Costs, Platform Fee Comparison, and Break-Even & Promo Checklist tabs',
  },
  {
    id: 6,
    slug: 'weekly-automation-time-roi-planner',
    title: 'Solo Weekly Automation & Time ROI Planner (Free Template — SoloStackLM)',
    shortTitle: 'Solo Weekly Automation & Time ROI Planner',
    yearLabel: '2026–2027 Edition',
    seoTitle: 'Solo Weekly Automation & Time ROI Planner (Free Google Sheet) | SoloStackLM',
    seoDescription:
      'Free Google Sheets automation ROI planner for US solopreneurs. Quantify reclaimed weekly hours, annual time value at your hourly rate, and Zapier-to-Make savings.',
    geoSummary:
      'The Solo Weekly Automation & Time ROI Planner is a free Google Sheets workbook built for US solopreneurs and freelancers drowning in repetitive admin work. It quantifies reclaimed weekly hours, calculates annual Time ROI at your hourly rate, compares Zapier vs. Make.com costs, and maps a weekly implementation plan across five tabs.',
    targetAudience: 'Solopreneurs and freelancers automating repetitive admin tasks',
    status: 'live',
    outcomeSummary:
      'Rank repetitive admin tasks by hourly-rate value, compare Zapier vs. Make.com costs, and prioritize high-payback weekly automations.',
    tabs: [
      'ROI Dashboard',
      'Repetitive Task Log',
      'Make.com Blueprint Ideas',
      'Weekly Implementation Plan',
      'About SoloStackLM',
    ],
    tabDetails: [
      {
        name: 'ROI Dashboard',
        description:
          'Automated summary of weekly hours reclaimed, annual hours saved, dollar Time ROI at your hourly rate, and annual SaaS savings vs. Zapier.',
      },
      {
        name: 'Repetitive Task Log',
        description:
          'Inventory recurring admin chores with frequency, minutes spent, and automated annual time value calculations.',
      },
      {
        name: 'Make.com Blueprint Ideas',
        description:
          'Curated solo automation blueprints (lead intake, invoice sync, client onboarding) ranked by setup effort and payback.',
      },
      {
        name: 'Weekly Implementation Plan',
        description:
          'Schedule one high-ROI workflow per week so you build durable automations without disrupting client delivery.',
      },
      {
        name: 'About SoloStackLM',
        description:
          'Automation methodology notes, companion Hourly Rate ROI calculator links, and FTC disclosure.',
      },
    ],
    keyFormulas: [
      'Annual Time ROI = Weekly Hours Saved × 52 × Hourly Rate',
      'Annual SaaS delta comparing Zapier ($29.99/mo) vs. Make.com Core ($10.59/mo)',
      'Task priority ranking by weekly admin hours reclaimed',
    ],
    sampleHighlights: [
      { label: 'Weekly Time Reclaimed', value: '4.25 hrs / wk', tone: 'emerald' },
      { label: 'Annual Hours Saved', value: '221.0 hrs / yr', tone: 'navy' },
      { label: 'Annual Time Value (@ $75/hr)', value: '$16,575 / yr', tone: 'emerald' },
      { label: 'SaaS Savings vs. Zapier', value: '$232.80 / yr', tone: 'emerald' },
    ],
    howToSteps: [
      {
        name: 'Make your private Google Sheets copy',
        text: 'Click Get Free Copy, enter your email to unlock the /copy link, and click Make a copy in Google Drive.',
      },
      {
        name: 'Log repetitive weekly admin tasks & hourly rate',
        text: 'Enter your billable hourly rate and recurring manual chores in Repetitive Task Log to calculate exact annual Time ROI.',
      },
      {
        name: 'Ship one high-ROI workflow each week',
        text: 'Pick top candidates from Make.com Blueprint Ideas and track build status inside Weekly Implementation Plan.',
      },
    ],
    faqs: [
      {
        question: 'How do I copy the Weekly Automation & Time ROI Planner to Google Drive?',
        answer:
          'Click Get Free Copy, enter your email to reveal the direct /copy link, and click Make a copy in Google Drive to customize your private planner.',
      },
      {
        question: 'Can I use this Time ROI Planner in Microsoft Excel?',
        answer:
          'Yes. After saving your Google Sheets copy, click File → Download → Microsoft Excel (.xlsx) to retain all Time ROI and savings formulas.',
      },
      {
        question: 'Is this Automation & Time ROI Planner free forever?',
        answer:
          'Yes—100% free forever with zero subscription or credit card required.',
      },
    ],
    relatedToolUrl: '/tools/hourly-rate-roi-calculator/',
    relatedToolLabel: 'Minimum Hourly Rate & Time ROI Calculator',
    relatedTools: [
      {
        href: '/tools/hourly-rate-roi-calculator/',
        label: 'Minimum Hourly Rate & Time ROI Calculator',
        description:
          'Calculate your true billable hourly rate and annual automation Time ROI in seconds.',
      },
      {
        href: '/?t=zapier',
        label: 'SaaS Bloat Calculator (Preset: Zapier)',
        description:
          'Compare Zapier subscription costs against lean Make.com Core automation plans.',
      },
    ],
    isTaxTemplate: false,
    kitTag: 'tpl_automation_roi',
    copyUrl:
      'https://docs.google.com/spreadsheets/d/1OxSPq-2NxNdpBJPsZwfl9rNU1Cl9eS6OZW_8xLXURJU/copy',
    previewUrl:
      'https://docs.google.com/spreadsheets/d/1OxSPq-2NxNdpBJPsZwfl9rNU1Cl9eS6OZW_8xLXURJU/preview',
    disclosureType: 'ftc',
    previewImage: '/images/templates/workflow-automation-roi-audit.svg',
    previewAlt:
      'Preview of the Solo Weekly Automation & Time ROI Planner Google Sheet showing ROI Dashboard, Repetitive Task Log, Make.com Blueprint Ideas, and Weekly Implementation Plan tabs',
  },
];

export const SOLOPRENEUR_TEMPLATES: TemplateItem[] = z
  .array(TemplateItemSchema)
  .parse(RAW_TEMPLATES);

export function getTemplateBySlug(slug: string): TemplateItem | undefined {
  return SOLOPRENEUR_TEMPLATES.find((tpl) => tpl.slug === slug);
}
