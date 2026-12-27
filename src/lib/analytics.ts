declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export type TrackingEventName =
  | 'calculator_start'
  | 'tool_selected'
  | 'result_view'
  | 'affiliate_click'
  | 'email_submit'
  | 'savings_calculated'
  | 'affiliate_link_clicked'
  | 'pdf_lead_captured'
  | 'template_copy_requested'
  | 'template_cta_click'
  | 'template_sheet_preview_click'
  | 'template_sheet_copy_click';

export const AFFILIATE_VALUE_MAP: Record<string, number> = {
  bonsai: 15,
  make: 8,
  systeme: 25,
  kit: 25,
  keeper: 15,
  wise: 15,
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

export function trackCalculatorStart(toolName: string, placementSubId?: string): void {
  pushTrackingEvent('calculator_start', {
    tool_name: toolName,
    ...(placementSubId ? { subid: placementSubId } : {}),
  });
}

export function trackToolSelected(
  toolId: string,
  selectedCount: number,
  placementSubId: string,
  isCustom = false,
  selectedTools?: string[],
  options?: {
    toolName?: string;
    currentStackMonthly?: number;
  }
): void {
  pushTrackingEvent('tool_selected', {
    tool_id: toolId,
    tool_name: options?.toolName ?? toolId,
    tool_count: selectedCount,
    selected_count: selectedCount,
    selected_tool_count: selectedCount,
    ...(options?.currentStackMonthly !== undefined
      ? { current_stack_monthly: options.currentStackMonthly }
      : {}),
    ...(selectedTools ? { selected_tools: selectedTools.join(',') } : {}),
    is_custom: isCustom,
    subid: placementSubId,
    value: 1,
  });
}

export function trackResultView(params: {
  currentStackMonthly: number;
  leanStackMonthly: number;
  cashSavingsMonthly: number;
  overlapCount: number;
  placementSubId?: string;
}): void {
  pushTrackingEvent('result_view', {
    current_stack_monthly: params.currentStackMonthly,
    lean_stack_monthly: params.leanStackMonthly,
    cash_savings_monthly: params.cashSavingsMonthly,
    overlap_count: params.overlapCount,
    ...(params.placementSubId ? { subid: params.placementSubId } : {}),
  });
}

export function trackSavingsCalculated(params: {
  annualSoftwareSavings: number;
  selectedToolCount: number;
  placementSubId: string;
}): void {
  const { annualSoftwareSavings, selectedToolCount, placementSubId } = params;
  pushTrackingEvent('savings_calculated', {
    annual_savings: annualSoftwareSavings,
    tool_count: selectedToolCount,
    subid: placementSubId,
    value: annualSoftwareSavings > 0 ? 2 : 0.5,
  });
}

export function trackAffiliateClick(
  slug: string,
  placementSubId: string,
  context?: {
    placement?: 'recommendation_card' | 'sticky_cta';
    overlapCount?: number;
    cashSavingsMonthly?: number;
  }
): void {
  if (context?.placement) {
    pushTrackingEvent('affiliate_click', {
      partner: slug,
      placement: context.placement,
      overlap_count: context.overlapCount ?? 0,
      cash_savings_monthly: context.cashSavingsMonthly ?? 0,
      subid: placementSubId,
      value: AFFILIATE_VALUE_MAP[slug] ?? 10,
    });
  }

  pushTrackingEvent('affiliate_link_clicked', {
    tool_slug: slug,
    subid: placementSubId,
    value: AFFILIATE_VALUE_MAP[slug] ?? 10,
  });
}

export function trackEmailSubmit(placement: string): void {
  pushTrackingEvent('email_submit', {
    placement,
  });
}
