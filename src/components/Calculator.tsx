'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  trackAffiliateClick,
  trackSavingsCalculated,
  trackToolSelected,
} from '@/lib/analytics';
import {
  CalculationResult,
  calculateSolopreneurStack,
  PRICING_DATA,
} from '@/lib/calculator';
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
  onOpenEmailGate?: (result: CalculationResult, input: CalculatorInput) => void;
}

const DEFAULT_TOOL_IDS = ['calendly', 'docusign', 'freshbooks', 'zapier'];

const formatUSD = (amount: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);

export default function Calculator({
  initialToolIds = DEFAULT_TOOL_IDS,
  initialHourlyRate = 75,
  initialTaxBracketPercent = 24,
  placementSubId = 'calc_main_card',
  onOpenEmailGate,
}: CalculatorProps) {
  const [selectedToolIds, setSelectedToolIds] = useState<string[]>(initialToolIds);
  const [customTools, setCustomTools] = useState<Array<{ name: string; monthlyPrice: number }>>([]);
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);

  const [hourlyRate, setHourlyRate] = useState<number>(initialHourlyRate);
  const [manualHoursSavedOverride, setManualHoursSavedOverride] = useState<number | null>(null);
  const [taxBracketPercent, setTaxBracketPercent] = useState<22 | 24 | 32>(initialTaxBracketPercent);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const hasHydratedRef = useRef(false);
  const hadInitialSearchRef = useRef(false);
  const hasUserInteractedRef = useRef(false);
  const lastTrackedSavingsKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || hasHydratedRef.current) return;
    hasHydratedRef.current = true;
    if (window.location.search) {
      hadInitialSearchRef.current = true;
      const hydrated = parseCalculatorStateFromSearchParams(
        window.location.search,
        initialToolIds,
        initialHourlyRate,
        initialTaxBracketPercent
      );
      setSelectedToolIds(hydrated.selectedToolIds);
      setCustomTools(hydrated.customTools);
      setHourlyRate(hydrated.hourlyRate);
      setManualHoursSavedOverride(hydrated.manualHoursSavedOverride);
      setTaxBracketPercent(hydrated.taxBracketPercent);
    }
  }, [initialToolIds, initialHourlyRate, initialTaxBracketPercent]);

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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isDefaultTools =
      selectedToolIds.length === initialToolIds.length &&
      selectedToolIds.every((id, index) => id === initialToolIds[index]);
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
    initialToolIds,
    initialHourlyRate,
    initialTaxBracketPercent,
  ]);

  useEffect(() => {
    if (
      !hasUserInteractedRef.current ||
      result.activeTools.length === 0 ||
      result.annualSoftwareSavings <= 0
    ) {
      return;
    }
    const trackingKey = `${result.annualSoftwareSavings}|${result.totalFirstYearImpact}|${result.activeTools.length}|${placementSubId}`;
    if (lastTrackedSavingsKeyRef.current === trackingKey) return;

    const timer = window.setTimeout(() => {
      lastTrackedSavingsKeyRef.current = trackingKey;
      trackSavingsCalculated({
        annualSoftwareSavings: result.annualSoftwareSavings,
        totalFirstYearImpact: result.totalFirstYearImpact,
        selectedToolCount: result.activeTools.length,
        placementSubId,
      });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [
    result.annualSoftwareSavings,
    result.totalFirstYearImpact,
    result.activeTools.length,
    placementSubId,
  ]);

  const toggleTool = (toolId: string) => {
    hasUserInteractedRef.current = true;
    const isCurrentlySelected = selectedToolIds.includes(toolId);
    const nextToolIds = isCurrentlySelected
      ? selectedToolIds.filter((id) => id !== toolId)
      : [...selectedToolIds, toolId];
    setSelectedToolIds(nextToolIds);
    const nextTotalCount = nextToolIds.length + customTools.length;
    if (!isCurrentlySelected && nextTotalCount >= 2) {
      const selectedTools = [
        ...nextToolIds,
        ...customTools.map((ct) => ct.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')),
      ];
      trackToolSelected(toolId, nextTotalCount, placementSubId, false, selectedTools);
    }
  };

  const handleAddCustomTool = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customName.trim();
    const parsedPrice = Number(customPrice);

    if (!trimmedName) {
      setCustomError('Enter a software name.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > 10000) {
      setCustomError('Enter a valid monthly cost ($0 - $10,000).');
      return;
    }

    hasUserInteractedRef.current = true;
    const nextCustomTools = [...customTools, { name: trimmedName, monthlyPrice: parsedPrice }];
    setCustomTools(nextCustomTools);
    const nextTotalCount = selectedToolIds.length + nextCustomTools.length;
    if (nextTotalCount >= 2) {
      const customSlug = trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      const selectedTools = [
        ...selectedToolIds,
        ...nextCustomTools.map((ct) => ct.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')),
      ];
      trackToolSelected(customSlug, nextTotalCount, placementSubId, true, selectedTools);
    }
    setCustomName('');
    setCustomPrice('');
    setCustomError(null);
  };

  const handleRemoveCustomTool = (index: number) => {
    hasUserInteractedRef.current = true;
    setCustomTools((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleCopyShareUrl = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = serializeCalculatorStateToUrl(window.location.href, currentInput);
    await navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <section
      aria-label="Solopreneur Subscription Bloat Calculator"
      className="mx-auto max-w-6xl px-4 py-8 text-[var(--color-primary-navy)]"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm lg:col-span-7">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--color-primary-navy)]">
              1. Select Your Current Software Subscriptions
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Pick the tools you pay for monthly or add custom subscriptions below.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PRICING_DATA.tools.map((tool) => {
              const isSelected = selectedToolIds.includes(tool.id);
              return (
                <button
                  key={tool.id}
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
                      className={`flex h-4 w-4 items-center justify-center rounded border text-xs ${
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
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Custom Tools Added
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
                      className="text-slate-500 hover:text-[var(--color-bloat)] focus-visible:outline-none"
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
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              + Add Custom Subscription
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                placeholder="Tool name (e.g., Notion, Loom)"
                aria-label="Custom software name"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="flex-1 rounded-[8px] border border-[var(--border-subtle)] px-3 py-2 text-sm focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
              />
              <input
                type="number"
                placeholder="$/mo"
                aria-label="Custom software monthly price in USD"
                min="0"
                max="10000"
                step="1"
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                className="w-full rounded-[8px] border border-[var(--border-subtle)] px-3 py-2 font-mono text-sm tabular-nums focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)] sm:w-28"
              />
              <button
                type="submit"
                className="rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
              >
                Add
              </button>
            </div>
            {customError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--color-bloat)]">
                {customError}
              </p>
            )}
          </form>

          <div className="grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="hourly-rate-slider" className="text-sm font-semibold text-[var(--color-primary-navy)]">
                  Your Hourly Rate
                </label>
                <span className="font-mono text-sm font-bold tabular-nums text-[var(--color-primary-navy)]">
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
                  hasUserInteractedRef.current = true;
                  setHourlyRate(Number(e.target.value));
                }}
                className="mt-2 w-full accent-[var(--color-primary-navy)]"
              />
              <p className="mt-1 text-xs text-slate-500">
                Est. admin time saved:{' '}
                <strong className="font-mono tabular-nums text-slate-700">
                  {result.estimatedHoursSavedPerWeek} hrs/wk
                </strong>
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-navy)]">
                Est. US Tax Bracket (Schedule C)
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Tax bracket">
                {([22, 24, 32] as const).map((bracket) => (
                  <button
                    key={bracket}
                    type="button"
                    aria-pressed={taxBracketPercent === bracket}
                    onClick={() => {
                      hasUserInteractedRef.current = true;
                      setTaxBracketPercent(bracket);
                    }}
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
              <p className="mt-1.5 text-xs text-slate-500">
                Est. Tax Write-Off:{' '}
                <strong className="font-mono tabular-nums text-slate-700">
                  +{formatUSD(result.estimatedAnnualTaxWriteOff)}/yr
                </strong>
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-[12px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary-navy)]">
                Annual Subscription Bloat Audit
              </span>
              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="rounded-[8px] border border-[var(--color-accent-gold)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary-navy)] transition-colors hover:bg-[var(--color-accent-gold)]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
              >
                {copiedLink ? '✓ Link Copied!' : 'Share Stack URL'}
              </button>
            </div>

            {result.activeTools.length === 0 ? (
              <p className="mt-4 text-sm text-slate-700">
                Select at least 2 tools on the left to detect overlapping subscriptions and calculate
                your annual savings.
              </p>
            ) : result.isAlreadyLean ? (
              <div className="mt-4">
                <p className="text-lg font-bold text-[var(--color-primary-navy)]">Your stack is already lean!</p>
                <p className="mt-1 text-sm text-slate-700">
                  Current spend: <strong className="font-mono">{formatUSD(result.currentMonthlyCost)}/mo</strong>.
                  You don&apos;t have overlapping subscriptions in our audit rules.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    TOTAL 1ST-YEAR OPTIMIZATION IMPACT
                  </p>
                  <p className="mt-1 font-mono text-4xl font-extrabold tracking-tight tabular-nums text-[var(--color-savings)]">
                    {formatUSD(result.totalFirstYearImpact)}
                    <span className="text-base font-normal text-slate-600"> / yr</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Current: <span className="font-mono line-through text-[var(--color-bloat)]">{formatUSD(result.currentMonthlyCost)}/mo</span>{' '}
                    → Lean Stack: <strong className="font-mono text-[var(--color-primary-navy)]">{formatUSD(result.leanMonthlyCost)}/mo</strong>
                  </p>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-[var(--color-accent-gold)]/40 pt-4">
                  <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5">
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Direct Software Savings</p>
                      <p className="text-[11px] text-slate-500">
                        {formatUSD(result.monthlySoftwareSavings)}/mo subscription reduction
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-base font-bold tabular-nums text-[var(--color-savings)]">
                      {formatUSD(result.annualSoftwareSavings)}/yr
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5">
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Time ROI</p>
                      <p className="text-[11px] text-slate-500">
                        {result.estimatedHoursSavedPerWeek}h/wk reclaimed at {formatUSD(hourlyRate)}/hr
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-base font-bold tabular-nums text-[var(--color-primary-navy)]">
                      +{formatUSD(result.annualTimeValueSaved)}/yr
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5">
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Est. Tax Write-Off</p>
                      <p className="text-[11px] text-slate-500">
                        {taxBracketPercent}% bracket on {formatUSD(result.leanAnnualCost)}/yr lean stack (IRS Schedule C Line 27b)
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-base font-bold tabular-nums text-[var(--color-primary-navy)]">
                      +{formatUSD(result.estimatedAnnualTaxWriteOff)}/yr
                    </p>
                  </div>
                </div>
              </>
            )}

            <p className="mt-3 text-[11px] leading-relaxed text-slate-600">
              *Estimates for informational purposes only; consult a CPA. Ordinary and necessary
              business software subscriptions are generally reported on{' '}
              <strong>IRS Schedule C (Form 1040)</strong> — <strong>Line 27b (Other Expenses)</strong>{' '}
              or <strong>Line 18 (Office Expense)</strong>.
            </p>
          </div>

          {result.recommendedStacks.length > 0 && (
            <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm">
              <h3 className="text-base font-bold text-[var(--color-primary-navy)]">
                Recommended Lean Tech Stack
              </h3>

              <p className="mt-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] px-2.5 py-1.5 text-[11px] italic leading-snug text-slate-700">
                Disclosure: We may earn a commission from partner links below at no additional cost
                to you. See our{' '}
                <Link
                  href="/terms"
                  className="font-semibold text-[var(--color-primary-navy)] underline"
                >
                  Terms &amp; FTC Disclosure
                </Link>
                .
              </p>

              <div className="mt-4 space-y-3">
                {result.recommendedStacks.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-[8px] border border-[var(--border-subtle)] p-3.5 transition-colors hover:border-[var(--color-accent-gold-hover)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[var(--color-primary-navy)]">{rec.name}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{rec.tagline}</p>
                      </div>
                      <span className="shrink-0 rounded border border-[var(--color-accent-gold)]/50 bg-[var(--bg-warm-ivory)] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[var(--color-savings)]">
                        {rec.monthlyPrice === 0 ? '$0 Free' : `${formatUSD(rec.monthlyPrice)}/mo`}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                      <span className="text-[11px] text-slate-500">
                        Replaces: {rec.replacesToolNames.join(', ')}
                      </span>
                      <a
                        href={rec.affiliateUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener"
                        onClick={() => trackAffiliateClick(rec.affiliateSlug, placementSubId)}
                        className="inline-flex items-center rounded-[8px] bg-[var(--color-primary-navy)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                      >
                        {rec.monthlyNetSavings > 0
                          ? `Switch & Save ${formatUSD(rec.monthlyNetSavings)}/mo →`
                          : 'Try Free →'}
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onOpenEmailGate?.(result, currentInput)}
                className="mt-5 w-full rounded-[8px] border border-[var(--color-accent-gold-hover)] bg-[var(--color-accent-gold)] px-4 py-3 text-center text-sm font-bold text-[var(--color-primary-navy)] transition-colors hover:bg-[var(--color-accent-gold-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
              >
                Export Audit Report (PDF) + Free Notion OS
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
