import { z } from 'zod';

export const ToolCategoryEnum = z.enum([
  'scheduling',
  'contracts',
  'invoicing',
  'email',
  'digital-products',
  'funnels',
  'automation',
  'tax-tracking',
  'custom',
]);

export const ExistingToolSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(60),
  category: ToolCategoryEnum,
  monthlyPrice: z.number().min(0).max(10000),
  replacedBy: z.array(z.string()).default([]),
});

export const LeanStackToolSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  monthlyPrice: z.number().min(0),
  replacesCategories: z.array(ToolCategoryEnum),
  avgHoursSavedPerWeek: z.number().min(0).max(40),
  affiliateSlug: z.string().min(1),
  tagline: z.string().min(1),
});

export const NicheConfigSchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  phase: z.union([z.literal(1), z.literal(2)]),
  group: z.string().min(1),
  title: z.string().min(1),
  roleLabel: z.string().min(1),
  summary: z.string().min(1),
  defaultToolIds: z.array(z.string().min(1)).min(1),
  defaultHourlyRate: z.number().min(10).max(1000).default(75),
  defaultTaxBracketPercent: z.union([z.literal(22), z.literal(24), z.literal(32)]).default(24),
  avgBloatedMonthlySpend: z.number().min(0),
  faqQuestion: z.string().min(1),
  faqAnswer: z.string().min(1),
});

export const EmailPlatformTierSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  planName: z.string().min(1),
  supportsAutomation: z.boolean(),
  freeUpToSubscribers: z.number().min(0).default(0),
  monthlyPriceByTier: z.object({
    '1000': z.number().min(0),
    '10000': z.number().min(0),
    '25000': z.number().min(0),
  }),
  affiliateSlug: z.string().min(1).nullable().default(null),
  notes: z.string().min(1),
});

export const PricingDataSchema = z
  .object({
    meta: z.object({
      version: z.string(),
      lastUpdated: z.string(),
      currency: z.literal('USD'),
      affiliateBaseDomain: z.string().url(),
    }),
    tools: z.array(ExistingToolSchema),
    leanStacks: z.array(LeanStackToolSchema),
    emailPlatforms: z.array(EmailPlatformTierSchema).min(1),
    niches: z.array(NicheConfigSchema).min(1),
  })
  .superRefine((data, ctx) => {
    const toolIds = new Set(data.tools.map((t) => t.id));
    const seenSlugs = new Set<string>();

    data.niches.forEach((niche, idx) => {
      if (seenSlugs.has(niche.slug)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate niche slug: ${niche.slug}`,
          path: ['niches', idx, 'slug'],
        });
      }
      seenSlugs.add(niche.slug);

      niche.defaultToolIds.forEach((toolId, toolIdx) => {
        if (!toolIds.has(toolId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Unknown defaultToolId "${toolId}" in niche "${niche.slug}"`,
            path: ['niches', idx, 'defaultToolIds', toolIdx],
          });
        }
      });
    });
  });

export const CalculatorInputSchema = z.object({
  selectedToolIds: z.array(z.string()).default([]),
  customTools: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(40),
        monthlyPrice: z.number().min(0).max(10000),
      })
    )
    .default([]),
  hourlyRate: z.number().min(10).max(1000).default(75),
  manualHoursSavedOverride: z.number().min(0).max(40).nullable().default(null),
  taxBracketPercent: z.union([z.literal(22), z.literal(24), z.literal(32)]).default(24),
  placementSubId: z.string().default('calc_main_card'),
});

export type ExistingTool = z.infer<typeof ExistingToolSchema>;
export type LeanStackTool = z.infer<typeof LeanStackToolSchema>;
export type EmailPlatformTier = z.infer<typeof EmailPlatformTierSchema>;
export type NicheConfig = z.infer<typeof NicheConfigSchema>;
export type PricingData = z.infer<typeof PricingDataSchema>;
export type CalculatorInput = z.infer<typeof CalculatorInputSchema>;
