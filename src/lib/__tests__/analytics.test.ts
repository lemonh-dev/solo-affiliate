import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  AFFILIATE_VALUE_MAP,
  pushTrackingEvent,
  trackAffiliateClick,
  trackCalculatorStart,
  trackEmailSubmit,
  trackResultView,
  trackSavingsCalculated,
  trackToolSelected,
} from '../analytics';

describe('analytics', () => {
  const originalWindow = globalThis.window;

  beforeEach(() => {
    Object.defineProperty(globalThis, 'window', {
      value: { dataLayer: [] as Array<Record<string, unknown>> },
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'window', {
      value: originalWindow,
      writable: true,
      configurable: true,
    });
  });

  it('pushes structured events with event_id and USD currency to window.dataLayer', () => {
    pushTrackingEvent('tool_selected', { tool_id: 'zapier', value: 1 });

    expect(window.dataLayer).toHaveLength(1);
    const entry = window.dataLayer![0];
    expect(entry.event).toBe('tool_selected');
    expect(entry.currency).toBe('USD');
    expect(typeof entry.event_id).toBe('string');
    expect((entry.event_id as string).length).toBeGreaterThan(0);
    expect(entry.tool_id).toBe('zapier');
    expect(entry.value).toBe(1);
  });

  it('initializes window.dataLayer if it is undefined', () => {
    window.dataLayer = undefined;
    pushTrackingEvent('savings_calculated', { annual_savings: 1200 });

    expect(Array.isArray(window.dataLayer)).toBe(true);
    expect(window.dataLayer).toHaveLength(1);
  });

  it('does not throw when window is undefined (SSR)', () => {
    Object.defineProperty(globalThis, 'window', {
      value: undefined,
      writable: true,
      configurable: true,
    });

    expect(() => trackAffiliateClick('bonsai', 'calc_main_card')).not.toThrow();
  });

  it('tracks affiliate clicks with mapped conversion values and fallback value 10', () => {
    for (const [slug, expectedValue] of Object.entries(AFFILIATE_VALUE_MAP)) {
      trackAffiliateClick(slug, 'calc_main_card');
      const latest = window.dataLayer![window.dataLayer!.length - 1];
      expect(latest).toMatchObject({
        event: 'affiliate_link_clicked',
        currency: 'USD',
        tool_slug: slug,
        subid: 'calc_main_card',
        value: expectedValue,
      });
    }

    trackAffiliateClick('unknown-partner', 'tool_page');
    const fallbackEntry = window.dataLayer![window.dataLayer!.length - 1];
    expect(fallbackEntry).toMatchObject({
      event: 'affiliate_link_clicked',
      currency: 'USD',
      tool_slug: 'unknown-partner',
      subid: 'tool_page',
      value: 10,
    });
  });

  it('tracks calculator_start, tool_selected, result_view, affiliate_click, email_submit, and legacy events without PII', () => {
    trackCalculatorStart('Calendly (Standard)', 'home_main_calc');
    expect(window.dataLayer![0]).toMatchObject({
      event: 'calculator_start',
      tool_name: 'Calendly (Standard)',
      subid: 'home_main_calc',
    });

    trackToolSelected(
      'calendly',
      4,
      'calc_main_card',
      false,
      ['calendly', 'docusign', 'freshbooks', 'zapier'],
      { toolName: 'Calendly (Standard)', currentStackMonthly: 75.99 }
    );
    expect(window.dataLayer![1]).toMatchObject({
      event: 'tool_selected',
      currency: 'USD',
      tool_id: 'calendly',
      tool_name: 'Calendly (Standard)',
      tool_count: 4,
      selected_count: 4,
      selected_tool_count: 4,
      current_stack_monthly: 75.99,
      selected_tools: 'calendly,docusign,freshbooks,zapier',
      is_custom: false,
      subid: 'calc_main_card',
      value: 1,
    });

    trackResultView({
      currentStackMonthly: 75.99,
      leanStackMonthly: 37,
      cashSavingsMonthly: 38.99,
      overlapCount: 4,
      placementSubId: 'home_main_calc',
    });
    expect(window.dataLayer![2]).toMatchObject({
      event: 'result_view',
      current_stack_monthly: 75.99,
      lean_stack_monthly: 37,
      cash_savings_monthly: 38.99,
      overlap_count: 4,
      subid: 'home_main_calc',
    });

    trackAffiliateClick('bonsai', 'home_main_calc', {
      placement: 'recommendation_card',
      overlapCount: 3,
      cashSavingsMonthly: 21,
    });
    expect(window.dataLayer![3]).toMatchObject({
      event: 'affiliate_click',
      partner: 'bonsai',
      placement: 'recommendation_card',
      overlap_count: 3,
      cash_savings_monthly: 21,
    });
    expect(window.dataLayer![4]).toMatchObject({
      event: 'affiliate_link_clicked',
      tool_slug: 'bonsai',
      subid: 'home_main_calc',
      value: 15,
    });

    trackEmailSubmit('inline_audit_form');
    expect(window.dataLayer![5]).toMatchObject({
      event: 'email_submit',
      placement: 'inline_audit_form',
    });
    expect('email' in window.dataLayer![5]).toBe(false);

    trackSavingsCalculated({
      annualSoftwareSavings: 960,
      selectedToolCount: 4,
      placementSubId: 'calc_main_card',
    });
    expect(window.dataLayer![6]).toMatchObject({
      event: 'savings_calculated',
      currency: 'USD',
      annual_savings: 960,
      tool_count: 4,
      subid: 'calc_main_card',
      value: 2,
    });

    pushTrackingEvent('pdf_lead_captured', {
      annual_savings: 960,
      recommended_tools: 'bonsai,make',
    });
    expect(window.dataLayer![7]).toMatchObject({
      event: 'pdf_lead_captured',
      currency: 'USD',
      annual_savings: 960,
      recommended_tools: 'bonsai,make',
    });

    pushTrackingEvent('template_sheet_preview_click', {
      template_slug: 'schedule-c-expense-mileage-tracker',
      kit_tag: 'tpl_schedule_c_2026',
      location: 'detail_page',
    });
    expect(window.dataLayer![8]).toMatchObject({
      event: 'template_sheet_preview_click',
      template_slug: 'schedule-c-expense-mileage-tracker',
      kit_tag: 'tpl_schedule_c_2026',
      location: 'detail_page',
    });

    pushTrackingEvent('template_sheet_copy_click', {
      template_slug: 'schedule-c-expense-mileage-tracker',
      kit_tag: 'tpl_schedule_c_2026',
      location: 'copy_modal',
    });
    expect(window.dataLayer![9]).toMatchObject({
      event: 'template_sheet_copy_click',
      template_slug: 'schedule-c-expense-mileage-tracker',
      kit_tag: 'tpl_schedule_c_2026',
      location: 'copy_modal',
    });
  });
});
