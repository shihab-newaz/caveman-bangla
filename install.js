#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const os = require('os');

const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);
const lf = (s) => s.replace(/\r\n/g, '\n');
const skill = read(path.join(__dirname, 'SKILL.md'));

const home = os.homedir();
const claudeHome = process.env.CLAUDE_CONFIG_DIR || path.join(home, '.claude');
const codexHome = process.env.CODEX_HOME || path.join(home, '.codex');
const opencodeHome = path.join(process.env.XDG_CONFIG_HOME || path.join(home, '.config'), 'opencode');
const geminiHome = path.join(home, '.gemini');

const note = (how) =>
  `When I write in Bangla or Banglish, ${how} before your first reply and follow it for the rest of the session. If I ask for English, reply in English until I say otherwise.`;
const readFileNote = (file) => note(`read \`${file.split(path.sep).join('/')}\``);
const inDir = (dir, mdName = 'AGENTS.md') => {
  const skillFile = path.join(dir, 'caveman-bangla', 'SKILL.md');
  return { skillFile, mdFile: path.join(dir, mdName), note: readFileNote(skillFile) };
};

const targets = {
  claude: () => ({
    skillFile: path.join(claudeHome, 'skills', 'caveman-bangla', 'SKILL.md'),
    mdFile: path.join(claudeHome, 'CLAUDE.md'),
    note: note('load the `caveman-bangla` skill'),
  }),
  // Codex reads AGENTS.override.md instead of AGENTS.md when the override is non-empty
  codex: () => {
    const override = (read(path.join(codexHome, 'AGENTS.override.md')) || '').trim();
    return inDir(codexHome, override ? 'AGENTS.override.md' : 'AGENTS.md');
  },
  opencode: () => inDir(opencodeHome),
  agy: () => inDir(geminiHome, 'GEMINI.md'),
  'agents-md': () => ({
    skillFile: path.resolve('.agents', 'caveman-bangla', 'SKILL.md'),
    mdFile: path.resolve('AGENTS.md'),
    note: note('read `.agents/caveman-bangla/SKILL.md`'),
  }),
};

const log = (name, what, file) => console.log(`${name.padEnd(10)} ${what.padEnd(20)} ${file}`);

function install(name) {
  const t = targets[name]();
  const md = read(t.mdFile);

  if (name === 'opencode' && md === null) {
    const claudeMd = read(path.join(claudeHome, 'CLAUDE.md'));
    if (claudeMd !== null) {
      if (claudeMd.includes('`caveman-bangla`')) return log(name, 'nothing to do', 'OpenCode already reads it from your CLAUDE.md');
      return log(name, 'skipped', 'OpenCode reads your CLAUDE.md, and creating AGENTS.md would stop that. Run: npx caveman-bangla claude');
    }
  }

  const current = read(t.skillFile);
  fs.mkdirSync(path.dirname(t.skillFile), { recursive: true });
  if (current !== null && lf(current) === lf(skill)) {
    log(name, 'skill up to date', t.skillFile);
  } else {
    if (current !== null) {
      const backup = `${t.skillFile}.${Date.now()}.bak`;
      fs.copyFileSync(t.skillFile, backup);
      log(name, 'old skill saved', backup);
    }
    fs.writeFileSync(t.skillFile, skill);
    log(name, 'skill installed', t.skillFile);
  }

  if ((md || '').split(/\r?\n/).includes(t.note)) return log(name, 'line already there', t.mdFile);
  const gap = !md ? '' : md.endsWith('\n') ? '\n' : '\n\n';
  fs.mkdirSync(path.dirname(t.mdFile), { recursive: true });
  fs.appendFileSync(t.mdFile, `${gap}${t.note}\n`);
  log(name, 'line added', t.mdFile);
}

function uninstall(name) {
  const t = targets[name]();
  const current = read(t.skillFile);
  if (current === null) {
    log(name, 'skill not installed', t.skillFile);
  } else if (lf(current) !== lf(skill)) {
    log(name, 'skill kept', `${t.skillFile} differs from this version. Delete it yourself if you want`);
  } else {
    fs.unlinkSync(t.skillFile);
    const dir = path.dirname(t.skillFile);
    if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
    log(name, 'skill removed', t.skillFile);
  }

  const lines = (read(t.mdFile) || '').split('\n');
  const i = lines.findIndex((l) => l.replace(/\r$/, '') === t.note);
  if (i === -1) return log(name, 'line not found', t.mdFile);
  lines.splice(i, 1);
  // drop the blank line the installer put in front of it
  if (i > 0 && lines[i - 1].trim() === '' && (lines[i] || '').trim() === '') lines.splice(i - 1, 1);
  const rest = lines.join('\n');
  // an empty AGENTS.md would still shadow other instruction files, so remove it
  if (rest.trim() === '') fs.unlinkSync(t.mdFile);
  else fs.writeFileSync(t.mdFile, rest);
  log(name, 'line removed', t.mdFile);
}

const args = process.argv.slice(2);
const remove = args.includes('--uninstall');
let names = args.filter((a) => a !== '--uninstall');
if (names.length === 0) names = ['claude'];
if (names.includes('all')) names = ['claude', 'codex', 'opencode', 'agy'];

const unknown = names.filter((n) => !Object.hasOwn(targets, n));
if (unknown.length) {
  console.error('usage: npx caveman-bangla [claude] [codex] [opencode] [agy] [agents-md] [all] [--uninstall]');
  console.error('  no target  = claude');
  console.error('  all        = claude, codex, opencode, agy');
  console.error('  agents-md  = ./AGENTS.md in the current project');
  process.exit(1);
}
for (const name of new Set(names)) (remove ? uninstall : install)(name);
