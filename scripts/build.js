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

// Reads your own public repos, newest first. Forks, this profile repo and hideProjects are left out.
const { findTech } = require('./tech');
async function github(url) {
  const headers = { accept: 'application/vnd.github+json', 'user-agent': 'winter-profile' };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch('https://api.github.com' + url, { headers });
  if (!res.ok) throw new Error(`GitHub said ${res.status} for ${url}` + (res.status === 403 ? '. That is the hourly limit for local runs. Try later, or let the workflow do it.' : ''));
  return res.json();
}
const has = (list, name) => (list || []).some(n => n.toLowerCase() === name.toLowerCase());
const cut = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
async function projects() {
  const all = await github(`/users/${cfg.username}/repos?type=owner&sort=created&direction=desc&per_page=100`);
  const mine = all.filter(r => !r.fork && !r.private && !r.archived && r.size > 0 && r.name.toLowerCase() !== cfg.username.toLowerCase() && !has(cfg.hideProjects, r.name));
  const list = mine.map(r => ({ label: (cfg.projectNames || {})[r.name] || r.name, url: r.html_url, live: /^https:\/\//.test(r.homepage || '') ? r.homepage : null }));
  const found = await findTech(mine.slice(0, 30), github);
  const skills = [...new Set([...(cfg.pinSkills || []), ...found])].filter(n => !has(cfg.hideSkills, n)).slice(0, 12);
  const facts = list.length ? [['My latest project:', cut(list[0].label, 24)], ...cfg.facts] : cfg.facts;
  const links = [...list, ...(cfg.extraLinks || [])];
  return { skills, facts: facts.slice(0, 3), links, letters: [...list.slice(0, 8 - (cfg.extraLinks || []).length), ...(cfg.extraLinks || [])].slice(0, 8).map(l => ({ label: cut(l.label, 12) })) };
}

// Keeps the clickable list under the mailbox in step with the letters in the picture.
function writeLinks(links) {
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const file = path.join(root, 'README.md'), md = fs.readFileSync(file, 'utf8');
  const body = links.filter(l => /^(https:\/\/|mailto:)/.test(l.url)).map(l => `  <a href="${esc(l.url)}"><b>${esc(l.label)}</b></a>${l.live ? ` (<a href="${esc(l.live)}">live</a>)` : ''}`).join(' ·\n');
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
  console.log(`Drew ${Object.keys(pictures).length} pictures: ${d.total} contributions, ${d.countdown === null ? `day ${d.yearDay}` : d.countdown + ' hours to go'} | letters: ${d.letters.map(l => l.label).join(', ')} | skills: ${d.skills.join(', ')}`);
})().catch(e => { console.error(e); process.exit(1); });
