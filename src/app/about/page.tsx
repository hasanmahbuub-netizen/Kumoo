import type { Metadata } from 'next';
import { AboutClient } from '@/components/pages/AboutClient';

export const metadata: Metadata = {
  title: 'Our Story | KUMO',
  description:
    'KUMO started as a quiet hobby in Dhaka - a single crochet hook and a dream. Learn how we became a boutique studio dedicated to cute, premium handmade crochet plushies and gifts.',
  alternates: { canonical: '/about' },
};

export default function Page() {
  return <AboutClient />;
}
