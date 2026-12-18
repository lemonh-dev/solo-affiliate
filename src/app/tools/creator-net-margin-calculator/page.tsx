import type { Metadata } from 'next';
import ToolPageShell from '@/components/ToolPageShell';
import CreatorNetMarginTool from '@/components/tools/CreatorNetMarginTool';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Creator Net Margin & Platform Fee Calculator (2026) | SoloStackLM',
  description:
    'Separate payment processing fees (Schedule C Line 10) from SaaS bloat (Line 27b) to calculate your true creator net margin and savings with Systeme.io or Kit.',
  path: '/tools/creator-net-margin-calculator/',
});

export default function CreatorNetMarginCalculatorPage() {
  return (
    <ToolPageShell
      toolSlug="creator-net-margin-calculator"
      badgeText="Creator Profit & Fee Drag Audit"
      title="Creator Net Margin & Platform Fee Calculator"
      subtitle="See how much revenue Kajabi, Gumroad, Stripe, and bloated SaaS subscriptions quietly eat—and how to separate Line 10 processing fees from Line 27b software deductions."
      jsonLdName="Creator Net Margin & Platform Fee Calculator"
      jsonLdDescription="Free calculator for digital creators to audit payment gateway fees (Schedule C Line 10) and SaaS overhead (Line 27b) to calculate true net margin."
      isTaxTool={true}
      affiliateCtas={[
        {
          slug: 'systeme',
          title: 'Systeme.io (Startup — $17/mo)',
          badge: '0% Platform Fee',
          description:
            'Replace $179/mo Kajabi plans and 10% Gumroad cuts with built-in course hosting, funnels, and email.',
          ctaLabel: 'Switch to Systeme.io ($17/mo) →',
        },
        {
          slug: 'kit',
          title: 'Kit (Creator — $0 Free Tier)',
          badge: '0% Course/Product Cut',
          description:
            'Sell digital downloads and paid newsletters directly to your list with zero marketplace commission.',
          ctaLabel: 'Sell Digital Products on Kit →',
        },
      ]}
      mainCalculatorUrl="/?t=kajabi,mailchimp,gumroad,zapier"
    >
      <CreatorNetMarginTool />
    </ToolPageShell>
  );
}
