import React from 'react';
import Link from 'next/link';

interface SiteHeaderProps {
  active?: 'home' | 'tools' | 'niche';
}

export default function SiteHeader({ active = 'home' }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-[#0F172A] hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
        >
          <span>SoloStack.io</span>
          <span className="hidden rounded bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#047857] sm:inline-block">
            2026
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className={`rounded-[6px] px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
              active === 'home'
                ? 'bg-[#0F172A] text-white'
                : 'text-slate-700 hover:bg-[#F1F5F9] hover:text-[#0F172A]'
            }`}
          >
            Stack Calculator
          </Link>
          <Link
            href="/tools"
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
              active === 'tools'
                ? 'bg-[#0F172A] text-white'
                : 'border border-slate-300 bg-white text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
            }`}
          >
            <span>Free Tools</span>
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                active === 'tools'
                  ? 'bg-emerald-500/20 text-emerald-200'
                  : 'bg-[#ECFDF5] text-[#047857]'
              }`}
            >
              8
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
