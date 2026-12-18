import type { Metadata } from 'next';
import ToolPageShell from '@/components/ToolPageShell';
import HourlyRateRoiTool from '@/components/tools/HourlyRateRoiTool';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Minimum Hourly Rate & Time ROI Calculator (2026) | SoloStackLM',
  description:
    'Calculate your true minimum freelance hourly rate after vacation and non-billable admin time, plus the annual Time ROI of workflow automation.',
  path: '/tools/hourly-rate-roi-calculator/',
});

export default function HourlyRateRoiCalculatorPage() {
  return (
    <ToolPageShell
      toolSlug="hourly-rate-roi-calculator"
      badgeText="Free Solopreneur Rate & Time ROI Calculator"
      title="Minimum Hourly Rate & Time ROI Calculator"
      subtitle="Factor in vacation weeks and non-billable admin hours to price your consulting or dev work accurately—and see what automating 4 hrs/week is actually worth."
      jsonLdName="Minimum Hourly Rate & Time ROI Calculator"
      jsonLdDescription="Free calculator for consultants, coaches, and freelance developers to compute minimum billable hourly rate and annual automation Time ROI."
      affiliateCtas={[
        {
          slug: 'make',
          title: 'Make.com (Core — $12/mo)',
          badge: 'Automation ROI',
          description:
            'Automate client onboarding, CRM updates, and invoice reminders at ~60% lower cost than Zapier.',
          ctaLabel: 'Automate Workflows with Make →',
        },
        {
          slug: 'bonsai',
          title: 'Bonsai (Essentials — $25/mo)',
          badge: 'All-in-One Ops',
          description:
            'Replace separate scheduling, e-signature, and invoicing tools to cut non-billable admin time.',
          ctaLabel: 'Streamline Contracts on Bonsai →',
        },
      ]}
      mainCalculatorUrl="/?t=calendly,docusign,freshbooks,zapier&r=75&h=4"
    >
      <HourlyRateRoiTool />
    </ToolPageShell>
  );
}
