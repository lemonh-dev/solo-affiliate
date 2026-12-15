'use client';

import React, { useMemo, useState } from 'react';
import { calculateMileageHomeOffice2026 } from '@/lib/tools/mileage-home-office';
import { formatUSD } from '@/lib/tools-shared';

export default function MileageHomeOfficeTool() {
  const [milesH1, setMilesH1] = useState<number>(4000);
  const [milesH2, setMilesH2] = useState<number>(4500);
  const [homeOfficeSqFt, setHomeOfficeSqFt] = useState<number>(180);
  const [taxBracketPercent, setTaxBracketPercent] = useState<22 | 24 | 32>(24);

  const result = useMemo(
    () =>
      calculateMileageHomeOffice2026({
        milesH1,
        milesH2,
        homeOfficeSqFt,
        taxBracketPercent,
      }),
    [milesH1, milesH2, homeOfficeSqFt, taxBracketPercent]
  );

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-6 rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
        <div>
          <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">
            1. 2026 Business Mileage &amp; Home Office Inputs
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            IRS 2026 standard mileage uses split rates: <strong>$0.725/mi</strong> (Jan 1 â€“ Jun 30)
            and <strong>$0.76/mi</strong> (Jul 1 â€“ Dec 31). Simplified Home Office is{' '}
            <strong>$5/sq ft</strong> up to 300 sq ft.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="miles-h1" className="block text-sm font-semibold text-[var(--color-primary-navy)]">
              Business Miles (Jan 1 â€“ Jun 30, 2026)
            </label>
            <input
              id="miles-h1"
              type="number"
              min={0}
              max={200000}
              step={100}
              value={milesH1}
              onChange={(e) =>
                setMilesH1(Math.max(0, Math.min(200000, Number(e.target.value) || 0)))
              }
              className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
            />
            <p className="mt-1 text-xs text-slate-500">Rate: $0.725 / mile</p>
          </div>

          <div>
            <label htmlFor="miles-h2" className="block text-sm font-semibold text-[var(--color-primary-navy)]">
              Business Miles (Jul 1 â€“ Dec 31, 2026)
            </label>
            <input
              id="miles-h2"
              type="number"
              min={0}
              max={200000}
              step={100}
              value={milesH2}
              onChange={(e) =>
                setMilesH2(Math.max(0, Math.min(200000, Number(e.target.value) || 0)))
              }
              className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
            />
            <p className="mt-1 text-xs text-slate-500">Rate: $0.760 / mile</p>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="office-sqft" className="text-sm font-semibold text-[var(--color-primary-navy)]">
                Dedicated Home Office (sq ft)
              </label>
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--color-primary-navy)]">
                {homeOfficeSqFt} sq ft
              </span>
            </div>
            <input
              id="office-sqft"
              type="range"
              min={0}
              max={400}
              step={10}
              value={homeOfficeSqFt}
              onChange={(e) => setHomeOfficeSqFt(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--color-primary-navy)]"
            />
            <p className="mt-1 text-xs text-slate-500">
              Simplified method caps at 300 sq ft ($1,500/yr max).
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[var(--color-primary-navy)]">
              Est. Marginal Tax Bracket
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Tax bracket">
              {([22, 24, 32] as const).map((bracket) => (
                <button
                  key={bracket}
                  type="button"
                  aria-pressed={taxBracketPercent === bracket}
                  onClick={() => setTaxBracketPercent(bracket)}
                  className={`rounded-[8px] border py-1.5 font-mono text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] ${
                    taxBracketPercent === bracket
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
      </div>

      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-[12px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] p-6 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-savings)]">
            2026 Schedule C Write-Off Summary
          </span>

          <div className="mt-4">
            <p className="text-sm font-medium text-slate-700">Total Schedule C Deduction</p>
            <p className="font-mono text-4xl font-extrabold tracking-tight tabular-nums text-[var(--color-savings)]">
              {formatUSD(result.totalScheduleCDeduction, 2)}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Est. tax cash saved at {taxBracketPercent}%:{' '}
              <strong className="font-mono text-[var(--color-primary-navy)]">
                {formatUSD(result.estimatedTaxSavings, 2)}
              </strong>
            </p>
          </div>

          <div className="mt-5 space-y-2.5 rounded-[8px] border border-[var(--color-accent-gold)] bg-white/90 p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">H1 Mileage ({milesH1.toLocaleString()} mi Ã— $0.725)</span>
              <span className="font-mono font-semibold tabular-nums">
                {formatUSD(result.mileageDeductionH1, 2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">H2 Mileage ({milesH2.toLocaleString()} mi Ã— $0.76)</span>
              <span className="font-mono font-semibold tabular-nums">
                {formatUSD(result.mileageDeductionH2, 2)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-1.5 font-semibold text-[var(--color-primary-navy)]">
              <span>Schedule C Line 9 (Car &amp; Truck)</span>
              <span className="font-mono tabular-nums">
                {formatUSD(result.totalMileageDeductionLine9, 2)}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-[var(--color-primary-navy)]">
              <span>Schedule C Line 30 ({result.cappedHomeOfficeSqFt} sq ft Ã— $5)</span>
              <span className="font-mono tabular-nums">
                {formatUSD(result.homeOfficeDeductionLine30, 2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
