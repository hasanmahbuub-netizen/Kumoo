import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SuccessClient } from '@/components/cart/SuccessClient';
import { IS_STATIC } from '@/lib/site';

export const metadata: Metadata = {
  title: IS_STATIC ? 'Send your order | KUMO' : 'Order Confirmed | KUMO',
  description: IS_STATIC
    ? 'Send your order to KUMO Studio on WhatsApp.'
    : 'Thank you for shopping at KUMO Studio! Your order has been confirmed, and your handcrafted items are being prepared with extra care.',
};

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-32 pb-24 flex items-center justify-center">
          <div className="layout-container relative z-10 max-w-lg">
            <div className="bg-white rounded-[40px] border-[1.5px] border-border shadow-tactile p-6 sm:p-10 text-center">
              <p className="text-melon font-display font-bold text-[13px] uppercase tracking-[0.2em] mb-2">
                {IS_STATIC ? 'One last step ✿' : 'Order Confirmed ✿'}
              </p>
              <h1 className="font-display font-bold text-3xl sm:text-4xl text-kumo-dark mb-3">
                {IS_STATIC ? 'Send us your order' : <>You&apos;re All Set! 💜</>}
              </h1>
              <p className="text-kumo-dark/65 font-medium text-[13px] sm:text-sm leading-relaxed px-2">
                {IS_STATIC
                  ? 'Your message is nearly ready.'
                  : 'Your order is being lovingly prepared. We’ll wrap it with care and send it your way.'}
              </p>
            </div>
          </div>
        </div>
      }
    >
      <SuccessClient />
    </Suspense>
  );
}
