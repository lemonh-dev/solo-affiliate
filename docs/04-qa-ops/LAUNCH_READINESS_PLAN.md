# Launch Readiness Plan — SOLO-STACK-US-001

## Goal Description
Prepare **solo-stack-us-001** (`SoloStack.io` — Solopreneur Stack & Subscription Bloat Calculator) for production launch on Cloudflare Pages (`$0` static export). The codebase already builds 59 static pages cleanly and passes TypeScript, ESLint, and all 39 Vitest unit tests, so launch preparation focuses on:
1. Replacing placeholder domain/brand/email references (`solostack.io`, `go.solostack.io`) if a different production domain is used, or confirming `solostack.io` as live.
2. Adding production SEO essentials (`metadataBase`, OpenGraph defaults in `src/app/layout.tsx`, and verifying `sitemap.xml`, `robots.txt`, `llms.txt`).
3. Wiring live external integrations (Kit form ID `NEXT_PUBLIC_KIT_FORM_ID` + custom fields, Cloudflare Redirect Rules for `go.[domain]` affiliate redirects).
4. Deploying `out/` to Cloudflare Pages and executing a post-deploy smoke test before affiliate program applications (PartnerStack / Impact).

---

## User Review Required
> [!IMPORTANT]
> **Strict Architecture Boundary (`GEMINI.md`)**: All changes must preserve `output: 'export'`, `trailingSlash: true`, and `images: { unoptimized: true }` in `next.config.ts`. No backend API routes, auth, or database may be introduced.

> [!WARNING]
> **External Infrastructure Steps Required**: Kit form creation, Cloudflare DNS (`CNAME` `go.[domain]` -> `*.pages.dev`, **Proxied / orange cloud ON**) + **Cloudflare Redirect Rules**, and Cloudflare Pages project environment variables cannot be completed purely in code and require your dashboard configuration.

---

## Open Questions
> [!IMPORTANT]
> Please confirm these 3 items before we apply code/config updates:
> 1. **Production Domain & Brand**: Are you launching on `solostack.io` (with `go.solostack.io`, `hello@solostack.io`, `partners@solostack.io`), or a different domain/brand name?
> 2. **Kit Lead Capture (`NEXT_PUBLIC_KIT_FORM_ID`)**: Do you already have a live Kit form ID (with custom fields `stack_annual_savings`, `recommended_tools`, `share_stack_url`), or should we keep the client-side PDF fallback active until you provide it?
> 3. **Cloudflare Pages Hosting**: Will you deploy via Cloudflare Pages Git integration (auto-building `npm run build` -> `out/`) or manual Wrangler/direct upload?

---

## Proposed Changes

### 1. Domain, Brand & Environment Centralization
Ensure all canonical URLs, affiliate links, legal/contact pages, and `llms.txt` match your confirmed production domain.

#### [MODIFY] `src/app/layout.tsx`
Add `metadataBase` driven by `NEXT_PUBLIC_SITE_URL` plus default `openGraph` and `twitter` card metadata so all 59 static pages resolve canonical social previews cleanly.
```ts
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://solostack.io').replace(/\/+$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'SoloStack.io | Solopreneur Tech Stack & Subscription Bloat Calculator',
  description:
    'Audit overlapping SaaS subscriptions, quantify Hourly Rate ROI, and estimate US Schedule C tax write-offs in under 30 seconds.',
  openGraph: {
    type: 'website',
    siteName: 'SoloStack.io',
  },
  twitter: {
    card: 'summary_large_image',
  },
};
```

#### [MODIFY] `src/data/pricing-data.json` & `public/llms.txt`
- Update `meta.affiliateBaseDomain` (`https://go.<your-domain>`) if using a custom domain other than `solostack.io`.
- Update all absolute URLs in `public/llms.txt` if using a custom domain other than `solostack.io`.

#### [MODIFY] `src/app/contact/page.tsx`, `src/components/ToolPageShell.tsx`, `src/components/SiteHeader.tsx`, `src/lib/pdf-export.ts`
- Update brand name, support emails (`hello@...`, `partners@...`), and disclosure domain text only if changing away from `SoloStack.io` / `solostack.io`.

---

### 2. External Launch Integrations (Non-Code Checklist)
```mermaid
flowchart LR
  User["Visitor"] --> CF["Cloudflare Pages (out/)"]
  User -->|"Unlock PDF"| Kit["Kit Form (NEXT_PUBLIC_KIT_FORM_ID)"]
  User -->|"Affiliate CTA"| CFRedirect["Cloudflare Redirect Rules (go.domain -> *.pages.dev, Proxied)"]
  CFRedirect -->|"302 + ?subid="| Offers["PartnerStack / Impact / Direct Offers"]
```
- **Cloudflare Pages**:
  - Build command: `npm run build`
  - Build output directory: `out`
  - Environment variables (Production & Preview):
    - `NEXT_PUBLIC_SITE_URL=https://<your-domain>`
    - `NEXT_PUBLIC_KIT_FORM_ID=<your-kit-form-id>`
- **Kit (ConvertKit)**:
  - Create custom fields: `stack_annual_savings`, `recommended_tools`, `share_stack_url`.
- **Cloudflare Redirect Rules (`go.[domain]`):**
  - Add `CNAME` record `go` -> `*.pages.dev` (**Proxied / orange cloud ON**).
  - Configure 5 `302` Redirect Rules (`bonsai`, `kit`, `systeme`, `make`, `keeper`) — see `docs/05-handoffs/HANDOFF-005-affiliate-redirect-rules.md` for Static fallback vs. Dynamic `concat()` query-string preservation.

---

## Verification Plan

### Automated Tests
Run the full CI verification loop locally after any domain/metadata edits:
```bash
npm run typecheck
npm run lint
npm test
npm run build
```

### Manual Verification (Post-Deploy Smoke Test)
1. Verify `https://<your-domain>/robots.txt`, `https://<your-domain>/sitemap.xml`, and `https://<your-domain>/llms.txt` return `200 OK` with the production domain.
2. Open `/` and at least 2 programmatic niche pages (`/stack/content-creator/`, `/stack/consultant/`) and 2 calculators (`/tools/quarterly-tax-calculator-2026/`, `/tools/scorp-tax-savings-estimator/`), confirm calculations and shareable URL state (`?t=...&c=...&r=...`) work.
3. Submit the Email Gate modal (`EmailGateModal`) and confirm both Kit subscriber capture (with custom fields) and client-side PDF download succeed.
4. Click an affiliate CTA (`go.<your-domain>/<slug>`) and verify redirect + query parameter passthrough before submitting PartnerStack / Impact applications.
