import { Covered_By_Your_Grace, Gelasio, Shantell_Sans } from 'next/font/google';

/** The studio's marker: headings, notes and labels. */
const marker = Shantell_Sans({ subsets: ['latin'], variable: '--font-marker', fallback: ['Comic Sans MS', 'cursive'] });

/** The pen used in the diary. */
const pen = Covered_By_Your_Grace({ weight: '400', subsets: ['latin'], variable: '--font-pen', preload: false });

/** Same proportions as Georgia, for phones that do not have it. Only downloaded when needed. */
const serif = Gelasio({ subsets: ['latin'], variable: '--font-serif-fallback', preload: false });

export const fontVariables = `${marker.variable} ${pen.variable} ${serif.variable}`;
