import type { Metadata } from 'next';
import { LoginClient } from '@/components/auth/LoginClient';

export const metadata: Metadata = {
  title: 'Admin Login | KUMO',
  description: 'Access the KUMO Studio Command Center to manage products, orders, and promotions.',
};

export default function Page() {
  return <LoginClient />;
}
