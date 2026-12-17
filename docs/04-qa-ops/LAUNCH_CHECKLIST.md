# Launch Checklist — SOLO-STACK-US-001

## Strategy: Launch First -> Attach Approved Affiliate Links Later
- Affiliate networks (PartnerStack, Impact) review live websites (real domain, working calculators, `/privacy`, `/terms` FTC disclosure) before approving offers.
- All affiliate CTAs route through `https://go.<domain>/<slug>` (`bonsai`, `kit`, `systeme`, `make`, `keeper` in `src/data/pricing-data.json`).
- Point those 5 slugs via **Cloudflare Redirect Rules** (`$0/mo`, `302 Temporary Redirect`) to each tool's official homepage before launch (no 404s), then swap destination URLs in Cloudflare Dashboard once approved — **no code changes or redeploy needed** (see `docs/05-handoffs/HANDOFF-005-affiliate-redirect-rules.md`).

---

## Phase 1 — Pre-Launch (Code, DNS & Deploy)
- [ ] Confirm production domain (e.g., `solostack.io`) and contact emails (`hello@<domain>`, `partners@<domain>`).
- [ ] Update domain/brand references if different from `solostack.io` (`src/data/pricing-data.json`, `public/llms.txt`, `src/app/{layout,page,contact}/page.tsx`, `src/components/{SiteHeader,ToolPageShell}.tsx`, `src/lib/pdf-export.ts`).
- [ ] Run full local verification loop:
  - [ ] `npm run typecheck`
  - [ ] `npm run lint`
  - [ ] `npm test`
  - [ ] `npm run build`
- [ ] Configure Cloudflare DNS:
  - [ ] Root domain pointing to Cloudflare Pages.
  - [ ] `go` subdomain `CNAME` -> `*.pages.dev` (**Proxied / orange cloud ON** so Cloudflare Edge Redirect Rules execute).
- [ ] Configure **Cloudflare Redirect Rules** (`Rules -> Redirect Rules`, `302`) for 5 slugs (`bonsai`, `kit`, `systeme`, `make`, `keeper`) pointing to official SaaS homepages with **Preserve query string = ON** (for fallback URLs without query params).
- [ ] (Optional before launch, can add right after) Create Kit Form + custom fields (`stack_annual_savings`, `recommended_tools`, `share_stack_url`) and set `NEXT_PUBLIC_KIT_FORM_ID`.
- [ ] Configure Cloudflare Pages project:
  - [ ] Build command: `npm run build`
  - [ ] Output directory: `out`
  - [ ] Env vars: `NEXT_PUBLIC_SITE_URL=https://<domain>`, `NEXT_PUBLIC_KIT_FORM_ID=<id>`
- [ ] Deploy and run post-deploy smoke test:
  - [ ] `https://<domain>/robots.txt` returns `200 OK`
  - [ ] `https://<domain>/sitemap.xml` returns `200 OK`
  - [ ] `https://<domain>/llms.txt` returns `200 OK`
  - [ ] Home `/`, `/stack/*`, `/tools/*` calculate and share URL state (`?t=...&c=...&r=...`) properly
  - [ ] Email Gate modal & client-side PDF download work
  - [ ] `go.<domain>/<slug>` redirects cleanly without 404

---

## Phase 2 — Post-Launch (Affiliate Approval & SEO)
- [ ] Submit PartnerStack / Impact affiliate applications using the live production URL.
- [ ] Replace Cloudflare Redirect Rule fallback destination URLs with approved affiliate links for `bonsai`, `kit`, `systeme`, `make`, and `keeper` (use **Dynamic** `concat("<affiliate_url>&", http.request.uri.query)` with **Preserve query string = OFF** whenever the affiliate URL already contains query params such as `?sa=` or `?pc=`; keep **Static** + **Preserve query string = ON** for fallback URLs).
- [ ] Test live affiliate link click + `subId` passthrough end-to-end.
- [ ] Submit `https://<domain>/sitemap.xml` to Google Search Console and Bing Webmaster Tools.
