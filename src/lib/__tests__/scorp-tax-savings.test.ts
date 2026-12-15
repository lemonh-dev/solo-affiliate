import { describe, expect, it } from 'vitest';
import {
  calculateSCorpFicaTax2026,
  calculateSCorpTaxSavings,
  SCorpTaxSavingsInputSchema,
} from '../tools/scorp-tax-savings';

describe('calculateSCorpTaxSavings', () => {
  it('calculates net S-Corp FICA savings for $160K profit and $75K salary', () => {
    const result = calculateSCorpTaxSavings({
      annualNetProfit: 160_000,
      reasonableSalary: 75_000,
      sCorpAdminCostAnnual: 2_500,
    });

    // Sole Prop: 160,000 * 0.9235 * 0.153 = 22,607.28
    expect(result.solePropSeTax).toBe(22607.28);
    // S-Corp FICA: 75,000 * 0.153 = 11,475
    expect(result.sCorpFicaTax).toBe(11475);
    expect(result.grossFicaTaxSavings).toBe(11132.28);
    expect(result.netAnnualSavings).toBe(8632.28);
    expect(result.isSCorpWorthwhile).toBe(true);
    expect(result.sCorpDistribution).toBe(82500);
  });

  it('shows negative net savings when profit is too low to justify S-Corp admin costs', () => {
    const result = calculateSCorpTaxSavings({
      annualNetProfit: 50_000,
      reasonableSalary: 45_000,
      sCorpAdminCostAnnual: 2_500,
    });

    expect(result.isSCorpWorthwhile).toBe(false);
    expect(result.netAnnualSavings).toBeLessThan(0);
  });

  it('caps S-Corp Social Security FICA at $184,500 in 2026', () => {
    const fica = calculateSCorpFicaTax2026(250_000);
    const expected = Number((184_500 * 0.124 + 250_000 * 0.029).toFixed(2));
    expect(fica).toBe(expected);
  });

  it('rejects negative profit or admin cost in Zod schema', () => {
    expect(() =>
      SCorpTaxSavingsInputSchema.parse({ annualNetProfit: -1000 })
    ).toThrow();
    expect(() =>
      SCorpTaxSavingsInputSchema.parse({ sCorpAdminCostAnnual: -100 })
    ).toThrow();
  });
});
