import { describe, expect, it } from 'vitest';
import rawPricingData from '@/data/pricing-data.json';
import { SOLOPRENEUR_NICHES } from '@/data/niches';
import { generateStaticParams } from '@/app/stack/[niche]/page';
import { calculateSolopreneurStack } from '../calculator';
import { PricingDataSchema } from '../schema';
import { parseCalculatorStateFromSearchParams } from '../url-state';

const EXPECTED_40_SLUGS = [
  // Phase 1 - Group 1 (12)
  'content-creator',
  'youtuber',
  'short-form-video-creator',
  'faceless-video-creator',
  'podcaster',
  'newsletter-writer',
  'blogger',
  'indie-author',
  'photographer',
  'videographer',
  'musician',
  'course-creator',
  // Phase 1 - Group 2 (10)
  'consultant',
  'business-coach',
  'life-coach',
  'freelance-developer',
  'web-developer',
  'indie-hacker',
  'digital-marketer',
  'seo-consultant',
  'social-media-manager',
  'automation-consultant',
  // Phase 2 - Group 3 (8)
  'freelance-designer',
  'freelance-writer',
  'copywriter',
  'virtual-assistant',
  'bookkeeper',
  'event-planner',
  'tutor',
  'general-1099-freelancer',
  // Phase 2 - Group 4 (10)
  'ecommerce-seller',
  'etsy-seller',
  'real-estate-agent',
  'therapist',
  'private-practice-clinician',
  'notary',
  'loan-signing-agent',
  'trades-contractor',
  'rideshare-driver',
  'delivery-driver',
];

describe('SOLO-STACK-US-001 G05 Verification Suite', () => {
  it('TC-001 & TC-002 & TC-003: consolidates overlapping tools and computes ROI + Tax accurately', () => {
    const res = calculateSolopreneurStack({
      selectedToolIds: ['calendly', 'docusign', 'freshbooks'],
      hourlyRate: 100,
      taxBracketPercent: 24,
    });

    expect(res.currentMonthlyCost).toBe(46);
    expect(res.leanMonthlyCost).toBe(25);
    expect(res.annualSoftwareSavings).toBe(252);
    expect(res.estimatedHoursSavedPerWeek).toBe(2.5);
    expect(res.annualTimeValueSaved).toBe(13000);
    expect(res.estimatedAnnualTaxWriteOff).toBe(72);
    expect(res.totalFirstYearImpact).toBe(13324);
  });

  it('WBS 0.1 Parity: identical tools and 24% bracket produce identical tax write-off and total impact on Home and /stack/[niche]', () => {
    const homeResult = calculateSolopreneurStack({
      selectedToolIds: ['calendly', 'docusign', 'freshbooks'],
      hourlyRate: 75,
      taxBracketPercent: 24,
      placementSubId: 'home_main_calc',
    });

    const courseCreatorResult = calculateSolopreneurStack({
      selectedToolIds: ['calendly', 'docusign', 'freshbooks'],
      hourlyRate: 75,
      taxBracketPercent: 24,
      placementSubId: 'seo_course-creator',
    });

    expect(courseCreatorResult.annualSoftwareSavings).toBe(homeResult.annualSoftwareSavings);
    expect(courseCreatorResult.annualTimeValueSaved).toBe(homeResult.annualTimeValueSaved);
    expect(courseCreatorResult.estimatedAnnualTaxWriteOff).toBe(homeResult.estimatedAnnualTaxWriteOff);
    expect(courseCreatorResult.totalFirstYearImpact).toBe(homeResult.totalFirstYearImpact);
    expect(homeResult.totalFirstYearImpact).toBe(
      Number(
        (
          homeResult.annualSoftwareSavings +
          homeResult.annualTimeValueSaved +
          homeResult.estimatedAnnualTaxWriteOff
        ).toFixed(2)
      )
    );
  });

  it('TC-001 Edge Case: flags when user stack is already lean', () => {
    const res = calculateSolopreneurStack({
      selectedToolIds: ['calendly'],
    });
    expect(res.isAlreadyLean).toBe(true);
    expect(res.annualSoftwareSavings).toBe(0);
  });

  it('TC-004 Security: sanitizes malicious or out-of-bounds URL query parameters', () => {
    const parsed = parseCalculatorStateFromSearchParams(
      '?t=calendly,unknown_tool&r=-500&h=999&tx=99'
    );
    expect(parsed.selectedToolIds).toEqual(['calendly']);
    expect(parsed.hourlyRate).toBe(75);
    expect(parsed.manualHoursSavedOverride).toBeNull();
    expect(parsed.taxBracketPercent).toBe(24);
  });

  it('TC-005 Data Integrity: Zod validates pricing-data.json including all 40 niches', () => {
    const parsed = PricingDataSchema.parse(rawPricingData);
    expect(parsed.niches).toHaveLength(40);
    expect(parsed.leanStacks).toHaveLength(5);

    const slugs = parsed.niches.map((n) => n.slug);
    expect(new Set(slugs).size).toBe(40);
    expect(slugs).toEqual(EXPECTED_40_SLUGS);
  });

  it('TC-006 Programmatic SEO: generateStaticParams generates all 40 /stack/[niche] routes', async () => {
    const params = await generateStaticParams();
    expect(params).toHaveLength(40);
    expect(params.map((p) => p.niche)).toEqual(EXPECTED_40_SLUGS);

    SOLOPRENEUR_NICHES.forEach((niche) => {
      const result = calculateSolopreneurStack({
        selectedToolIds: niche.defaultToolIds,
        hourlyRate: niche.defaultHourlyRate,
        taxBracketPercent: niche.defaultTaxBracketPercent,
        placementSubId: `seo_${niche.slug}`,
      });
      expect(result.recommendedStacks.length).toBeGreaterThan(0);
      expect(result.annualSoftwareSavings).toBeGreaterThan(0);
      expect(result.recommendedStacks.every((s) => s.affiliateUrl.includes(`subid=seo_${niche.slug}`))).toBe(true);
    });
  });
});
