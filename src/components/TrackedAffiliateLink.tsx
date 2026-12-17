'use client';

import React from 'react';
import { trackAffiliateClick } from '@/lib/analytics';

interface TrackedAffiliateLinkProps {
  href: string;
  slug: string;
  placementSubId: string;
  className?: string;
  children: React.ReactNode;
}

export default function TrackedAffiliateLink({
  href,
  slug,
  placementSubId,
  className,
  children,
}: TrackedAffiliateLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored noopener"
      onClick={() => trackAffiliateClick(slug, placementSubId)}
      className={className}
    >
      {children}
    </a>
  );
}
