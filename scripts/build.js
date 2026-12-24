// Redraws every picture in assets/. Runs in GitHub Actions, or locally with: node scripts/build.js
const fs = require('fs'), path = require('path');
const draw = require('./draw');
const root = path.join(__dirname, '..');
const read = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const cfg = read('config.json'), guests = read('guests.json');

// A visitor's issue title looks like "ornament:red" or "lantern:ship". Anything else is ignored,
// so nobody can put their own text on the profile.
function addGuest(title, user) {
  const m = /^(ornament|lantern):([a-z]+)$/.exec((title || '').trim());
  if (!m || !/^[A-Za-z0-9-]{1,39}$/.test(user || '')) return false;
  const allowed = m[1] === 'ornament' ? draw.BAUBLE : draw.WISH;
  if (!Object.hasOwn(allowed, m[2])) return false;
  const key = m[1] + 's';
  guests[key] = guests[key].filter(g => g.user !== user).concat({ user, pick: m[2] });
  fs.writeFileSync(path.join(root, 'guests.json'), JSON.stringify(guests, null, 2) + '\n');
  return true;
}

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
async function contributions() {
  if (process.env.GITHUB_TOKEN) {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST', headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
      body: JSON.stringify({ query: `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionLevel}}}}}}`, variables: { u: cfg.username } }),
    });
    const j = await res.json(), c = j.data?.user?.contributionsCollection.contributionCalendar;
    if (!c) throw new Error('GitHub did not return contributions: ' + JSON.stringify(j.errors || j.message));
    return { total: c.totalContributions, days: c.weeks.flatMap(w => w.contributionDays.map(x => [x.date, LEVEL[x.contributionLevel]])) };
  }
  const html = await (await fetch(`https://github.com/users/${cfg.username}/contributions`)).text();
  const days = [...html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*data-level="(\d)"/g)].map(m => [m[1], +m[2]]).sort();
  const total = +(/([\d,]+)\s+contributions?\s+in the last year/.exec(html)?.[1] || '0').replace(/,/g, '');
  if (!days.length) throw new Error('Could not read the public contribution calendar');
  return { total, days };
}

// Your own public repos, newest first. Forks, this profile repo and anything in hideRepos are left out.
const SHORT = { JavaScript: 'JS', TypeScript: 'TS', Python: 'Py', 'Jupyter Notebook': 'Jupyter', 'C#': 'C#', 'C++': 'C++' };
const SKIP = ['Shell', 'PowerShell', 'Batchfile', 'Dockerfile', 'Makefile', 'Procfile', 'Mako', 'PLpgSQL'];
async function github(url) {
  const headers = { accept: 'application/vnd.github+json', 'user-agent': 'winter-profile' };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch('https://api.github.com' + url, { headers });
  if (!res.ok) throw new Error(`GitHub said ${res.status} for ${url}`);
  return res.json();
}
async function projects() {
  const auto = cfg.auto || {}, hide = [cfg.username, ...(auto.hideRepos || [])].map(n => n.toLowerCase());
  const all = await github(`/users/${cfg.username}/repos?type=owner&sort=created&direction=desc&per_page=100`);
  const mine = all.filter(r => !r.fork && !r.private && !r.archived && r.size > 0 && !hide.includes(r.name.toLowerCase()));
  const newest = auto.latestProject ? mine[0] : undefined;
  let skills = cfg.skills;
  if (auto.skillsFromRepos) {
    const bytes = {};
    for (const r of mine.slice(0, 30)) for (const [k, v] of Object.entries(await github(`/repos/${r.full_name}/languages`))) bytes[k] = (bytes[k] || 0) + v;
    const langs = Object.entries(bytes).filter(([k]) => !SKIP.includes(k)).sort((a, b) => b[1] - a[1]).map(([k]) => SHORT[k] || k).filter(n => n.length <= 6);
    skills = [...new Set([...cfg.skills, ...langs])];
  }
  const cut = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
  let { facts, links } = cfg;
  if (newest) {
    facts = [['My latest project:', cut(newest.name, 24)], ...facts];
    links = [{ label: cut(newest.name, 12), url: newest.html_url }, ...links.filter(l => l.url.toLowerCase() !== newest.html_url.toLowerCase())];
  }
  return { skills: skills.slice(0, 6), facts: facts.slice(0, 3), links: links.slice(0, 3) };
}

// Keeps the clickable links under the mailbox in step with the letters in the picture.
function writeLinks(links) {
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const file = path.join(root, 'README.md'), md = fs.readFileSync(file, 'utf8');
  const body = links.filter(l => /^(https:\/\/|mailto:)/.test(l.url)).map(l => `  <a href="${esc(l.url)}"><b>${esc(l.label)}</b></a>`).join(' ·\n');
  const next = md.replace(/(<!-- links:start -->)[\s\S]*?(<!-- links:end -->)/, (_, a, b) => `${a}\n<p align="center">\n${body}\n</p>\n${b}`);
  if (next !== md) fs.writeFileSync(file, next);
}

function calendar({ total, days }) {
  const weeks = [];
  for (const [date, level] of days) {
    const dow = new Date(date + 'T00:00Z').getUTCDay();
    if (!weeks.length || dow === 0) weeks.push({ start: date, d: Array(7).fill(-1) });
    weeks.at(-1).d[dow] = level;
  }
  const last = weeks.slice(-53), months = [];
  last.forEach((w, i) => { const m = new Date(w.start + 'T00:00Z').toLocaleString('en', { month: 'short', timeZone: 'UTC' }); if (m !== last[i - 1]?.m) months.push([m, i]); w.m = m; });
  return { total, weeks: last.map(w => w.d), months: months.filter(([, i], k) => k % 2 === 1 && i < 50) };
}

function clock(now) {
  const local = new Date(now.getTime() + cfg.utcOffsetMinutes * 60000); // read with UTC getters = your local time
  const y = local.getUTCFullYear(), midnight = Date.UTC(y + 1, 0, 1), dec = local.getUTCMonth() === 11;
  const yearDay = Math.floor((local - Date.UTC(y, 0, 1)) / 864e5) + 1;
  return { year: y, yearDay, yearDays: (midnight - Date.UTC(y, 0, 1)) / 864e5, party: yearDay <= 7,
    newYear: dec ? y + 1 : y, countdown: dec ? Math.ceil((midnight - local) / 36e5) : null };
}

(async () => {
  if (process.env.ISSUE_TITLE !== undefined && process.env.ISSUE_TITLE !== '') {
    const ok = addGuest(process.env.ISSUE_TITLE, process.env.ISSUE_USER);
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `added=${ok}\n`);
  }
  const now = process.env.NOW ? new Date(process.env.NOW) : new Date();
  const d = { ...cfg, ...guests, ...await projects(), ...calendar(await contributions()), ...clock(now) };
  const out = process.env.OUT || path.join(root, 'assets');
  fs.mkdirSync(out, { recursive: true });
  const pictures = { banner: d.party ? 'midnight' : 'village', lights: 'lights', timer: 'timer', stockings: 'stockings', 'snow-globe': 'snow-globe',
    'reindeer-run': 'reindeer-run', 'aurora-graph': 'aurora-graph', 'guest-tree': 'guest-tree', 'wish-lanterns': 'wish-lanterns', 'santa-mail': 'santa-mail' };
  for (const [file, name] of Object.entries(pictures)) fs.writeFileSync(path.join(out, file + '.svg'), draw[name](d));
  if (!process.env.OUT) writeLinks(d.links);
  console.log(`Drew ${Object.keys(pictures).length} pictures: ${d.total} contributions, ${d.countdown === null ? `day ${d.yearDay}` : d.countdown + ' hours to go'}, letters: ${d.links.map(l => l.label).join(', ')}, skills: ${d.skills.join(', ')}`);
})().catch(e => { console.error(e); process.exit(1); });
