import { z } from 'zod';
import { PRICING_DATA } from '@/lib/calculator';
import { EmailPlatformTier } from '@/lib/schema';
import { roundCurrency } from '@/lib/tools-shared';

export const EmailListCostInputSchema = z.object({
  currentSubscribers: z.number().int().min(0).max(100_000).default(1_000),
  projectedSubscribers: z.number().int().min(0).max(100_000).default(10_000),
  needsAutomation: z.boolean().default(false),
});

export type EmailListCostInput = z.infer<typeof EmailListCostInputSchema>;

export type SubscriberTierKey = '1000' | '10000' | '25000';

export interface PlatformCostComparison {
  id: string;
  name: string;
  planName: string;
  supportsAutomation: boolean;
  isEligible: boolean;
  currentMonthlyCost: number;
  projectedMonthlyCost: number;
  projectedAnnualCost: number;
  notes: string;
}

export interface EmailListCostResult {
  currentTier: SubscriberTierKey;
  projectedTier: SubscriberTierKey;
  comparisons: PlatformCostComparison[];
  cheapestEligibleId: string;
  cheapestProjectedMonthly: number;
  mailchimpProjectedMonthly: number;
  annualSavingsVsMailchimp: number;
  breakEvenInsight: string;
}

export function getSubscriberTierKey(subscribers: number): SubscriberTierKey {
  if (subscribers <= 1000) return '1000';
  if (subscribers <= 10000) return '10000';
  return '25000';
}

export function calculateEmailListCost(
  rawInput: Partial<EmailListCostInput>
): EmailListCostResult {
  const input = EmailListCostInputSchema.parse(rawInput);

  const currentTier = getSubscriberTierKey(input.currentSubscribers);
  const projectedTier = getSubscriberTierKey(input.projectedSubscribers);

  const platforms: EmailPlatformTier[] = PRICING_DATA.emailPlatforms;

  const comparisons: PlatformCostComparison[] = platforms.map((p) => {
    const isEligible = !input.needsAutomation || p.supportsAutomation;
    const currentMonthlyCost = p.monthlyPriceByTier[currentTier];
    const projectedMonthlyCost = p.monthlyPriceByTier[projectedTier];
    const projectedAnnualCost = roundCurrency(projectedMonthlyCost * 12);

    return {
      id: p.id,
      name: p.name,
      planName: p.planName,
      supportsAutomation: p.supportsAutomation,
      isEligible,
      currentMonthlyCost,
      projectedMonthlyCost,
      projectedAnnualCost,
      notes: p.notes,
    };
  });

  const eligible = comparisons.filter((c) => c.isEligible);
  const sortedEligible = [...eligible].sort(
    (a, b) => a.projectedMonthlyCost - b.projectedMonthlyCost
  );

  const cheapest = sortedEligible[0] || comparisons[0];
  const mailchimp = comparisons.find((c) => c.id === 'mailchimp-standard');
  const mailchimpProjectedMonthly = mailchimp ? mailchimp.projectedMonthlyCost : 0;
  const annualSavingsVsMailchimp = roundCurrency(
    Math.max(0, mailchimpProjectedMonthly - cheapest.projectedMonthlyCost) * 12
  );

  let breakEvenInsight = '';
  if (!input.needsAutomation && input.projectedSubscribers <= 10000) {
    breakEvenInsight =
      'Under 10,000 subscribers with broadcast-only needs, Kit Newsletter Free costs $0/mo—saving 100% vs. Mailchimp Standard.';
  } else if (input.projectedSubscribers > 10000) {
    breakEvenInsight =
      'Crossing 10,000 subscribers triggers paid tier jumps ($139–$199/mo on Kit/Beehiiv vs. $290/mo on Mailchimp). If you also sell courses/funnels, Systeme.io Startup ($17/mo) caps funnel + email overhead.';
  } else {
    breakEvenInsight =
      'With visual email sequences enabled, MailerLite Comfort ($19–$89/mo) and Kit Creator ($39–$139/mo) beat Mailchimp Standard ($45–$135/mo) while keeping upgrade headroom.';
  }

  return {
    currentTier,
    projectedTier,
    comparisons,
    cheapestEligibleId: cheapest.id,
    cheapestProjectedMonthly: cheapest.projectedMonthlyCost,
    mailchimpProjectedMonthly,
    annualSavingsVsMailchimp,
    breakEvenInsight,
  };
}
