'use client';

import React, { useMemo, useState } from 'react';
import { calculateSCorpTaxSavings } from '@/lib/tools/scorp-tax-savings';
import { formatUSD } from '@/lib/tools-shared';

export default function SCorpTaxSavingsTool() {
  const [annualNetProfit, setAnnualNetProfit] = useState<number>(160000);
  const [reasonableSalary, setReasonableSalary] = useState<number>(75000);
  const [sCorpAdminCostAnnual, setSCorpAdminCostAnnual] = useState<number>(2500);

  const result = useMemo(
    () =>
      calculateSCorpTaxSavings({
        annualNetProfit,
        reasonableSalary,
        sCorpAdminCostAnnual,
      }),
    [annualNetProfit, reasonableSalary, sCorpAdminCostAnnual]
  );

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-6 rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
        <div>
          <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">
            1. Annual Net Profit &amp; S-Corp Salary Split
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Sole Proprietors pay 15.3% SE tax on 92.35% of all net profit (up to the 2026
            $184,500 Social Security cap). An S-Corp pays 15.3% FICA only on your Reasonable W-2
            Salary; remaining owner distributions are exempt from SE tax.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="annual-net-profit"
              className="block text-sm font-semibold text-[var(--color-primary-navy)]"
            >
              Annual Business Net Profit ($)
            </label>
            <input
              id="annual-net-profit"
              type="number"
              min={0}
              max={5000000}
              step={5000}
              value={annualNetProfit}
              onChange={(e) =>
                setAnnualNetProfit(Math.max(0, Math.min(5000000, Number(e.target.value) || 0)))
              }
              className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
            />
          </div>

          <div>
            <label
              htmlFor="reasonable-salary"
              className="block text-sm font-semibold text-[var(--color-primary-navy)]"
            >
              S-Corp Reasonable W-2 Salary ($)
            </label>
            <input
              id="reasonable-salary"
              type="number"
              min={0}
              max={5000000}
              step={2500}
              value={reasonableSalary}
              onChange={(e) =>
                setReasonableSalary(Math.max(0, Math.min(5000000, Number(e.target.value) || 0)))
              }
              className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
            />
            <p className="mt-1 text-xs text-slate-500">
              Must reflect IRS fair market pay for your role.
            </p>
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="scorp-admin"
                className="text-sm font-semibold text-[var(--color-primary-navy)]"
              >
                Annual S-Corp Payroll, Accounting &amp; Form 1120-S Overhead
              </label>
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--color-bloat)]">
                {formatUSD(sCorpAdminCostAnnual)}/yr
              </span>
            </div>
            <input
              id="scorp-admin"
              type="range"
              min={0}
              max={10000}
              step={250}
              value={sCorpAdminCostAnnual}
              onChange={(e) => setSCorpAdminCostAnnual(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--color-primary-navy)]"
            />
          </div>
        </div>
      </div>

      <div className="space-y-5 lg:col-span-5">
        <div
          className={`rounded-[12px] border p-6 shadow-sm ${
            result.isSCorpWorthwhile
              ? 'border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)]'
              : 'border-amber-200 bg-amber-50'
          }`}
        >
          <span
            className={`text-xs font-bold uppercase tracking-wider ${
              result.isSCorpWorthwhile ? 'text-[var(--color-savings)]' : 'text-amber-800'
            }`}
          >
            {result.isSCorpWorthwhile
              ? 'Estimated Net S-Corp Tax Savings'
              : 'Sole Proprietor Currently Wins'}
          </span>

          <div className="mt-4">
            <p className="text-sm font-medium text-slate-700">Net Annual Savings (After Admin)</p>
            <p
              className={`font-mono text-4xl font-extrabold tracking-tight tabular-nums ${
                result.isSCorpWorthwhile ? 'text-[var(--color-savings)]' : 'text-[var(--color-bloat)]'
              }`}
            >
              {result.netAnnualSavings >= 0 ? '+' : ''}
              {formatUSD(result.netAnnualSavings, 2)}
              <span className="text-base font-normal text-slate-600">/yr</span>
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {result.isSCorpWorthwhile
                ? `SE-tax-free owner distribution: ${formatUSD(result.sCorpDistribution)}`
                : 'S-Corp payroll & compliance fees exceed FICA tax savings at this profit level.'}
            </p>
          </div>

          <div className="mt-5 space-y-2.5 rounded-[8px] border border-slate-200 bg-white/90 p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Sole Prop SE Tax (15.3% on 92.35%)</span>
              <span className="font-mono font-bold tabular-nums text-[var(--color-bloat)]">
                {formatUSD(result.solePropSeTax, 2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">
                S-Corp FICA Tax (on {formatUSD(result.effectiveReasonableSalary)} W-2)
              </span>
              <span className="font-mono font-bold tabular-nums text-[var(--color-primary-navy)]">
                {formatUSD(result.sCorpFicaTax, 2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Gross FICA Tax Reduction</span>
              <span className="font-mono font-bold tabular-nums text-[var(--color-savings)]">
                +{formatUSD(result.grossFicaTaxSavings, 2)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <span className="text-slate-600">Less S-Corp Payroll &amp; CPA Admin</span>
              <span className="font-mono font-semibold tabular-nums text-[var(--color-bloat)]">
                -{formatUSD(result.sCorpAdminCostAnnual, 2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
