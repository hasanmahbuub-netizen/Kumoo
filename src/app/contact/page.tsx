import type { Metadata } from 'next';
import { ContactClient } from '@/components/pages/ContactClient';

export const metadata: Metadata = {
  title: 'Get in Touch | KUMO',
  description:
    "Got a question or a custom commission request? Reach out to KUMO Studio via WhatsApp, Instagram, or email. We'd love to bring your ideas to life.",
  alternates: { canonical: '/contact' },
};

export default function Page() {
  return <ContactClient />;
}
