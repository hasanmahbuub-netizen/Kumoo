export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kumoo.shop';

/** Folder the site lives in when it is not at the root of its address, such as /Kumoo on GitHub Pages. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** The published copy without a server (see scripts/publish-pages.mjs): orders go to WhatsApp and nothing is saved. */
export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_SITE === 'true';
