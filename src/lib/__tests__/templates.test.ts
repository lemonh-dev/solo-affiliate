import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getTemplateBySlug, SOLOPRENEUR_TEMPLATES } from '@/data/templates';

describe('SOLOPRENEUR_TEMPLATES data config', () => {
  it('defines exactly 6 live templates with unique slugs and Kit tags', () => {
    expect(SOLOPRENEUR_TEMPLATES).toHaveLength(6);
    expect(SOLOPRENEUR_TEMPLATES.every((t) => t.status === 'live')).toBe(true);

    const slugs = new Set(SOLOPRENEUR_TEMPLATES.map((t) => t.slug));
    const tags = new Set(SOLOPRENEUR_TEMPLATES.map((t) => t.kitTag));
    expect(slugs.size).toBe(6);
    expect(tags.size).toBe(6);
  });

  it('keeps exact live Google Sheets /copy and /preview URLs with zero cross-template mismatch', () => {
    const expected: Record<string, { kitTag: string; sheetId: string; isTaxTemplate: boolean }> = {
      '2027-solo-business-plan': {
        kitTag: 'tpl_biz_plan_2027',
        sheetId: '1rzVL46bSBWGpGfoap_SAOR2FbtOOjB0XLLeTeq6ErUU',
        isTaxTemplate: false,
      },
      'saas-subscription-audit-tracker': {
        kitTag: 'tpl_saas_audit_2027',
        sheetId: '13ngTz8XY8nxPoKDJvNwsBiFNYwogXZFeCBb9T_TrXM4',
        isTaxTemplate: false,
      },
      'schedule-c-expense-mileage-tracker': {
        kitTag: 'tpl_schedule_c_2026',
        sheetId: '1CIA8u6yi52GFERJkOiAU6Rekhlme7hARKcYH3YGR5Xo',
        isTaxTemplate: true,
      },
      'freelancer-quarterly-tax-reserve-tracker': {
        kitTag: 'tpl_tax_reserve_2027',
        sheetId: '10ijF-jiaztQ6LhvOm3mCQWLbZYaoyVSe0el_iq_VJvU',
        isTaxTemplate: true,
      },
      'course-launch-cost-sheet': {
        kitTag: 'tpl_course_launch',
        sheetId: '1QZp9og81wH1HicuwVubhZeWObanffKmTYc6F-xkWix4',
        isTaxTemplate: false,
      },
      'weekly-automation-time-roi-planner': {
        kitTag: 'tpl_automation_roi',
        sheetId: '1OxSPq-2NxNdpBJPsZwfl9rNU1Cl9eS6OZW_8xLXURJU',
        isTaxTemplate: false,
      },
    };

    for (const [slug, spec] of Object.entries(expected)) {
      const tpl = getTemplateBySlug(slug);
      expect(tpl).toBeDefined();
      expect(tpl?.kitTag).toBe(spec.kitTag);
      expect(tpl?.copyUrl).toBe(`https://docs.google.com/spreadsheets/d/${spec.sheetId}/copy`);
      expect(tpl?.previewUrl).toBe(`https://docs.google.com/spreadsheets/d/${spec.sheetId}/preview`);
      expect(tpl?.isTaxTemplate).toBe(spec.isTaxTemplate);
    }
  });

  it('has 3 how-to steps, 3 FAQs, and existing static preview SVGs for every template', () => {
    for (const tpl of SOLOPRENEUR_TEMPLATES) {
      expect(tpl.howToSteps).toHaveLength(3);
      expect(tpl.faqs).toHaveLength(3);
      expect(tpl.tabs.length).toBe(tpl.tabDetails.length);

      const assetPath = path.join(process.cwd(), 'public', tpl.previewImage);
      expect(fs.existsSync(assetPath)).toBe(true);
    }
  });
});
