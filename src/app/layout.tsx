import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WSP — Wireless Mouse | Engineered for Precision',
  description:
    'WSP redefines wireless performance with a 26,000 DPI sensor, titanium-grade switches, and 4K Hz polling rate. Experience the future of wireless peripherals.',
  keywords: ['wireless mouse', 'gaming mouse', 'precision mouse', 'WSP', 'peripheral'],
  openGraph: {
    title: 'WSP — Wireless Mouse',
    description: 'Engineered for Precision. Wireless, Redefined.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="grain">
      <body className="antialiased overflow-x-hidden" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
