import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOLOPRENEUR_TEMPLATES } from '@/data/templates';

describe('SOLOPRENEUR_TEMPLATES data config', () => {
  it('defines exactly 6 templates with 3 live and 3 coming_soon', () => {
    expect(SOLOPRENEUR_TEMPLATES).toHaveLength(6);
    const live = SOLOPRENEUR_TEMPLATES.filter((t) => t.status === 'live');
    const comingSoon = SOLOPRENEUR_TEMPLATES.filter((t) => t.status === 'coming_soon');
    expect(live).toHaveLength(3);
    expect(comingSoon).toHaveLength(3);
  });

  it('has unique slugs and kit tags', () => {
    const slugs = new Set(SOLOPRENEUR_TEMPLATES.map((t) => t.slug));
    const tags = new Set(SOLOPRENEUR_TEMPLATES.map((t) => t.kitTag));
    expect(slugs.size).toBe(6);
    expect(tags.size).toBe(6);
  });

  it('keeps exact live Google Sheets /copy URLs and null URLs for coming_soon', () => {
    const bySlug = Object.fromEntries(SOLOPRENEUR_TEMPLATES.map((t) => [t.slug, t]));

    expect(bySlug['freelancer-tax-rate-tracker'].copyUrl).toBe(
      'https://docs.google.com/spreadsheets/d/10ijF-jiaztQ6LhvOm3mCQWLbZYaoyVSe0el_iq_VJvU/copy'
    );
    expect(bySlug['freelancer-tax-rate-tracker'].previewUrl).toBe(
      'https://docs.google.com/spreadsheets/d/10ijF-jiaztQ6LhvOm3mCQWLbZYaoyVSe0el_iq_VJvU/preview'
    );
    expect(bySlug['schedule-c-expense-mileage-2026'].copyUrl).toBe(
      'https://docs.google.com/spreadsheets/d/1CIA8u6yi52GFERJkOiAU6Rekhlme7hARKcYH3YGR5Xo/copy'
    );
    expect(bySlug['schedule-c-expense-mileage-2026'].previewUrl).toBe(
      'https://docs.google.com/spreadsheets/d/1CIA8u6yi52GFERJkOiAU6Rekhlme7hARKcYH3YGR5Xo/preview'
    );
    expect(bySlug['solo-business-plan-2027'].copyUrl).toBe(
      'https://docs.google.com/spreadsheets/d/1rzVL46bSBWGpGfoap_SAOR2FbtOOjB0XLLeTeq6ErUU/copy'
    );
    expect(bySlug['solo-business-plan-2027'].previewUrl).toBe(
      'https://docs.google.com/spreadsheets/d/1rzVL46bSBWGpGfoap_SAOR2FbtOOjB0XLLeTeq6ErUU/preview'
    );

    expect(bySlug['saas-subscription-audit-2027'].copyUrl).toBeNull();
    expect(bySlug['saas-subscription-audit-2027'].previewUrl).toBeNull();
    expect(bySlug['course-launch-budget-tracker'].copyUrl).toBeNull();
    expect(bySlug['course-launch-budget-tracker'].previewUrl).toBeNull();
    expect(bySlug['workflow-automation-roi-audit'].copyUrl).toBeNull();
    expect(bySlug['workflow-automation-roi-audit'].previewUrl).toBeNull();
  });

  it('references existing static preview assets in public/images/templates/', () => {
    for (const tpl of SOLOPRENEUR_TEMPLATES) {
      const assetPath = path.join(process.cwd(), 'public', tpl.previewImage);
      expect(fs.existsSync(assetPath)).toBe(true);
    }
  });
});
