import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const getBaseUrl = (): string => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || 'https://solostacklm.com';
  return raw.replace(/\/+$/, '');
};

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
