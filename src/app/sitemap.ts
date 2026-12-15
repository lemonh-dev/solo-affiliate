import type { MetadataRoute } from 'next';
import { SOLOPRENEUR_NICHES } from '@/data/niches';

export const dynamic = 'force-static';

const getBaseUrl = (): string => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || 'https://solostack.io';
  return raw.replace(/\/+$/, '');
};

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about/`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact/`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy/`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms/`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
  ];

  const toolSlugs = [
    'hourly-rate-roi-calculator',
    'email-list-cost-calculator',
    'salary-to-freelance-rate',
    'creator-net-margin-calculator',
    'mileage-home-office-calculator',
    'quarterly-tax-calculator-2026',
    'schedule-c-deduction-checklist',
    'scorp-tax-savings-estimator',
  ];

  const toolRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/tools/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    ...toolSlugs.map((slug) => ({
      url: `${baseUrl}/tools/${slug}/`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    })),
  ];

  const nicheRoutes: MetadataRoute.Sitemap = SOLOPRENEUR_NICHES.map((niche) => ({
    url: `${baseUrl}/stack/${niche.slug}/`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  return [...staticRoutes, ...toolRoutes, ...nicheRoutes];
}
