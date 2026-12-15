import { PRICING_DATA } from './calculator';

export interface AffiliateCtaItem {
  slug: 'make' | 'bonsai' | 'kit' | 'systeme' | 'keeper';
  title: string;
  description: string;
  badge?: string;
  ctaLabel: string;
}

export function buildAffiliateUrl(slug: string, subId: string): string {
  return `${PRICING_DATA.meta.affiliateBaseDomain}/${slug}?subid=${encodeURIComponent(subId)}`;
}

export function buildMainCalculatorUrl(options?: {
  toolIds?: string[];
  hourlyRate?: number;
  hoursSaved?: number;
  taxBracket?: 22 | 24 | 32;
}): string {
  if (!options) return '/';
  const params = new URLSearchParams();

  if (options.toolIds && options.toolIds.length > 0) {
    params.set('t', options.toolIds.join(','));
  }
  if (
    typeof options.hourlyRate === 'number' &&
    Number.isFinite(options.hourlyRate) &&
    options.hourlyRate >= 10 &&
    options.hourlyRate <= 1000
  ) {
    params.set('r', String(Math.round(options.hourlyRate)));
  }
  if (
    typeof options.hoursSaved === 'number' &&
    Number.isFinite(options.hoursSaved) &&
    options.hoursSaved >= 0 &&
    options.hoursSaved <= 40
  ) {
    params.set('h', String(Number(options.hoursSaved.toFixed(1))));
  }
  if (options.taxBracket === 22 || options.taxBracket === 24 || options.taxBracket === 32) {
    params.set('tx', String(options.taxBracket));
  }

  const qs = params.toString();
  return qs ? `/?${qs}` : '/';
}

export function formatUSD(amount: number, maxDecimals: number = 0): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(safeAmount);
}

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Number((Math.round((value + Number.EPSILON) * 100) / 100).toFixed(2));
}
