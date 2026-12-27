# Code guide — Nazar (نظر)

**Version 1.0.1** · A home vision-screening and eye-comfort app in one file that works offline.

This guide explains every part of the code: files, architecture, the maths, each test's algorithm, the exercise engine, storage, and the known limits. The source itself is commented in Arabic with English technical terms.

---

## 1. Files

```
nazar-vision-app/
├─ dist/index.html          ← the finished app: one file with CSS, JS and copy inlined
├─ src/
│  ├─ index.template.html   ← shell, meta tags, icon
│  ├─ styles.css            ← all styling and design tokens (light/dark, RTL/LTR)
│  ├─ i18n.js               ← Arabic/English dictionary + date helpers
│  ├─ core.js               ← store, optics, comparison, router, UI primitives, chart, export
│  ├─ calibrate.js          ← calibration screen + shared test-setup panel
│  ├─ acuity.js             ← visual acuity (tumbling E / Landolt C)
│  ├─ tests-visual.js       ← contrast sensitivity + astigmatism dial
│  ├─ tests-field.js        ← Amsler grid + colour-vision plates
│  ├─ glasses.js            ← prescription record + rough lens-power estimate
│  ├─ exercises.js          ← exercise engine, weekly plan, 20-20-20 timer
│  ├─ log.js                ← log, trends, export/import
│  └─ app.js                ← shell (top bar, nav, tabs), home, settings, boot
├─ build.mjs                ← inlines everything into dist/index.html and validates i18n keys
├─ test.mjs                 ← headless-Chrome test run + screenshots
└─ docs/                    ← this guide and the screenshots
```

**There is no network request anywhere in the app.** No external fonts, no analytics, no `fetch`. The build fails if any external URL appears in the output.

---

## 2. Build and run

```bash
node build.mjs        # writes dist/index.html
```

Open `dist/index.html` in any modern browser (Chrome, Edge, Safari, Firefox). It runs from `file://` on a phone or a desktop. No server needed.

Automated test:

```bash
npm install                # installs puppeteer-core (tests only)
CHROME_PATH=/usr/bin/google-chrome node test.mjs
```

`test.mjs` walks every route (calibration, five tests, an exercise session, log, trends, glasses, the with/without comparison, mobile layout, English, dark theme), prints PASS/FAIL per step, and writes screenshots to `docs/screenshots/`.

---

## 3. Architecture

Everything hangs off one object, `window.NZ`, built up in load order:

| Object | Responsibility |
| --- | --- |
| `NZ.i18n` | `t(key, vars)`, `setLang('ar'\|'en')`, `date`, `dateTime` |
| `NZ.store` | state + `localStorage`, add measurement/session/prescription, lookups |
| `NZ.optics` | px/mm, optotype size, Snellen, pixels per degree |
| `NZ.compare` | the with-glasses vs without-glasses difference and its card |
| `NZ.router` | hash router, `#/route/param` |
| `NZ.ui` | card, notice, segmented control, modal, toast, honesty line, red flags |
| `NZ.calib` | calibration status and the gate that blocks results |
| `NZ.setup` | shared setup: mode + eye + distance |
| `NZ.chart` | small SVG line chart with nice axis steps |
| `NZ.export` | full JSON backup and CSV |
| `NZ.exercises` | exercise definitions, session runner, plan, break timer |

**Routing:** each page is `function (root, param)` registered with `NZ.router.register(name, fn)`. Routes: `home`, `tests`, `test-acuity`, `test-contrast`, `test-astig`, `test-amsler`, `test-colour`, `exercises`, `exercise/:id`, `plan`, `log`, `glasses`, `calibrate`, `settings`.

**Why classic scripts, not ES modules?** `file://` blocks module imports in several browsers. The build concatenates the files into one `<script>` in a fixed order.

---

## 4. Storage and data

One `localStorage` key: `nazar.v1`.

```js
{
  version: 1,
  settings: { lang, theme, reduceMotion, distanceCm, distanceTouched, optotype, lastCorrection },
  calibration: { ppmm, refMm, refPx, method, deviceSig, date },
  measurements: [ { id, type, correction, eye, distanceCm, ppmm, value, date, stale } ],
  sessions:     [ { id, exerciseId, seconds, completed, date } ],
  prescriptions:[ { id, od:{sph,cyl,axis,add}, os:{...}, pd, note, date } ],
  lensTrials:   [ { id, eye, distanceCm, dioptre, date } ],
  plan: { done: { 'YYYY-MM-DD': ['nearfar', 'blink'] } }
}
```

- `type`: `acuity` | `contrast` | `astig` | `amsler` | `colour` | `lens`.
- `correction`: `none` or `glasses`. Every measurement belongs to exactly one mode; nothing is mixed.
- `stale`: `true` when the user continued after the screen changed since calibration.
- `store.merge()` de-duplicates by `id` on import and deliberately does not import calibration (it belongs to a specific screen).

---

## 5. Calibration: pixels to millimetres

A browser cannot know a screen's physical size, so the app measures it once with a known object:

1. The user picks a reference: bank-card width **85.6 mm**, card height **53.98 mm**, or a **100 mm** ruler.
2. They drag the slider until the on-screen rectangle matches the object exactly.
3. `ppmm = rectanglePx ÷ referenceMm`.
4. Sanity check `2 ≤ ppmm ≤ 40` (roughly 50–1000 ppi); otherwise saving is refused.

`deviceSig = max(screen) × min(screen) @ devicePixelRatio`. If it differs on a later visit (another screen, different zoom), the app shows "the screen has changed" and offers recalibration or an explicit continue; a measurement taken that way is stored with `stale: true`.

**Every test calls `NZ.calib.ensure()` first.** With no calibration the page only offers calibration, and no control anywhere produces a result.

---

## 6. Optics (`core.js → NZ.optics`)

Reference: a 5 arc-minute optotype is 6/6, i.e. logMAR 0.

```js
LOGMAR_UNIT = 5/60 × π/180  ≈ 0.0014544 rad
optotypeMm(logmar, distanceCm) = distanceCm × 10 × LOGMAR_UNIT × 10^logmar
```

- At 40 cm, a 6/6 optotype is **0.58 mm** tall.
- Snellen: `6/x` with `x = 6 × 10^logmar`, and `20/x = 20 × 10^logmar`. `snellenLabel()` uses conventional rows (6/60, 6/48 … 6/3.8 with 20/200 … 20/12.5).
- Pixels per degree: `pxPerDeg(d) = d×10 × tan(1°) × ppmm`, used by the contrast test.
- `ppmm` is **CSS** pixels per millimetre; canvas drawing multiplies by `devicePixelRatio` to use the real screen resolution.

---

## 7. Visual acuity (`acuity.js`)

**Optotype:** a tumbling E on a 5×5 grid (stroke = 1/5 of the size, middle arm shorter) or a Landolt C (outer diameter = size, stroke = 1/5, 72° gap). Direction is random out of four; the user answers with the on-screen pad, arrow keys, or keyboard.

**Renderability:** a line is shown only if
- the optotype is ≥ 10 device pixels tall (so each stroke is ≥ 2 px), and
- it fits within 42% of the screen height.

That is why the app states plainly: "the smallest line this screen can show at this distance is …". On a phone at 40 cm the practical floor is around 6/7.5.

**Algorithm:**
1. Two practice trials at the largest line, with feedback.
2. Start at logMAR 0.5 (6/19), or the nearest renderable line.
3. Five trials per line; a line passes with 3 correct.
4. Pass → next smaller line. Fail after a pass → stop. Fail on the first line → go one line larger.
5. Result = smallest passed line. If nothing passes, `belowRange = true` and the result says "worse than the largest line shown".
6. Chance alone passes a line about 10% of the time (3 of 5 with four choices); the app says so.

**Saving:** automatic on completion (`store.addMeasurement`), with a delete button on the result screen.

---

## 8. Contrast sensitivity (`tests-visual.js`)

- Stimulus: a sine grating inside a soft-edged circle (radial-gradient mask with `destination-in`).
- Frequencies: 1.5 and 6 cycles/degree (quick), or 1.5/3/6/12 (full).
- Task: 2AFC, "vertical or horizontal?"; a wrong answer or "can't see it" counts as incorrect.
- Staircase: **2-down / 1-up**, converging near 70.7% correct. Step factor 1.25, start 30%, stop after 6 reversals or 24 trials.
- Threshold = geometric mean of the last four reversals, as % Michelson contrast.
- Drawing is per-pixel through `ImageData` on a mid-grey 128 background, value `128 ± 127 × C/2`.
- **Real limit:** rendered contrast depends on screen brightness and gamma; the app says the result is for relative tracking, not for comparison with clinical tables.

---

## 9. Astigmatism dial (`tests-visual.js`)

Twelve lines from the centre every 15°, black on white, on a 100 mm diameter (scaled down if the screen is smaller). The user reports which direction looks darkest or sharpest, or "all the same". A clock hour 1–12 maps to `axis = (hour × 15) mod 180`. The result is labelled subjective, and the app says the true axis and power are measured with an instrument by an eye doctor.

---

## 10. Amsler grid (`tests-field.js`)

- A 20×20 grid at a physical 100 mm (from calibration) with a red fixation dot.
- The user taps distorted areas (cells stored as `{c, r}`) and answers three yes/no/not-sure questions.
- Any mark or "yes" sets `positive` and shows a red card directing them to an eye doctor, because a change in the central field matters.
- If the screen forced the grid below 10 cm, a note says the check is less accurate.

---

## 11. Colour vision (`tests-field.js`)

Locally generated pseudo-isochromatic plates — deliberately not the original Ishihara plates, which are copyrighted and unreliable when reproduced on an uncalibrated screen.

- Colours are built in CIELAB and converted to sRGB (`labToRgb`). Lightness L is held equal between figure and background; the difference sits on the a axis (red/green) or the b axis (blue/yellow), i.e. on confusion lines.
- Dots are drawn on a jittered grid with a seeded PRNG (`mulberry32`) so a plate always looks the same.
- Eight plates: **one control** (very high contrast) + four red/green + three blue/yellow, answered with five shapes.
- If the control plate is missed, the result is declared unreliable. Two or more misses on one axis gives an indicator, never a diagnosis.

---

## 12. The two measurement modes

- Every setup screen asks for the mode first (without glasses / with glasses), and remembers the last choice.
- Each measurement carries that tag (`correction`).
- The result screen shows a comparison card against the **most recent measurement of the same test and same eye in the other mode** (`store.oppositeMode`), expressed in that test's own units:
  - acuity: logMAR difference → lines, plus Snellen before/after;
  - contrast: relative difference at the first frequency;
  - astigmatism: angular difference, handling the 180° wrap (0–90);
  - Amsler: number of marked areas;
  - colour: plates correct.
- The comparison card carries its own honesty note (`honest.compare`): a screening estimate for tracking, not a refraction, not a prescription.

---

## 13. Glasses (`glasses.js`)

1. **Prescription record:** OD/OS each with SPH/CYL/AXIS/ADD, plus PD, a note and a date. Saved list, newest first.
2. **Lens-power estimate:** a fine high-contrast pattern; the user holds the lens against the screen and moves it away until the pattern is sharpest, then enters that distance.
   `D = 100 ÷ f(cm)` (thin-lens approximation, relaxed eye).
   - Trials are collected and averaged, then compared with the recorded SPH for that eye.
   - Stated plainly: converging (plus) lenses only, not a lensmeter reading, easily off by a quarter dioptre or more.
   - Saving adds a `lens` measurement to the log.

---

## 14. Exercise engine (`exercises.js`)

Each exercise is `{ id, kind, minutes, ... }`:

| Kind | Exercise | Logic |
| --- | --- | --- |
| `cycle` | Near-far focusing | 8 cycles × (10 s near + 10 s far) |
| `pursuit` | Smooth pursuit | dot on a figure-eight path, 60 s, speed setting; stepped motion when "reduce motion" is on |
| `saccade` | Saccades | dot jumps every 1.5 s, 45 s |
| `convergence` | Convergence | 8 reps × 9 s (approach, then hold) |
| `blink` | Full blinking | 20 blinks × 3.5 s (2 s closed, 1.5 s open) |
| `break` | 20-20-20 | a 20-minute timer in `localStorage` that survives navigation, shown in the top bar, plus a 20 s break |

- The main loop runs every 100 ms but computes elapsed time from `Date.now()`, so a throttled tab does not skew the session.
- A session is saved if it lasted at least 10 s; a completed session is ticked in the day's plan.
- The weekly plan is five working days plus a rest day and a light day — no streaks, no scores, no failure.
- **No treatment claim anywhere in the code:** `honest.exercises` is shown on the exercises page and at the end of every session, and says these are for comfort and stamina only.

---

## 15. Log and trends (`log.js`)

- Three tabs: measurements (filterable by test and mode), sessions, trends.
- Trends: **one line per mode** — a "without / with" switch plus an eye switch, and the two modes are never merged into one line. A line needs at least two points.
- Export: full JSON backup and measurements CSV.
- Import merges by `id`; erase-all asks for confirmation.
- Everything is local: no server, no account.

---

## 16. UI and languages

- `NZ.i18n` holds one dictionary, `'key': ['Arabic', 'English']`; `build.mjs` fails if a used key is missing.
- `setLang` sets `lang` and `dir` on `<html>`, so the whole UI flips between RTL and LTR (layout uses logical properties such as `margin-inline-start`).
- Layout: a side nav at ≥ 920 px and a five-tab bottom bar on phones — two real layouts, not one scaled down.
- Dark theme swaps every token through `html[data-theme="dark"]`.

---

## 17. Known limits (on purpose, and stated in the app)

1. **Not a medical device.** No clinical calibration, no guaranteed viewing distance, no controlled lighting, no diagnosis.
2. Calibration accuracy sets measurement accuracy; zooming or switching screens invalidates it.
3. Screen gamma and brightness affect the contrast and colour tests.
4. The colour plates are generated, not Ishihara.
5. The astigmatism dial is a subjective impression; the real axis needs an instrument.
6. The lens method works only for plus lenses and needs a relaxed eye.
7. On small screens the smallest acuity line is limited by pixels — the app says so instead of guessing.
8. Tested automatically in Chrome (desktop and emulated phone); not tested on a range of real devices or with real people.

---

## 18. Extending it

**New test:** add `src/tests-xxx.js`, register `NZ.router.register('test-xxx', view)`, use `NZ.calib.ensure()` and `NZ.setup.card()`, save with `store.addMeasurement({type:'xxx', correction, eye, distanceCm, ppmm, value})`, add `test.xxx.name` / `test.xxx.desc` to `i18n.js`, and a card in `testsView`. Add a branch to `NZ.compare.diff` if the two modes should be compared for it.

**New exercise:** add a definition to `EX`, a branch in `buildStage` and a `tick…` function, the keys `ex.<id>.name/purpose/steps`, then add the id to `ORDER` and `PLAN`.

**New language:** add a third column to every entry in `DICT` and extend `t()` and `setLang()`.

---

## 19. Licence

App code belongs to Mohamed Salem. Plates and copy are generated inside the project and depend on no third-party assets.
