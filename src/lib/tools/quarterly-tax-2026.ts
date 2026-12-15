import { z } from 'zod';
import { roundCurrency } from '@/lib/tools-shared';
import {
  calculateSelfEmploymentTax2026,
  SE_TAXABLE_FACTOR,
  SS_WAGE_BASE_2026,
} from './salary-to-freelance';

export const QUARTERLY_DEADLINES_2026 = [
  { quarter: 'Q1', period: 'Jan 1 – Mar 31, 2026', dueDate: 'April 15, 2026' },
  { quarter: 'Q2', period: 'Apr 1 – May 31, 2026', dueDate: 'June 15, 2026' },
  { quarter: 'Q3', period: 'Jun 1 – Aug 31, 2026', dueDate: 'September 15, 2026' },
  { quarter: 'Q4', period: 'Sep 1 – Dec 31, 2026', dueDate: 'January 15, 2027' },
] as const;

export const FORM_1099_NEC_THRESHOLD_2026 = 2_000;
export const ESTIMATED_TAX_THRESHOLD_USD = 1_000;
export const SE_TAX_TRIGGER_THRESHOLD_USD = 400;

export const QuarterlyTax2026InputSchema = z.object({
  projectedGrossRevenue2026: z.number().min(0).max(5_000_000).default(110_000),
  scheduleCDeductions: z.number().min(0).max(5_000_000).default(14_000),
  federalTaxBracketPercent: z.union([z.literal(22), z.literal(24), z.literal(32)]).default(24),
});

export type QuarterlyTax2026Input = z.infer<typeof QuarterlyTax2026InputSchema>;

export interface QuarterlyTax2026Result {
  netScheduleCIncome: number;
  seTaxableIncome: number;
  isSeTaxTriggered: boolean;
  isSocialSecurityCapped: boolean;
  selfEmploymentTax: number;
  halfSeTaxDeduction: number;
  adjustedIncomeForFederalTax: number;
  estimatedFederalIncomeTax: number;
  totalEstimatedAnnualTax: number;
  quarterlyEstimatedPayment: number;
  isQuarterlyPaymentRequired: boolean;
  effectiveCombinedTaxRatePercent: number;
}

export function calculateQuarterlyTax2026(
  rawInput: Partial<QuarterlyTax2026Input>
): QuarterlyTax2026Result {
  const input = QuarterlyTax2026InputSchema.parse(rawInput);

  const netScheduleCIncome = roundCurrency(
    Math.max(0, input.projectedGrossRevenue2026 - input.scheduleCDeductions)
  );
  const isSeTaxTriggered = netScheduleCIncome >= SE_TAX_TRIGGER_THRESHOLD_USD;
  const seTaxableIncome = isSeTaxTriggered
    ? roundCurrency(netScheduleCIncome * SE_TAXABLE_FACTOR)
    : 0;
  const isSocialSecurityCapped = seTaxableIncome > SS_WAGE_BASE_2026;

  const selfEmploymentTax = calculateSelfEmploymentTax2026(netScheduleCIncome);
  const halfSeTaxDeduction = roundCurrency(selfEmploymentTax * 0.5);
  const adjustedIncomeForFederalTax = roundCurrency(
    Math.max(0, netScheduleCIncome - halfSeTaxDeduction)
  );
  const estimatedFederalIncomeTax = roundCurrency(
    adjustedIncomeForFederalTax * (input.federalTaxBracketPercent / 100)
  );

  const totalEstimatedAnnualTax = roundCurrency(
    selfEmploymentTax + estimatedFederalIncomeTax
  );
  const quarterlyEstimatedPayment = roundCurrency(totalEstimatedAnnualTax / 4);
  const isQuarterlyPaymentRequired =
    totalEstimatedAnnualTax >= ESTIMATED_TAX_THRESHOLD_USD;

  const effectiveCombinedTaxRatePercent =
    netScheduleCIncome > 0
      ? roundCurrency((totalEstimatedAnnualTax / netScheduleCIncome) * 100)
      : 0;

  return {
    netScheduleCIncome,
    seTaxableIncome,
    isSeTaxTriggered,
    isSocialSecurityCapped,
    selfEmploymentTax,
    halfSeTaxDeduction,
    adjustedIncomeForFederalTax,
    estimatedFederalIncomeTax,
    totalEstimatedAnnualTax,
    quarterlyEstimatedPayment,
    isQuarterlyPaymentRequired,
    effectiveCombinedTaxRatePercent,
  };
}
