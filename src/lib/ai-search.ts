import { z } from 'zod';

export const DEFAULT_AI_SEARCH_URL =
  'https://25bcd7cc-ffe4-43d3-8a7f-9dab94e3f98e.search.ai.cloudflare.com/search';

const aiSearchChunkSchema = z.object({
  id: z.string().optional(),
  score: z.number().optional().default(0),
  text: z.string().optional().default(''),
  item: z
    .object({
      key: z.string().optional().default(''),
      metadata: z
        .object({
          title: z.string().optional(),
          description: z.string().optional(),
        })
        .passthrough()
        .optional(),
    })
    .passthrough()
    .optional(),
});

const aiSearchResponseSchema = z.object({
  success: z.boolean().optional(),
  result: z
    .object({
      search_query: z.string().optional(),
      chunks: z.array(aiSearchChunkSchema).optional().default([]),
    })
    .passthrough()
    .optional(),
});

export type SearchResultCategory = 'Tool' | 'Stack Audit' | 'Report' | 'Page';

export interface SearchResultItem {
  url: string;
  href: string;
  title: string;
  description: string;
  category: SearchResultCategory;
  score: number;
}

const HTML_ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&#x27;': "'",
};

export function decodeHtmlEntities(input: string): string {
  return input.replace(/&(amp|lt|gt|quot|#39|#x27);/g, (entity) => HTML_ENTITY_MAP[entity] ?? entity);
}

function stripFrontmatterAndMarkdown(text: string): string {
  const withoutFrontmatter = text.replace(/^---[\s\S]*?---\s*/m, '');
  const plain = withoutFrontmatter
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#*_`>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > 160 ? `${plain.slice(0, 157).trimEnd()}...` : plain;
}

export function toInternalHref(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (host === 'solostacklm.com' || host === 'www.solostacklm.com') {
      const path = parsed.pathname || '/';
      return `${path}${parsed.search}${parsed.hash}`;
    }
    return null;
  } catch {
    return null;
  }
}

export function classifySearchCategory(href: string): SearchResultCategory {
  if (href.startsWith('/tools/')) return 'Tool';
  if (href.startsWith('/stack/')) return 'Stack Audit';
  if (href.startsWith('/reports/')) return 'Report';
  return 'Page';
}

function cleanTitle(rawTitle: string | undefined, fallbackHref: string): string {
  if (rawTitle && rawTitle.trim().length > 0) {
    return decodeHtmlEntities(rawTitle.trim()).replace(/\s*\|\s*SoloStackLM\s*$/i, '');
  }
  const slug = fallbackHref
    .replace(/^\/|\/$/g, '')
    .split('/')
    .pop();
  if (!slug) return 'SoloStackLM Stack Calculator';
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function parseAiSearchResponse(payload: unknown, limit = 6): SearchResultItem[] {
  const parsed = aiSearchResponseSchema.safeParse(payload);
  if (!parsed.success || !parsed.data.result) {
    return [];
  }

  const byHref = new Map<string, SearchResultItem>();

  for (const chunk of parsed.data.result.chunks) {
    const key = chunk.item?.key ?? '';
    const href = toInternalHref(key);
    if (!href) continue;

    const existing = byHref.get(href);
    const score = chunk.score ?? 0;
    if (existing && existing.score >= score) continue;

    const rawDescription = chunk.item?.metadata?.description;
    const description =
      rawDescription && rawDescription.trim().length > 0
        ? decodeHtmlEntities(rawDescription.trim())
        : stripFrontmatterAndMarkdown(chunk.text);

    byHref.set(href, {
      url: key,
      href,
      title: cleanTitle(chunk.item?.metadata?.title, href),
      description,
      category: classifySearchCategory(href),
      score,
    });
  }

  return Array.from(byHref.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getAiSearchEndpoint(): string {
  const configured = process.env.NEXT_PUBLIC_AI_SEARCH_URL?.trim();
  if (configured && /^https:\/\/[^\s]+$/i.test(configured)) {
    return configured;
  }
  return DEFAULT_AI_SEARCH_URL;
}

export async function queryAiSearch(
  query: string,
  options?: { signal?: AbortSignal; endpoint?: string; limit?: number }
): Promise<SearchResultItem[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const endpoint = options?.endpoint ?? getAiSearchEndpoint();
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages: [{ role: 'user', content: trimmed }],
    }),
    signal: options?.signal,
  });

  if (response.status === 429) {
    throw new Error('Too many search requests right now. Please wait a few seconds and try again.');
  }

  if (!response.ok) {
    throw new Error('Search is temporarily unavailable. Please try again in a moment.');
  }

  const data: unknown = await response.json();
  return parseAiSearchResponse(data, options?.limit ?? 6);
}
