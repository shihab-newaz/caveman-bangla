#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const os = require('os');

const home = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);

const skillDir = path.join(home, 'skills', 'caveman-bangla');
const skillFile = path.join(skillDir, 'SKILL.md');
const skill = read(path.join(__dirname, 'SKILL.md'));
const current = read(skillFile);

const mdFile = path.join(home, 'CLAUDE.md');
const md = read(mdFile) || '';
const note = 'When I write in Bangla or Banglish, load the `caveman-bangla` skill before your first reply and follow it for the rest of the session. If I ask for English, reply in English until I say otherwise.';

function install() {
  fs.mkdirSync(skillDir, { recursive: true });
  if (current === skill) {
    console.log(`skill      already up to date  ${skillFile}`);
  } else {
    if (current !== null) {
      const backup = `${skillFile}.${Date.now()}.bak`;
      fs.copyFileSync(skillFile, backup);
      console.log(`skill      old copy saved      ${backup}`);
    }
    fs.writeFileSync(skillFile, skill);
    console.log(`skill      installed           ${skillFile}`);
  }

  if (md.includes('`caveman-bangla`')) {
    console.log(`CLAUDE.md  already mentions it  ${mdFile}`);
  } else {
    const gap = !md ? '' : md.endsWith('\n') ? '\n' : '\n\n';
    fs.appendFileSync(mdFile, `${gap}${note}\n`);
    console.log(`CLAUDE.md  line added          ${mdFile}`);
  }
}

function uninstall() {
  const lf = (s) => s.replace(/\r\n/g, '\n');
  if (current === null) {
    console.log(`skill      not installed       ${skillFile}`);
  } else if (lf(current) !== lf(skill)) {
    console.log(`skill      differs from this version, left in place. Delete it yourself if you want  ${skillFile}`);
  } else {
    fs.unlinkSync(skillFile);
    if (fs.readdirSync(skillDir).length === 0) fs.rmdirSync(skillDir);
    console.log(`skill      removed             ${skillFile}`);
  }

  const lines = md.split('\n');
  const i = lines.findIndex((l) => l.replace(/\r$/, '') === note);
  if (i === -1) {
    console.log(`CLAUDE.md  line not found      ${mdFile}`);
  } else {
    lines.splice(i, 1);
    // drop the blank line the installer put in front of it
    if (i > 0 && lines[i - 1].trim() === '' && (lines[i] || '').trim() === '') lines.splice(i - 1, 1);
    fs.writeFileSync(mdFile, lines.join('\n'));
    console.log(`CLAUDE.md  line removed        ${mdFile}`);
  }
}

const args = process.argv.slice(2);
if (args.length === 0) install();
else if (args.length === 1 && args[0] === '--uninstall') uninstall();
else {
  console.error('usage: npx caveman-bangla [--uninstall]');
  process.exit(1);
}
