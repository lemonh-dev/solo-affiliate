import { describe, expect, it } from 'vitest';
import {
  calculateSalaryToFreelanceRate,
  calculateSelfEmploymentTax2026,
  SalaryToFreelanceInputSchema,
  SS_WAGE_BASE_2026,
} from '../tools/salary-to-freelance';

describe('calculateSalaryToFreelanceRate', () => {
  it('calculates 1099 gross revenue, hourly rate, and day rate for a $90K W-2 salary', () => {
    const result = calculateSalaryToFreelanceRate({
      desiredW2Salary: 90_000,
      monthlyHealthInsurance: 450,
      paidTimeOffDays: 15,
      monthlySoftwareAndGearCost: 200,
      billableHoursPerWeek: 30,
    });

    // SE Tax: 90000 * 0.9235 * 0.153 = 12716.60
    expect(result.seTaxCompensation).toBe(12716.6);
    expect(result.annualHealthInsurance).toBe(5400);
    expect(result.annualSoftwareAndGear).toBe(2400);
    expect(result.requiredAnnualGross1099).toBe(110516.6);
    expect(result.workingDaysPerYear).toBe(245);
    expect(result.billableHoursPerYear).toBe(1470);
    expect(result.requiredHourlyRate).toBe(75.18);
    expect(result.requiredDayRate).toBe(451.09);
  });

  it('caps Social Security portion of SE tax at 2026 wage base $184,500', () => {
    const highSeTax = calculateSelfEmploymentTax2026(300_000);
    const expected = Number(
      (SS_WAGE_BASE_2026 * 0.124 + 300_000 * 0.9235 * 0.029).toFixed(2)
    );
    expect(highSeTax).toBe(expected);
  });

  it('handles $0 salary cleanly without NaN', () => {
    const result = calculateSalaryToFreelanceRate({
      desiredW2Salary: 0,
      monthlyHealthInsurance: 0,
      paidTimeOffDays: 0,
      monthlySoftwareAndGearCost: 0,
      billableHoursPerWeek: 30,
    });

    expect(result.requiredHourlyRate).toBe(0);
    expect(result.freelanceMultiplier).toBe(0);
  });

  it('rejects negative salary or invalid PTO days in Zod', () => {
    expect(() =>
      SalaryToFreelanceInputSchema.parse({ desiredW2Salary: -1000 })
    ).toThrow();
    expect(() =>
      SalaryToFreelanceInputSchema.parse({ paidTimeOffDays: 200 })
    ).toThrow();
  });
});
