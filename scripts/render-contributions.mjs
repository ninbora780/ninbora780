const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
const dayMS = 86400000;
const dateOf = date => new Date(`${date}T00:00:00Z`);
const colors = ['#19223a', '#3b6bdf', '#438cf7', '#8064f3', '#c27aff'];
const levels = ['0', '1', '2–3', '4–7', '8+'];

function levelFor(count) {
  return count === 0 ? 0 : count === 1 ? 1 : count < 4 ? 2 : count < 8 ? 3 : 4;
}

// The sprite is drawn on a small pixel grid and scaled without smoothing.
function catSprite() {
  return `<g class="sprite"><g transform="scale(1.45)" shape-rendering="crispEdges">
    <g class="tail" transform="translate(0 0)">
      <path d="M8 14H4v-1H2v-2H1V7h2v3h1v2h4z" fill="#a785f4" stroke="#50358d" stroke-width="1"/>
      <path d="M1 7h2v2H1zM3 11h2v2H3z" fill="#dfcaff"/>
    </g>
    <path d="M8 10h10v1h3v3h2v4h-3v2H6v-2H5v-3h1v-3h2z" fill="#684bc0" stroke="#b89cff" stroke-width="1"/>
    <path d="M8 12h8v1h3v4H8z" fill="#aa8af4"/><path d="M9 13h3v2H8v-1h1z" fill="#d7c0ff"/>
    <path d="M14 15h6v3h-7z" fill="#d7c0ff"/>
    <g class="paw-a" fill="#cbb1ff" stroke="#50358d" stroke-width=".7">
      <path d="M7 17h4v3H6v-2h1zM17 17h3v3h3v1h-7v-2h1z"/>
    </g>
    <g class="paw-b" fill="#cbb1ff" stroke="#50358d" stroke-width=".7">
      <path d="M7 17h4v2H9v2H5v-2h2zM17 17h3v2h3v1h-6z"/>
    </g>
    <path d="M15 2h3v2h3V3h3V1h3v6h1v2h1v5h-2v2H16v-1h-2v-3h-1V8h1V5h1z" fill="#7355cb" stroke="#c2a5ff" stroke-width="1"/>
    <path d="M15 3h2v3h-2zM25 3h2v4h-3V6h1z" fill="#f0a6db"/>
    <path d="M15 8h2V6h4v1h4v1h2v2h1v3h-2v2H16v-1h-2v-4h1z" fill="#ae91f4"/>
    <path d="M18 5h2v2h-2zm3 1h2v2h-2zm-6 5h2v2h-2z" fill="#7958ce"/>
    <g class="eyes-open" fill="#241743">
      <path d="M18 9h2v3h-2zM24 9h2v3h-2z"/><path d="M18 9h1v1h-1zM24 9h1v1h-1z" fill="#a5f3ff"/>
    </g>
    <g class="eyes-closed" fill="#392251"><path d="M18 11h2v1h-2zM24 11h2v1h-2z"/></g>
    <path d="M21 12h2v1h-2z" fill="#f4a5d4"/>
    <g class="mouth-closed"><path d="M27 13h3v1h-3z" fill="#604092"/></g>
    <g class="mouth-open"><path d="M27 13h4v3h-3v-1h-1z" fill="#392251"/><path d="M29 15h2v1h-2z" fill="#f4a5d4"/></g>
    <path d="M14 13h3v1h-3zM26 13h3v1h-3z" fill="#e3ccff"/>
  </g></g>`;
}

// Time the route from actual nonzero days, placing the cat's mouth on each square.
function planChase(targets) {
  if (!targets.length) return { start: { x: 1160, y: 104 }, css: '', animated: false };
  const start = { x: Math.max(45, targets[0].x - 105), y: targets[0].y };
  const positions = [{ t: 0, ...start, opacity: 0 }, { t: .18, ...start, opacity: 1 }];
  const facing = [{ t: 0, value: 1 }], jaw = [{ t: 0, value: 0 }], meals = [];
  const hold = Math.max(.14, Math.min(.48, 8 / targets.length));
  let current = start, t = .18, direction = 1;
  for (const target of targets) {
    direction = target.x >= current.x ? 1 : -1;
    facing.push({ t, value: direction });
    const stop = { x: target.x - direction * 22, y: target.y };
    t += Math.max(.12, Math.hypot(stop.x - current.x, stop.y - current.y) / 150);
    positions.push({ t, ...stop, opacity: 1 });
    jaw.push({ t: Math.max(0, t - .15), value: 0 }, { t: Math.max(0, t - .06), value: 1 }, { t: t + .06, value: 0 });
    meals.push(t);
    t += hold;
    positions.push({ t, ...stop, opacity: 1 });
    current = stop;
  }
  positions.push({ t: t + .2, ...current, opacity: 1 }, { t: t + .7, ...current, opacity: 0 });
  const duration = t + 1.4;
  positions.push({ t: duration, ...current, opacity: 0 });
  facing.push({ t: duration, value: direction });
  jaw.push({ t: duration, value: 0 });
  const frames = (name, entries, rule) => `@keyframes ${name} {${entries.map(e => `${(100 * e.t / duration).toFixed(4)}% {${rule(e)}}`).join('')}}`;
  const seconds = duration.toFixed(3);
  let css = `.runner { animation: chase ${seconds}s linear infinite; }
    .facing { animation: faceDir ${seconds}s steps(1, end) infinite; }
    .mouth-open { animation: jawOpen ${seconds}s linear infinite; }
    .mouth-closed { animation: jawClosed ${seconds}s linear infinite; }
    ${frames('chase', positions, p => `transform:translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px);opacity:${p.opacity};`)}
    ${frames('faceDir', facing, p => `transform:scaleX(${p.value});`)}
    ${frames('jawOpen', jaw, p => `opacity:${p.value};`)}
    ${frames('jawClosed', jaw, p => `opacity:${1 - p.value};`)} `;
  meals.forEach((arrival, i) => {
    css += `.meal-${i} { transform-box:fill-box; transform-origin:center; animation: eat${i} ${seconds}s linear infinite; }
      ${frames(`eat${i}`, [{ t: 0, s: 1, o: 1 }, { t: arrival, s: 1, o: 1 }, { t: arrival + .13, s: .05, o: 0 },
        { t: duration - .65, s: .05, o: 0 }, { t: duration - .08, s: 1, o: 1 }, { t: duration, s: 1, o: 1 }],
      p => `transform:scale(${p.s});opacity:${p.o};`)}
      .bite-${i} { animation: burst${i} ${seconds}s linear infinite; }
      ${frames(`burst${i}`, [{ t: 0, s: .4, o: 0 }, { t: arrival, s: .4, o: 0 }, { t: arrival + .1, s: 1, o: 1 },
        { t: arrival + .5, s: 1.8, o: 0 }, { t: duration, s: 1.8, o: 0 }], p => `transform:scale(${p.s});opacity:${p.o};`)}`;
  });
  return { start, css, animated: true };
}

export function renderContributions(calendar, login) {
  if (!calendar?.days?.length) throw new Error('A contribution calendar is required');
  const days = [...calendar.days].sort((a, b) => a.date.localeCompare(b.date));
  const seen = new Set();
  for (const day of days) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day.date) || !Number.isFinite(dateOf(day.date).getTime()) ||
        dateOf(day.date).toISOString().slice(0, 10) !== day.date ||
        !Number.isInteger(day.count) || day.count < 0 || seen.has(day.date)) throw new Error('Invalid contribution day');
    seen.add(day.date);
  }
  if (days.reduce((sum, day) => sum + day.count, 0) !== calendar.total) throw new Error('Calendar total does not match its days');
  const start = dateOf(days[0].date);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const columns = Math.floor((dateOf(days.at(-1).date) - start) / dayMS / 7) + 1;
  const pitch = 1152 / columns, size = Math.min(15, pitch - 4);
  if (size < 4) throw new Error('Calendar spans too many weeks');
  const cells = [], halos = [], targets = [], monthLabels = [];
  let previousMonth = '';
  for (const day of days) {
    const date = dateOf(day.date), offset = Math.round((date - start) / dayMS);
    const col = Math.floor(offset / 7), row = offset % 7, level = levelFor(day.count);
    const x = +(98 + col * pitch).toFixed(2), y = 91 + row * 17;
    const month = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
    if (month !== previousMonth) {
      const label = { x, name: date.toLocaleString('en', { month: 'short', timeZone: 'UTC' }) };
      if (monthLabels.length && x - monthLabels.at(-1).x < 42) monthLabels.pop();
      monthLabels.push(label);
      previousMonth = month;
    }
    const geometry = `x="${x}" y="${y}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="3"`;
    const delay = -((col * .13 + row * .19) % 3.8).toFixed(2);
    const title = `<title>${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}</title>`;
    if (level) {
      const index = targets.length;
      targets.push({ x: x + size / 2, y: y + size / 2 });
      halos.push(`<rect class="meal-${index}" ${geometry} fill="${colors[level]}"/>`);
      cells.push(`<rect ${geometry} fill="${colors[level]}" fill-opacity=".24" stroke="${colors[level]}" stroke-opacity=".5"/>`);
      cells.push(`<g class="meal-${index}"><rect ${geometry} class="active" style="animation-delay:${delay}s" fill="${colors[level]}" stroke="${colors[level]}" stroke-width=".8">${title}</rect></g>`);
    } else {
      cells.push(`<rect ${geometry} class="quiet" fill="${colors[level]}" stroke="#293354" stroke-width=".8">${title}</rect>`);
    }
  }
  const chase = planChase(targets);
  const labels = monthLabels.map(label => `<text x="${label.x}" y="69" class="month">${label.name}</text>`).join('');
  const weekdays = [[1, 'Mon'], [3, 'Wed'], [5, 'Fri']].map(([row, label]) => `<text x="25" y="${103 + row * 17}" class="day">${label}</text>`).join('');
  const legend = levels.map((label, i) => `<rect x="${990 + i * 51}" y="225" width="12" height="12" rx="2.5" fill="${colors[i]}" stroke="#465078"/><text x="${1007 + i * 51}" y="235" class="legend">${label}</text>`).join('');
  const sparks = [[-76, 22], [-63, 15], [-51, 27], [-39, 17], [-26, 24], [-14, 14]].map(([x, y], i) =>
    `<rect class="spark" style="animation-delay:-${(i * .27).toFixed(2)}s" x="${x}" y="${y}" width="${i % 2 ? 3 : 2}" height="${i % 2 ? 3 : 2}" fill="${i % 2 ? '#bd9aff' : '#70c7ff'}"/>`).join('');
  const bursts = targets.map((target, i) => `<g transform="translate(${target.x.toFixed(2)} ${target.y.toFixed(2)})"><g class="bite-${i} burst-shape"><path d="M-12-3h4v4h-4zM8-9h3v3H8zM5 8h3v3H5zM-4-12h3v3h-3z" fill="#a8d7ff"/><path d="M-9 7h3v3h-3zM11 2h3v3h-3z" fill="#d6a2ff"/></g></g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="258" viewBox="0 0 1280 258" role="img" aria-labelledby="title desc">
  <title id="title">GitHub Contribution Activity</title>
  <desc id="desc">${esc(login)}: ${calendar.total} contributions from ${days[0].date} to ${days.at(-1).date}. Each square is one day. A pixel cat chases and nibbles glowing activity squares.</desc>
  <defs>
    <linearGradient id="border" x2="1" y2="1"><stop stop-color="#7653bf"/><stop offset="1" stop-color="#3069a8"/></linearGradient>
    <linearGradient id="accent"><stop stop-color="#638cff"/><stop offset="1" stop-color="#bb82ff"/></linearGradient>
    <radialGradient id="panel" cx=".72" cy=".15" r=".9"><stop stop-color="#211b43"/><stop offset="1" stop-color="#101326"/></radialGradient>
    <linearGradient id="trail" gradientUnits="userSpaceOnUse" x1="-90" y1="0" x2="5" y2="0"><stop stop-color="#387cff" stop-opacity="0"/><stop offset=".38" stop-color="#498cff" stop-opacity=".45"/><stop offset=".75" stop-color="#9c68ff" stop-opacity=".85"/><stop offset="1" stop-color="#ddafff"/></linearGradient>
    <filter id="trail-glow" filterUnits="userSpaceOnUse" x="-100" y="-2" width="120" height="45"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="cell-glow" filterUnits="userSpaceOnUse" x="80" y="78" width="1170" height="145"><feGaussianBlur stdDeviation="3"/></filter>
    <clipPath id="playfield"><rect x="18" y="76" width="1230" height="143" rx="9"/></clipPath>
  </defs>
  <style>
    text { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; }
    .month, .day, .legend { fill: #c9c5ed; font-size: 13px; }
    .legend { font-size: 11px; }
    .runner, .facing { transform-origin: 0 0; }
    .mouth-open, [class^="bite-"] { opacity: 0; }
    .burst-shape { transform-box: fill-box; transform-origin: center; }
    ${chase.css}
    .sprite { animation: bob .42s steps(2, end) infinite; }
    @keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.5px); } }
    .tail { transform-origin: 8px 14px; animation: wag .8s ease-in-out infinite; }
    @keyframes wag { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(6deg); } }
    .paw-a { animation: pawA .42s steps(1, end) infinite; }
    .paw-b { animation: pawB .42s steps(1, end) infinite; }
    @keyframes pawA { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
    @keyframes pawB { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
    .eyes-open { animation: eyesOpen 4.8s steps(1, end) infinite; }
    .eyes-closed { animation: eyesClosed 4.8s steps(1, end) infinite; opacity: 0; }
    @keyframes eyesOpen { 0%, 94%, 100% { opacity: 1; } 96%, 98% { opacity: 0; } }
    @keyframes eyesClosed { 0%, 94%, 100% { opacity: 0; } 96%, 98% { opacity: 1; } }
    .spark { animation: twinkle 1.4s ease-in-out infinite; }
    @keyframes twinkle { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }
    .stream { stroke-dasharray: 7 6; animation: flow .8s linear infinite; }
    @keyframes flow { to { stroke-dashoffset: -26; } }
    .active { animation: pulse 3.8s ease-in-out infinite; }
    @keyframes pulse { 0%, 100% { opacity: .82; } 50% { opacity: 1; } }
    .halo { opacity: .45; animation: halo 3.8s ease-in-out infinite; }
    @keyframes halo { 0%, 100% { opacity: .3; } 50% { opacity: .55; } }
    @media (prefers-reduced-motion: reduce) {
      .runner, .facing, .sprite, .tail, .paw-a, .paw-b, .eyes-open, .eyes-closed, .mouth-open, .mouth-closed, .spark, .stream, .active, .halo, [class^="meal-"], [class^="bite-"] { animation: none; }
      .runner { display: none; }
      .resting-cat { display: inline; }
      .paw-b, .eyes-closed, .mouth-open, [class^="bite-"] { opacity: 0; }
    }
  </style>
  <rect width="1280" height="258" fill="#0b0b18"/>
  <g transform="translate(12 5)" fill="#a78bfa"><path d="M2 20v-7h5v7zm8 0V7h5v13zm8 0V1h5v19z"/></g>
  <text x="48" y="26" fill="#d8ceff" font-size="21" font-weight="700">GitHub Contribution Activity</text>
  <text x="1248" y="26" text-anchor="end" fill="#c5b8fa" font-size="15">${calendar.total.toLocaleString('en-US')} contributions</text>
  <rect x="13" y="38" width="1246" height="210" rx="14" fill="url(#panel)" stroke="url(#border)" stroke-width="1.5"/>
  <g class="resting-cat" display="${chase.animated ? 'none' : 'inline'}" transform="translate(865 51)"><g transform="translate(-22 -20)">${catSprite()}</g></g>
  ${labels}
  ${weekdays}
  <g class="halo" filter="url(#cell-glow)">${halos.join('')}</g>
  ${cells.join('')}
  ${chase.animated ? `<g clip-path="url(#playfield)">
    <g class="runner" transform="translate(${chase.start.x.toFixed(2)} ${chase.start.y.toFixed(2)})"><g class="facing"><g transform="translate(-22 -20)">
      <path d="M-90 22Q-47 15 3 17L4 26Q-43 29-90 22z" fill="url(#trail)" filter="url(#trail-glow)"/>
      <path d="M-90 22Q-47 18 3 19L4 25Q-43 27-90 22z" fill="url(#trail)" opacity=".8"/>
      <path class="stream" d="M-76 22Q-40 19 1 22" fill="none" stroke="#bce3ff" stroke-width="1.5" opacity=".8"/>
      ${sparks}${catSprite()}
    </g></g></g>
  </g>` : ''}
  ${bursts}
  <text x="25" y="236" class="legend">Each square represents one day</text>${legend}
</svg>\n`;
}
