import Link from 'next/link';
import { YarnPath } from './YarnPath';

/** The cow keeps you company on pages with nothing on them, holding the end of the thread. */
export function LostCow({
  title,
  text,
  note,
  action,
}: {
  title: string;
  text: string;
  note?: string;
  action: { href: string; label: string };
}) {
  return (
    <div className="relative min-h-[88svh] overflow-hidden flex flex-col items-center justify-center bg-[#F6F4F9] pt-20 pb-24 px-6 text-center">
      <div className="relative w-full flex justify-center mb-10">
        <svg
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[100vw] h-[120px] overflow-visible"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <YarnPath d="M -2 30 C 10 10 16 96 28 92 C 38 88 34 46 28 52 C 22 58 28 100 44 98 S 64 74 74 88 S 92 110 102 62" />
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/render/hero/cow-04.webp" alt="" width={640} height={640} loading="lazy" className="relative w-[270px] h-[270px] -mb-8 -mt-8" />
      </div>
      {note && <p className="text-kumo-terracotta font-handwriting text-[20px] font-bold mb-2">{note}</p>}
      <h1 className="font-display font-black text-[40px] md:text-[56px] text-kumo-dark leading-none mb-4">{title}</h1>
      <p className="text-kumo-dark/75 font-medium text-[17px] mb-10 max-w-md">{text}</p>
      <Link
        href={action.href}
        className="inline-flex items-center px-9 py-4 bg-kumo-dark text-white font-display text-[16px] font-bold -rotate-2 hover:rotate-0 transition-transform shadow-[0_12px_24px_rgba(26,24,38,0.28)] rounded-[4px]"
      >
        {action.label}
      </Link>
    </div>
  );
}
