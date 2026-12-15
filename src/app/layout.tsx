import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SoloStack.io | Solopreneur Tech Stack & Subscription Bloat Calculator',
  description:
    'Audit overlapping SaaS subscriptions, quantify Hourly Rate ROI, and estimate US Schedule C tax write-offs in under 30 seconds.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8FAFC] font-sans text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
