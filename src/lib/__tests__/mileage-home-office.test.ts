import { describe, expect, it } from 'vitest';
import {
  calculateMileageHomeOffice2026,
  MileageHomeOfficeInputSchema,
} from '../tools/mileage-home-office';

describe('calculateMileageHomeOffice2026', () => {
  it('applies split 2026 IRS mileage rates ($0.725 H1, $0.76 H2) and simplified home office', () => {
    const result = calculateMileageHomeOffice2026({
      milesH1: 4_000,
      milesH2: 4_500,
      homeOfficeSqFt: 180,
      taxBracketPercent: 24,
    });

    // 4000 * 0.725 = 2900; 4500 * 0.76 = 3420 -> total 6320
    expect(result.mileageDeductionH1).toBe(2900);
    expect(result.mileageDeductionH2).toBe(3420);
    expect(result.totalMileageDeductionLine9).toBe(6320);
    // 180 * 5 = 900
    expect(result.homeOfficeDeductionLine30).toBe(900);
    // 6320 + 900 = 7220; 24% = 1732.80
    expect(result.totalScheduleCDeduction).toBe(7220);
    expect(result.estimatedTaxSavings).toBe(1732.8);
  });

  it('caps simplified home office deduction at 300 sq ft ($1,500/yr)', () => {
    const result = calculateMileageHomeOffice2026({
      milesH1: 0,
      milesH2: 0,
      homeOfficeSqFt: 500,
      taxBracketPercent: 22,
    });

    expect(result.cappedHomeOfficeSqFt).toBe(300);
    expect(result.homeOfficeDeductionLine30).toBe(1500);
    expect(result.estimatedTaxSavings).toBe(330);
  });

  it('rejects negative miles or unsupported tax brackets in Zod', () => {
    expect(() =>
      MileageHomeOfficeInputSchema.parse({ milesH1: -10 })
    ).toThrow();
    expect(() =>
      MileageHomeOfficeInputSchema.parse({ taxBracketPercent: 35 })
    ).toThrow();
  });
});
