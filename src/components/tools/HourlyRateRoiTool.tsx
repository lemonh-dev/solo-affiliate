'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { calculateHourlyRateRoi } from '@/lib/tools/hourly-rate-roi';
import { buildMainCalculatorUrl, formatUSD } from '@/lib/tools-shared';

export default function HourlyRateRoiTool() {
  const [targetAnnualNetIncome, setTargetAnnualNetIncome] = useState<number>(100000);
  const [vacationWeeksPerYear, setVacationWeeksPerYear] = useState<number>(3);
  const [workHoursPerWeek, setWorkHoursPerWeek] = useState<number>(40);
  const [nonBillablePercent, setNonBillablePercent] = useState<number>(25);
  const [hoursSavedPerWeek, setHoursSavedPerWeek] = useState<number>(4);

  const result = useMemo(
    () =>
      calculateHourlyRateRoi({
        targetAnnualNetIncome,
        vacationWeeksPerYear,
        workHoursPerWeek,
        nonBillablePercent,
        hoursSavedPerWeek,
      }),
    [
      targetAnnualNetIncome,
      vacationWeeksPerYear,
      workHoursPerWeek,
      nonBillablePercent,
      hoursSavedPerWeek,
    ]
  );

  const mainCalcUrl = buildMainCalculatorUrl({
    toolIds: ['calendly', 'docusign', 'freshbooks', 'zapier'],
    hourlyRate: Math.min(1000, Math.max(10, Math.round(result.effectiveHourlyRateForRoi))),
    hoursSaved: hoursSavedPerWeek,
  });

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-6 rounded-[12px] border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
        <div>
          <h2 className="text-lg font-bold text-[#0F172A]">
            1. Your Annual Income &amp; Weekly Schedule
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Account for vacation weeks and non-billable admin time (marketing, invoicing, calls) to
            find your true minimum hourly rate.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="target-net-income"
              className="block text-sm font-semibold text-[#0F172A]"
            >
              Target Annual Net Income ($)
            </label>
            <input
              id="target-net-income"
              type="number"
              min={0}
              max={5000000}
              step={5000}
              value={targetAnnualNetIncome}
              onChange={(e) =>
                setTargetAnnualNetIncome(Math.max(0, Math.min(5000000, Number(e.target.value) || 0)))
              }
              className="mt-1.5 w-full rounded-[8px] border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-1 focus:ring-[#1D4ED8]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="vacation-weeks"
                className="text-sm font-semibold text-[#0F172A]"
              >
                Vacation / Time Off
              </label>
              <span className="font-mono text-sm font-bold tabular-nums text-[#1D4ED8]">
                {vacationWeeksPerYear} wks/yr
              </span>
            </div>
            <input
              id="vacation-weeks"
              type="range"
              min={0}
              max={16}
              step={1}
              value={vacationWeeksPerYear}
              onChange={(e) => setVacationWeeksPerYear(Number(e.target.value))}
              className="mt-3 w-full accent-[#1D4ED8]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="work-hours-week"
                className="text-sm font-semibold text-[#0F172A]"
              >
                Total Work Hours / Week
              </label>
              <span className="font-mono text-sm font-bold tabular-nums text-[#1D4ED8]">
                {workHoursPerWeek} hrs/wk
              </span>
            </div>
            <input
              id="work-hours-week"
              type="range"
              min={10}
              max={70}
              step={1}
              value={workHoursPerWeek}
              onChange={(e) => setWorkHoursPerWeek(Number(e.target.value))}
              className="mt-3 w-full accent-[#1D4ED8]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="non-billable-pct"
                className="text-sm font-semibold text-[#0F172A]"
              >
                Non-Billable Admin Time
              </label>
              <span className="font-mono text-sm font-bold tabular-nums text-[#B91C1C]">
                {nonBillablePercent}%
              </span>
            </div>
            <input
              id="non-billable-pct"
              type="range"
              min={0}
              max={75}
              step={5}
              value={nonBillablePercent}
              onChange={(e) => setNonBillablePercent(Number(e.target.value))}
              className="mt-3 w-full accent-[#1D4ED8]"
            />
            <p className="mt-1 text-xs text-slate-500">
              Billable capacity:{' '}
              <strong className="font-mono tabular-nums text-slate-700">
                {result.billableHoursPerWeek} hrs/wk
              </strong>{' '}
              ({result.billableHoursPerYear.toLocaleString('en-US')} hrs/yr)
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="hours-saved-week"
              className="text-sm font-semibold text-[#0F172A]"
            >
              Hours Saved / Week via Automation (Make.com / Bonsai)
            </label>
            <span className="font-mono text-sm font-bold tabular-nums text-[#047857]">
              {hoursSavedPerWeek} hrs/wk
            </span>
          </div>
          <input
            id="hours-saved-week"
            type="range"
            min={0}
            max={20}
            step={0.5}
            value={hoursSavedPerWeek}
            onChange={(e) => setHoursSavedPerWeek(Number(e.target.value))}
            className="mt-2 w-full accent-[#047857]"
          />
          <p className="mt-1 text-xs text-slate-500">
            Formula: Hours Saved/Week × 52 weeks × Hourly Rate (defaults to $75/hr if target income
            is $0).
          </p>
        </div>
      </div>

      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-[12px] border border-emerald-200 bg-[#ECFDF5] p-6 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-[#047857]">
            Your Rate &amp; Automation ROI
          </span>

          <div className="mt-4">
            <p className="text-sm font-medium text-slate-700">Minimum Hourly Rate Needed</p>
            <p className="font-mono text-4xl font-extrabold tracking-tight tabular-nums text-[#0F172A]">
              {formatUSD(result.minimumHourlyRate, 2)}
              <span className="text-base font-normal text-slate-600">/hr</span>
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Based on {result.workingWeeksPerYear} working weeks &amp;{' '}
              {result.billableHoursPerYear.toLocaleString('en-US')} billable hrs/yr
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-emerald-200/80 pt-4">
            <div className="rounded-[8px] bg-white/90 p-3">
              <p className="text-xs text-slate-600">Annual Time ROI</p>
              <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-[#047857]">
                +{formatUSD(result.annualTimeRoi)}
              </p>
              <p className="text-[11px] text-slate-500">
                At {formatUSD(result.effectiveHourlyRateForRoi, 2)}/hr
              </p>
            </div>
            <div className="rounded-[8px] bg-white/90 p-3">
              <p className="text-xs text-slate-600">Time Reclaimed / Yr</p>
              <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-[#0F172A]">
                {result.reclaimedHoursPerYear} hrs
              </p>
              <p className="text-[11px] text-slate-500">
                ~{formatUSD(result.monthlyTimeRoi)}/mo value
              </p>
            </div>
          </div>

          <div className="mt-4">
            <Link
              href={mainCalcUrl}
              className="inline-flex w-full items-center justify-center rounded-[8px] bg-[#047857] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              Load {formatUSD(result.effectiveHourlyRateForRoi)}/hr into Main Stack Calculator →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
