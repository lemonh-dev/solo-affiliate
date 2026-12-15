import { z } from 'zod';
import { roundCurrency } from '@/lib/tools-shared';

export const PaymentProcessorEnum = z.enum([
  'stripe-paypal',
  'kajabi-payments',
  'kajabi-third-party',
  'gumroad',
]);

export type PaymentProcessor = z.infer<typeof PaymentProcessorEnum>;

export const CreatorNetMarginInputSchema = z.object({
  monthlyGrossRevenue: z.number().min(0).max(1_000_000).default(5_000),
  monthlyTransactions: z.number().int().min(0).max(50_000).default(50),
  paymentProcessor: PaymentProcessorEnum.default('stripe-paypal'),
  monthlySoftwareSpend: z.number().min(0).max(50_000).default(240),
});

export type CreatorNetMarginInput = z.infer<typeof CreatorNetMarginInputSchema>;

export interface CreatorNetMarginResult {
  monthlyGrossRevenue: number;
  monthlyPaymentFeesLine10: number;
  monthlySoftwareSpendLine27b: number;
  totalMonthlyOverhead: number;
  monthlyNetProfit: number;
  netMarginPercent: number;
  feeDragPercent: number;
  saasDragPercent: number;
  annualPaymentFeesLine10: number;
  annualSoftwareSpendLine27b: number;
  leanComparisonSavingsMonthly: number;
}

const PROCESSOR_RATES: Record<
  PaymentProcessor,
  { percentFee: number; perTxFee: number; label: string }
> = {
  'stripe-paypal': {
    percentFee: 0.029,
    perTxFee: 0.3,
    label: 'Stripe / PayPal (2.9% + $0.30)',
  },
  'kajabi-payments': {
    percentFee: 0.029,
    perTxFee: 0.3,
    label: 'Kajabi Payments (2.9% + $0.30)',
  },
  'kajabi-third-party': {
    percentFee: 0.049,
    perTxFee: 0.3,
    label: 'Kajabi + 3rd-Party Gateway (2.9% + 2% + $0.30)',
  },
  gumroad: {
    percentFee: 0.1,
    perTxFee: 0,
    label: 'Gumroad Marketplace (10% Flat Fee)',
  },
};

export const PROCESSOR_OPTIONS = Object.entries(PROCESSOR_RATES).map(([id, cfg]) => ({
  id: id as PaymentProcessor,
  label: cfg.label,
}));

export function calculateCreatorNetMargin(
  rawInput: Partial<CreatorNetMarginInput>
): CreatorNetMarginResult {
  const input = CreatorNetMarginInputSchema.parse(rawInput);
  const rate = PROCESSOR_RATES[input.paymentProcessor];

  const txFee =
    input.monthlyGrossRevenue > 0 ? input.monthlyTransactions * rate.perTxFee : 0;
  const rawPaymentFees = input.monthlyGrossRevenue * rate.percentFee + txFee;
  const monthlyPaymentFeesLine10 = roundCurrency(
    Math.min(input.monthlyGrossRevenue, rawPaymentFees)
  );
  const monthlySoftwareSpendLine27b = roundCurrency(input.monthlySoftwareSpend);
  const totalMonthlyOverhead = roundCurrency(
    monthlyPaymentFeesLine10 + monthlySoftwareSpendLine27b
  );
  const monthlyNetProfit = roundCurrency(
    input.monthlyGrossRevenue - totalMonthlyOverhead
  );

  const netMarginPercent =
    input.monthlyGrossRevenue > 0
      ? roundCurrency((monthlyNetProfit / input.monthlyGrossRevenue) * 100)
      : 0;
  const feeDragPercent =
    input.monthlyGrossRevenue > 0
      ? roundCurrency((monthlyPaymentFeesLine10 / input.monthlyGrossRevenue) * 100)
      : 0;
  const saasDragPercent =
    input.monthlyGrossRevenue > 0
      ? roundCurrency((monthlySoftwareSpendLine27b / input.monthlyGrossRevenue) * 100)
      : 0;

  // Benchmark lean stack: Systeme.io Startup ($17/mo) + standard Stripe (2.9% + $0.30)
  const leanStripeFees =
    input.monthlyGrossRevenue > 0
      ? input.monthlyGrossRevenue * 0.029 + input.monthlyTransactions * 0.3
      : 0;
  const leanOverhead = leanStripeFees + 17;
  const leanComparisonSavingsMonthly = roundCurrency(
    Math.max(0, totalMonthlyOverhead - leanOverhead)
  );

  return {
    monthlyGrossRevenue: input.monthlyGrossRevenue,
    monthlyPaymentFeesLine10,
    monthlySoftwareSpendLine27b,
    totalMonthlyOverhead,
    monthlyNetProfit,
    netMarginPercent,
    feeDragPercent,
    saasDragPercent,
    annualPaymentFeesLine10: roundCurrency(monthlyPaymentFeesLine10 * 12),
    annualSoftwareSpendLine27b: roundCurrency(monthlySoftwareSpendLine27b * 12),
    leanComparisonSavingsMonthly,
  };
}
