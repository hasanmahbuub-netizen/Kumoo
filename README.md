# Kumoo

The KUMO storefront and its Command Center (CMS). Next.js, Tailwind and a libSQL (SQLite) database.

## Run it

```bash
npm install
npm run dev
```

On your own computer `/admin` opens without a login. A published site always asks for one: run
`npm run admin:create` to choose the email and password (run it again to reset it). To publish with the admin open
to everyone, set `ADMIN_OPEN=true`; anyone who finds the address can then see customers' orders and change prices.
The first start creates `kumoo.db` and fills it with the catalogue in `data/catalog.json`. After that, products
are managed in the CMS and the file is no longer read.

## Where things are

- `/admin` Command Center: orders, products, promotions
- `src/app` pages, `src/components` UI, `src/app/actions` everything that writes data
- `src/lib/delivery.ts` delivery fees and times
- `src/lib/categories.ts` product categories (each needs a tab in `src/components/shop/ShopClient.tsx`)
- `scripts/schema.mjs` database tables
- `src/components/home` one file per home page section; `src/components/craft` tape, yarn and the frame player
- `blender` the 3D scenes behind the hero, the opening film, the cursor, the crochet sequence and the diary; `public/render` their pictures
- `src/components/home/Opening.tsx` the opening film (once per visit; clear the tab's session storage to see it again)
- `src/components/layout/CrochetCursor.tsx` the crochet hook that replaces the mouse arrow

## Change the 3D pictures

You need Blender 5.3, ffmpeg and Google Chrome. The diary's handwriting and photos are laid out in
`blender/diary/pages.mjs`. Rendering everything takes about an hour and can be stopped and restarted:

```bash
blender/all.sh ~/kumoo-renders
python3 blender/export.py ~/kumoo-renders hero swing opening cursor process diary bits
```

If you change the words in the diary, change `src/components/home/diary-pages.ts` too: screen readers read that.

Uploaded photos are stored in the database, so a database backup includes them.

## Publish the shop on GitHub Pages

```bash
npm run publish:pages
```

This publishes https://hasanmahbuub-netizen.github.io/Kumoo/ with the products currently in `/admin` on your computer.
Run it again after changing products or code. GitHub Pages can't run a server, so that copy has no Command Center,
no saved orders and no promo codes: customers send their order on WhatsApp.

## Put it online with the Command Center

1. Create a libSQL database (for example at turso.tech) and copy its URL and token.
2. Push this folder to a Git repository and import it in Vercel.
3. In Vercel, set `DATABASE_URL`, `DATABASE_AUTH_TOKEN` and `NEXT_PUBLIC_SITE_URL`.
4. Put the same database values in `.env.local` on your computer and run `npm run admin:create` once.

## Good to know

In `globals.css`, spacing steps 8, 16, 24, 32, 40, 48, 64 and 96 are pixels: `p-8` is 8px, not 32px. The original
design depends on it.
