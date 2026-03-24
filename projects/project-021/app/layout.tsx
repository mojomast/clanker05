import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Color Palette Generator',
  description: 'Generate, extract, and export color palettes with accessibility contrast checking',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
