import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Custom Crochet Orders | KUMO',
  description:
    "Commission a one-of-a-kind crochet plushie, amigurumi, or bag from KUMO. Share your idea on WhatsApp and we'll crochet it by hand in Dhaka, stitch by stitch.",
  alternates: { canonical: '/custom' },
};

export default function CustomPage() {
  return (
    <div className="min-h-screen bg-kumo-canvas relative overflow-hidden">
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] block md:hidden">
        <Link
          href="/shop"
          className="bg-white text-kumo-dark px-6 py-3.5 shadow-[0_15px_30px_rgba(0,0,0,0.15)] font-body font-bold text-[14px] uppercase tracking-wider flex items-center gap-2 border border-[#DCD5E6] transition-transform hover:scale-105 active:scale-95 whitespace-nowrap rounded-[4px]"
        >
          <svg
            aria-hidden="true"
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Shop
        </Link>
      </div>
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-kumo-coral/40 rounded-full blur-[100px] pointer-events-none -translate-y-1/3 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-kumo-lavender/30 rounded-full blur-[120px] pointer-events-none translate-y-1/3 -translate-x-1/4" />
      <div
        className="absolute inset-0 opacity-20 pointer-events-none mix-blend-multiply z-0"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.6%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")',
        }}
      />
      <div className="layout-container relative z-10 pt-[140px] md:pt-[120px] pb-32">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
          <div className="w-full lg:w-1/2 flex flex-col items-start relative z-20">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white text-kumo-dark font-body font-bold text-[11px] uppercase tracking-[0.18em] rounded-full shadow-sm mb-8 border border-kumo-border">
              <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] animate-pulse" />
              Open for Commissions
            </div>
            <h1 className="font-display font-extrabold text-5xl sm:text-7xl text-kumo-dark leading-[1.05] tracking-[-0.02em] mb-8">
              {'Dream it '}
              <br />
              <span className="font-handwriting text-kumo-terracotta italic text-6xl sm:text-8xl pr-4">
                we&apos;ll make it!
              </span>
            </h1>
            <p className="text-kumo-text text-[17px] font-medium leading-[1.75] max-w-[480px] mb-12">
              A giant strawberry backpack? A tiny plushie of your childhood pet? A chunky cardigan that feels
              like a warm hug? If you can dream it, we would love to bring it to life stitch by stitch!
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <a
                href="https://wa.me/8801782656374?text=Inquiry:%20Custom%20Commission"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 px-[28px] py-[16px] bg-[#25D366] text-kumo-dark font-bold rounded-2xl hover:bg-[#20bd5a] transition-all duration-300 shadow-soft hover:shadow-lift"
              >
                <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                <span className="text-base tracking-wide">Message Studio</span>
              </a>
              <Link
                href="/shop"
                className="text-kumo-text font-bold text-[13px] uppercase tracking-[0.1em] hover:text-kumo-terracotta transition-colors border-b border-transparent hover:border-kumo-terracotta pb-1"
              >
                Browse Archives
              </Link>
            </div>
          </div>
          <div className="w-full lg:w-1/2 relative h-[500px] sm:h-[600px] flex items-center justify-center mt-10 lg:mt-0">
            <div className="absolute top-4 sm:top-10 right-2 sm:right-10 w-[140px] sm:w-[240px] bg-[#FBF9FC] p-2 pb-8 sm:p-3 sm:pb-12 shadow-lift transform rotate-6 z-20 hover:z-30 hover:rotate-2 transition-all duration-500 border border-[#DCD5E6]">
              <div className="relative w-full aspect-square bg-[#F0E8D8] border border-[#DCD5E6]">
                <Image
                  src="/products/floral-mesh-top.jpeg"
                  alt="Custom Cardigan"
                  fill sizes="(max-width: 640px) 130px, 240px"
                  className="object-cover"
                />
              </div>
              <p className="absolute bottom-2 sm:bottom-4 left-0 w-full text-center font-handwriting text-[11px] sm:text-[13px] text-kumo-text font-bold">
                took 3 attempts. worth it.
              </p>
            </div>
            <div className="absolute bottom-6 sm:bottom-20 left-2 sm:left-10 w-[130px] sm:w-[220px] bg-[#FBF9FC] p-2 pb-7 sm:p-3 sm:pb-10 shadow-soft transform -rotate-12 z-10 hover:z-30 hover:-rotate-6 transition-all duration-500 border border-[#DCD5E6]">
              <div className="relative w-full aspect-square bg-[#F0E8D8] border border-[#DCD5E6]">
                <Image src="/products/batman-buddy.jpg" alt="Custom Plushie" fill sizes="(max-width: 640px) 130px, 240px" className="object-cover" />
              </div>
              <p className="absolute bottom-2 sm:bottom-3 left-0 w-full text-center font-handwriting text-[11px] sm:text-[13px] text-kumo-text font-bold">
                requested: extra leggy
              </p>
            </div>
            <div className="absolute top-1/2 right-[32%] sm:right-[40%] w-[110px] sm:w-[200px] bg-[#FBF9FC] p-2 pb-7 sm:p-3 sm:pb-10 shadow-soft transform -translate-y-1/2 -rotate-3 z-15 hover:z-30 hover:-rotate-1 transition-all duration-500 border border-[#DCD5E6]">
              <div className="relative w-full aspect-[4/5] bg-[#F0E8D8] border border-[#DCD5E6]">
                <Image src="/products/red-lattice-bag.jpg" alt="Custom Bag" fill sizes="(max-width: 640px) 130px, 240px" className="object-cover" />
              </div>
              <p className="absolute bottom-2 sm:bottom-3 left-0 w-full text-center font-handwriting text-[11px] sm:text-[13px] text-kumo-text font-bold">
                perfect for summer 🤍
              </p>
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] border border-[#D3CEE3] rounded-full opacity-50 z-0 pointer-events-none" />
            <div className="absolute top-[40%] left-[45%] -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] border border-[#D3CEE3] rounded-full opacity-50 z-0 pointer-events-none" />
            <div className="absolute -top-6 right-1/3 transform -rotate-12 text-5xl opacity-40 mix-blend-overlay font-display text-kumo-dark pointer-events-none">
              *
            </div>
          </div>
        </div>
        <div className="mt-32 max-w-4xl mx-auto">
          <h2 className="font-display font-extrabold text-[36px] sm:text-[44px] text-kumo-dark text-center mb-16 tracking-tight">
            How it works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="flex flex-col items-center text-center group">
              <span className="font-handwriting text-5xl text-kumo-terracotta/90 mb-4 group-hover:text-kumo-terracotta transition-colors duration-300">
                01
              </span>
              <h3 className="font-display font-bold text-[22px] text-kumo-dark mb-3 tracking-tight">
                The Vision
              </h3>
              <p className="text-kumo-text text-[16px] leading-[1.6] font-medium">
                Send us your idea, sketches, or reference photos. We&apos;ll chat about colors and yarn types.
              </p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <span className="font-handwriting text-5xl text-kumo-terracotta/90 mb-4 group-hover:text-kumo-terracotta transition-colors duration-300">
                02
              </span>
              <h3 className="font-display font-bold text-[22px] text-kumo-dark mb-3 tracking-tight">
                The Quote
              </h3>
              <p className="text-kumo-text text-[16px] leading-[1.6] font-medium">
                We&apos;ll provide a timeline and price based on the complexity and material costs.
              </p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <span className="font-handwriting text-5xl text-kumo-terracotta/90 mb-4 group-hover:text-kumo-terracotta transition-colors duration-300">
                03
              </span>
              <h3 className="font-display font-bold text-[22px] text-kumo-dark mb-3 tracking-tight">
                The Magic
              </h3>
              <p className="text-kumo-text text-[16px] leading-[1.6] font-medium">
                Once approved, we start stitching. We&apos;ll send you progress photos along the way.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
