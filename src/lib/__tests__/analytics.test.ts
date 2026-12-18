import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  AFFILIATE_VALUE_MAP,
  pushTrackingEvent,
  trackAffiliateClick,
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

  it('tracks tool_selected, savings_calculated, and pdf_lead_captured events', () => {
    trackToolSelected('calendly', 4, 'calc_main_card', false, ['calendly', 'docusign', 'freshbooks', 'zapier']);
    expect(window.dataLayer![0]).toMatchObject({
      event: 'tool_selected',
      currency: 'USD',
      tool_id: 'calendly',
      tool_count: 4,
      selected_count: 4,
      selected_tools: 'calendly,docusign,freshbooks,zapier',
      is_custom: false,
      subid: 'calc_main_card',
      value: 1,
    });

    trackSavingsCalculated({
      annualSoftwareSavings: 960,
      totalFirstYearImpact: 4500,
      selectedToolCount: 4,
      placementSubId: 'calc_main_card',
    });
    expect(window.dataLayer![1]).toMatchObject({
      event: 'savings_calculated',
      currency: 'USD',
      annual_savings: 960,
      total_first_year_impact: 4500,
      tool_count: 4,
      subid: 'calc_main_card',
      value: 2,
    });

    pushTrackingEvent('pdf_lead_captured', {
      annual_savings: 960,
      recommended_tools: 'bonsai,make',
    });
    expect(window.dataLayer![2]).toMatchObject({
      event: 'pdf_lead_captured',
      currency: 'USD',
      annual_savings: 960,
      recommended_tools: 'bonsai,make',
    });
  });
});
