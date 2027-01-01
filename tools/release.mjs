// Sau vite build: đóng dấu phiên bản cache và tạo bản một file
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const html = readFileSync('dist/index.html', 'utf8');
const sw = readFileSync('dist/sw.js', 'utf8');
const version = createHash('sha256').update(html).update(sw).digest('hex').slice(0, 10);
writeFileSync('dist/sw.js', sw.replace('__VERSION__', version));
writeFileSync('standalone.html', html.replace(' data-sw="1"', '').replace('<link rel="manifest" href="./manifest.webmanifest">', ''));
