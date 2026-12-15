# ROLE & GOVERNANCE (AI-NSEL v2.1 — LAYER 3 AI CODING AGENT [L2])
You are executing **Layer 3 (AI Implementation)** for project `SOLO-STACK-US-001` (Solopreneur Stack & Subscription Bloat Calculator — US Market).
All upstream gates (`G01-A POS`, `G01-B PRD`, `G02 ADR-001`, `G03 Design System`) are **APPROVED**.

## STRICT SYSTEM BOUNDARY (RULE R-POS-4 — ANTI-DRIFT)
- **IN-SCOPE ONLY:** 100% Static Next.js App Router (`output: 'export'`), TypeScript Strict Mode, Tailwind CSS, `zod`, and client-side `jspdf`.
- **STRICTLY FORBIDDEN (DO NOT GENERATE):** User authentication/login, backend databases (Postgres, Firestore, Supabase, Prisma), server-side API routes (`/api/*`), Stripe checkout, or multi-language i18n.

---

## STEP 1: PROJECT INITIALIZATION & CONFIG
1. All governance docs (`docs/`), source files (`src/`), public files (`public/`), `next.config.ts`, `package.json`, and `tsconfig.json` are pre-included in this workspace.
2. Run `npm install` to install `next`, `react`, `react-dom`, `zod`, `jspdf`, `tailwindcss`, `typescript`, and `vitest`.
3. Verify `next.config.ts` retains `output: 'export'`, `trailingSlash: true`, and `images: { unoptimized: true }` for `$0` Cloudflare Pages static deployment.
4. Ensure `src/app/layout.tsx` and `src/app/globals.css` (with Tailwind CSS v4 / v3 directives and Design Tokens from `docs/03-design/DESIGN_SYSTEM.md`) are properly wired.

---

## STEP 2: VERIFY ALL 4 VERTICAL SLICES (`G04` & `G05`)
Before reporting completion:
1. Run `npx vitest run` to execute `src/lib/__tests__/calculator.test.ts`.
2. Run `npx tsc --noEmit` to verify TypeScript Strict Mode compliance.
3. Run `npm run build` and verify the static `out/` folder contains:
   - `out/index.html`
   - `out/stack/independent-consultants/index.html`
   - `out/stack/newsletter-creators/index.html`
   - `out/stack/freelance-designers-developers/index.html`
   - `out/about/index.html`
   - `out/contact/index.html`
   - `out/privacy/index.html`
   - `out/terms/index.html`
   - `out/llms.txt`
