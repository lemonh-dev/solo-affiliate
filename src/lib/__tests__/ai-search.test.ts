import { describe, expect, it } from 'vitest';
import {
  classifySearchCategory,
  decodeHtmlEntities,
  parseAiSearchResponse,
  toInternalHref,
} from '@/lib/ai-search';

describe('ai-search helpers', () => {
  it('decodes common HTML entities in titles and descriptions', () => {
    expect(
      decodeHtmlEntities('Free 2026 Financial &amp; Tax Calculators &#39;US&#39; &quot;Pro&quot;')
    ).toBe('Free 2026 Financial & Tax Calculators \'US\' "Pro"');
  });

  it('converts solostacklm.com URLs to internal paths and rejects external hosts', () => {
    expect(toInternalHref('https://solostacklm.com/tools/scorp-tax-savings-estimator/')).toBe(
      '/tools/scorp-tax-savings-estimator/'
    );
    expect(toInternalHref('https://www.solostacklm.com/stack/consultant/')).toBe(
      '/stack/consultant/'
    );
    expect(toInternalHref('/reports/2026-us-solopreneur-saas-bloat-report/')).toBe(
      '/reports/2026-us-solopreneur-saas-bloat-report/'
    );
    expect(toInternalHref('https://evil.example.com/phish')).toBeNull();
    expect(toInternalHref('javascript:alert(1)')).toBeNull();
  });

  it('classifies result categories by path prefix', () => {
    expect(classifySearchCategory('/tools/hourly-rate-roi-calculator/')).toBe('Tool');
    expect(classifySearchCategory('/stack/consultant/')).toBe('Stack Audit');
    expect(classifySearchCategory('/reports/2026-us-solopreneur-saas-bloat-report/')).toBe(
      'Report'
    );
    expect(classifySearchCategory('/')).toBe('Page');
  });

  it('deduplicates chunks by page URL, strips site suffix, and sorts by score', () => {
    const payload = {
      success: true,
      result: {
        chunks: [
          {
            id: 'c1',
            score: 0.65,
            text: 'Lower score chunk for consultant',
            item: {
              key: 'https://solostacklm.com/stack/consultant/',
              metadata: {
                title: 'Best Lean Tech Stack for Consultants | SoloStackLM',
                description: 'Consolidate calls &amp; invoicing.',
              },
            },
          },
          {
            id: 'c2',
            score: 0.92,
            text: 'Higher score chunk for consultant',
            item: {
              key: 'https://solostacklm.com/stack/consultant/',
              metadata: {
                title: 'Best Lean Tech Stack for Consultants | SoloStackLM',
                description: 'Consolidate calls &amp; invoicing.',
              },
            },
          },
          {
            id: 'c3',
            score: 0.99,
            text: '---\ntitle: S-Corp\n---\nCompare Sole Proprietor vs S-Corp.',
            item: {
              key: 'https://solostacklm.com/tools/scorp-tax-savings-estimator/',
              metadata: {
                title: 'S-Corp vs. Sole Proprietor Tax Savings Estimator | SoloStackLM',
              },
            },
          },
          {
            id: 'c4',
            score: 1.0,
            text: 'External link should be ignored',
            item: {
              key: 'https://external-site.com/page',
              metadata: { title: 'External' },
            },
          },
        ],
      },
    };

    const results = parseAiSearchResponse(payload);
    expect(results).toHaveLength(2);
    expect(results[0]).toMatchObject({
      href: '/tools/scorp-tax-savings-estimator/',
      title: 'S-Corp vs. Sole Proprietor Tax Savings Estimator',
      category: 'Tool',
      description: 'Compare Sole Proprietor vs S-Corp.',
    });
    expect(results[1]).toMatchObject({
      href: '/stack/consultant/',
      title: 'Best Lean Tech Stack for Consultants',
      category: 'Stack Audit',
      description: 'Consolidate calls & invoicing.',
      score: 0.92,
    });
  });

  it('returns empty array on malformed payloads', () => {
    expect(parseAiSearchResponse(null)).toEqual([]);
    expect(parseAiSearchResponse({})).toEqual([]);
    expect(parseAiSearchResponse({ result: { chunks: 'invalid' } })).toEqual([]);
  });
});
