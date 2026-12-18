import type { Metadata } from 'next';
import ToolPageShell from '@/components/ToolPageShell';
import SalaryToFreelanceTool from '@/components/tools/SalaryToFreelanceTool';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Full-Time Salary to Freelance Rate Converter (2026) | SoloStackLM',
  description:
    'Convert your W-2 salary into an accurate 1099 freelance hourly and day rate after accounting for 2026 self-employment tax, health insurance, PTO, and software.',
  path: '/tools/salary-to-freelance-rate/',
});

export default function SalaryToFreelanceRatePage() {
  return (
    <ToolPageShell
      toolSlug="salary-to-freelance-rate"
      badgeText="2026 W-2 to 1099 Rate Converter"
      title="Full-Time Salary to Freelance Rate Converter"
      subtitle="Don't underprice your first 1099 contract. Factor in 15.3% self-employment tax, self-funded health insurance, unpaid PTO, and SaaS overhead."
      jsonLdName="Full-Time Salary to Freelance Rate Converter"
      jsonLdDescription="Free 2026 calculator converting W-2 full-time salary into required 1099 freelance hourly and day rates."
      isTaxTool={true}
      affiliateCtas={[
        {
          slug: 'bonsai',
          title: 'Bonsai (Essentials — $25/mo)',
          badge: '1099 Contracts',
          description:
            'Send your first freelance proposal, MSA contract, and milestone invoice from one client workspace.',
          ctaLabel: 'Create Your First Contract on Bonsai →',
        },
        {
          slug: 'keeper',
          title: 'Keeper Tax (Solopreneur — $20/mo)',
          badge: '1099 Write-Offs',
          description:
            'Automatically track deductible software, home office, and health-related 1099 expenses for Schedule C.',
          ctaLabel: 'Track 1099 Deductions with Keeper →',
        },
      ]}
      mainCalculatorUrl="/?t=calendly,docusign,freshbooks,quickbooks"
    >
      <SalaryToFreelanceTool />
    </ToolPageShell>
  );
}
