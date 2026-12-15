import { z } from 'zod';
import { roundCurrency } from '@/lib/tools-shared';
import {
  calculateSelfEmploymentTax2026,
  MEDICARE_TAX_RATE,
  SS_TAX_RATE,
  SS_WAGE_BASE_2026,
} from './salary-to-freelance';

export const SCorpTaxSavingsInputSchema = z.object({
  annualNetProfit: z.number().min(0).max(5_000_000).default(160_000),
  reasonableSalary: z.number().min(0).max(5_000_000).default(75_000),
  sCorpAdminCostAnnual: z.number().min(0).max(100_000).default(2_500),
});

export type SCorpTaxSavingsInput = z.infer<typeof SCorpTaxSavingsInputSchema>;

export interface SCorpTaxSavingsResult {
  annualNetProfit: number;
  effectiveReasonableSalary: number;
  sCorpDistribution: number;
  solePropSeTax: number;
  sCorpFicaTax: number;
  grossFicaTaxSavings: number;
  sCorpAdminCostAnnual: number;
  netAnnualSavings: number;
  isSCorpWorthwhile: boolean;
}

export function calculateSCorpFicaTax2026(w2Salary: number): number {
  if (w2Salary <= 0) return 0;
  const socialSecurity = Math.min(w2Salary, SS_WAGE_BASE_2026) * SS_TAX_RATE;
  const medicare = w2Salary * MEDICARE_TAX_RATE;
  return roundCurrency(socialSecurity + medicare);
}

export function calculateSCorpTaxSavings(
  rawInput: Partial<SCorpTaxSavingsInput>
): SCorpTaxSavingsResult {
  const input = SCorpTaxSavingsInputSchema.parse(rawInput);

  const effectiveReasonableSalary = roundCurrency(
    Math.min(input.annualNetProfit, input.reasonableSalary)
  );
  const sCorpDistribution = roundCurrency(
    Math.max(0, input.annualNetProfit - effectiveReasonableSalary - input.sCorpAdminCostAnnual)
  );

  const solePropSeTax = calculateSelfEmploymentTax2026(input.annualNetProfit);
  const sCorpFicaTax = calculateSCorpFicaTax2026(effectiveReasonableSalary);
  const grossFicaTaxSavings = roundCurrency(solePropSeTax - sCorpFicaTax);
  const netAnnualSavings = roundCurrency(grossFicaTaxSavings - input.sCorpAdminCostAnnual);

  return {
    annualNetProfit: input.annualNetProfit,
    effectiveReasonableSalary,
    sCorpDistribution,
    solePropSeTax,
    sCorpFicaTax,
    grossFicaTaxSavings,
    sCorpAdminCostAnnual: input.sCorpAdminCostAnnual,
    netAnnualSavings,
    isSCorpWorthwhile: netAnnualSavings > 0,
  };
}
