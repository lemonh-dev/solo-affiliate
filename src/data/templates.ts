import { z } from 'zod';

export const TemplateStatusSchema = z.enum(['live', 'coming_soon']);
export type TemplateStatus = z.infer<typeof TemplateStatusSchema>;

export const TemplateDisclosureSchema = z.enum(['ftc', 'ftc-tax']);
export type TemplateDisclosure = z.infer<typeof TemplateDisclosureSchema>;

export const TemplateItemSchema = z
  .object({
    id: z.number().int().positive(),
    slug: z.string().min(1),
    title: z.string().min(1),
    status: TemplateStatusSchema,
    outcomeSummary: z.string().min(1),
    tabs: z.array(z.string().min(1)).min(1),
    keyFormulas: z.array(z.string().min(1)).min(1),
    relatedToolUrl: z.string().startsWith('/'),
    relatedToolLabel: z.string().min(1),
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
  });

export type TemplateItem = z.infer<typeof TemplateItemSchema>;

const RAW_TEMPLATES: TemplateItem[] = [
  {
    id: 4,
    slug: 'freelancer-tax-rate-tracker',
    title: '2026-2027 Freelancer Income, Rate & Quarterly Tax Reserve Tracker',
    status: 'live',
    outcomeSummary:
      'Set profitable 1099 billing rates and automatically reserve federal, state, and 15.3% SE tax every time an invoice clears.',
    tabs: [
      'Quarterly Tax Calculator',
      'Rate Calculator (W2 to 1099)',
      'Income & Retainer Log',
      'Cash Flow & Tax Reserve',
    ],
    keyFormulas: [
      '15.3% SE tax on 92.35% net profit (2026 $184,500 SS wage base)',
      'Form 1040-ES quarterly reserve split (Apr 15, Jun 15, Sep 15, Jan 15)',
      'W-2 salary to 1099 minimum billable hourly & day rate conversion',
    ],
    relatedToolUrl: '/tools/quarterly-tax-calculator-2026/',
    relatedToolLabel: '2026 Quarterly Tax & SE Tax Calculator',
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
    id: 3,
    slug: 'schedule-c-expense-mileage-2026',
    title: 'Tax Year 2026 IRS Schedule C Expense & Mileage Tracker',
    status: 'live',
    outcomeSummary:
      'Categorize 1099-NEC income, Schedule C Line 27b SaaS & Line 10 fees, and split-rate 2026 business mileage for clean CPA handoff.',
    tabs: [
      'Dashboard (Tax Year 2026)',
      'Income & 1099-NEC Log',
      'Expense Log (Line 27b & 10)',
      '2026 Mileage Log',
      '2027 Tracker',
    ],
    keyFormulas: [
      '2026 IRS split mileage rate ($0.725/mi H1 & $0.76/mi H2)',
      'Schedule C Line 27b software vs. Line 10 payment processing rollups',
      '$2,000 1099-NEC payer reporting threshold tracker',
    ],
    relatedToolUrl: '/tools/mileage-home-office-calculator/',
    relatedToolLabel: '2026 Mileage & Home Office Write-Off Estimator',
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
    id: 1,
    slug: 'solo-business-plan-2027',
    title: '2027 Solo Business Plan & 90-Day Goal Tracker',
    status: 'live',
    outcomeSummary:
      'Map your 2027 offer ladder, monthly revenue targets, and weekly 90-day execution sprints in one lightweight solo operating dashboard.',
    tabs: [
      'KPI Dashboard',
      'Offer & Pricing',
      '90-Day Execution Roadmap',
      'Monthly Revenue Goal',
    ],
    keyFormulas: [
      'Offer mix capacity vs. annual solo revenue target gap',
      '90-day sprint milestone completion rate & weekly velocity',
      'Monthly revenue goal pacing with variance alerts',
    ],
    relatedToolUrl: '/tools/hourly-rate-roi-calculator/',
    relatedToolLabel: 'Minimum Hourly Rate & Time ROI Calculator',
    kitTag: 'tpl_biz_plan_2027',
    copyUrl:
      'https://docs.google.com/spreadsheets/d/1rzVL46bSBWGpGfoap_SAOR2FbtOOjB0XLLeTeq6ErUU/copy',
    previewUrl:
      'https://docs.google.com/spreadsheets/d/1rzVL46bSBWGpGfoap_SAOR2FbtOOjB0XLLeTeq6ErUU/preview',
    disclosureType: 'ftc-tax',
    previewImage: '/images/templates/solo-business-plan-2027.svg',
    previewAlt:
      'Preview of the 2027 Solo Business Plan & 90-Day Goal Tracker Google Sheet showing KPI Dashboard, Offer & Pricing, 90-Day Execution Roadmap, and Monthly Revenue Goal tabs',
  },
  {
    id: 2,
    slug: 'saas-subscription-audit-2027',
    title: '2027 SaaS Subscription Audit & Tool Stack Tracker',
    status: 'coming_soon',
    outcomeSummary:
      'Inventory every recurring SaaS charge, flag overlapping features, and track renewal cancellation deadlines before auto-billing hits.',
    tabs: [
      'Overview Dashboard',
      'Active Subscriptions',
      'Overlap Audit',
      'Cancellation Tracker',
    ],
    keyFormulas: [
      'Annualized SaaS burn & monthly-to-annual savings delta',
      'Category overlap flags across CRM, email, funnel, and automation',
      'Renewal countdown & cancelled spend reclaimed YTD',
    ],
    relatedToolUrl: '/',
    relatedToolLabel: 'Main Subscription Bloat Calculator',
    kitTag: 'tpl_saas_audit_2027',
    copyUrl: null,
    previewUrl: null,
    disclosureType: 'ftc',
    previewImage: '/images/templates/saas-subscription-audit-2027.svg',
    previewAlt:
      'Preview of the 2027 SaaS Subscription Audit & Tool Stack Tracker Google Sheet showing Overview Dashboard, Active Subscriptions, Overlap Audit, and Cancellation Tracker tabs',
  },
  {
    id: 5,
    slug: 'course-launch-budget-tracker',
    title: 'Online Course Launch Budget & Profit Calculator',
    status: 'coming_soon',
    outcomeSummary:
      'Model course production costs, promo funnel conversion rates, and break-even enrollment scenarios before spending on ads or software.',
    tabs: [
      'Launch P&L Summary',
      'Production Costs',
      'Promo Funnel',
      'Break-Even Scenarios',
    ],
    keyFormulas: [
      'Net launch profit after Stripe/platform fees & ad spend',
      'Email list conversion rate to break-even student count',
      'Conservative, base, and upside launch ROI scenarios',
    ],
    relatedToolUrl: '/stack/course-creator/',
    relatedToolLabel: 'Lean Stack for Online Course Creators',
    kitTag: 'tpl_course_launch',
    copyUrl: null,
    previewUrl: null,
    disclosureType: 'ftc',
    previewImage: '/images/templates/course-launch-budget-tracker.svg',
    previewAlt:
      'Preview of the Online Course Launch Budget & Profit Calculator Google Sheet showing Launch P&L Summary, Production Costs, Promo Funnel, and Break-Even Scenarios tabs',
  },
  {
    id: 6,
    slug: 'workflow-automation-roi-audit',
    title: 'Solopreneur Time & Workflow Automation ROI Audit',
    status: 'coming_soon',
    outcomeSummary:
      'Rank repetitive admin tasks by hourly-rate value so you automate high-payback Make.com or Zapier workflows first.',
    tabs: [
      'Time ROI Dashboard',
      'Task Inventory',
      'Automation Candidates',
      'Payback Tracker',
    ],
    keyFormulas: [
      'Annual Time ROI = Weekly Hours Saved × 52 × Hourly Rate',
      'Automation setup payback period in weeks',
      'Priority score ranking tasks by effort vs. annual time value',
    ],
    relatedToolUrl: '/tools/hourly-rate-roi-calculator/',
    relatedToolLabel: 'Minimum Hourly Rate & Time ROI Calculator',
    kitTag: 'tpl_automation_roi',
    copyUrl: null,
    previewUrl: null,
    disclosureType: 'ftc',
    previewImage: '/images/templates/workflow-automation-roi-audit.svg',
    previewAlt:
      'Preview of the Solopreneur Time & Workflow Automation ROI Audit Google Sheet showing Time ROI Dashboard, Task Inventory, Automation Candidates, and Payback Tracker tabs',
  },
];

export const SOLOPRENEUR_TEMPLATES: TemplateItem[] = z
  .array(TemplateItemSchema)
  .parse(RAW_TEMPLATES);
