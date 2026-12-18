# HANDOFF-006: GTM Web Snippet, Value-Based Conversion Tracking (`WBS 1.3`) & `robots.txt` Content Signals

**Project:** `SOLO-STACK-US-001` — **SoloStackLM** (`https://solostacklm.com`)
**Task Reference:** `WBS 1.3` (GTM & Value-Based Conversion Tracking) + Agent-Ready `Content-Signal`
**Status:** Completed, Verified & Pushed to `origin/main`
**Last Updated:** 2026-12-18
**Commits:** `0b2612d` (GTM & VBB tracking), `cbcfaf1` (`Content-Signal` in `robots.txt`)
**Architecture Compliance:** 100% Static Export (`output: 'export'`, zero server routes, zero DB)

---

## 1. Summary of Changes

### A. GTM Web Snippet (`GTM-WJFVDWVM`)
- **`src/app/layout.tsx`**:
  - Reads `NEXT_PUBLIC_GTM_ID` with fallback to `GTM-WJFVDWVM` and validates against `/^GTM-[A-Z0-9]+$/i`.
  - Injects the GTM Web loader via Next.js `<Script id="gtm-script" strategy="afterInteractive">` and the standard `<noscript>` iframe fallback inside `<body>`.
- **`.env.example`**:
  - Added `NEXT_PUBLIC_GTM_ID=GTM-WJFVDWVM`.

### B. Client-Side `dataLayer` & Value-Based Bidding (VBB) Events
- **`src/lib/analytics.ts`**:
  - Declares `window.dataLayer` and exports `pushTrackingEvent`, `AFFILIATE_VALUE_MAP`, `trackToolSelected`, `trackSavingsCalculated`, and `trackAffiliateClick`.
  - Every pushed event includes `event`, `event_id` (via `crypto.randomUUID()` with safe fallback), and `currency: 'USD'`.
  - SSR-safe (`typeof window === 'undefined'` guard).
- **`src/lib/__tests__/analytics.test.ts`**:
  - 5 Vitest unit tests verifying `dataLayer` initialization, SSR safety, `AFFILIATE_VALUE_MAP` + fallback (`10`), `tool_selected`, and `savings_calculated`.

### C. UI Event Wiring
- **`src/components/Calculator.tsx`**:
  - `tool_selected`: Fires when a user selects a preset SaaS tool or adds a custom subscription.
  - `savings_calculated`: Fires after user interaction (debounced `1200ms`, deduplicated by result signature).
  - `affiliate_link_clicked`: Fires when clicking any recommended lean-stack affiliate CTA (`rec.affiliateSlug`, `placementSubId`).
- **`src/components/TrackedAffiliateLink.tsx`** & **`src/components/ToolPageShell.tsx`**:
  - Lightweight `'use client'` wrapper around `<a target="_blank" rel="nofollow sponsored noopener">` so all `/tools/*` affiliate CTAs fire `affiliate_link_clicked` with `(cta.slug, toolSlug)` while keeping `ToolPageShell` a Server Component.

### D. `robots.txt` Content Signals
- Replaced `src/app/robots.ts` with static **`public/robots.txt`** declaring AI & search content preferences:
  ```txt
  User-agent: *
  Content-Signal: ai-train=no, search=yes, ai-input=yes
  Allow: /

  Sitemap: https://solostacklm.com/sitemap.xml
  ```

---

## 2. Value-Based Bidding (VBB) Event Matrix

| Event Name | Trigger | `value` (USD) | Key Payload Fields |
| :--- | :--- | :--- | :--- |
| `tool_selected` | User selects a preset tool or adds a custom subscription | `1` | `event_id`, `currency`, `tool_id`, `selected_count`, `is_custom`, `subid` |
| `savings_calculated` | Debounced (`1200ms`) after user modifies stack, rate, or tax bracket | `2` (if `annual_savings > 0`) / `0.5` | `event_id`, `currency`, `annual_savings`, `total_first_year_impact`, `tool_count`, `subid` |
| `affiliate_link_clicked` | User clicks any `go.solostacklm.com/<slug>` CTA (Main Calculator, Niche pages, or `/tools/*`) | Mapped by slug (below) | `event_id`, `currency`, `tool_slug`, `subid`, `value` |

### `AFFILIATE_VALUE_MAP` (Expected Value per Outbound Click)
| Partner Slug | `value` (USD) |
| :--- | :--- |
| `systeme` | `25` |
| `kit` | `25` |
| `bonsai` | `15` |
| `keeper` | `15` |
| `make` | `8` |
| *(fallback / unknown)* | `10` |

---

## 3. Verification & Next Ops Steps

### Automated Checks (All Passed)
- `npm run typecheck` (`tsc --noEmit`) — Passed
- `npm run lint` (`next lint`) — No warnings or errors
- `npm test` (`vitest run`) — 12 test files, 44 tests passed
- `npm run build` (`next build` static export) — Exported cleanly to `out/` (including `out/robots.txt`)

### Post-Deploy Ops Checklist (GTM & Cloudflare)
1. **Cloudflare Pages Env Var:** Confirm `NEXT_PUBLIC_GTM_ID=GTM-WJFVDWVM` is set in Cloudflare Pages project settings (also defaulted in code).
2. **GTM Preview / Tag Assistant:** Open `https://solostacklm.com` in GTM Preview for container `GTM-WJFVDWVM` and verify `tool_selected`, `savings_calculated`, and `affiliate_link_clicked` appear in `dataLayer` with `event_id`, `currency: 'USD'`, and `value`.
3. **GA4 / Google Ads Mapping:** Map `event`, `value`, `currency`, `tool_slug`, and `subid` to GA4 events and Google Ads Value-Based Bidding conversions inside GTM.
4. **Robots Check:** Confirm `https://solostacklm.com/robots.txt` serves the `Content-Signal` directive.
