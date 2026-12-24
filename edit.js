// Change your profile from the terminal. Run "node edit.js" to see the commands.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const file = path.join(__dirname, 'config.json'), cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
const [cmd, a, b] = process.argv.slice(2);
const same = x => y => x.toLowerCase() === y.toLowerCase();
const add = (k, v) => { cfg[k] = [...(cfg[k] || []).filter(x => !same(v)(x)), v]; };
const drop = (k, v) => { cfg[k] = (cfg[k] || []).filter(x => !same(v)(x)); };
const git = (...args) => execFileSync('git', args, { cwd: __dirname, stdio: 'inherit' });
const commands = {
  'show': ['', 'see your current settings', 0, () => console.log(JSON.stringify(cfg, null, 2))],
  'tagline': ['"New tagline"', 'change the line under your name', 1, () => { cfg.tagline = a; }],
  'pin-skill': ['"LangGraph"', 'put a skill on the first stocking', 1, () => { drop('hideSkills', a); drop('pinSkills', a); cfg.pinSkills.unshift(a); }],
  'hide-skill': ['"Docker"', 'never show a skill', 1, () => { drop('pinSkills', a); add('hideSkills', a); }],
  'show-skill': ['"Docker"', 'undo hide-skill', 1, () => drop('hideSkills', a)],
  'rename-project': ['Repo-Name "Short name"', 'change how a project is labelled', 2, () => { cfg.projectNames = { ...cfg.projectNames, [a]: b }; }],
  'hide-project': ['Repo-Name', 'leave a project out', 1, () => add('hideProjects', a)],
  'show-project': ['Repo-Name', 'undo hide-project', 1, () => drop('hideProjects', a)],
  'publish': ['', 'send your changes to GitHub', 0, () => {
    git('add', 'config.json');
    try { execFileSync('git', ['diff', '--cached', '--quiet'], { cwd: __dirname }); console.log('Nothing new in config.json.'); } catch { git('commit', '-m', 'Update my profile settings', '--', 'config.json'); }
    git('pull', '--rebase', 'origin', 'main'); git('push', 'origin', 'main');
    console.log('Sent. The pictures redraw in a few minutes.');
  }],
};
const c = Object.hasOwn(commands, cmd || '') ? commands[cmd] : null;
if (!c || [a, b].filter(Boolean).length < c[2]) {
  console.log('Commands:\n' + Object.entries(commands).map(([n, [args, what]]) => `  node edit.js ${n} ${args}`.padEnd(54) + what).join('\n'));
  process.exit(cmd ? 1 : 0);
}
c[3]();
if (!['show', 'publish'].includes(cmd)) { fs.writeFileSync(file, JSON.stringify(cfg, null, 2) + '\n'); console.log('Saved. When you are ready: node edit.js publish'); }
