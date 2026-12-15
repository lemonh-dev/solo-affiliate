import { describe, expect, it } from 'vitest';
import {
  calculateCreatorNetMargin,
  CreatorNetMarginInputSchema,
} from '../tools/creator-net-margin';

describe('calculateCreatorNetMargin', () => {
  it('separates Schedule C Line 10 payment fees and Line 27b software spend', () => {
    const result = calculateCreatorNetMargin({
      monthlyGrossRevenue: 5_000,
      monthlyTransactions: 50,
      paymentProcessor: 'stripe-paypal',
      monthlySoftwareSpend: 240,
    });

    // 5000 * 0.029 + 50 * 0.30 = 145 + 15 = 160
    expect(result.monthlyPaymentFeesLine10).toBe(160);
    expect(result.monthlySoftwareSpendLine27b).toBe(240);
    expect(result.totalMonthlyOverhead).toBe(400);
    expect(result.monthlyNetProfit).toBe(4600);
    expect(result.netMarginPercent).toBe(92);
    expect(result.leanComparisonSavingsMonthly).toBe(223);
  });

  it('calculates Gumroad 10% platform fee accurately', () => {
    const result = calculateCreatorNetMargin({
      monthlyGrossRevenue: 4_000,
      monthlyTransactions: 100,
      paymentProcessor: 'gumroad',
      monthlySoftwareSpend: 50,
    });

    expect(result.monthlyPaymentFeesLine10).toBe(400);
    expect(result.monthlyNetProfit).toBe(3550);
  });

  it('handles $0 gross revenue without division by zero', () => {
    const result = calculateCreatorNetMargin({
      monthlyGrossRevenue: 0,
      monthlyTransactions: 10,
      paymentProcessor: 'stripe-paypal',
      monthlySoftwareSpend: 100,
    });

    expect(result.monthlyPaymentFeesLine10).toBe(0);
    expect(result.monthlyNetProfit).toBe(-100);
    expect(result.netMarginPercent).toBe(0);
  });

  it('validates invalid processor enum or negative revenue with Zod', () => {
    expect(() =>
      CreatorNetMarginInputSchema.parse({ monthlyGrossRevenue: -100 })
    ).toThrow();
    expect(() =>
      CreatorNetMarginInputSchema.parse({ paymentProcessor: 'unknown' })
    ).toThrow();
  });
});
