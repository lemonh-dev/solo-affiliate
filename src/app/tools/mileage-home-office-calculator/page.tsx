import type { Metadata } from 'next';
import ToolPageShell from '@/components/ToolPageShell';
import MileageHomeOfficeTool from '@/components/tools/MileageHomeOfficeTool';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: '2026 Mileage & Home Office Write-Off Estimator | SoloStackLM',
  description:
    'Estimate your 2026 IRS Schedule C Line 9 mileage deduction ($0.725 H1 / $0.76 H2) and Line 30 simplified home office write-off ($5/sq ft up to 300 sq ft).',
  path: '/tools/mileage-home-office-calculator/',
});

export default function MileageHomeOfficeCalculatorPage() {
  return (
    <ToolPageShell
      toolSlug="mileage-home-office-calculator"
      badgeText="2026 IRS Schedule C Line 9 & Line 30"
      title="2026 Mileage & Home Office Write-Off Estimator"
      subtitle="Built for real estate agents, mobile notaries, rideshare drivers, contractors, and remote solopreneurs using 2026 IRS split mileage rates."
      jsonLdName="2026 Mileage & Home Office Write-Off Estimator"
      jsonLdDescription="Free 2026 IRS mileage ($0.725 H1 / $0.76 H2) and simplified home office ($5/sq ft, max 300 sq ft) Schedule C write-off calculator."
      isTaxTool={true}
      affiliateCtas={[
        {
          slug: 'keeper',
          title: 'Keeper Tax (Solopreneur — $20/mo)',
          badge: 'Auto Mileage & Write-Offs',
          description:
            'Automatically track business mileage, gas, phone bills, and Schedule C deductions from your bank feed.',
          ctaLabel: 'Track Mileage & Write-Offs on Keeper →',
        },
        {
          slug: 'bonsai',
          title: 'Bonsai (Essentials — $25/mo)',
          badge: 'Client & Expense Ops',
          description:
            'Manage field-service client estimates, contracts, and expense receipts alongside your tax prep.',
          ctaLabel: 'Organize Client Billing on Bonsai →',
        },
      ]}
      mainCalculatorUrl="/?t=quickbooks,zapier&tx=24"
    >
      <MileageHomeOfficeTool />
    </ToolPageShell>
  );
}
