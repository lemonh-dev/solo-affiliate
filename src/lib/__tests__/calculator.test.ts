import { describe, expect, it } from 'vitest';
import rawPricingData from '@/data/pricing-data.json';
import { SOLOPRENEUR_NICHES } from '@/data/niches';
import { generateStaticParams } from '@/app/stack/[niche]/page';
import { calculateSolopreneurStack, getPartnerAffiliateUrl } from '../calculator';
import { buildAffiliateUrl } from '../tools-shared';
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
  it('TC-001 & TC-002 & TC-003: consolidates overlapping tools and computes Cash, Time, and Tax separately', () => {
    const res = calculateSolopreneurStack({
      selectedToolIds: ['calendly', 'docusign', 'freshbooks'],
      hourlyRate: 100,
      taxBracketPercent: 24,
    });

    expect(res.currentMonthlyCost).toBe(46);
    expect(res.leanMonthlyCost).toBe(25);
    expect(res.cashSavingsMonthly).toBe(21);
    expect(res.cashSavingsYearly).toBe(252);
    expect(res.annualSoftwareSavings).toBe(252);
    expect(res.estimatedHoursSavedPerWeek).toBe(2.5);
    expect(res.annualTimeValueSaved).toBe(13000);
    expect(res.estimatedAnnualTaxWriteOff).toBe(72);
    expect('totalFirstYearImpact' in res).toBe(false);
  });

  it('Validation Case: $75.99 -> $37 separates cash savings ($38.99/mo, $467.88/yr), time value ($19,500/yr), and tax effect ($106.56/yr)', () => {
    const res = calculateSolopreneurStack({
      selectedToolIds: ['calendly', 'docusign', 'freshbooks', 'zapier'],
      hourlyRate: 75,
      taxBracketPercent: 24,
    });

    expect(res.currentMonthlyCost).toBe(75.99);
    expect(res.leanMonthlyCost).toBe(37);
    expect(res.leanAnnualCost).toBe(444);
    expect(res.cashSavingsMonthly).toBe(38.99);
    expect(res.cashSavingsYearly).toBe(467.88);
    expect(res.estimatedHoursSavedPerWeek).toBe(5);
    expect(res.annualTimeValueSaved).toBe(19500);
    expect(res.estimatedAnnualTaxWriteOff).toBe(106.56);
    expect(res.overlapCount).toBe(4);
    expect('totalFirstYearImpact' in res).toBe(false);
  });

  it('Edge Case — Zero overlap: excludes optional partners from lean stack total', () => {
    const res = calculateSolopreneurStack({
      selectedToolIds: [],
      customTools: [{ name: 'Notion', monthlyPrice: 15 }],
      hourlyRate: 75,
      taxBracketPercent: 24,
    });

    expect(res.currentMonthlyCost).toBe(15);
    expect(res.leanMonthlyCost).toBe(15);
    expect(res.cashSavingsMonthly).toBe(0);
    expect(res.cashSavingsYearly).toBe(0);
    expect(res.overlapCount).toBe(0);
    expect(res.recommendedStacks).toHaveLength(0);
    expect(res.isAlreadyLean).toBe(true);
  });

  it('Edge Case — 1 overlap with negative savings: reports negative cash difference honestly and excludes optional Make.com', () => {
    const res = calculateSolopreneurStack({
      selectedToolIds: ['calendly'],
    });

    expect(res.currentMonthlyCost).toBe(12);
    expect(res.leanMonthlyCost).toBe(25);
    expect(res.cashSavingsMonthly).toBe(-13);
    expect(res.cashSavingsYearly).toBe(-156);
    expect(res.monthlySoftwareSavings).toBe(0);
    expect(res.annualSoftwareSavings).toBe(0);
    expect(res.overlapCount).toBe(1);
    expect(res.recommendedStacks.map((s) => s.id)).toEqual(['bonsai']);
    expect(res.isAlreadyLean).toBe(true);
  });

  it('Edge Case — 1 overlap with positive savings: HoneyBook ($59) vs Bonsai ($25)', () => {
    const res = calculateSolopreneurStack({
      selectedToolIds: ['honeybook'],
    });

    expect(res.currentMonthlyCost).toBe(59);
    expect(res.leanMonthlyCost).toBe(25);
    expect(res.cashSavingsMonthly).toBe(34);
    expect(res.cashSavingsYearly).toBe(408);
    expect(res.overlapCount).toBe(1);
    expect(res.recommendedStacks.map((s) => s.id)).toEqual(['bonsai']);
    expect(res.isAlreadyLean).toBe(false);
  });

  it('Edge Case — 2+ overlaps with optional automation partner excluded from lean stack total', () => {
    const res = calculateSolopreneurStack({
      selectedToolIds: ['calendly', 'docusign'],
    });

    expect(res.currentMonthlyCost).toBe(27);
    expect(res.leanMonthlyCost).toBe(25);
    expect(res.cashSavingsMonthly).toBe(2);
    expect(res.cashSavingsYearly).toBe(24);
    expect(res.overlapCount).toBe(2);
    expect(res.recommendedStacks.map((s) => s.id)).toEqual(['bonsai']);
  });

  it('Edge Case — Automation only excludes optional Bonsai from lean stack total', () => {
    const res = calculateSolopreneurStack({
      selectedToolIds: ['zapier'],
    });

    expect(res.currentMonthlyCost).toBe(29.99);
    expect(res.leanMonthlyCost).toBe(12);
    expect(res.cashSavingsMonthly).toBe(17.99);
    expect(res.overlapCount).toBe(1);
    expect(res.recommendedStacks.map((s) => s.id)).toEqual(['make']);
  });

  it('WBS 0.1 Parity: identical tools and 24% bracket produce identical figures on Home and /stack/[niche]', () => {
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

    expect(courseCreatorResult.cashSavingsMonthly).toBe(homeResult.cashSavingsMonthly);
    expect(courseCreatorResult.annualSoftwareSavings).toBe(homeResult.annualSoftwareSavings);
    expect(courseCreatorResult.annualTimeValueSaved).toBe(homeResult.annualTimeValueSaved);
    expect(courseCreatorResult.estimatedAnnualTaxWriteOff).toBe(homeResult.estimatedAnnualTaxWriteOff);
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
      expect(
        result.recommendedStacks.every((s) => {
          const expectedParam = s.affiliateSlug === 'systeme' ? 'tk' : 'subid';
          return s.affiliateUrl.includes(`${expectedParam}=seo_${niche.slug}`);
        })
      ).toBe(true);
    });
  });

  it('Affiliate Tracking Params: uses ?tk= for Systeme.io and ?subid= for other partners', () => {
    expect(getPartnerAffiliateUrl('systeme', 'seo_course-creator')).toBe(
      'https://go.solostacklm.com/systeme?tk=seo_course-creator'
    );
    expect(buildAffiliateUrl('systeme', 'tool_creator_net_margin')).toBe(
      'https://go.solostacklm.com/systeme?tk=tool_creator_net_margin'
    );
    expect(getPartnerAffiliateUrl('make', 'home_main_calc')).toBe(
      'https://go.solostacklm.com/make?subid=home_main_calc'
    );
    expect(buildAffiliateUrl('bonsai', 'tool_hourly_roi')).toBe(
      'https://go.solostacklm.com/bonsai?subid=tool_hourly_roi'
    );
  });
});
