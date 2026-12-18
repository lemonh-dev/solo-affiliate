import type { Metadata } from 'next';
import ToolPageShell from '@/components/ToolPageShell';
import SCorpTaxSavingsTool from '@/components/tools/SCorpTaxSavingsTool';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'S-Corp vs. Sole Proprietor Tax Savings Estimator (2026) | SoloStackLM',
  description:
    'Compare 2026 Sole Proprietor 15.3% SE tax against S-Corp Reasonable Salary FICA tax and payroll overhead for high-earning consultants and developers.',
  path: '/tools/scorp-tax-savings-estimator/',
});

export default function SCorpTaxSavingsEstimatorPage() {
  return (
    <ToolPageShell
      toolSlug="scorp-tax-savings-estimator"
      badgeText="2026 S-Corp vs. Sole Prop Comparison"
      title="S-Corp vs. Sole Proprietor Tax Savings Estimator"
      subtitle="Earning $100K–$300K+ as a solo consultant or developer? Estimate how much 15.3% self-employment tax an S-Corp election could save after payroll and Form 1120-S costs."
      jsonLdName="S-Corp vs. Sole Proprietor Tax Savings Estimator"
      jsonLdDescription="Free 2026 US calculator comparing Sole Proprietor self-employment tax vs. S-Corp FICA tax on reasonable salary plus admin overhead."
      isTaxTool={true}
      cpaDisclaimerText="CRITICAL CPA DISCLAIMER: Electing S-Corp tax status (Form 2553) involves strict IRS Reasonable Compensation rules, W-2 payroll filings, state franchise taxes, and Form 1120-S compliance—and may interact with the Section 199A QBI deduction. Always consult a licensed CPA before filing an S-Corp election."
      affiliateCtas={[
        {
          slug: 'keeper',
          title: 'Keeper Tax (Solopreneur — $20/mo)',
          badge: 'Maximize Write-Offs',
          description:
            'Before or after electing S-Corp status, capture every deductible business expense automatically.',
          ctaLabel: 'Track Deductions with Keeper →',
        },
        {
          slug: 'bonsai',
          title: 'Bonsai (Essentials — $25/mo)',
          badge: 'Consulting Ops',
          description:
            'Manage high-ticket consulting retainers, MSAs, and milestone invoices in one lean client portal.',
          ctaLabel: 'Manage Consulting Retainers on Bonsai →',
        },
      ]}
      mainCalculatorUrl="/?t=calendly,docusign,freshbooks,quickbooks,zapier&tx=32"
    >
      <SCorpTaxSavingsTool />
    </ToolPageShell>
  );
}
