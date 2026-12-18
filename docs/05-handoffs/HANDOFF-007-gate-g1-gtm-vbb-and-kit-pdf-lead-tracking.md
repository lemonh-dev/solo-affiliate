# HANDOFF-007: Gate G1 Completion — GTM VBB Event Alignment (`WBS 1.3 / 2.1.2`) & Kit Email Gate PDF Micro-Conversion (`WBS 1.7`)

**Project:** `SOLO-STACK-US-001` — **SoloStackLM** (`https://solostacklm.com`)
**Task Reference:** Gate G1 — `WBS 1.3` / `2.1.2` (GTM & Value-Based Conversion Tracking) + `WBS 1.7` (Kit Email Gate PDF + Micro-Conversion Event)
**Status:** Completed, Verified & Pushed to `origin/main`
**Last Updated:** 2026-12-18
**Architecture Compliance:** 100% Static Export (`output: 'export'`, zero server routes, zero DB)

---

## 1. Summary of Changes

### A. GTM & Value-Based Conversion Tracking (`WBS 1.3` / `2.1.2`)
- **`src/lib/analytics.ts`**:
  - Extended `TrackingEventName` union to include `'pdf_lead_captured'` alongside `'tool_selected'`, `'savings_calculated'`, and `'affiliate_link_clicked'`.
  - Preserved `AFFILIATE_VALUE_MAP` (`bonsai: 15`, `make: 8`, `systeme: 25`, `kit: 25`, `keeper: 15`, fallback `10`), `event_id` (`crypto.randomUUID()` with safe fallback), and `currency: 'USD'`.
  - Updated `trackToolSelected` to emit `tool_count` and optional `selected_tools` (comma-separated) while retaining `selected_count` for backward compatibility.
- **`src/app/layout.tsx`**:
  - Verified `NEXT_PUBLIC_GTM_ID` (defaulting to `GTM-WJFVDWVM`), `<Script id="gtm-script" strategy="afterInteractive">`, and `<noscript>` GTM iframe fallback inside `<body>`.
  - Moved `<Script id="gtm-script">` inside `<body>` and added `suppressHydrationWarning` to `<html>` and `<body>` to resolve Next.js App Router hydration mismatch.
- **`src/components/Calculator.tsx`**:
  - Updated `tool_selected` firing condition in `toggleTool` and `handleAddCustomTool` to trigger only when total selected tools `>= 2`, passing `tool_count` and `selected_tools`.
  - Tightened `savings_calculated` effect guard to fire only when `result.annualSoftwareSavings > 0` (`annual_savings`).
  - Verified all outbound `https://go.solostacklm.com/<slug>` links retain `target="_blank"`, `rel="nofollow sponsored noopener"`, and `onClick={() => trackAffiliateClick(rec.affiliateSlug, placementSubId)}`.

### B. Kit Email Gate PDF & Micro-Conversion (`WBS 1.7`)
- **`src/components/EmailGateModal.tsx`**:
  - Verified `NEXT_PUBLIC_KIT_FORM_ID` POST submission to `https://app.kit.com/forms/${kitFormId}/subscriptions` with `email_address`, `first_name`, `fields[stack_annual_savings]`, `fields[recommended_tools]`, and `fields[share_stack_url]`, plus intact `website_url` honeypot guard.
  - Added `pushTrackingEvent('pdf_lead_captured', { annual_savings, recommended_tools })` immediately after successful form submission and before triggering `generateAuditPdfReport`.
- **`.env.example`**:
  - Ordered and confirmed environment variables:
    ```env
    NEXT_PUBLIC_SITE_URL=https://solostacklm.com
    NEXT_PUBLIC_GTM_ID=GTM-WJFVDWVM
    NEXT_PUBLIC_KIT_FORM_ID=YOUR_KIT_FORM_ID
    ```

### C. Unit Tests
- **`src/lib/__tests__/analytics.test.ts`**:
  - Updated test coverage to assert `tool_count`, `selected_tools`, and `pdf_lead_captured` (`annual_savings`, `recommended_tools`, `currency: 'USD'`, `event_id`).

---

## 2. Updated `dataLayer` Event Matrix (Gate G1)

| Event Name | Trigger | `value` (USD) | Key Payload Fields |
| :--- | :--- | :--- | :--- |
| `tool_selected` | User selects a tool or adds a custom tool with total selected tools `>= 2` | `1` | `event_id`, `currency`, `tool_id`, `tool_count`, `selected_count`, `selected_tools`, `is_custom`, `subid` |
| `savings_calculated` | Debounced (`1200ms`) after user interaction when `annualSoftwareSavings > 0` | `2` | `event_id`, `currency`, `annual_savings`, `total_first_year_impact`, `tool_count`, `subid` |
| `pdf_lead_captured` | Immediately after successful Kit Email Gate submission (before PDF download) | — | `event_id`, `currency`, `annual_savings`, `recommended_tools` |
| `affiliate_link_clicked` | User clicks any `go.solostacklm.com/<slug>` CTA | `AFFILIATE_VALUE_MAP[slug] ?? 10` | `event_id`, `currency`, `tool_slug`, `subid`, `value` |

---

## 3. Verification Gate Results

All checks passed sequentially with zero errors:
- `npx tsc --noEmit` — Passed (0 errors)
- `npm run lint` — Passed (No ESLint warnings or errors)
- `npx vitest run` — Passed (12 test files, 44/44 tests)
- `npm run build` — Passed (58/58 static pages exported cleanly to `out/`)

---

## 4. Post-Deploy Ops Checklist (Cloudflare Pages & GTM)

1. **Cloudflare Pages Env Vars:** Set `NEXT_PUBLIC_SITE_URL=https://solostacklm.com`, `NEXT_PUBLIC_GTM_ID=GTM-WJFVDWVM`, and the production `NEXT_PUBLIC_KIT_FORM_ID` (replacing `YOUR_KIT_FORM_ID`), then trigger a fresh deployment.
2. **GTM Preview / Tag Assistant (`GTM-WJFVDWVM`):** Verify all 4 events (`tool_selected`, `savings_calculated`, `pdf_lead_captured`, `affiliate_link_clicked`) appear in `dataLayer` with unique `event_id` and `currency: 'USD'`.
3. **Kit Form End-to-End Test:** Submit a test email in the PDF Email Gate modal on production and confirm subscriber creation with custom fields (`stack_annual_savings`, `recommended_tools`, `share_stack_url`) and automatic PDF download.
4. **CAPI / Enhanced Conversions Mapping:** Wire `pdf_lead_captured` and `affiliate_link_clicked` (`event_id` deduplication) in GTM Web + Server-Side container before Gate G1 sign-off.
