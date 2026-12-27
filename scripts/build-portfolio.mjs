import { cp, mkdir, rm } from 'node:fs/promises';
const source = new URL('../apps/web/public/portfolio/', import.meta.url);
const output = new URL('../dist/portfolio/', import.meta.url);
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
console.log('Static demo ready: dist/portfolio (no environment variables or backend required).');
