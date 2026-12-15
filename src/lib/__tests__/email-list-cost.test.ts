import { describe, expect, it } from 'vitest';
import {
  calculateEmailListCost,
  EmailListCostInputSchema,
  getSubscriberTierKey,
} from '../tools/email-list-cost';

describe('calculateEmailListCost', () => {
  it('maps subscriber counts to 1K, 10K, and 25K tiers', () => {
    expect(getSubscriberTierKey(0)).toBe('1000');
    expect(getSubscriberTierKey(1000)).toBe('1000');
    expect(getSubscriberTierKey(5000)).toBe('10000');
    expect(getSubscriberTierKey(10000)).toBe('10000');
    expect(getSubscriberTierKey(25000)).toBe('25000');
  });

  it('recommends Kit Free ($0) up to 10K subscribers for broadcast-only creators', () => {
    const result = calculateEmailListCost({
      currentSubscribers: 1000,
      projectedSubscribers: 10000,
      needsAutomation: false,
    });

    expect(result.cheapestEligibleId).toBe('kit-free');
    expect(result.cheapestProjectedMonthly).toBe(0);
    expect(result.mailchimpProjectedMonthly).toBe(135);
    expect(result.annualSavingsVsMailchimp).toBe(135 * 12);
  });

  it('excludes Kit Free when email sequences/automation are required', () => {
    const result = calculateEmailListCost({
      currentSubscribers: 1000,
      projectedSubscribers: 10000,
      needsAutomation: true,
    });

    const kitFree = result.comparisons.find((c) => c.id === 'kit-free');
    expect(kitFree?.isEligible).toBe(false);
    expect(result.cheapestEligibleId).toBe('beehiiv-lite');
    expect(result.cheapestProjectedMonthly).toBe(59);
  });

  it('validates negative subscriber counts with Zod', () => {
    expect(() =>
      EmailListCostInputSchema.parse({ currentSubscribers: -10 })
    ).toThrow();
  });
});
