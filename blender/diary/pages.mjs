// Writes the diary's ink, polaroids and sticky notes as textures for diary.py.
// node blender/diary/pages.mjs <output folder>   (needs playwright-core and Google Chrome)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const require = createRequire(path.join(process.env.TOOLS ?? process.cwd(), 'x.js'));
const { chromium } = require('playwright-core');
const out = process.argv[2];
mkdirSync(out, { recursive: true });

// Sizes are in page units: a page is 5 wide and 7 tall, drawn at 220px per unit.
const U = 220;
const ink = '#2b2838', teal = '#2e7080', violet = '#6a5e95', blue = '#5fa3b2';
const line = 84; // ruled line spacing in px
const text = (y, body, size = 81, extra = '') =>
  `<div style="position:absolute;left:158px;right:40px;top:${y}px;font-size:${size}px;line-height:${line}px;white-space:pre-wrap;${extra}">${body}</div>`;
const date = (d) => `<div style="position:absolute;left:158px;top:52px;font-size:50px;color:${violet};transform:rotate(-2deg)">${d}<svg width="190" height="14" style="position:absolute;left:-6px;bottom:-4px" fill="none" stroke="${blue}" stroke-width="4" stroke-linecap="round"><path d="M3 8 Q60 2 100 8 T186 6"/></svg></div>`;
const svg = (x, y, w, h, inner, color = ink, vb = `0 0 ${w} ${h}`) =>
  `<svg style="position:absolute;left:${x}px;top:${y}px" width="${w}" height="${h}" viewBox="${vb}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const cowFace = `<path d="M62 60 C60 20 190 14 196 62 C206 104 190 166 130 168 C66 168 52 108 62 60Z"/><path d="M62 62 C30 44 14 58 22 78 C30 94 52 90 60 82"/><path d="M196 62 C226 42 244 56 236 78 C228 94 208 90 200 82"/><ellipse cx="130" cy="128" rx="44" ry="28"/><circle cx="96" cy="82" r="7" fill="${ink}"/><circle cx="164" cy="82" r="7" fill="${ink}"/><path d="M114 122v8M146 122v8"/><path d="M116 142q14 10 28 0"/><path d="M70 52q22-26 46-10q-4 30-44 34Z" stroke="${violet}"/><path d="M74 60l30-16M76 68l32-18" stroke="${violet}" stroke-width="3"/>`;
const stitchChart = (() => {
  let s = '';
  for (let r = 1; r <= 4; r++) for (let i = 0; i < r * 6; i++) {
    const a = (i / (r * 6)) * Math.PI * 2 - r * 0.2, R = r * 34, x = 160 + Math.cos(a) * R, y = 160 + Math.sin(a) * R;
    s += `<path d="M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14" stroke-width="3.4"/>`;
  }
  return s + '<circle cx="160" cy="160" r="12" stroke-width="4"/><path d="M160 160 C176 150 190 172 214 166" stroke-width="3" stroke-dasharray="5 8"/>';
})();
const heart = `<path fill="${teal}" stroke="none" d="M50 85C-20 50 10 10 50 30C90 10 120 50 50 85Z"/>`;

const pages = {
  '0L': date('Dec 15') + text(150, "customer request.\n\n'can u make a cow plushie?\nreally soft. for my mom.'\n\nwow. okay.\nthis one needs to be") +
    text(150 + line * 7, 'P E R F E C T.', 140, 'line-height:168px') + svg(170, 1010, 320, 234, cowFace, ink, '0 0 260 190') +
    svg(150, 1262, 70, 80, `<path d="M60 66q-50-6-42-56M4 26L18 8l16 16"/>`, blue) + `<div style="position:absolute;left:225px;top:1290px;font-size:58px;color:${blue};transform:rotate(-5deg)">ears like this??</div>`,
  '0R': svg(170, 1000, 320, 320, stitchChart, violet) + `<div style="position:absolute;left:520px;top:1110px;font-size:52px;line-height:60px;color:${violet};transform:rotate(-4deg)">6, 12, 18, 24...<br>keep counting!!</div>`,
  '1L': date('Dec 18') + text(150, `been on ravelry for 4 hours.\n\nwatched this creator's video\n4 TIMES. her tension\nis perfect.\n\ncould i do the WHOLE cow\nin single crochet??`) +
    text(150 + line * 9, `<span style="position:relative">double crochet<svg style="position:absolute;left:-10px;top:22px" width="400" height="44" viewBox="0 0 390 44" preserveAspectRatio="none" fill="none" stroke="${blue}" stroke-width="7" stroke-linecap="round"><path d="M6 26Q100 8 200 24T384 14M20 36Q160 20 370 28"/></svg></span>\n&darr; single crochet = <span style="color:${teal}">SO SOFT</span>`) +
    svg(180, 1130, 560, 170, [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${20 + i * 74} 20 C${10 + i * 74} 80 ${40 + i * 74} 110 ${52 + i * 74} 130 C${64 + i * 74} 110 ${96 + i * 74} 80 ${84 + i * 74} 20"/>`).join(''), violet) +
    `<div style="position:absolute;left:745px;top:1190px;font-size:54px;color:${violet};transform:rotate(-3deg)">neat little v's</div>`,
  '1R': `<div style="position:absolute;left:0;right:0;text-align:center;top:120px;font-size:124px;color:${teal};transform:rotate(-3deg)">YARN ARRIVED!!</div>` +
    svg(190, 285, 720, 40, `<path d="M6 20Q100 2 190 20T370 18T550 20T710 12"/>`, teal) + svg(110, 90, 90, 90, `<path d="M45 6v24M45 60v24M6 45h24M60 45h24M18 18l14 14M58 58l14 14M72 18L58 32M32 58L18 72"/>`, blue) + svg(900, 250, 90, 90, `<path d="M45 6v24M45 60v24M6 45h24M60 45h24"/>`, blue),
  '2L': date('Dec 25 - 11:47pm') + `<div style="position:absolute;left:0;right:0;text-align:center;top:160px;font-size:250px;line-height:240px;transform:rotate(-3deg)">DONE.</div>` +
    svg(300, 390, 520, 50, `<path d="M8 22Q140 4 260 20T510 14" stroke-width="10"/><path d="M40 38Q200 24 470 34" stroke-width="7"/>`) +
    text(150 + line * 4, "when i stitched the smile\nit suddenly had PERSONALITY.\n\nthis isn't just a cow.\nit's a friend.\n\n50+ hours inside\nthis little thing.") + svg(690, 1130, 180, 180, heart, teal, '0 0 100 100'),
  '2R': svg(965, 60, 100, 100, `<path d="M55 8l12 34 36 2-28 23 10 35-30-20-30 20 10-35L7 44l36-2z"/>`, violet),
  '3L': date('Jan 02') + text(150, "trying to design the\n'bunny flop' ears.\n\nthey keep looking like\ndonkey ears. i need them\nto literally D R O O P.") +
    text(150 + line * 7, `idea: decrease rapidly\non round 12??`, 81, `color:${teal}`) +
    svg(170, 940, 360, 330, `<path d="M110 190C60 150 40 40 78 24C116 12 128 110 136 170"/><path d="M200 168C206 110 226 10 262 26C300 44 268 150 226 190"/><path d="M110 190C80 230 100 306 168 306C236 306 256 230 226 190C206 160 130 160 110 190Z"/><circle cx="142" cy="230" r="6" fill="${ink}"/><circle cx="194" cy="230" r="6" fill="${ink}"/><path d="M156 254q12 10 24 0"/>`) +
    svg(180, 970, 330, 280, `<path d="M8 8L318 270M318 8L8 270" stroke-width="7"/>`, '#c0607c') +
    svg(600, 980, 360, 300, `<path d="M126 100C70 60 18 120 24 214C28 250 62 240 72 206C80 176 92 150 108 140"/><path d="M206 98C262 60 316 120 308 214C304 250 270 240 260 206C252 176 240 150 226 140"/><path d="M108 140C84 190 100 262 166 262C232 262 250 190 226 140C206 90 130 90 108 140Z"/><circle cx="140" cy="180" r="6" fill="${ink}"/><circle cx="194" cy="180" r="6" fill="${ink}"/><path d="M155 206q12 10 24 0"/>`) +
    `<div style="position:absolute;left:660px;top:1290px;font-size:56px;color:${teal};transform:rotate(-4deg)">THE FLOP!!</div><div style="position:absolute;left:255px;top:1290px;font-size:50px;color:#c0607c">donkey.</div>`,
  '3R': svg(180, 1080, 740, 130, `<path d="M10 60Q80 10 150 60T290 60T430 60T570 60T720 60"/><path d="M700 40l24 20-28 18"/>`, blue),
  '4L': date('Feb 14') + text(150, 'packing orders until 3am.\n\nmy hand cramps from writing\nthe thank you cards but\ni refuse to print them.\n\nwax seals melting. feeling\nlike a victorian ghost.') +
    svg(200, 960, 230, 270, `<path d="M40 250C30 160 30 40 112 34C196 40 194 160 188 250l-26-24-24 24-26-24-24 24-24-24z"/><circle cx="88" cy="112" r="8" fill="${ink}"/><circle cx="138" cy="112" r="8" fill="${ink}"/><ellipse cx="113" cy="146" rx="9" ry="13"/><path d="M62 38C66 8 156 8 162 40M50 42h124" stroke="${violet}"/>`) +
    svg(520, 1000, 330, 210, `<path d="M10 20h300v170H10zM10 20l150 100L310 20"/><circle cx="160" cy="118" r="30" fill="#c0607c" stroke="#a84b66"/>`) + `<div style="position:absolute;left:570px;top:1240px;font-size:62px;color:${violet}">boo. thank you!</div>`,
  '4R': svg(700, 1090, 180, 150, heart, teal, '0 0 100 100') + `<div style="position:absolute;left:210px;top:1110px;font-size:66px;color:${ink};transform:rotate(-3deg)">12 parcels!!</div>`,
};

const img = (f) => `data:image/jpeg;base64,${readFileSync(path.join('public/products', f)).toString('base64')}`;
const polaroid = (w, h, photo, ph, caption, size, filter = '') =>
  ({ w, h, html: `<div style="position:absolute;inset:0;background:#fbfafc"></div><div style="position:absolute;left:5%;right:5%;top:${0.05 * w * U}px;height:${ph * U}px;background:url(${img(photo)}) center/cover;filter:${filter};box-shadow:inset 0 0 14px rgba(0,0,0,.35)"></div><div style="position:absolute;left:0;right:0;bottom:${caption ? 0.12 * U : 0}px;text-align:center;font-size:${size}px;line-height:1">${caption}</div>` });
const note = (w, h, color, body, size, fg = ink) => ({ w, h, html: `<div style="position:absolute;inset:0;background:${color}"></div><div style="position:absolute;inset:${0.18 * U}px ${0.12 * U}px 0 ${0.16 * U}px;font-size:${size}px;line-height:1.08;color:${fg}">${body}</div>` });
const cards = {
  '0R-photo': polaroid(3.1, 3.72, '836512a4-3cc2-44d6-a136-2ebe41efe0e0.jpg', 2.8, '47 patterns. none right.', 64, 'sepia(.25)'),
  '0L-note': note(1.75, 1.6, '#D0C8E3', 'NOT regular acrylic!!<br>baby yarn?? check suppliers', 54),
  '1R-photo': polaroid(3.2, 3.8, 'mustard-bear.jpg', 2.88, '', 60),
  '1R-note': note(1.7, 1.25, '#A9D9E0', '3 weeks wait. worth it.', 66),
  '2R-photo': polaroid(3.6, 4.75, '836512a4-3cc2-44d6-a136-2ebe41efe0e0.jpg', 3.85, "mom's gonna cry &#9825;", 84),
  '2R-note': note(1.55, 1.2, '#74B4C0', 'this is what i do.', 70, '#fff'),
  '3R-photo': polaroid(3.3, 3.2, '24730378-3746-4e7f-88e5-58a5d0d49ee4.jpg', 2.35, 'finally... the flop.', 74),
  '4R-photo': polaroid(3.3, 3.95, 'pumpkin-cat.jpg', 2.98, 'going to their forever homes', 66, 'sepia(.15)'),
};

const b = await chromium.launch({ executablePath: process.env.CHROME });
const p = await b.newPage();
const css = `<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Covered+By+Your+Grace&display=block"><style>*{box-sizing:border-box}body{margin:0;position:relative;font-family:'Covered By Your Grace';color:${ink};overflow:hidden}</style>`;
const shoot = async (name, w, h, html) => {
  await p.setViewportSize({ width: Math.round(w * U), height: Math.round(h * U) });
  await p.setContent(css + html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.load('40px "Covered By Your Grace"').then(() => document.fonts.ready));
  await p.screenshot({ path: `${out}/${name}.png`, omitBackground: true });
};
for (const [k, html] of Object.entries(pages)) await shoot(k, 5, 7, html);
for (const [k, c] of Object.entries(cards)) await shoot(k, c.w, c.h, c.html);
writeFileSync(`${out}/cards.json`, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, { w, h }]) => [k, [w, h]]))));
await b.close();
