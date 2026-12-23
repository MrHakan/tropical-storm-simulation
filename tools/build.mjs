/* Collects the published site in dist/: the page as it is, and the same thing as one file. */

import { cp, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { bundle } from './bundle.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), out = root + 'dist/';
/* files are written over, never cleared: a renamed file leaves its old copy in a dist/ that already exists */
await mkdir(out, { recursive: true });
for (const item of ['index.html', 'manifest.webmanifest', 'sw.js', '.nojekyll', 'LICENSE', 'src', 'styles', 'fonts', 'icons']) await cp(root + item, out + item, { recursive: true });
const page = await bundle();
await writeFile(out + 'storm-card.html', page);
console.log(`dist/ is ready. storm-card.html is ${Math.round(page.length / 1024)} KB.`);
