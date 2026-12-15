import { z } from 'zod';
import { roundCurrency } from '@/lib/tools-shared';

export const SS_WAGE_BASE_2026 = 184_500;
export const SE_TAXABLE_FACTOR = 0.9235;
export const SS_TAX_RATE = 0.124;
export const MEDICARE_TAX_RATE = 0.029;

export const SalaryToFreelanceInputSchema = z.object({
  desiredW2Salary: z.number().min(0).max(2_000_000).default(90_000),
  monthlyHealthInsurance: z.number().min(0).max(10_000).default(450),
  paidTimeOffDays: z.number().int().min(0).max(120).default(15),
  monthlySoftwareAndGearCost: z.number().min(0).max(20_000).default(200),
  billableHoursPerWeek: z.number().min(5).max(80).default(30),
});

export type SalaryToFreelanceInput = z.infer<typeof SalaryToFreelanceInputSchema>;

export interface SalaryToFreelanceResult {
  desiredW2Salary: number;
  annualHealthInsurance: number;
  annualSoftwareAndGear: number;
  seTaxCompensation: number;
  requiredAnnualGross1099: number;
  workingDaysPerYear: number;
  billableHoursPerYear: number;
  requiredHourlyRate: number;
  requiredDayRate: number;
  equivalentW2Hourly: number;
  freelanceMultiplier: number;
}

export function calculateSelfEmploymentTax2026(netEarnings: number): number {
  if (netEarnings < 400) return 0;
  const taxableBase = netEarnings * SE_TAXABLE_FACTOR;
  const socialSecurityTax = Math.min(taxableBase, SS_WAGE_BASE_2026) * SS_TAX_RATE;
  const medicareTax = taxableBase * MEDICARE_TAX_RATE;
  return roundCurrency(socialSecurityTax + medicareTax);
}

export function calculateSalaryToFreelanceRate(
  rawInput: Partial<SalaryToFreelanceInput>
): SalaryToFreelanceResult {
  const input = SalaryToFreelanceInputSchema.parse(rawInput);

  const annualHealthInsurance = roundCurrency(input.monthlyHealthInsurance * 12);
  const annualSoftwareAndGear = roundCurrency(input.monthlySoftwareAndGearCost * 12);
  const seTaxCompensation = calculateSelfEmploymentTax2026(input.desiredW2Salary);

  const requiredAnnualGross1099 = roundCurrency(
    input.desiredW2Salary +
      seTaxCompensation +
      annualHealthInsurance +
      annualSoftwareAndGear
  );

  const workingDaysPerYear = Math.max(1, 260 - input.paidTimeOffDays);
  const workingWeeks = workingDaysPerYear / 5;
  const billableHoursPerYear = roundCurrency(workingWeeks * input.billableHoursPerWeek);

  const requiredHourlyRate =
    billableHoursPerYear > 0
      ? roundCurrency(requiredAnnualGross1099 / billableHoursPerYear)
      : 0;
  const requiredDayRate = roundCurrency(requiredAnnualGross1099 / workingDaysPerYear);
  const equivalentW2Hourly = roundCurrency(input.desiredW2Salary / 2080);
  const freelanceMultiplier =
    equivalentW2Hourly > 0 ? roundCurrency(requiredHourlyRate / equivalentW2Hourly) : 0;

  return {
    desiredW2Salary: input.desiredW2Salary,
    annualHealthInsurance,
    annualSoftwareAndGear,
    seTaxCompensation,
    requiredAnnualGross1099,
    workingDaysPerYear,
    billableHoursPerYear,
    requiredHourlyRate,
    requiredDayRate,
    equivalentW2Hourly,
    freelanceMultiplier,
  };
}
