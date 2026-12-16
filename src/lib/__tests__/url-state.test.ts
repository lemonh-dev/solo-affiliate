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
});
