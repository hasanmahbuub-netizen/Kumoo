'use client';

import type { FormEvent } from 'react';
import type { ActivePromo, DeliveryZone } from '@/lib/types';
import { useEffect, useRef, useState } from 'react';
import { LostCow } from '@/components/craft/LostCow';
import { Tape } from '@/components/craft/Tape';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, Tag, X } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { DELIVERY_ZONES } from '@/lib/delivery';
import { IS_STATIC } from '@/lib/site';
import { submitOrder, validatePromoCode } from '@/app/actions/orders';

export function CartClient() {
  const { items, removeItem, updateQuantity, getCartTotal, clearCart } = useCartStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState<{ name: string; phone: string; address: string; area: DeliveryZone }>({
    name: '',
    phone: '',
    address: '',
    area: 'inside',
  });
  const [promoInput, setPromoInput] = useState('');
  const [activePromo, setActivePromo] = useState<ActivePromo | null>(null);
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submitLock = useRef(false);
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);
  if (!mounted)
    return (
      <div className="min-h-screen pt-36 pb-24 flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-border border-t-melon rounded-full animate-spin" />
      </div>
    );
  const shippingCost = DELIVERY_ZONES[form.area].fee;
  const subtotal = getCartTotal();
  const discountAmount = activePromo ? Math.round(subtotal * (activePromo.discount / 100)) : 0;
  const total = subtotal - discountAmount + shippingCost;
  const applyPromo = async () => {
    if (!promoInput.trim()) return;
    setApplyingPromo(true);
    const result = await validatePromoCode(promoInput.trim());
    if (result.error !== undefined) {
      toast.error(result.error);
    } else {
      if (result.discount_percentage) {
        setActivePromo({
          code: promoInput.trim().toUpperCase(),
          discount: result.discount_percentage,
        });
        setPromoInput('');
      }
    }
    setApplyingPromo(false);
  };
  const handleSubmit = async (t?: FormEvent) => {
    if (t) {
      t.preventDefault();
    }
    if (!submitLock.current) {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([20]);
      }
      if (items.length !== 0) {
        if (!form.name || !form.phone || !form.address)
          return void toast.error('Please fill in all delivery details.');
        if (!/^01[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, '')))
          return void toast.error('Please enter a valid Bangladesh phone number (e.g., 01XXXXXXXXX).');
        submitLock.current = true;
        setSubmitting(true);
        try {
          const result = await submitOrder(
            {
              ...form,
              total,
            },
            items,
            activePromo?.code,
          );
          if (result.error !== undefined) {
            toast.error(result.error);
            if (result.unavailableProductId) {
              items
                .filter((item) => item.id === result.unavailableProductId)
                .forEach((item) => removeItem(item.id, item.size, item.color));
            }
            submitLock.current = false;
            setSubmitting(false);
            return;
          }
          const r =
            typeof result.totalAmount != 'number' || Number.isNaN(result.totalAmount)
              ? total
              : result.totalAmount;
          const s = result.orderId.split('-')[0].toUpperCase();
          let a = `*New Order: #${s}*

`;
          a += `*Name:* ${form.name}
*Phone:* ${form.phone}
*Address:* ${form.address}

*Items:*
`;
          items.forEach((item) => {
            a += `- ${item.quantity}x ${item.name} (${item.price * item.quantity} ৳)
`;
          });
          a += `
*Subtotal:* ${subtotal} ৳
`;
          if (activePromo) {
            a += `*Discount:* -${discountAmount} ৳ (${activePromo.code})
`;
          }
          a += `*Delivery:* ${shippingCost} ৳ (${form.area})
*Grand Total:* ${r} ৳

Please confirm my order.`;
          const l = '8801782656374'.replace(/\D/g, '');
          const n = `https://wa.me/${l}?text=${encodeURIComponent(a)}`;
          sessionStorage.setItem(
            'recentOrder',
            JSON.stringify({
              items,
              subtotal,
              discountAmount,
              shippingCost,
              total: r,
              activePromo,
              whatsappUrl: n,
              image: items[0]?.image || '',
            }),
          );
          clearCart();
          setSubmitting(false);
          // The customer's details stay in this tab; the address only carries the order number.
          router.push(`/success?id=${result.orderId}`);
        } catch {
          toast.error('An unexpected error occurred. Please try again.');
          submitLock.current = false;
          setSubmitting(false);
        }
      }
    }
  };
  return items.length === 0 ? (
    <LostCow
      title="Your bag is empty."
      text="Let's fill it with something soft and handmade."
      action={{ href: '/shop', label: 'Explore Collection' }}
    />
  ) : (
    <div className="min-h-[calc(100vh-80px)] pt-28 sm:pt-32 md:pt-36 lg:pt-44 pb-20 sm:pb-32 bg-[#F6F4F9]">
      <div className="layout-container max-w-[1100px] mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 lg:mb-10">
          <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-kumo-dark">
            Secure Checkout
          </h1>
          <Link
            href="/shop"
            className="text-[15px] sm:text-[17px] font-bold text-[#1A1826] hover:text-melon transition-colors underline underline-offset-4 decoration-2 w-max"
          >
            Continue Shopping
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="bg-white rounded-[16px] p-8 sm:p-10 lg:p-12 shadow-[0_8px_30px_rgba(0,0,0,0.04)] relative">
              <Tape color="lilac" className="-top-3.5 left-1/2 -translate-x-1/2 w-28! rotate-2" />
              <form onSubmit={handleSubmit} className="space-y-14">
                <div>
                  <h2 className="text-[14px] font-bold uppercase tracking-wider text-kumo-dark mb-6 flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-kumo-dark text-white flex items-center justify-center text-[12px] shrink-0">
                      1
                    </span>
                    Contact Information
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 ml-0 sm:ml-9">
                    <div className="space-y-3 flex flex-col">
                      <label htmlFor="name" className="text-[13px] font-bold text-kumo-dark">
                        Full Name
                      </label>
                      <input
                        id="name"
                        type="text"
                        required
                        placeholder="Jane Doe"
                        className="w-full bg-transparent border-0 border-b-2 border-dotted border-[#DCD5E6] focus:border-kumo-dark focus:ring-0 px-0 pb-2 text-[15px] placeholder:text-kumo-dark/40 transition-colors"
                        value={form.name}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            name: event.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-3 flex flex-col">
                      <label htmlFor="phone" className="text-[13px] font-bold text-kumo-dark">
                        Phone Number
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        required
                        placeholder="01XXXXXXXXX"
                        className="w-full bg-transparent border-0 border-b-2 border-dotted border-[#DCD5E6] focus:border-kumo-dark focus:ring-0 px-0 pb-2 text-[15px] placeholder:text-kumo-dark/40 transition-colors"
                        value={form.phone}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            phone: event.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <h2 className="text-[14px] font-bold uppercase tracking-wider text-kumo-dark mb-6 flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-kumo-dark text-white flex items-center justify-center text-[12px] shrink-0">
                      2
                    </span>
                    Delivery Address
                  </h2>
                  <div className="space-y-3 flex flex-col ml-0 sm:ml-9">
                    <label htmlFor="address" className="text-[13px] font-bold text-kumo-dark">
                      Full Address
                    </label>
                    <textarea
                      id="address"
                      required
                      placeholder="House 12, Road 4, Block C..."
                      className="w-full min-h-[90px] resize-none bg-transparent border-0 border-b-2 border-dotted border-[#DCD5E6] focus:border-kumo-dark focus:ring-0 px-0 pb-2 text-[15px] placeholder:text-kumo-dark/40 transition-colors"
                      value={form.address}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          address: event.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div>
                  <h2 className="text-[14px] font-bold uppercase tracking-wider text-kumo-dark mb-6 flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-kumo-dark text-white flex items-center justify-center text-[12px] shrink-0">
                      3
                    </span>
                    Delivery Method
                  </h2>
                  <div className="flex flex-col gap-3 ml-0 sm:ml-9">
                    {(
                      [
                        {
                          value: 'inside',
                          label: DELIVERY_ZONES.inside.label,
                          price: `${DELIVERY_ZONES.inside.fee} ৳`,
                          time: DELIVERY_ZONES.inside.eta,
                        },
                        {
                          value: 'outside',
                          label: DELIVERY_ZONES.outside.label,
                          price: `${DELIVERY_ZONES.outside.fee} ৳`,
                          time: DELIVERY_ZONES.outside.eta,
                        },
                      ] as const
                    ).map((item) => (
                      <label
                        key={item.value}
                        className={`relative flex flex-col sm:flex-row sm:items-center p-4 rounded-[16px] border-[2px] cursor-pointer transition-all duration-200 ${form.area === item.value ? 'border-kumo-dark bg-[#EBE7F2] shadow-[0_2px_10px_rgba(0,0,0,0.05)]' : 'border-[#DCD5E6] bg-white hover:border-kumo-dark/50'}`}
                      >
                        <input
                          type="radio"
                          name="area"
                          className="sr-only"
                          checked={form.area === item.value}
                          onChange={() => setForm((prev) => ({ ...prev, area: item.value }))}
                        />
                        <div className="flex-grow flex justify-between items-center w-full">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${form.area === item.value ? 'border-kumo-dark' : 'border-[#DCD5E6]'}`}
                            >
                              {form.area === item.value && (
                                <div className="w-2.5 h-2.5 bg-kumo-dark rounded-full" />
                              )}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-[15px] text-kumo-dark">{item.label}</span>
                              <span className="text-[13px] text-kumo-dark/80">
                                {'Est. '}
                                {item.time}
                              </span>
                            </div>
                          </div>
                          <span className="font-bold text-[16px] text-kumo-dark">{item.price}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <h2 className="text-[14px] font-bold uppercase tracking-wider text-kumo-dark mb-6 flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-kumo-dark text-white flex items-center justify-center text-[12px] shrink-0">
                      4
                    </span>
                    Payment
                  </h2>
                  <div className="ml-0 sm:ml-9 p-5 bg-[#F6F4F9] rounded-[16px] border-[1.5px] border-[#DCD5E6] flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0 text-xl border border-[#DCD5E6]">
                      {form.area === 'inside' ? '💸' : '🏦'}
                    </div>
                    <div className="flex flex-col">
                      {form.area === 'inside' ? (
                        <>
                          <span className="font-bold text-[15px] text-kumo-dark">Cash on Delivery</span>
                          <span className="text-[13px] text-kumo-dark/80">
                            Pay conveniently when your order arrives.
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-bold text-[15px] text-kumo-dark">
                            Advance Payment Required
                          </span>
                          <span className="text-[13px] text-kumo-dark/80">
                            Please pay the delivery charge (৳120) in advance via bKash or bank transfer.
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="sticky top-28 flex flex-col gap-6">
              <div
                className="bg-white rounded-none p-8 sm:p-10 shadow-[0_15px_40px_rgba(0,0,0,0.08)] relative"
                style={{
                  clipPath:
                    'polygon(0% 0%, 100% 0%, 100% calc(100% - 10px), 98% 100%, 96% calc(100% - 10px), 94% 100%, 92% calc(100% - 10px), 90% 100%, 88% calc(100% - 10px), 86% 100%, 84% calc(100% - 10px), 82% 100%, 80% calc(100% - 10px), 78% 100%, 76% calc(100% - 10px), 74% 100%, 72% calc(100% - 10px), 70% 100%, 68% calc(100% - 10px), 66% 100%, 64% calc(100% - 10px), 62% 100%, 60% calc(100% - 10px), 58% 100%, 56% calc(100% - 10px), 54% 100%, 52% calc(100% - 10px), 50% 100%, 48% calc(100% - 10px), 46% 100%, 44% calc(100% - 10px), 42% 100%, 40% calc(100% - 10px), 38% 100%, 36% calc(100% - 10px), 34% 100%, 32% calc(100% - 10px), 30% 100%, 28% calc(100% - 10px), 26% 100%, 24% calc(100% - 10px), 22% 100%, 20% calc(100% - 10px), 18% 100%, 16% calc(100% - 10px), 14% 100%, 12% calc(100% - 10px), 10% 100%, 8% calc(100% - 10px), 6% 100%, 4% calc(100% - 10px), 2% 100%, 0% calc(100% - 10px))',
                }}
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-4 bg-[#DCD5E6]/40 rounded-b-full" />
                <div className="flex items-center justify-between mb-6 border-b border-[#DCD5E6] pb-4">
                  <h2 className="text-[18px] font-display font-bold text-kumo-dark">Order Summary</h2>
                  <span className="text-[12px] font-bold uppercase tracking-wider text-kumo-dark/70 bg-white px-2 py-1 rounded-md border border-[#DCD5E6]">
                    {items.length} {items.length === 1 ? 'Item' : 'Items'}
                  </span>
                </div>
                <div className="space-y-4 mb-6 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
                  {items.map((item) => {
                    const r = item.slug || item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                    return (
                      <div
                        key={`${item.id}-${item.size || 'na'}-${item.color || 'na'}`}
                        className="flex gap-4 p-3 bg-white rounded-[20px] border border-[#DCD5E6] items-start relative"
                      >
                        <Link
                          href={`/shop/${r}`}
                          className="relative w-20 h-20 rounded-[12px] bg-white border border-[#DCD5E6] overflow-hidden shrink-0 shadow-sm block hover:opacity-90 transition-opacity"
                        >
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        </Link>
                        <div className="flex-grow min-w-0 flex flex-col justify-between min-h-[80px]">
                          <div className="flex items-start justify-between gap-2 w-full">
                            <Link
                              href={`/shop/${r}`}
                              className="font-display font-bold text-[15px] sm:text-[16px] text-kumo-dark hover:text-melon transition-colors block leading-snug"
                            >
                              {item.name}
                            </Link>
                            <button
                              onClick={() => removeItem(item.id, item.size, item.color)}
                              className="text-kumo-dark/50 hover:text-rose transition-colors p-1 shrink-0 -mt-1"
                              title="Remove item"
                              aria-label={`Remove ${item.name} from cart`}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          {(item.size || item.color) && (
                            <div className="text-[12px] font-medium text-kumo-dark/65 mt-1">
                              {item.size} {item.size && item.color ? '·' : ''} {item.color}
                            </div>
                          )}
                          <div className="flex items-center justify-between gap-4 mt-2 w-full">
                            <div className="font-display font-bold text-[14px] sm:text-[15px] text-kumo-terracotta shrink-0">
                              {item.price}
                              {' ৳'}
                            </div>
                            <div className="flex items-center gap-2 bg-[#F6F4F9] border border-[#DCD5E6] rounded-full px-2 py-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    item.id,
                                    Math.max(1, item.quantity - 1),
                                    item.size,
                                    item.color,
                                  )
                                }
                                className="text-kumo-dark/70 hover:text-kumo-dark font-bold w-5 flex items-center justify-center text-[14px]"
                                aria-label={`Decrease quantity of ${item.name}`}
                              >
                                –
                              </button>
                              <span className="w-4 text-center text-kumo-dark font-bold text-[12px]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity + 1, item.size, item.color)
                                }
                                className="text-kumo-dark/70 hover:text-kumo-dark font-bold w-5 flex items-center justify-center text-[14px]"
                                aria-label={`Increase quantity of ${item.name}`}
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 text-[13px] font-bold text-kumo-dark hover:text-melon transition-colors mb-2 group w-max"
                >
                  <span className="w-6 h-6 rounded-full bg-[#DCD5E6] flex items-center justify-center group-hover:bg-melon group-hover:text-white transition-colors">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                    >
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </span>
                  Add More Items
                </Link>
                {!IS_STATIC && (
                  <div className="mb-6 pt-6 border-t border-[#DCD5E6]">
                    {activePromo ? (
                      <div className="flex items-center justify-between p-3 bg-mint/10 border-[1.5px] border-mint/30 rounded-xl bg-white shadow-sm">
                        <div className="flex items-center gap-2 text-mint font-bold text-[13px]">
                          <Tag className="w-4 h-4" />
                          {activePromo.code}
                          {' applied (-'}
                          {activePromo.discount}%)
                        </div>
                        <button
                          type="button"
                          onClick={() => setActivePromo(null)}
                          className="text-mint hover:text-rose transition-colors p-1"
                          aria-label="Remove promo code"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Gift or Promo Code"
                          className="input-clean bg-white flex-grow uppercase text-[13px] border-[#DCD5E6] focus:border-kumo-dark focus:ring-1 focus:ring-charcoal"
                          value={promoInput}
                          onChange={(event) => setPromoInput(event.target.value)}
                        />
                        <button
                          type="button"
                          onClick={applyPromo}
                          disabled={applyingPromo || !promoInput.trim()}
                          className="btn-secondary px-5 shrink-0 bg-kumo-dark text-white hover:bg-kumo-dark/90 border-transparent shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {applyingPromo ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
                <div className="space-y-4 pt-6 border-t-[1.5px] border-[#DCD5E6] border-dashed">
                  <div className="flex justify-between text-kumo-dark text-[14px] font-bold">
                    <span>Subtotal</span>
                    <span>
                      {subtotal}
                      {' ৳'}
                    </span>
                  </div>
                  {activePromo && (
                    <div className="flex justify-between text-mint text-[14px] font-bold">
                      <span>Discount ({activePromo.code})</span>
                      <span>
                        -{discountAmount}
                        {' ৳'}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-kumo-dark text-[14px] font-bold">
                    <span>Shipping</span>
                    <span>
                      {shippingCost}
                      {' ৳'}
                    </span>
                  </div>
                  <div className="flex justify-between text-kumo-dark text-[14px] font-bold">
                    <span>Estimated taxes</span>
                    <span className="font-medium text-kumo-dark/70">Included</span>
                  </div>
                  <div className="flex justify-between text-kumo-dark text-[22px] font-display font-bold pt-4 mt-4 border-t-[1.5px] border-[#DCD5E6]">
                    <span>Total</span>
                    <span className="flex items-baseline gap-2">
                      <span className="text-[12px] text-kumo-dark/70 font-body uppercase tracking-wider">
                        BDT
                      </span>
                      {total}
                      {' ৳'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleSubmit}
                  className={`w-full bg-[#6a5e95] text-white border-[1.5px] border-[#1A1826] font-display font-bold text-[17px] py-4 rounded-[8px] mt-8 transition-all duration-300 hover:bg-[#A196C9] flex items-center justify-center gap-2.5 shadow-[4px_4px_0px_rgba(26,24,38,1)] hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_rgba(26,24,38,1)] active-squish ${submitting ? 'opacity-70 cursor-not-allowed transform-none shadow-none' : ''}`}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-kumo-dark/25 border-t-charcoal rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Confirm Order'
                  )}
                </button>
                <p className="text-center text-kumo-dark/60 text-[11px] mt-4 font-bold tracking-wide uppercase flex items-center justify-center gap-1.5">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                  Secure SSL Checkout
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
