import { z } from 'zod';
import { roundCurrency } from '@/lib/tools-shared';

export const HourlyRateRoiInputSchema = z.object({
  targetAnnualNetIncome: z.number().min(0).max(5_000_000).default(100_000),
  vacationWeeksPerYear: z.number().int().min(0).max(51).default(3),
  workHoursPerWeek: z.number().min(1).max(100).default(40),
  nonBillablePercent: z.number().min(0).max(95).default(25),
  hoursSavedPerWeek: z.number().min(0).max(40).default(4),
  hourlyRateOverride: z.number().min(10).max(1000).nullable().default(null),
});

export type HourlyRateRoiInput = z.infer<typeof HourlyRateRoiInputSchema>;

export interface HourlyRateRoiResult {
  workingWeeksPerYear: number;
  totalWorkHoursPerYear: number;
  billableHoursPerYear: number;
  billableHoursPerWeek: number;
  minimumHourlyRate: number;
  effectiveHourlyRateForRoi: number;
  reclaimedHoursPerYear: number;
  annualTimeRoi: number;
  monthlyTimeRoi: number;
}

export const DEFAULT_ROI_HOURLY_RATE = 75;

export function calculateHourlyRateRoi(
  rawInput: Partial<HourlyRateRoiInput>
): HourlyRateRoiResult {
  const input = HourlyRateRoiInputSchema.parse(rawInput);

  const workingWeeksPerYear = Math.max(1, 52 - input.vacationWeeksPerYear);
  const totalWorkHoursPerYear = roundCurrency(workingWeeksPerYear * input.workHoursPerWeek);
  const billableRatio = (100 - input.nonBillablePercent) / 100;
  const billableHoursPerWeek = roundCurrency(input.workHoursPerWeek * billableRatio);
  const billableHoursPerYear = roundCurrency(totalWorkHoursPerYear * billableRatio);

  const minimumHourlyRate =
    billableHoursPerYear > 0
      ? roundCurrency(input.targetAnnualNetIncome / billableHoursPerYear)
      : 0;

  const effectiveHourlyRateForRoi =
    input.hourlyRateOverride !== null
      ? roundCurrency(input.hourlyRateOverride)
      : minimumHourlyRate > 0
        ? minimumHourlyRate
        : DEFAULT_ROI_HOURLY_RATE;

  const reclaimedHoursPerYear = roundCurrency(input.hoursSavedPerWeek * 52);
  const annualTimeRoi = roundCurrency(
    input.hoursSavedPerWeek * 52 * effectiveHourlyRateForRoi
  );
  const monthlyTimeRoi = roundCurrency(annualTimeRoi / 12);

  return {
    workingWeeksPerYear,
    totalWorkHoursPerYear,
    billableHoursPerYear,
    billableHoursPerWeek,
    minimumHourlyRate,
    effectiveHourlyRateForRoi,
    reclaimedHoursPerYear,
    annualTimeRoi,
    monthlyTimeRoi,
  };
}
