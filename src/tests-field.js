/* =============================================================================
   نظر | Nazar — شبكة أمسلر ورؤية الألوان
   Amsler grid (central field) + digital pseudo-isochromatic colour plates
   ============================================================================= */
(function (NZ) {
  'use strict';

  var t = NZ.t, util = NZ.util, ui = NZ.ui, store = NZ.store, router = NZ.router, optics = NZ.optics;

  /* ---------------------------------------------------------------------------
     أ) شبكة أمسلر — Amsler grid
     شبكة ١٠ سم × ١٠ سم، ٢٠×٢٠ مربع، نقطة مركزية. المستخدم بيعلّم أي منطقة مشوهة.
     A 10 cm x 10 cm grid with a centre dot; the user marks distorted areas.
     ------------------------------------------------------------------------- */
  function amslerView(root) {
    if (!NZ.calib.ensure()) return;

    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('test.amsler.name'), t('test.amsler.desc'), ui.backBtn('tests')));
    wrap.appendChild(ui.honestLine());
    var host = util.el('div', { style: { marginTop: '.8rem' } });
    wrap.appendChild(host);
    root.appendChild(wrap);
    setup();

    function setup() {
      util.clear(host);
      host.appendChild(NZ.setup.card({
        title: t('test.setup'),
        intro: t('test.amslerSteps'),
        onStart: run
      }));
      host.appendChild(util.el('div', { style: { marginTop: '.6rem' } }, [
        ui.notice('warn', null, t('test.amslerSteps'))
      ]));
    }

    function run(cfg) {
      var ppmm = optics.ppmm();
      util.clear(host);

      var marked = {};                 // خلايا معلّمة — marked cells keyed "r:c"
      var answers = { q1: null, q2: null, q3: null };

      var stage = util.el('div', { class: 'stage', style: { padding: '.5rem' } });
      var canvas = util.el('canvas', { width: '400', height: '400' });
      stage.appendChild(canvas);
      host.appendChild(stage);

      var cssMax = Math.min(stage.clientWidth - 16, window.innerHeight * 0.5, 440);
      var cssPx = Math.min(100 * ppmm, cssMax);      // ١٠٠ مم = ١٠ سم
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(cssPx * dpr);
      canvas.height = Math.round(cssPx * dpr);
      canvas.style.width = cssPx + 'px';
      canvas.style.height = cssPx + 'px';

      var N = 20;                                      // عدد المربعات في كل اتجاه

      function draw() {
        var ctx = canvas.getContext('2d');
        var W = canvas.width, H = canvas.height;
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#111';
        ctx.lineWidth = Math.max(1, dpr);
        for (var i = 0; i <= N; i++) {
          var p = (i / N) * W;
          ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, H); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(W, p); ctx.stroke();
        }
        /* المناطق المعلّمة — marked areas */
        ctx.fillStyle = 'rgba(180,30,40,.35)';
        var cell = W / N;
        Object.keys(marked).forEach(function (k) {
          var parts = k.split(':');
          var c = +parts[0], r = +parts[1];
          ctx.fillRect(c * cell, r * cell, cell, cell);
        });
        /* النقطة المركزية — fixation dot */
        ctx.fillStyle = '#b41e28';
        ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.max(3, 4 * dpr), 0, Math.PI * 2); ctx.fill();
      }

      canvas.addEventListener('click', function (e) {
        var rect = canvas.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width * N;
        var y = (e.clientY - rect.top) / rect.height * N;
        var c = Math.floor(x), r = Math.floor(y);
        if (c < 0 || r < 0 || c >= N || r >= N) return;
        var k = c + ':' + r;
        if (marked[k]) delete marked[k]; else marked[k] = true;
        draw();
        updateCount();
      });

      draw();

      var info = util.el('div', { class: 'testbar', style: { marginTop: '.6rem' } }, [
        util.el('div', { class: 'row' }, [
          ui.modeChip(cfg.correction),
          util.el('span', { class: 'chip', text: t('c.eye') + ': ' + t('c.' + cfg.eye) })
        ])
      ]);
      host.appendChild(info);
      host.appendChild(util.el('p', { class: 'small muted', style: { marginTop: '.4rem' }, text: t('test.amslerMark') }));
      /* لو الشبكة اتعرضت أصغر من ١٠ سم — note when the grid had to be scaled */
      if (cssPx / ppmm < 95) {
        host.appendChild(util.el('p', {
          class: 'chip warn', style: { marginTop: '.3rem' },
          text: t('test.amslerScaled', { s: Math.round(cssPx / ppmm) })
        }));
      }

      var count = util.el('div', { class: 'xs muted' });
      host.appendChild(count);
      function updateCount() {
        count.textContent = Object.keys(marked).length + ' ' + t('test.amslerMarked');
      }
      updateCount();

      /* ثلاثة أسئلة — three yes/no questions */
      var qbox = util.el('div', { class: 'stack', style: { marginTop: '.8rem' } });
      [['q1', 'test.amslerQ1'], ['q2', 'test.amslerQ2'], ['q3', 'test.amslerQ3']].forEach(function (q) {
        var row = util.el('div', { class: 'card tight' });
        row.appendChild(util.el('div', { class: 'small', text: t(q[1]), style: { marginBottom: '.4rem' } }));
        row.appendChild(ui.segmented([
          { value: 'yes', label: t('c.yes') },
          { value: 'no', label: t('c.no') },
          { value: 'unsure', label: t('c.notSure') }
        ], null, function (v) { answers[q[0]] = v; }));
        qbox.appendChild(row);
      });
      host.appendChild(qbox);

      host.appendChild(util.el('button', {
        class: 'btn primary block lg', type: 'button', text: t('c.saveResult'),
        style: { marginTop: '.8rem' },
        onclick: function () {
          var cells = Object.keys(marked).map(function (k) {
            var p = k.split(':');
            return { c: +p[0], r: +p[1] };
          });
          var positive = cells.length > 0 || answers.q1 === 'yes' || answers.q2 === 'yes' || answers.q3 === 'yes';
          var m = store.addMeasurement({
            type: 'amsler', correction: cfg.correction, eye: cfg.eye,
            distanceCm: cfg.distanceCm, ppmm: ppmm,
            value: { marked: cells, answers: answers, positive: positive, gridMm: Math.round(cssPx / ppmm) },
            stale: NZ.calib.status() === 'stale'
          });
          showResult(m);
        }
      }));

      function showResult(m) {
        util.clear(host);
        var v = m.value;
        var card = util.el('div', { class: 'card pad-lg' });
        card.appendChild(util.el('h2', { text: t('test.amsler.name') }));
        card.appendChild(ui.notice(v.positive ? 'danger' : 'ok',
          v.positive ? t('honest.flagTitle') : t('test.amslerClean'),
          v.positive ? t('test.amslerPositive') : ''));
        if (v.positive) card.appendChild(ui.redFlags(true));
        var kv = util.el('dl', { class: 'kv', style: { marginTop: '.6rem' } });
        kv.appendChild(util.el('dt', { text: t('corr.label') }));
        kv.appendChild(util.el('dd', { text: t(m.correction === 'glasses' ? 'corr.with' : 'corr.without') }));
        kv.appendChild(util.el('dt', { text: t('c.eye') }));
        kv.appendChild(util.el('dd', { text: t('c.' + m.eye) }));
        kv.appendChild(util.el('dt', { text: t('test.amslerMarked') }));
        kv.appendChild(util.el('dd', { text: String((v.marked || []).length) }));
        card.appendChild(kv);
        var cl3 = ui.calibLine(m); if (cl3) card.appendChild(cl3);
        card.appendChild(util.el('div', { class: 'legal', style: { marginTop: '.6rem' }, text: t('honest.long') }));
        host.appendChild(card);

        var other = store.oppositeMode('amsler', m.eye, m.correction, m.id);
        host.appendChild(util.el('div', { style: { marginTop: '.8rem' } }, [NZ.compare.render(host, m, other)]));

        var actions = util.el('div', { class: 'row', style: { marginTop: '.8rem' } });
        actions.appendChild(util.el('button', {
          class: 'btn primary', type: 'button', text: t('c.tryAgain'),
          onclick: function () { setup(); }
        }));
        actions.appendChild(util.el('button', {
          class: 'btn', type: 'button', text: t('c.back'),
          onclick: function () { router.go('tests'); }
        }));
        host.appendChild(actions);
      }
    }
  }

  /* ---------------------------------------------------------------------------
     ب) رؤية الألوان — colour vision
     لوحات شبه متساوية الإضاءة مولّدة محلياً. مش لوحات إيشيهارا الأصلية.
     Locally generated pseudo-isochromatic plates — not the original Ishihara set.
     ------------------------------------------------------------------------- */
  /* تحويل LAB إلى RGB — CIELAB to sRGB */
  function labToRgb(L, a, b) {
    var fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
    function inv(u) { var u3 = u * u * u; return u3 > 0.008856 ? u3 : (u - 16 / 116) / 7.787; }
    var xr = inv(fx) * 0.95047, yr = inv(fy), zr = inv(fz) * 1.08883;
    var r = xr * 3.2406 + yr * -1.5372 + zr * -0.4986;
    var g = xr * -0.9689 + yr * 1.8758 + zr * 0.0415;
    var bl = xr * 0.0557 + yr * -0.2040 + zr * 1.0570;
    function gam(u) { u = Math.max(0, Math.min(1, u)); return u <= 0.0031308 ? 12.92 * u : 1.055 * Math.pow(u, 1 / 2.4) - 0.055; }
    return [Math.round(gam(r) * 255), Math.round(gam(g) * 255), Math.round(gam(bl) * 255)];
  }

  /* مولّد أرقام عشوائية ثابت البذرة — seeded PRNG so a plate always looks the same */
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var tt = Math.imul(seed ^ seed >>> 15, 1 | seed);
      tt = tt + Math.imul(tt ^ tt >>> 7, 61 | tt) ^ tt;
      return ((tt ^ tt >>> 14) >>> 0) / 4294967296;
    };
  }

  /* أشكال اللوحات — shape masks in normalised coordinates */
  var SHAPES = {
    circle: function (x, y) { return x * x + y * y <= 0.62 * 0.62; },
    square: function (x, y) { return Math.abs(x) <= 0.55 && Math.abs(y) <= 0.55; },
    triangle: function (x, y) { return y >= -0.6 && y <= 0.62 && Math.abs(x) <= 0.7 * (y + 0.6) / 1.22; },
    cross: function (x, y) {
      return (Math.abs(x) <= 0.2 && Math.abs(y) <= 0.66) || (Math.abs(y) <= 0.2 && Math.abs(x) <= 0.66);
    },
    star: function (x, y) {
      var r = Math.sqrt(x * x + y * y), th = Math.atan2(y, x);
      return r <= 0.42 + 0.34 * Math.cos(5 * th) * 0.9 + 0.1;
    }
  };
  var SHAPE_KEYS = ['circle', 'square', 'triangle', 'cross', 'star'];

  /* لوحة واحدة — build one plate on a canvas */
  function drawPlate(canvas, opts) {
    var W = canvas.width, H = canvas.height;
    var ctx = canvas.getContext('2d');
    var rnd = mulberry32(opts.seed);
    var mask = SHAPES[opts.shape];

    ctx.fillStyle = '#f2f2f0';
    ctx.fillRect(0, 0, W, H);

    /* شبكة نقاط مع اهتزاز — jittered dot grid */
    var step = W / 26;
    var dots = [];
    for (var gy = -1; gy < H / step + 1; gy++) {
      for (var gx = -1; gx < W / step + 1; gx++) {
        var cx = gx * step + (rnd() - 0.5) * step * 0.7 + step / 2;
        var cy = gy * step + (rnd() - 0.5) * step * 0.7 + step / 2;
        var rad = step * (0.42 + rnd() * 0.22);
        dots.push({ x: cx, y: cy, r: rad, t: rnd() });
      }
    }
    /* ترتيب عشوائي — random order so dots overlap naturally */
    dots.sort(function (a, b) { return a.t - b.t; });

    dots.forEach(function (d) {
      var nx = (d.x - W / 2) / (W * 0.42);
      var ny = (d.y - H / 2) / (H * 0.42);
      var inside = mask(nx, ny);
      var jitterL = (rnd() - 0.5) * 6;
      var jitterA = (rnd() - 0.5) * 4;
      var col;
      if (inside) {
        col = labToRgb(opts.figL + jitterL, opts.figA + jitterA, opts.figB + (rnd() - 0.5) * 4);
      } else {
        col = labToRgb(opts.bgL + jitterL, opts.bgA + jitterA, opts.bgB + (rnd() - 0.5) * 4);
      }
      ctx.fillStyle = 'rgb(' + col[0] + ',' + col[1] + ',' + col[2] + ')';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /* تعريف اللوحات: تحكم + أحمر/أخضر + أزرق/أصفر — plate set */
  var PLATES = [
    { axis: 'control', shape: 'circle', seed: 11, bgL: 74, bgA: 0, bgB: 0, figL: 32, figA: 0, figB: 0 },
    { axis: 'rg', shape: 'cross', seed: 22, bgL: 62, bgA: -9, bgB: 15, figL: 62, figA: 17, figB: 7 },
    { axis: 'rg', shape: 'triangle', seed: 33, bgL: 64, bgA: -11, bgB: 12, figL: 63, figA: 15, figB: 6 },
    { axis: 'rg', shape: 'square', seed: 44, bgL: 60, bgA: -7, bgB: 17, figL: 61, figA: 19, figB: 8 },
    { axis: 'rg', shape: 'star', seed: 55, bgL: 66, bgA: -10, bgB: 13, figL: 65, figA: 16, figB: 5 },
    { axis: 'ty', shape: 'circle', seed: 66, bgL: 62, bgA: 0, bgB: -16, figL: 62, figA: 1, figB: 16 },
    { axis: 'ty', shape: 'square', seed: 77, bgL: 64, bgA: 2, bgB: -13, figL: 63, figA: 0, figB: 18 },
    { axis: 'ty', shape: 'cross', seed: 88, bgL: 60, bgA: -2, bgB: -18, figL: 61, figA: 1, figB: 14 }
  ];

  function colourView(root) {
    if (!NZ.calib.ensure()) return;

    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('test.colour.name'), t('test.colour.desc'), ui.backBtn('tests')));
    wrap.appendChild(ui.honestLine());
    var host = util.el('div', { style: { marginTop: '.8rem' } });
    wrap.appendChild(host);
    root.appendChild(wrap);
    setup();

    function setup() {
      util.clear(host);
      host.appendChild(NZ.setup.card({
        title: t('test.setup'),
        intro: t('test.colourQ'),
        distance: false,
        onStart: run
      }));
      host.appendChild(util.el('div', { style: { marginTop: '.6rem' } }, [
        ui.notice('warn', null, t('test.colourCaveat'))
      ]));
    }

    function run(cfg) {
      var idx = 0;
      var answers = [];
      util.clear(host);

      var stage = util.el('div', { class: 'stage' });
      var canvas = util.el('canvas', { width: '360', height: '360' });
      stage.appendChild(canvas);
      host.appendChild(stage);

      var info = util.el('div', { class: 'testbar', style: { marginTop: '.6rem' } });
      host.appendChild(info);

      var opts = util.el('div', { class: 'opts', style: { marginTop: '.5rem' } });
      host.appendChild(opts);
      host.appendChild(util.el('p', { class: 'muted xs center', style: { marginTop: '.5rem' }, text: t('test.colourCaveat') }));

      function show() {
        var p = PLATES[idx];
        var dpr = window.devicePixelRatio || 1;
        var css = Math.min(stage.clientWidth - 20, window.innerHeight * 0.46, 380);
        canvas.width = Math.round(css * dpr);
        canvas.height = Math.round(css * dpr);
        canvas.style.width = css + 'px';
        canvas.style.height = css + 'px';
        drawPlate(canvas, p);

        util.clear(info);
        info.appendChild(util.el('div', { class: 'row' }, [
          ui.modeChip(cfg.correction),
          util.el('span', { class: 'chip', text: t('test.colourPlate', { n: idx + 1, total: PLATES.length }) })
        ]));

        util.clear(opts);
        SHAPE_KEYS.forEach(function (k) {
          opts.appendChild(util.el('button', {
            class: 'opt-btn', type: 'button', text: t('test.shape.' + k),
            onclick: function () { answer(k); }
          }));
        });
        opts.appendChild(util.el('button', {
          class: 'btn', type: 'button', text: t('test.cannotSee'),
          onclick: function () { answer(null); }
        }));
      }

      function answer(shape) {
        var p = PLATES[idx];
        answers.push({ axis: p.axis, correct: shape === p.shape, expected: p.shape, given: shape });
        idx++;
        if (idx < PLATES.length) { show(); return; }
        finish();
      }

      function finish() {
        var controls = answers.filter(function (a) { return a.axis === 'control'; });
        var tests = answers.filter(function (a) { return a.axis !== 'control'; });
        var controlOk = controls.every(function (a) { return a.correct; });
        var rgMiss = tests.filter(function (a) { return a.axis === 'rg' && !a.correct; }).length;
        var tyMiss = tests.filter(function (a) { return a.axis === 'ty' && !a.correct; }).length;
        var correct = tests.filter(function (a) { return a.correct; }).length;

        var value = {
          correct: correct, total: tests.length, controlOk: controlOk,
          rgMiss: rgMiss, tyMiss: tyMiss, answers: answers
        };
        var m = store.addMeasurement({
          type: 'colour', correction: cfg.correction, eye: cfg.eye,
          distanceCm: cfg.distanceCm || store.state.settings.distanceCm, ppmm: optics.ppmm(), value: value,
          stale: NZ.calib.status() === 'stale'
        });

        util.clear(host);
        var card = util.el('div', { class: 'card pad-lg' });
        card.appendChild(util.el('h2', { text: t('test.colourResult') }));
        card.appendChild(util.el('div', { class: 'result-hero' }, [
          util.el('div', { class: 'big', text: t('test.colourScore', { n: correct, total: tests.length }) }),
          util.el('div', { class: 'small muted', text: t(cfg.correction === 'glasses' ? 'corr.with' : 'corr.without') })
        ]));

        if (!controlOk) {
          card.appendChild(ui.notice('warn', null, t('test.colourControlFail')));
        } else if (rgMiss >= 2) {
          card.appendChild(ui.notice('warn', null, t('test.colourRedGreen')));
        } else if (tyMiss >= 2) {
          card.appendChild(ui.notice('warn', null, t('test.colourBlueYellow')));
        } else {
          card.appendChild(ui.notice('ok', null, t('test.colourOk')));
        }
        var cl4 = ui.calibLine(m); if (cl4) card.appendChild(cl4);
        card.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.5rem' }, text: t('test.colourCaveat') }));
        card.appendChild(util.el('div', { class: 'legal', style: { marginTop: '.6rem' }, text: t('honest.long') }));
        host.appendChild(card);

        var other = store.oppositeMode('colour', m.eye, m.correction, m.id);
        host.appendChild(util.el('div', { style: { marginTop: '.8rem' } }, [NZ.compare.render(host, m, other)]));

        var actions = util.el('div', { class: 'row', style: { marginTop: '.8rem' } });
        actions.appendChild(util.el('button', {
          class: 'btn primary', type: 'button', text: t('c.tryAgain'),
          onclick: function () { setup(); }
        }));
        actions.appendChild(util.el('button', {
          class: 'btn', type: 'button', text: t('c.back'),
          onclick: function () { router.go('tests'); }
        }));
        host.appendChild(actions);
        ui.toast(t('test.savedAs'));
      }

      show();
    }
  }

  NZ.router.register('test-amsler', amslerView);
  NZ.router.register('test-colour', colourView);
  NZ.colour = { PLATES: PLATES, drawPlate: drawPlate, labToRgb: labToRgb, SHAPE_KEYS: SHAPE_KEYS };
})(window.NZ = window.NZ || {});
