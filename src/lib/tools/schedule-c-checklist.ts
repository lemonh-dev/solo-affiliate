import { z } from 'zod';
import { SOLOPRENEUR_NICHES } from '@/data/niches';
import { roundCurrency } from '@/lib/tools-shared';

export const ScheduleCLineIdEnum = z.enum([
  'line-8',
  'line-9',
  'line-10',
  'line-15',
  'line-17',
  'line-24b',
  'line-25',
  'line-27b',
  'line-30',
]);

export type ScheduleCLineId = z.infer<typeof ScheduleCLineIdEnum>;

export interface ScheduleCLineDefinition {
  id: ScheduleCLineId;
  lineNumber: string;
  label: string;
  description: string;
  deductibleMultiplier: number;
  defaultAnnualAmount: number;
}

export const SCHEDULE_C_LINES: ScheduleCLineDefinition[] = [
  {
    id: 'line-8',
    lineNumber: 'Line 8',
    label: 'Advertising & Marketing',
    description: 'Meta/Google ads, sponsorships, portfolio hosting, business cards',
    deductibleMultiplier: 1,
    defaultAnnualAmount: 1200,
  },
  {
    id: 'line-9',
    lineNumber: 'Line 9',
    label: 'Car & Truck (Mileage)',
    description: 'Client site visits, errands, supplies pickup (2026: $0.725 H1 / $0.76 H2)',
    deductibleMultiplier: 1,
    defaultAnnualAmount: 2400,
  },
  {
    id: 'line-10',
    lineNumber: 'Line 10',
    label: 'Commissions & Payment Fees',
    description: 'Stripe, PayPal, Gumroad, Upwork, or marketplace transaction fees',
    deductibleMultiplier: 1,
    defaultAnnualAmount: 1500,
  },
  {
    id: 'line-15',
    lineNumber: 'Line 15',
    label: 'Business Insurance',
    description: 'General liability, E&O / professional indemnity, cyber insurance',
    deductibleMultiplier: 1,
    defaultAnnualAmount: 800,
  },
  {
    id: 'line-17',
    lineNumber: 'Line 17',
    label: 'Legal & Professional Services',
    description: 'CPA tax prep, contract review, LLC registered agent fees',
    deductibleMultiplier: 1,
    defaultAnnualAmount: 950,
  },
  {
    id: 'line-24b',
    lineNumber: 'Line 24b',
    label: 'Business Meals (50% Rule)',
    description: 'Client lunches & travel meals (IRS allows 50% deduction of eligible spend)',
    deductibleMultiplier: 0.5,
    defaultAnnualAmount: 1000,
  },
  {
    id: 'line-25',
    lineNumber: 'Line 25',
    label: 'Utilities (Phone & Internet)',
    description: 'Business-use percentage of mobile phone and home fiber internet',
    deductibleMultiplier: 1,
    defaultAnnualAmount: 900,
  },
  {
    id: 'line-27b',
    lineNumber: 'Line 27b',
    label: 'Software & SaaS Subscriptions',
    description:
      'Ordinary & necessary business software on IRS Schedule C (Form 1040) Line 27b (Other Expenses) or Line 18 (Office Expense): CRM, email, automation, AI tools, cloud storage',
    deductibleMultiplier: 1,
    defaultAnnualAmount: 1800,
  },
  {
    id: 'line-30',
    lineNumber: 'Line 30',
    label: 'Home Office Deduction',
    description: 'Dedicated workspace ($5/sq ft simplified up to 300 sq ft = $1,500/yr)',
    deductibleMultiplier: 1,
    defaultAnnualAmount: 1500,
  },
];

export const ScheduleCChecklistInputSchema = z.object({
  nicheSlug: z.string().min(1).default('consultant'),
  taxBracketPercent: z.union([z.literal(22), z.literal(24), z.literal(32)]).default(24),
  items: z.record(
    ScheduleCLineIdEnum,
    z.object({
      enabled: z.boolean(),
      annualSpend: z.number().min(0).max(1_000_000),
    })
  ),
});

export type ScheduleCChecklistInput = z.infer<typeof ScheduleCChecklistInputSchema>;

export interface ScheduleCChecklistResult {
  totalGrossSpend: number;
  totalDeductibleAmount: number;
  estimatedTaxSavings: number;
  enabledLineCount: number;
  lineBreakdown: Array<{
    id: ScheduleCLineId;
    lineNumber: string;
    label: string;
    enabled: boolean;
    grossSpend: number;
    deductibleAmount: number;
  }>;
}

const FIELD_SERVICE_GROUPS = new Set([
  'Commerce, Real Estate & Specialized',
]);

const CREATOR_GROUPS = new Set([
  'Content & Media Creators',
]);

export function getRecommendedLinesForNiche(nicheSlug: string): ScheduleCLineId[] {
  const niche = SOLOPRENEUR_NICHES.find((n) => n.slug === nicheSlug);
  const base: ScheduleCLineId[] = ['line-17', 'line-25', 'line-27b'];

  if (!niche) {
    return [...base, 'line-8', 'line-10', 'line-24b', 'line-30'];
  }

  if (FIELD_SERVICE_GROUPS.has(niche.group)) {
    return ['line-8', 'line-9', 'line-15', 'line-17', 'line-25', 'line-27b', 'line-30'];
  }

  if (CREATOR_GROUPS.has(niche.group)) {
    return ['line-8', 'line-10', 'line-17', 'line-24b', 'line-25', 'line-27b', 'line-30'];
  }

  // Consulting, Coaching, Tech, Creative & Writing
  return ['line-8', 'line-10', 'line-15', 'line-17', 'line-24b', 'line-25', 'line-27b', 'line-30'];
}

export function buildDefaultChecklistState(
  nicheSlug: string
): Record<ScheduleCLineId, { enabled: boolean; annualSpend: number }> {
  const recommended = new Set(getRecommendedLinesForNiche(nicheSlug));
  const state = {} as Record<ScheduleCLineId, { enabled: boolean; annualSpend: number }>;

  for (const def of SCHEDULE_C_LINES) {
    state[def.id] = {
      enabled: recommended.has(def.id),
      annualSpend: def.defaultAnnualAmount,
    };
  }
  return state;
}

export function calculateScheduleCChecklist(
  rawInput: ScheduleCChecklistInput
): ScheduleCChecklistResult {
  const input = ScheduleCChecklistInputSchema.parse(rawInput);

  let totalGrossSpend = 0;
  let totalDeductibleAmount = 0;
  let enabledLineCount = 0;

  const lineBreakdown = SCHEDULE_C_LINES.map((def) => {
    const entry = input.items[def.id] || { enabled: false, annualSpend: 0 };
    const grossSpend = entry.enabled ? roundCurrency(entry.annualSpend) : 0;
    const deductibleAmount = entry.enabled
      ? roundCurrency(entry.annualSpend * def.deductibleMultiplier)
      : 0;

    if (entry.enabled) {
      enabledLineCount += 1;
      totalGrossSpend = roundCurrency(totalGrossSpend + grossSpend);
      totalDeductibleAmount = roundCurrency(totalDeductibleAmount + deductibleAmount);
    }

    return {
      id: def.id,
      lineNumber: def.lineNumber,
      label: def.label,
      enabled: entry.enabled,
      grossSpend,
      deductibleAmount,
    };
  });

  const estimatedTaxSavings = roundCurrency(
    totalDeductibleAmount * (input.taxBracketPercent / 100)
  );

  return {
    totalGrossSpend,
    totalDeductibleAmount,
    estimatedTaxSavings,
    enabledLineCount,
    lineBreakdown,
  };
}
