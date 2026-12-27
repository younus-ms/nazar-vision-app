# نظر — Nazar

**فحص نظر منزلي تقديري وتمارين راحة للعين، في ملف واحد يعمل بدون إنترنت.**
*Home vision screening and eye-comfort exercises in one offline file.*

![نظر — الواجهة العربية على سطح المكتب](docs/screenshots/01-home-ar-desktop.png)

---

## بالعربي

### ما هو

تطبيق واحد، ملف `index.html` واحد، بيفتح في أي متصفح على الموبايل أو الكمبيوتر وبيشتغل بدون إنترنت تماماً. تلات أجزاء:

1. **قياسات تقديرية:** حدّة النظر (حرف E متحرك أو حلقة لاندولت)، حساسية التباين، عجلة الاستجمازية، شبكة أمسلر للمجال المركزي، ولوحات رؤية ألوان.
2. **تمارين راحة:** التركيز القريب/البعيد، التتبع الأملس، الانتقالات السريعة، التقارب، الرمش الكامل، واستراحة ٢٠-٢٠-٢٠ — بجلسات مؤقتة وخطة أسبوعية.
3. **سجل تقدّم:** كل قياس وكل جلسة محفوظين على الجهاز، خط اتجاه لكل وضع، وتصدير JSON و CSV.

### الصدق الصحي — مكتوب داخل التطبيق، مش في التذييل بس

- القياسات **تقديرات من شاشة غير معايرة طبياً**، مش فحص طبي، ومش وصفة نظارة، والأرقام مش آمنة تطلب بيها نضارة.
- التمارين **للراحة والتحمّل وإجهاد الشاشة فقط**: لا تشفي، ولا تحسّن النظر، ولا تعالج قصر نظر أو استجماتيزم أو أي مرض في العين، ولا تغيّر المقاس.
- مفيش تشخيص ولا ادعاء إن عندك مرض.
- كل شاشة اختبار فيها سطر الصدق، وكل نتيجة فيه تنبيه، وبطاقة المقارنة بين الوضعين ليها نصها الخاص.
- قائمة علامات حمراء واضحة: فقدان أو تغيّر مفاجئ في النظر، ومضات أو ستارة، عوّامات جديدة، ألم في العين، رؤية مزدوجة، أو أي تغيّر بعد إصابة → طبيب عيون فوراً.

### القياس مرتين: بدون نظارة وبالنظارة

- قبل أي اختبار: اختيار واحد — **بدون نظارة / بالنظارة**.
- كل نتيجة تتسجّل بوسم وضعها، وشاشة النتيجة تعرض **الفرق** مع آخر قياس لنفس الاختبار ونفس العين في الوضع التاني، بوحدات الاختبار نفسه (سطور حدّة النظر، نسبة التباين، فرق الزاوية، عدد المناطق، عدد اللوحات).
- صفحة الاتجاهات بتعرض **خط منفصل لكل وضع**، مش خط واحد مخلوط.
- صفحة النظارة: تسجيل المقاس (SPH/CYL/AXIS/ADD لكل عين + PD)، وتقدير تقريبي لقوة العدسة بطريقة المسافة البؤرية (`D = 100 ÷ f`)، مع المسافة اللي اتحسبت منها وتنبيه إنه تقدير مش قراءة جهاز.

### المعايرة أولاً

المتصفح ما يعرفش حجم شاشتك الحقيقي، فقبل أي نتيجة لازم معايرة بكارت بنكي (٨٥.٦ مم) أو مسطرة (١٠٠ مم). من غير معايرة صالحة **مفيش أي نتيجة بتظهر**. لو الشاشة اتغيرت بعد كده، التطبيق ينبّه ويعرض إعادة المعايرة.

### التشغيل

- **الأسهل:** افتح `dist/index.html` بالدبل كليك.
- على الموبايل: انقل الملف للموبايل وافتحه من الملفات → المتصفح.
- ملاحظة: لو المتصفح في «وضع خاص» ممكن يمنع الحفظ المحلي؛ استخدم وضع عادي.

### البناء من المصدر

```bash
node build.mjs     # ينتج dist/index.html (ملف واحد، بدون أي طلب شبكة)
```

### الاختبار

```bash
npm install
CHROME_PATH=/usr/bin/google-chrome node test.mjs
```

٢١ فحصاً آلياً في كروم بدون واجهة: الإقلاع، الاتجاه RTL، المعايرة، الخمسة اختبارات، جلسة تمرين، حفظ الجلسة، خطوط الاتجاه، تقدير العدسة، بطاقة المقارنة ونص الصدق بتاعها، تخطيط الموبايل، الإنجليزية LTR، والوضع الداكن. الصور في `docs/screenshots/`.

### البنية والحدود

- `src/` فيه الوحدات المعلّقة بالعربية مع المصطلحات الإنجليزية، و`dist/index.html` هو الناتج النهائي.
- الشرح الكامل: [`docs/CODE-GUIDE.ar.md`](docs/CODE-GUIDE.ar.md) و[`docs/CODE-GUIDE.en.md`](docs/CODE-GUIDE.en.md).
- الحدود معروفة ومكتوبة: دقة المعايرة، غاما الشاشة، اللوحات مولّدة مش إيشيهارا، الاستجمازية انطباع ذاتي، طريقة العدسة للموجبة فقط، وعلى الشاشات الصغيرة أصغر سطر محدود بالبكسل.
- ما تم التحقق منه وما لم يتم: [`docs/VERIFICATION.md`](docs/VERIFICATION.md).

### صور

| حدّة النظر | جلسة تمرين |
| --- | --- |
| ![اختبار حدّة النظر](docs/screenshots/04-acuity-test-ar.png) | ![التتبع الأملس](docs/screenshots/10-exercise-pursuit-ar.png) |

| المقارنة بين الوضعين | الاتجاهات |
| --- | --- |
| ![المقارنة](docs/screenshots/15-comparison-ar.png) | ![الاتجاهات](docs/screenshots/13-log-trends-ar.png) |

---

## English

### What it is

One app, one `index.html`, opening in any browser on a phone or a computer and working fully offline. Three parts:

1. **Screening estimates:** visual acuity (tumbling E or Landolt C), contrast sensitivity, astigmatism dial, Amsler grid for the central field, and colour-vision plates.
2. **Comfort exercises:** near-far focusing, smooth pursuit, saccades, convergence, full blinking, and a 20-20-20 break — timed sessions plus a weekly plan.
3. **Progress log:** every measurement and session stored on the device, a trend line per mode, and JSON/CSV export.

### Health honesty — inside the app, not only in a footer

- Measurements are **estimates from a screen that is not medically calibrated**. They are not an eye examination, not a prescription, and the numbers are not safe to order glasses from.
- The exercises are for **comfort, stamina and screen fatigue only**: they do not cure, do not improve eyesight, do not treat short-sightedness, astigmatism or any eye disease, and do not change a prescription.
- No diagnosis, and no claim that you have a condition.
- Every test screen carries the honesty line, every result carries the notice, and the with/without comparison card carries its own.
- A calm red-flag list: sudden loss or change of vision, flashes or a curtain, new floaters, eye pain, double vision, or any change after an injury → see an eye doctor promptly.

### Measured twice: without glasses and with them

- Before any test, one choice: **without glasses / with glasses**.
- Every result is stored with its mode, and the result screen shows the **difference** against the most recent measurement of the same test and eye in the other mode, in the test's own units (lines of acuity, contrast percentage, degrees of axis, marked areas, plates).
- Trends draw **a separate line per mode**, never one mixed line.
- A glasses page records the prescription (SPH/CYL/AXIS/ADD per eye plus PD) and gives a rough lens-power estimate from a focal distance (`D = 100 ÷ f`), showing the distance it was computed from and saying plainly that it is not a lensmeter.

### Calibration first

A browser cannot know your screen's real size, so every result requires calibration with a bank card (85.6 mm) or a ruler (100 mm). With no valid calibration **no result is shown at all**. If the screen changes later, the app warns and offers recalibration.

### Run it

- **Easiest:** open `dist/index.html` by double-clicking it.
- On a phone: copy the file over and open it from your files app in the browser.
- Note: a browser in private mode may block local storage; use a normal window.

### Build from source

```bash
node build.mjs     # writes dist/index.html (single file, no network requests)
```

### Test

```bash
npm install
CHROME_PATH=/usr/bin/google-chrome node test.mjs
```

21 automated checks in headless Chrome: boot, RTL default, calibration, all five tests, an exercise session, session saving, trend lines, the lens estimator, the comparison card and its honesty note, mobile layout, English LTR, and dark theme. Screenshots land in `docs/screenshots/`.

### Structure and limits

- `src/` holds the modules, commented in Arabic with English technical terms; `dist/index.html` is the finished single file.
- Full explanation: [`docs/CODE-GUIDE.ar.md`](docs/CODE-GUIDE.ar.md) and [`docs/CODE-GUIDE.en.md`](docs/CODE-GUIDE.en.md).
- Known limits, stated in the app: calibration accuracy, screen gamma, generated rather than Ishihara plates, subjective astigmatism axis, the lens method working only for plus lenses, and pixel limits on the smallest acuity line on small screens.
- What was verified and what was not: [`docs/VERIFICATION.md`](docs/VERIFICATION.md).

### Screenshots

| Visual acuity | Exercise session |
| --- | --- |
| ![Acuity test](docs/screenshots/04-acuity-test-ar.png) | ![Smooth pursuit](docs/screenshots/10-exercise-pursuit-ar.png) |

| With/without comparison | Trends |
| --- | --- |
| ![Comparison](docs/screenshots/15-comparison-ar.png) | ![Trends](docs/screenshots/13-log-trends-ar.png) |

---

الإصدار / Version **1.0.1** · كود التطبيق ملك محمد سالم / App code © Mohamed Salem

---

## التشغيل على لينكس · Running on Linux

```bash
./run.sh        # يقدّم الملف على http://localhost:8000 ويطبع الرابط
```
أو افتح `dist/index.html` بالنقر المزدوج: نفس الملف يعمل بدون سيرفر وبدون إنترنت.
الخطوات على ويندوز فوق زي ما هي؛ لينكس محتاج بس `python3` (موجود في أي توزيعة).

![تشغيل المعمل على لينكس · the lab running on Linux](screenshot-linux.png)

### ما تم التحقق منه · What was verified

- بُني الملف واتفتح في Chrome (headless) على لينكس في ٢٧ ديسمبر ٢٠٢٦: الصفحة اترسمت، ومفيش أخطاء JavaScript في الـ console.
- `run.sh` اتجرّب على لينكس وقدّم الصفحة برد 200.
- الصورة أعلاه لقطة من التشغيل الفعلي، مش رسم توضيحي.
- لم يُجرَّب على ويندوز في الجولة دي؛ خطوات ويندوز فوق متوثّقة من قبل.

Verified on Linux on 27 December 2026: the file was built and opened in headless Chrome with no JavaScript
console errors, `run.sh` served the page over HTTP (200), and the screenshot above comes from that run. It was
not re-tested on Windows in this pass; the Windows steps above are the earlier documented ones.
