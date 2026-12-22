import Image from 'next/image';
import { Tape } from '@/components/craft/Tape';
import { Reveal } from './Reveal';

const PHOTOS = [
  { src: '/reviews/review-1.jpg', tilt: '-rotate-2' },
  { src: '/reviews/review-2.jpg', tilt: 'rotate-3' },
  { src: '/reviews/review-3.jpg', tilt: '-rotate-3' },
  { src: '/reviews/review-4.jpg', tilt: 'rotate-1' },
];

export function Reviews() {
  return (
    <section className="py-[clamp(60px,8vw,96px)] bg-kumo-canvas relative overflow-hidden">
      <div className="layout-container">
        <Reveal>
          <div className="flex flex-col items-center text-center mb-16">
            <h2 className="font-display font-extrabold text-[36px] md:text-[44px] text-kumo-dark leading-tight mb-2 tracking-tight">
              Seen in the wild 📷
            </h2>
            <p className="text-[17px] text-kumo-text italic font-medium">Our favorite DMs from you.</p>
          </div>
        </Reveal>
        <div className="grid md:grid-cols-4 gap-10 md:gap-6 max-w-[1200px] mx-auto items-center px-4 md:px-0 pt-8 pb-12 md:py-8">
          {PHOTOS.map((photo) => (
            <div
              key={photo.src}
              className={`relative w-full max-w-[280px] mx-auto ${photo.tilt} hover:rotate-0 transition-transform duration-500 hover:scale-[1.02] hover:z-30 group`}
            >
              <Tape className="-top-4 left-1/2 -translate-x-1/2 w-28! rotate-2 transition-transform group-hover:rotate-1" />
              <div className="bg-[#FAF8FC] p-4 pb-12 shadow-[0_20px_40px_rgba(26,24,38,0.15)] border border-[#E5DEF7] relative z-10 rounded-sm">
                <div className="relative w-full aspect-[9/16] overflow-hidden bg-gray-100 rounded-sm shadow-inner">
                  <Image
                    src={photo.src}
                    alt="Message from a happy customer"
                    fill
                    sizes="(max-width: 768px) 280px, 25vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
