import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy | KUMO',
  description:
    'How KUMO collects, uses, and protects your information when you shop for handmade crochet plushies and place orders via WhatsApp and cash on delivery.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-vanilla">
      <main className="layout-container relative z-10 pt-36 sm:pt-44 pb-24">
        <div className="max-w-3xl mx-auto">
          <div className="mb-14">
            <span className="inline-block px-4 py-1.5 bg-white text-kumo-dark/50 font-display font-bold text-[11px] uppercase tracking-[0.2em] rounded-full shadow-sm mb-5 border-[1.5px] border-border">
              Legal
            </span>
            <h1 className="font-display font-bold text-4xl lg:text-5xl text-kumo-dark mb-4 tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-kumo-dark/40 font-medium text-sm">Last Updated: February 2026</p>
          </div>
          <div className="space-y-5">
            <section className="bg-white rounded-[24px] border-[1.5px] border-border p-7 sm:p-8 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="w-10 h-10 rounded-xl bg-babyblue/15 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-babyblue font-display font-bold text-sm">01</span>
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-xl text-kumo-dark mb-3 group-hover:text-kumo-dark transition-colors">
                    Information We Collect
                  </h2>
                  <div className="text-kumo-dark/65 font-body font-medium text-[15px] leading-relaxed">
                    <p>
                      When you visit KUMO, we automatically collect certain information about your device,
                      including your web browser type, IP address, time zone, and some cookies installed on
                      your device.
                    </p>
                    <p className="mt-3">
                      When you make a purchase or attempt to make a purchase, we collect your name, shipping
                      address, payment information (processed securely through our payment providers), and
                      phone number. We refer to this as &quot;Order Information.&quot;
                    </p>
                  </div>
                </div>
              </div>
            </section>
            <section className="bg-white rounded-[24px] border-[1.5px] border-border p-7 sm:p-8 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="w-10 h-10 rounded-xl bg-mint/15 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-mint font-display font-bold text-sm">02</span>
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-xl text-kumo-dark mb-3 group-hover:text-kumo-dark transition-colors">
                    How We Use Your Information
                  </h2>
                  <div className="text-kumo-dark/65 font-body font-medium text-[15px] leading-relaxed">
                    <p>
                      We use Order Information to fulfill orders placed through the Site, including processing
                      payments, arranging shipping, and providing order confirmations.
                    </p>
                    <ul className="mt-3 space-y-2">
                      <li className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-mint mt-2 shrink-0" />
                        <span>Communicate with you about your order status</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-mint mt-2 shrink-0" />
                        <span>Screen orders for potential risk or fraud</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-mint mt-2 shrink-0" />
                        <span>Provide relevant information about our products when you&apos;ve opted in</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>
            <section className="bg-white rounded-[24px] border-[1.5px] border-border p-7 sm:p-8 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="w-10 h-10 rounded-xl bg-rose/15 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-rose font-display font-bold text-sm">03</span>
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-xl text-kumo-dark mb-3 group-hover:text-kumo-dark transition-colors">
                    Sharing Your Personal Information
                  </h2>
                  <div className="text-kumo-dark/65 font-body font-medium text-[15px] leading-relaxed">
                    <p>
                      We share your Personal Information with third-party services that help us operate. We
                      use Supabase for database and authentication - you can read their privacy policy at{' '}
                      <a
                        href="https://supabase.com/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-melon hover:text-lilac underline underline-offset-2 transition-colors"
                      >
                        supabase.com/privacy
                      </a>
                      .
                    </p>
                    <p className="mt-3">
                      We may also share your information to comply with applicable laws and regulations, or to
                      respond to a lawful request for information.
                    </p>
                  </div>
                </div>
              </div>
            </section>
            <section className="bg-white rounded-[24px] border-[1.5px] border-border p-7 sm:p-8 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="w-10 h-10 rounded-xl bg-lilac/15 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-lilac font-display font-bold text-sm">04</span>
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-xl text-kumo-dark mb-3 group-hover:text-kumo-dark transition-colors">
                    Data Retention &amp; Your Rights
                  </h2>
                  <div className="text-kumo-dark/65 font-body font-medium text-[15px] leading-relaxed">
                    <p>
                      We maintain your Order Information unless you ask us to delete it. European residents
                      have the right to access, correct, update, or delete personal information we hold. To
                      exercise this right, please contact us through our{' '}
                      <Link
                        href="/contact"
                        className="text-melon hover:text-lilac underline underline-offset-2 transition-colors"
                      >
                        contact page
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              </div>
            </section>
            <section className="bg-white rounded-[24px] border-[1.5px] border-border p-7 sm:p-8 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="w-10 h-10 rounded-xl bg-melon/15 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-melon font-display font-bold text-sm">05</span>
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-xl text-kumo-dark mb-3 group-hover:text-kumo-dark transition-colors">
                    Contact Us
                  </h2>
                  <div className="text-kumo-dark/65 font-body font-medium text-[15px] leading-relaxed">
                    <p>
                      For questions about our privacy practices or to make a complaint, please visit our{' '}
                      <Link
                        href="/contact"
                        className="text-melon hover:text-lilac underline underline-offset-2 transition-colors"
                      >
                        Contact Page
                      </Link>{' '}
                      or message us directly on WhatsApp.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
          <div className="mt-12 text-center">
            <p className="text-kumo-dark/60 text-xs font-bold uppercase tracking-[0.2em]">
              KUMO Studio · Dhaka, Bangladesh
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
