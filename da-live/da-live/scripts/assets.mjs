import { readFileSync, writeFileSync } from 'node:fs';
const png = Buffer.from(readFileSync(new URL('./logo.b64', import.meta.url), 'utf8').trim(), 'base64');
for (const n of ['logo.png', 'icon-192.png', 'icon-512.png']) writeFileSync(new URL('../public/' + n, import.meta.url), png);
