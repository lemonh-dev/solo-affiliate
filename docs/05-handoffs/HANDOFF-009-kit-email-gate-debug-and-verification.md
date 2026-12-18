# HANDOFF-009: Kit Email Gate Debug & Error-Handling Fix (`WBS 1.7`)

**Project:** `SOLO-STACK-US-001` — **SoloStackLM** (`https://solostacklm.com`)
**Task Reference:** `WBS 1.7` — Debug & Verify Kit Email Gate Lead Capture (`stack_annual_savings`, `recommended_tools`, `share_stack_url`)
**Status:** Fixed & Verified Locally (Pending Cloudflare Pages `NEXT_PUBLIC_KIT_FORM_ID` Update to Numeric Form ID & Redeploy)
**Last Updated:** 2026-12-18
**Architecture Compliance:** 100% Static Export (`output: 'export'`, zero server routes, zero DB)

---

## 1. Root Cause Analysis

### A. Kit Endpoint Rejects Share UID (`5e890ce351`) — Requires Numeric Form ID
Tested `POST https://app.kit.com/forms/5e890ce351/subscriptions` directly via `curl`:
- **Without `Accept: application/json`:** returns **`HTTP/1.1 404 Not Found`** (HTML 404 page).
- **With `Accept: application/json`** (matching `EmailGateModal.tsx`): returns **`HTTP/1.1 200 OK`** with a failure JSON body:
  ```json
  {
    "consent": null,
    "status": "failed",
    "errors": {
      "fields": ["form"],
      "messages": ["Form Couldn't find a form for this request"]
    }
  }
  ```
- **Conclusion:** Kit's public subscription endpoint (`POST https://app.kit.com/forms/<ID>/subscriptions`) requires the **numeric Form ID** from the Kit editor URL (`/forms/designers/<NUMERIC_ID>/edit`), not the 10-character share UID (`5e890ce351`).

### B. Silent Failure Bug in `src/components/EmailGateModal.tsx`
- Confirmed `kitFormId` defaults to `process.env.NEXT_PUBLIC_KIT_FORM_ID || 'YOUR_KIT_FORM_ID'` (not overridden by `src/components/CalculatorClientShell.tsx`).
- Confirmed `FormData` payload uses the exact required keys: `email_address`, optional `first_name`, `fields[stack_annual_savings]`, `fields[recommended_tools]`, and `fields[share_stack_url]`.
- **Bug:** Previously, `EmailGateModal.tsx` only checked `if (!response.ok)`. Because Kit returns **HTTP `200 OK`** with `"status": "failed"` when `Accept: application/json` is sent to an invalid form ID, `response.ok` evaluated to `true`, causing the modal to fire `pdf_lead_captured`, download the PDF, and display success without logging or surfacing the error.

### C. Local Static Bundle (`out/`) Check
- Inspected `out/_next/static/chunks/211-eabad740162376cc.js` and `out/_next/static/chunks/app/tools/schedule-c-deduction-checklist/page-e00cbe7061ba7577.js`.
- `5e890ce351` is **not** baked into the local `out/` bundle because only `.env.example` (`NEXT_PUBLIC_KIT_FORM_ID=YOUR_KIT_FORM_ID`) exists locally; without `.env.local`, Next.js leaves the un-inlined fallback `NEXT_PUBLIC_KIT_FORM_ID || "YOUR_KIT_FORM_ID"`.
- Both `src/components/EmailGateModal.tsx` and `src/components/tools/ScheduleCChecklistTool.tsx` read `process.env.NEXT_PUBLIC_KIT_FORM_ID` at build time.

---

## 2. Code Fix Applied

Updated `src/components/EmailGateModal.tsx`:
- Safely parses the JSON response from `https://app.kit.com/forms/${kitFormId}/subscriptions` (falling back cleanly if non-JSON HTML is returned).
- Treats the submission as failed if **either** `!response.ok` **or** `responsePayload?.status === 'failed'`.
- Logs structured, non-secret diagnostics via `console.error` (`httpStatus`, `kitStatus`, and Kit's first error message) on failure, and `console.warn` when `NEXT_PUBLIC_KIT_FORM_ID` is unconfigured (`YOUR_KIT_FORM_ID`).

---

## 3. Verification Gate Results

All 4 required checks passed sequentially with zero errors:
- `npm run typecheck` (`tsc --noEmit`) — Passed (0 errors)
- `npm run lint` (`next lint`) — Passed (No ESLint warnings or errors)
- `npm test` (`vitest run`) — Passed (12 test files, 45/45 tests)
- `npm run build` (`next build`) — Passed (58/58 static pages exported to `out/`)

---

## 4. Next Action Required (Operator / Cloudflare Pages)

1. In Kit, open the form editor and copy the **numeric Form ID** from the URL (`/forms/designers/<NUMERIC_ID>/edit`).
2. In **Cloudflare Pages → Settings → Environment variables**, update `NEXT_PUBLIC_KIT_FORM_ID` from `5e890ce351` to that numeric Form ID (for Production and Preview).
3. Push this commit / trigger a fresh Cloudflare Pages deploy so Next.js bakes the numeric Form ID into the static bundle.
4. Submit a live test email on `https://solostacklm.com` and verify the subscriber appears in **Kit → Subscribers** with `stack_annual_savings`, `recommended_tools`, and `share_stack_url` populated.

---

## 5. Files Changed

- `src/components/EmailGateModal.tsx`
- `docs/05-handoffs/HANDOFF-009-kit-email-gate-debug-and-verification.md` *(new)*
