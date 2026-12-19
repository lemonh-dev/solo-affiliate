'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  queryAiSearch,
  type SearchResultCategory,
  type SearchResultItem,
} from '@/lib/ai-search';

const SUGGESTED_QUERIES = [
  'S-Corp tax',
  'Consultant stack',
  'Email list cost',
  'Schedule C deductions',
];

const CATEGORY_BADGE_STYLES: Record<SearchResultCategory, string> = {
  Tool: 'bg-[var(--bg-warm-ivory)] text-[var(--color-savings)] border-[var(--color-accent-gold)]/60',
  'Stack Audit': 'bg-slate-100 text-[var(--color-primary-navy)] border-slate-200',
  Report: 'bg-amber-50 text-amber-900 border-amber-200',
  Page: 'bg-slate-50 text-slate-600 border-slate-200',
};

export default function SiteSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const closeModal = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsOpen(false);
  }, []);

  const openModal = useCallback(() => {
    setIsOpen(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (event.key === 'Escape' && isOpen) {
        event.preventDefault();
        closeModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeModal]);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOpen]);

  const executeSearch = useCallback(async (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    abortControllerRef.current?.abort();

    if (trimmed.length < 2) {
      setResults([]);
      setError(null);
      setIsLoading(false);
      setHasSearched(false);
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsLoading(true);
    setError(null);

    try {
      const items = await queryAiSearch(trimmed, { signal: controller.signal });
      if (!controller.signal.aborted) {
        setResults(items);
        setHasSearched(true);
      }
    } catch (err: unknown) {
      if (controller.signal.aborted) return;
      const message =
        err instanceof Error
          ? err.message
          : 'Search is temporarily unavailable. Please try again.';
      setError(message);
      setResults([]);
      setHasSearched(true);
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      abortControllerRef.current?.abort();
      setResults([]);
      setError(null);
      setIsLoading(false);
      setHasSearched(false);
      return;
    }

    const debounceTimer = window.setTimeout(() => {
      void executeSearch(trimmed);
    }, 300);

    return () => window.clearTimeout(debounceTimer);
  }, [query, isOpen, executeSearch]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void executeSearch(query);
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        aria-label="Search tools and stack audits"
        className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-[var(--color-accent-gold-hover)] hover:bg-[var(--bg-warm-ivory)] hover:text-[var(--color-primary-navy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          className="h-3.5 w-3.5 shrink-0"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17.5 17.5l-3.6-3.6m1.6-4.4a6 6 0 11-12 0 6 6 0 0112 0z"
          />
        </svg>
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden rounded border border-slate-200 bg-white px-1 py-0.5 font-mono text-[10px] text-slate-400 md:inline">
          Ctrl K
        </kbd>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 px-4 pt-16 backdrop-blur-[2px] sm:pt-24"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search SoloStackLM"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white shadow-2xl"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-4 py-3"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="h-4 w-4 shrink-0 text-slate-400"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.5 17.5l-3.6-3.6m1.6-4.4a6 6 0 11-12 0 6 6 0 0112 0z"
                />
              </svg>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search calculators, SaaS stacks, or 2026 tax guides..."
                aria-label="Search SoloStackLM"
                className="w-full bg-transparent text-sm text-[var(--color-primary-navy)] placeholder:text-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="rounded px-1.5 py-0.5 text-xs text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={closeModal}
                className="rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 hover:bg-slate-100"
              >
                ESC
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {!query.trim() && (
                <div className="p-2">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Popular searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_QUERIES.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setQuery(suggestion)}
                        className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-medium text-[var(--color-primary-navy)] transition-colors hover:border-[var(--color-accent-gold-hover)] hover:bg-[var(--bg-warm-ivory)]"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isLoading && (
                <div className="flex items-center gap-2 px-3 py-6 text-xs text-slate-500">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-[var(--color-primary-navy)]" />
                  <span>Searching SoloStackLM...</span>
                </div>
              )}

              {!isLoading && error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-xs text-[var(--color-bloat)]">
                  {error}
                </div>
              )}

              {!isLoading && !error && hasSearched && results.length === 0 && (
                <div className="px-3 py-6 text-center text-xs text-slate-500">
                  No matching tools or stack audits found for &ldquo;{query.trim()}&rdquo;.
                </div>
              )}

              {!isLoading && !error && results.length > 0 && (
                <ul className="space-y-1.5" role="list">
                  {results.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeModal}
                        className="block rounded-lg border border-transparent px-3 py-2.5 transition-colors hover:border-[var(--color-accent-gold)]/60 hover:bg-[var(--bg-warm-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--color-primary-navy)]">
                            {item.title}
                          </span>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${CATEGORY_BADGE_STYLES[item.category]}`}
                          >
                            {item.category}
                          </span>
                        </div>
                        {item.description && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                            {item.description}
                          </p>
                        )}
                        <p className="mt-1 font-mono text-[10px] text-slate-400">{item.href}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
