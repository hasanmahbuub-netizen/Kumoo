# Kumoo status

Last updated 23 December 2026.

## Done
- Exact rebuild of the old shop, plus a new admin at `/admin` (products, orders, promo codes).
- Art upgrade across the site: rendered hero, crochet process, realistic diary, tape, receipt and notebook pages.
- Hero redesign: KUMOO stands clear, the cow has its own swing, no paragraph, header from the second section on.
- 3D opening (once per visit) and the crocheting cursor.
- Code on GitHub, and the shop published at https://hasanmahbuub-netizen.github.io/Kumoo/ (`npm run publish:pages`).
- Last full test run on the production build: everything passed.

## Decided
- Nothing may overlap the KUMOO letters.
- The admin stays open for now; the login comes later. It is open only in development or with `ADMIN_OPEN=true`, and locked on a published site.
- Improve the design without changing its direction.

## Still open
- The Command Center is not online yet. It needs a server and a hosted database (steps are in the README). Until then,
  published orders arrive only on WhatsApp and promo codes are off.
- Turn the admin login on (it is built; see the README).
- Confirm the prices of Pikachu (3000 or 850), Giyu (2500 or 1500), Batman (3200 or 450) and Spider-Man (350 or 650). The old site showed both; the shop uses the first. Edit them in `/admin`.

## Start again
- `npm run dev`, then open http://localhost:3000. The README explains the rest.
- `.backup/exact-copy-2026-12-23.tgz` is the untouched exact copy. `.backup/checks` has the browser tests.
