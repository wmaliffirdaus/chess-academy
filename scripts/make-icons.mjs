// Generates the PWA icons and favicon from the knight piece used by the in-app logo.
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { defaultPieces } from 'react-chessboard';
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';

const knight = renderToStaticMarkup(defaultPieces.wN({ svgStyle: { width: '100%', height: '100%' } }));
void createElement;
mkdirSync('public/icons', { recursive: true });

const page = (size, pad, radius) => `<!doctype html><html><body style="margin:0;background:transparent">
<div style="width:${size}px;height:${size}px;background:#303B43;border-radius:${radius}px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">
  <div style="position:absolute;left:0;right:0;bottom:${size * 0.12}px;height:${Math.max(3, size * 0.012)}px;margin:0 ${size * 0.2}px;background:#B99A62;opacity:.9"></div>
  <div style="width:${size - pad * 2}px;height:${size - pad * 2}px;margin-top:-${size * 0.03}px">${knight}</div>
</div></body></html>`;

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } : {});
const jobs = [
  ['icon-192.png', 192, 192 * 0.14, 192 * 0.2],
  ['icon-512.png', 512, 512 * 0.14, 512 * 0.2],
  ['icon-maskable-512.png', 512, 512 * 0.24, 0], // extra safe-zone padding, full-bleed
  ['apple-touch-icon.png', 180, 180 * 0.14, 0],
];
for (const [name, size, pad, radius] of jobs) {
  const ctx = await browser.newContext({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.setContent(page(size, pad, radius));
  await p.screenshot({ path: `public/icons/${name}`, omitBackground: true });
  await ctx.close();
}
await browser.close();

writeFileSync('public/icons/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><rect width="45" height="45" rx="9" fill="#303B43"/><g transform="translate(5 4) scale(.89)">${knight.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></svg>`);
console.log('icons written');
