import { describe, expect, it } from 'vitest';
import { SOLOPRENEUR_NICHES } from '@/data/niches';
import { FREE_TOOLS_CATALOG, getContextualToolsForNiche } from '../tools/tool-catalog';

describe('tool-catalog', () => {
  it('contains all 8 free traffic-magnet tools', () => {
    expect(FREE_TOOLS_CATALOG).toHaveLength(8);
  });

  it('returns 3 valid contextual tools for every one of the 40 niches', () => {
    expect(SOLOPRENEUR_NICHES.length).toBe(40);
    for (const niche of SOLOPRENEUR_NICHES) {
      const tools = getContextualToolsForNiche(niche.group, niche.slug);
      expect(tools).toHaveLength(3);
    }
  });
});
