import type { Metadata } from 'next';
import ToolPageShell from '@/components/ToolPageShell';
import ScheduleCChecklistTool from '@/components/tools/ScheduleCChecklistTool';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Profession-Specific Schedule C Deduction Checklist (2026) | SoloStackLM',
  description:
    'Interactive 2026 IRS Schedule C tax deduction checklist tailored to 40 US solopreneur professions (Line 8, 9, 10, 15, 17, 24b 50% meals, 25, 27b, 30).',
  path: '/tools/schedule-c-deduction-checklist/',
});

export default function ScheduleCDeductionChecklistPage() {
  return (
    <ToolPageShell
      toolSlug="schedule-c-deduction-checklist"
      badgeText="40-Niche IRS Schedule C Checklist"
      title="Profession-Specific Schedule C Deduction Checklist"
      subtitle="Select your solo profession to pre-load relevant IRS Schedule C (Form 1040) deduction lines—including 50% business meals (Line 24b) and ordinary and necessary software subscriptions on Line 27b (Other Expenses) or Line 18 (Office Expense)."
      jsonLdName="Profession-Specific Schedule C Deduction Checklist"
      jsonLdDescription="Free interactive 2026 IRS Schedule C tax deduction checklist covering 40 US solopreneur and freelancer professions."
      isTaxTool={true}
      affiliateCtas={[
        {
          slug: 'keeper',
          title: 'Keeper Tax (Solopreneur — $20/mo)',
          badge: 'Automated Write-Offs',
          description:
            'Sync your bank/card to automatically categorize Schedule C Line 8–30 expenses all year long.',
          ctaLabel: 'Automate Schedule C Tracking on Keeper →',
        },
        {
          slug: 'bonsai',
          title: 'Bonsai (Essentials — $25/mo)',
          badge: 'Expense + Invoicing',
          description:
            'Keep client invoices, receipts, and profit/loss reports organized in one place for tax season.',
          ctaLabel: 'Organize Freelance Finances on Bonsai →',
        },
      ]}
      mainCalculatorUrl="/?t=quickbooks,zapier&tx=24"
    >
      <ScheduleCChecklistTool />
    </ToolPageShell>
  );
}
