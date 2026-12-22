'use client';

import { type ReactNode, useRef } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { FrameSequence } from '@/components/craft/FrameSequence';
import { Tape } from '@/components/craft/Tape';
import { YarnPath } from '@/components/craft/YarnPath';

const PHOTOS = {
  yarn: { src: '/products/mustard-bear.jpg', alt: 'A bear crocheted in mustard chenille yarn' },
  ring: { src: '/products/836512a4-3cc2-44d6-a136-2ebe41efe0e0.jpg', alt: 'A strawberry cow plushie' },
  before: { src: '/products/before-final.jpeg', alt: 'A plushie before final assembly' },
  after: { src: '/products/after-final.jpeg', alt: 'The same plushie, finished' },
};

const paper = <div className="absolute inset-0 opacity-[0.4] pointer-events-none" style={{ backgroundImage: 'url("/textures/cream-paper.png")' }} />;

function BlueprintPhoto({ className, sizes }: { className: string; sizes: string }) {
  return (
    <div className={`border-2 border-[#8ECAE6] relative overflow-hidden ${className}`}>
      <Image {...PHOTOS.before} fill className="object-cover object-top" sizes={sizes} />
      <div className="absolute inset-0 z-10 pointer-events-none bg-[repeating-linear-gradient(0deg,rgba(142,202,230,.35)_0_1px,transparent_1px_50px),repeating-linear-gradient(90deg,rgba(142,202,230,.35)_0_1px,transparent_1px_40px)]" />
      <span className="absolute top-2 left-2 z-20 bg-[#EBE7F2]/90 px-2 py-0.5 font-handwriting text-[#2e7080] text-[13px] font-bold">
        fig 3: before final
      </span>
    </div>
  );
}

function FinalPhoto({ className, sizes }: { className: string; sizes: string }) {
  return (
    <div className={`relative shadow-2xl p-3 md:p-4 bg-white border border-[#DCD5E6] rounded-sm ${className}`}>
      <Tape color="teal" className="-top-3.5 left-1/2 -translate-x-1/2 -rotate-3" />
      <div className="relative w-full aspect-[4/5] overflow-hidden border border-[#DCD5E6] rounded-sm">
        <Image {...PHOTOS.after} fill className="object-cover" sizes={sizes} />
      </div>
      <p className="mt-3 text-center font-handwriting text-[20px] md:text-[24px] text-kumo-dark font-bold">4. whip-stitch &amp; sculpt</p>
    </div>
  );
}

const Panel = ({ children }: { children: ReactNode }) => <div className="relative shrink-0 w-[100vw] h-full">{children}</div>;

/** Wide screens: the story slides past while the cow in the middle is crocheted, stitch by stitch. */
function ProcessTrack() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref });
  const smooth = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.0002 });
  const progress = reduced ? scrollYProgress : smooth;
  const x = useTransform(progress, [0, 1], ['0%', '-80%']);
  const frame = useTransform(progress, [0.02, 0.9], [2, 47]);
  return (
    <section ref={ref} aria-label="How a plushie is made" className="hidden md:block relative h-[480vh] bg-[#EBE7F2]">
      <div className="sticky top-0 h-screen overflow-hidden">
        {paper}
        <motion.div className="absolute top-0 left-0 w-[500vw] h-full z-10 will-change-transform" style={{ x }}>
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-full h-full overflow-visible"
            preserveAspectRatio="none"
            viewBox="0 0 5000 1000"
          >
            <YarnPath width={12} d="M -20,640 C 300,700 520,420 800,500 S 1300,760 1640,640 S 2200,250 2560,360 S 3100,800 3500,690 S 4300,260 5020,420" />
          </svg>
        </motion.div>

        <div className="absolute z-20 inset-x-0 bottom-[3vh] flex justify-center pointer-events-none">
          <FrameSequence
            src="/render/process/#.webp"
            count={48}
            width={900}
            height={800}
            frame={frame}
            className="h-[min(74vh,64vw)] w-auto [mask-image:linear-gradient(to_bottom,#000_86%,transparent)]"
          />
        </div>

        <motion.div style={{ x }} className="absolute top-0 left-0 flex h-full w-[500vw] z-30 will-change-transform">
          <Panel>
            <div className="absolute top-[17%] left-[7vw]">
              <h2 className="font-handwriting font-bold text-[80px] lg:text-[clamp(110px,10vw,160px)] text-[#2A2736] leading-none tracking-tighter -rotate-3">
                process.
              </h2>
              <p className="text-[#6a5e95] font-handwriting text-[24px] lg:text-[32px] ml-10 mt-2 rotate-2">it&apos;s chaos, mostly.</p>
            </div>
          </Panel>

          <Panel>
            <div className="absolute top-[20%] left-[6vw] w-[clamp(240px,23vw,320px)]">
              <div className="bg-[#F2EEF5] p-6 shadow-md border-l-4 border-[#6a5e95] -rotate-6">
                <h3 className="font-handwriting font-bold text-[28px] text-kumo-dark leading-tight mb-2">1. The Raw Material</h3>
                <p className="font-body text-[16px] text-kumo-dark/85 leading-relaxed mt-2">
                  We exclusively source premium cloud-soft chenille yarn. Standard acrylic yarn is too scratchy for our premium
                  handmade amigurumi.
                </p>
              </div>
            </div>
            <div className="absolute top-[32%] right-[7%] rotate-[8deg]">
              <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-2" />
              <div className="relative w-[clamp(230px,24vw,350px)] aspect-square bg-[#F6F4F9] border-[10px] border-white shadow-xl">
                <Image {...PHOTOS.yarn} fill className="object-cover" sizes="350px" />
              </div>
              <div className="absolute -bottom-12 right-0 text-[#6a5e95] font-handwriting text-[24px] font-bold rotate-[-15deg] whitespace-nowrap">
                ↑ MUSTARD !!
              </div>
            </div>
          </Panel>

          <Panel>
            <div className="absolute top-[13%] right-[6vw] rotate-[-4deg]">
              <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#E5E7EB] shadow-[inset_1px_1px_2px_rgba(0,0,0,0.5),0_2px_4px_rgba(0,0,0,0.3)] z-10" />
              <div className="relative w-[clamp(240px,25vw,380px)] aspect-[4/3] border-[8px] border-white shadow-xl">
                <Image {...PHOTOS.ring} fill className="object-cover" sizes="380px" />
              </div>
            </div>
            <div className="absolute top-[50%] left-[5vw] w-[clamp(250px,26vw,380px)] rotate-2 bg-[#F2EEF5] p-6 pb-7 shadow-md border-l-4 border-[#6a5e95]">
              <h3 className="font-handwriting font-bold text-[32px] xl:text-[36px] text-kumo-dark leading-tight mb-2 underline decoration-wavy decoration-[#6a5e95] underline-offset-8">
                2. Magic Ring Base
              </h3>
              <p className="font-body text-[16px] text-kumo-dark leading-relaxed font-medium mt-6">
                The amigurumi magic ring. Everything starts from this single dot. Continuous crochet spirals for a flawless,
                seamless plushie.
              </p>
            </div>
          </Panel>

          <Panel>
            <div className="absolute top-[24%] left-[5vw] w-[clamp(260px,26vw,370px)] bg-[#F2EEF5] px-6 pt-10 pb-6 shadow-md -rotate-2">
              <Tape color="lilac" className="-top-3.5 left-[38%] w-28! rotate-2" />
              <div className="text-kumo-dark font-handwriting text-[clamp(44px,4.4vw,60px)] font-extrabold leading-none -rotate-3">X-STITCH</div>
              <div className="text-[#6a5e95] font-handwriting text-[clamp(30px,2.9vw,40px)] font-extrabold leading-none -rotate-3 ml-10 line-through">V-STITCH</div>
              <p className="font-body text-[16px] text-kumo-dark mt-5 font-medium leading-relaxed">
                Yarn under, not yarn over. This strict amigurumi tension makes the fabric incredibly tight, ensuring no stuffing
                ever escapes.
              </p>
            </div>
            <div className="absolute top-[40%] right-[8vw] rotate-[-8deg]">
              <BlueprintPhoto className="w-[clamp(210px,20vw,280px)] aspect-[4/5]" sizes="280px" />
              <div className="text-[#6a5e95] font-handwriting text-[20px] font-bold mt-2 text-center rotate-[-2deg]">before final ✦</div>
            </div>
          </Panel>

          <Panel>
            <div className="absolute top-[16%] right-[6vw] rotate-[5deg]">
              <FinalPhoto className="w-[clamp(240px,25vw,380px)]" sizes="380px" />
            </div>
            <div className="absolute bottom-[16%] left-[6vw] w-[clamp(230px,24vw,350px)] rotate-[-3deg] bg-[#F2EEF5] p-6 shadow-md border-l-4 border-[#6a5e95]">
              <p className="font-body text-[16px] text-kumo-dark font-medium leading-relaxed">
                Finally, limbs are securely whip-stitched and faces are hand-embroidered, bringing each custom character&apos;s
                personality to life.
              </p>
            </div>
          </Panel>
        </motion.div>
      </div>
    </section>
  );
}

function Step({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <span className="absolute -left-[42px] top-6 w-6 h-6 rounded-full border-4 border-[#6a5e95] bg-[#EBE7F2] z-10 shadow-sm" />
      {children}
    </div>
  );
}

/** Phones: the same cow stays in view at the top and grows while the steps scroll underneath. */
function ProcessTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 60%', 'end end'] });
  const frame = useTransform(scrollYProgress, [0, 0.92], [1, 24]);
  const unwound = useTransform(scrollYProgress, [0, 1], ['inset(0 -50% 100% -50%)', 'inset(0 -50% 0% -50%)']);
  return (
    <section aria-label="How a plushie is made" className="md:hidden relative w-full pt-24 pb-24 bg-[#EBE7F2]">
      <div className="text-center mb-6 relative z-20">
        <h2 className="font-handwriting font-bold text-[64px] text-[#2A2736] leading-none tracking-tighter -rotate-2">process.</h2>
        <p className="text-[#6a5e95] font-handwriting text-[20px] mt-2 rotate-2">it&apos;s chaos, mostly.</p>
      </div>
      <div ref={ref} className="relative">
        <div className="sticky top-[60px] z-30 pointer-events-none flex justify-center pb-10 bg-[linear-gradient(to_bottom,#ebe7f2_82%,transparent)]">
          <FrameSequence src="/render/process/small-#.webp" count={25} width={560} height={498} frame={frame} className="h-[36svh] w-auto [mask-image:linear-gradient(to_bottom,#000_86%,transparent)]" />
        </div>
        <div className="relative pl-[72px] pr-6">
          <motion.svg
            aria-hidden="true"
            className="absolute top-6 left-[8px] w-[68px] h-full overflow-visible"
            preserveAspectRatio="none"
            viewBox="0 0 100 1000"
            style={{ clipPath: unwound }}
          >
            <YarnPath width={9} d="M50,0 C90,100 10,200 50,300 C90,400 10,500 50,600 C90,700 10,800 50,900 C90,960 50,980 50,1000" />
          </motion.svg>
          <div className="relative flex flex-col gap-[76px]">
            <Step>
              <div className="bg-[#F2EEF5] p-5 shadow-sm border-l-4 border-[#6a5e95] -rotate-1 mb-10">
                <h3 className="font-handwriting font-bold text-[24px] text-kumo-dark leading-tight mb-1">1. The Raw Material</h3>
                <p className="font-body text-[15px] text-kumo-dark/85 leading-relaxed mt-2">Premium cloud-soft chenille yarn only.</p>
              </div>
              <div className="relative w-full max-w-[280px] rotate-[4deg] mx-auto">
                <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-2" />
                <div className="relative aspect-square border-[8px] border-white shadow-lg">
                  <Image {...PHOTOS.yarn} fill className="object-cover" sizes="280px" />
                </div>
                <div className="absolute -bottom-10 right-0 text-[#6a5e95] font-handwriting text-[20px] font-bold rotate-[-12deg]">↑ MUSTARD !!</div>
              </div>
            </Step>
            <Step>
              <h3 className="font-handwriting font-bold text-[28px] text-kumo-dark leading-tight underline decoration-wavy decoration-[#6a5e95] underline-offset-4">
                2. Magic Ring Base
              </h3>
              <p className="font-body text-[15px] text-kumo-dark leading-relaxed font-medium mt-4 mb-6">Everything starts from this single dot.</p>
              <div className="relative w-full max-w-[300px] aspect-[4/3] rotate-[-4deg] mx-auto border-[6px] border-white shadow-xl">
                <Image {...PHOTOS.ring} fill className="object-cover" sizes="300px" />
              </div>
            </Step>
            <Step>
              <div className="mb-6 bg-[#F2EEF5] p-4 shadow-sm border border-[#DCD5E6] rotate-[-2deg]">
                <div className="text-kumo-dark font-handwriting text-[36px] font-extrabold leading-none">X-STITCH</div>
                <div className="text-[#6a5e95] font-handwriting text-[24px] font-extrabold leading-none line-through">V-STITCH</div>
                <p className="font-body text-[15px] text-kumo-dark mt-2 font-medium leading-snug">Yarn under. Strict tension. No stuffing escapes.</p>
              </div>
              <BlueprintPhoto className="w-full max-w-[240px] h-[300px] rotate-[4deg] mx-auto" sizes="240px" />
              <div className="text-[#6a5e95] font-handwriting text-[17px] font-bold mt-4 text-center rotate-[-2deg]">before final ✦</div>
            </Step>
            <Step>
              <p className="mb-8 bg-white/70 p-4 rounded-lg rotate-1 shadow-sm border border-[#DCD5E6] font-body text-[15px] text-kumo-dark font-medium leading-relaxed">
                Limbs are whip-stitched. Faces hand-embroidered. Personality unlocked.
              </p>
              <FinalPhoto className="w-full max-w-[260px] rotate-[6deg] mx-auto" sizes="260px" />
            </Step>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Process() {
  return (
    <>
      <ProcessTrack />
      <ProcessTimeline />
    </>
  );
}
