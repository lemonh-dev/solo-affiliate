import { describe, expect, it } from 'vitest';
import {
  calculateQuarterlyTax2026,
  QuarterlyTax2026InputSchema,
} from '../tools/quarterly-tax-2026';

describe('calculateQuarterlyTax2026', () => {
  it('computes 2026 SE tax, 50% SE deduction, federal tax, and quarterly installments', () => {
    const result = calculateQuarterlyTax2026({
      projectedGrossRevenue2026: 110_000,
      scheduleCDeductions: 14_000,
      federalTaxBracketPercent: 24,
    });

    // Net = 96,000; SE taxable = 96,000 * 0.9235 = 88,656
    // SE tax = 88,656 * 0.153 = 13,564.37
    expect(result.netScheduleCIncome).toBe(96000);
    expect(result.isSeTaxTriggered).toBe(true);
    expect(result.isSocialSecurityCapped).toBe(false);
    expect(result.selfEmploymentTax).toBe(13564.37);
    expect(result.halfSeTaxDeduction).toBe(6782.19);
    // Adjusted federal = 96,000 - 6,782.19 = 89,217.81; 24% = 21,412.27
    expect(result.adjustedIncomeForFederalTax).toBe(89217.81);
    expect(result.estimatedFederalIncomeTax).toBe(21412.27);
    expect(result.totalEstimatedAnnualTax).toBe(34976.64);
    expect(result.quarterlyEstimatedPayment).toBe(8744.16);
    expect(result.isQuarterlyPaymentRequired).toBe(true);
  });

  it('does not trigger SE tax when net earnings are below $400', () => {
    const result = calculateQuarterlyTax2026({
      projectedGrossRevenue2026: 1_000,
      scheduleCDeductions: 700,
      federalTaxBracketPercent: 22,
    });

    expect(result.netScheduleCIncome).toBe(300);
    expect(result.isSeTaxTriggered).toBe(false);
    expect(result.selfEmploymentTax).toBe(0);
    expect(result.isQuarterlyPaymentRequired).toBe(false);
  });

  it('caps Social Security tax at $184,500 SE taxable income in 2026', () => {
    const result = calculateQuarterlyTax2026({
      projectedGrossRevenue2026: 300_000,
      scheduleCDeductions: 20_000,
      federalTaxBracketPercent: 32,
    });

    expect(result.isSocialSecurityCapped).toBe(true);
    // 280,000 * 0.9235 = 258,580 > 184,500
    const expectedSe = Number((184_500 * 0.124 + 258_580 * 0.029).toFixed(2));
    expect(result.selfEmploymentTax).toBe(expectedSe);
  });

  it('validates negative revenue or invalid brackets with Zod', () => {
    expect(() =>
      QuarterlyTax2026InputSchema.parse({ projectedGrossRevenue2026: -1 })
    ).toThrow();
    expect(() =>
      QuarterlyTax2026InputSchema.parse({ federalTaxBracketPercent: 10 })
    ).toThrow();
  });
});
