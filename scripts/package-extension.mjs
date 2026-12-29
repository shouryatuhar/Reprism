import { spawnSync } from 'node:child_process';
import { readFile, readdir, mkdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { isIP } from 'node:net';

const root = fileURLToPath(new URL('../', import.meta.url));
const extension = path.join(root, 'apps/extension');
const output = path.join(extension, '.output/chrome-mv3-store');
const releaseDir = path.join(root, 'release');
const preview = process.argv.includes('--preview');
const version = JSON.parse(await readFile(path.join(extension, 'package.json'), 'utf8')).version;
const zipPath = path.join(releaseDir, `Reprism-${version}-store${preview ? '-preview' : ''}.zip`);
const keys = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY', 'VITE_APP_URL'];
const previewValues = {
  VITE_SUPABASE_URL: 'https://unconfigured.invalid',
  VITE_SUPABASE_ANON_KEY: 'replace-with-store-preview-key',
  VITE_APP_URL: 'https://unconfigured.invalid',
};
const values = Object.fromEntries(keys.map((key) => [
  key, preview ? previewValues[key] : (process.env[key] ?? '').trim(),
]));

function hostedUrl(value, name) {
  let url;
  try { url = new URL(value); } catch { throw new Error(`${name} must be a hosted HTTPS origin.`); }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error(`${name} must be a hosted HTTPS origin without a path or credentials.`);
  }
  const host = url.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')
    || isIP(host.replace(/^\[|\]$/g, '')) || !host.includes('.')) {
    throw new Error(`${name} must not point to a local service.`);
  }
  return url;
}

if (!preview) {
  for (const key of keys) if (!values[key]) throw new Error(`Set ${key} before building a Store release.`);
  hostedUrl(values.VITE_SUPABASE_URL, 'VITE_SUPABASE_URL');
  const app = hostedUrl(values.VITE_APP_URL, 'VITE_APP_URL');
  if (app.hostname.endsWith('.github.io')) throw new Error('VITE_APP_URL needs the hosted Next.js API, not the static playground.');
  const key = values.VITE_SUPABASE_ANON_KEY;
  if (key.startsWith('sb_secret_') || /service[_-]?role/i.test(key)) throw new Error('Use a Supabase publishable or anon key, never a service key.');
  if (!key.startsWith('sb_publishable_')) {
    let role;
    try { role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role; } catch {}
    if (role !== 'anon') throw new Error('VITE_SUPABASE_ANON_KEY must be a publishable key or a legacy anon JWT.');
  }
}
await rm(zipPath, { force: true });

// Explicit environment values override local .env files for this isolated WXT mode.
const env = { ...process.env, ...values, VITE_DEMO_TARGET_ORIGIN: '', NODE_ENV: 'production' };
const build = spawnSync('pnpm', ['exec', 'wxt', 'build', '--mode', 'store'], { cwd: extension, env, stdio: 'inherit' });
if (build.status !== 0) throw new Error('WXT Store build failed.');
if (preview) {
  // The preview is intentionally nonfunctional. Drop the SDK and real popup UI
  // so a ZIP never contains local SDK defaults or local dotenv credentials.
  await rm(path.join(output, 'chunks'), { recursive: true, force: true });
  await rm(path.join(output, 'assets'), { recursive: true, force: true });
  await writeFile(path.join(output, 'popup.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><title>Reprism preview</title><style>body{font:14px system-ui;min-width:280px;margin:20px;line-height:1.5}h1{font-size:18px}</style><h1>Reprism preview</h1><p>This package has no backend configuration. A hosted Reprism app and Supabase project are required before Chrome Web Store submission.</p></html>`);
}

async function filesIn(dir, prefix = '') {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const relative = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...await filesIn(path.join(dir, entry.name), relative));
    else if (entry.isFile()) files.push(relative);
    else throw new Error(`Unexpected extension entry: ${relative}`);
  }
  return files.sort();
}

const files = await filesIn(output);
if (!files.includes('manifest.json')) throw new Error('Store build has no root manifest.json.');
if (files.some((file) => /(^|\/)(\.env|\.DS_Store|node_modules|\.git)(\/|$)|\.map$/.test(file))) {
  throw new Error('Store build includes an unwanted file.');
}
const manifest = JSON.parse(await readFile(path.join(output, 'manifest.json'), 'utf8'));
if (manifest.manifest_version !== 3) throw new Error('Expected a Chrome MV3 manifest.');
const required = ['storage', 'scripting', 'debugger'];
if (JSON.stringify([...manifest.permissions].sort()) !== JSON.stringify(required.sort())) throw new Error('Unexpected extension permissions.');
if (JSON.stringify([...manifest.host_permissions].sort()) !== JSON.stringify(['http://*/*', 'https://*/*'].sort())) {
  throw new Error('Unexpected extension host permissions.');
}
for (const icon of Object.values(manifest.icons ?? {})) if (!files.includes(icon)) throw new Error(`Missing icon: ${icon}`);
for (const file of files.filter((name) => /\.(js|json|html|css)$/.test(name))) {
  const content = await readFile(path.join(output, file), 'utf8');
  // Supabase's SDK contains an unused localhost:9999 default. The configured
  // origins were validated above; reject all other loopback service URLs.
  const local = preview
    ? /localhost|127\.0\.0\.1|0\.0\.0\.0/i
    : /https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0):(?!9999\b)\d+/i;
  if (local.test(content) || /sb_secret_[A-Za-z0-9_-]{12,}|replace-with-anon-key/i.test(content)) {
    throw new Error(`Unsafe local or secret value in ${file}; ZIP was not created.`);
  }
}
if (!preview) {
  const bundle = (await Promise.all(files.filter((name) => name.endsWith('.js')).map((name) =>
    readFile(path.join(output, name), 'utf8')))).join('');
  for (const key of keys) if (!bundle.includes(values[key])) throw new Error(`Built bundle is missing ${key}.`);
}

await mkdir(releaseDir, { recursive: true });
if (manifest.version !== version) throw new Error('Manifest version differs from package.json.');
const zipped = spawnSync('zip', ['-X', '-q', zipPath, ...files], { cwd: output, stdio: 'inherit' });
if (zipped.status !== 0) throw new Error('Could not create Store ZIP.');
const listed = spawnSync('unzip', ['-Z', '-1', zipPath], { encoding: 'utf8' });
if (listed.status !== 0 || JSON.stringify(listed.stdout.trim().split('\n').sort()) !== JSON.stringify(files)) {
  await rm(zipPath, { force: true });
  throw new Error('ZIP contents differ from the reviewed MV3 build.');
}
console.log(`ZIP: ${zipPath}`);
console.log(preview ? 'UNCONFIGURED PREVIEW: do not upload to Chrome Web Store.' : 'Configured Store candidate: test with the hosted backend before submission.');
