import type { Metadata } from 'next';
import ToolPageShell from '@/components/ToolPageShell';
import EmailListCostTool from '@/components/tools/EmailListCostTool';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Email List Cost & Tier Break-Even Calculator (2026) | SoloStackLM',
  description:
    'Compare 2026 email marketing costs across Kit, Beehiiv, MailerLite, and Mailchimp from 1,000 to 25,000+ subscribers and find your tier break-even point.',
  path: '/tools/email-list-cost-calculator/',
});

export default function EmailListCostCalculatorPage() {
  return (
    <ToolPageShell
      toolSlug="email-list-cost-calculator"
      badgeText="2026 Creator Email Pricing Benchmark"
      title="Email List Cost & Tier Break-Even Calculator"
      subtitle="See how much your subscriber list will cost at 1K, 10K, and 25K+ subscribers across Kit, Beehiiv, MailerLite, and Mailchimp—before you lock into the wrong platform."
      jsonLdName="Email List Cost & Tier Break-Even Calculator"
      jsonLdDescription="Free 2026 email marketing cost comparison and tier break-even calculator for creators, bloggers, and newsletter writers."
      affiliateCtas={[
        {
          slug: 'kit',
          title: 'Kit (Newsletter Free up to 10K Subs)',
          badge: '$0 Up to 10K',
          description:
            'Start with $0/mo up to 10,000 subscribers for broadcasts, or unlock full visual automations on Creator.',
          ctaLabel: 'Start Free on Kit →',
        },
        {
          slug: 'systeme',
          title: 'Systeme.io (Startup — $17/mo)',
          badge: 'Funnels + Email',
          description:
            'Combine email sequences, landing pages, and digital course hosting without paying separate platform tiers.',
          ctaLabel: 'Try Systeme.io Free →',
        },
      ]}
      mainCalculatorUrl="/?t=mailchimp,gumroad,zapier"
    >
      <EmailListCostTool />
    </ToolPageShell>
  );
}
