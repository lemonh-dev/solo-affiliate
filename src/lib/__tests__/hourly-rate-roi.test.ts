import { describe, expect, it } from 'vitest';
import { calculateHourlyRateRoi, HourlyRateRoiInputSchema } from '../tools/hourly-rate-roi';

describe('calculateHourlyRateRoi', () => {
  it('calculates minimum hourly rate and Time ROI accurately for default inputs', () => {
    const result = calculateHourlyRateRoi({
      targetAnnualNetIncome: 100_000,
      vacationWeeksPerYear: 3,
      workHoursPerWeek: 40,
      nonBillablePercent: 25,
      hoursSavedPerWeek: 4,
    });

    // 49 working weeks * 40 hrs * 0.75 = 1470 billable hours
    expect(result.workingWeeksPerYear).toBe(49);
    expect(result.billableHoursPerYear).toBe(1470);
    // 100,000 / 1470 = 68.03
    expect(result.minimumHourlyRate).toBe(68.03);
    // 4 * 52 * 68.03 = 14150.24
    expect(result.reclaimedHoursPerYear).toBe(208);
    expect(result.annualTimeRoi).toBe(14150.24);
  });

  it('uses $75/hr default for Time ROI when target income is 0', () => {
    const result = calculateHourlyRateRoi({
      targetAnnualNetIncome: 0,
      vacationWeeksPerYear: 2,
      workHoursPerWeek: 40,
      nonBillablePercent: 20,
      hoursSavedPerWeek: 5,
    });

    expect(result.minimumHourlyRate).toBe(0);
    expect(result.effectiveHourlyRateForRoi).toBe(75);
    expect(result.annualTimeRoi).toBe(5 * 52 * 75);
  });

  it('supports hourlyRateOverride for Time ROI calculation', () => {
    const result = calculateHourlyRateRoi({
      targetAnnualNetIncome: 80_000,
      hoursSavedPerWeek: 2,
      hourlyRateOverride: 150,
    });

    expect(result.effectiveHourlyRateForRoi).toBe(150);
    expect(result.annualTimeRoi).toBe(2 * 52 * 150);
  });

  it('rejects negative income or out-of-range vacation weeks in Zod schema', () => {
    expect(() =>
      HourlyRateRoiInputSchema.parse({ targetAnnualNetIncome: -500 })
    ).toThrow();
    expect(() =>
      HourlyRateRoiInputSchema.parse({ vacationWeeksPerYear: 52 })
    ).toThrow();
  });
});
