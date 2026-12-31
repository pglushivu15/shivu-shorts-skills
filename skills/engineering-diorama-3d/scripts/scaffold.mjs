import { cpSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = path.resolve(HERE, '..');
const targetArg = process.argv[2];

if (!targetArg) {
  console.error('Usage: node scaffold.mjs <project_dir>');
  process.exit(1);
}

const PROJECT = path.resolve(targetArg);
const EDIT = path.join(PROJECT, '06_Edit', 'diorama_3d');
const LIB = path.join(EDIT, 'lib');
const FONTS = path.join(EDIT, 'fonts');
const SRC = path.join(EDIT, 'src');

mkdirSync(path.join(PROJECT, '05_Audio'), { recursive: true });
mkdirSync(path.join(PROJECT, '07_Export'), { recursive: true });
mkdirSync(path.join(EDIT, 'debug'), { recursive: true });
mkdirSync(LIB, { recursive: true });
mkdirSync(FONTS, { recursive: true });
mkdirSync(SRC, { recursive: true });

// Copy bundled runtime libraries & caption display font
cpSync(path.join(SKILL_ROOT, 'resources', 'lib'), LIB, { recursive: true });
cpSync(path.join(SKILL_ROOT, 'resources', 'fonts'), FONTS, { recursive: true });

// Copy template shell & source modules (never overwrite existing user work)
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

copyIfMissing('index.html');
copyIfMissing(path.join('src', 'engine.js'));
copyIfMissing(path.join('src', 'textures.js'));
copyIfMissing(path.join('src', 'geometry_kits.js'));
copyIfMissing(path.join('src', 'overlays.js'));
copyIfMissing(path.join('src', 'scenes.js'));
copyIfMissing(path.join('src', 'sound_score.js'));

const renderDst = path.join(EDIT, 'render.mjs');
if (!existsSync(renderDst)) {
  writeFileSync(renderDst, readFileSync(path.join(HERE, 'render_diorama.mjs'), 'utf8'), 'utf8');
  console.log('created', path.relative(PROJECT, renderDst));
} else {
  console.log('kept   ', path.relative(PROJECT, renderDst));
}

console.log('\nEngineering Diorama 3D scaffold ready at:', PROJECT);
console.log('Test frames: node "' + renderDst + '" test 0.8 3.6');
console.log('Audio SFX  : node "' + renderDst + '" audio');
console.log('Full render: node "' + renderDst + '" full 24');
