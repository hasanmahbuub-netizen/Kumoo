import type { Metadata } from 'next';
import { LostCow } from '@/components/craft/LostCow';

export const metadata: Metadata = { title: 'Page Not Found | KUMO' };

export default function NotFound() {
  return (
    <LostCow
      note="Oops — this thread went missing."
      title="404"
      text="The page you were looking for doesn't exist or has been moved."
      action={{ href: '/', label: 'Back to Home' }}
    />
  );
}
