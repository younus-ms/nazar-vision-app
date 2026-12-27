/* =============================================================================
   نظر | Nazar — ملف الترجمة (i18n)
   كل نص في التطبيق يمر من هنا. الشكل: 'مفتاح': ['النص العربي', 'English text']
   Every UI string lives here as a pair [Arabic, English]. The active language is
   stored in settings and applied to <html lang dir> as well.
   ============================================================================= */
(function (NZ) {
  'use strict';

  var DICT = {
    /* ---------------- عام — general ---------------- */
    'app.name': ['نظر', 'Nazar'],
    'app.tagline': ['فحص نظر منزلي وتمارين راحة للعين', 'Home vision screening and eye comfort'],
    'app.short': ['نظر — فحص وتمارين', 'Nazar — screening and exercises'],
    'nav.home': ['الرئيسية', 'Home'],
    'nav.tests': ['الفحص', 'Tests'],
    'nav.exercises': ['التمارين', 'Exercises'],
    'nav.log': ['السجل', 'Log'],
    'nav.glasses': ['النظارة', 'Glasses'],
    'nav.settings': ['الإعدادات', 'Settings'],
    'nav.plan': ['الخطة الأسبوعية', 'Weekly plan'],
    'nav.measure': ['القياسات', 'Measurements'],
    'nav.trends': ['الاتجاهات', 'Trends'],

    'c.start': ['ابدأ', 'Start'],
    'c.startTest': ['ابدأ الفحص', 'Start test'],
    'c.next': ['التالي', 'Next'],
    'c.back': ['رجوع', 'Back'],
    'c.cancel': ['إلغاء', 'Cancel'],
    'c.save': ['حفظ', 'Save'],
    'c.saveResult': ['احفظ النتيجة', 'Save result'],
    'c.delete': ['حذف', 'Delete'],
    'c.close': ['إغلاق', 'Close'],
    'c.done': ['تم', 'Done'],
    'c.continue': ['متابعة', 'Continue'],
    'c.retry': ['إعادة', 'Retry'],
    'c.skip': ['تخطي', 'Skip'],
    'c.pause': ['إيقاف مؤقت', 'Pause'],
    'c.resume': ['استكمال', 'Resume'],
    'c.stop': ['إنهاء', 'Stop'],
    'c.yes': ['نعم', 'Yes'],
    'c.no': ['لا', 'No'],
    'c.none': ['لا يوجد', 'None'],
    'c.notSure': ['مش متأكد', 'Not sure'],
    'c.today': ['اليوم', 'Today'],
    'c.date': ['التاريخ', 'Date'],
    'c.min': ['دقيقة', 'min'],
    'c.sec': ['ثانية', 'sec'],
    'c.of': ['من', 'of'],
    'c.export': ['تصدير', 'Export'],
    'c.import': ['استيراد', 'Import'],
    'c.reset': ['تصفير', 'Reset'],
    'c.version': ['الإصدار', 'Version'],
    'c.optional': ['اختياري', 'optional'],
    'c.distance': ['المسافة', 'Distance'],
    'c.eye': ['العين', 'Eye'],
    'c.right': ['اليمين', 'Right'],
    'c.left': ['اليسار', 'Left'],
    'c.both': ['الاتنين', 'Both'],
    'c.up': ['فوق', 'Up'],
    'c.down': ['تحت', 'Down'],
    'c.more': ['المزيد', 'More'],
    'c.cm': ['سم', 'cm'],
    'c.estimate': ['تقدير', 'estimate'],
    'c.saved': ['تم الحفظ', 'Saved'],
    'c.deleted': ['تم الحذف', 'Deleted'],
    'c.confirm': ['تأكيد', 'Confirm'],
    'c.tryAgain': ['جرّب تاني', 'Try again'],
    'c.details': ['التفاصيل', 'Details'],
    'c.summary': ['الملخص', 'Summary'],
    'c.notes': ['ملاحظات', 'Notes'],
    'c.unknown': ['غير معروف', 'Unknown'],

    /* ---------------- الصدق الصحي — health honesty ---------------- */
    'honest.short': ['قياس تقديري، مش فحص طبي', 'A screening estimate, not a medical test'],
    'honest.long': [
      'القياسات هنا تقديرية من شاشة غير معايرة طبياً. مش بديل عن فحص عند طبيب عيون، ومش وصفة نظارة، والأرقام اللي بتطلع منها مش آمنة تطلب بيها نضارة.',
      'These measurements are estimates from a screen that is not medically calibrated. They are not a substitute for an eye examination, not a prescription, and the numbers are not safe to order glasses from.'
    ],
    'honest.exercises': [
      'التمارين دي للراحة والتحمّل وتقليل إجهاد الشاشة. مش بتشفي ومش بتحسّن النظر ومش بتعالج قصر نظر أو استجماتيزم أو أي مرض في العين، ومش بتغيّر مقاس النضارة.',
      'These exercises are for comfort, stamina and screen fatigue. They do not cure, do not improve eyesight, do not treat short-sightedness, astigmatism or any eye disease, and do not change your prescription.'
    ],
    'honest.compare': [
      'المقارنة بين "بدون نظارة" و"بالنظارة" تقديرات للقياس والمتابعة فقط: بتوريك الفرق اللي التطبيق قاسه في الجلستين، ومش بديل عن قياس انكسار عند طبيب عيون ولا بتصلح كوصفة نظارة.',
      'The with-glasses and without-glasses comparison is a screening estimate for tracking only: it shows the difference this app measured between the two sessions. It is not a refraction by an eye doctor and cannot be used as a prescription.'
    ],
    'honest.flagTitle': ['علامات لازم تشوف دكتور عيون فوراً', 'See an eye doctor promptly if you notice'],
    'honest.flag1': ['فقدان مفاجئ أو تغيّر مفاجئ في النظر', 'Sudden loss or sudden change of vision'],
    'honest.flag2': ['ومضات ضوء أو إحساس بستارة أو ظل على العين', 'Flashes of light, or a curtain or shadow across your vision'],
    'honest.flag3': ['عوّامات جديدة أو زيادة مفاجئة في العوّامات', 'New floaters, or a sudden increase in floaters'],
    'honest.flag4': ['ألم في العين أو احمرار شديد', 'Eye pain or marked redness'],
    'honest.flag5': ['رؤية مزدوجة', 'Double vision'],
    'honest.flag6': ['أي تغيّر في النظر بعد إصابة أو ضربة على العين', 'Any change in vision after an injury to the eye'],
    'honest.flagFoot': [
      'لو حصل أي من دول، متستناش نتيجة من التطبيق: اتصل بالطبيب أو روح الطوارئ.',
      'If any of these happen, do not wait for an app result: contact a doctor or go to emergency care.'
    ],
    'honest.stopIf': [
      'وقّف التمرين لو حسّيت بدوخة أو صداع أو غثيان أو زغللة.',
      'Stop the exercise if you feel dizzy, get a headache, feel sick, or vision blurs.'
    ],
    'honest.motion': [
      'بعض التمارين فيها حركة مستمرة على الشاشة. لو عندك حساسية للضوء أو للوميض، شغّل "تقليل الحركة" من الإعدادات.',
      'Some exercises show continuous motion on screen. If you are sensitive to light or flicker, turn on "Reduce motion" in settings.'
    ],
    'honest.noDiag': ['التطبيق مش بيشخّص ومش بيقول إن عندك مرض.', 'The app does not diagnose and does not tell you that you have a condition.'],

    /* ---------------- المعايرة — calibration ---------------- */
    'cal.title': ['معايرة الشاشة', 'Screen calibration'],
    'cal.why': [
      'المتصفح ما يعرفش حجم شاشتك الحقيقي، فلازم نقيسه مرة واحدة بعنصر تعرف مقاسه: كارت بنكي أو مسطرة. من غير المعايرة مفيش أي نتيجة بتظهر.',
      'A browser cannot know your screen’s real size, so we measure it once with something whose size you know: a bank card or a ruler. No result is shown without calibration.'
    ],
    'cal.step1': ['١. هات كارت بنكي أو مسطرة', '1. Get a bank card or a ruler'],
    'cal.step2': ['٢. حطّه على الشاشة وحرّك المؤشر لحد ما يتطابق', '2. Hold it on the screen and move the slider until it matches'],
    'cal.step3': ['٣. احفظ', '3. Save'],
    'cal.cardWidth': ['عرض الكارت (٨٥.٦ مم)', 'Card width (85.6 mm)'],
    'cal.cardHeight': ['طول الكارت (٥٤ مم)', 'Card height (54 mm)'],
    'cal.ruler': ['مسطرة ١٠٠ مم', 'Ruler 100 mm'],
    'cal.hold': ['حطّ الكارت على المستطيل ده', 'Place the card on this rectangle'],
    'cal.slider': ['كبّر أو صغّر لحد المطابقة', 'Resize until it matches'],
    'cal.result': ['الشاشة: {ppmm} بكسل/مم — عرض تقريبي {w} سم', 'Screen: {ppmm} px/mm — about {w} cm wide'],
    'cal.save': ['احفظ المعايرة', 'Save calibration'],
    'cal.savedOn': ['آخر معايرة: {d}', 'Calibrated: {d}'],
    'cal.recal': ['إعادة المعايرة', 'Recalibrate'],
    'cal.gateTitle': ['لازم تعاير الشاشة الأول', 'Calibrate the screen first'],
    'cal.gateBody': [
      'كل قياس بيعتمد على حجم البكسلات الحقيقي على شاشتك. اعمل المعايرة مرة واحدة (دقيقة واحدة) وبعدها كل الفحوص تشتغل.',
      'Every measurement depends on the real pixel size of your screen. Calibrate once (about a minute) and all the tests will work.'
    ],
    'cal.deviceChanged': [
      'الشاشة اللي بتستخدمها دلوقتي مختلفة عن اللي اتعايرت عليها. أعد المعايرة قبل أي قياس.',
      'This screen is different from the one you calibrated. Recalibrate before measuring.'
    ],
    'cal.outOfRange': [
      'الرقم ده غير منطقي لشاشة. تأكد إن المؤشر مطابق للكارت بالظبط.',
      'That value is not plausible for a screen. Check that the rectangle matches the card exactly.'
    ],
    'cal.accuracy': [
      'دقة المعايرة بتحدد دقة القياس. اعملها على نفس الشاشة بنفس التكبير (100%).',
      'Calibration accuracy sets measurement accuracy. Do it on the same screen at the same zoom (100%).'
    ],
    'cal.px': ['بكسل', 'px'],

    /* ---------------- وضع التصحيح — correction mode ---------------- */
    'corr.label': ['الوضع', 'Mode'],
    'corr.without': ['بدون نظارة', 'Without glasses'],
    'corr.with': ['بالنظارة', 'With glasses'],
    'corr.choose': ['هتعمل القياس ده إزاي؟', 'How are you taking this measurement?'],
    'corr.hint': [
      'اعمل القياس مرتين: مرة بدون النظارة ومرة بيها، وبكده تشوف الفرق بينهم.',
      'Take it twice: once without your glasses and once with them, so you can see the difference.'
    ],
    'corr.chip': ['{m}', '{m}'],
    'corr.compareTitle': ['الفرق بين بدون نظارة وبالنظارة', 'Without glasses vs with glasses'],
    'corr.noPair': [
      'مفيش قياس مقابل بالوضع التاني لنفس الاختبار والعين. اعمله مرة كمان بالوضع التاني عشان تشوف الفرق.',
      'No matching measurement in the other mode for this test and eye. Take it once in the other mode to see the difference.'
    ],
    'corr.diff': ['الفرق', 'Difference'],
    'corr.improved': ['أحسن بالنظارة', 'Better with glasses'],
    'corr.worse': ['أقل بالنظارة', 'Lower with glasses'],
    'corr.same': ['تقريباً زي بعض', 'About the same'],
    'corr.pairAge': ['آخر قياس مقابل: {d}', 'Matching measurement from {d}'],
    'corr.perMode': ['لكل وضع على حدة', 'Per mode'],

    /* ---------------- الفحص — tests ---------------- */
    'test.acuity.name': ['حدّة النظر', 'Visual acuity'],
    'test.acuity.desc': ['حروف E متحركة أو حلقات لاندولت بمقاسات معروفة على مسافة محددة.', 'Tumbling E or Landolt C at known sizes and a set distance.'],
    'test.contrast.name': ['حساسية التباين', 'Contrast sensitivity'],
    'test.contrast.desc': ['خطوط رمادية بتبهت شوية شوية: بيقيس أقل تباين تقدر تشوفه.', 'Fading grey gratings: the lowest contrast you can still see.'],
    'test.astig.name': ['عجلة الاستجماتيزم', 'Astigmatism dial'],
    'test.astig.desc': ['خطوط من كل الاتجاهات: بتقول أي اتجاه باين أغمق أو أوضح.', 'Lines in every direction: which direction looks darkest or sharpest.'],
    'test.amsler.name': ['شبكة أمسلر', 'Amsler grid'],
    'test.amsler.desc': ['شبكة مربعات لفحص مجال الرؤية المركزي، عين واحدة في المرة.', 'A square grid to check the central field, one eye at a time.'],
    'test.colour.name': ['رؤية الألوان', 'Colour vision'],
    'test.colour.desc': ['لوحات نقاط مخفية فيها شكل: بتراجع تمييز الأحمر/الأخضر والأزرق/الأصفر.', 'Dot plates hiding a shape: a check on red-green and blue-yellow discrimination.'],
    'test.notCalibrated': ['محتاج معايرة', 'Needs calibration'],
    'test.savedAs': ['اتحفظ في السجل', 'Saved to the log'],
    'test.setup': ['إعداد الاختبار', 'Test setup'],
    'test.distanceHint': [
      'المسافة هي المسافة بين عينك والشاشة. على الموبايل ٤٠ سم، على اللابتوب ٥٠–٦٠ سم. اقيسها بمسطرة أو شريط.',
      'Distance is from your eye to the screen. On a phone that is about 40 cm; on a laptop 50–60 cm. Measure it with a ruler or tape.'
    ],
    'test.coverEye': ['غطّي العين التانية بيدك من غير ما تضغط عليها.', 'Cover the other eye with your hand without pressing on it.'],
    'test.wearGlasses': ['لو بتقيس بالنظارة، سيبها على عينك.', 'If you are measuring with glasses, keep them on.'],
    'test.practiceFirst': ['هنجرّب مرتين بسهولة الأول.', 'Two easy practice trials first.'],
    'test.trial': ['محاولة {n} من {total}', 'Trial {n} of {total}'],
    'test.whichWay': ['الفتحة/الأسنان في أي اتجاه؟', 'Which way does the gap open?'],
    'test.up': ['فوق', 'Up'],
    'test.down': ['تحت', 'Down'],
    'test.right': ['يمين', 'Right'],
    'test.left': ['شمال', 'Left'],
    'test.noFeedback': ['مفيش تصحيح أثناء الفحص — كمّل بسرعة بديهتك.', 'No feedback during the test — answer as you see it.'],
    'test.snellen': ['سنيلين', 'Snellen'],
    'test.logmar': ['لوجمار', 'logMAR'],
    'test.lines': ['سطور', 'lines'],
    'test.line': ['سطر', 'line'],
    'test.smallestLine': [
      'أصغر سطر يمكن عرضه على الشاشة دي من المسافة دي: {s}.',
      'The smallest line this screen can show at this distance: {s}.'
    ],
    'test.tooSmall': [
      'السطر ده أصغر من إن الشاشة تعرضه بشكل موثوق، فمش بنعرضه.',
      'That line is too small for this screen to render reliably, so it is not shown.'
    ],
    'test.resultAcuity': ['حدّة النظر التقديرية', 'Estimated acuity'],
    'test.bestLine': ['أفضل سطر عدّى', 'Best line passed'],
    'test.trials': ['محاولات', 'trials'],
    'test.passRule': [
      'بينجح السطر لو جاوبت صح ٣ من ٥. بالصدفة وحدها النجاح ممكن في حدود ١٠٪، فالنتيجة تقدير.',
      'A line passes with 3 of 5 correct. Chance alone can pass a line about 10% of the time, so this is an estimate.'
    ],
    'test.contrastQ': ['شايف الخطوط؟ اتجاهها إيه؟', 'Can you see the grating? Which way does it run?'],
    'test.vertical': ['رأسي', 'Vertical'],
    'test.horizontal': ['أفقي', 'Horizontal'],
    'test.cannotSee': ['مش شايف حاجة', 'I can’t see it'],
    'test.freq': ['التردد', 'Spatial frequency'],
    'test.cpd': ['دورة/درجة', 'cycles/deg'],
    'test.threshold': ['أقل تباين تشوفه', 'Lowest contrast seen'],
    'test.contrastResult': ['حساسية التباين التقديرية', 'Estimated contrast sensitivity'],
    'test.contrastCaveat': [
      'دقة عرض التباين بتعتمد على الشاشة وإضاءة الغرفة. النتيجة للمتابعة النسبية مش للمقارنة بجدول طبي.',
      'Contrast rendering depends on your screen and room light. Use the result for relative tracking, not for comparison with a clinical table.'
    ],
    'test.astigQ': ['بصّ في النص. أي اتجاه من الخطوط باين أغمق أو أوضح؟', 'Look at the centre. Which direction of lines looks darkest or sharpest?'],
    'test.astigNone': ['كلهم زي بعض', 'They all look the same'],
    'test.astigAxis': ['الاتجاه اللي اتقال', 'Reported axis'],
    'test.astigResult': ['اتجاه الاستجماتيزم التقديري', 'Estimated astigmatism axis'],
    'test.astigCaveat': [
      'ده انطباع بصري مش قياس. اتجاه الاستجماتيزم الحقيقي ودرجته بيقيسهم جهاز عند طبيب العيون.',
      'This is a subjective impression, not a measurement. The real axis and power are measured with an instrument by an eye doctor.'
    ],
    'test.amslerSteps': [
      'البس نضارتك لو بتستخدمها. اقفل عين واحدة. قرّب الشاشة ٣٥–٤٠ سم. بصّ في النقطة اللي في النص ومتحركش عينك. لاحظ الخطوط حوالين النقطة.',
      'Wear your glasses if you use them. Cover one eye. Hold the screen 35–40 cm away. Look at the centre dot and keep your eye still. Notice the lines around the dot.'
    ],
    'test.amslerMark': ['دوس على أي مكان الخطوط فيه مايلة أو ناقصة أو غامق', 'Tap any area where lines look wavy, missing or dark'],
    'test.amslerQ1': ['في خطوط مايلة أو مكسورة؟', 'Are any lines wavy or broken?'],
    'test.amslerQ2': ['في مربعات ناقصة أو بقع غامقة؟', 'Are any squares missing or dark patches present?'],
    'test.amslerQ3': ['في ضباب أو تشويش حوالين النقطة؟', 'Is there blur or distortion around the dot?'],
    'test.amslerClean': ['مفيش تغيير اتقال في المجال المركزي.', 'No change reported in the central field.'],
    'test.amslerPositive': [
      'في تغيير اتقال في الشبكة. التغيير في المجال المركزي محتاج مراجعة طبيب عيون بسرعة، ولو حصل فجأة يبقى طوارئ.',
      'A change was reported on the grid. A change in the central field needs a prompt eye examination, and if it came on suddenly it is an emergency.'
    ],
    'test.amslerMarked': ['مناطق معلّمة', 'areas marked'],
    'test.amslerScaled': ['الشبكة معروضة بمقاس {s} سم بدل ١٠ سم لأن الشاشة أصغر — ده بيقلل دقة الفحص.', 'The grid is shown at {s} cm instead of 10 cm because the screen is smaller, which lowers the accuracy of the check.'],
    'test.colourQ': ['الشكل المخفي في النقاط إيه؟', 'What shape is hidden in the dots?'],
    'test.colourPlate': ['لوحة {n} من {total}', 'Plate {n} of {total}'],
    'test.shape.circle': ['دايرة', 'Circle'],
    'test.shape.square': ['مربع', 'Square'],
    'test.shape.triangle': ['مثلث', 'Triangle'],
    'test.shape.cross': ['صليب', 'Cross'],
    'test.shape.star': ['نجمة', 'Star'],
    'test.colourResult': ['رؤية الألوان التقديرية', 'Estimated colour vision'],
    'test.colourScore': ['{n} من {total} صح', '{n} of {total} correct'],
    'test.colourControlFail': [
      'لوحة التحكم (واضحة جداً) اتغلطت فيها، فالنتيجة مش موثوقة: راجع إضاءة الشاشة وسطوعها وجرّب تاني.',
      'The control plate (very high contrast) was missed, so the result is not reliable: check screen brightness and lighting, then try again.'
    ],
    'test.colourRedGreen': [
      'في صعوبة في تمييز الأحمر/الأخضر في اللوحات. ده مؤشر مبدئي مش تشخيص — أكّده باختبار مطبوع أو عند طبيب عيون.',
      'Red-green plates were hard to read. That is an indicator, not a diagnosis — confirm with a printed test or an eye doctor.'
    ],
    'test.colourBlueYellow': [
      'في صعوبة في تمييز الأزرق/الأصفر. نادر، ومحتاج تأكيد عند طبيب عيون.',
      'Blue-yellow plates were hard to read. This is uncommon and needs confirmation by an eye doctor.'
    ],
    'test.colourOk': ['مفيش صعوبة واضحة في اللوحات دي.', 'No clear difficulty on these plates.'],
    'test.colourCaveat': [
      'دقة الألوان بتختلف بين الشاشات، واللوحات دي مش لوحات إيشيهارا الأصلية. النتيجة مؤشر مبدئي فقط.',
      'Colour rendering differs between screens, and these are not the original Ishihara plates. This is a rough indicator only.'
    ],

    /* ---------------- النظارة — glasses ---------------- */
    'gl.title': ['النظارة والمقاس', 'Glasses and prescription'],
    'gl.why': [
      'سجّل مقاس نضارتك هنا عشان يبقى مرجع، وقيس قوة العدسة بطريقة تقديرية بسيطة.',
      'Record your prescription here as a reference, and estimate a lens power with a simple rough method.'
    ],
    'gl.prescription': ['مقاس النظارة', 'Your prescription'],
    'gl.sph': ['الكرة (SPH)', 'Sphere (SPH)'],
    'gl.cyl': ['الأسطوانة (CYL)', 'Cylinder (CYL)'],
    'gl.axis': ['المحور (AXIS)', 'Axis'],
    'gl.add': ['الإضافة (ADD)', 'Add (ADD)'],
    'gl.pd': ['المسافة بين الحدقتين (PD)', 'Pupillary distance (PD)'],
    'gl.od': ['العين اليمين (OD)', 'Right eye (OD)'],
    'gl.os': ['العين الشمال (OS)', 'Left eye (OS)'],
    'gl.recordDate': ['تاريخ المقاس', 'Prescription date'],
    'gl.source': ['المصدر', 'Source'],
    'gl.addPrescription': ['أضف مقاس', 'Add prescription'],
    'gl.savedPrescriptions': ['المقاسات المحفوظة', 'Saved prescriptions'],
    'gl.latest': ['الأحدث', 'Latest'],
    'gl.noPrescription': ['مفيش مقاس مسجل.', 'No prescription recorded.'],
    'gl.deletePrescription': ['حذف المقاس', 'Delete prescription'],
    'gl.prescriptionNote': [
      'المقاس اللي بتكتبه هنا مرجع شخصي بس. التطبيق مش بيقيس انكسار ومش بيصدر وصفة.',
      'The prescription you type here is a personal reference only. The app does not measure refraction and does not issue a prescription.'
    ],
    'gl.lensTitle': ['تقدير قوة العدسة', 'Rough lens power estimate'],
    'gl.lensWhat': [
      'طريقة تقريبية بقوة العدسة: بتحط العدسة بين الشاشة وعينك وتبعّدها لحد ما النمط يبان أوضح، والمسافة دي بتديك قوة العدسة بالسالب ديوبتر.',
      'A rough lens-over-screen method: hold the lens between the screen and your eye, move it away until the pattern looks sharpest, and that distance gives an approximate power in dioptres.'
    ],
    'gl.lensSteps': [
      '١. شيل نضارتك. ٢. امسك العدسة على الشاشة بالظبط. ٣. بصّ من خلالها على النمط وسيب عينك مرتاحة. ٤. بعّد العدسة عن الشاشة ببطء لحد ما النمط يبقى أوضح ما يمكن. ٥. قيس المسافة من الشاشة للعدسة.',
      '1. Take your glasses off. 2. Hold the lens flat against the screen. 3. Look through it at the pattern and keep your eye relaxed. 4. Move the lens slowly away from the screen until the pattern is sharpest. 5. Measure the distance from the screen to the lens.'
    ],
    'gl.lensPattern': ['نمط التركيز', 'Focus pattern'],
    'gl.lensDistance': ['المسافة من الشاشة للعدسة', 'Distance from screen to lens'],
    'gl.lensPower': ['قوة العدسة التقديرية', 'Estimated lens power'],
    'gl.lensPlusOnly': [
      'الطريقة دي بتشتغل مع العدسات المجمّعة (الموجبة). العدسات المفرّقة (السلبية) مش بتتقاس كده لأن صورتها وهمية.',
      'This works with converging (plus) lenses. Diverging (minus) lenses cannot be measured this way because their image is virtual.'
    ],
    'gl.lensCaveat': [
      'الرقم ده تقدير من مسافة بؤرية (تقريب عدسة رقيقة، وعين مرتاحة). مش قراءة جهاز لينسميتر، وممكن يفرق ربع ديوبتر أو أكتر.',
      'This is an estimate from a focal distance (thin-lens approximation, relaxed eye). It is not a lensmeter reading and can be off by a quarter dioptre or more.'
    ],
    'gl.lensTrials': ['محاولات', 'Trials'],
    'gl.lensAverage': ['المتوسط', 'Average'],
    'gl.lensAddTrial': ['أضف محاولة', 'Add a trial'],
    'gl.lensClear': ['مسح المحاولات', 'Clear trials'],
    'gl.lensSave': ['احفظ التقدير في السجل', 'Save estimate to the log'],
    'gl.lensVsRecorded': ['مقارنة بالمقاس المسجل', 'Against your recorded prescription'],
    'gl.lensVsValue': [
      'التقدير {e} ديوبتر، والمقاس المسجل للعين دي {r} ديوبتر. الفرق {d} ديوبتر — تقديري.',
      'Estimate {e} D, recorded for this eye {r} D. Difference {d} D — approximate.'
    ],
    'gl.lensNoRecorded': ['مفيش مقاس مسجل للعين دي للمقارنة.', 'No recorded prescription for this eye to compare with.'],
    'gl.lensWhichEye': ['العدسة بتاعة أي عين؟', 'Which eye is this lens for?'],

    /* ---------------- التمارين — exercises ---------------- */
    'ex.title': ['تمارين العين', 'Eye exercises'],
    'ex.why': [
      'جلسات قصيرة منظّمة للراحة والتحمّل. مش علاج ومش بتحسّن النظر — بس بتقلل إجهاد الشاشة.',
      'Short guided sessions for comfort and stamina. Not a treatment and not a way to improve eyesight — they ease screen fatigue.'
    ],
    'ex.purpose': ['الهدف', 'Purpose'],
    'ex.howTo': ['إزاي تعمله', 'How to do it'],
    'ex.duration': ['المدة', 'Duration'],
    'ex.session': ['جلسة', 'Session'],
    'ex.startSession': ['ابدأ الجلسة', 'Start session'],
    'ex.endSession': ['أنهِ الجلسة', 'End session'],
    'ex.completed': ['خلصت الجلسة', 'Session complete'],
    'ex.completedBody': [
      'تمام. الجلسة اتحفظت في السجل. خد نفس عميق وارجع لشغلك.',
      'Done. The session is saved in your log. Take a slow breath and go back to what you were doing.'
    ],
    'ex.partial': ['اتوقفت قبل الآخر', 'Stopped early'],
    'ex.savedSession': ['جلسة اتحفظت: {name}', 'Session saved: {name}'],
    'ex.paused': ['متوقف مؤقتاً', 'Paused'],
    'ex.reps': ['تكرارات', 'reps'],
    'ex.cycle': ['دورة {n} من {total}', 'Cycle {n} of {total}'],
    'ex.nearfar.name': ['التركيز القريب والبعيد', 'Near-far focusing'],
    'ex.nearfar.purpose': ['راحة لعضلة التركيز الداخلي بعد شغل قريب طويل.', 'Relief for the focusing muscle after long close work.'],
    'ex.nearfar.steps': [
      'بصّ على النقطة اللي على الشاشة (قريبة) ١٠ ثواني. بعدها بصّ على أبعد حاجة تقدر تشوفها في الأوضة أو من الشباك ١٠ ثواني. كرّر.',
      'Look at the dot on the screen (near) for 10 seconds. Then look at the farthest thing you can see across the room or out of a window for 10 seconds. Repeat.'
    ],
    'ex.nearfar.near': ['اقرب نقطة — بصّ عليها وخلّيها واضحة', 'Near target — keep it sharp'],
    'ex.nearfar.far': ['أبعد حاجة — سيب عينك ترتاح عليها', 'Far target — let your eyes rest on it'],
    'ex.pursuit.name': ['التتبع الأملس', 'Smooth pursuit'],
    'ex.pursuit.purpose': ['تمرين على متابعة الأجسام المتحركة بسلاسة، وده اللي بتعمله عينك وانت بتقرأ أو بتسوق.', 'Practice following moving things smoothly, which your eyes do while reading or driving.'],
    'ex.pursuit.steps': [
      'تابع النقطة بعينك بس من غير ما تحرّك راسك. خليها تتحرك بسلاسة. لو حسّيت بدوخة وقّف.',
      'Follow the dot with your eyes only, keep your head still. Let it move smoothly. Stop if you feel dizzy.'
    ],
    'ex.pursuit.speed': ['السرعة', 'Speed'],
    'ex.pursuit.slow': ['هادية', 'Slow'],
    'ex.pursuit.normal': ['عادية', 'Normal'],
    'ex.saccade.name': ['الانتقالات السريعة', 'Saccades'],
    'ex.saccade.purpose': ['تمرين على تنقّل العين السريع بين نقطتين، زي القراءة سطر سطر.', 'Practice quick eye jumps between two points, like reading line to line.'],
    'ex.saccade.steps': [
      'بصّ على النقطة اللي ظاهرة. لما تنتقل، انقل عينك عليها بسرعة من غير ما تحرّك راسك. خليك مرتاح.',
      'Look at the dot shown. When it jumps, move your eyes to it quickly without turning your head. Stay relaxed.'
    ],
    'ex.saccade.jumps': ['انتقالات', 'jumps'],
    'ex.convergence.name': ['التقارب', 'Convergence'],
    'ex.convergence.purpose': ['تمرين على تقارب العينين على هدف قريب، وده اللي بيشتغل وانت بتقرأ على الموبايل.', 'Practice both eyes turning in on a near target, which is what happens when you read on a phone.'],
    'ex.convergence.steps': [
      'امسك صباعك أو قلم على بعد ٤٠ سم. قرّبه ببطء من أنفك لحد ما تشوفه مزدوج، ارجع شوية وخليه مفرد ٣ ثواني، وبعّده تاني. كرّر.',
      'Hold a finger or a pen 40 cm away. Bring it slowly toward your nose until it doubles, move it back until it is single again, hold 3 seconds, then move it away. Repeat.'
    ],
    'ex.convergence.fallback': [
      'نسخة الشاشة: الهدف بيكبر كأنه بيقرب. سيب نظرك عليه وخليه مفرد. النسخة بالصباع أدق.',
      'Screen version: the target grows as if it is coming closer. Keep it single. The finger version is more accurate.'
    ],
    'ex.convergence.hold': ['خليه مفرد', 'Keep it single'],
    'ex.blink.name': ['الرمش الكامل', 'Full blinking'],
    'ex.blink.purpose': ['الرمش الكامل بيرطّب سطح العين، وده اللي بيقل لما بنبصّ على شاشة.', 'A full blink re-wets the surface of the eye, which happens less when you stare at a screen.'],
    'ex.blink.steps': [
      'اقفل عينك براحة لمدة ٢ ثانية، وبعدها افتح. كرّر ٢٠ مرة. مش بتضغط ولا بتعصر.',
      'Close your eyes gently for 2 seconds, then open. Repeat 20 times. Do not squeeze.'
    ],
    'ex.blink.count': ['رمشة {n} من {total}', 'Blink {n} of {total}'],
    'ex.blink.close': ['اقفل براحة', 'Close gently'],
    'ex.blink.open': ['افتح', 'Open'],
    'ex.break2020.name': ['٢٠-٢٠-٢٠', '20-20-20 break'],
    'ex.break2020.purpose': ['كل ٢٠ دقيقة شغل قريب، بصّ على حاجة بعيدة ٢٠ ثانية.', 'Every 20 minutes of close work, look at something far for 20 seconds.'],
    'ex.break2020.steps': [
      'شغّل المؤقت وكمّل شغلك. لما يخلص، بصّ على حاجة على بعد ٦ متر تقريباً ٢٠ ثانية.',
      'Start the timer and carry on working. When it ends, look at something about 6 metres away for 20 seconds.'
    ],
    'ex.break2020.start': ['ابدأ مؤقت ٢٠ دقيقة', 'Start a 20-minute timer'],
    'ex.break2020.breakNow': ['خد استراحة دلوقتي', 'Take a break now'],
    'ex.break2020.remaining': ['فاضل {t}', '{t} left'],
    'ex.break2020.lookAway': ['بصّ على حاجة بعيدة ٢٠ ثانية', 'Look far away for 20 seconds'],
    'ex.break2020.running': ['المؤقت شغال', 'Timer running'],
    'ex.break2020.done': ['خلصت الاستراحة. تمام.', 'Break done. Good.'],
    'ex.plan.title': ['الخطة الأسبوعية', 'Weekly plan'],
    'ex.plan.intro': [
      'خطة بسيطة: ٥ أيام في الأسبوع، جلسة قصيرة كل يوم. اليوم اللي مش قادر عليه سيبه — مش مطلوب منك تلتزم بكل يوم.',
      'A simple plan: five days a week, one short session a day. Skip a day when you cannot do it — there is no streak to protect.'
    ],
    'ex.plan.startToday': ['ابدأ خطة النهاردة', 'Start today’s plan'],
    'ex.plan.todayDone': ['خطة النهاردة خلصت', 'Today’s plan is done'],
    'ex.plan.rest': ['يوم راحة', 'Rest day'],
    'ex.plan.minutes': ['حوالي {n} دقيقة', 'about {n} min'],
    'ex.plan.weekDone': ['جلسات الأسبوع: {n}', 'Sessions this week: {n}'],
    'ex.plan.noPressure': [
      'الخطة مش اختبار ومفيش نتيجة. لو حسّيت بأي إزعاج، وقّف.',
      'The plan is not a test and has no score. If anything feels uncomfortable, stop.'
    ],

    /* ---------------- السجل — log ---------------- */
    'log.title': ['السجل والتقدّم', 'Log and progress'],
    'log.measurements': ['القياسات', 'Measurements'],
    'log.sessions': ['الجلسات', 'Sessions'],
    'log.trends': ['الاتجاهات', 'Trends'],
    'log.emptyMeasure': ['مفيش قياسات محفوظة لسه. ابدأ من صفحة الفحص.', 'No measurements saved yet. Start from the Tests page.'],
    'log.emptySessions': ['مفيش جلسات محفوظة لسه. ابدأ من صفحة التمارين.', 'No sessions saved yet. Start from the Exercises page.'],
    'log.filterTest': ['الاختبار', 'Test'],
    'log.filterMode': ['الوضع', 'Mode'],
    'log.all': ['الكل', 'All'],
    'log.exportJson': ['تصدير نسخة كاملة (JSON)', 'Export everything (JSON)'],
    'log.exportCsv': ['تصدير القياسات (CSV)', 'Export measurements (CSV)'],
    'log.importJson': ['استيراد نسخة (JSON)', 'Import a backup (JSON)'],
    'log.clear': ['مسح كل البيانات', 'Erase all data'],
    'log.clearConfirm': [
      'ده هيمسح كل القياسات والجلسات والمقاس من الجهاز. مفيش رجوع إلا لو عندك نسخة مصدّرة. متأكد؟',
      'This erases every measurement, session and prescription on this device. There is no undo unless you exported a backup. Are you sure?'
    ],
    'log.importConfirm': [
      'الاستيراد هيدمج بيانات النسخة مع اللي عندك. متأكد؟',
      'Importing merges the backup into what you already have. Continue?'
    ],
    'log.imported': ['اتضمّن {n} عنصر جديد', 'Merged {n} new items'],
    'log.trendAcuity': ['حدّة النظر (لوجمار، الأقل أحسن)', 'Acuity (logMAR, lower is better)'],
    'log.trendContrast': ['أقل تباين مرئي (٪، الأقل أحسن)', 'Contrast threshold (%, lower is better)'],
    'log.trendSessions': ['جلسات التمارين أسبوعياً', 'Exercise sessions per week'],
    'log.trendEmpty': ['محتاج قياسين على الأقل في نفس الوضع عشان يظهر خط.', 'Needs at least two measurements in the same mode to draw a line.'],
    'log.modeSeries': ['الخطوط منفصلة لكل وضع', 'Each mode is a separate series'],
    'log.eyeSeries': ['العين', 'Eye'],
    'log.exported': ['تم التصدير', 'Exported'],
    'log.storageNote': [
      'كل حاجة محفوظة على الجهاز ده بس، جوّه المتصفح. مفيش سيرفر ومفيش حساب.',
      'Everything is stored only on this device, inside this browser. No server, no account.'
    ],
    'log.week': ['أسبوع', 'week'],
    'log.saved': ['محفوظ', 'saved'],

    /* ---------------- الإعدادات — settings ---------------- */
    'set.title': ['الإعدادات', 'Settings'],
    'set.language': ['اللغة', 'Language'],
    'set.defaultLang': ['اللغة الافتراضية', 'Default language'],
    'set.theme': ['المظهر', 'Appearance'],
    'set.light': ['فاتح', 'Light'],
    'set.dark': ['داكن', 'Dark'],
    'set.reduceMotion': ['تقليل الحركة', 'Reduce motion'],
    'set.reduceMotionHelp': [
      'بيقلل الحركة المستمرة في التمارين وبيحوّلها لخطوات ثابتة. مفيد لو عندك حساسية للضوء أو الوميض.',
      'Turns continuous motion in the exercises into steady steps. Useful if you are sensitive to light or flicker.'
    ],
    'set.distance': ['مسافة الفحص الافتراضية', 'Default test distance'],
    'set.optotype': ['شكل الرمز', 'Optotype'],
    'set.tumblingE': ['حرف E متحرك', 'Tumbling E'],
    'set.landoltC': ['حلقة لاندولت C', 'Landolt C'],
    'set.data': ['البيانات', 'Data'],
    'set.about': ['عن التطبيق', 'About'],
    'set.offline': ['بيشتغل بدون إنترنت', 'Works offline'],
    'set.offlineBody': [
      'التطبيق ملف واحد جوه المتصفح. مفيش أي اتصال بالشبكة، ومفيش تتبع.',
      'The app is a single file running in your browser. It makes no network requests and does not track anything.'
    ],
    'set.reset': ['مسح البيانات', 'Erase data'],
    'set.saved': ['اتحفظت الإعدادات', 'Settings saved'],
    'set.calibration': ['المعايرة', 'Calibration'],
    'set.calibrated': ['معايرة محفوظة', 'Calibration saved'],
    'set.notCalibrated': ['مش معاير', 'Not calibrated'],
    'set.version': ['الإصدار {v}', 'Version {v}'],
    'set.built': ['آخر تحديث: {d}', 'Last build: {d}'],
    'set.health': ['الصدق الصحي', 'Health honesty'],

    /* ---------------- أخطاء — errors ---------------- */
    'err.title': ['حصل خطأ', 'Something went wrong'],
    'err.body': ['حاول تحدّث الصفحة. لو المشكلة فضلت، البيانات المحفوظة مش هتضيع.', 'Try reloading the page. Saved data is not affected.'],
    'err.storage': [
      'المتصفح مش بيسمح بالحفظ على الجهاز (وضع خاص مثلاً). القياسات مش هتتحفظ.',
      'The browser is not allowing local storage (private mode, for example). Measurements will not be saved.'
    ]
  };

  var lang = 'ar';

  function t(key, vars) {
    var pair = DICT[key];
    var s = pair ? (lang === 'ar' ? pair[0] : pair[1]) : key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split('{' + k + '}').join(String(vars[k]));
      });
    }
    return s;
  }

  function setLang(next) {
    lang = next === 'en' ? 'en' : 'ar';
    var html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('app.short');
  }

  /* أرقام عربية/لاتينية حسب اللغة — numerals per language */
  function num(n, digits) {
    var s = (digits === undefined ? n : Number(n).toFixed(digits));
    if (lang === 'ar') {
      // أرقام لاتينية مقروءة (شائعة في مصر) — Latin digits are the norm in Egypt
      return String(s);
    }
    return String(s);
  }

  function date(ts) {
    try {
      return new Date(ts).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
        year: 'numeric', month: 'short', day: 'numeric'
      });
    } catch (e) { return new Date(ts).toDateString(); }
  }

  function dateTime(ts) {
    try {
      return new Date(ts).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) { return new Date(ts).toISOString(); }
  }

  NZ.i18n = {
    t: t, setLang: setLang, get lang() { return lang; }, dict: DICT,
    num: num, date: date, dateTime: dateTime
  };
})(window.NZ = window.NZ || {});
