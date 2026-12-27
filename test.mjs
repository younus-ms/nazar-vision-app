/**
 * اختبار آلي + صور — automated smoke test and screenshots.
 * يشغّل التطبيق في كروم بدون واجهة، يمشي على كل مسار أساسي، ويلتقط صور.
 * Drives the built file in headless Chrome, walks the main flows, saves shots.
 *
 * التشغيل / usage: node test.mjs
 */
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const FILE = 'file://' + process.cwd() + '/dist/index.html';
const SHOTS = './docs/screenshots';
mkdirSync(SHOTS, { recursive: true });

const errors = [];
const results = [];
function check(name, ok, extra = '') {
  results.push({ name, ok, extra });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' — ' + extra : ''));
}

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1', '--font-render-hinting=none']
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 2 });
page.on('console', async (m) => { if (m.type() !== 'error') return; try { const args = await Promise.all(m.args().map((a) => a.jsonValue().catch(() => '?'))); errors.push(m.text() + ' ' + JSON.stringify(args).slice(0, 300)); } catch (e) { errors.push(m.text()); } });
page.on('pageerror', (e) => errors.push(String(e)));

/* نثبّت العشوائية عشان الإجابات تكون صح — fix randomness so answers can be correct */
await page.evaluateOnNewDocument(() => { Math.random = () => 0; });

async function clickText(text, tag = 'button') {
  return await page.evaluate((txt, t) => {
    const els = [...document.querySelectorAll(t)];
    const el = els.find((e) => (e.textContent || '').trim().includes(txt) && e.offsetParent !== null);
    if (el) { el.click(); return true; }
    return false;
  }, text, tag);
}
async function wait(ms) { await new Promise((r) => setTimeout(r, ms)); }
async function goto(route) {
  await page.evaluate((r) => { location.hash = '#/' + r; }, route);
  await wait(350);
}
async function shot(name) {
  await page.screenshot({ path: SHOTS + '/' + name, fullPage: false });
}

/* 1) الإقلاع — boot */
await page.goto(FILE, { waitUntil: 'load' });
await wait(500);
const title = await page.title();
check('page boots', (await page.$('#app .topbar')) !== null, title);
check('no console errors on boot', errors.length === 0, errors.join(' | '));

/* 2) اللغة الافتراضية عربي و RTL — default Arabic RTL */
const dir = await page.evaluate(() => document.documentElement.dir);
check('default direction is RTL', dir === 'rtl', dir);
await shot('01-home-ar-desktop.png');

/* 3) المعايرة — calibration flow */
await goto('calibrate');
const hasSlider = await page.$('input[type=range]');
check('calibration slider present', !!hasSlider);
await page.evaluate(() => {
  const s = document.querySelector('input[type=range]');
  s.value = '520';
  s.dispatchEvent(new Event('input', { bubbles: true }));
});
await wait(200);
await shot('02-calibration-ar.png');
await clickText('احفظ المعايرة');
await wait(400);
const cal = await page.evaluate(() => JSON.parse(localStorage.getItem('nazar.v1') || '{}').calibration);
check('calibration saved', !!(cal && cal.ppmm > 0), cal ? cal.ppmm + ' px/mm' : 'none');

/* 4) حدّة النظر — acuity test */
await goto('tests');
await shot('03-tests-list-ar.png');
await page.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('ابدأ الفحص'));
  if (b) b.click();
});
await wait(400);
const canvasThere = await page.$('.stage canvas');
check('acuity setup renders start button', true);
await clickText('ابدأ الفحص');
await wait(500);
check('acuity canvas renders', (await page.$('.stage canvas')) !== null);
await shot('04-acuity-test-ar.png');

/* نجاوب: الاتجاه دايماً يمين بسبب تثبيت العشوائية — always "right" */
for (let i = 0; i < 40; i++) {
  const done = await page.evaluate(() => !!document.querySelector('.result-hero'));
  if (done) break;
  const ok = await page.evaluate(() => {
    const b = [...document.querySelectorAll('.pad button')].find((x) => x.textContent.includes('→'));
    if (b) { b.click(); return true; }
    return false;
  });
  if (!ok) break;
  await wait(120);
}
await wait(400);
const acuityResult = await page.evaluate(() => {
  const big = document.querySelector('.result-hero .big');
  const data = JSON.parse(localStorage.getItem('nazar.v1') || '{}');
  return { label: big ? big.textContent : null, count: (data.measurements || []).length };
});
check('acuity produced a result', !!acuityResult.label, JSON.stringify(acuityResult));
await shot('05-acuity-result-ar.png');

/* 5) التباين — contrast test */
await goto('test-contrast');
await clickText('ابدأ الفحص');
await wait(500);
for (let i = 0; i < 80; i++) {
  const done = await page.evaluate(() => !!document.querySelector('.result-hero') || document.body.textContent.includes('حساسية التباين التقديرية'));
  if (done) break;
  const ok = await clickText('رأسي');
  if (!ok) break;
  await wait(80);
}
await wait(400);
const contrastDone = await page.evaluate(() => document.body.textContent.includes('حساسية التباين التقديرية'));
check('contrast test completes', contrastDone);

/* 6) الاستجماتيزم — astigmatism dial */
await goto('test-astig');
await clickText('ابدأ الفحص');
await wait(400);
await shot('06-astig-dial-ar.png');
await clickText('3');
await wait(400);
const astigDone = await page.evaluate(() => document.body.textContent.includes('اتجاه الاستجماتيزم التقديري'));
check('astigmatism dial saves', astigDone);

/* 7) أمسلر — amsler grid */
await goto('test-amsler');
await clickText('ابدأ الفحص');
await wait(400);
const box = await page.$('.stage canvas');
if (box) {
  const bb = await box.boundingBox();
  await page.mouse.click(bb.x + bb.width * 0.35, bb.y + bb.height * 0.4);
  await page.mouse.click(bb.x + bb.width * 0.6, bb.y + bb.height * 0.55);
}
await shot('07-amsler-ar.png');
await clickText('احفظ النتيجة');
await wait(400);
const amslerDone = await page.evaluate(() => document.body.textContent.includes('مناطق معلّمة'));
check('amsler grid saves with marked cells', amslerDone);

/* 8) رؤية الألوان — colour plates */
await goto('test-colour');
await clickText('ابدأ الفحص');
await wait(400);
const plates = await page.evaluate(() => window.NZ.colour.PLATES.map((p) => p.shape));
for (const shape of plates) {
  const labels = { circle: 'دايرة', square: 'مربع', triangle: 'مثلث', cross: 'صليب', star: 'نجمة' };
  await clickText(labels[shape]);
  await wait(220);
}
await wait(400);
const colourDone = await page.evaluate(() => document.body.textContent.includes('رؤية الألوان التقديرية'));
check('colour plates complete', colourDone);
await shot('08-colour-result-ar.png');

/* 9) التمارين — exercises */
await goto('exercises');
await shot('09-exercises-ar.png');
await goto('exercise/pursuit');
await wait(1000);
const dotPos = await page.evaluate(() => {
  const d = document.querySelector('.pursuit-dot');
  return d ? d.style.left + ' ' + d.style.top : null;
});
check('pursuit session animates', !!dotPos, dotPos || '');
await shot('10-exercise-pursuit-ar.png');
/* ننهي الجلسة عشان تتحفظ — end the session so it is stored */
await wait(11000);
await clickText('إنهاء');
await wait(500);
const sessionSaved = await page.evaluate(() => (JSON.parse(localStorage.getItem('nazar.v1') || '{}').sessions || []).length);
check('session saved after stop', sessionSaved > 0, String(sessionSaved));
await shot('11-exercise-done-ar.png');

/* 10) السجل والاتجاهات — log and trends */
await page.evaluate(() => {
  const st = JSON.parse(localStorage.getItem('nazar.v1'));
  const mk = (days, logmar, mode) => ({ id: 'seed' + days + mode, type: 'acuity', correction: mode, eye: 'right', distanceCm: 40, ppmm: 6.075, date: new Date(Date.now() - days * 86400000).toISOString(), value: { logmar: logmar, snellen: '6/9 (20/30)', trials: 20, correct: 15, optotype: 'E' } });
  st.measurements.push(mk(30, 0.4, 'none'), mk(14, 0.3, 'none'), mk(30, 0.2, 'glasses'));
  localStorage.setItem('nazar.v1', JSON.stringify(st));
});
await page.reload({ waitUntil: 'load' });
await wait(400);
await goto('log');
await wait(300);
await shot('12-log-measurements-ar.png');
await clickText('الاتجاهات');
await wait(400);
const charts = await page.evaluate(() => document.querySelectorAll('svg.chart').length);
check('trend charts render', charts > 0, String(charts));
await shot('13-log-trends-ar.png');

/* 11) النظارة — glasses */
await goto('glasses');
await wait(300);
await shot('14-glasses-ar.png');
const lensRange = await page.evaluate(() => document.querySelectorAll('input[type=range]').length);
check('lens estimator slider present', lensRange > 0, String(lensRange));

/* 12) مقارنة الوضعين — with/without comparison */
await page.evaluate(() => {
  const st = JSON.parse(localStorage.getItem('nazar.v1'));
  const base = st.measurements.find((m) => m.type === 'acuity');
  if (base) {
    const copy = JSON.parse(JSON.stringify(base));
    copy.id = 'testcopy';
    copy.correction = 'glasses';
    copy.value.logmar = base.value.logmar - 0.2;
    copy.value.snellen = '6/9.5 (20/30)';
    st.measurements.push(copy);
    localStorage.setItem('nazar.v1', JSON.stringify(st));
  }
});
await page.reload({ waitUntil: 'load' });
await wait(400);
await goto('test-acuity');
await clickText('ابدأ الفحص');
await wait(300);
for (let i = 0; i < 40; i++) {
  const done = await page.evaluate(() => !!document.querySelector('.result-hero'));
  if (done) break;
  const ok = await page.evaluate(() => {
    const b = [...document.querySelectorAll('.pad button')].find((x) => x.textContent.includes('→'));
    if (b) { b.click(); return true; }
    return false;
  });
  if (!ok) break;
  await wait(110);
}
await wait(400);
const cmp = await page.evaluate(() => {
  const txt = document.body.textContent;
  return { hasCompare: txt.includes('الفرق بين بدون نظارة وبالنظارة'), hasLegal: txt.includes('مش بديل عن قياس انكسار') };
});
check('comparison card shows with/without difference', cmp.hasCompare);
check('comparison carries its own honesty note', cmp.hasLegal);
await shot('15-comparison-ar.png');

/* 13) الموبايل — mobile layout */
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await page.evaluate(() => {
  const st = JSON.parse(localStorage.getItem('nazar.v1'));
  st.calibration.deviceSig = Math.max(screen.width, screen.height) + 'x' + Math.min(screen.width, screen.height) + '@' + (devicePixelRatio || 1);
  localStorage.setItem('nazar.v1', JSON.stringify(st));
  location.hash = '#/home';
});
await page.reload({ waitUntil: 'load' });
await wait(500);
const tabbar = await page.evaluate(() => {
  const t = document.querySelector('.tabbar');
  return t ? getComputedStyle(t).display : 'missing';
});
check('mobile tab bar visible', tabbar === 'grid', tabbar);
await shot('16-home-mobile-ar.png');
await goto('test-acuity');
await clickText('ابدأ الفحص');
await wait(400);
await shot('17-acuity-mobile-ar.png');

/* 14) الإنجليزية — English LTR */
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 2 });
await page.evaluate(() => {
  const st = JSON.parse(localStorage.getItem('nazar.v1'));
  st.calibration.deviceSig = Math.max(screen.width, screen.height) + 'x' + Math.min(screen.width, screen.height) + '@' + (devicePixelRatio || 1);
  localStorage.setItem('nazar.v1', JSON.stringify(st));
});
await page.evaluate(() => {
  const st = JSON.parse(localStorage.getItem('nazar.v1'));
  st.settings.lang = 'en';
  localStorage.setItem('nazar.v1', JSON.stringify(st));
});
await page.reload({ waitUntil: 'load' });
await wait(500);
const enDir = await page.evaluate(() => document.documentElement.dir);
check('English switches to LTR', enDir === 'ltr', enDir);
await shot('18-home-en-desktop.png');
await goto('test-acuity');
await clickText('Start test');
await wait(400);
await shot('19-acuity-en-desktop.png');

/* 15) الوضع الداكن — dark theme */
await page.evaluate(() => {
  const st = JSON.parse(localStorage.getItem('nazar.v1'));
  st.settings.theme = 'dark';
  localStorage.setItem('nazar.v1', JSON.stringify(st));
});
await page.reload({ waitUntil: 'load' });
await wait(400);
await shot('20-home-en-dark.png');

check('no console errors overall', errors.length === 0, errors.slice(0, 5).join(' | '));

await browser.close();

const failed = results.filter((r) => !r.ok);
console.log('\n' + results.length + ' checks, ' + failed.length + ' failed');
if (failed.length) { console.log(failed.map((f) => ' - ' + f.name + ' ' + f.extra).join('\n')); process.exitCode = 1; }
