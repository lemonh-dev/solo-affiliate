'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import TemplateCopyModal from '@/components/TemplateCopyModal';
import { pushTrackingEvent } from '@/lib/analytics';
import type { TemplateItem } from '@/data/templates';

interface TemplatesGridClientProps {
  templates: TemplateItem[];
}

export default function TemplatesGridClient({ templates }: TemplatesGridClientProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateItem | null>(null);

  const handleOpenModal = (template: TemplateItem) => {
    pushTrackingEvent('template_cta_click', {
      template_slug: template.slug,
      kit_tag: template.kitTag,
      location: 'hub_page',
    });
    setSelectedTemplate(template);
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => {
          const isLive = template.status === 'live';
          const detailHref = `/templates/${template.slug}/`;

          return (
            <article
              key={template.slug}
              className="flex flex-col overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-sm transition-colors hover:border-[var(--color-accent-gold-hover)]"
            >
              {/* Preview Thumbnail */}
              <Link
                href={detailHref}
                className="relative block border-b border-[var(--border-subtle)] bg-[#F8FAFC] p-3"
              >
                <Image
                  src={template.previewImage}
                  alt={template.previewAlt}
                  width={640}
                  height={360}
                  className="h-auto w-full rounded-[6px] border border-slate-200/80"
                />
                <span
                  className={`absolute right-5 top-5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide shadow-xs ${
                    isLive
                      ? 'bg-[var(--color-savings)] text-white'
                      : 'border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] text-[var(--color-primary-navy)]'
                  }`}
                >
                  {isLive ? 'Live • Free Copy' : 'Coming Soon'}
                </span>
              </Link>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-extrabold leading-snug text-[var(--color-primary-navy)]">
                  <Link
                    href={detailHref}
                    className="hover:text-[var(--color-savings)] focus-visible:outline-none focus-visible:underline"
                  >
                    {template.shortTitle}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {template.outcomeSummary}
                </p>

                {/* Public Tabs Preview */}
                <div className="mt-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Included Tabs ({template.tabs.length})
                  </p>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {template.tabs.map((tab) => (
                      <li
                        key={tab}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-warm-ivory)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-primary-navy)]"
                      >
                        {tab}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Key Formulas Preview */}
                <div className="mt-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Key Formulas &amp; Structure
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                    {template.keyFormulas.map((formula) => (
                      <li key={formula} className="flex items-start gap-1.5">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 font-bold text-[var(--color-savings)]"
                        >
                          ✓
                        </span>
                        <span>{formula}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Matching Calculator + CTA */}
                <div className="mt-auto pt-5">
                  <div className="mb-3 rounded-[8px] border border-[var(--border-subtle)] bg-[#F8FAFC] px-3 py-2 text-xs">
                    <span className="text-slate-500">Companion Calculator: </span>
                    <Link
                      href={template.relatedToolUrl}
                      className="font-semibold text-[var(--color-primary-navy)] underline decoration-[var(--color-accent-gold)] underline-offset-2 hover:text-[var(--color-savings)]"
                    >
                      {template.relatedToolLabel}
                    </Link>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenModal(template)}
                      className={`w-full rounded-[8px] px-4 py-2.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)] ${
                        isLive
                          ? 'bg-[var(--color-primary-navy)] text-white hover:bg-[var(--color-primary-navy-hover)]'
                          : 'border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] text-[var(--color-primary-navy)] hover:bg-[var(--color-accent-gold)]/25'
                      }`}
                    >
                      {isLive ? 'Get Free Copy →' : 'Join Waitlist →'}
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={detailHref}
                        className="inline-flex items-center justify-center rounded-[8px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-3 py-2 text-xs font-semibold text-[var(--color-primary-navy)] transition-colors hover:bg-[var(--color-accent-gold)]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                      >
                        Preview Details
                      </Link>

                      {isLive && template.previewUrl ? (
                        <a
                          href={template.previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            pushTrackingEvent('template_sheet_preview_click', {
                              template_slug: template.slug,
                              kit_tag: template.kitTag,
                              location: 'hub_page',
                            })
                          }
                          className="inline-flex items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 py-2 text-xs font-semibold text-[var(--color-primary-navy)] transition-colors hover:border-[var(--color-accent-gold-hover)] hover:bg-[var(--bg-warm-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                        >
                          Read-Only ↗
                        </a>
                      ) : (
                        <span className="inline-flex items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-slate-50 px-3 py-2 text-xs text-slate-400">
                          In QA
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <TemplateCopyModal
        isOpen={Boolean(selectedTemplate)}
        onClose={() => setSelectedTemplate(null)}
        template={selectedTemplate}
      />
    </>
  );
}
