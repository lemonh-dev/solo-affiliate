'use client';

import React, { useMemo, useState } from 'react';
import { calculateEmailListCost } from '@/lib/tools/email-list-cost';
import { formatUSD } from '@/lib/tools-shared';

const SUBSCRIBER_PRESETS = [1000, 2500, 5000, 10000, 25000] as const;

export default function EmailListCostTool() {
  const [currentSubscribers, setCurrentSubscribers] = useState<number>(1000);
  const [projectedSubscribers, setProjectedSubscribers] = useState<number>(10000);
  const [needsAutomation, setNeedsAutomation] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateEmailListCost({
        currentSubscribers,
        projectedSubscribers,
        needsAutomation,
      }),
    [currentSubscribers, projectedSubscribers, needsAutomation]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">
              1. Subscriber List Size &amp; Automation Needs
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Compare 2026 pricing across Kit, Beehiiv, MailerLite, and Mailchimp as your list
              scales from 1K to 25K+ subscribers.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="current-subs"
                  className="text-sm font-semibold text-[var(--color-primary-navy)]"
                >
                  Current Subscribers
                </label>
                <span className="font-mono text-sm font-bold tabular-nums text-[var(--color-primary-navy)]">
                  {currentSubscribers.toLocaleString('en-US')}
                </span>
              </div>
              <input
                id="current-subs"
                type="range"
                min={500}
                max={25000}
                step={500}
                value={currentSubscribers}
                onChange={(e) => setCurrentSubscribers(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--color-primary-navy)]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SUBSCRIBER_PRESETS.map((preset) => (
                  <button
                    key={`cur-${preset}`}
                    type="button"
                    onClick={() => setCurrentSubscribers(preset)}
                    className={`rounded px-2 py-0.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                      currentSubscribers === preset
                        ? 'bg-[var(--color-primary-navy)] text-white'
                        : 'bg-[#F1F5F9] text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {preset >= 1000 ? `${preset / 1000}K` : preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="projected-subs"
                  className="text-sm font-semibold text-[var(--color-primary-navy)]"
                >
                  12-Month Projected List
                </label>
                <span className="font-mono text-sm font-bold tabular-nums text-[var(--color-savings)]">
                  {projectedSubscribers.toLocaleString('en-US')}
                </span>
              </div>
              <input
                id="projected-subs"
                type="range"
                min={500}
                max={25000}
                step={500}
                value={projectedSubscribers}
                onChange={(e) => setProjectedSubscribers(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--color-savings)]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SUBSCRIBER_PRESETS.map((preset) => (
                  <button
                    key={`proj-${preset}`}
                    type="button"
                    onClick={() => setProjectedSubscribers(preset)}
                    className={`rounded px-2 py-0.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                      projectedSubscribers === preset
                        ? 'bg-[var(--color-savings)] text-white'
                        : 'bg-[#F1F5F9] text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {preset >= 1000 ? `${preset / 1000}K` : preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <p className="text-sm font-semibold text-[var(--color-primary-navy)]">Workflow Requirement</p>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label="Workflow requirement">
              <button
                type="button"
                aria-pressed={!needsAutomation}
                onClick={() => setNeedsAutomation(false)}
                className={`rounded-[8px] border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] ${
                  !needsAutomation
                    ? 'border-[var(--color-primary-navy)] bg-[var(--color-primary-navy)] text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-[var(--color-accent-gold-hover)]'
                }`}
              >
                <p className="text-sm font-bold">Broadcasts Only</p>
                <p
                  className={`mt-0.5 text-xs ${
                    !needsAutomation ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Weekly newsletter sends &amp; simple opt-in forms
                </p>
              </button>
              <button
                type="button"
                aria-pressed={needsAutomation}
                onClick={() => setNeedsAutomation(true)}
                className={`rounded-[8px] border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] ${
                  needsAutomation
                    ? 'border-[var(--color-primary-navy)] bg-[var(--color-primary-navy)] text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-[var(--color-accent-gold-hover)]'
                }`}
              >
                <p className="text-sm font-bold">Email Sequences &amp; Automation</p>
                <p
                  className={`mt-0.5 text-xs ${
                    needsAutomation ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Multi-step welcome funnels, tagging &amp; triggers
                </p>
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-[12px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] p-6 shadow-sm lg:col-span-5">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-savings)]">
            Tier Break-Even Analysis
          </span>
          <div className="mt-4">
            <p className="text-sm font-medium text-slate-700">
              Max Annual Savings vs. Mailchimp Standard
            </p>
            <p className="font-mono text-4xl font-extrabold tracking-tight tabular-nums text-[var(--color-savings)]">
              {formatUSD(result.annualSavingsVsMailchimp)}
              <span className="text-base font-normal text-slate-600">/yr</span>
            </p>
            <p className="mt-1 text-xs text-slate-600">
              At {projectedSubscribers.toLocaleString('en-US')} subscribers (Tier{' '}
              <span className="font-mono font-bold">{result.projectedTier}</span>):{' '}
              <strong className="font-mono text-[var(--color-primary-navy)]">
                {formatUSD(result.cheapestProjectedMonthly)}/mo
              </strong>{' '}
              vs. Mailchimp{' '}
              <span className="font-mono line-through text-[var(--color-bloat)]">
                {formatUSD(result.mailchimpProjectedMonthly)}/mo
              </span>
            </p>
          </div>

          <div className="mt-5 rounded-[8px] border border-[var(--color-accent-gold)] bg-white/90 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary-navy)]">
              Break-Even Insight
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              {result.breakEvenInsight}
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[12px] border border-slate-200 bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-[var(--bg-canvas)] text-xs font-bold uppercase tracking-wider text-slate-600">
              <th className="px-5 py-3.5">Platform &amp; Plan (2026)</th>
              <th className="px-5 py-3.5">Automations</th>
              <th className="px-5 py-3.5 text-right">
                Current ({currentSubscribers.toLocaleString('en-US')})
              </th>
              <th className="px-5 py-3.5 text-right">
                Projected ({projectedSubscribers.toLocaleString('en-US')})
              </th>
              <th className="px-5 py-3.5 text-right">Projected Annual</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {result.comparisons.map((row) => {
              const isWinner = row.id === result.cheapestEligibleId;
              return (
                <tr
                  key={row.id}
                  className={
                    !row.isEligible
                      ? 'bg-slate-50/70 opacity-60'
                      : isWinner
                        ? 'bg-[var(--bg-warm-ivory)]/60'
                        : 'bg-white'
                  }
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--color-primary-navy)]">
                        {row.name} ({row.planName})
                      </span>
                      {isWinner && (
                        <span className="rounded bg-[var(--color-savings)] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          Lowest Cost
                        </span>
                      )}
                      {!row.isEligible && (
                        <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                          Broadcast Only
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{row.notes}</p>
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-slate-700">
                    {row.supportsAutomation ? 'Yes (Full)' : 'Broadcast Only'}
                  </td>
                  <td className="px-5 py-4 text-right font-mono font-semibold tabular-nums text-[var(--color-primary-navy)]">
                    {formatUSD(row.currentMonthlyCost)}/mo
                  </td>
                  <td className="px-5 py-4 text-right font-mono font-bold tabular-nums text-[var(--color-primary-navy)]">
                    {formatUSD(row.projectedMonthlyCost)}/mo
                  </td>
                  <td className="px-5 py-4 text-right font-mono font-bold tabular-nums text-[var(--color-savings)]">
                    {formatUSD(row.projectedAnnualCost)}/yr
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
