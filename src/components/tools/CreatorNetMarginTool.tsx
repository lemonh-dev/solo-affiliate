'use client';

import React, { useMemo, useState } from 'react';
import {
  calculateCreatorNetMargin,
  PaymentProcessor,
  PROCESSOR_OPTIONS,
} from '@/lib/tools/creator-net-margin';
import { formatUSD } from '@/lib/tools-shared';

export default function CreatorNetMarginTool() {
  const [monthlyGrossRevenue, setMonthlyGrossRevenue] = useState<number>(5000);
  const [monthlyTransactions, setMonthlyTransactions] = useState<number>(50);
  const [paymentProcessor, setPaymentProcessor] =
    useState<PaymentProcessor>('kajabi-third-party');
  const [monthlySoftwareSpend, setMonthlySoftwareSpend] = useState<number>(240);

  const result = useMemo(
    () =>
      calculateCreatorNetMargin({
        monthlyGrossRevenue,
        monthlyTransactions,
        paymentProcessor,
        monthlySoftwareSpend,
      }),
    [monthlyGrossRevenue, monthlyTransactions, paymentProcessor, monthlySoftwareSpend]
  );

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-6 rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
        <div>
          <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">
            1. Monthly Revenue, Gateway &amp; SaaS Overhead
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            See how much of your creator revenue is eroded by platform transaction fees (Schedule C
            Line 10) vs. recurring software bloat (Line 27b).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="gross-revenue"
              className="block text-sm font-semibold text-[var(--color-primary-navy)]"
            >
              Monthly Gross Revenue ($)
            </label>
            <input
              id="gross-revenue"
              type="number"
              min={0}
              max={1000000}
              step={250}
              value={monthlyGrossRevenue}
              onChange={(e) =>
                setMonthlyGrossRevenue(Math.max(0, Math.min(1000000, Number(e.target.value) || 0)))
              }
              className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
            />
          </div>

          <div>
            <label
              htmlFor="monthly-tx"
              className="block text-sm font-semibold text-[var(--color-primary-navy)]"
            >
              Monthly Orders / Transactions
            </label>
            <input
              id="monthly-tx"
              type="number"
              min={0}
              max={50000}
              step={5}
              value={monthlyTransactions}
              onChange={(e) =>
                setMonthlyTransactions(Math.max(0, Math.min(50000, Number(e.target.value) || 0)))
              }
              className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="payment-processor"
              className="block text-sm font-semibold text-[var(--color-primary-navy)]"
            >
              Payment Gateway / Marketplace
            </label>
            <select
              id="payment-processor"
              value={paymentProcessor}
              onChange={(e) => setPaymentProcessor(e.target.value as PaymentProcessor)}
              className="mt-1.5 w-full rounded-[8px] border border-slate-300 bg-white px-3 py-2.5 text-sm text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
            >
              {PROCESSOR_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="monthly-saas"
                className="text-sm font-semibold text-[var(--color-primary-navy)]"
              >
                Monthly SaaS &amp; Platform Subscriptions (Line 27b)
              </label>
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--color-bloat)]">
                {formatUSD(monthlySoftwareSpend)}/mo
              </span>
            </div>
            <input
              id="monthly-saas"
              type="range"
              min={0}
              max={1000}
              step={10}
              value={monthlySoftwareSpend}
              onChange={(e) => setMonthlySoftwareSpend(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--color-primary-navy)]"
            />
          </div>
        </div>
      </div>

      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-[12px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] p-6 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-savings)]">
            True Creator Net Margin
          </span>

          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <p className="text-sm font-medium text-slate-700">Net Take-Home / Month</p>
              <p
                className={`font-mono text-4xl font-extrabold tracking-tight tabular-nums ${
                  result.monthlyNetProfit >= 0 ? 'text-[var(--color-savings)]' : 'text-[var(--color-bloat)]'
                }`}
              >
                {formatUSD(result.monthlyNetProfit, 2)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-600">Net Margin</p>
              <p className="font-mono text-2xl font-extrabold tabular-nums text-[var(--color-primary-navy)]">
                {result.netMarginPercent}%
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 rounded-[8px] border border-[var(--color-accent-gold)] bg-white/90 p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">
                Payment Fees (Schedule C Line 10 â€¢ {result.feeDragPercent}%)
              </span>
              <span className="font-mono font-bold tabular-nums text-[var(--color-bloat)]">
                -{formatUSD(result.monthlyPaymentFeesLine10, 2)}/mo
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">
                SaaS Stack (Schedule C Line 27b â€¢ {result.saasDragPercent}%)
              </span>
              <span className="font-mono font-bold tabular-nums text-[var(--color-bloat)]">
                -{formatUSD(result.monthlySoftwareSpendLine27b, 2)}/mo
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-[var(--color-primary-navy)]">
              <span>Annual Fee + SaaS Drag</span>
              <span className="font-mono tabular-nums text-[var(--color-bloat)]">
                {formatUSD(
                  result.annualPaymentFeesLine10 + result.annualSoftwareSpendLine27b,
                  2
                )}
                /yr
              </span>
            </div>
          </div>

          {result.leanComparisonSavingsMonthly > 0 && (
            <div className="mt-4 rounded-[8px] bg-[var(--color-savings)] px-4 py-3 text-white">
              <p className="text-xs font-medium text-emerald-100">
                Switch to Lean Stack (Systeme.io $17/mo + Stripe)
              </p>
              <p className="mt-0.5 font-mono text-lg font-extrabold tabular-nums">
                Reclaim +{formatUSD(result.leanComparisonSavingsMonthly * 12)}/yr in net margin
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
