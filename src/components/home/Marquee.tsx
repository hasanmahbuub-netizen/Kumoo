const PHRASES = [
  'Handmade in Dhaka',
  'Custom Amigurumi Commissions',
  'Premium Chenille Plushies',
  'Handcrafted Crochet Keychains',
  '500+ plushies made',
  'Free delivery in NSU',
];

export function Marquee() {
  return (
    <div className="w-full h-[48px] bg-[#1A1826] overflow-hidden flex items-center relative z-20">
      <div className="flex whitespace-nowrap animate-marquee">
        {[0, 1, 2, 3].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy > 0}
            className="flex items-center text-[#EBE7F2] text-[16px] font-medium shrink-0"
          >
            {PHRASES.map((phrase) => (
              <span key={phrase} className="contents">
                <span className="mx-4">{phrase}</span>
                <span aria-hidden="true" className="text-[#74B4C0] text-[24px]">
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
