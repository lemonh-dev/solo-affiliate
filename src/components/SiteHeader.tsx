import React from 'react';
import Link from 'next/link';
import SiteSearch from '@/components/SiteSearch';

interface SiteHeaderProps {
  active?: 'home' | 'tools' | 'templates' | 'niche' | 'reports';
}

export default function SiteHeader({ active = 'home' }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-[var(--color-primary-navy)] hover:text-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
        >
          <span>SoloStackLM</span>
          <span className="hidden rounded border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--color-primary-navy)] sm:inline-block">
            2026
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-3">
          <SiteSearch />
          <Link
            href="/"
            className={`rounded-[6px] px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] ${
              active === 'home'
                ? 'bg-[var(--color-primary-navy)] text-white'
                : 'text-slate-700 hover:bg-[var(--bg-warm-ivory)] hover:text-[var(--color-primary-navy)]'
            }`}
          >
            Stack Calculator
          </Link>
          <Link
            href="/tools"
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] ${
              active === 'tools'
                ? 'bg-[var(--color-primary-navy)] text-white'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--color-primary-navy)] hover:border-[var(--color-accent-gold-hover)] hover:bg-[var(--bg-warm-ivory)]'
            }`}
          >
            <span>Free Tools</span>
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                active === 'tools'
                  ? 'bg-[var(--color-accent-gold)] text-[var(--color-primary-navy)]'
                  : 'bg-[var(--bg-warm-ivory)] text-[var(--color-savings)] border border-[var(--color-accent-gold)]/50'
              }`}
            >
              8
            </span>
          </Link>
          <Link
            href="/templates/"
            className={`rounded-[6px] px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] ${
              active === 'templates'
                ? 'bg-[var(--color-primary-navy)] text-white'
                : 'text-slate-700 hover:bg-[var(--bg-warm-ivory)] hover:text-[var(--color-primary-navy)]'
            }`}
          >
            Templates
          </Link>
        </nav>
      </div>
    </header>
  );
}
