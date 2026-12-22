import type { Metadata } from 'next';
import { Categories } from '@/components/home/Categories';
import { Diary } from '@/components/home/Diary';
import { Featured } from '@/components/home/Featured';
import { Hero } from '@/components/home/Hero';
import { Marquee } from '@/components/home/Marquee';
import { Process } from '@/components/home/Process';
import { Reviews } from '@/components/home/Reviews';
import { getFeaturedProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Handmade Crochet Plushies & Amigurumi in Dhaka',
  description:
    'Soft, squishy crochet plushies and amigurumi, crocheted by hand in Dhaka. Cute enough to keep forever - order on WhatsApp and pay cash on delivery.',
};

export default async function HomePage() {
  const featured = await getFeaturedProducts();
  return (
    <div className="w-full bg-kumo-canvas">
      <Hero />
      <Marquee />
      <Categories />
      <Featured products={featured} />
      <Process />
      <Diary />
      <Reviews />
    </div>
  );
}
