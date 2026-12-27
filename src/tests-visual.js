/* =============================================================================
   نظر | Nazar — حساسية التباين وعجلة الاستجماتيزم
   Contrast sensitivity (fading gratings) + astigmatism dial (fan chart)
   ============================================================================= */
(function (NZ) {
  'use strict';

  var t = NZ.t, util = NZ.util, ui = NZ.ui, store = NZ.store, router = NZ.router, optics = NZ.optics;

  /* ---------------------------------------------------------------------------
     أ) حساسية التباين — contrast sensitivity
     محفّز: شبكة جيبية داخل دايرة بحواف ناعمة. القياس: 2AFC + سلّم ٢-تحت/١-فوق.
     Stimulus: sine grating in a soft-edged circle; 2AFC staircase, 2-down/1-up.
     ------------------------------------------------------------------------- */
  var CONTRAST_START = 0.30;
  var STEP = 1.25;
  var MIN_C = 0.004, MAX_C = 1.0;
  var REVERSALS_TO_STOP = 6;

  function contrastView(root) {
    if (!NZ.calib.ensure()) return;

    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('test.contrast.name'), t('test.contrast.desc'), ui.backBtn('tests')));
    wrap.appendChild(ui.honestLine());
    var host = util.el('div', { style: { marginTop: '.8rem' } });
    wrap.appendChild(host);
    root.appendChild(wrap);
    setup();

    function setup() {
      util.clear(host);
      var full = false;
      var card = NZ.setup.card({
        title: t('test.setup'),
        intro: t('test.contrast.desc'),
        onStart: function (cfg) { run(cfg, full); }
      });
      host.appendChild(card);
      var row = util.el('div', { class: 'row', style: { marginTop: '.6rem' } }, [
        util.el('span', { class: 'small muted', text: t('test.freq') + ':' }),
        ui.segmented([
          { value: 'quick', label: '1.5 + 6 cpd' },
          { value: 'full', label: '1.5 + 3 + 6 + 12 cpd' }
        ], 'quick', function (v) { full = v === 'full'; })
      ]);
      host.appendChild(row);
      host.appendChild(util.el('div', { style: { marginTop: '.6rem' } }, [
        ui.notice('warn', null, t('test.contrastCaveat'))
      ]));
    }

    function run(cfg, full) {
      var freqs = full ? [1.5, 3, 6, 12] : [1.5, 6];
      var results = [];
      var fi = 0;

      util.clear(host);
      var stage = util.el('div', { class: 'stage' });
      var canvas = util.el('canvas', { width: '320', height: '240' });
      stage.appendChild(canvas);
      host.appendChild(stage);

      var info = util.el('div', { class: 'testbar', style: { marginTop: '.6rem' } });
      host.appendChild(info);

      var choiceRow = util.el('div', { class: 'opts', style: { marginTop: '.5rem' } });
      host.appendChild(choiceRow);

      var foot = util.el('div', { class: 'muted xs center', style: { marginTop: '.4rem' }, text: t('test.contrastCaveat') });
      host.appendChild(foot);

      /* حالة السلّم لكل تردد — staircase state */
      var st = null;

      function startFreq() {
        st = {
          cpd: freqs[fi],
          contrast: CONTRAST_START,
          lastDir: null,
          reversals: [],
          trials: 0,
          orientation: Math.random() < 0.5 ? 'v' : 'h'
        };
        paint();
      }

      function paint() {
        var dpr = window.devicePixelRatio || 1;
        var cssW = Math.min(stage.clientWidth - 24, 380);
        var cssH = Math.round(cssW * 0.72);
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        canvas.style.width = cssW + 'px';
        canvas.style.height = cssH + 'px';

        var ctx = canvas.getContext('2d');
        var W = canvas.width, H = canvas.height;

        /* خلفية رمادية متوسطة — mid-grey background */
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, W, H);

        var ppd = optics.pxPerDeg(cfg.distanceCm) * dpr;   // بكسل لكل درجة
        if (!ppd || ppd <= 0) return;
        var period = ppd / st.cpd;                          // طول الدورة بالبكسل
        var amp = st.contrast / 2;

        var img = ctx.getImageData(0, 0, W, H);
        var d = img.data;
        for (var y = 0; y < H; y++) {
          for (var x = 0; x < W; x++) {
            var s = st.orientation === 'v'
              ? Math.sin(2 * Math.PI * x / period)
              : Math.sin(2 * Math.PI * y / period);
            var v = 128 + 127 * amp * s;
            var i = (y * W + x) * 4;
            d[i] = d[i + 1] = d[i + 2] = v;
            d[i + 3] = 255;
          }
        }
        ctx.putImageData(img, 0, 0);

        /* قناع دايرة ناعم — soft circular mask */
        ctx.globalCompositeOperation = 'destination-in';
        var g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.18,
          W / 2, H / 2, Math.min(W, H) * 0.48);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(0.75, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';

        util.clear(info);
        info.appendChild(util.el('div', { class: 'row' }, [
          ui.modeChip(cfg.correction),
          util.el('span', { class: 'chip', text: t('c.eye') + ': ' + t('c.' + cfg.eye) }),
          util.el('span', { class: 'chip', text: st.cpd + ' ' + t('test.cpd') }),
          util.el('span', { class: 'chip', text: t('test.trial', { n: Math.min(st.trials + 1, 24), total: 24 }) })
        ]));

        util.clear(choiceRow);
        choiceRow.appendChild(util.el('button', {
          class: 'opt-btn', type: 'button', text: t('test.vertical'),
          onclick: function () { answer('v'); }
        }));
        choiceRow.appendChild(util.el('button', {
          class: 'opt-btn', type: 'button', text: t('test.horizontal'),
          onclick: function () { answer('h'); }
        }));
        choiceRow.appendChild(util.el('button', {
          class: 'btn', type: 'button', text: t('test.cannotSee'),
          onclick: function () { answer('none'); }
        }));
      }

      function answer(choice) {
        var correct = choice === st.orientation;
        st.trials++;
        /* سلّم ٢-تحت/١-فوق — 2-down, 1-up staircase */
        var dir = correct ? 'down' : 'up';
        if (dir !== st.lastDir && st.lastDir !== null) st.reversals.push(st.contrast);
        st.lastDir = dir;
        if (correct) {
          st.contrast = st.contrast / STEP;
        } else {
          st.contrast = st.contrast * STEP;
        }
        st.contrast = util.clamp(st.contrast, MIN_C, MAX_C);
        st.orientation = Math.random() < 0.5 ? 'v' : 'h';

        var stop = st.trials >= 24 || st.reversals.length >= REVERSALS_TO_STOP ||
          (st.contrast <= MIN_C && st.trials > 8);

        if (stop) {
          var last = st.reversals.slice(-4);
          var vals = last.length ? last : [st.contrast];
          var mean = Math.exp(vals.reduce(function (a, v) { return a + Math.log(v); }, 0) / vals.length);
          results.push({ cpd: st.cpd, threshold: Math.round(mean * 1000) / 10, reversals: st.reversals.length, trials: st.trials });
          fi++;
          if (fi < freqs.length) {
            startFreq();
          } else {
            finish();
          }
          return;
        }
        paint();
      }

      function finish() {
        var value = { freqs: results, mode: full ? 'full' : 'quick' };
        var m = store.addMeasurement({
          type: 'contrast', correction: cfg.correction, eye: cfg.eye,
          distanceCm: cfg.distanceCm, ppmm: optics.ppmm(), value: value,
          stale: NZ.calib.status() === 'stale'
        });
        util.clear(host);
        var card = util.el('div', { class: 'card pad-lg' });
        card.appendChild(util.el('h2', { text: t('test.contrastResult') }));
        var kv = util.el('dl', { class: 'kv' });
        results.forEach(function (r) {
          kv.appendChild(util.el('dt', { text: r.cpd + ' ' + t('test.cpd') }));
          kv.appendChild(util.el('dd', { text: util.num(r.threshold, 1) + '%' }));
        });
        kv.appendChild(util.el('dt', { text: t('corr.label') }));
        kv.appendChild(util.el('dd', { text: t(cfg.correction === 'glasses' ? 'corr.with' : 'corr.without') }));
        kv.appendChild(util.el('dt', { text: t('c.eye') }));
        kv.appendChild(util.el('dd', { text: t('c.' + cfg.eye) }));
        card.appendChild(kv);
        var cl1 = ui.calibLine(m); if (cl1) card.appendChild(cl1);
        card.appendChild(ui.notice('warn', t('honest.short'), t('test.contrastCaveat')));
        card.appendChild(util.el('div', { class: 'legal', style: { marginTop: '.6rem' }, text: t('honest.long') }));
        host.appendChild(card);

        var other = store.oppositeMode('contrast', m.eye, m.correction, m.id);
        host.appendChild(util.el('div', { style: { marginTop: '.8rem' } }, [
          NZ.compare.render(host, m, other)
        ]));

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

      startFreq();
    }
  }

  /* ---------------------------------------------------------------------------
     ب) عجلة الاستجماتيزم — astigmatism dial
     المستخدم بيقول أي اتجاه من الخطوط باين أغمق. الانطباع مش قياس.
     The user reports which meridian looks darkest; this is subjective.
     ------------------------------------------------------------------------- */
  function astigView(root) {
    if (!NZ.calib.ensure()) return;

    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('test.astig.name'), t('test.astig.desc'), ui.backBtn('tests')));
    wrap.appendChild(ui.honestLine());
    var host = util.el('div', { style: { marginTop: '.8rem' } });
    wrap.appendChild(host);
    root.appendChild(wrap);
    setup();

    function setup() {
      util.clear(host);
      host.appendChild(NZ.setup.card({
        title: t('test.setup'),
        intro: t('test.astigQ'),
        onStart: run
      }));
      host.appendChild(util.el('div', { style: { marginTop: '.6rem' } }, [
        ui.notice('warn', null, t('test.astigCaveat'))
      ]));
    }

    function run(cfg) {
      util.clear(host);
      var ppmm = optics.ppmm();
      /* قطر العجلة ١٠٠ مم على الشاشة — 100 mm dial, scaled down if the screen is small */
      var wantMm = 100;
      var stage = util.el('div', { class: 'stage' });
      var canvas = util.el('canvas', { width: '400', height: '400' });
      stage.appendChild(canvas);
      host.appendChild(stage);

      var cssMax = Math.min(stage.clientWidth - 24, window.innerHeight * 0.55, 460);
      var cssPx = Math.min(wantMm * ppmm, cssMax);
      var realMm = cssPx / ppmm;

      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(cssPx * dpr);
      canvas.height = Math.round(cssPx * dpr);
      canvas.style.width = cssPx + 'px';
      canvas.style.height = cssPx + 'px';

      var ctx = canvas.getContext('2d');
      var W = canvas.width, H = canvas.height;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = Math.max(1, 2 * dpr);
      ctx.translate(W / 2, H / 2);
      var R = W * 0.44;
      for (var i = 0; i < 12; i++) {
        var a = (i * 15) * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(a) * R, -Math.sin(a) * R);
        ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
        ctx.stroke();
      }
      /* نقطة المنتصف — centre dot */
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(0, 0, 3 * dpr, 0, Math.PI * 2); ctx.fill();

      var info = util.el('div', { class: 'testbar', style: { marginTop: '.6rem' } }, [
        util.el('div', { class: 'row' }, [
          ui.modeChip(cfg.correction),
          util.el('span', { class: 'chip', text: t('c.eye') + ': ' + t('c.' + cfg.eye) }),
          util.el('span', { class: 'chip', text: t('c.distance') + ': ' + cfg.distanceCm + ' ' + t('c.cm') })
        ])
      ]);
      host.appendChild(info);
      host.appendChild(util.el('p', { class: 'center', text: t('test.astigQ'), style: { marginTop: '.6rem' } }));

      /* اختيار الساعة — pick a clock hour */
      var hours = util.el('div', { class: 'opts' });
      for (var h = 1; h <= 12; h++) {
        (function (hour) {
          hours.appendChild(util.el('button', {
            class: 'opt-btn', type: 'button', text: String(hour),
            'aria-label': hour + ' ' + (NZ.i18n.lang === 'ar' ? 'ساعة' : 'o’clock'),
            onclick: function () { save(hour); }
          }));
        })(h);
      }
      host.appendChild(hours);
      host.appendChild(util.el('button', {
        class: 'btn block', type: 'button', text: t('test.astigNone'),
        style: { marginTop: '.5rem' },
        onclick: function () { save(null); }
      }));
      host.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.5rem' }, text: t('test.astigCaveat') }));

      function save(hour) {
        var axis = hour === null ? null : (hour * 15) % 180;
        var m = store.addMeasurement({
          type: 'astig', correction: cfg.correction, eye: cfg.eye,
          distanceCm: cfg.distanceCm, ppmm: ppmm,
          value: { axis: axis, hour: hour, dialMm: Math.round(realMm) },
          stale: NZ.calib.status() === 'stale'
        });
        util.clear(host);
        var card = util.el('div', { class: 'card pad-lg' });
        card.appendChild(util.el('h2', { text: t('test.astigResult') }));
        card.appendChild(util.el('div', { class: 'result-hero' }, [
          util.el('div', { class: 'big', text: axis === null ? t('test.astigNone') : axis + '°' }),
          util.el('div', { class: 'small muted', text: hour === null ? '' : (hour + ' — ' + t('c.estimate')) })
        ]));
        var cl2 = ui.calibLine(m); if (cl2) card.appendChild(cl2);
        card.appendChild(util.el('p', { class: 'small', style: { marginTop: '.5rem' }, text: t('test.astigCaveat') }));
        card.appendChild(util.el('div', { class: 'legal', style: { marginTop: '.6rem' }, text: t('honest.long') }));
        host.appendChild(card);

        var other = store.oppositeMode('astig', m.eye, m.correction, m.id);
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
    }
  }

  NZ.router.register('test-contrast', contrastView);
  NZ.router.register('test-astig', astigView);
})(window.NZ = window.NZ || {});
