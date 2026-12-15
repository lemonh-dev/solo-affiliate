import { z } from 'zod';
import { roundCurrency } from '@/lib/tools-shared';

export const IRS_MILEAGE_RATE_2026_H1 = 0.725;
export const IRS_MILEAGE_RATE_2026_H2 = 0.76;
export const SIMPLIFIED_HOME_OFFICE_RATE_PER_SQFT = 5;
export const SIMPLIFIED_HOME_OFFICE_MAX_SQFT = 300;

export const MileageHomeOfficeInputSchema = z.object({
  milesH1: z.number().min(0).max(200_000).default(4_000),
  milesH2: z.number().min(0).max(200_000).default(4_500),
  homeOfficeSqFt: z.number().min(0).max(10_000).default(180),
  taxBracketPercent: z.union([z.literal(22), z.literal(24), z.literal(32)]).default(24),
});

export type MileageHomeOfficeInput = z.infer<typeof MileageHomeOfficeInputSchema>;

export interface MileageHomeOfficeResult {
  totalMiles: number;
  mileageDeductionH1: number;
  mileageDeductionH2: number;
  totalMileageDeductionLine9: number;
  cappedHomeOfficeSqFt: number;
  homeOfficeDeductionLine30: number;
  totalScheduleCDeduction: number;
  estimatedTaxSavings: number;
}

export function calculateMileageHomeOffice2026(
  rawInput: Partial<MileageHomeOfficeInput>
): MileageHomeOfficeResult {
  const input = MileageHomeOfficeInputSchema.parse(rawInput);

  const mileageDeductionH1 = roundCurrency(input.milesH1 * IRS_MILEAGE_RATE_2026_H1);
  const mileageDeductionH2 = roundCurrency(input.milesH2 * IRS_MILEAGE_RATE_2026_H2);
  const totalMileageDeductionLine9 = roundCurrency(mileageDeductionH1 + mileageDeductionH2);

  const cappedHomeOfficeSqFt = Math.min(
    SIMPLIFIED_HOME_OFFICE_MAX_SQFT,
    Math.max(0, input.homeOfficeSqFt)
  );
  const homeOfficeDeductionLine30 = roundCurrency(
    cappedHomeOfficeSqFt * SIMPLIFIED_HOME_OFFICE_RATE_PER_SQFT
  );

  const totalScheduleCDeduction = roundCurrency(
    totalMileageDeductionLine9 + homeOfficeDeductionLine30
  );
  const estimatedTaxSavings = roundCurrency(
    totalScheduleCDeduction * (input.taxBracketPercent / 100)
  );

  return {
    totalMiles: roundCurrency(input.milesH1 + input.milesH2),
    mileageDeductionH1,
    mileageDeductionH2,
    totalMileageDeductionLine9,
    cappedHomeOfficeSqFt,
    homeOfficeDeductionLine30,
    totalScheduleCDeduction,
    estimatedTaxSavings,
  };
}
