import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'KĀRYA — Restaurant ERP Management System',
  description: 'Swiss-minimalist Restaurant ERP uniting live floor telemetry, BOM-synced POS & KDS, auto-procurement inventory, and automated P&L.',
  openGraph: {
    title: 'KĀRYA — Restaurant ERP Management System',
    description: 'Swiss-minimalist Restaurant ERP uniting live floor telemetry, BOM-synced POS & KDS, auto-procurement inventory, and automated P&L.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KĀRYA — Restaurant ERP Management System',
    description: 'Swiss-minimalist Restaurant ERP uniting live floor telemetry, BOM-synced POS & KDS, auto-procurement inventory, and automated P&L.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
