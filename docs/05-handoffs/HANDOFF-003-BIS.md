# MASTER HANDOFF SPECIFICATION — AI-NSEL v2.1 & LEMONH BIS STANDARD

**Project ID:** `SOLO-STACK-US-001` (Solopreneur Stack & Subscription Bloat Calculator — US Market)  
**Governance Framework:** AI-NSEL v2.1 (`G01-A`, `G01-B`, `G02`, `G03` APPROVED) + DESIGN2CODE v0.1 (Layer 3: Google Antigravity)  
**Visual Identity Standard:** Lemonh Brand Identity System (`LEMONH-BIS` / Brand Standard v1.2)

---

## 1. STRICT SYSTEM BOUNDARY (RULE R-POS-4 — ANTI-DRIFT)

- **IN-SCOPE ONLY:**
  - Static Next.js App Router (`output: 'export'`) deployed on Cloudflare Pages (`$0/mo`).
  - TypeScript Strict Mode (`strict: true`), Tailwind CSS, `zod` schema validation, and dynamic client-side `jspdf`.
  - Pure client-side state encoded via URL query parameters (`?t=...&c=...&r=...&h=...&tx=...`).
  - Kit (ConvertKit) public form API integration (`NEXT_PUBLIC_KIT_FORM_ID` only) + Dub.co `SubID` affiliate links.
- **STRICTLY FORBIDDEN (REJECT & DO NOT GENERATE):**
  - User authentication/login (`NextAuth`, `Firebase Auth`, `Clerk`).
  - Backend databases (`PostgreSQL`, `Firestore`, `Supabase`, `Prisma`).
  - Server-side API routes (`/api/*`), Stripe Checkout, or multi-language i18n.

---

## 2. LEMONH BRAND IDENTITY SYSTEM (BIS) — TOKEN-FIRST SPECIFICATION

Enforce strict token consistency across `src/app/globals.css`, React UI components, and generated PDF reports:

### 2.1. Color Palette Tokens (`src/app/globals.css`)

```css
:root {
  /* Lemonh Core Brand Tokens */
  --color-primary-navy: #2B2B56;        /* Primary CTA, active cards, headings, PDF header */
  --color-primary-navy-hover: #202042;  /* Primary button hover */
  --color-accent-gold: #D6B76C;         /* Hero badge, borders, PDF export CTA, accent rules */
  --color-accent-gold-hover: #C5A456;   /* Gold CTA & card border hover */

  /* Academic & Financial Surface Hierarchy */
  --bg-canvas: #F8FAFC;                 /* Page background */
  --bg-card: #FFFFFF;                   /* Interactive panels & legal containers */
  --bg-warm-ivory: #FDFBF7;             /* Audit summary card & disclosure callouts */
  --border-subtle: #E2E8F0;             /* Default card border */

  /* Semantic Financial States (WCAG 2.2 AA Compliant >= 4.5:1) */
  --color-savings: #047857;             /* Net annual savings figure (~5.2:1 on #FDFBF7) */
  --color-bloat: #B91C1C;               /* Bloated spend strike-through & validation errors */
}
```
