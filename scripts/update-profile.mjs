import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const login = 'ninbora780';
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const bootstrap = process.argv.includes('--bootstrap');
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'ninbora780-profile-readme',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function request(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...headers, ...options.headers } });
  if (!response.ok) throw new Error(`GitHub request failed (${response.status}) for ${url}`);
  return response;
}

async function getRepositories() {
  const repos = [];
  for (let page = 1; ; page++) {
    const response = await request(`https://api.github.com/users/${login}/repos?type=owner&per_page=100&page=${page}`);
    const batch = await response.json();
    repos.push(...batch.filter(repo => !repo.private && repo.owner.login.toLowerCase() === login));
    if (batch.length < 100) return repos;
  }
}

async function getCalendar() {
  if (bootstrap) {
    // GitHub's public calendar is used once to seed the first render without a token.
    const response = await request(`https://github.com/users/${login}/contributions`, {
      headers: { Accept: 'text/html', 'Accept-Language': 'en' },
    });
    const html = await response.text();
    const pattern = /<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>\s*<\/td>\s*<tool-tip\b[^>]*>([^<]*)<\/tool-tip>/g;
    const days = [...html.matchAll(pattern)].map(([, date, label]) => {
      const match = label.trim().match(/^([\d,]+) contributions? on /);
      if (!match && !label.trim().startsWith('No contributions on ')) throw new Error('Unrecognized calendar label');
      return { date, count: match ? Number(match[1].replaceAll(',', '')) : 0 };
    });
    const heading = html.match(/id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?\s+in the last year/);
    const total = days.reduce((sum, day) => sum + day.count, 0);
    if (days.length < 350 || !heading || total !== Number(heading[1].replaceAll(',', ''))) {
      throw new Error('Public calendar could not be verified');
    }
    return { total, days, source: 'GitHub public contribution calendar (initial seed)' };
  }
  if (!token) throw new Error('Set GITHUB_TOKEN or GH_TOKEN to request the GitHub GraphQL calendar.');
  const query = `query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
      }
    }
  }`;
  const response = await request('https://api.github.com/graphql', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login } }),
  });
  const result = await response.json();
  if (result.errors?.length) throw new Error(`GitHub GraphQL: ${result.errors.map(e => e.message).join('; ')}`);
  const calendar = result.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) throw new Error('GitHub returned no contribution calendar');
  return {
    total: calendar.totalContributions,
    days: calendar.weeks.flatMap(week => week.contributionDays.map(day => ({ date: day.date, count: day.contributionCount }))),
    source: 'GitHub GraphQL contribution calendar',
  };
}

const repos = await getRepositories();
const calendar = await getCalendar();
const languageBytes = new Map();
for (const repo of repos.filter(repo => !repo.fork)) {
  const response = await request(`https://api.github.com/repos/${repo.full_name}/languages`);
  for (const [name, bytes] of Object.entries(await response.json())) {
    languageBytes.set(name, (languageBytes.get(name) || 0) + bytes);
  }
}
const data = {
  login,
  updated: new Date().toISOString().slice(0, 10),
  publicRepos: repos.length,
  stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
  forks: repos.reduce((sum, repo) => sum + repo.forks_count, 0),
  languages: [...languageBytes].map(([name, bytes]) => ({ name, bytes })).sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name)),
  calendar,
};
await mkdir(path.join(root, 'data'), { recursive: true });
await writeFile(path.join(root, 'data', 'profile.json'), `${JSON.stringify(data, null, 2)}\n`);
console.log(`Updated ${login}: ${data.publicRepos} public repositories, ${calendar.total} contributions.`);
