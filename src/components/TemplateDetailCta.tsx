'use client';

import React, { useState } from 'react';
import TemplateCopyModal from '@/components/TemplateCopyModal';
import { pushTrackingEvent } from '@/lib/analytics';
import type { TemplateItem } from '@/data/templates';

interface TemplateDetailCtaProps {
  template: TemplateItem;
  variant?: 'hero' | 'footer';
}

export default function TemplateDetailCta({
  template,
  variant = 'hero',
}: TemplateDetailCtaProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => {
    pushTrackingEvent('template_cta_click', {
      template_slug: template.slug,
      kit_tag: template.kitTag,
      location: 'detail_page',
    });
    setIsOpen(true);
  };

  return (
    <>
      {variant === 'hero' ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleOpen}
            data-kit-tag={template.kitTag}
            data-copy-url={template.copyUrl ?? ''}
            className="rounded-[8px] bg-[var(--color-primary-navy)] px-6 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[var(--color-primary-navy-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
          >
            Get Free Copy →
          </button>

          <a
            href="#tabs-preview"
            className="rounded-[8px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-5 py-3 text-sm font-semibold text-[var(--color-primary-navy)] transition-colors hover:bg-[var(--color-accent-gold)]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
          >
            Preview Tabs Below ↓
          </a>

          {template.previewUrl && (
            <a
              href={template.previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                pushTrackingEvent('template_sheet_preview_click', {
                  template_slug: template.slug,
                  kit_tag: template.kitTag,
                  location: 'detail_page',
                })
              }
              className="rounded-[8px] border border-[var(--border-subtle)] bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-[var(--color-accent-gold-hover)] hover:text-[var(--color-primary-navy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
            >
              Preview Sheet (Read-Only) ↗
            </a>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={handleOpen}
          data-kit-tag={template.kitTag}
          data-copy-url={template.copyUrl ?? ''}
          className="shrink-0 rounded-[8px] bg-[var(--color-accent-gold)] px-6 py-3 text-sm font-bold text-[var(--color-primary-navy)] transition-colors hover:bg-[var(--color-accent-gold-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
        >
          Get Free Copy →
        </button>
      )}

      <TemplateCopyModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        template={template}
      />
    </>
  );
}
