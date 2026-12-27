'use client';

import React, { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { pushTrackingEvent, trackEmailSubmit } from '@/lib/analytics';
import type { TemplateItem } from '@/data/templates';

interface TemplateCopyModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: TemplateItem | null;
  kitFormId?: string;
}

const TemplateLeadSchema = z.object({
  email: z.string().trim().email('Please enter a valid work or personal email address.'),
  firstName: z.string().trim().max(50).optional(),
});

export default function TemplateCopyModal({
  isOpen,
  onClose,
  template,
  kitFormId = process.env.NEXT_PUBLIC_KIT_FORM_ID || 'YOUR_KIT_FORM_ID',
}: TemplateCopyModalProps) {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setStatus('idle');
      setErrorMessage(null);
      setTimeout(() => emailInputRef.current?.focus(), 50);
    }
  }, [isOpen, template?.slug]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !template) return null;

  const isLive = template.status === 'live' && Boolean(template.copyUrl);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (honeypot) {
      setStatus('success');
      return;
    }

    const parsed = TemplateLeadSchema.safeParse({ email, firstName });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message || 'Invalid email address.');
      return;
    }

    setStatus('submitting');
    setErrorMessage(null);

    try {
      const formData = new FormData();
      formData.append('email_address', parsed.data.email);
      if (parsed.data.firstName) {
        formData.append('first_name', parsed.data.firstName);
      }
      formData.append('fields[template_slug]', template.kitTag);
      formData.append('fields[template_title]', template.title);
      formData.append('fields[template_copy_url]', template.copyUrl ?? '');
      formData.append('fields[recommended_tools]', template.relatedToolUrl);

      if (kitFormId && kitFormId !== 'YOUR_KIT_FORM_ID') {
        const response = await fetch(`https://app.kit.com/forms/${kitFormId}/subscriptions`, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });

        let responsePayload: {
          status?: string;
          errors?: { fields?: string[]; messages?: string[] };
        } | null = null;

        try {
          responsePayload = await response.json();
        } catch {
          // Non-JSON response body (e.g. HTML 404/500 page)
        }

        if (!response.ok || responsePayload?.status === 'failed') {
          const kitErrorDetail =
            responsePayload?.errors?.messages?.[0] || `HTTP ${response.status}`;
          console.error('[TemplateCopyModal] Kit subscription request failed:', {
            httpStatus: response.status,
            kitStatus: responsePayload?.status ?? null,
            error: kitErrorDetail,
          });
          throw new Error(`Subscription endpoint returned an error (${kitErrorDetail}).`);
        }
      } else {
        console.warn(
          '[TemplateCopyModal] Skipping Kit submission: NEXT_PUBLIC_KIT_FORM_ID is not configured.'
        );
      }

      trackEmailSubmit('template_copy_modal');
      pushTrackingEvent('template_copy_requested', {
        template_slug: template.kitTag,
        template_status: template.status,
      });

      setStatus('success');
    } catch (err) {
      console.error('[TemplateCopyModal] Template request error:', err);
      setStatus('error');
      setErrorMessage(
        'We had trouble connecting to the email server. Please try again in a moment.'
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-copy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2B56]/60 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-xl">
        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
        >
          ✕
        </button>

        {status === 'success' ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] text-xl font-bold text-[var(--color-savings)]">
              ✓
            </div>

            {isLive && template.copyUrl ? (
              <>
                <h3
                  id="template-copy-modal-title"
                  className="mt-4 text-xl font-bold text-[var(--color-primary-navy)]"
                >
                  Your Free Google Sheet Is Ready!
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Click below to open{' '}
                  <strong className="text-[var(--color-primary-navy)]">{template.title}</strong> in
                  Google Drive and click <strong>Make a copy</strong>. A backup link has also been
                  queued for <strong className="text-[var(--color-primary-navy)]">{email}</strong>.
                </p>
                <div className="mt-3 rounded-[8px] border border-[var(--color-accent-gold)]/70 bg-[var(--bg-warm-ivory)] px-3.5 py-2.5 text-left text-xs leading-relaxed text-slate-700">
                  <strong className="text-[var(--color-primary-navy)]">
                    Quick Access Note:
                  </strong>{' '}
                  If Google Drive shows <em>&ldquo;You need access&rdquo;</em>, simply click{' '}
                  <strong>Request access</strong> — this is normal. We manually approve copy
                  requests (usually within 24 hours), after which you can click{' '}
                  <strong>Make a copy</strong>.
                </div>
                <div className="mt-6 flex flex-col gap-2.5">
                  <a
                    href={template.copyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      pushTrackingEvent('template_sheet_copy_click', {
                        template_slug: template.slug,
                        kit_tag: template.kitTag,
                        location: 'copy_modal',
                      })
                    }
                    className="inline-flex w-full items-center justify-center rounded-[8px] bg-[var(--color-savings)] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
                  >
                    Open Google Sheet &amp; Make a Copy →
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full rounded-[8px] border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-navy)] hover:bg-slate-50"
                  >
                    Back to Templates
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3
                  id="template-copy-modal-title"
                  className="mt-4 text-xl font-bold text-[var(--color-primary-navy)]"
                >
                  You&apos;re on the Waitlist!
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  We&apos;ve saved <strong className="text-[var(--color-primary-navy)]">{email}</strong>{' '}
                  for <strong className="text-[var(--color-primary-navy)]">{template.title}</strong>.
                  We&apos;ll email you the direct Google Sheets <code className="font-mono text-xs">/copy</code>{' '}
                  link the moment it launches.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-navy-hover)]"
                  >
                    Back to Templates
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <span className="inline-block rounded border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-[var(--color-primary-navy)]">
              {isLive ? 'Free Google Sheets Copy' : 'Free Early Access Waitlist'}
            </span>
            <h3
              id="template-copy-modal-title"
              className="mt-2.5 text-lg font-bold leading-snug text-[var(--color-primary-navy)]"
            >
              {template.title}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              {isLive
                ? 'Enter your email to unlock the Google Drive /copy link plus receive a backup link in your inbox. If Google Drive asks for permission, click Request access and we will approve it promptly.'
                : 'This template is currently in QA review. Enter your email and we will send your free Google Sheets /copy link as soon as it goes live.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
              <input
                type="text"
                name="website_url"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div>
                <label
                  htmlFor="template-lead-email"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Email Address <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  ref={emailInputRef}
                  id="template-lead-email"
                  type="email"
                  required
                  placeholder="you@yourdomain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-[8px] border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-navy)]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="template-lead-fname"
                  className="block text-xs font-semibold text-slate-700"
                >
                  First Name <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="template-lead-fname"
                  type="text"
                  placeholder="Alex"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1 w-full rounded-[8px] border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-navy)]/20"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-[8px] bg-red-50 p-3 text-xs text-[var(--color-bloat)]"
                >
                  <p>{errorMessage}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full rounded-[8px] bg-[var(--color-accent-gold)] px-4 py-3 text-sm font-bold text-[var(--color-primary-navy)] transition-colors hover:bg-[var(--color-accent-gold-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
              >
                {status === 'submitting'
                  ? 'Unlocking...'
                  : isLive
                    ? 'Unlock Free Google Sheet Copy →'
                    : 'Notify Me (Free) →'}
              </button>

              <p className="text-center text-[11px] text-slate-500">
                CAN-SPAM &amp; CCPA compliant. Unsubscribe in 1 click anytime.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
