#!/usr/bin/env node
/**
 * بناء ملف واحد — build the single-file app.
 * يقرأ القالب ويدمج CSS وكل ملفات JS في dist/index.html
 * Inlines the stylesheet and every script into one self-contained HTML file,
 * then checks that every t('key') exists in the dictionary.
 *
 * التشغيل / usage:  node build.mjs
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');

/* ترتيب تحميل الملفات مهم — load order matters */
const JS_FILES = [
  'i18n.js',
  'core.js',
  'calibrate.js',
  'acuity.js',
  'tests-visual.js',
  'tests-field.js',
  'glasses.js',
  'exercises.js',
  'log.js',
  'app.js'
];

const template = readFileSync(join(SRC, 'index.template.html'), 'utf8');
const css = readFileSync(join(SRC, 'styles.css'), 'utf8');

let js = '';
for (const f of JS_FILES) {
  const code = readFileSync(join(SRC, f), 'utf8');
  js += `\n/* ===== ${f} ===== */\n` + code + '\n';
}

/* حماية بسيطة: منع إغلاق وسم السكربت داخل الكود — avoid premature </script> */
js = js.replace(/<\/script>/gi, '<\\/script>');

const html = template
  .replace('/*INJECT:CSS*/', () => css)
  .replace('/*INJECT:JS*/', () => js);

mkdirSync(DIST, { recursive: true });
writeFileSync(join(DIST, 'index.html'), html, 'utf8');

/* ---------------------------------------------------------------------------
   فحص مفاتيح الترجمة — verify every translation key used in the code exists
   ------------------------------------------------------------------------- */
const dictSrc = readFileSync(join(SRC, 'i18n.js'), 'utf8');
const defined = new Set([...dictSrc.matchAll(/^\s*'([a-zA-Z0-9_.]+)':\s*\[/gm)].map((m) => m[1]));

const used = new Set();
for (const f of JS_FILES) {
  const code = readFileSync(join(SRC, f), 'utf8');
  for (const m of code.matchAll(/\b(?:t|T)\('([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
  for (const m of code.matchAll(/NZ\.i18n\.t\('([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
}

/* المفاتيح الديناميكية التي تُبنى بالتركيب — dynamic keys, checked by hand */
const dynamic = [
  'test.acuity.name', 'test.acuity.desc', 'test.contrast.name', 'test.contrast.desc',
  'test.astig.name', 'test.astig.desc', 'test.amsler.name', 'test.amsler.desc',
  'test.colour.name', 'test.colour.desc',
  'ex.nearfar.name', 'ex.nearfar.purpose', 'ex.nearfar.steps',
  'ex.pursuit.name', 'ex.pursuit.purpose', 'ex.pursuit.steps',
  'ex.saccade.name', 'ex.saccade.purpose', 'ex.saccade.steps',
  'ex.convergence.name', 'ex.convergence.purpose', 'ex.convergence.steps',
  'ex.blink.name', 'ex.blink.purpose', 'ex.blink.steps',
  'ex.break2020.name', 'ex.break2020.purpose', 'ex.break2020.steps',
  'test.shape.circle', 'test.shape.square', 'test.shape.triangle', 'test.shape.cross', 'test.shape.star',
  'c.right', 'c.left', 'c.both', 'c.up', 'c.down',
  'corr.with', 'corr.without'
];
dynamic.forEach((k) => used.add(k));

const IGNORE = new Set(['c.', 'ex.', 'test.', 'corr.', 'test.shape.']);
const missing = [...used].filter((k) => !defined.has(k) && !IGNORE.has(k)).sort();
const unused = [...defined].filter((k) => !used.has(k)).sort();

console.log(`built dist/index.html — ${(html.length / 1024).toFixed(1)} KB`);
console.log(`translation keys: ${defined.size} defined, ${used.size} used`);
if (missing.length) {
  console.log('MISSING KEYS (' + missing.length + '):');
  missing.forEach((k) => console.log('  ' + k));
} else {
  console.log('all used keys are defined');
}
if (unused.length) console.log('unused keys (' + unused.length + '): ' + unused.join(', '));

/* فحص عدم وجود أي طلب شبكة — assert there is no network reference in the build */
const netRefs = [...html.matchAll(/https?:\/\/[^\s"'()]+/g)]
  .map((m) => m[0])
  .filter((u) => !u.startsWith('http://www.w3.org/'));
console.log(netRefs.length ? 'NETWORK REFERENCES: ' + netRefs.join(', ') : 'no external network references');

process.exitCode = missing.length || netRefs.length ? 1 : 0;
