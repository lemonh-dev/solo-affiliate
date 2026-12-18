declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export type TrackingEventName =
  | 'tool_selected'
  | 'savings_calculated'
  | 'affiliate_link_clicked'
  | 'pdf_lead_captured';

export const AFFILIATE_VALUE_MAP: Record<string, number> = {
  bonsai: 15,
  make: 8,
  systeme: 25,
  kit: 25,
  keeper: 15,
};

function generateEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function pushTrackingEvent(
  event: TrackingEventName,
  params: Record<string, unknown> = {}
): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event,
    event_id: generateEventId(),
    currency: 'USD',
    ...params,
  });
}

export function trackToolSelected(
  toolId: string,
  selectedCount: number,
  placementSubId: string,
  isCustom = false,
  selectedTools?: string[]
): void {
  pushTrackingEvent('tool_selected', {
    tool_id: toolId,
    tool_count: selectedCount,
    selected_count: selectedCount,
    ...(selectedTools ? { selected_tools: selectedTools.join(',') } : {}),
    is_custom: isCustom,
    subid: placementSubId,
    value: 1,
  });
}

export function trackSavingsCalculated(params: {
  annualSoftwareSavings: number;
  totalFirstYearImpact: number;
  selectedToolCount: number;
  placementSubId: string;
}): void {
  const { annualSoftwareSavings, totalFirstYearImpact, selectedToolCount, placementSubId } =
    params;
  pushTrackingEvent('savings_calculated', {
    annual_savings: annualSoftwareSavings,
    total_first_year_impact: totalFirstYearImpact,
    tool_count: selectedToolCount,
    subid: placementSubId,
    value: annualSoftwareSavings > 0 ? 2 : 0.5,
  });
}

export function trackAffiliateClick(slug: string, placementSubId: string): void {
  pushTrackingEvent('affiliate_link_clicked', {
    tool_slug: slug,
    subid: placementSubId,
    value: AFFILIATE_VALUE_MAP[slug] ?? 10,
  });
}
