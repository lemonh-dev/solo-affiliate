import type { Metadata } from 'next';
import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'About SoloStackLM | Independent SaaS Benchmarking for Solopreneurs',
  description:
    'Learn how SoloStackLM calculates SaaS consolidation savings, time ROI, and software benchmarks for one-person businesses.',
  path: '/about/',
});

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-[var(--color-primary-navy)]">
      <Link href="/" className="text-xs font-semibold text-[var(--color-primary-navy)] hover:underline">← Back to Calculator</Link>
      <h1 className="mt-4 text-3xl font-extrabold">About SoloStackLM</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>
          <strong>SoloStackLM</strong> was built to solve a specific problem facing modern one-person
          businesses in the United States: <em>Subscription Fatigue</em>. Most independent consultants,
          freelancers, and creators spend $120 to $250 per month on disconnected single-purpose apps
          designed for larger teams.
        </p>
        <h2 className="pt-2 text-lg font-bold text-[var(--color-primary-navy)]">Our Audit Methodology</h2>
        <p>
          Every benchmark in our calculator is derived from publicly listed entry-tier monthly pricing
          for US customers, updated monthly. We evaluate software replacements based on three strict
          criteria: functional overlap elimination, workflow automation potential, and predictable flat-rate
          pricing as your solo business scales.
        </p>
        <h2 className="pt-2 text-lg font-bold text-[var(--color-primary-navy)]">Editorial Independence</h2>
        <p>
          Our calculator is 100% free to use with no paywalls. When our audit identifies an opportunity
          to consolidate your stack, we may include affiliate links to recommended platforms. These
          partnerships never alter our pricing math—if your current stack is already cost-optimal,
          our tool tells you directly.
        </p>
      </div>
    </main>
  );
}
