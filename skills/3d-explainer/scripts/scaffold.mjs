import { cpSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = path.resolve(HERE, '..');
const targetArg = process.argv[2];

if (!targetArg) {
  console.error('Usage: node scaffold.mjs <project_dir>');
  process.exit(1);
}

const PROJECT = path.resolve(targetArg);
const EDIT = path.join(PROJECT, '06_Edit', 'explainer_3d');
const LIB = path.join(EDIT, 'lib');
const SRC = path.join(EDIT, 'src');

mkdirSync(path.join(PROJECT, '05_Audio'), { recursive: true });
mkdirSync(path.join(PROJECT, '07_Export'), { recursive: true });
mkdirSync(path.join(EDIT, 'debug'), { recursive: true });
mkdirSync(LIB, { recursive: true });
mkdirSync(SRC, { recursive: true });

// Copy bundled runtime libraries
cpSync(path.join(SKILL_ROOT, 'resources', 'lib'), LIB, { recursive: true });

// Copy template shell and source files (do not overwrite existing user scenes unless missing)
const tplDir = path.join(SKILL_ROOT, 'resources', 'template');
const copyIfMissing = (rel) => {
  const src = path.join(tplDir, rel);
  const dst = path.join(EDIT, rel);
  if (!existsSync(dst)) {
    mkdirSync(path.dirname(dst), { recursive: true });
    cpSync(src, dst);
    console.log('created', path.relative(PROJECT, dst));
  } else {
    console.log('kept   ', path.relative(PROJECT, dst));
  }
};

copyIfMissing('shell_9x16.html');
copyIfMissing(path.join('src', 'engine_3d.js'));
copyIfMissing(path.join('src', 'scenes.js'));
copyIfMissing(path.join('src', 'sound_score.js'));
copyIfMissing(path.join('src', 'runner_9x16.js'));

// Copy portable renderer script
const renderDst = path.join(EDIT, 'render.mjs');
if (!existsSync(renderDst)) {
  const renderSrc = readFileSync(path.join(HERE, 'render_3d.mjs'), 'utf8');
  writeFileSync(renderDst, renderSrc, 'utf8');
  console.log('created', path.relative(PROJECT, renderDst));
} else {
  console.log('kept   ', path.relative(PROJECT, renderDst));
}

console.log('\nScaffold ready at:', PROJECT);
console.log('Test frames: node "' + renderDst + '" test 1.5 6.0 10.0');
console.log('Full render: node "' + renderDst + '" full 24');
