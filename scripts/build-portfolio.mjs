import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
const source = new URL('../apps/web/public/portfolio/', import.meta.url);
const output = new URL('../dist/portfolio/', import.meta.url);
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
// The local Next.js iframe adds a workspace shortcut. Omit that bridge from Pages.
const index = new URL('./index.html', output);
const bridge = '<script src="./local-bridge.js" defer></script>';
const html = await readFile(index, 'utf8');
if (!html.includes(bridge)) throw new Error('Local bridge script marker is missing.');
await writeFile(index, html.replace(bridge, ''));
await rm(new URL('./local-bridge.js', output));
console.log('Static demo ready: dist/portfolio (no environment variables or backend required).');
