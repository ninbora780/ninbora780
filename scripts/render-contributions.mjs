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
  return `<g class="sprite"><g transform="scale(2.1)" shape-rendering="crispEdges">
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
    <path d="M21 12h2v1h-2z" fill="#f4a5d4"/><path d="M21 14h2v1h-2z" fill="#604092"/>
    <path d="M14 13h3v1h-3zM26 13h3v1h-3z" fill="#e3ccff"/>
  </g></g>`;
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
  const cells = [], halos = [], monthLabels = [];
  let previousMonth = '';
  for (const day of days) {
    const date = dateOf(day.date), offset = Math.round((date - start) / dayMS);
    const col = Math.floor(offset / 7), row = offset % 7, level = levelFor(day.count);
    const x = +(98 + col * pitch).toFixed(2), y = 124 + row * 17;
    const month = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
    if (month !== previousMonth) {
      const label = { x, name: date.toLocaleString('en', { month: 'short', timeZone: 'UTC' }) };
      if (monthLabels.length && x - monthLabels.at(-1).x < 42) monthLabels.pop();
      monthLabels.push(label);
      previousMonth = month;
    }
    const geometry = `x="${x}" y="${y}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="3"`;
    const delay = -((col * .13 + row * .19) % 3.8).toFixed(2);
    if (level) halos.push(`<rect ${geometry} fill="${colors[level]}"/>`);
    cells.push(`<rect ${geometry} class="${level ? 'active' : 'quiet'}" ${level ? `style="animation-delay:${delay}s"` : ''} fill="${colors[level]}" stroke="${level ? colors[level] : '#293354'}" stroke-width=".8"><title>${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}</title></rect>`);
  }
  const labels = monthLabels.map(label => `<text x="${label.x}" y="62" class="month">${label.name}</text>`).join('');
  const weekdays = [[1, 'Mon'], [3, 'Wed'], [5, 'Fri']].map(([row, label]) => `<text x="25" y="${136 + row * 17}" class="day">${label}</text>`).join('');
  const legend = levels.map((label, i) => `<rect x="${990 + i * 51}" y="257" width="12" height="12" rx="2.5" fill="${colors[i]}" stroke="#465078"/><text x="${1007 + i * 51}" y="267" class="legend">${label}</text>`).join('');
  const sparks = [[-130, 29], [-107, 17], [-91, 37], [-70, 22], [-51, 34], [-32, 15]].map(([x, y], i) =>
    `<rect class="spark" style="animation-delay:-${(i * .27).toFixed(2)}s" x="${x}" y="${y}" width="${i % 2 ? 3 : 2}" height="${i % 2 ? 3 : 2}" fill="${i % 2 ? '#bd9aff' : '#70c7ff'}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="290" viewBox="0 0 1280 290" role="img" aria-labelledby="title desc">
  <title id="title">GitHub Contribution Activity</title>
  <desc id="desc">${esc(login)}: ${calendar.total} contributions from ${days[0].date} to ${days.at(-1).date}. Each square is one day. A pixel cat runs along the top of the calendar.</desc>
  <defs>
    <linearGradient id="border" x2="1" y2="1"><stop stop-color="#7653bf"/><stop offset="1" stop-color="#3069a8"/></linearGradient>
    <linearGradient id="accent"><stop stop-color="#638cff"/><stop offset="1" stop-color="#bb82ff"/></linearGradient>
    <radialGradient id="panel" cx=".72" cy=".15" r=".9"><stop stop-color="#211b43"/><stop offset="1" stop-color="#101326"/></radialGradient>
    <linearGradient id="trail" gradientUnits="userSpaceOnUse" x1="-155" y1="0" x2="5" y2="0"><stop stop-color="#387cff" stop-opacity="0"/><stop offset=".38" stop-color="#498cff" stop-opacity=".45"/><stop offset=".75" stop-color="#9c68ff" stop-opacity=".85"/><stop offset="1" stop-color="#ddafff"/></linearGradient>
    <filter id="trail-glow" filterUnits="userSpaceOnUse" x="-170" y="-2" width="190" height="55"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="cell-glow" filterUnits="userSpaceOnUse" x="80" y="110" width="1170" height="145"><feGaussianBlur stdDeviation="3"/></filter>
    <clipPath id="lane"><rect x="84" y="69" width="1158" height="57" rx="9"/></clipPath>
  </defs>
  <style>
    text { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; }
    .month, .day, .legend { fill: #c9c5ed; font-size: 13px; }
    .legend { font-size: 11px; }
    .runner { animation: travel 14s linear infinite; }
    @keyframes travel { 0% { transform: translateX(0); opacity: 0; } 3% { opacity: 1; } 97% { opacity: 1; } 100% { transform: translateX(1075px); opacity: 0; } }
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
      .runner, .sprite, .tail, .paw-a, .paw-b, .eyes-open, .eyes-closed, .spark, .stream, .active, .halo { animation: none; }
      .runner { transform: translateX(850px); opacity: 1; }
      .paw-b, .eyes-closed { opacity: 0; }
    }
  </style>
  <rect width="1280" height="290" fill="#0b0b18"/>
  <g transform="translate(12 5)" fill="#a78bfa"><path d="M2 20v-7h5v7zm8 0V7h5v13zm8 0V1h5v19z"/></g>
  <text x="48" y="26" fill="#d8ceff" font-size="21" font-weight="700">GitHub Contribution Activity</text>
  <text x="1248" y="26" text-anchor="end" fill="#c5b8fa" font-size="15">${calendar.total.toLocaleString('en-US')} contributions</text>
  <rect x="13" y="38" width="1246" height="240" rx="14" fill="url(#panel)" stroke="url(#border)" stroke-width="1.5"/>
  <rect x="84" y="69" width="1158" height="57" rx="9" fill="#151632" fill-opacity=".65" stroke="#302952"/>
  <path d="M98 120H1230" stroke="#615295" stroke-opacity=".5" stroke-dasharray="3 6"/>
  ${labels}
  <g clip-path="url(#lane)"><g transform="translate(100 79)"><g class="runner">
    <path d="M-155 32Q-82 21 3 23L4 37Q-79 39-155 32z" fill="url(#trail)" filter="url(#trail-glow)"/>
    <path d="M-155 32Q-82 26 3 25L4 34Q-76 37-155 32z" fill="url(#trail)" opacity=".8"/>
    <path class="stream" d="M-125 32Q-67 27 1 29" fill="none" stroke="#bce3ff" stroke-width="1.5" opacity=".8"/>
    ${sparks}${catSprite()}
  </g></g></g>
  ${weekdays}
  <g class="halo" filter="url(#cell-glow)">${halos.join('')}</g>
  ${cells.join('')}
  <text x="25" y="268" class="legend">Each square represents one day</text>${legend}
</svg>\n`;
}
