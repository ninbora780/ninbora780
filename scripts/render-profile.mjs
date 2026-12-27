import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { renderContributions } from './render-contributions.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');
const data = JSON.parse(await readFile(path.join(root, 'data/profile.json'), 'utf8'));
await mkdir(assets, { recursive: true });

const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
const text = (x, y, value, size = 18, fill = '#e7e2ff', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(value)}</text>`;
const bg = '#0b0b18', purple = '#a78bfa', muted = '#c4b9e9';
const frame = (x, y, w, h, r = 13) => `<rect class="glow" x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="${r}" fill="#0e101f" stroke="url(#border)" stroke-width="1.5"/>`;
const line = (x1, y, x2) => `<path d="M${x1} ${y}H${x2}" stroke="url(#line)" stroke-width="2" stroke-linecap="round"/>`;
const common = `<defs>
  <linearGradient id="line" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1280" y2="0"><stop stop-color="#8b5cf6"/><stop offset="1" stop-color="#3b82f6"/></linearGradient>
  <linearGradient id="border" x2="1" y2="1"><stop stop-color="#59478e"/><stop offset="1" stop-color="#28587e"/></linearGradient>
  <linearGradient id="accent" x2="1" y2="1"><stop stop-color="#a78bfa"/><stop offset="1" stop-color="#3b82f6"/></linearGradient>
</defs>
<style>
  text { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; }
  .glow { animation: glow 4s ease-in-out infinite; }
  @keyframes glow { 0%,100% { stroke-opacity: .7; } 50% { stroke-opacity: 1; } }
  .badge { animation: fade .4s ease-out both; }
  @keyframes fade { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: translateY(0); } }
  .cell { animation: appear .3s ease-out both; }
  @keyframes appear { from { opacity: 0; } to { opacity: 1; } }
  .draw { stroke-dashoffset: 0; animation: draw 1.8s ease-out both; }
  @keyframes draw { from { stroke-dashoffset: var(--circ); } to { stroke-dashoffset: 0; } }
  @media (prefers-reduced-motion: reduce) { .glow, .badge, .cell, .draw { animation: none; } }
</style>`;
function svg(w, h, label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title>${common}<rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>\n`;
}
async function save(name, content) {
  const file = path.join(assets, name);
  try {
    const existing = await readFile(file, 'utf8');
    if (existing.replaceAll('\r\n', '\n') === content) return;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await writeFile(file, content);
}

const icons = {
  star: '<path d="m12 1.5 3.2 6.6 7.3 1.1-5.3 5.1 1.3 7.2-6.5-3.4-6.5 3.4 1.3-7.2L1.5 9.2l7.3-1.1z" fill="currentColor"/>',
  bars: '<path d="M3 21v-7h4v7zm7 0V8h4v13zm7 0V2h4v19z" fill="currentColor"/>',
  wrench: '<path d="M14 3a6 6 0 0 0-6 8L2.5 17a2.5 2.5 0 0 0 3.5 3.5l6-5.5a6 6 0 0 0 8-7l-4 4-4-4 4-4z" fill="currentColor"/>',
  code: '<path d="m8 5-6 7 6 7m8-14 6 7-6 7m-3-16-3 18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
  rocket: '<path d="M9 15C11 7 17 3 22 2c-1 7-5 13-13 16l-3-3 3-3zm-2-3-4 2 1-5 5-2m6 10-2 5 5-2 2-5M5 18l-3 4 5-2" fill="currentColor"/><circle cx="16" cy="8" r="2" fill="#0b0b18"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3" fill="currentColor"/><path d="m4 7 8 6 8-6" fill="none" stroke="#0b0b18" stroke-width="2" stroke-linecap="round"/>',
  fork: '<path d="M6 5v4c0 3 3 4 6 5m6-9v4c0 3-3 4-6 5v5" fill="none" stroke="currentColor" stroke-width="2"/><g fill="#0e101f" stroke="currentColor" stroke-width="2"><circle cx="6" cy="4" r="2.5"/><circle cx="18" cy="4" r="2.5"/><circle cx="12" cy="20" r="2.5"/></g>',
  repo: '<rect x="4" y="2" width="16" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 2v20m3-15h6m-6 4h6" stroke="currentColor" stroke-width="2"/>',
  github: '<path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.76-.24.76-.54v-2.1c-3.08.67-3.73-1.3-3.73-1.3-.5-1.28-1.23-1.62-1.23-1.62-1-.68.08-.67.08-.67 1.11.08 1.69 1.15 1.69 1.15.98 1.68 2.58 1.2 3.21.92.1-.71.39-1.2.71-1.47-2.46-.28-5.05-1.23-5.05-5.48 0-1.21.43-2.2 1.15-2.98-.12-.28-.5-1.41.11-2.94 0 0 .93-.3 3.08 1.14a10.7 10.7 0 0 1 5.6 0c2.14-1.44 3.07-1.14 3.07-1.14.61 1.53.23 2.66.11 2.94.72.78 1.15 1.77 1.15 2.98 0 4.26-2.59 5.19-5.06 5.47.4.35.75 1.02.75 2.06v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8z" fill="currentColor"/>',
};
function icon(name, x, y, size = 24, color = purple) {
  return `<g transform="translate(${x} ${y}) scale(${size / 24})" color="${color}">${icons[name] || ''}</g>`;
}
function heading(name, label, y = 25) { return `${icon(name, 12, y - 21, 23)}${text(48, y, label, 21, '#d8ceff', 'font-weight="700"')}`; }

await save('tagline.svg', svg(1280, 48, 'A passionate Full-Stack Developer',
  `${icon('star', 12, 9, 29, '#a66bff')}${text(56, 35, 'A passionate Full-Stack Developer', 29, '#ac79ff', 'font-weight="700"')}${line(550, 29, 1260)}`));

const badges = [
  ['HTML5', '#df4b10', '#fff', 143, 'html'], ['CSS3', '#087ac2', '#fff', 138, 'css'],
  ['JavaScript', '#edc200', '#191511', 160, 'js'], ['TypeScript', '#075bb6', '#fff', 160, 'ts'],
  ['React', '#36c9d5', '#08202c', 114, 'react'], ['Next.js', '#10101c', '#fff', 138, 'next'],
  ['Tailwind CSS', '#078bc9', '#fff', 174, 'tailwind'],
  ['Java', '#dc500d', '#fff', 120, 'java'], ['Spring Boot', '#509326', '#fff', 177, 'spring'],
  ['PostgreSQL', '#1b64c8', '#fff', 179, 'postgres'], ['Docker', '#087cba', '#fff', 130, 'docker'],
  ['Postman', '#e65c31', '#fff', 137, 'postman'], ['C++', '#c92538', '#fff', 108, 'cpp'],
  ['Git', '#e44d26', '#fff', 100, 'git'], ['GitHub', '#10101c', '#fff', 132, 'github'],
];
function badgeIcon(kind) {
  const shield = (color, letter) => `<path d="M2 1h24l-2.3 23L14 27 4.3 24z" fill="${color}" stroke="#fff" stroke-width="1.2"/><text x="14" y="20" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${letter}</text>`;
  const map = {
    html: shield('#e74b16', '5'), css: shield('#1476c5', '3'),
    js: '<rect x="2" y="2" width="24" height="24" rx="2" fill="#272113"/><text x="24" y="21" text-anchor="end" font-size="14" font-weight="700" fill="#f7d337">JS</text>',
    ts: '<rect x="2" y="2" width="24" height="24" rx="2" fill="#fff"/><text x="24" y="21" text-anchor="end" font-size="15" font-weight="700" fill="#1263b5">TS</text>',
    react: '<g fill="none" stroke="#0c3445" stroke-width="1.5"><ellipse cx="14" cy="14" rx="13" ry="5"/><ellipse cx="14" cy="14" rx="13" ry="5" transform="rotate(60 14 14)"/><ellipse cx="14" cy="14" rx="13" ry="5" transform="rotate(120 14 14)"/></g><circle cx="14" cy="14" r="2.4" fill="#0c3445"/>',
    next: '<text x="14" y="22" text-anchor="middle" font-size="24" font-weight="700" fill="#fff">N</text>',
    tailwind: '<path d="M1 12c3-8 8-10 14-6 3 2 5 4 8 1-3 8-8 10-14 6-3-2-5-4-8-1zm4 9c3-8 8-10 14-6 3 2 5 4 8 1-3 8-8 10-14 6-3-2-5-4-8-1z" fill="#b5f5ff"/>',
    java: '<g fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M8 17h13l-2 5H10zM5 24q9 4 19 0M14 15c-6-4 5-5 0-10m4 9c-3-4 5-6 3-10"/></g>',
    spring: '<path d="M3 19C2 7 12 3 25 2c1 13-5 23-17 22L3 27l3-7c5-5 10-9 17-14-9 4-15 8-20 13z" fill="#e6ffd6"/>',
    postgres: '<path d="M5 5c4-4 15-4 19 1 3 4 0 10-3 12l-2 8-5-1 1-6c-6 2-12-3-12-8z" fill="#8ec9ff" stroke="#fff" stroke-width="1.4"/><path d="M9 7c-2 4 0 10 5 11m4-12c-3 3-3 7-1 11" fill="none" stroke="#1763a3" stroke-width="1.5"/><circle cx="19" cy="9" r="1.3" fill="#173653"/>',
    docker: '<g fill="#d2f4ff"><path d="M2 15h22l3-3c1 5-1 7-5 8-4 7-15 7-19 1z"/><path d="M5 10h4v4H5zm5 0h4v4h-4zm5 0h4v4h-4zm-5-5h4v4h-4zm5 0h4v4h-4zm5 5h4v4h-4z"/></g>',
    postman: '<circle cx="14" cy="14" r="12" fill="#fff"/><path d="m7 20 12-13 3 3-13 12z" fill="#e65c31"/><path d="m8 18-2 5 5-2" fill="#e65c31"/>',
    cpp: '<path d="M14 1 26 7v14l-12 6L2 21V7z" fill="#fff"/><text x="14" y="19" text-anchor="middle" font-size="12" font-weight="800" fill="#c92538">C++</text>',
    git: '<path d="m14 1 13 13-13 13L1 14z" fill="#fff"/><path d="m9 8 9 9m-5-5v9" stroke="#e44d26" stroke-width="2"/><g fill="#e44d26"><circle cx="9" cy="8" r="2"/><circle cx="18" cy="17" r="2"/><circle cx="13" cy="21" r="2"/></g>',
    github: `<g transform="translate(1 1) scale(1.08)" color="#fff">${icons.github}</g>`,
  };
  return map[kind] || '';
}
let stack = heading('wrench', 'MY TECH STACK', 25);
for (let i = 0, x = 12; i < badges.length; i++) {
  if (i === 7) x = 12;
  const [name, color, foreground, width, kind] = badges[i];
  const y = i < 7 ? 36 : 86;
  stack += `<g class="badge" style="animation-delay:${(i * .08).toFixed(2)}s"><rect x="${x}" y="${y}" width="${width}" height="38" rx="10" fill="${color}" stroke="#ffffff" stroke-opacity=".13"/><g transform="translate(${x + 12} ${y + 5})">${badgeIcon(kind)}</g>${text(x + 48, y + 25, name, 16, foreground, 'font-weight="700"')}</g>`;
  x += width + 12;
}
stack += line(12, 141, 1260);
await save('tech-stack.svg', svg(1280, 151, 'My tech stack', stack));

await save('contributions.svg', renderContributions(data.calendar, data.login));

function image(file, width, alt) { return `<img src="./assets/${file}" width="${width}" alt="${esc(alt)}" />`; }
const readme = `<!-- Generated by scripts/render-profile.mjs. -->
<p align="center">
  ${image('header.svg', '100%', "Hi there! I'm Bora~. Full-stack developer from Phnom Penh, Cambodia. Second-year Software Development student at ISTAD. Building useful web applications.")}
  <br />${image('tagline.svg', '100%', 'A passionate Full-Stack Developer')}
  <br />${image('tech-stack.svg', '100%', 'My tech stack')}
  <br />${image('contributions.svg', '100%', `GitHub contribution activity for ${data.login}: ${data.calendar.total} contributions. A pixel cat chases and nibbles glowing activity squares.`)}
</p>
`;
await writeFile(path.join(root, 'README.md'), readme);
