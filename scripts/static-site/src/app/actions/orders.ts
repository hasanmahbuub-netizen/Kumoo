import { DELIVERY_ZONES } from '@/lib/delivery';
import type { CartItem, DeliveryZone } from '@/lib/types';

/* Stands in for src/app/actions/orders.ts in the copy without a server. The shop confirms every order on WhatsApp. */

type OrderForm = { area: DeliveryZone; total: number };
type OrderResult =
  | { error: string; unavailableProductId?: string }
  | { error?: undefined; success: true; orderId: string; totalAmount: number };
type PromoResult = { error: string } | { error?: undefined; success: true; discount_percentage: number };

export async function validatePromoCode(_code: string): Promise<PromoResult> {
  return { error: 'Promo codes are not available right now.' };
}

export async function submitOrder(form: OrderForm, items: CartItem[], _promoCode?: string): Promise<OrderResult> {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { success: true, orderId: crypto.randomUUID(), totalAmount: subtotal + DELIVERY_ZONES[form.area].fee };
}
