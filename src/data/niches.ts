import { PRICING_DATA } from '@/lib/calculator';
import type { NicheConfig } from '@/lib/schema';

export type { NicheConfig };

export const SOLOPRENEUR_NICHES: NicheConfig[] = PRICING_DATA.niches;

export function getNicheBySlug(slug: string): NicheConfig | undefined {
  return SOLOPRENEUR_NICHES.find((niche) => niche.slug === slug);
}
