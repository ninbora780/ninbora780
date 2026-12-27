import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { renderContributions } from './render-contributions.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8');
const data = JSON.parse(await read('data/profile.json'));

test('checked-in SVG matches the saved calendar and every daily count', async () => {
  const svg = (await read('assets/contributions.svg')).replaceAll('\r\n', '\n');
  assert.equal(svg, renderContributions(data.calendar, data.login));
  const cells = [...svg.matchAll(/class="(active|quiet)"[^>]*><title>(\d{4}-\d{2}-\d{2}): (\d+) contributions?<\/title>/g)];
  assert.equal(cells.length, data.calendar.days.length);
  const counts = new Map(data.calendar.days.map(day => [day.date, day.count]));
  for (const [, kind, date, count] of cells) {
    assert.equal(Number(count), counts.get(date));
    assert.equal(kind, Number(count) ? 'active' : 'quiet');
  }
  assert.equal([...counts.values()].reduce((a, b) => a + b, 0), data.calendar.total);
});

test('SVG contains self-contained motion and a reduced-motion fallback', () => {
  const svg = renderContributions(data.calendar, data.login);
  for (const feature of ['@keyframes chase', '@keyframes pulse', '@keyframes flow', '@keyframes jawOpen', 'class="sprite"', 'prefers-reduced-motion: reduce']) {
    assert.ok(svg.includes(feature), feature);
  }
  assert.doesNotMatch(svg, /<script\b|(?:href|src)\s*=\s*["']https?:/i);
  const activeDays = data.calendar.days.filter(day => day.count > 0).length;
  assert.equal([...svg.matchAll(/<g class="meal-\d+">/g)].length, activeDays);
  assert.equal([...svg.matchAll(/class="bite-\d+ burst-shape"/g)].length, activeDays);
});

test('a calendar without activity has no chase or invented targets', () => {
  const svg = renderContributions({ total: 0, days: [{ date: '2026-01-01', count: 0 }] }, 'test');
  assert.doesNotMatch(svg, /@keyframes chase|class="meal-\d+"|class="bite-\d+/);
  assert.match(svg, /class="resting-cat" display="inline"/);
});

test('rejects invalid or inconsistent calendar data', () => {
  assert.throws(() => renderContributions({ total: 0, days: [] }, 'test'));
  assert.throws(() => renderContributions({ total: 1, days: [{ date: '2026-01-01', count: 0 }] }, 'test'));
  assert.throws(() => renderContributions({ total: 0, days: [{ date: '2026-01-01', count: -1 }] }, 'test'));
  assert.throws(() => renderContributions({ total: 0, days: [{ date: '2026-01-01', count: 0 }, { date: '2026-01-01', count: 0 }] }, 'test'));
});
