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

const mdFile = path.join(home, 'CLAUDE.md');
const md = read(mdFile) || '';
const note = 'When I write in Bangla or Banglish, load the `caveman-bangla` skill before your first reply and follow it for the rest of the session. If I ask for English, reply in English until I say otherwise.';
if (md.includes('`caveman-bangla`')) {
  console.log(`CLAUDE.md  already mentions it  ${mdFile}`);
} else {
  const gap = !md ? '' : md.endsWith('\n') ? '\n' : '\n\n';
  fs.appendFileSync(mdFile, `${gap}${note}\n`);
  console.log(`CLAUDE.md  line added          ${mdFile}`);
}
