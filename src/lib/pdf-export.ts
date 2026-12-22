import { CalculationResult } from './calculator';
import { CalculatorInput } from './schema';

const formatCurrency = (val: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: val % 1 === 0 ? 0 : 2,
  }).format(val);

export async function generateAuditPdfReport(
  result: CalculationResult,
  input: CalculatorInput,
  shareUrl: string,
  firstName?: string
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  doc.setFillColor(43, 43, 86);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(214, 183, 108);
  doc.rect(0, 34, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('SOLOPRENEUR TECH STACK & BLOAT AUDIT', margin, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(214, 183, 108);
  const preparedFor = firstName?.trim() ? `Prepared for: ${firstName.trim()} | ` : '';
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  doc.text(`${preparedFor}Generated: ${dateStr} | SoloStackLM`, margin, 24);

  y = 44;

  doc.setFillColor(253, 251, 247);
  doc.setDrawColor(214, 183, 108);
  doc.roundedRect(margin, y, contentWidth, 45, 3, 3, 'FD');

  doc.setTextColor(result.cashSavingsMonthly > 0 ? 4 : 43, result.cashSavingsMonthly > 0 ? 120 : 43, result.cashSavingsMonthly > 0 ? 87 : 86);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(
    result.cashSavingsMonthly > 0
      ? 'POTENTIAL CASH SAVINGS (SEPARATE FROM TIME & TAX)'
      : 'SUBSCRIPTION AUDIT SUMMARY',
    margin + 6,
    y + 8
  );

  doc.setFontSize(18);
  doc.text(
    result.cashSavingsMonthly > 0
      ? `${formatCurrency(result.cashSavingsMonthly)}/mo (${formatCurrency(result.cashSavingsYearly)}/yr)`
      : `Current: ${formatCurrency(result.currentMonthlyCost)}/mo | Lean: ${formatCurrency(result.leanMonthlyCost)}/mo`,
    margin + 6,
    y + 18
  );

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `Current Stack: ${formatCurrency(result.currentMonthlyCost)}/mo | Recommended Lean Stack: ${formatCurrency(result.leanMonthlyCost)}/mo`,
    margin + 6,
    y + 27
  );
  doc.text(
    `Optional Time Value (separate, not cash): ${formatCurrency(result.annualTimeValueSaved)}/yr (${result.estimatedHoursSavedPerWeek} hrs/wk at ${formatCurrency(input.hourlyRate)}/hr)`,
    margin + 6,
    y + 33
  );
  doc.text(
    `Estimated Tax Effect (separate): ${formatCurrency(result.estimatedAnnualTaxWriteOff)}/yr (${input.taxBracketPercent}% bracket on ${formatCurrency(result.leanAnnualCost)}/yr lean stack)`,
    margin + 6,
    y + 39
  );

  y += 55;

  doc.setTextColor(43, 43, 86);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(
    `1. Current Stack Audited (${formatCurrency(result.currentMonthlyCost)}/mo | ${formatCurrency(
      result.currentAnnualCost
    )}/yr)`,
    margin,
    y
  );
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);

  if (result.activeTools.length === 0) {
    doc.text('• No individual tools selected.', margin + 2, y);
    y += 6;
  } else {
    result.activeTools.forEach((tool) => {
      doc.text(
        `• ${tool.name}: ${formatCurrency(tool.monthlyPrice)}/mo (${formatCurrency(
          tool.monthlyPrice * 12
        )}/yr)`,
        margin + 2,
        y
      );
      y += 5.5;
    });
  }

  y += 5;

  doc.setTextColor(43, 43, 86);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(
    `2. Recommended Lean Stack (${formatCurrency(result.leanMonthlyCost)}/mo | ${formatCurrency(
      result.leanAnnualCost
    )}/yr)`,
    margin,
    y
  );
  y += 6;

  if (result.recommendedStacks.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text('• Your selected tools have no overlapping consolidation rules.', margin + 2, y);
    y += 8;
  } else {
    result.recommendedStacks.forEach((rec) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(43, 43, 86);
      const priceLabel = rec.monthlyPrice === 0 ? '$0/mo (Free Tier)' : `${formatCurrency(rec.monthlyPrice)}/mo`;
      doc.text(`• ${rec.name} — ${priceLabel}`, margin + 2, y);
      y += 4.8;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text(`  Replaces: ${rec.replacesToolNames.join(', ')}`, margin + 2, y);
      y += 4.5;

      doc.setTextColor(43, 43, 86);
      doc.text(`  Direct Link: ${rec.affiliateUrl}`, margin + 2, y);
      y += 6.5;
    });
  }

  y += 3;

  doc.setTextColor(43, 43, 86);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('3. Time ROI & US Tax Write-Off Assumptions', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `• Solopreneur Hourly Rate: ${formatCurrency(input.hourlyRate)}/hr | Est. Admin Time Reclaimed: ${
      result.estimatedHoursSavedPerWeek
    } hrs/week`,
    margin + 2,
    y
  );
  y += 5.5;
  doc.text(
    `• Estimated US Effective Tax Bracket: ${input.taxBracketPercent}% (IRS Schedule C Form 1040 — Line 27b / Line 18)`,
    margin + 2,
    y
  );
  y += 8;

  doc.setFillColor(253, 251, 247);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 16, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(43, 43, 86);
  doc.text('Restore or Edit Your Interactive Stack Anytime:', margin + 4, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(43, 43, 86);
  const clippedUrl = shareUrl.length > 92 ? `${shareUrl.slice(0, 89)}...` : shareUrl;
  doc.text(clippedUrl, margin + 4, y + 12);

  const footerY = 274;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'FTC Disclosure: Some links in this report are affiliate links. We may earn a commission at zero extra cost to you.',
    margin,
    footerY
  );
  doc.text(
    'Tax Disclaimer: Estimates for informational purposes only; consult a CPA (IRS Schedule C Line 27b / Line 18).',
    margin,
    footerY + 4
  );

  doc.save(`Solopreneur-Stack-Audit-${new Date().toISOString().slice(0, 10)}.pdf`);
}
