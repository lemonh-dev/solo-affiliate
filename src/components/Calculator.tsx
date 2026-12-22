'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { z } from 'zod';
import {
  pushTrackingEvent,
  trackAffiliateClick,
  trackCalculatorStart,
  trackEmailSubmit,
  trackResultView,
  trackSavingsCalculated,
  trackToolSelected,
} from '@/lib/analytics';
import {
  CalculationResult,
  calculateSolopreneurStack,
  getPartnerAffiliateUrl,
  PRICING_DATA,
  RecommendedStackItem,
} from '@/lib/calculator';
import { generateAuditPdfReport } from '@/lib/pdf-export';
import { CalculatorInput } from '@/lib/schema';
import {
  parseCalculatorStateFromSearchParams,
  serializeCalculatorStateToUrl,
} from '@/lib/url-state';

interface CalculatorProps {
  initialToolIds?: string[];
  initialHourlyRate?: number;
  initialTaxBracketPercent?: 22 | 24 | 32;
  placementSubId?: string;
  startInExampleMode?: boolean;
  onOpenEmailGate?: (result: CalculationResult, input: CalculatorInput) => void;
}

const EXAMPLE_TOOL_IDS = ['calendly', 'docusign', 'freshbooks', 'zapier'];
const DEFAULT_KIT_FORM_ID = process.env.NEXT_PUBLIC_KIT_FORM_ID || 'YOUR_KIT_FORM_ID';

const EmailSchema = z.string().trim().email('Please enter a valid email address.');

const formatUSD = (amount: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);

export default function Calculator({
  initialToolIds,
  initialHourlyRate = 75,
  initialTaxBracketPercent = 24,
  placementSubId = 'calc_main_card',
  startInExampleMode = false,
  onOpenEmailGate,
}: CalculatorProps) {
  const defaultTools = useMemo(
    () => (initialToolIds ? initialToolIds : startInExampleMode ? [] : EXAMPLE_TOOL_IDS),
    [initialToolIds, startInExampleMode]
  );

  const [isExampleMode, setIsExampleMode] = useState<boolean>(startInExampleMode);
  const [selectedToolIds, setSelectedToolIds] = useState<string[]>(defaultTools);
  const [customTools, setCustomTools] = useState<Array<{ name: string; monthlyPrice: number }>>([]);
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);

  const [hourlyRate, setHourlyRate] = useState<number>(initialHourlyRate);
  const [manualHoursSavedOverride, setManualHoursSavedOverride] = useState<number | null>(null);
  const [taxBracketPercent, setTaxBracketPercent] = useState<22 | 24 | 32>(initialTaxBracketPercent);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Inline email audit capture state
  const [auditEmail, setAuditEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isEmailFocused, setIsEmailFocused] = useState(false);

  // Mobile sticky CTA visibility
  const [isRecommendationsInView, setIsRecommendationsInView] = useState(false);

  const hasHydratedRef = useRef(false);
  const hadInitialSearchRef = useRef(false);
  const hasStartedCalculatorRef = useRef(false);
  const hasTrackedResultViewRef = useRef(false);
  const lastTrackedSavingsKeyRef = useRef<string | null>(null);

  const firstToolButtonRef = useRef<HTMLButtonElement>(null);
  const resultsSectionRef = useRef<HTMLDivElement>(null);
  const recommendationsSectionRef = useRef<HTMLElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  // Hydrate from URL query params if present
  useEffect(() => {
    if (typeof window === 'undefined' || hasHydratedRef.current) return;
    hasHydratedRef.current = true;
    if (window.location.search) {
      hadInitialSearchRef.current = true;
      const hydrated = parseCalculatorStateFromSearchParams(
        window.location.search,
        defaultTools,
        initialHourlyRate,
        initialTaxBracketPercent
      );
      setSelectedToolIds(hydrated.selectedToolIds);
      setCustomTools(hydrated.customTools);
      setHourlyRate(hydrated.hourlyRate);
      setManualHoursSavedOverride(hydrated.manualHoursSavedOverride);
      setTaxBracketPercent(hydrated.taxBracketPercent);
      if (hydrated.selectedToolIds.length > 0 || hydrated.customTools.length > 0) {
        setIsExampleMode(false);
      }
    }
  }, [defaultTools, initialHourlyRate, initialTaxBracketPercent]);

  const currentInput: CalculatorInput = useMemo(
    () => ({
      selectedToolIds,
      customTools,
      hourlyRate,
      manualHoursSavedOverride,
      taxBracketPercent,
      placementSubId,
    }),
    [
      selectedToolIds,
      customTools,
      hourlyRate,
      manualHoursSavedOverride,
      taxBracketPercent,
      placementSubId,
    ]
  );

  const result: CalculationResult = useMemo(
    () => calculateSolopreneurStack(currentInput),
    [currentInput]
  );

  const exampleInput: CalculatorInput = useMemo(
    () => ({
      selectedToolIds: EXAMPLE_TOOL_IDS,
      customTools: [],
      hourlyRate: 75,
      manualHoursSavedOverride: null,
      taxBracketPercent: 24,
      placementSubId,
    }),
    [placementSubId]
  );

  const exampleResult: CalculationResult = useMemo(
    () => calculateSolopreneurStack(exampleInput),
    [exampleInput]
  );

  const activeDisplayResult = isExampleMode ? exampleResult : result;
  const activeDisplayInput = isExampleMode ? exampleInput : currentInput;

  // Sync URL query params when user modifies state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isDefaultTools =
      selectedToolIds.length === defaultTools.length &&
      selectedToolIds.every((id, index) => id === defaultTools[index]);
    const isAtInitialDefault =
      isDefaultTools &&
      customTools.length === 0 &&
      hourlyRate === initialHourlyRate &&
      manualHoursSavedOverride === null &&
      taxBracketPercent === initialTaxBracketPercent;

    if (isAtInitialDefault && !hadInitialSearchRef.current) {
      if (window.location.search) {
        window.history.replaceState(null, '', window.location.pathname);
      }
      return;
    }

    const nextUrl = serializeCalculatorStateToUrl(window.location.href, currentInput);
    window.history.replaceState(null, '', nextUrl);
  }, [
    currentInput,
    selectedToolIds,
    customTools.length,
    hourlyRate,
    manualHoursSavedOverride,
    taxBracketPercent,
    defaultTools,
    initialHourlyRate,
    initialTaxBracketPercent,
  ]);

  // Track result_view once per session when personalized result first becomes visible
  useEffect(() => {
    if (
      isExampleMode ||
      result.activeTools.length === 0 ||
      hasTrackedResultViewRef.current
    ) {
      return;
    }
    hasTrackedResultViewRef.current = true;
    trackResultView({
      currentStackMonthly: result.currentMonthlyCost,
      leanStackMonthly: result.leanMonthlyCost,
      cashSavingsMonthly: result.cashSavingsMonthly,
      overlapCount: result.overlapCount,
      placementSubId,
    });
  }, [
    isExampleMode,
    result.activeTools.length,
    result.currentMonthlyCost,
    result.leanMonthlyCost,
    result.cashSavingsMonthly,
    result.overlapCount,
    placementSubId,
  ]);

  // Legacy savings_calculated event for existing GTM triggers
  useEffect(() => {
    if (
      isExampleMode ||
      result.activeTools.length === 0 ||
      result.annualSoftwareSavings <= 0
    ) {
      return;
    }
    const trackingKey = `${result.annualSoftwareSavings}|${result.activeTools.length}|${placementSubId}`;
    if (lastTrackedSavingsKeyRef.current === trackingKey) return;

    const timer = window.setTimeout(() => {
      lastTrackedSavingsKeyRef.current = trackingKey;
      trackSavingsCalculated({
        annualSoftwareSavings: result.annualSoftwareSavings,
        selectedToolCount: result.activeTools.length,
        placementSubId,
      });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [
    isExampleMode,
    result.annualSoftwareSavings,
    result.activeTools.length,
    placementSubId,
  ]);

  // Observe recommendations section for mobile sticky CTA visibility
  useEffect(() => {
    const el = recommendationsSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsRecommendationsInView(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const computeCurrentMonthlyTotal = (
    nextToolIds: string[],
    nextCustomTools: Array<{ name: string; monthlyPrice: number }>
  ): number => {
    const knownSum = PRICING_DATA.tools
      .filter((t) => nextToolIds.includes(t.id))
      .reduce((sum, t) => sum + t.monthlyPrice, 0);
    const customSum = nextCustomTools.reduce((sum, c) => sum + c.monthlyPrice, 0);
    return Number((knownSum + customSum).toFixed(2));
  };

  const toggleTool = (toolId: string) => {
    const toolObj = PRICING_DATA.tools.find((t) => t.id === toolId);
    const toolName = toolObj?.name ?? toolId;

    setIsExampleMode(false);
    const isCurrentlySelected = selectedToolIds.includes(toolId);
    const nextToolIds = isCurrentlySelected
      ? selectedToolIds.filter((id) => id !== toolId)
      : [...selectedToolIds, toolId];
    setSelectedToolIds(nextToolIds);

    if (!isCurrentlySelected) {
      if (!hasStartedCalculatorRef.current) {
        hasStartedCalculatorRef.current = true;
        trackCalculatorStart(toolName, placementSubId);
      }

      const nextTotalCount = nextToolIds.length + customTools.length;
      const nextMonthlyTotal = computeCurrentMonthlyTotal(nextToolIds, customTools);
      const selectedTools = [
        ...nextToolIds,
        ...customTools.map((ct) => ct.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')),
      ];
      trackToolSelected(toolId, nextTotalCount, placementSubId, false, selectedTools, {
        toolName,
        currentStackMonthly: nextMonthlyTotal,
      });
    }
  };

  const handleAddCustomTool = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customName.trim();
    const parsedPrice = Number(customPrice);

    if (!trimmedName) {
      setCustomError('Enter a tool name.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > 10000) {
      setCustomError('Enter a valid monthly cost in USD ($0 - $10,000).');
      return;
    }

    setIsExampleMode(false);
    const nextCustomTools = [...customTools, { name: trimmedName, monthlyPrice: parsedPrice }];
    setCustomTools(nextCustomTools);

    if (!hasStartedCalculatorRef.current) {
      hasStartedCalculatorRef.current = true;
      trackCalculatorStart(trimmedName, placementSubId);
    }

    const nextTotalCount = selectedToolIds.length + nextCustomTools.length;
    const nextMonthlyTotal = computeCurrentMonthlyTotal(selectedToolIds, nextCustomTools);
    const customSlug = trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const selectedTools = [
      ...selectedToolIds,
      ...nextCustomTools.map((ct) => ct.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')),
    ];
    trackToolSelected(customSlug, nextTotalCount, placementSubId, true, selectedTools, {
      toolName: trimmedName,
      currentStackMonthly: nextMonthlyTotal,
    });

    setCustomName('');
    setCustomPrice('');
    setCustomError(null);
  };

  const handleRemoveCustomTool = (index: number) => {
    setIsExampleMode(false);
    setCustomTools((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleCopyShareUrl = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = serializeCalculatorStateToUrl(window.location.href, activeDisplayInput);
    await navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const scrollToInputs = () => {
    const el = document.getElementById('calculator-inputs');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => firstToolButtonRef.current?.focus(), 350);
  };

  const scrollToResults = () => {
    resultsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToRecommendations = () => {
    recommendationsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToEmailAudit = () => {
    const el = document.getElementById('email-audit');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => emailInputRef.current?.focus(), 350);
  };

  const handleInlineEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (emailStatus === 'submitting') return;

    if (honeypot) {
      setEmailStatus('success');
      return;
    }

    const parsed = EmailSchema.safeParse(auditEmail);
    if (!parsed.success) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    setEmailStatus('submitting');
    setEmailError(null);

    const shareUrl =
      typeof window !== 'undefined'
        ? serializeCalculatorStateToUrl(window.location.href, activeDisplayInput)
        : 'https://solostacklm.com/';

    try {
      const formData = new FormData();
      formData.append('email_address', parsed.data);
      formData.append('fields[current_stack_monthly]', String(activeDisplayResult.currentMonthlyCost));
      formData.append('fields[lean_stack_monthly]', String(activeDisplayResult.leanMonthlyCost));
      formData.append('fields[cash_savings_monthly]', String(activeDisplayResult.cashSavingsMonthly));
      formData.append(
        'fields[selected_tools]',
        activeDisplayResult.activeTools.map((t) => t.name).join(', ')
      );
      formData.append('fields[stack_annual_savings]', String(activeDisplayResult.annualSoftwareSavings));
      formData.append(
        'fields[recommended_tools]',
        activeDisplayResult.recommendedStacks.map((s) => s.id).join(',')
      );
      formData.append('fields[share_stack_url]', shareUrl);

      if (DEFAULT_KIT_FORM_ID && DEFAULT_KIT_FORM_ID !== 'YOUR_KIT_FORM_ID') {
        const response = await fetch(
          `https://app.kit.com/forms/${DEFAULT_KIT_FORM_ID}/subscriptions`,
          {
            method: 'POST',
            body: formData,
            headers: { Accept: 'application/json' },
          }
        );

        let responsePayload: {
          status?: string;
          errors?: { fields?: string[]; messages?: string[] };
        } | null = null;

        try {
          responsePayload = await response.json();
        } catch {
          // Non-JSON response body
        }

        if (!response.ok || responsePayload?.status === 'failed') {
          const kitErrorDetail =
            responsePayload?.errors?.messages?.[0] || `HTTP ${response.status}`;
          throw new Error(`Subscription request failed (${kitErrorDetail}).`);
        }
      }

      // Never pass email address to analytics
      trackEmailSubmit('inline_audit_form');
      pushTrackingEvent('pdf_lead_captured', {
        annual_savings: activeDisplayResult.annualSoftwareSavings,
        recommended_tools: activeDisplayResult.recommendedStacks.map((s) => s.id).join(','),
      });

      setEmailStatus('success');
    } catch {
      setEmailStatus('error');
      setEmailError('We could not save your request right now. Please try again or download the PDF summary below.');
    }
  };

  const handleDownloadPdf = async () => {
    const shareUrl =
      typeof window !== 'undefined'
        ? serializeCalculatorStateToUrl(window.location.href, activeDisplayInput)
        : 'https://solostacklm.com/';
    await generateAuditPdfReport(activeDisplayResult, activeDisplayInput, shareUrl);
  };

  // Partner card data (using existing constants & overlap mapping)
  const bonsaiBase = PRICING_DATA.leanStacks.find((s) => s.id === 'bonsai')!;
  const makeBase = PRICING_DATA.leanStacks.find((s) => s.id === 'make')!;

  const bonsaiRec = activeDisplayResult.recommendedStacks.find((s) => s.id === 'bonsai');
  const makeRec = activeDisplayResult.recommendedStacks.find((s) => s.id === 'make');
  const otherMatchedRecs: RecommendedStackItem[] = activeDisplayResult.recommendedStacks.filter(
    (s) => s.id !== 'bonsai' && s.id !== 'make'
  );

  const bonsaiAffiliateUrl =
    bonsaiRec?.affiliateUrl ?? getPartnerAffiliateUrl(bonsaiBase.affiliateSlug, placementSubId);
  const makeAffiliateUrl =
    makeRec?.affiliateUrl ?? getPartnerAffiliateUrl(makeBase.affiliateSlug, placementSubId);

  const displayedHoursValue =
    manualHoursSavedOverride !== null
      ? manualHoursSavedOverride
      : activeDisplayResult.estimatedHoursSavedPerWeek;

  const showMobileStickyCta =
    !isExampleMode &&
    result.activeTools.length > 0 &&
    !isRecommendationsInView &&
    !isEmailFocused;

  return (
    <>
      <section
        aria-label="Solopreneur Subscription Bloat Calculator"
        className="mx-auto max-w-6xl px-4 py-8 text-[var(--color-primary-navy)]"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* STEP 1: INPUTS */}
          <div
            id="calculator-inputs"
            className="scroll-mt-6 space-y-6 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm lg:col-span-7"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Step 1 of 2
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-[var(--color-primary-navy)]">
                Select your current software
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Choose every tool you pay for today. Add custom subscriptions if your tool is not listed.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PRICING_DATA.tools.map((tool, index) => {
                const isSelected = selectedToolIds.includes(tool.id);
                return (
                  <button
                    key={tool.id}
                    ref={index === 0 ? firstToolButtonRef : undefined}
                    type="button"
                    role="checkbox"
                    aria-checked={isSelected}
                    onClick={() => toggleTool(tool.id)}
                    className={`flex items-center justify-between rounded-[8px] border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] ${
                      isSelected
                        ? 'border-[var(--color-primary-navy)] bg-[var(--bg-warm-ivory)] font-medium'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--color-accent-gold-hover)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-sm">
                      <span
                        aria-hidden="true"
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-xs ${
                          isSelected
                            ? 'border-[var(--color-primary-navy)] bg-[var(--color-primary-navy)] text-white'
                            : 'border-slate-400 bg-white'
                        }`}
                      >
                        {isSelected ? '✓' : ''}
                      </span>
                      <span>{tool.name}</span>
                    </span>
                    <span className="font-mono text-sm tabular-nums text-slate-700">
                      {formatUSD(tool.monthlyPrice)}/mo
                    </span>
                  </button>
                );
              })}
            </div>

            {customTools.length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Custom subscriptions added
                </p>
                <div className="flex flex-wrap gap-2">
                  {customTools.map((ct, idx) => (
                    <span
                      key={`${ct.name}-${idx}`}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-[#F1F5F9] px-3 py-1 text-xs font-medium"
                    >
                      <span>
                        {ct.name} ({formatUSD(ct.monthlyPrice)}/mo)
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${ct.name}`}
                        onClick={() => handleRemoveCustomTool(idx)}
                        className="rounded text-slate-600 hover:text-[var(--color-bloat)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <form
              onSubmit={handleAddCustomTool}
              className="border-t border-slate-100 pt-4"
              noValidate
            >
              <label
                htmlFor="custom-tool-name"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
              >
                Add another subscription
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  id="custom-tool-name"
                  type="text"
                  placeholder="Tool name"
                  aria-label="Tool name"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="flex-1 rounded-[8px] border border-[var(--border-subtle)] px-3 py-2 text-sm focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-navy)]/30"
                />
                <input
                  id="custom-tool-price"
                  type="number"
                  placeholder="Monthly cost in USD"
                  aria-label="Monthly cost in USD"
                  min="0"
                  max="10000"
                  step="0.01"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  className="w-full rounded-[8px] border border-[var(--border-subtle)] px-3 py-2 font-mono text-sm tabular-nums focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-navy)]/30 sm:w-44"
                />
                <button
                  type="submit"
                  className="rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] focus-visible:ring-offset-2"
                >
                  Add tool
                </button>
              </div>
              {customError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--color-bloat)]">
                  {customError}
                </p>
              )}
            </form>

            {/* TIME & TAX ASSUMPTIONS */}
            <div className="space-y-5 border-t border-slate-200 pt-5">
              <h3 className="text-base font-bold text-[var(--color-primary-navy)]">
                Your time and tax assumptions
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="hourly-rate-slider"
                      className="text-sm font-semibold text-[var(--color-primary-navy)]"
                    >
                      What is your time worth per hour?
                    </label>
                    <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-[var(--color-primary-navy)]">
                      {formatUSD(hourlyRate)}/hr
                    </span>
                  </div>
                  <input
                    id="hourly-rate-slider"
                    type="range"
                    min={25}
                    max={300}
                    step={5}
                    value={hourlyRate}
                    onChange={(e) => {
                      setHourlyRate(Number(e.target.value));
                    }}
                    className="mt-2 w-full accent-[var(--color-primary-navy)]"
                  />
                  <p className="mt-1 text-xs text-slate-600">
                    Use your client rate or the rate you would pay someone to handle admin work.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="hours-saved-slider"
                      className="text-sm font-semibold text-[var(--color-primary-navy)]"
                    >
                      How many admin hours could automation save each week?
                    </label>
                    <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-[var(--color-primary-navy)]">
                      {displayedHoursValue} hrs/wk
                    </span>
                  </div>
                  <input
                    id="hours-saved-slider"
                    type="range"
                    min={0}
                    max={20}
                    step={0.5}
                    value={displayedHoursValue}
                    onChange={(e) => {
                      setManualHoursSavedOverride(Number(e.target.value));
                    }}
                    className="mt-2 w-full accent-[var(--color-primary-navy)]"
                  />
                  <p className="mt-1 text-xs text-slate-600">
                    Be conservative. You can change this estimate at any time.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[var(--color-primary-navy)]">
                  Estimated federal tax bracket
                </label>
                <div className="mt-2 grid max-w-xs grid-cols-3 gap-2" role="group" aria-label="Estimated federal tax bracket">
                  {([22, 24, 32] as const).map((bracket) => (
                    <button
                      key={bracket}
                      type="button"
                      aria-pressed={taxBracketPercent === bracket}
                      onClick={() => setTaxBracketPercent(bracket)}
                      className={`rounded-[8px] border py-1.5 font-mono text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] ${
                        taxBracketPercent === bracket
                          ? 'border-[var(--color-primary-navy)] bg-[var(--color-primary-navy)] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-slate-700 hover:border-[var(--color-accent-gold-hover)]'
                      }`}
                    >
                      {bracket}%
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-slate-600">
                  Used only to estimate the tax value of deductible business software.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={scrollToResults}
                className="w-full rounded-[8px] bg-[var(--color-primary-navy)] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] focus-visible:ring-offset-2 sm:w-auto"
              >
                Show my savings
              </button>
            </div>
          </div>

          {/* STEP 2: RESULTS SUMMARY */}
          <div
            id="audit-results"
            ref={resultsSectionRef}
            aria-live="polite"
            className="scroll-mt-6 space-y-6 lg:col-span-5"
          >
            <div className="rounded-[12px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full border border-[var(--color-accent-gold-hover)] bg-[var(--color-accent-gold)]/30 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[var(--color-primary-navy)]">
                  {isExampleMode ? 'EXAMPLE AUDIT' : 'YOUR AUDIT'}
                </span>
                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="rounded-[8px] border border-[var(--color-accent-gold)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary-navy)] transition-colors hover:bg-[var(--color-accent-gold)]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                >
                  {copiedLink ? '✓ Link Copied' : 'Share Stack URL'}
                </button>
              </div>

              {isExampleMode ? (
                /* DEFAULT EXAMPLE STATE */
                <div className="mt-4 space-y-4">
                  <div>
                    <h2 className="text-xl font-bold text-[var(--color-primary-navy)]">
                      What subscription bloat can look like
                    </h2>
                    <p className="mt-1 text-xs text-slate-600">
                      Example stack: Calendly ($12), DocuSign ($15), FreshBooks ($19), and Zapier ($29.99).
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                      <p className="text-xs font-semibold text-slate-600">Current stack</p>
                      <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--color-primary-navy)]">
                        {formatUSD(exampleResult.currentMonthlyCost)}/mo
                      </p>
                    </div>
                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                      <p className="text-xs font-semibold text-slate-600">Lean stack</p>
                      <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--color-primary-navy)]">
                        {formatUSD(exampleResult.leanMonthlyCost)}/mo
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[8px] border border-[var(--color-savings)]/30 bg-[var(--color-savings-bg)] p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-savings)]">
                      Potential cash savings
                    </p>
                    <p className="mt-1 font-mono text-3xl font-extrabold tabular-nums text-[var(--color-savings)]">
                      {formatUSD(exampleResult.cashSavingsMonthly)}
                      <span className="text-sm font-semibold text-slate-700">/mo</span>
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-700">
                      {formatUSD(exampleResult.cashSavingsYearly)}/yr
                    </p>
                  </div>

                  {/* Separate time value & tax effect in example mode too (never combined!) */}
                  <div className="space-y-2.5 border-t border-[var(--color-accent-gold)]/40 pt-3">
                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-xs font-bold text-[var(--color-primary-navy)]">
                          Optional time value
                        </h3>
                        <span className="font-mono text-sm font-bold tabular-nums text-[var(--color-primary-navy)]">
                          {formatUSD(exampleResult.annualTimeValueSaved)}/yr
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {exampleResult.estimatedHoursSavedPerWeek} hrs/wk × {formatUSD(75)}/hr × 52 weeks.
                        This is not guaranteed income and it is not added to cash savings above.
                      </p>
                    </div>

                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-xs font-bold text-[var(--color-primary-navy)]">
                          Estimated tax effect
                        </h3>
                        <span className="font-mono text-sm font-bold tabular-nums text-[var(--color-primary-navy)]">
                          {formatUSD(exampleResult.estimatedAnnualTaxWriteOff)}/yr
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        24% bracket on {formatUSD(exampleResult.leanAnnualCost)}/yr deductible software,
                        shown separately. It is not added to cash savings.
                      </p>
                    </div>
                  </div>

                  <p className="rounded-[8px] border border-[var(--color-accent-gold)] bg-[var(--bg-card)] px-3 py-2 text-xs font-medium text-slate-700">
                    This is an example. Select your tools above to calculate your own result.
                  </p>

                  <button
                    type="button"
                    onClick={scrollToInputs}
                    className="w-full rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] focus-visible:ring-offset-2"
                  >
                    Calculate my stack
                  </button>
                </div>
              ) : result.activeTools.length === 0 ? (
                /* EMPTY PERSONALIZED STATE */
                <div className="mt-4 space-y-4">
                  <h2 className="text-xl font-bold text-[var(--color-primary-navy)]">
                    Select your tools to see your audit
                  </h2>
                  <p className="text-sm text-slate-700">
                    Choose at least one subscription on the left—or add a custom tool—to calculate
                    your monthly software cost and check for overlapping tools.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={scrollToInputs}
                      className="rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                    >
                      Calculate my stack
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsExampleMode(true)}
                      className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-navy)] hover:border-[var(--color-accent-gold-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                    >
                      See an example
                    </button>
                  </div>
                </div>
              ) : result.cashSavingsMonthly > 0 ? (
                /* PERSONALIZED POSITIVE SAVINGS */
                <div className="mt-4 space-y-4">
                  <h2 className="text-xl font-bold text-[var(--color-primary-navy)]">
                    Your potential cash savings
                  </h2>

                  <div className="rounded-[8px] border border-[var(--color-savings)]/30 bg-[var(--color-savings-bg)] p-4">
                    <p className="font-mono text-3xl font-extrabold tracking-tight tabular-nums text-[var(--color-savings)]">
                      {formatUSD(result.cashSavingsMonthly)}
                      <span className="text-sm font-semibold text-slate-700">/mo</span>
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-700">
                      {formatUSD(result.cashSavingsYearly)}/yr in direct subscription savings
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                      <p className="text-xs font-semibold text-slate-600">Current stack</p>
                      <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--color-primary-navy)]">
                        {formatUSD(result.currentMonthlyCost)}/mo
                      </p>
                    </div>
                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                      <p className="text-xs font-semibold text-slate-600">Lean stack</p>
                      <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--color-primary-navy)]">
                        {formatUSD(result.leanMonthlyCost)}/mo
                      </p>
                    </div>
                  </div>

                  {/* Separate Time Value & Tax Effect */}
                  <div className="space-y-3 border-t border-[var(--color-accent-gold)]/40 pt-4">
                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-sm font-bold text-[var(--color-primary-navy)]">
                          Optional time value
                        </h3>
                        <span className="shrink-0 font-mono text-base font-bold tabular-nums text-[var(--color-primary-navy)]">
                          {formatUSD(result.annualTimeValueSaved)}/yr
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        Based on {result.estimatedHoursSavedPerWeek} hrs/wk × {formatUSD(hourlyRate)}/hr × 52 weeks.
                        This is not guaranteed income and it is not added to your cash savings above.
                      </p>
                    </div>

                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-sm font-bold text-[var(--color-primary-navy)]">
                          Estimated tax effect
                        </h3>
                        <span className="shrink-0 font-mono text-base font-bold tabular-nums text-[var(--color-primary-navy)]">
                          {formatUSD(result.estimatedAnnualTaxWriteOff)}/yr
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {taxBracketPercent}% estimated federal tax bracket on {formatUSD(result.leanAnnualCost)}/yr
                        of deductible business software, shown separately. It is not added to your cash savings.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={scrollToRecommendations}
                      className="w-full rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] focus-visible:ring-offset-2"
                    >
                      See my lean stack
                    </button>
                    <button
                      type="button"
                      onClick={scrollToEmailAudit}
                      className="w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-navy)] transition-colors hover:border-[var(--color-accent-gold-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                    >
                      Email me this audit
                    </button>
                  </div>
                </div>
              ) : (
                /* ZERO OR NEGATIVE CASH SAVINGS */
                <div className="mt-4 space-y-4">
                  <h2 className="text-xl font-bold text-[var(--color-primary-navy)]">
                    A leaner stack may not save you cash yet
                  </h2>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                      <p className="text-xs font-semibold text-slate-600">Current monthly cost</p>
                      <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--color-primary-navy)]">
                        {formatUSD(result.currentMonthlyCost)}/mo
                      </p>
                    </div>
                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                      <p className="text-xs font-semibold text-slate-600">Recommended stack cost</p>
                      <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--color-primary-navy)]">
                        {formatUSD(result.leanMonthlyCost)}/mo
                      </p>
                    </div>
                  </div>

                  {result.cashSavingsMonthly < 0 && (
                    <p className="rounded-[8px] border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">
                      The recommended stack costs{' '}
                      <strong className="font-mono tabular-nums">
                        {formatUSD(Math.abs(result.cashSavingsMonthly))}/mo
                      </strong>{' '}
                      more than your current selection.
                    </p>
                  )}

                  <p className="text-sm leading-relaxed text-slate-700">
                    Switching only makes sense if the added features save you enough time or replace
                    another tool later.
                  </p>

                  {/* Separate Time Value & Tax Effect */}
                  <div className="space-y-3 border-t border-[var(--color-accent-gold)]/40 pt-4">
                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-sm font-bold text-[var(--color-primary-navy)]">
                          Optional time value
                        </h3>
                        <span className="shrink-0 font-mono text-base font-bold tabular-nums text-[var(--color-primary-navy)]">
                          {formatUSD(result.annualTimeValueSaved)}/yr
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        Based on {result.estimatedHoursSavedPerWeek} hrs/wk × {formatUSD(hourlyRate)}/hr × 52 weeks.
                        This is not guaranteed income and it is not added to your cash savings above.
                      </p>
                    </div>

                    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-sm font-bold text-[var(--color-primary-navy)]">
                          Estimated tax effect
                        </h3>
                        <span className="shrink-0 font-mono text-base font-bold tabular-nums text-[var(--color-primary-navy)]">
                          {formatUSD(result.estimatedAnnualTaxWriteOff)}/yr
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {taxBracketPercent}% estimated federal tax bracket on {formatUSD(result.leanAnnualCost)}/yr
                        of deductible business software, shown separately. It is not added to your cash savings.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={scrollToRecommendations}
                    className="w-full rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] focus-visible:ring-offset-2"
                  >
                    Review the recommendation
                  </button>
                </div>
              )}

              <p className="mt-4 text-[11px] leading-relaxed text-slate-600">
                *Estimates are for informational purposes only; consult a qualified CPA. Ordinary
                and necessary business software subscriptions are generally reported on{' '}
                <strong>IRS Schedule C (Form 1040)</strong>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* RECOMMENDATIONS SECTION */}
      <section
        id="lean-stack-recommendations"
        ref={recommendationsSectionRef}
        aria-label="Your recommended lean stack"
        className="mx-auto max-w-6xl scroll-mt-6 px-4 pb-8 text-[var(--color-primary-navy)]"
      >
        <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Step 2 of 2 {isExampleMode ? '• Example Preview' : ''}
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[var(--color-primary-navy)]">
                Your recommended lean stack
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Based on the tools you selected, these are the first places to look for overlap.
              </p>
            </div>
          </div>

          {/* REQUIRED VISIBLE FTC DISCLOSURE BEFORE FIRST PARTNER CTA */}
          <div className="mt-5 rounded-[8px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-4 py-3 text-xs leading-relaxed text-slate-700">
            <p>
              Some links below are partner links. We may earn a commission if you buy through them,
              at no additional cost to you. Prices and plan features can change, so confirm the
              current details before you subscribe.{' '}
              <Link
                href="/terms"
                className="font-semibold text-[var(--color-primary-navy)] underline hover:text-[var(--color-primary-navy-hover)]"
              >
                Read our FTC Disclosure
              </Link>
              .
            </p>
          </div>

          {/* PARTNER CARDS GRID */}
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* PARTNER CARD 1 — BONSAI ESSENTIALS */}
            <article className="flex flex-col justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xs">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                        bonsaiRec && bonsaiRec.overlapCount >= 2
                          ? 'border border-[var(--color-savings)]/30 bg-[var(--color-savings-bg)] text-[var(--color-savings)]'
                          : bonsaiRec && bonsaiRec.overlapCount === 1
                            ? 'border border-[var(--color-accent-gold-hover)] bg-[var(--bg-warm-ivory)] text-[var(--color-primary-navy)]'
                            : 'border border-slate-300 bg-slate-100 text-slate-700'
                      }`}
                    >
                      {bonsaiRec && bonsaiRec.overlapCount >= 2
                        ? 'BEST OVERLAP FOUND'
                        : bonsaiRec && bonsaiRec.overlapCount === 1
                          ? 'WORTH COMPARING'
                          : 'OPTIONAL'}
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-[var(--color-primary-navy)]">
                      {bonsaiBase.name}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] px-2.5 py-1 font-mono text-sm font-bold tabular-nums text-[var(--color-primary-navy)]">
                    {formatUSD(bonsaiBase.monthlyPrice)}/mo
                  </span>
                </div>

                {bonsaiRec && bonsaiRec.overlapCount >= 2 ? (
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <p>
                      Overlaps with:{' '}
                      <strong className="text-[var(--color-primary-navy)]">
                        {bonsaiRec.replacesToolNames.join(', ')}
                      </strong>{' '}
                      (currently{' '}
                      <span className="font-mono font-semibold tabular-nums">
                        {formatUSD(bonsaiRec.replacedToolsMonthlyCost)}/mo
                      </span>
                      ).
                    </p>
                    {bonsaiRec.monthlyNetSavings > 0 && (
                      <p className="font-mono text-sm font-bold tabular-nums text-[var(--color-savings)]">
                        Potential difference: {formatUSD(bonsaiRec.monthlyNetSavings)}/mo
                      </p>
                    )}
                  </div>
                ) : bonsaiRec && bonsaiRec.overlapCount === 1 ? (
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <p>
                      Selected tool:{' '}
                      <strong className="text-[var(--color-primary-navy)]">
                        {bonsaiRec.replacesToolNames[0]}
                      </strong>{' '}
                      (
                      <span className="font-mono font-semibold tabular-nums">
                        {formatUSD(bonsaiRec.replacedToolsMonthlyCost)}/mo
                      </span>
                      ) vs. Bonsai Essentials at{' '}
                      <span className="font-mono font-semibold tabular-nums">
                        {formatUSD(bonsaiBase.monthlyPrice)}/mo
                      </span>
                      .
                    </p>
                    {bonsaiRec.monthlyNetSavings > 0 && (
                      <p className="font-mono text-sm font-bold tabular-nums text-[var(--color-savings)]">
                        Potential difference: {formatUSD(bonsaiRec.monthlyNetSavings)}/mo
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <p>
                      All-in-one scheduling, contracts, and invoicing workspace for solo service
                      businesses.
                    </p>
                    <p className="text-xs text-slate-600">
                      Not included in your lean stack total because none of your selected tools
                      overlap with Bonsai&apos;s categories.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <a
                  href={bonsaiAffiliateUrl}
                  target="_blank"
                  rel="nofollow sponsored noopener"
                  onClick={() =>
                    trackAffiliateClick(bonsaiBase.affiliateSlug, placementSubId, {
                      placement: 'recommendation_card',
                      overlapCount: activeDisplayResult.overlapCount,
                      cashSavingsMonthly: activeDisplayResult.cashSavingsMonthly,
                    })
                  }
                  className="inline-flex w-full items-center justify-center rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] focus-visible:ring-offset-2"
                >
                  {bonsaiRec && bonsaiRec.overlapCount >= 2
                    ? 'See if Bonsai fits your workflow'
                    : bonsaiRec && bonsaiRec.overlapCount === 1
                      ? 'Compare Bonsai with your current tool'
                      : 'View Bonsai plans'}
                </a>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {bonsaiRec && bonsaiRec.overlapCount >= 2
                    ? 'Check current pricing, plan limits, and migration options before switching.'
                    : bonsaiRec && bonsaiRec.overlapCount === 1
                      ? 'Do not switch for features you will not use. Compare the workflow, not just the price.'
                      : 'Optional add-on—only consider it if you need scheduling, contracts, or invoicing later.'}
                </p>
              </div>
            </article>

            {/* PARTNER CARD 2 — MAKE.COM CORE */}
            <article className="flex flex-col justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xs">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                        makeRec
                          ? 'border border-[var(--color-accent-gold-hover)] bg-[var(--bg-warm-ivory)] text-[var(--color-primary-navy)]'
                          : 'border border-slate-300 bg-slate-100 text-slate-700'
                      }`}
                    >
                      {makeRec ? 'AUTOMATION CHECK' : 'OPTIONAL AUTOMATION'}
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-[var(--color-primary-navy)]">
                      {makeBase.name}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] px-2.5 py-1 font-mono text-sm font-bold tabular-nums text-[var(--color-primary-navy)]">
                    {formatUSD(makeBase.monthlyPrice)}/mo
                  </span>
                </div>

                {makeRec ? (
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <p>
                      Current automation tool:{' '}
                      <strong className="text-[var(--color-primary-navy)]">
                        {makeRec.replacesToolNames.join(', ')}
                      </strong>{' '}
                      at{' '}
                      <span className="font-mono font-semibold tabular-nums">
                        {formatUSD(makeRec.replacedToolsMonthlyCost)}/mo
                      </span>
                      .
                    </p>
                    {makeRec.monthlyNetSavings > 0 && (
                      <p className="font-mono text-sm font-bold tabular-nums text-[var(--color-savings)]">
                        Potential difference: {formatUSD(makeRec.monthlyNetSavings)}/mo
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <p>{makeBase.tagline}.</p>
                    <p className="text-xs text-slate-600">
                      Not included in your lean stack total because you did not select an
                      automation tool.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <a
                  href={makeAffiliateUrl}
                  target="_blank"
                  rel="nofollow sponsored noopener"
                  onClick={() =>
                    trackAffiliateClick(makeBase.affiliateSlug, placementSubId, {
                      placement: 'recommendation_card',
                      overlapCount: activeDisplayResult.overlapCount,
                      cashSavingsMonthly: activeDisplayResult.cashSavingsMonthly,
                    })
                  }
                  className="inline-flex w-full items-center justify-center rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] focus-visible:ring-offset-2"
                >
                  {makeRec ? 'Compare Make.com plans' : 'See what Make.com can automate'}
                </a>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {makeRec
                    ? 'A lower monthly price only helps if your workflows fit within the plan limits.'
                    : 'Start with one repeated task. Automate more only after the first workflow saves real time.'}
                </p>
              </div>
            </article>

            {/* ADDITIONAL MATCHED RECOMMENDATIONS (Kit, Systeme.io, Keeper Tax) */}
            {otherMatchedRecs.map((rec) => (
              <article
                key={rec.id}
                className="flex flex-col justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full border border-[var(--color-accent-gold-hover)] bg-[var(--bg-warm-ivory)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[var(--color-primary-navy)]">
                        OVERLAP FOUND
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-[var(--color-primary-navy)]">
                        {rec.name}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] px-2.5 py-1 font-mono text-sm font-bold tabular-nums text-[var(--color-primary-navy)]">
                      {rec.monthlyPrice === 0 ? '$0/mo' : `${formatUSD(rec.monthlyPrice)}/mo`}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <p>{rec.tagline}.</p>
                    <p>
                      Overlaps with:{' '}
                      <strong className="text-[var(--color-primary-navy)]">
                        {rec.replacesToolNames.join(', ')}
                      </strong>{' '}
                      (currently{' '}
                      <span className="font-mono font-semibold tabular-nums">
                        {formatUSD(rec.replacedToolsMonthlyCost)}/mo
                      </span>
                      ).
                    </p>
                    {rec.monthlyNetSavings > 0 && (
                      <p className="font-mono text-sm font-bold tabular-nums text-[var(--color-savings)]">
                        Potential difference: {formatUSD(rec.monthlyNetSavings)}/mo
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <a
                    href={rec.affiliateUrl}
                    target="_blank"
                    rel="nofollow sponsored noopener"
                    onClick={() =>
                      trackAffiliateClick(rec.affiliateSlug, placementSubId, {
                        placement: 'recommendation_card',
                        overlapCount: activeDisplayResult.overlapCount,
                        cashSavingsMonthly: activeDisplayResult.cashSavingsMonthly,
                      })
                    }
                    className="inline-flex w-full items-center justify-center rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] focus-visible:ring-offset-2"
                  >
                    Compare {rec.name.split(' (')[0]} plans
                  </a>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    Confirm current plan limits, transaction fees, and migration steps before switching.
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* INLINE EMAIL AUDIT CAPTURE (AFTER RECOMMENDATIONS) */}
      <section
        id="email-audit"
        aria-label="Email me this audit"
        className="mx-auto max-w-6xl scroll-mt-6 px-4 pb-8 text-[var(--color-primary-navy)]"
      >
        <div className="rounded-[12px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] p-6 shadow-sm sm:p-8">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-xl font-bold text-[var(--color-primary-navy)]">
              Email me this audit
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Save your current stack breakdown ({formatUSD(activeDisplayResult.currentMonthlyCost)}/mo
              vs. {formatUSD(activeDisplayResult.leanMonthlyCost)}/mo) so you can review it later.
            </p>

            {emailStatus === 'success' ? (
              <div
                role="status"
                className="mt-4 rounded-[8px] border border-[var(--color-savings)]/30 bg-[var(--color-savings-bg)] p-4 text-sm text-slate-800"
              >
                <p className="font-bold text-[var(--color-savings)]">
                  Your audit summary has been saved.
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  You have been added to our SoloStackLM audit list with your summary figures.
                  Check your inbox if confirmation or automated delivery is enabled, or download
                  your PDF copy immediately below.
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                  >
                    Download PDF summary
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyShareUrl}
                    className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold text-[var(--color-primary-navy)] hover:border-[var(--color-accent-gold-hover)]"
                  >
                    {copiedLink ? '✓ Link Copied' : 'Copy shareable link'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleInlineEmailSubmit} className="mt-4" noValidate>
                <input
                  type="text"
                  name="company_website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    ref={emailInputRef}
                    id="audit-email-input"
                    type="email"
                    required
                    placeholder="Work email"
                    aria-label="Work email"
                    value={auditEmail}
                    onChange={(e) => {
                      setAuditEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    onFocus={() => setIsEmailFocused(true)}
                    onBlur={() => setIsEmailFocused(false)}
                    className="flex-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-navy)]/30"
                  />
                  <button
                    type="submit"
                    disabled={emailStatus === 'submitting'}
                    className="rounded-[8px] bg-[var(--color-accent-gold)] px-5 py-2.5 text-sm font-bold text-[var(--color-primary-navy)] transition-colors hover:bg-[var(--color-accent-gold-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] focus-visible:ring-offset-2"
                  >
                    {emailStatus === 'submitting' ? 'Saving...' : 'Send my audit'}
                  </button>
                </div>
                {emailError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-[var(--color-bloat)]">
                    {emailError}
                  </p>
                )}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <p>One email with your audit. No spam. Unsubscribe at any time.</p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenEmailGate
                        ? onOpenEmailGate(activeDisplayResult, activeDisplayInput)
                        : handleDownloadPdf()
                    }
                    className="font-semibold text-[var(--color-primary-navy)] underline hover:text-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                  >
                    Export PDF audit
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* MOBILE STICKY CTA */}
      {showMobileStickyCta && (
        <div
          role="region"
          aria-label="Audit quick action"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-lg backdrop-blur-xs md:hidden"
        >
          <div className="mx-auto flex max-w-md items-center justify-between gap-3">
            <div className="min-w-0">
              {result.cashSavingsMonthly > 0 ? (
                <p className="truncate text-sm font-bold text-[var(--color-primary-navy)]">
                  Potential savings:{' '}
                  <span className="font-mono tabular-nums text-[var(--color-savings)]">
                    {formatUSD(result.cashSavingsMonthly)}/mo
                  </span>
                </p>
              ) : (
                <p className="truncate text-sm font-bold text-[var(--color-primary-navy)]">
                  Your audit is ready
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={scrollToRecommendations}
              className="shrink-0 rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
            >
              {result.cashSavingsMonthly > 0 ? 'See lean stack' : 'Review recommendation'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
