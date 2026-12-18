import type { Metadata } from 'next';
import ToolPageShell from '@/components/ToolPageShell';
import QuarterlyTax2026Tool from '@/components/tools/QuarterlyTax2026Tool';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: '2026 Quarterly Estimated Tax & SE Tax Calculator | SoloStackLM',
  description:
    'Calculate your 2026 IRS Form 1040-ES quarterly tax payments, 15.3% self-employment tax ($184,500 SS cap), and 50% SE deduction for Apr 15, Jun 15, Sep 15, and Jan 15.',
  path: '/tools/quarterly-tax-calculator-2026/',
});

export default function QuarterlyTaxCalculator2026Page() {
  return (
    <ToolPageShell
      toolSlug="quarterly-tax-calculator-2026"
      badgeText="2026 IRS Form 1040-ES & SE Tax"
      title="2026 Quarterly Estimated Tax & SE Tax Calculator"
      subtitle="Plan your April 15, June 15, September 15, 2026, and January 15, 2027 IRS quarterly tax payments with the 2026 $184,500 Social Security wage cap."
      jsonLdName="2026 Quarterly Estimated Tax & SE Tax Calculator"
      jsonLdDescription="Free 2026 US quarterly estimated tax and 15.3% self-employment tax calculator for 1099 freelancers and solopreneurs."
      isTaxTool={true}
      affiliateCtas={[
        {
          slug: 'keeper',
          title: 'Keeper Tax (Solopreneur — $20/mo)',
          badge: 'Lower Your Tax Bill',
          description:
            'Every $1,000 in missed Schedule C deductions saves ~$350+ in combined SE & income tax. Keeper scans expenses automatically.',
          ctaLabel: 'Find Missed Write-Offs with Keeper →',
        },
        {
          slug: 'bonsai',
          title: 'Bonsai (Essentials — $25/mo)',
          badge: '1099 Income Tracking',
          description:
            'Track client invoices, profit/loss, and quarterly tax estimates in one solo workspace.',
          ctaLabel: 'Track 1099 Income on Bonsai →',
        },
      ]}
      mainCalculatorUrl="/?t=quickbooks,freshbooks,zapier&tx=24"
    >
      <QuarterlyTax2026Tool />
    </ToolPageShell>
  );
}
