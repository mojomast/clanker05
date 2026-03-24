import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TestimonialWidget - Collect & Display Testimonials',
  description: 'Embeddable testimonial collection widget for your website',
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
