import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');
const data = JSON.parse(await readFile(path.join(root, 'data/profile.json'), 'utf8'));
const config = JSON.parse(await readFile(path.join(root, 'profile.config.json'), 'utf8'));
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
async function save(name, content) { await writeFile(path.join(assets, name), content); }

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

const days = [...data.calendar.days].sort((a, b) => a.date.localeCompare(b.date));
const dayMS = 86400000;
const dateOf = value => new Date(`${value}T00:00:00Z`);
const start = dateOf(days[0].date);
start.setUTCDate(start.getUTCDate() - start.getUTCDay());
const columns = Math.floor((dateOf(days.at(-1).date) - start) / dayMS / 7) + 1;
const cellStep = 1152 / columns, size = Math.min(13, cellStep - 4);
const levelColor = ['#182431', '#124331', '#19734a', '#21a65a', '#35e878'];
let graph = `${heading('bars', 'GitHub Contribution Activity', 26)}${frame(12, 36, 1248, 145)}`;
const months = new Set();
const monthLabels = [];
for (const day of days) {
  const date = dateOf(day.date), offset = Math.round((date - start) / dayMS);
  const col = Math.floor(offset / 7), row = offset % 7;
  const month = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
  if (!months.has(month)) {
    months.add(month);
    const label = { x: 98 + col * cellStep, name: date.toLocaleString('en', { month: 'short', timeZone: 'UTC' }) };
    // A partial first week can contain two months. Keep the later label when they overlap.
    if (monthLabels.length && label.x - monthLabels.at(-1).x < 42) monthLabels.pop();
    monthLabels.push(label);
  }
  const level = day.count === 0 ? 0 : day.count === 1 ? 1 : day.count < 4 ? 2 : day.count < 8 ? 3 : 4;
  graph += `<rect class="cell" style="animation-delay:${(col * .018).toFixed(3)}s" x="${(98 + col * cellStep).toFixed(2)}" y="${(68 + row * 15).toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="2" fill="${levelColor[level]}"><title>${esc(day.date)} · ${day.count} contributions</title></rect>`;
}
for (const label of monthLabels) graph += text(label.x, 59, label.name, 13, '#ded8f9');
for (const [row, label] of [[1, 'Mon'], [3, 'Wed'], [5, 'Fri']]) graph += text(25, 80 + row * 15, label, 13, muted);
await save('contributions.svg', svg(1280, 192, `GitHub contribution activity, ${data.calendar.total} contributions`, graph));

const statIcon = (name, x, y, color) => icon(name, x, y, 26, color);
let stats = `${frame(0, 0, 745, 190)}${frame(760, 0, 520, 190)}${heading('bars', 'GitHub Stats', 27)}${icon('code', 779, 7, 25)}${text(820, 29, 'Most Used Languages', 20, '#d8ceff', 'font-weight="700"')}`;
stats += `<circle cx="105" cy="74" r="26" fill="url(#accent)"/>${icon('github', 83, 52, 44, '#0b1322')}`;
stats += text(105, 119, data.login, 18, '#e7e2ff', 'text-anchor="middle" font-weight="700"');
stats += text(105, 140, data.calendar.total.toLocaleString('en-US'), 18, purple, 'text-anchor="middle" font-weight="700"');
stats += text(105, 157, 'Contributions', 13, muted, 'text-anchor="middle"');
for (const x of [207, 386, 565]) stats += `<path d="M${x} 48v106" stroke="#63528b" stroke-width="1.4"/>`;
for (const [i, [kind, label, value, color]] of [
  ['star', 'Total Stars', data.stars, '#f8c66d'], ['fork', 'Total Forks', data.forks, '#83bce0'], ['repo', 'Total Repos', data.publicRepos, '#83bce0'],
].entries()) {
  const center = 296 + i * 179;
  stats += statIcon(kind, center - 13, 54, color) + text(center, 111, value.toLocaleString('en-US'), 23, '#ede9ff', 'text-anchor="middle" font-weight="700"') + text(center, 133, label, 15, muted, 'text-anchor="middle"');
}
const palette = ['#ed7628', '#2782f5', '#f3cf54', '#8b5cf6', '#26c6a5', '#e35b9d'];
const totalBytes = data.languages.reduce((sum, item) => sum + item.bytes, 0);
const langs = data.languages.slice(0, 3).map(item => ({ ...item }));
const other = data.languages.slice(3).reduce((sum, item) => sum + item.bytes, 0);
if (other) langs.push({ name: 'Other', bytes: other });
if (totalBytes) {
  const radius = 42, circ = 2 * Math.PI * radius;
  stats += `<defs><mask id="reveal" maskUnits="userSpaceOnUse" x="808" y="56" width="110" height="110"><circle class="draw" cx="863" cy="111" r="${radius}" fill="none" stroke="white" stroke-width="24" stroke-dasharray="${circ}" style="--circ:${circ}" transform="rotate(-90 863 111)"/></mask></defs><g mask="url(#reveal)">`;
  let offset = 0;
  langs.forEach((item, i) => {
    const length = item.bytes / totalBytes * circ;
    stats += `<circle cx="863" cy="111" r="${radius}" fill="none" stroke="${palette[i]}" stroke-width="23" stroke-dasharray="${length} ${circ - length}" stroke-dashoffset="${-offset}" transform="rotate(-90 863 111)"/>`;
    offset += length;
  });
  stats += '</g>';
  langs.forEach((item, i) => {
    const y = 77 + i * 25;
    stats += `<rect x="948" y="${y - 11}" width="12" height="12" rx="3" fill="${palette[i]}"/>${text(970, y, item.name, 16)}${text(1244, y, `${(item.bytes / totalBytes * 100).toFixed(1)}%`, 16, muted, 'text-anchor="end"')}`;
  });
} else stats += text(790, 105, 'No public language data yet.', 17, muted);
await save('stats.svg', svg(1280, 192, 'GitHub Stats and Most Used Languages', stats));
await save('projects-heading.svg', svg(1280, 37, 'Featured Projects', heading('rocket', 'Featured Projects', 27)));

function illustration(kind) {
  const frame = '<rect x="0" y="0" width="128" height="82" rx="7" fill="#0a0b17" stroke="#373052"/>';
  if (kind === 'market') return frame + '<rect x="4" y="5" width="120" height="72" rx="4" fill="#dcecff"/><path d="M4 9q0-4 5-4h110q5 0 5 4v9H4z" fill="#1675d1"/><path d="M10 12h30m37 0h37" stroke="#fff" stroke-width="2"/><rect x="10" y="23" width="108" height="15" rx="2" fill="#59a6eb"/><g fill="#9bc7ef"><rect x="10" y="44" width="32" height="20" rx="2"/><rect x="48" y="44" width="32" height="20" rx="2"/><rect x="86" y="44" width="32" height="20" rx="2"/></g><path d="M10 69h28m10 0h28m10 0h28" stroke="#6391be" stroke-width="2"/>';
  if (kind === 'api') return frame + '<g font-family="monospace" font-size="5"><text x="8" y="15" fill="#e27aff">@RestController</text><text x="8" y="23" fill="#ad80ff">public class Api {</text><text x="15" y="32" fill="#7ed7f5">@GetMapping</text><text x="15" y="40" fill="#a7a1db">public Response get() {</text><text x="22" y="48" fill="#5bc4e6">return service.list();</text><text x="15" y="56" fill="#a7a1db">}</text><text x="8" y="64" fill="#ad80ff">}</text></g>';
  return frame + '<defs><linearGradient id="red"><stop stop-color="#7f1230"/><stop offset="1" stop-color="#1b1021"/></linearGradient></defs><rect x="5" y="5" width="118" height="72" rx="4" fill="#160d19"/><path d="M5 13h118" stroke="#503044"/><circle cx="11" cy="9" r="1.5" fill="#e25270"/><path d="m25 23 16 3 11 14-7 21-16 7-12-18z" fill="url(#red)" stroke="#a52d4c"/><path d="m26 30 14 9-11 13 9 10m-20-16 22-7" fill="none" stroke="#f25576" stroke-width="1.5"/><path d="M59 29h49m-49 8h39m-39 9h49m-49 8h31" stroke="#704257" stroke-width="2"/><rect x="59" y="60" width="30" height="6" rx="3" fill="#8c2947"/>';
}
async function screenshotArt(project) {
  if (!project.screenshot) return `<g transform="translate(12 15)">${illustration(project.art)}</g>`;
  const full = path.resolve(root, project.screenshot);
  const relative = path.relative(root, full);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Screenshot must be inside the repository');
  const ext = path.extname(full).toLowerCase();
  const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }[ext];
  if (!mime) throw new Error('Use a PNG, JPEG or WebP screenshot');
  const encoded = (await readFile(full)).toString('base64');
  return `<defs><clipPath id="shot"><rect x="12" y="15" width="128" height="82" rx="7"/></clipPath></defs><image x="12" y="15" width="128" height="82" preserveAspectRatio="xMidYMid slice" clip-path="url(#shot)" xlink:href="data:${mime};base64,${encoded}"/>`;
}
for (const [i, project] of config.projects.entries()) {
  let body = frame(0, 0, 414, 112) + await screenshotArt(project);
  body += text(151, 32, project.name + (project.url ? ' ↗' : ''), 17, '#e7e2ff', 'font-weight="700"');
  body += text(151, 54, project.description, 13, muted);
  let x = 151;
  for (const tech of project.technologies) {
    const w = Math.ceil(tech.length * 7.1 + 19);
    body += `<rect x="${x}" y="70" width="${w}" height="23" rx="11" fill="#111829" stroke="#405778"/>${text(x + w / 2, 86, tech, 12, '#b8d6ff', 'text-anchor="middle" font-weight="600"')}`;
    x += w + 7;
  }
  await save(`project-${i + 1}.svg`, svg(414, 112, `${project.name}${project.url ? '' : ' (link pending)'}`, body));
}

await save('connect-heading.svg', svg(1280, 37, 'Connect with me', heading('mail', 'Connect with me', 27)));
function button(label, kind, width, enabled) {
  const color = enabled ? '#dcd4ff' : '#aaa1c8';
  return svg(width, 48, label, `${frame(0, 0, width, 48, 11)}${icon(kind, 19, 12, 24, color)}${text(53, 30, label, 16, color, 'font-weight="700"')}`);
}
await save('email-button.svg', button('Email me', 'mail', 185, Boolean(config.email)));
await save('github-button.svg', button('GitHub', 'github', 155, true));
await save('quote.svg', svg(885, 48, 'Keep learning, keep building.', `${line(10, 25, 235)}${text(442, 31, '“ Keep learning, keep building. ”', 22, '#ded5ff', 'text-anchor="middle" font-style="italic"')}${line(649, 25, 875)}`));

function image(file, width, alt) { return `<img src="./assets/${file}" width="${width}" alt="${esc(alt)}" />`; }
function link(url, img) { return url ? `<a href="${esc(url)}">${img}</a>` : img; }
const projects = config.projects.map((p, i) => link(p.url, image(`project-${i + 1}.svg`, '32.6%', p.name))).join('\n  ');
const email = link(config.email ? `mailto:${config.email}` : null, image('email-button.svg', '14.4%', config.email ? 'Email me' : 'Email me (address pending)'));
const github = link(`https://github.com/${data.login}`, image('github-button.svg', '12.1%', 'GitHub profile'));
const readme = `<!-- Generated by scripts/render-profile.mjs. Edit profile.config.json for links and screenshots. -->
<p align="center">
  ${image('header.svg', '100%', "Hi there! I'm Bora~. Full-stack developer from Phnom Penh, Cambodia. Second-year Software Development student at ISTAD. Building useful web applications.")}
  <br />${image('tagline.svg', '100%', 'A passionate Full-Stack Developer')}
  <br />${image('tech-stack.svg', '100%', 'My tech stack')}
  <br />${image('contributions.svg', '100%', 'GitHub Contribution Activity')}
  <br />${image('stats.svg', '100%', 'GitHub Stats and Most Used Languages')}
  <br />${image('projects-heading.svg', '100%', 'Featured Projects')}
  <br />${projects}
  <br />${image('connect-heading.svg', '100%', 'Connect with me')}
  <br />${email}
  ${github}
  ${image('quote.svg', '69.1%', 'Keep learning, keep building.')}
</p>
`;
await writeFile(path.join(root, 'README.md'), readme);
