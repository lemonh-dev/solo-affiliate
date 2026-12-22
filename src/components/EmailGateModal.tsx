'use client';

import React, { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { pushTrackingEvent, trackEmailSubmit } from '@/lib/analytics';
import { CalculationResult } from '@/lib/calculator';
import { generateAuditPdfReport } from '@/lib/pdf-export';
import { CalculatorInput } from '@/lib/schema';
import { serializeCalculatorStateToUrl } from '@/lib/url-state';

interface EmailGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: CalculationResult | null;
  input: CalculatorInput | null;
  kitFormId?: string;
}

const LeadFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid work or personal email address.'),
  firstName: z.string().trim().max(50).optional(),
});

export default function EmailGateModal({
  isOpen,
  onClose,
  result,
  input,
  kitFormId = process.env.NEXT_PUBLIC_KIT_FORM_ID || 'YOUR_KIT_FORM_ID',
}: EmailGateModalProps) {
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
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !result || !input) return null;

  const getShareUrl = () =>
    typeof window !== 'undefined'
      ? serializeCalculatorStateToUrl(window.location.href, input)
      : 'https://solostacklm.com';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (honeypot) {
      setStatus('success');
      return;
    }

    const parsed = LeadFormSchema.safeParse({ email, firstName });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message || 'Invalid email address.');
      return;
    }

    setStatus('submitting');
    setErrorMessage(null);

    const shareUrl = getShareUrl();

    try {
      const formData = new FormData();
      formData.append('email_address', parsed.data.email);
      if (parsed.data.firstName) {
        formData.append('first_name', parsed.data.firstName);
      }
      formData.append('fields[current_stack_monthly]', String(result.currentMonthlyCost));
      formData.append('fields[lean_stack_monthly]', String(result.leanMonthlyCost));
      formData.append('fields[cash_savings_monthly]', String(result.cashSavingsMonthly));
      formData.append(
        'fields[selected_tools]',
        result.activeTools.map((t) => t.name).join(', ')
      );
      formData.append('fields[stack_annual_savings]', String(result.annualSoftwareSavings));
      formData.append('fields[recommended_tools]', result.recommendedStacks.map((s) => s.id).join(','));
      formData.append('fields[share_stack_url]', shareUrl);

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
          console.error('[EmailGateModal] Kit subscription request failed:', {
            httpStatus: response.status,
            kitStatus: responsePayload?.status ?? null,
            error: kitErrorDetail,
          });
          throw new Error(`Subscription endpoint returned an error (${kitErrorDetail}).`);
        }
      } else {
        console.warn(
          '[EmailGateModal] Skipping Kit submission: NEXT_PUBLIC_KIT_FORM_ID is not configured.'
        );
      }

      trackEmailSubmit('pdf_email_modal');
      pushTrackingEvent('pdf_lead_captured', {
        annual_savings: result.annualSoftwareSavings,
        recommended_tools: result.recommendedStacks.map((s) => s.id).join(','),
      });

      await generateAuditPdfReport(result, input, shareUrl, parsed.data.firstName);
      setStatus('success');
    } catch (err) {
      console.error('[EmailGateModal] Lead submission error:', err);
      setStatus('error');
      setErrorMessage(
        'We had trouble connecting to the email server. Please try again or download the PDF below.'
      );
    }
  };

  const handleFallbackPdfDownload = async () => {
    await generateAuditPdfReport(result, input, getShareUrl(), firstName);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-gate-title"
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
            <h3 id="email-gate-title" className="mt-4 text-xl font-bold text-[var(--color-primary-navy)]">
              Your PDF Audit Is Downloading!
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Your audit summary has been saved for{' '}
              <strong className="text-[var(--color-primary-navy)]">{email}</strong>. Check your
              inbox if confirmation or automated delivery is enabled on our list.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleFallbackPdfDownload}
                className="w-full rounded-[8px] border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-navy)] hover:bg-[var(--color-accent-gold)]/20"
              >
                Download PDF Again
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-[8px] bg-[var(--color-primary-navy)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-navy-hover)]"
              >
                Back to Calculator
              </button>
            </div>
          </div>
        ) : (
          <>
            <span className="inline-block rounded border border-[var(--color-accent-gold)] bg-[var(--bg-warm-ivory)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-primary-navy)]">
              FREE PDF + TEMPLATE VAULT
            </span>
            <h3 id="email-gate-title" className="mt-2.5 text-xl font-bold text-[var(--color-primary-navy)]">
              Export Your Custom Stack Audit
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Unlock your 1-page PDF breakdown (ready for CPA tax prep) plus instant access to the{' '}
              <strong>Solopreneur OS Notion Template & 5 Make.com Blueprints</strong>.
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
                <label htmlFor="lead-email" className="block text-xs font-semibold text-slate-700">
                  Email Address <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  ref={emailInputRef}
                  id="lead-email"
                  type="email"
                  required
                  placeholder="you@yourdomain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-[8px] border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-navy)]/20"
                />
              </div>

              <div>
                <label htmlFor="lead-fname" className="block text-xs font-semibold text-slate-700">
                  First Name <span className="font-normal text-slate-400">(Optional, for PDF header)</span>
                </label>
                <input
                  id="lead-fname"
                  type="text"
                  placeholder="Alex"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1 w-full rounded-[8px] border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm focus:border-[var(--color-primary-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-navy)]/20"
                />
              </div>

              {errorMessage && (
                <div role="alert" className="rounded-[8px] bg-red-50 p-3 text-xs text-[var(--color-bloat)]">
                  <p>{errorMessage}</p>
                  {status === 'error' && (
                    <button
                      type="button"
                      onClick={handleFallbackPdfDownload}
                      className="mt-1.5 font-bold underline"
                    >
                      Download PDF directly anyway →
                    </button>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full rounded-[8px] bg-[var(--color-accent-gold)] px-4 py-3 text-sm font-bold text-[var(--color-primary-navy)] transition-colors hover:bg-[var(--color-accent-gold-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-navy)]"
              >
                {status === 'submitting'
                  ? 'Generating PDF & Sending...'
                  : 'Download PDF Report & Free Templates →'}
              </button>

              <p className="text-center text-[11px] text-slate-500">
                Zero spam. Unsubscribe in 1 click anytime (CAN-SPAM & CCPA compliant).
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
