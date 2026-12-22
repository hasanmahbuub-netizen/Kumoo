'use client';

import type { RecentOrder } from '@/lib/types';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Tape } from '@/components/craft/Tape';
import { YarnPath } from '@/components/craft/YarnPath';
import { BASE_PATH, IS_STATIC } from '@/lib/site';

function OrderSummary({ order }: { order: RecentOrder }) {
  const pieces = order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  return (
    <div className="border-y-2 border-dashed border-[#DCD5E6] py-5 mb-8 text-left">
      <h2 className="font-display font-bold text-[16px] text-kumo-dark mb-4 border-b border-[#DCD5E6] pb-3 flex items-center justify-between">
        Order Summary
        <span className="text-[13px] font-body font-bold text-kumo-dark/70">
          {pieces} {pieces === 1 ? 'piece' : 'pieces'}
        </span>
      </h2>
      <div className="space-y-3 mb-4 max-h-[180px] overflow-y-auto custom-scrollbar pr-2">
        {order.items?.map((e, s) => (
          <div key={s} className="flex justify-between items-start gap-4">
            <div className="flex items-start gap-3">
              <span className="font-bold text-[12px] text-kumo-dark/70 bg-white border border-[#DCD5E6] px-1.5 py-0.5 rounded-md mt-0.5 shrink-0">
                {e.quantity}x
              </span>
              <div className="flex flex-col">
                <span className="font-bold text-[14px] text-kumo-dark leading-tight">{e.name}</span>
                {(e.size || e.color) && (
                  <span className="text-[11px] font-medium text-kumo-dark/65 mt-0.5">
                    {e.size} {e.size && e.color ? '·' : ''} {e.color}
                  </span>
                )}
              </div>
            </div>
            <span className="font-bold text-[14px] text-kumo-dark whitespace-nowrap pl-2">
              {e.price * e.quantity}
              {' ৳'}
            </span>
          </div>
        ))}
      </div>
      <div className="space-y-2 pt-4 border-t border-[#DCD5E6] border-dashed text-[13px]">
        <div className="flex justify-between text-kumo-dark/70 font-medium">
          <span>Subtotal</span>
          <span>
            {order.subtotal}
            {' ৳'}
          </span>
        </div>
        {order.activePromo && (
          <div className="flex justify-between text-mint font-bold">
            <span>Discount</span>
            <span>
              -{order.discountAmount}
              {' ৳'}
            </span>
          </div>
        )}
        <div className="flex justify-between text-kumo-dark/70 font-medium">
          <span>Delivery</span>
          <span>
            {order.shippingCost}
            {' ৳'}
          </span>
        </div>
        <div className="flex justify-between text-kumo-dark font-bold text-[16px] pt-3 mt-3 border-t border-[#DCD5E6]">
          <span>Total</span>
          <span>
            {order.total}
            {' ৳'}
          </span>
        </div>
      </div>
    </div>
  );
}
export function SuccessClient() {
  const params = useSearchParams();
  const orderNumber = params.get('id')?.split('-')[0].toUpperCase() || 'NEW';
  const [order, setOrder] = useState<RecentOrder | null>(null);
  const whatsappUrl = order?.whatsappUrl?.startsWith('https://wa.me/')
    ? order.whatsappUrl
    : `https://wa.me/8801782656374?text=${encodeURIComponent(`Hello KUMO! My order number is #${orderNumber}.`)}`;
  const orderImage = order?.image && /^\/(products|media)\//.test(order.image.slice(BASE_PATH.length)) ? order.image : null;
  useEffect(() => {
    const e = sessionStorage.getItem('recentOrder');
    if (e)
      try {
        setOrder(JSON.parse(e));
      } catch (e) {}
  }, []);
  return (
    <div className="min-h-screen pt-[96px] pb-[90px] relative overflow-hidden flex items-center justify-center bg-[#F6F4F9]">
      <svg
        aria-hidden="true"
        className="absolute left-0 top-[230px] w-full h-[150px] overflow-visible"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <YarnPath d="M -2 20 C 14 -10 24 80 50 60 S 84 0 102 70" />
      </svg>
      <div className="relative z-10 w-full max-w-[500px] px-4">
        <div className="relative z-20 flex justify-center -mb-[34px] pointer-events-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/render/hero/cow-04.webp" alt="" width={640} height={640} className="w-[210px] h-[210px]" />
          {orderImage && (
            <div className="absolute left-1/2 bottom-[22px] ml-[74px] w-[92px] rotate-[9deg] bg-white p-1.5 pb-5 shadow-[0_10px_20px_rgba(26,24,38,0.18)]">
              <Tape color="teal" className="-top-3 left-1/2 -translate-x-1/2 w-12! h-5! -rotate-6" />
              <div className="relative aspect-square">
                <Image src={orderImage} alt="" fill sizes="92px" className="object-cover" />
              </div>
            </div>
          )}
        </div>
        <div className="receipt px-6 sm:px-10 pt-12 pb-[52px] text-center">
          <p className="text-kumo-terracotta font-handwriting font-bold text-[20px] mb-1 -rotate-1">
            {IS_STATIC ? 'One last step!' : 'Order confirmed!'}
          </p>
          <h1 className="font-display font-bold text-[36px] sm:text-[42px] leading-tight text-kumo-dark mb-3">
            {IS_STATIC ? 'Send us your order' : <>You&apos;re All Set! 💜</>}
          </h1>
          <p className="text-kumo-dark/80 font-medium text-base mb-2 leading-relaxed">
            {IS_STATIC ? (
              <>
                Order <strong className="text-kumo-dark">#{orderNumber}</strong> reaches us when you send it on WhatsApp.
              </>
            ) : (
              <>
                Order <strong className="text-kumo-dark">#{orderNumber}</strong> is safely in our hands.
              </>
            )}
          </p>
          <p className="text-kumo-dark/70 font-medium text-[15px] mb-6 leading-relaxed">
            {IS_STATIC
              ? 'Your message is already written. Tap the button, press send, and we’ll confirm it there.'
              : 'Your order is being lovingly prepared. We’ll wrap it with care and send it your way.'}
          </p>
          {order && <OrderSummary order={order} />}
          <a href={whatsappUrl} className="btn-primary w-full py-5 text-lg flex items-center justify-center gap-3">
            <span>{IS_STATIC ? 'Send order on WhatsApp' : 'Continue to WhatsApp'}</span>
            <ArrowRight aria-hidden="true" size={20} strokeWidth={2.5} />
          </a>
          <Link
            href="/shop"
            className="inline-block mt-6 py-2 text-[15px] font-bold text-kumo-dark/75 hover:text-kumo-dark underline underline-offset-4 decoration-2 transition-colors"
          >
            Continue Browsing
          </Link>
          <p className="mt-6 font-handwriting text-[16px] text-kumo-dark/70">Handcrafted with 💜 in Dhaka</p>
        </div>
      </div>
    </div>
  );
}
