/* =============================================================================
   نظر | Nazar — النظارة (prescription record + rough lens-power estimate)
   سجل مقاس النظارة، وتقدير قوة العدسة بطريقة المسافة البؤرية.
   Records the user's prescription and estimates lens power from a focal distance.
   التقدير تقريبي جداً ومش قراءة جهاز — the estimate is rough and not a lensmeter.
   ============================================================================= */
(function (NZ) {
  'use strict';

  var t = NZ.t, util = NZ.util, ui = NZ.ui, store = NZ.store, router = NZ.router, optics = NZ.optics;

  function field(label, input) {
    var l = util.el('label', { class: 'field' });
    l.appendChild(util.el('span', { text: label }));
    l.appendChild(input);
    return l;
  }

  function numInput(value, min, max, step, onChange) {
    return util.el('input', {
      type: 'number', value: value === null || value === undefined ? '' : String(value),
      min: String(min), max: String(max), step: String(step),
      inputmode: 'decimal',
      oninput: function (e) {
        var v = e.target.value === '' ? null : Number(e.target.value);
        onChange(v);
      }
    });
  }

  /* ---------------------------------------------------------------------------
     نموذج المقاس — prescription form
     ------------------------------------------------------------------------- */
  function prescriptionCard() {
    var draft = {
      od: { sph: null, cyl: null, axis: null, add: null },
      os: { sph: null, cyl: null, axis: null, add: null },
      pd: null
    };
    var card = util.el('div', { class: 'card pad-lg' });
    card.appendChild(util.el('h2', { text: t('gl.prescription') }));
    card.appendChild(util.el('p', { class: 'small muted', text: t('gl.prescriptionNote') }));

    ['od', 'os'].forEach(function (eye) {
      var box = util.el('div', { class: 'card tight', style: { marginTop: '.6rem' } });
      box.appendChild(util.el('h3', { text: t(eye === 'od' ? 'gl.od' : 'gl.os') }));
      var grid = util.el('div', { class: 'grid', style: { gap: '.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))' } });
      grid.appendChild(field(t('gl.sph'), numInput(null, -20, 20, 0.25, function (v) { draft[eye].sph = v; })));
      grid.appendChild(field(t('gl.cyl'), numInput(null, -10, 10, 0.25, function (v) { draft[eye].cyl = v; })));
      grid.appendChild(field(t('gl.axis'), numInput(null, 0, 180, 1, function (v) { draft[eye].axis = v; })));
      grid.appendChild(field(t('gl.add'), numInput(null, 0, 4, 0.25, function (v) { draft[eye].add = v; })));
      box.appendChild(grid);
      card.appendChild(box);
    });

    card.appendChild(field(t('gl.pd'), numInput(null, 40, 80, 0.5, function (v) { draft.pd = v; })));
    var note = util.el('input', { type: 'text', placeholder: t('c.notes') });
    card.appendChild(field(t('c.notes'), note));

    card.appendChild(util.el('button', {
      class: 'btn primary', type: 'button', text: t('gl.addPrescription'),
      style: { marginTop: '.7rem' },
      onclick: function () {
        var hasAny = ['od', 'os'].some(function (e) {
          return ['sph', 'cyl', 'axis', 'add'].some(function (k) { return draft[e][k] !== null; });
        });
        if (!hasAny) { ui.toast(t('gl.noPrescription')); return; }
        store.addPrescription({
          od: draft.od, os: draft.os, pd: draft.pd, note: note.value || '',
          date: new Date().toISOString()
        });
        ui.toast(t('c.saved'));
        router.go('glasses');
      }
    }));
    return card;
  }

  /* قائمة المقاسات المحفوظة — saved prescriptions */
  function prescriptionList() {
    var list = store.state.prescriptions.slice().sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    });
    var card = util.el('div', { class: 'card pad-lg', style: { marginTop: '.8rem' } });
    card.appendChild(util.el('h2', { text: t('gl.savedPrescriptions') }));
    if (!list.length) {
      card.appendChild(util.el('p', { class: 'muted small', text: t('gl.noPrescription') }));
      return card;
    }
    list.forEach(function (p, idx) {
      var item = util.el('div', { class: 'item', style: { marginTop: '.5rem' } });
      var head = util.el('div', { class: 'item-head' });
      head.appendChild(util.el('b', {
        class: 'item-title',
        text: NZ.i18n.date(p.date) + (idx === 0 ? ' · ' + t('gl.latest') : '')
      }));
      head.appendChild(util.el('button', {
        class: 'btn ghost sm', type: 'button', text: t('c.delete'),
        onclick: function () {
          store.state.prescriptions = store.state.prescriptions.filter(function (x) { return x.id !== p.id; });
          store.save();
          router.go('glasses');
        }
      }));
      item.appendChild(head);
      var kv = util.el('dl', { class: 'kv' });
      ['od', 'os'].forEach(function (e) {
        var v = p[e] || {};
        kv.appendChild(util.el('dt', { text: t(e === 'od' ? 'gl.od' : 'gl.os') }));
        kv.appendChild(util.el('dd', {
          text: 'SPH ' + (v.sph === null || v.sph === undefined ? '—' : v.sph) +
            ' · CYL ' + (v.cyl === null || v.cyl === undefined ? '—' : v.cyl) +
            ' · AXIS ' + (v.axis === null || v.axis === undefined ? '—' : v.axis) +
            (v.add ? ' · ADD ' + v.add : '')
        }));
      });
      if (p.pd) {
        kv.appendChild(util.el('dt', { text: 'PD' }));
        kv.appendChild(util.el('dd', { text: String(p.pd) }));
      }
      item.appendChild(kv);
      if (p.note) item.appendChild(util.el('div', { class: 'item-sub', text: p.note }));
      card.appendChild(item);
    });
    return card;
  }

  /* ---------------------------------------------------------------------------
     تقدير قوة العدسة — rough lens power estimate
     المسافة من الشاشة للعدسة عند أوضح صورة ≈ البعد البؤري، والقوة = ١٠٠/سم.
     The lens-to-screen distance at best focus approximates focal length; D = 100/f(cm).
     ------------------------------------------------------------------------- */
  function lensCard() {
    var card = util.el('div', { class: 'card pad-lg', style: { marginTop: '.8rem' } });
    card.appendChild(util.el('h2', { text: t('gl.lensTitle') }));
    card.appendChild(util.el('p', { class: 'small', text: t('gl.lensWhat') }));
    card.appendChild(util.el('p', { class: 'small muted', text: t('gl.lensSteps') }));

    /* نمط دقيق عالي التباين — fine high-contrast pattern, very sensitive to defocus */
    var stage = util.el('div', { class: 'stage', style: { background: '#fff', padding: '.6rem' } });
    var canvas = util.el('canvas', { width: '360', height: '180', 'aria-label': t('gl.lensPattern') });
    stage.appendChild(canvas);
    card.appendChild(stage);

    function drawPattern() {
      var dpr = window.devicePixelRatio || 1;
      var cssW = Math.min(stage.clientWidth - 16, 420);
      var cssH = Math.round(cssW * 0.42);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      var ctx = canvas.getContext('2d');
      var W = canvas.width, H = canvas.height;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#000';
      /* شبكة خطوط رفيعة — fine vertical bars (Ronchi-like) */
      var period = Math.max(3, Math.round(3 * dpr));
      for (var x = 0; x < W; x += period * 2) {
        ctx.fillRect(x, H * 0.1, period, H * 0.42);
      }
      /* نص صغير — small text block */
      ctx.fillStyle = '#000';
      ctx.font = 'bold ' + Math.round(13 * dpr) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NAZAR · نظر · 12345', W / 2, H * 0.72);
      ctx.font = Math.round(11 * dpr) + 'px system-ui, sans-serif';
      ctx.fillText('|||| |||| |||| |||| ||||', W / 2, H * 0.86);
    }
    drawPattern();

    /* اختيار العين — which eye */
    var eye = 'right';
    card.appendChild(util.el('label', { class: 'field', style: { marginTop: '.7rem' } }, [
      util.el('span', { text: t('gl.lensWhichEye') })
    ]));
    card.appendChild(ui.segmented([
      { value: 'right', label: t('c.right') },
      { value: 'left', label: t('c.left') }
    ], eye, function (v) { eye = v; renderTrials(); }));

    /* إدخال المسافة — distance input */
    var dist = 15;
    var distOut = util.el('div', { class: 'row', style: { marginTop: '.5rem' } });
    var slider = util.el('input', {
      type: 'range', min: '2', max: '40', step: '0.5', value: '15',
      'aria-label': t('gl.lensDistance'),
      oninput: function (e) { dist = Number(e.target.value); renderDist(); }
    });
    card.appendChild(field(t('gl.lensDistance') + ' (' + t('c.cm') + ')', slider));

    function renderDist() {
      util.clear(distOut);
      var d = 100 / dist;
      distOut.appendChild(util.el('span', { class: 'chip brand', text: dist + ' ' + t('c.cm') }));
      distOut.appendChild(util.el('span', {
        class: 'chip', text: t('gl.lensPower') + ': ' + util.num(d, 2) + ' D'
      }));
    }
    renderDist();
    card.appendChild(distOut);

    card.appendChild(util.el('button', {
      class: 'btn', type: 'button', text: t('gl.lensAddTrial'),
      style: { marginTop: '.6rem' },
      onclick: function () {
        store.addLensTrial({ eye: eye, distanceCm: dist, dioptre: 100 / dist });
        renderTrials();
        ui.toast(t('c.saved'));
      }
    }));

    /* المحاولات — trials + average */
    var trialsBox = util.el('div', { style: { marginTop: '.6rem' } });
    card.appendChild(trialsBox);

    function renderTrials() {
      util.clear(trialsBox);
      var trials = store.state.lensTrials.filter(function (x) { return x.eye === eye; }).slice(-6);
      if (!trials.length) {
        trialsBox.appendChild(util.el('p', { class: 'muted small', text: t('gl.lensTrials') + ': 0' }));
        return;
      }
      var kv = util.el('dl', { class: 'kv' });
      trials.forEach(function (tr) {
        kv.appendChild(util.el('dt', { text: NZ.i18n.dateTime(tr.date) }));
        kv.appendChild(util.el('dd', { text: tr.distanceCm + ' ' + t('c.cm') + ' → ' + util.num(tr.dioptre, 2) + ' D' }));
      });
      var avg = trials.reduce(function (a, x) { return a + x.dioptre; }, 0) / trials.length;
      kv.appendChild(util.el('dt', { text: t('gl.lensAverage') }));
      kv.appendChild(util.el('dd', { text: util.num(avg, 2) + ' D' }));
      trialsBox.appendChild(kv);

      /* المقارنة بالمقاس المسجل — compare with the recorded prescription */
      var latest = store.latestPrescription();
      var rec = latest ? (eye === 'right' ? latest.od : latest.os) : null;
      if (rec && rec.sph !== null && rec.sph !== undefined) {
        var diff = avg - rec.sph;
        trialsBox.appendChild(util.el('div', {
          class: 'notice info', style: { marginTop: '.5rem' },
          text: t('gl.lensVsValue', { e: util.num(avg, 2), r: rec.sph, d: (diff > 0 ? '+' : '') + util.num(diff, 2) })
        }));
      } else {
        trialsBox.appendChild(util.el('p', { class: 'muted xs', text: t('gl.lensNoRecorded') }));
      }

      trialsBox.appendChild(util.el('button', {
        class: 'btn primary', type: 'button', text: t('gl.lensSave'),
        style: { marginTop: '.5rem' },
        onclick: function () {
          store.addMeasurement({
            type: 'lens', correction: 'none', eye: eye,
            distanceCm: trials[trials.length - 1].distanceCm,
            ppmm: optics.ppmm(),
            value: { dioptre: Math.round(avg * 100) / 100, trialCount: trials.length }
          });
          store.state.lensTrials = store.state.lensTrials.filter(function (x) { return x.eye !== eye; });
          store.save();
          renderTrials();
          ui.toast(t('c.saved'));
        }
      }));
    }
    renderTrials();

    card.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.6rem' }, text: t('gl.lensPlusOnly') }));
    card.appendChild(ui.notice('warn', t('honest.short'), t('gl.lensCaveat')));
    return card;
  }

  /* ---------------------------------------------------------------------------
     الصفحة — page
     ------------------------------------------------------------------------- */
  function glassesView(root) {
    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('gl.title'), t('gl.why'), null));
    wrap.appendChild(ui.notice('info', t('honest.short'), t('honest.long')));
    wrap.appendChild(util.el('div', { style: { marginTop: '.8rem' } }, [prescriptionCard()]));
    wrap.appendChild(prescriptionList());
    wrap.appendChild(lensCard());
    root.appendChild(wrap);
  }

  NZ.router.register('glasses', glassesView);
})(window.NZ = window.NZ || {});
