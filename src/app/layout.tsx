import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { MetaPixel } from '@/components/analytics/MetaPixel';
import { CrochetCursor } from '@/components/layout/CrochetCursor';
import { FloatingCart } from '@/components/layout/FloatingCart';
import { Footer } from '@/components/layout/Footer';
import { MainContent } from '@/components/layout/MainContent';
import { Navbar } from '@/components/layout/Navbar';
import { StorefrontUI } from '@/components/layout/StorefrontUI';
import { WhatsAppPill } from '@/components/layout/WhatsAppPill';
import { fontVariables } from '@/lib/fonts';
import { SITE_URL } from '@/lib/site';
import { OPENING_SCRIPT } from '@/lib/opening-script';
import './globals.css';

const title = 'KUMO - Artisan Crochet Plushies';
const description =
  'Handmade crochet plushies, amigurumi, and chenille tote bags and keychains, crocheted by hand in Dhaka.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  keywords: [
    'handmade crochet plushies',
    'kawaii crochet amigurumi',
    'luxury amigurumi plushies',
    'premium chenille yarn plushies',
    'handmade crochet tote bag',
    'amigurumi',
    'artisan stuffed animals',
    'strawberry crochet keychain',
    'Dhaka',
    'Bangladesh',
    'handcrafted crochet gifts',
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  alternates: { canonical: '/' },
  openGraph: {
    title,
    description,
    url: '/',
    siteName: 'KUMO Studio',
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/logo-new.png', width: 1200, height: 630, alt: 'KUMO Brand Logo' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/logo-new.png'] },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'HomeGoodsStore',
  name: 'KUMO Studio',
  description:
    'Handmade crochet plushies, amigurumi, and chenille accessories, crocheted by hand in Dhaka, Bangladesh.',
  url: SITE_URL,
  logo: `${SITE_URL}/logo-new.png`,
  image: `${SITE_URL}/logo-new.png`,
  address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
  areaServed: 'BD',
  priceRange: '৳৳',
  sameAs: ['https://wa.me/8801782656374'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`scroll-smooth ${fontVariables}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="font-body antialiased min-h-[100dvh] flex flex-col bg-kumo-canvas text-kumo-text selection:bg-kumo-terracotta/30"
      >
        <StorefrontUI>
          <CrochetCursor />
          <Navbar />
        </StorefrontUI>
        <MainContent>{children}</MainContent>
        <StorefrontUI>
          <Footer />
          <WhatsAppPill />
          <FloatingCart />
        </StorefrontUI>
        <Suspense fallback={null}>
          <MetaPixel />
        </Suspense>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
