'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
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

  useEffect(() => {
    if (typeof window === 'undefined' || hasHydratedRef.current) return;
    hasHydratedRef.current = true;
    if (window.location.search) {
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
    const nextUrl = serializeCalculatorStateToUrl(window.location.href, currentInput);
    window.history.replaceState(null, '', nextUrl);
  }, [currentInput]);

  const toggleTool = (toolId: string) => {
    setSelectedToolIds((prev) =>
      prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId]
    );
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

    setCustomTools((prev) => [...prev, { name: trimmedName, monthlyPrice: parsedPrice }]);
    setCustomName('');
    setCustomPrice('');
    setCustomError(null);
  };

  const handleRemoveCustomTool = (index: number) => {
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
      className="mx-auto max-w-6xl px-4 py-8 text-[#0F172A]"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#0F172A]">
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
                  className={`flex items-center justify-between rounded-[8px] border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                    isSelected
                      ? 'border-[#0F172A] bg-[#F1F5F9] font-medium'
                      : 'border-slate-200 bg-white hover:border-[#1D4ED8]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm">
                    <span
                      aria-hidden="true"
                      className={`flex h-4 w-4 items-center justify-center rounded border text-xs ${
                        isSelected
                          ? 'border-[#0F172A] bg-[#0F172A] text-white'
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
                      className="text-slate-500 hover:text-[#B91C1C] focus-visible:outline-none"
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
                className="flex-1 rounded-[8px] border border-slate-300 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none focus:ring-1 focus:ring-[#1D4ED8]"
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
                className="w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-1 focus:ring-[#1D4ED8] sm:w-28"
              />
              <button
                type="submit"
                className="rounded-[8px] bg-[#0F172A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                Add
              </button>
            </div>
            {customError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                {customError}
              </p>
            )}
          </form>

          <div className="grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="hourly-rate-slider" className="text-sm font-semibold text-[#0F172A]">
                  Your Hourly Rate
                </label>
                <span className="font-mono text-sm font-bold tabular-nums text-[#1D4ED8]">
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
                onChange={(e) => setHourlyRate(Number(e.target.value))}
                className="mt-2 w-full accent-[#1D4ED8]"
              />
              <p className="mt-1 text-xs text-slate-500">
                Est. admin time saved:{' '}
                <strong className="font-mono tabular-nums text-slate-700">
                  {result.estimatedHoursSavedPerWeek} hrs/wk
                </strong>
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F172A]">
                Est. US Tax Bracket (Schedule C)
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Tax bracket">
                {([22, 24, 32] as const).map((bracket) => (
                  <button
                    key={bracket}
                    type="button"
                    aria-pressed={taxBracketPercent === bracket}
                    onClick={() => setTaxBracketPercent(bracket)}
                    className={`rounded-[8px] border py-1.5 font-mono text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                      taxBracketPercent === bracket
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-[#1D4ED8]'
                    }`}
                  >
                    {bracket}%
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Software write-off value:{' '}
                <strong className="font-mono tabular-nums text-slate-700">
                  {formatUSD(result.estimatedAnnualTaxWriteOff)}/yr
                </strong>
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-[12px] border border-emerald-200 bg-[#ECFDF5] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                Annual Subscription Bloat Audit
              </span>
              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="rounded-[8px] border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#047857] transition-colors hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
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
                <p className="text-lg font-bold text-[#0F172A]">Your stack is already lean!</p>
                <p className="mt-1 text-sm text-slate-700">
                  Current spend: <strong className="font-mono">{formatUSD(result.currentMonthlyCost)}/mo</strong>.
                  You don&apos;t have overlapping subscriptions in our audit rules.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-4">
                  <p className="text-sm font-medium text-slate-700">Direct Software Savings</p>
                  <p className="font-mono text-4xl font-extrabold tracking-tight tabular-nums text-[#047857]">
                    {formatUSD(result.annualSoftwareSavings)}
                    <span className="text-base font-normal text-slate-600">/yr</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Current: <span className="font-mono line-through text-[#B91C1C]">{formatUSD(result.currentMonthlyCost)}/mo</span>{' '}
                    → Lean Stack: <strong className="font-mono text-[#0F172A]">{formatUSD(result.leanMonthlyCost)}/mo</strong>
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-emerald-200/80 pt-4">
                  <div className="rounded-[8px] bg-white/80 p-3">
                    <p className="text-xs text-slate-600">Hourly Rate ROI</p>
                    <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#0F172A]">
                      +{formatUSD(result.annualTimeValueSaved)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {result.estimatedHoursSavedPerWeek}h/wk reclaimed
                    </p>
                  </div>
                  <div className="rounded-[8px] bg-white/80 p-3">
                    <p className="text-xs text-slate-600">Est. Tax Write-Off</p>
                    <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#0F172A]">
                      +{formatUSD(result.estimatedAnnualTaxWriteOff)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      At {taxBracketPercent}% bracket
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-[8px] bg-[#047857] px-4 py-2.5 text-white">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Total 1st-Year Value Impact:</span>
                    <span className="font-mono text-lg font-extrabold tabular-nums">
                      {formatUSD(result.totalFirstYearImpact)}
                    </span>
                  </div>
                </div>
              </>
            )}

            <p className="mt-3 text-[11px] leading-relaxed text-slate-600">
              *Tax write-off estimates are for informational purposes only; consult a licensed CPA
              regarding IRS Schedule C deductions.
            </p>
          </div>

          {result.recommendedStacks.length > 0 && (
            <div className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-[#0F172A]">
                Recommended Lean Tech Stack
              </h3>

              <p className="mt-1.5 rounded bg-[#F1F5F9] px-2.5 py-1.5 text-[11px] leading-snug text-slate-600">
                <strong>FTC Disclosure:</strong> Some links below are affiliate links. If you
                upgrade through them, we may earn a commission at zero extra cost to you.
              </p>

              <div className="mt-4 space-y-3">
                {result.recommendedStacks.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-[8px] border border-slate-200 p-3.5 transition-colors hover:border-slate-300"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">{rec.name}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{rec.tagline}</p>
                      </div>
                      <span className="shrink-0 rounded bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#047857]">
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
                        className="inline-flex items-center rounded-[8px] bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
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
                className="mt-5 w-full rounded-[8px] border-2 border-[#0F172A] bg-white px-4 py-3 text-center text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#F1F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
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
