/**
 * Publishes the shop to GitHub Pages: npm run publish:pages (add -- --build-only to stop before publishing).
 *
 * GitHub Pages only hosts files, so this makes a copy of the shop without the Command Center. Products come from the
 * database in use on this computer, so change them at /admin, then run this again. Orders arrive on WhatsApp.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createClient } from '@libsql/client';

const root = path.resolve(import.meta.dirname, '..');
const work = path.join(root, '.pages');
const site = path.join(work, 'out');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const remote = git(root, 'remote', 'get-url', 'origin');
const [, owner, repo] = remote.match(/github\.com[:/]([^/]+)\/(.+?)(?:\.git)?$/);
const host = `https://${owner.toLowerCase()}.github.io`;
const base = `/${repo}`;

// A copy without the pages that need a server.
rmSync(work, { recursive: true, force: true });
mkdirSync(work);
for (const name of ['src', 'public', 'scripts', 'data', 'next.config.ts', 'postcss.config.mjs', 'tsconfig.json', 'package.json'])
  cpSync(path.join(root, name), path.join(work, name), { recursive: true });
for (const name of ['app/admin', 'app/login', 'app/api', 'app/media', 'app/actions', 'components/admin', 'components/auth', 'proxy.ts', 'lib/auth.ts', 'lib/orders.ts'])
  rmSync(path.join(work, 'src', name), { recursive: true });
cpSync(path.join(root, 'scripts/static-site/src'), path.join(work, 'src'), { recursive: true });
rmSync(path.join(work, 'scripts/static-site'), { recursive: true });
const change = (file, edit) => {
  const full = path.join(work, 'src/app', file);
  const before = readFileSync(full, 'utf8');
  const after = edit(before);
  if (after === before) throw new Error(`Nothing to change in ${file}: update scripts/publish-pages.mjs`);
  writeFileSync(full, after);
};
for (const file of ['page.tsx', 'shop/page.tsx', 'shop/[slug]/page.tsx', 'sitemap.ts'])
  change(file, (text) => text.replace("'force-dynamic'", "'force-static'"));
change('sitemap.ts', (text) => text.replaceAll('getAllProducts', 'getListedProducts'));
change('robots.ts', (text) => `${text}\nexport const dynamic = 'force-static';\n`);

// Only the products travel to the copy; customers and orders stay in the real database.
const source = createClient({
  url: process.env.DATABASE_URL || `file:${path.join(root, 'kumoo.db')}`,
  authToken: process.env.DATABASE_AUTH_TOKEN,
});
const { rows } = await source.execute('SELECT * FROM products WHERE listed = 1 ORDER BY sort_order, created_at');
if (!rows.length) throw new Error('No listed products found.');
const products = rows.map((row) => ({ ...row, images: JSON.parse(row.images) }));
writeFileSync(path.join(work, 'data/catalog.json'), JSON.stringify(products));
for (const id of new Set(products.flatMap((p) => p.images).filter((src) => src.startsWith('/media/')).map((src) => src.slice(7)))) {
  const [file] = (await source.execute({ sql: 'SELECT data FROM media WHERE id = ?', args: [id] })).rows;
  if (!file) continue;
  mkdirSync(path.join(work, 'public/media'), { recursive: true });
  writeFileSync(path.join(work, 'public/media', id), Buffer.from(file.data));
}

execFileSync(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'build'], {
  cwd: work,
  stdio: 'inherit',
  env: {
    ...process.env,
    DATABASE_URL: `file:${path.join(work, 'products.db')}`,
    NEXT_PUBLIC_STATIC_SITE: 'true',
    NEXT_PUBLIC_BASE_PATH: base,
    NEXT_PUBLIC_SITE_URL: host + base,
  },
});

// Next.js puts the folder in front of links and scripts, but not in front of pictures and films.
const names = readdirSync(path.join(work, 'public')).filter((name) => !name.startsWith('.'));
const asset = new RegExp(`(["'\`(\\s,]|&quot;|&#x27;)/(${names.map((n) => n.replaceAll('.', '\\.')).join('|')})(?=[/"'\`)\\\\\\s?]|&quot;)`, 'g');
const absolute = new RegExp(`${host.replaceAll('.', '\\.')}/(${names.map((n) => n.replaceAll('.', '\\.')).join('|')})(?=[/"'\\\\<?])`, 'g');
for (const entry of readdirSync(site, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(html|js|css|txt|xml|json)$/.test(entry.name)) continue;
  const file = path.join(entry.parentPath, entry.name);
  const text = readFileSync(file, 'utf8');
  const fixed = text.replace(asset, `$1${base}/$2`).replace(absolute, `${host}${base}/$1`);
  if (fixed !== text) writeFileSync(file, fixed);
}
writeFileSync(path.join(site, '.nojekyll'), '');
console.log(`\nBuilt ${products.length} products into ${path.relative(root, site)}`);
if (process.argv.includes('--build-only')) process.exit();

// The branch holds only the finished site and is replaced each time.
if (existsSync(path.join(site, '.git'))) rmSync(path.join(site, '.git'), { recursive: true });
git(site, 'init', '-q', '-b', 'gh-pages');
for (const key of ['user.name', 'user.email', 'credential.https://github.com.helper']) {
  try {
    git(site, 'config', key, git(root, 'config', key));
  } catch {} // Not set: Git's own defaults apply.
}
git(site, 'add', '-A');
git(site, 'commit', '-q', '-m', `Publish the shop (${git(root, 'rev-parse', '--short', 'HEAD')})`);
git(site, 'push', '-q', '--force', remote, 'gh-pages');
rmSync(work, { recursive: true });
console.log(`Published to ${host}${base}/ (it can take a minute to appear)`);
