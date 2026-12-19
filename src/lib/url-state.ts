import { CalculatorInput, CalculatorInputSchema } from './schema';

export function serializeCalculatorStateToUrl(
  baseUrl: string,
  state: CalculatorInput
): string {
  const url = new URL(baseUrl);
  const params = new URLSearchParams();

  if (state.selectedToolIds.length > 0) {
    params.set('t', state.selectedToolIds.join(','));
  }

  if (state.customTools.length > 0) {
    const encodedCustom = state.customTools
      .map((item) => `${encodeURIComponent(item.name)}:${item.monthlyPrice}`)
      .join(',');
    params.set('c', encodedCustom);
  }

  if (state.hourlyRate !== 75) {
    params.set('r', String(state.hourlyRate));
  }

  if (state.manualHoursSavedOverride !== null) {
    params.set('h', String(state.manualHoursSavedOverride));
  }

  if (state.taxBracketPercent !== 24) {
    params.set('tx', String(state.taxBracketPercent));
  }

  const queryString = params.toString();
  return queryString ? `${url.origin}${url.pathname}?${queryString}` : `${url.origin}${url.pathname}`;
}

export function parseCalculatorStateFromSearchParams(
  searchString: string,
  defaultToolIds: string[] = [],
  defaultHourlyRate: number = 75,
  defaultTaxBracketPercent: 22 | 24 | 32 = 24
): CalculatorInput {
  const params = new URLSearchParams(searchString);

  const rawTools = params.get('t');
  const selectedToolIds = rawTools
    ? rawTools
        .split(',')
        .map((id) => id.trim().toLowerCase())
        .filter((id) => /^[a-z0-9-]+$/.test(id))
    : defaultToolIds;

  const rawCustom = params.get('c');
  const customTools: Array<{ name: string; monthlyPrice: number }> = [];
  if (rawCustom) {
    rawCustom.split(',').forEach((entry) => {
      const lastColonIdx = entry.lastIndexOf(':');
      if (lastColonIdx > 0) {
        let decodedName = '';
        try {
          decodedName = decodeURIComponent(entry.slice(0, lastColonIdx));
        } catch {
          return;
        }
        const name = decodedName.trim().slice(0, 40);
        const price = Number(entry.slice(lastColonIdx + 1));
        if (name && Number.isFinite(price) && price >= 0 && price <= 10000) {
          customTools.push({ name, monthlyPrice: price });
        }
      }
    });
  }

  const rawRate = params.get('r');
  const parsedRate = rawRate !== null ? Number(rawRate) : NaN;
  const hourlyRate =
    Number.isFinite(parsedRate) && parsedRate >= 10 && parsedRate <= 1000
      ? parsedRate
      : defaultHourlyRate;

  const rawHours = params.get('h');
  const parsedHours = rawHours !== null ? Number(rawHours) : null;
  const manualHoursSavedOverride =
    parsedHours !== null && Number.isFinite(parsedHours) && parsedHours >= 0 && parsedHours <= 40
      ? parsedHours
      : null;

  const rawTaxParam = params.get('tx');
  const rawTax = rawTaxParam !== null && rawTaxParam.trim() !== '' ? Number(rawTaxParam) : NaN;
  const taxBracketPercent: 22 | 24 | 32 =
    rawTax === 22 || rawTax === 24 || rawTax === 32
      ? rawTax
      : rawTaxParam !== null
        ? 24
        : defaultTaxBracketPercent;

  return CalculatorInputSchema.parse({
    selectedToolIds,
    customTools,
    hourlyRate,
    manualHoursSavedOverride,
    taxBracketPercent,
  });
}
