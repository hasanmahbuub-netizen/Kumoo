import type { Metadata } from 'next';
import { FaqClient } from '@/components/pages/FaqClient';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions | KUMO',
  description:
    'Got questions? Find answers to frequently asked questions about KUMO artisan crochet plushies, custom orders, shipping times, care instructions, and safety features.',
  alternates: { canonical: '/faq' },
};

export default function Page() {
  return <FaqClient />;
}
