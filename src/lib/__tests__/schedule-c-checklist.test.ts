import { describe, expect, it } from 'vitest';
import {
  buildDefaultChecklistState,
  calculateScheduleCChecklist,
  getRecommendedLinesForNiche,
  ScheduleCChecklistInputSchema,
} from '../tools/schedule-c-checklist';

describe('calculateScheduleCChecklist', () => {
  it('applies 50% deduction rule to Schedule C Line 24b Business Meals', () => {
    const items = buildDefaultChecklistState('consultant');
    // Disable everything except line-24b and line-27b
    (Object.keys(items) as Array<keyof typeof items>).forEach((k) => {
      items[k].enabled = false;
    });
    items['line-24b'] = { enabled: true, annualSpend: 1000 };
    items['line-27b'] = { enabled: true, annualSpend: 2000 };

    const result = calculateScheduleCChecklist({
      nicheSlug: 'consultant',
      taxBracketPercent: 24,
      items,
    });

    expect(result.totalGrossSpend).toBe(3000);
    // 1000 * 0.5 + 2000 * 1 = 2500
    expect(result.totalDeductibleAmount).toBe(2500);
    expect(result.estimatedTaxSavings).toBe(600);
    expect(result.enabledLineCount).toBe(2);
  });

  it('pre-selects Line 9 mileage for field-service niches like notary', () => {
    const notaryLines = getRecommendedLinesForNiche('notary');
    expect(notaryLines).toContain('line-9');
    expect(notaryLines).toContain('line-30');
  });

  it('rejects negative annual spend in Zod schema', () => {
    const items = buildDefaultChecklistState('consultant');
    items['line-8'].annualSpend = -50;
    expect(() =>
      ScheduleCChecklistInputSchema.parse({
        nicheSlug: 'consultant',
        taxBracketPercent: 24,
        items,
      })
    ).toThrow();
  });
});
