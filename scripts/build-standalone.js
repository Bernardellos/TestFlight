import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const modules = [
  'src/world.js',
  'src/flightModel.js',
  'src/plane.js',
  'src/terrain.js',
  'src/main.js',
];

const stripModuleSyntax = (code) =>
  code.replace(/^import[^\n]*\n/gm, '').replace(/^export /gm, '');

const bundle =
  "import * as THREE from 'three';\n\n" +
  modules
    .map((path) => stripModuleSyntax(readFileSync(join(root, path), 'utf8')))
    .join('\n\n');

const html = readFileSync(join(root, 'index.html'), 'utf8').replace(
  '<script type="module" src="./src/main.js"></script>',
  `<script type="module">\n${bundle}\n</script>`
);

writeFileSync(join(root, 'testflight-standalone.html'), html);
console.log('testflight-standalone.html généré');
