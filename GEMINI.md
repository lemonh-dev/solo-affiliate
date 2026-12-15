# GEMINI.md — SOLO-STACK-US-001

## Project Overview
Solopreneur Stack & Subscription Bloat Calculator (`solo-stack-us-001`), built with Next.js App Router (`output: 'export'`), TypeScript (`strict: true`), Tailwind CSS v4, `zod`, and client-side `jspdf`.

## Architecture Boundaries (Strict)
- **100% Static Export**: `next.config.ts` must keep `output: 'export'`, `trailingSlash: true`, and `images: { unoptimized: true }` for `$0` Cloudflare Pages static hosting.
- **Forbidden**: Do NOT add user authentication/login, backend databases (Postgres, Firestore, Supabase, Prisma), server-side API routes (`/api/*`), Stripe checkout, or multi-language i18n.
- **Validation**: Validate structured pricing/calculator data with `zod` (`src/lib/schema.ts`) and handle URL query parsing defensively (`src/lib/url-state.ts`).

## Verification Commands
Run these locally before finishing any change (also enforced in `.github/workflows/ci.yml`):
- `npm run typecheck` — TypeScript strict check (`tsc --noEmit`)
- `npm run lint` — ESLint check (`next lint`)
- `npm test` — Vitest unit tests (`vitest run`)
- `npm run build` — Production static export to `out/`
