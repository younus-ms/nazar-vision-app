/* =============================================================================
   نظر | Nazar — المعايرة وإعداد الاختبار (calibration + test setup)
   المعايرة بتحوّل بكسل الشاشة لمليمتر حقيقي باستخدام كارت بنكي أو مسطرة.
   Calibration maps screen pixels to real millimetres using a bank card or ruler.
   من غير معايرة صالحة مفيش نتيجة بتظهر — no result is produced without it.
   ============================================================================= */
(function (NZ) {
  'use strict';

  var t = NZ.t, util = NZ.util, ui = NZ.ui, store = NZ.store, router = NZ.router;

  /* مقاسات مرجعية معروفة — known reference sizes (ISO/IEC 7810 ID-1 card) */
  var REFS = {
    cardW: { mm: 85.6, label: 'cal.cardWidth' },
    cardH: { mm: 53.98, label: 'cal.cardHeight' },
    ruler: { mm: 100, label: 'cal.ruler' }
  };

  function deviceSig() {
    var w = Math.max(window.screen.width || 0, window.screen.height || 0);
    var h = Math.min(window.screen.width || 0, window.screen.height || 0);
    var dpr = window.devicePixelRatio || 1;
    return w + 'x' + h + '@' + dpr;
  }

  var calib = {
    REFS: REFS,
    deviceSig: deviceSig,
    /* حالة المعايرة: none / stale / ok — calibration status */
    status: function () {
      var c = store.state.calibration;
      if (!c || !(c.ppmm > 0)) return 'none';
      if (c.deviceSig && c.deviceSig !== deviceSig()) return 'stale';
      return 'ok';
    },
    ppmm: function () { return NZ.optics.ppmm(); },
    /* لو المعايرة مش موجودة أو قديمة، نطلب من المستخدم يعاير — gate.
       ترجع true لما نكمل، وfalse لما نعرض شاشة المعايرة بدل الاختبار.
       Returns true when the view may run, false after rendering a gate screen. */
    override: false,
    ensure: function () {
      var st = calib.status();
      if (st === 'ok' || calib.override) return true;
      if (st === 'none') {
        calib.gateView(document.getElementById('view'));
        return false;
      }
      /* الشاشة اتغيرت: نعرض التحذير والقرار للمستخدم — screen changed, user decides */
      var root = document.getElementById('view');
      util.clear(root);
      var g = util.el('div', { class: 'view' });
      g.appendChild(ui.pageHead(t('cal.deviceChanged'), null, ui.backBtn('home')));
      g.appendChild(ui.notice('warn', t('cal.gateTitle'), t('cal.deviceChanged')));
      var row = util.el('div', { class: 'row', style: { marginTop: '.8rem' } });
      row.appendChild(util.el('button', {
        class: 'btn primary', type: 'button', text: t('cal.recal'),
        onclick: function () { router.go('calibrate'); }
      }));
      row.appendChild(util.el('button', {
        class: 'btn', type: 'button', text: t('c.continue'),
        onclick: function () { calib.override = true; router.render(); }
      }));
      g.appendChild(row);
      root.appendChild(g);
      return false;
    },
    /* شاشة المعايرة — calibration screen */
    view: function (root) {
      var chosen = 'cardW';
      var px = 420;               // عرض المستطيل بالبكسل — rectangle width in px
      var c = store.state.calibration;

      var wrap = util.el('div', { class: 'view' });
      wrap.appendChild(ui.pageHead(t('cal.title'), null, ui.backBtn('home')));

      wrap.appendChild(ui.notice('info', t('honest.short'), t('cal.why')));

      var card = util.el('div', { class: 'card pad-lg', style: { marginTop: '.8rem' } });

      /* اختيار المرجع — reference chooser */
      card.appendChild(util.el('p', { class: 'small muted', text: t('cal.step1') }));
      var seg = ui.segmented([
        { value: 'cardW', label: t('cal.cardWidth') },
        { value: 'cardH', label: t('cal.cardHeight') },
        { value: 'ruler', label: t('cal.ruler') }
      ], chosen, function (v) {
        chosen = v;
        px = v === 'ruler' ? 500 : 420;
        renderBox();
      });
      card.appendChild(seg);

      /* المستطيل المرجعي — the reference rectangle */
      var stage = util.el('div', {
        class: 'stage', style: { marginTop: '.8rem', padding: '1.6rem .6rem', background: 'var(--surface-2)' }
      });
      var box = util.el('div', {
        style: {
          width: px + 'px', height: '60px', background: 'var(--surface)',
          border: '2px dashed var(--brand)', borderRadius: '6px',
          boxShadow: '0 0 0 6px color-mix(in srgb, var(--brand) 10%, transparent)'
        }
      });
      var boxLabel = util.el('div', { class: 'center xs muted', style: { marginTop: '.4rem' } });
      stage.appendChild(util.el('div', { class: 'center' }, [box, boxLabel]));
      card.appendChild(stage);

      card.appendChild(util.el('p', { class: 'small muted', text: t('cal.step2') }));

      /* شريط التحكم — slider + fine buttons */
      var slider = util.el('input', {
        type: 'range', min: '120', max: '1200', step: '1', value: String(px),
        'aria-label': t('cal.slider'),
        oninput: function (e) { px = Number(e.target.value); renderBox(); }
      });
      card.appendChild(slider);
      var fine = util.el('div', { class: 'row', style: { justifyContent: 'center' } });
      [-1, -0.5, 0.5, 1].forEach(function (d) {
        fine.appendChild(util.el('button', {
          class: 'btn sm', type: 'button', text: (d > 0 ? '+' : '') + d + ' ' + t('cal.px'),
          onclick: function () {
            px = util.clamp(px + d, 120, 1200);
            slider.value = String(px);
            renderBox();
          }
        }));
      });
      card.appendChild(fine);

      var summary = util.el('div', { style: { marginTop: '.8rem' } });
      card.appendChild(summary);

      var saveBtn = util.el('button', {
        class: 'btn primary block lg', type: 'button', text: t('cal.save'),
        style: { marginTop: '.8rem' },
        onclick: function () {
          var refMm = REFS[chosen].mm;
          var ppmm = px / refMm;
          if (ppmm < 2 || ppmm > 40) {
            ui.toast(t('cal.outOfRange'));
            return;
          }
          store.state.calibration = {
            ppmm: Math.round(ppmm * 1000) / 1000,
            refMm: refMm, refPx: px, method: chosen,
            deviceSig: deviceSig(), date: new Date().toISOString()
          };
          store.save();
          ui.toast(t('c.saved'));
          router.go('tests');
        }
      });
      card.appendChild(saveBtn);
      wrap.appendChild(card);

      /* آخر معايرة — previous calibration */
      if (c) {
        wrap.appendChild(util.el('p', {
          class: 'small muted', style: { marginTop: '.6rem' },
          text: t('cal.savedOn', { d: NZ.i18n.dateTime(c.date) }) + ' · ' +
            t('cal.result', { ppmm: c.ppmm.toFixed(2), w: (window.screen.width / c.ppmm / 10).toFixed(1) })
        }));
      }
      wrap.appendChild(util.el('p', { class: 'muted xs', text: t('cal.accuracy') }));

      function renderBox() {
        var refMm = REFS[chosen].mm;
        box.style.width = px + 'px';
        box.style.height = (chosen === 'ruler' ? 22 : px * (REFS.cardH.mm / REFS.cardW.mm)) + 'px';
        boxLabel.textContent = t('cal.hold');
        var ppmm = px / refMm;
        util.clear(summary);
        summary.appendChild(util.el('div', {
          class: 'result-hero',
          html: '<div class="small muted">' + t('cal.result', {
            ppmm: ppmm.toFixed(2), w: (window.screen.width / ppmm / 10).toFixed(1)
          }) + '</div>'
        }));
      }
      renderBox();
      root.appendChild(wrap);
    },
    /* صفحة فرض المعايرة — blocking gate page */
    gateView: function (root) {
      util.clear(root);
      var wrap = util.el('div', { class: 'view' });
      wrap.appendChild(ui.pageHead(t('cal.gateTitle'), null, ui.backBtn('home')));
      wrap.appendChild(ui.notice('warn', t('cal.gateTitle'), t('cal.gateBody')));
      wrap.appendChild(util.el('button', {
        class: 'btn primary lg', type: 'button', text: t('cal.save') + ' →',
        style: { marginTop: '.9rem' },
        onclick: function () { router.go('calibrate'); }
      }));
      root.appendChild(wrap);
    }
  };

  /* ---------------------------------------------------------------------------
     إعداد الاختبار المشترك — shared setup panel
     الوضع (بدون/بالنظارة) + العين + المسافة، وبعدها نبدأ.
     Correction mode, eye and distance; then start.
     ------------------------------------------------------------------------- */
  var setup = {
    defaults: function () {
      var s = store.state.settings;
      return {
        correction: s.lastCorrection || 'none',
        eye: 'right',
        distanceCm: s.distanceCm || 40
      };
    },
    /* بترجّع كارت إعداد جاهز — returns a setup card */
    card: function (opts) {
      var o = opts || {};
      var st = setup.defaults();
      var onStart = o.onStart || function () {};

      var card = util.el('div', { class: 'card pad-lg' });
      card.appendChild(util.el('h2', { text: o.title || t('test.setup') }));
      if (o.intro) card.appendChild(util.el('p', { class: 'small muted', text: o.intro }));

      /* 1) وضع التصحيح — correction mode */
      if (o.correction !== false) {
        card.appendChild(util.el('label', { class: 'field', style: { marginTop: '.6rem' } }, [
          util.el('span', { text: t('corr.choose') })
        ]));
        card.appendChild(ui.segmented([
          { value: 'none', label: t('corr.without') },
          { value: 'glasses', label: t('corr.with') }
        ], st.correction, function (v) {
          st.correction = v;
          store.state.settings.lastCorrection = v;
          store.save();
        }));
        card.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.3rem' }, text: t('corr.hint') }));
      }

      /* 2) العين — eye */
      if (o.eye !== false) {
        card.appendChild(util.el('label', { class: 'field', style: { marginTop: '.7rem' } }, [
          util.el('span', { text: t('c.eye') })
        ]));
        card.appendChild(ui.segmented([
          { value: 'right', label: t('c.right') },
          { value: 'left', label: t('c.left') },
          { value: 'both', label: t('c.both') }
        ], st.eye, function (v) { st.eye = v; }));
        card.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.3rem' }, text: t('test.coverEye') }));
      }

      /* 3) المسافة — distance */
      if (o.distance !== false) {
        card.appendChild(util.el('label', { class: 'field', style: { marginTop: '.7rem' } }, [
          util.el('span', { text: t('c.distance') + ' (' + t('c.cm') + ')' })
        ]));
        var distOpts = o.distances || [40, 50, 60, 100, 200, 300, 600];
        var dseg = ui.segmented(distOpts.map(function (d) { return { value: d, label: String(d) }; }),
          st.distanceCm, function (v) {
            st.distanceCm = v;
            store.state.settings.distanceCm = v;
            store.state.settings.distanceTouched = true;
            store.save();
          });
        card.appendChild(dseg);
        var num = util.el('input', {
          type: 'number', min: '15', max: '1000', step: '1', value: String(st.distanceCm),
          style: { maxWidth: '120px', marginTop: '.4rem' }, 'aria-label': t('c.distance'),
          oninput: function (e) {
            var v = Number(e.target.value);
            if (v >= 15 && v <= 1000) {
              st.distanceCm = v;
              store.state.settings.distanceCm = v;
              store.state.settings.distanceTouched = true;
              store.save();
            }
          }
        });
        card.appendChild(num);
        card.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.3rem' }, text: t('test.distanceHint') }));
      }

      /* حالة المعايرة — calibration status line */
      var calStatus = util.el('div', { class: 'row', style: { marginTop: '.8rem' } });
      var c = store.state.calibration;
      if (c) {
        calStatus.appendChild(util.el('span', {
          class: 'chip ' + (calib.status() === 'ok' ? 'ok' : 'warn'),
          text: t('cal.result', { ppmm: c.ppmm.toFixed(2), w: (window.screen.width / c.ppmm / 10).toFixed(1) })
        }));
        calStatus.appendChild(util.el('button', {
          class: 'btn ghost sm', type: 'button', text: t('cal.recal'),
          onclick: function () { router.go('calibrate'); }
        }));
      } else {
        calStatus.appendChild(util.el('span', { class: 'chip danger', text: t('set.notCalibrated') }));
      }
      card.appendChild(calStatus);

      card.appendChild(util.el('button', {
        class: 'btn primary block lg', type: 'button', text: o.startLabel || t('c.startTest'),
        style: { marginTop: '.8rem' },
        onclick: function () {
          if (calib.status() === 'none') { ui.toast(t('cal.gateTitle')); router.go('calibrate'); return; }
          onStart({
            correction: st.correction,
            eye: st.eye,
            distanceCm: st.distanceCm
          });
        }
      }));
      return card;
    }
  };

  NZ.calib = calib;
  NZ.setup = setup;

  NZ.router.register('calibrate', function (root) { calib.view(root); });
})(window.NZ = window.NZ || {});
