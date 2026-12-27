import type { MetadataRoute } from 'next';
import { SOLOPRENEUR_NICHES } from '@/data/niches';
import { FREE_TOOLS_CATALOG } from '@/lib/tools/tool-catalog';

export const dynamic = 'force-static';

const getBaseUrl = (): string => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || 'https://solostacklm.com';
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
      url: `${baseUrl}/templates/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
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

  const reportRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/reports/2026-us-solopreneur-saas-bloat-report/`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
  ];

  const toolRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/tools/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    ...FREE_TOOLS_CATALOG.map((tool) => ({
      url: `${baseUrl}/tools/${tool.slug}/`,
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

  return [...staticRoutes, ...reportRoutes, ...toolRoutes, ...nicheRoutes];
}
