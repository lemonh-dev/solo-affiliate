import rawPricingData from '@/data/pricing-data.json';
import {
  CalculatorInput,
  CalculatorInputSchema,
  ExistingTool,
  LeanStackTool,
  PricingDataSchema,
} from './schema';

export const PRICING_DATA = PricingDataSchema.parse(rawPricingData);

export interface RecommendedStackItem extends LeanStackTool {
  replacesToolNames: string[];
  monthlyNetSavings: number;
  affiliateUrl: string;
}

export interface CalculationResult {
  activeTools: Array<{ name: string; monthlyPrice: number; isCustom: boolean }>;
  currentMonthlyCost: number;
  currentAnnualCost: number;
  recommendedStacks: RecommendedStackItem[];
  leanMonthlyCost: number;
  leanAnnualCost: number;
  monthlySoftwareSavings: number;
  annualSoftwareSavings: number;
  estimatedHoursSavedPerWeek: number;
  annualTimeValueSaved: number;
  estimatedAnnualTaxWriteOff: number;
  totalFirstYearImpact: number;
  isAlreadyLean: boolean;
}

export function calculateSolopreneurStack(rawInput: Partial<CalculatorInput>): CalculationResult {
  const input = CalculatorInputSchema.parse(rawInput);

  const matchedKnownTools: ExistingTool[] = PRICING_DATA.tools.filter((tool) =>
    input.selectedToolIds.includes(tool.id)
  );

  const activeTools = [
    ...matchedKnownTools.map((t) => ({
      name: t.name,
      monthlyPrice: t.monthlyPrice,
      isCustom: false,
    })),
    ...input.customTools.map((c) => ({
      name: c.name,
      monthlyPrice: c.monthlyPrice,
      isCustom: true,
    })),
  ];

  const currentMonthlyCost = Number(
    activeTools.reduce((sum, item) => sum + item.monthlyPrice, 0).toFixed(2)
  );
  const currentAnnualCost = Number((currentMonthlyCost * 12).toFixed(2));

  const selectedCategories = new Set(matchedKnownTools.map((t) => t.category));
  const candidateLeanTools = PRICING_DATA.leanStacks.filter((lean) =>
    lean.replacesCategories.some((cat) => selectedCategories.has(cat))
  );

  const hasFunnels = selectedCategories.has('funnels');
  const filteredLeanTools = candidateLeanTools.filter((lean) => {
    if (hasFunnels && lean.id === 'kit') return false;
    if (!hasFunnels && lean.id === 'systeme') return false;
    return true;
  });

  const coveredCategories = new Set<string>();
  const recommendedStacks: RecommendedStackItem[] = filteredLeanTools.map((lean) => {
    lean.replacesCategories.forEach((cat) => coveredCategories.add(cat));

    const replacedTools = matchedKnownTools.filter((t) =>
      lean.replacesCategories.includes(t.category)
    );
    const replacedCost = replacedTools.reduce((sum, t) => sum + t.monthlyPrice, 0);

    return {
      ...lean,
      replacesToolNames: replacedTools.map((t) => t.name),
      monthlyNetSavings: Number((replacedCost - lean.monthlyPrice).toFixed(2)),
      affiliateUrl: `${PRICING_DATA.meta.affiliateBaseDomain}/${lean.affiliateSlug}?subid=${encodeURIComponent(
        input.placementSubId
      )}`,
    };
  });

  const uncoveredToolsCost =
    matchedKnownTools
      .filter((t) => !coveredCategories.has(t.category))
      .reduce((sum, t) => sum + t.monthlyPrice, 0) +
    input.customTools.reduce((sum, c) => sum + c.monthlyPrice, 0);

  const recommendedMonthlyCost = recommendedStacks.reduce((sum, s) => sum + s.monthlyPrice, 0);
  const leanMonthlyCost = Number((recommendedMonthlyCost + uncoveredToolsCost).toFixed(2));
  const leanAnnualCost = Number((leanMonthlyCost * 12).toFixed(2));

  const monthlySoftwareSavings = Number(Math.max(0, currentMonthlyCost - leanMonthlyCost).toFixed(2));
  const annualSoftwareSavings = Number((monthlySoftwareSavings * 12).toFixed(2));

  const autoCalculatedHours = recommendedStacks.reduce(
    (sum, s) => sum + s.avgHoursSavedPerWeek,
    0
  );
  const estimatedHoursSavedPerWeek =
    input.manualHoursSavedOverride !== null ? input.manualHoursSavedOverride : autoCalculatedHours;

  const annualTimeValueSaved = Number(
    (estimatedHoursSavedPerWeek * 52 * input.hourlyRate).toFixed(2)
  );

  const estimatedAnnualTaxWriteOff = Number(
    (leanAnnualCost * (input.taxBracketPercent / 100)).toFixed(2)
  );

  const totalFirstYearImpact = Number(
    (annualSoftwareSavings + annualTimeValueSaved + estimatedAnnualTaxWriteOff).toFixed(2)
  );

  return {
    activeTools,
    currentMonthlyCost,
    currentAnnualCost,
    recommendedStacks,
    leanMonthlyCost,
    leanAnnualCost,
    monthlySoftwareSavings,
    annualSoftwareSavings,
    estimatedHoursSavedPerWeek,
    annualTimeValueSaved,
    estimatedAnnualTaxWriteOff,
    totalFirstYearImpact,
    isAlreadyLean: currentMonthlyCost > 0 && monthlySoftwareSavings <= 0,
  };
}
