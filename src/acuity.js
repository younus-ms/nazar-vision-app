/* =============================================================================
   نظر | Nazar — اختبار حدّة النظر (visual acuity: tumbling E / Landolt C)
   الطريقة: رمز بمقاس محسوب من المسافة، ٥ محاولات لكل سطر، النجاح ٣ من ٥.
   Method: optotype sized from the viewing distance, 5 trials per line, pass = 3/5.
   ============================================================================= */
(function (NZ) {
  'use strict';

  var t = NZ.t, util = NZ.util, ui = NZ.ui, store = NZ.store, router = NZ.router, optics = NZ.optics;

  /* سطور الاختبار باللوجمار — logMAR levels (1.0 = 6/60, 0.0 = 6/6) */
  var LEVELS = [1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0.0, -0.1, -0.2];
  var TRIALS_PER_LEVEL = 5;
  var PASS_NEEDED = 3;

  /* اتجاهات الرمز: 0 = لليمين، 1 = فوق، 2 = شمال، 3 = تحت — gap directions */
  var DIRS = ['right', 'up', 'left', 'down'];

  /* رسم رمز E متحرك أو حلقة لاندولت — draw one optotype on a canvas */
  function drawOptotype(ctx, sizePx, dirIndex, kind) {
    var size = sizePx;
    ctx.save();
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = '#000';
    ctx.strokeStyle = '#000';
    ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2);
    /* دوران الرمز حسب الاتجاه — rotate so the gap faces the chosen direction */
    var angle = { right: 0, up: -Math.PI / 2, left: Math.PI, down: Math.PI / 2 }[DIRS[dirIndex]];
    ctx.rotate(angle);

    if (kind === 'C') {
      /* حلقة لاندولت: سمك = ١/٥ القطر، فتحة = ١/٥ — Landolt C ring with a 1/5 gap */
      var stroke = size / 5;
      var r = (size - stroke) / 2;
      var gap = Math.PI / 2.5;               // فتحة ٧٢ درجة ≈ ١/٥ المحيط
      ctx.lineWidth = stroke;
      ctx.beginPath();
      ctx.arc(0, 0, r, gap / 2, Math.PI * 2 - gap / 2);
      ctx.stroke();
    } else {
      /* حرف E: شبكة ٥×٥، سمك الوحدة = ١/٥ — tumbling E on a 5x5 grid */
      var u = size / 5;
      var x0 = -size / 2, y0 = -size / 2;
      /* العمود الرأسي — vertical stem */
      ctx.fillRect(x0, y0, u, size);
      /* الثلاثة أذرع — three horizontal arms (middle one is shorter) */
      ctx.fillRect(x0, y0, size, u);
      ctx.fillRect(x0, y0 + u * 2, u * 4, u);
      ctx.fillRect(x0, y0 + u * 4, size, u);
    }
    ctx.restore();
  }

  /* هل السطر قابل للعرض بشكل موثوق؟ — is this line renderable on this screen? */
  function renderable(logmar, distanceCm, maxCssPx) {
    var ppmm = optics.ppmm();
    if (!ppmm) return false;
    var mm = optics.optotypeMm(logmar, distanceCm);
    var css = mm * ppmm;
    var dev = css * (window.devicePixelRatio || 1);
    if (dev < 10) return false;              // أقل من ٢ بكسل لكل سمكة — below 2 device px per stroke
    if (css > maxCssPx) return false;        // أكبر من الشاشة — larger than the stage
    return true;
  }

  function acuityView(root, param) {
    if (!NZ.calib.ensure()) return;

    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('test.acuity.name'), t('test.acuity.desc'), ui.backBtn('tests')));
    wrap.appendChild(ui.honestLine());

    var host = util.el('div', { style: { marginTop: '.8rem' } });
    wrap.appendChild(host);
    root.appendChild(wrap);

    /* شاشة الإعداد — setup screen */
    function showSetup() {
      util.clear(host);
      host.appendChild(NZ.setup.card({
        title: t('test.setup'),
        intro: t('test.acuity.desc'),
        onStart: runTest
      }));
      host.appendChild(util.el('div', { style: { marginTop: '.8rem' } }, [
        ui.notice('warn', null, t('test.passRule'))
      ]));
    }

    /* تشغيل الاختبار — run the test */
    function runTest(cfg) {
      var kind = store.state.settings.optotype === 'C' ? 'C' : 'E';
      var ppmm = optics.ppmm();

      util.clear(host);
      var stage = util.el('div', { class: 'stage' });
      var canvas = util.el('canvas', { width: '300', height: '300', 'aria-label': t('test.acuity.name') });
      stage.appendChild(canvas);
      host.appendChild(stage);

      var info = util.el('div', { class: 'testbar', style: { marginTop: '.6rem' } });
      host.appendChild(info);

      var pad = util.el('div', { class: 'pad' });
      var buttons = {};
      [['up', '↑', 1], ['left', '←', 2], ['right', '→', 0], ['down', '↓', 3]].forEach(function (b) {
        var btn = util.el('button', {
          class: 'btn ' + b[0], type: 'button', text: b[1],
          'aria-label': t('test.' + b[0]),
          onclick: function () { answer(b[2]); }
        });
        buttons[b[0]] = btn;
        pad.appendChild(btn);
      });
      pad.appendChild(util.el('div', { class: 'mid', text: t('test.whichWay') }));
      host.appendChild(pad);

      var foot = util.el('div', { class: 'muted xs center', text: t('test.noFeedback') });
      host.appendChild(foot);

      /* حجم المسرح المتاح — available stage size */
      function maxCss() {
        var w = stage.clientWidth - 24;
        var h = Math.min(window.innerHeight * 0.42, 420);
        return Math.max(24, Math.min(w, h));
      }

      var levels = LEVELS.filter(function (l) { return renderable(l, cfg.distanceCm, maxCss()); });
      if (!levels.length) {
        util.clear(host);
        host.appendChild(ui.notice('warn', t('cal.outOfRange'),
          t('test.smallestLine', { s: '—' })));
        return;
      }

      var state = {
        cfg: cfg, kind: kind, levels: levels,
        phase: 'practice', practiceLeft: 2,
        levelIdx: null, correct: 0, trials: 0,
        bestPassed: null, dir: 0, lastCorrect: null, log: []
      };

      /* نبدأ من سطر متوسط ثم نتوسّع — start mid-chart, then adapt */
      var startLog = 0.5;
      var startIdx = 0, bestDiff = 99;
      levels.forEach(function (l, i) {
        var d = Math.abs(l - startLog);
        if (d < bestDiff) { bestDiff = d; startIdx = i; }
      });
      state.levelIdx = startIdx;

      function currentLog() { return state.levels[state.levelIdx]; }

      function paint() {
        var sizeCss = optics.optotypeMm(currentLog(), cfg.distanceCm) * ppmm;
        var dpr = window.devicePixelRatio || 1;
        var side = Math.ceil(sizeCss * 1.6 * dpr);
        canvas.width = side; canvas.height = side;
        canvas.style.width = (side / dpr) + 'px';
        canvas.style.height = (side / dpr) + 'px';
        var ctx = canvas.getContext('2d');
        drawOptotype(ctx, sizeCss * dpr, state.dir, state.kind);

        util.clear(info);
        var chipMode = ui.modeChip(cfg.correction);
        info.appendChild(util.el('div', { class: 'row' }, [
          chipMode,
          util.el('span', { class: 'chip', text: t('c.eye') + ': ' + t('c.' + cfg.eye) }),
          util.el('span', { class: 'chip', text: t('c.distance') + ': ' + cfg.distanceCm + ' ' + t('c.cm') })
        ]));
        var line = state.phase === 'practice'
          ? t('test.practiceFirst')
          : t('test.trial', { n: state.trials + 1, total: TRIALS_PER_LEVEL }) + ' · ' +
            t('test.snellen') + ' ' + optics.snellenLabel(currentLog());
        info.appendChild(util.el('div', { class: 'small muted', text: line }));
        foot.textContent = state.phase === 'practice' ? t('test.practiceFirst') : t('test.noFeedback');
      }

      function nextDir() {
        state.dir = Math.floor(Math.random() * 4);
        paint();
      }

      function answer(dirIndex) {
        var correct = dirIndex === state.dir;
        state.lastCorrect = correct;

        if (state.phase === 'practice') {
          /* تدريب: نعطي تصحيح — practice gives feedback */
          buttons[DIRS[dirIndex]].classList.add(correct ? 'correct' : 'wrong');
          setTimeout(function () {
            Object.keys(buttons).forEach(function (k) {
              buttons[k].classList.remove('correct', 'wrong');
            });
            state.practiceLeft--;
            if (state.practiceLeft <= 0) { state.phase = 'test'; }
            nextDir();
          }, correct ? 320 : 700);
          return;
        }

        state.trials++;
        if (correct) state.correct++;
        state.log.push({ logmar: currentLog(), correct: correct });

        if (state.trials >= TRIALS_PER_LEVEL) {
          var passed = state.correct >= PASS_NEEDED;
          if (passed) {
            state.bestPassed = currentLog();
            if (state.levelIdx < state.levels.length - 1) {
              state.levelIdx++;
              state.trials = 0; state.correct = 0;
              nextDir();
            } else {
              finish();
            }
          } else if (state.levelIdx > 0) {
            /* فشل: لو كان ده أول سطر، نكبر؛ لو كان بعد نجاح، نوقف — adapt */
            if (state.bestPassed === null) {
              state.levelIdx--;
              state.trials = 0; state.correct = 0;
              nextDir();
            } else {
              finish();
            }
          } else {
            finish();
          }
          return;
        }
        nextDir();
      }

      function finish() {
        var logmar = state.bestPassed;
        var below = false;
        if (logmar === null) {
          /* ما نجحش حتى أكبر سطر — worse than the largest line shown */
          logmar = Math.min(1.3, state.levels[0] + 0.1);
          below = true;
        }
        var value = {
          logmar: logmar,
          snellen: optics.snellenLabel(logmar),
          optotype: state.kind,
          trials: state.log.length,
          correct: state.log.filter(function (x) { return x.correct; }).length,
          belowRange: below,
          startLevel: state.levels[0],
          smallestShown: state.levels[state.levels.length - 1]
        };
        var m = store.addMeasurement({
          type: 'acuity', correction: cfg.correction, eye: cfg.eye,
          distanceCm: cfg.distanceCm, ppmm: ppmm, value: value,
          stale: NZ.calib.status() === 'stale'
        });
        showResult(m);
      }

      /* لوحة المفاتيح — keyboard arrows */
      function onKey(e) {
        var map = { ArrowUp: 1, ArrowLeft: 2, ArrowRight: 0, ArrowDown: 3 };
        if (map[e.key] !== undefined) { e.preventDefault(); answer(map[e.key]); }
      }
      document.addEventListener('keydown', onKey);

      nextDir();
      /* تنظيف المستمع عند تغيير الصفحة — remove listener on route change */
      var observer = setInterval(function () {
        if (!document.body.contains(canvas)) {
          document.removeEventListener('keydown', onKey);
          clearInterval(observer);
        }
      }, 800);
    }

    /* نتيجة القياس — result screen */
    function showResult(m) {
      util.clear(host);
      var v = m.value;
      var card = util.el('div', { class: 'card pad-lg' });
      card.appendChild(util.el('h2', { text: t('test.resultAcuity') }));
      card.appendChild(util.el('div', { class: 'result-hero' }, [
        util.el('div', { class: 'big', text: v.snellen }),
        util.el('div', { class: 'small muted', text: 'logMAR ' + util.num(v.logmar, 1) + ' · ' + t('test.bestLine') })
      ]));
      var kv = util.el('dl', { class: 'kv', style: { marginTop: '.7rem' } });
      [
        [t('corr.label'), t(m.correction === 'glasses' ? 'corr.with' : 'corr.without')],
        [t('c.eye'), t('c.' + m.eye)],
        [t('c.distance'), m.distanceCm + ' ' + t('c.cm')],
        [t('test.trials'), v.trials + ' · ' + v.correct + ' ✓'],
        [t('c.date'), NZ.i18n.dateTime(m.date)]
      ].forEach(function (row) {
        kv.appendChild(util.el('dt', { text: row[0] }));
        kv.appendChild(util.el('dd', { text: row[1] }));
      });
      card.appendChild(kv);
      var cl = ui.calibLine(m); if (cl) card.appendChild(cl);
      if (v.belowRange) {
        card.appendChild(ui.notice('warn', null, t('test.smallestLine', { s: optics.snellenLabel(v.startLevel) })));
      }
      card.appendChild(ui.notice('info', t('honest.short'), t('honest.long')));
      card.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.5rem' }, text: t('test.passRule') }));

      host.appendChild(card);

      /* مقارنة بالوضع التاني — compare with the other mode */
      var other = store.oppositeMode('acuity', m.eye, m.correction, m.id);
      host.appendChild(util.el('div', { style: { marginTop: '.8rem' } }, [
        NZ.compare.render(host, m, other)
      ]));

      var actions = util.el('div', { class: 'row', style: { marginTop: '.8rem' } });
      actions.appendChild(util.el('button', {
        class: 'btn primary', type: 'button', text: t('corr.with') + ' / ' + t('corr.without') + ' — ' + t('c.tryAgain'),
        onclick: function () { showSetup(); }
      }));
      actions.appendChild(util.el('button', {
        class: 'btn', type: 'button', text: t('c.back'),
        onclick: function () { router.go('tests'); }
      }));
      actions.appendChild(util.el('button', {
        class: 'btn danger', type: 'button', text: t('c.delete'),
        onclick: function () {
          store.state.measurements = store.state.measurements.filter(function (x) { return x.id !== m.id; });
          store.save();
          ui.toast(t('c.deleted'));
          router.go('tests');
        }
      }));
      host.appendChild(actions);
      ui.toast(t('test.savedAs'));
    }

    showSetup();
  }

  NZ.router.register('test-acuity', acuityView);
  NZ.acuity = { LEVELS: LEVELS, drawOptotype: drawOptotype };
})(window.NZ = window.NZ || {});
