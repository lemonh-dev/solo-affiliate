import { execFileSync } from 'node:child_process';
import type { MetadataRoute } from 'next';
import { SOLOPRENEUR_NICHES } from '@/data/niches';
import { SOLOPRENEUR_TEMPLATES } from '@/data/templates';
import { FREE_TOOLS_CATALOG } from '@/lib/tools/tool-catalog';

export const dynamic = 'force-static';

const getBaseUrl = (): string => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || 'https://solostacklm.com';
  return raw.replace(/\/+$/, '');
};

const isShallowGitRepo = ((): boolean => {
  try {
    return (
      execFileSync('git', ['rev-parse', '--is-shallow-repository'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim() === 'true'
    );
  } catch {
    return true;
  }
})();

function getRouteLastModified(files: string[], fallbackIso: string): Date {
  if (!isShallowGitRepo && files.length > 0) {
    try {
      const output = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...files], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
      if (output) {
        const parsed = new Date(output);
        if (!Number.isNaN(parsed.getTime())) {
          return parsed;
        }
      }
    } catch {
      // Fall through to deterministic fallback date
    }
  }
  return new Date(fallbackIso);
}

const TOOL_FALLBACK_DATES: Record<string, string> = {
  'hourly-rate-roi-calculator': '2026-12-27T04:00:00.000Z',
  'salary-to-freelance-rate': '2026-12-27T04:00:00.000Z',
  'email-list-cost-calculator': '2026-12-18T03:06:36.000Z',
  'creator-net-margin-calculator': '2026-12-18T03:06:36.000Z',
  'mileage-home-office-calculator': '2026-12-18T03:06:36.000Z',
  'quarterly-tax-calculator-2026': '2026-12-24T01:44:15.000Z',
  'schedule-c-deduction-checklist': '2026-12-24T01:44:15.000Z',
  'scorp-tax-savings-estimator': '2026-12-18T03:06:36.000Z',
};

const TOOL_EXTRA_FILES: Record<string, string[]> = {
  'hourly-rate-roi-calculator': [
    'src/components/tools/HourlyRateRoiTool.tsx',
    'src/lib/tools/hourly-rate-roi.ts',
  ],
  'salary-to-freelance-rate': [
    'src/components/tools/SalaryToFreelanceTool.tsx',
    'src/lib/tools/salary-to-freelance.ts',
  ],
  'email-list-cost-calculator': [
    'src/components/tools/EmailListCostTool.tsx',
    'src/lib/tools/email-list-cost.ts',
  ],
  'creator-net-margin-calculator': [
    'src/components/tools/CreatorNetMarginTool.tsx',
    'src/lib/tools/creator-net-margin.ts',
  ],
  'mileage-home-office-calculator': [
    'src/components/tools/MileageHomeOfficeTool.tsx',
    'src/lib/tools/mileage-home-office.ts',
  ],
  'quarterly-tax-calculator-2026': [
    'src/components/tools/QuarterlyTax2026Tool.tsx',
    'src/lib/tools/quarterly-tax-2026.ts',
  ],
  'schedule-c-deduction-checklist': [
    'src/components/tools/ScheduleCChecklistTool.tsx',
    'src/lib/tools/schedule-c-checklist.ts',
  ],
  'scorp-tax-savings-estimator': [
    'src/components/tools/SCorpTaxSavingsTool.tsx',
    'src/lib/tools/scorp-tax-savings.ts',
  ],
};

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: getRouteLastModified(
        ['src/app/page.tsx', 'src/components/Calculator.tsx', 'src/data/pricing-data.json'],
        '2026-12-24T01:44:15.000Z'
      ),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/templates/`,
      lastModified: getRouteLastModified(
        ['src/app/templates/page.tsx', 'src/data/templates.ts'],
        '2026-12-27T03:48:26.000Z'
      ),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about/`,
      lastModified: getRouteLastModified(['src/app/about/page.tsx'], '2026-12-18T03:06:36.000Z'),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact/`,
      lastModified: getRouteLastModified(['src/app/contact/page.tsx'], '2026-12-18T03:06:36.000Z'),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy/`,
      lastModified: getRouteLastModified(['src/app/privacy/page.tsx'], '2026-12-18T03:06:36.000Z'),
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms/`,
      lastModified: getRouteLastModified(['src/app/terms/page.tsx'], '2026-12-18T03:06:36.000Z'),
      changeFrequency: 'yearly',
      priority: 0.4,
    },
  ];

  const reportRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/reports/2026-us-solopreneur-saas-bloat-report/`,
      lastModified: getRouteLastModified(
        ['src/app/reports/2026-us-solopreneur-saas-bloat-report/page.tsx'],
        '2026-12-24T01:44:15.000Z'
      ),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
  ];

  const toolRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/tools/`,
      lastModified: getRouteLastModified(
        ['src/app/tools/page.tsx', 'src/lib/tools/tool-catalog.ts'],
        '2026-12-24T01:44:15.000Z'
      ),
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    ...FREE_TOOLS_CATALOG.map((tool) => ({
      url: `${baseUrl}/tools/${tool.slug}/`,
      lastModified: getRouteLastModified(
        [`src/app/tools/${tool.slug}/page.tsx`, ...(TOOL_EXTRA_FILES[tool.slug] ?? [])],
        TOOL_FALLBACK_DATES[tool.slug] ?? '2026-12-18T03:06:36.000Z'
      ),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    })),
  ];

  const templateDetailLastModified = getRouteLastModified(
    ['src/app/templates/[slug]/page.tsx', 'src/data/templates.ts'],
    '2026-12-27T05:10:00.000Z'
  );

  const templateDetailRoutes: MetadataRoute.Sitemap = SOLOPRENEUR_TEMPLATES.map((tpl) => ({
    url: `${baseUrl}/templates/${tpl.slug}/`,
    lastModified: templateDetailLastModified,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const nicheLastModified = getRouteLastModified(
    ['src/app/stack/[niche]/page.tsx', 'src/data/niches.ts', 'src/data/pricing-data.json'],
    '2026-12-24T01:44:15.000Z'
  );

  const nicheRoutes: MetadataRoute.Sitemap = SOLOPRENEUR_NICHES.map((niche) => ({
    url: `${baseUrl}/stack/${niche.slug}/`,
    lastModified: nicheLastModified,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  return [...staticRoutes, ...templateDetailRoutes, ...reportRoutes, ...toolRoutes, ...nicheRoutes];
}
