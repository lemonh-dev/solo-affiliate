'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { calculateSalaryToFreelanceRate } from '@/lib/tools/salary-to-freelance';
import { buildMainCalculatorUrl, formatUSD } from '@/lib/tools-shared';

export default function SalaryToFreelanceTool() {
  const [desiredW2Salary, setDesiredW2Salary] = useState<number>(90000);
  const [monthlyHealthInsurance, setMonthlyHealthInsurance] = useState<number>(450);
  const [paidTimeOffDays, setPaidTimeOffDays] = useState<number>(15);
  const [monthlySoftwareAndGearCost, setMonthlySoftwareAndGearCost] = useState<number>(200);
  const [billableHoursPerWeek, setBillableHoursPerWeek] = useState<number>(30);

  const result = useMemo(
    () =>
      calculateSalaryToFreelanceRate({
        desiredW2Salary,
        monthlyHealthInsurance,
        paidTimeOffDays,
        monthlySoftwareAndGearCost,
        billableHoursPerWeek,
      }),
    [
      desiredW2Salary,
      monthlyHealthInsurance,
      paidTimeOffDays,
      monthlySoftwareAndGearCost,
      billableHoursPerWeek,
    ]
  );

  const mainCalcUrl = buildMainCalculatorUrl({
    toolIds: ['calendly', 'docusign', 'freshbooks', 'quickbooks'],
    hourlyRate: Math.min(1000, Math.max(10, Math.round(result.requiredHourlyRate || 75))),
  });

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-6 rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
        <div>
          <h2 className="text-lg font-bold text-[var(--color-primary-navy)]">
            1. W-2 Salary &amp; Self-Funded Benefits
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Transitioning from W-2 to 1099 means covering your own 15.3% self-employment tax,
            health insurance, PTO, and business software.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="w2-salary"
              className="block text-sm font-semibold text-[var(--color-primary-navy)]"
            >
              Target W-2 Equivalent Salary ($)
            </label>
            <input
              id="w2-salary"
              type="number"
              min={0}
              max={2000000}
              step={2500}
              value={desiredW2Salary}
              onChange={(e) =>
                setDesiredW2Salary(Math.max(0, Math.min(2000000, Number(e.target.value) || 0)))
              }
              className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
            />
          </div>

          <div>
            <label
              htmlFor="health-insurance"
              className="block text-sm font-semibold text-[var(--color-primary-navy)]"
            >
              Health Insurance ($/month)
            </label>
            <input
              id="health-insurance"
              type="number"
              min={0}
              max={10000}
              step={25}
              value={monthlyHealthInsurance}
              onChange={(e) =>
                setMonthlyHealthInsurance(Math.max(0, Math.min(10000, Number(e.target.value) || 0)))
              }
              className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
            />
          </div>

          <div>
            <label
              htmlFor="software-gear"
              className="block text-sm font-semibold text-[var(--color-primary-navy)]"
            >
              Software &amp; Gear Overhead ($/month)
            </label>
            <input
              id="software-gear"
              type="number"
              min={0}
              max={20000}
              step={25}
              value={monthlySoftwareAndGearCost}
              onChange={(e) =>
                setMonthlySoftwareAndGearCost(
                  Math.max(0, Math.min(20000, Number(e.target.value) || 0))
                )
              }
              className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[var(--color-primary-navy)] focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-navy)]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="pto-days" className="text-sm font-semibold text-[var(--color-primary-navy)]">
                Vacation / Sick Days / Yr
              </label>
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--color-primary-navy)]">
                {paidTimeOffDays} days
              </span>
            </div>
            <input
              id="pto-days"
              type="range"
              min={0}
              max={60}
              step={1}
              value={paidTimeOffDays}
              onChange={(e) => setPaidTimeOffDays(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--color-primary-navy)]"
            />
          </div>
        </div>

        <div className="border-t border-slate-200 pt-5">
          <div className="flex items-center justify-between">
            <label htmlFor="billable-hrs" className="text-sm font-semibold text-[var(--color-primary-navy)]">
              Realistic Billable Hours / Week
            </label>
            <span className="font-mono text-sm font-bold tabular-nums text-[var(--color-savings)]">
              {billableHoursPerWeek} hrs/wk
            </span>
          </div>
          <input
            id="billable-hrs"
            type="range"
            min={10}
            max={50}
            step={1}
            value={billableHoursPerWeek}
            onChange={(e) => setBillableHoursPerWeek(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--color-savings)]"
          />
          <p className="mt-1 text-xs text-slate-500">
            Most solo consultants bill 25â€“32 hours per 40-hour week after client acquisition and
            admin work.
          </p>
        </div>
      </div>

      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-[12px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] p-6 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-savings)]">
            Minimum 1099 Quote Rate
          </span>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-slate-700">Hourly Rate</p>
              <p className="font-mono text-3xl font-extrabold tracking-tight tabular-nums text-[var(--color-primary-navy)]">
                {formatUSD(result.requiredHourlyRate, 2)}
                <span className="text-sm font-normal text-slate-600">/hr</span>
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-700">Day Rate</p>
              <p className="font-mono text-3xl font-extrabold tracking-tight tabular-nums text-[var(--color-savings)]">
                {formatUSD(result.requiredDayRate)}
                <span className="text-sm font-normal text-slate-600">/day</span>
              </p>
            </div>
          </div>

          <p className="mt-2 text-xs text-slate-600">
            W-2 equivalent: <span className="font-mono">{formatUSD(result.equivalentW2Hourly, 2)}/hr</span>{' '}
            â†’ 1099 multiplier:{' '}
            <strong className="font-mono text-[var(--color-primary-navy)]">{result.freelanceMultiplier}Ã—</strong>
          </p>

          <div className="mt-5 space-y-2 rounded-[8px] border border-[var(--color-accent-gold)] bg-white/90 p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Base Income Target</span>
              <span className="font-mono font-semibold tabular-nums">
                {formatUSD(result.desiredW2Salary)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">+ 2026 SE Tax (15.3% on 92.35%)</span>
              <span className="font-mono font-semibold tabular-nums text-[var(--color-bloat)]">
                +{formatUSD(result.seTaxCompensation)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">+ Health Insurance (12 mos)</span>
              <span className="font-mono font-semibold tabular-nums">
                +{formatUSD(result.annualHealthInsurance)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">+ Software &amp; Gear (12 mos)</span>
              <span className="font-mono font-semibold tabular-nums">
                +{formatUSD(result.annualSoftwareAndGear)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[var(--color-primary-navy)]">
              <span>Required Gross 1099 Revenue</span>
              <span className="font-mono tabular-nums">
                {formatUSD(result.requiredAnnualGross1099)}
              </span>
            </div>
          </div>

          <div className="mt-4">
            <Link
              href={mainCalcUrl}
              className="inline-flex w-full items-center justify-center rounded-[8px] bg-[var(--color-savings)] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
            >
              Cut Your Software Overhead in Main Calculator â†’
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
