'use client';

import React, { useMemo, useState } from 'react';
import {
  calculateQuarterlyTax2026,
  ESTIMATED_TAX_THRESHOLD_USD,
  FORM_1099_NEC_THRESHOLD_2026,
  QUARTERLY_DEADLINES_2026,
} from '@/lib/tools/quarterly-tax-2026';
import { formatUSD } from '@/lib/tools-shared';

export default function QuarterlyTax2026Tool() {
  const [projectedGrossRevenue2026, setProjectedGrossRevenue2026] = useState<number>(110000);
  const [scheduleCDeductions, setScheduleCDeductions] = useState<number>(14000);
  const [federalTaxBracketPercent, setFederalTaxBracketPercent] = useState<22 | 24 | 32>(24);

  const result = useMemo(
    () =>
      calculateQuarterlyTax2026({
        projectedGrossRevenue2026,
        scheduleCDeductions,
        federalTaxBracketPercent,
      }),
    [projectedGrossRevenue2026, scheduleCDeductions, federalTaxBracketPercent]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">
              1. 2026 Projected 1099 Revenue &amp; Schedule C Expenses
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Calculates 15.3% self-employment tax (12.4% Social Security capped at $184,500 + 2.9%
              Medicare uncapped) on 92.35% of net Schedule C income, minus the 50% SE tax
              deduction.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="gross-rev-2026"
                className="block text-sm font-semibold text-[var(--color-primary-navy)]"
              >
                Projected 2026 Gross Revenue ($)
              </label>
              <input
                id="gross-rev-2026"
                type="number"
                min={0}
                max={5000000}
                step={2500}
                value={projectedGrossRevenue2026}
                onChange={(e) =>
                  setProjectedGrossRevenue2026(
                    Math.max(0, Math.min(5000000, Number(e.target.value) || 0))
                  )
                }
                className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
              />
            </div>

            <div>
              <label
                htmlFor="sched-c-deductions"
                className="block text-sm font-semibold text-[var(--color-primary-navy)]"
              >
                Schedule C Deductions Incl. SaaS ($)
              </label>
              <input
                id="sched-c-deductions"
                type="number"
                min={0}
                max={5000000}
                step={500}
                value={scheduleCDeductions}
                onChange={(e) =>
                  setScheduleCDeductions(
                    Math.max(0, Math.min(5000000, Number(e.target.value) || 0))
                  )
                }
                className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-[var(--color-primary-navy)]">
                Estimated Federal Income Tax Rate
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Federal tax bracket">
                {([22, 24, 32] as const).map((bracket) => (
                  <button
                    key={bracket}
                    type="button"
                    aria-pressed={federalTaxBracketPercent === bracket}
                    onClick={() => setFederalTaxBracketPercent(bracket)}
                    className={`rounded-[8px] border py-2 font-mono text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] ${
                      federalTaxBracketPercent === bracket
                        ? 'border-[var(--color-primary-navy)] bg-[var(--color-primary-navy)] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-[var(--color-accent-gold-hover)]'
                    }`}
                  >
                    {bracket}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[8px] border border-slate-200 bg-[var(--bg-canvas)] p-4 text-xs leading-relaxed text-slate-700">
            <p className="font-bold text-[var(--color-primary-navy)]">2026 IRS Threshold Reminders</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>
                <strong>Quarterly Payment Threshold:</strong> Generally required if you expect to owe{' '}
                <strong className="font-mono">{formatUSD(ESTIMATED_TAX_THRESHOLD_USD)}+</strong> in
                annual tax (Form 1040-ES).
              </li>
              <li>
                <strong>2026 Form 1099-NEC Threshold:</strong> Clients issue 1099-NEC forms at{' '}
                <strong className="font-mono">{formatUSD(FORM_1099_NEC_THRESHOLD_2026)}+</strong>{' '}
                paid in 2026 (note: all business net income â‰¥ $400 remains taxable regardless of
                1099-NEC receipt).
              </li>
            </ul>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-[12px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] p-6 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-savings)]">
              2026 Quarterly Payment Estimate
            </span>

            <div className="mt-4">
              <p className="text-sm font-medium text-slate-700">Estimated Quarterly Payment</p>
              <p className="font-mono text-4xl font-extrabold tracking-tight tabular-nums text-[var(--color-primary-navy)]">
                {formatUSD(result.quarterlyEstimatedPayment, 2)}
                <span className="text-base font-normal text-slate-600">/quarter</span>
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {result.isQuarterlyPaymentRequired
                  ? `Required (annual tax exceeds $1,000 threshold) â€¢ Effective rate: ${result.effectiveCombinedTaxRatePercent}%`
                  : 'Below $1,000 IRS quarterly payment threshold'}
              </p>
            </div>

            <div className="mt-5 space-y-2 rounded-[8px] border border-[var(--color-accent-gold)] bg-white/90 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Net Schedule C Profit</span>
                <span className="font-mono font-bold tabular-nums text-[var(--color-primary-navy)]">
                  {formatUSD(result.netScheduleCIncome, 2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">
                  2026 SE Tax (15.3%){result.isSocialSecurityCapped ? ' [SS Capped]' : ''}
                </span>
                <span className="font-mono font-semibold tabular-nums text-[var(--color-bloat)]">
                  {formatUSD(result.selfEmploymentTax, 2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">50% SE Tax Deduction</span>
                <span className="font-mono font-semibold tabular-nums text-[var(--color-savings)]">
                  -{formatUSD(result.halfSeTaxDeduction, 2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">
                  Est. Federal Income Tax ({federalTaxBracketPercent}%)
                </span>
                <span className="font-mono font-semibold tabular-nums text-[var(--color-bloat)]">
                  {formatUSD(result.estimatedFederalIncomeTax, 2)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[var(--color-primary-navy)]">
                <span>Total 2026 Estimated Tax</span>
                <span className="font-mono tabular-nums">
                  {formatUSD(result.totalEstimatedAnnualTax, 2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[12px] border border-slate-200 bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-[var(--bg-canvas)] text-xs font-bold uppercase tracking-wider text-slate-600">
              <th className="px-5 py-3.5">Installment</th>
              <th className="px-5 py-3.5">Income Period</th>
              <th className="px-5 py-3.5">IRS Due Date</th>
              <th className="px-5 py-3.5 text-right">Est. Payment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {QUARTERLY_DEADLINES_2026.map((q) => (
              <tr key={q.quarter}>
                <td className="px-5 py-3.5 font-mono font-bold text-[var(--color-primary-navy)]">{q.quarter}</td>
                <td className="px-5 py-3.5 text-slate-600">{q.period}</td>
                <td className="px-5 py-3.5 font-semibold text-[var(--color-primary-navy)]">{q.dueDate}</td>
                <td className="px-5 py-3.5 text-right font-mono font-bold tabular-nums text-[var(--color-savings)]">
                  {formatUSD(result.quarterlyEstimatedPayment, 2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
