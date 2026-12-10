#!/usr/bin/env node
/**
 * Render the proposal's link-preview image and favicon.
 *
 * Usage:
 *   node render-share-image.mjs <template-folder> [--out=.]
 *
 * The template folder holds share-image.html, favicon.html, client-logo.png and
 * codech-logo.png (copy the two HTML files from assets/). Writes:
 *   <out>/og-image.jpg   1200x630 JPEG, warns if >= 300 KB (WhatsApp limit)
 *   <out>/favicon.png    512x512 PNG with transparent corners
 *
 * Prerequisites: npm install playwright && npx playwright install chromium
 * See references/share-image.md.
 */
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { stat, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const dir = args.find(a => !a.startsWith('--'));
const outArg = args.find(a => a.startsWith('--out='));
const outDir = resolve(outArg ? outArg.slice(6) : '.');
if (!dir) { console.error('usage: node render-share-image.mjs <template-folder> [--out=.]'); process.exit(1); }

const need = ['share-image.html', 'favicon.html', 'client-logo.png', 'codech-logo.png'];
const missing = need.filter(f => !existsSync(join(dir, f)));
if (missing.length) { console.error('missing in ' + dir + ': ' + missing.join(', ')); process.exit(1); }

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(resolve(dir, 'share-image.html')).href, { waitUntil: 'networkidle' });
await page.waitForTimeout(600); // web fonts
const og = join(outDir, 'og-image.jpg');
await page.screenshot({ path: og, type: 'jpeg', quality: 86 });

await page.setViewportSize({ width: 512, height: 512 });
await page.goto(pathToFileURL(resolve(dir, 'favicon.html')).href, { waitUntil: 'networkidle' });
const fav = join(outDir, 'favicon.png');
await page.screenshot({ path: fav, type: 'png', omitBackground: true });
await browser.close();

const size = (await stat(og)).size;
console.log(`og-image.jpg  ${(size / 1024).toFixed(0)} KB${size >= 300 * 1024 ? '  WARNING: over 300 KB, WhatsApp may drop it; lower quality or simplify the background' : ''}`);
console.log('favicon.png   written');
console.log('Check the <head> REQUIRED share block uses absolute https:// URLs (references/share-image.md).');
