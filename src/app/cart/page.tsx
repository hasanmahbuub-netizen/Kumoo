import type { Metadata } from 'next';
import { CartClient } from '@/components/cart/CartClient';

export const metadata: Metadata = {
  title: 'Your Bag | KUMO',
  description:
    'Review the items in your cart, apply any promo codes, select your delivery zone, and complete your order with secure Cash on Delivery.',
};

export default function Page() {
  return <CartClient />;
}
