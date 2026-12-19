import { describe, expect, it } from 'vitest';
import {
  parseCalculatorStateFromSearchParams,
  serializeCalculatorStateToUrl,
} from '../url-state';

describe('url-state', () => {
  it('round-trips valid calculator state through URL search params', () => {
    const url = serializeCalculatorStateToUrl('https://solostacklm.com/tools/', {
      selectedToolIds: ['calendly', 'loom'],
      customTools: [{ name: 'Notion Plus', monthlyPrice: 12 }],
      hourlyRate: 120,
      manualHoursSavedOverride: 5,
      taxBracketPercent: 32,
      placementSubId: 'calc_main_card',
    });

    const parsed = parseCalculatorStateFromSearchParams(new URL(url).search);
    expect(parsed).toEqual({
      selectedToolIds: ['calendly', 'loom'],
      customTools: [{ name: 'Notion Plus', monthlyPrice: 12 }],
      hourlyRate: 120,
      manualHoursSavedOverride: 5,
      taxBracketPercent: 32,
      placementSubId: 'calc_main_card',
    });
  });

  it('skips malformed percent-encoded custom tools without throwing URIError', () => {
    const parsed = parseCalculatorStateFromSearchParams('?c=%E0%A4%A:15,Valid%20Tool:29');
    expect(parsed.customTools).toEqual([{ name: 'Valid Tool', monthlyPrice: 29 }]);
  });

  it('accepts only 22, 24, and 32 tax brackets and falls back to 24 on invalid tx query values', () => {
    expect(parseCalculatorStateFromSearchParams('?tx=22').taxBracketPercent).toBe(22);
    expect(parseCalculatorStateFromSearchParams('?tx=24').taxBracketPercent).toBe(24);
    expect(parseCalculatorStateFromSearchParams('?tx=32').taxBracketPercent).toBe(32);
    expect(parseCalculatorStateFromSearchParams('?tx=99').taxBracketPercent).toBe(24);
    expect(parseCalculatorStateFromSearchParams('?tx=99', [], 75, 32).taxBracketPercent).toBe(24);
    expect(parseCalculatorStateFromSearchParams('?tx=abc').taxBracketPercent).toBe(24);
    expect(parseCalculatorStateFromSearchParams('?tx=').taxBracketPercent).toBe(24);
    expect(parseCalculatorStateFromSearchParams('').taxBracketPercent).toBe(24);
  });
});
