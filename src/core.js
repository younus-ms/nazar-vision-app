/* =============================================================================
   نظر | Nazar — النواة (core)
   يحتوي على: التخزين المحلي، حسابات البصريات، الموجّه بين الصفحات، ومكوّنات واجهة.
   Contains: local store, optics math, hash router and UI primitives.
   لا يوجد أي طلب شبكة في هذا الملف — no network access anywhere here.
   ============================================================================= */
(function (NZ) {
  'use strict';

  var T = function (k, v) { return NZ.i18n.t(k, v); };

  /* ---------------------------------------------------------------------------
     1) أدوات عامة — utilities
     ------------------------------------------------------------------------- */
  var util = {
    /* إنشاء عنصر DOM باختصار — createElement helper */
    el: function (tag, attrs, children) {
      var node = document.createElement(tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (k) {
          var v = attrs[k];
          if (v === null || v === undefined || v === false) return;
          if (k === 'class') node.className = v;
          else if (k === 'text') node.textContent = v;
          else if (k === 'html') node.innerHTML = v;
          else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
          else if (k.slice(0, 2) === 'on' && typeof v === 'function') node.addEventListener(k.slice(2), v);
          else if (k === 'dataset') Object.keys(v).forEach(function (d) { node.dataset[d] = v[d]; });
          else if (v === true) node.setAttribute(k, '');
          else node.setAttribute(k, v);
        });
      }
      (children || []).forEach(function (c) {
        if (c === null || c === undefined || c === false) return;
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
      return node;
    },
    clear: function (node) { while (node.firstChild) node.removeChild(node.firstChild); return node; },
    uid: function () {
      return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    },
    clamp: function (v, a, b) { return Math.min(b, Math.max(a, v)); },
    /* تنزيل ملف من الذاكرة — trigger a local file download (offline) */
    download: function (name, text, mime) {
      var blob = new Blob([text], { type: mime || 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
    },
    /* قراءة ملف اختاره المستخدم — read a chosen file as text */
    readFile: function (file, cb) {
      var r = new FileReader();
      r.onload = function () { cb(String(r.result || '')); };
      r.onerror = function () { cb(null); };
      r.readAsText(file);
    },
    pad: function (n) { return n < 10 ? '0' + n : String(n); },
    /* مفتاح اليوم المحلي — local date key YYYY-MM-DD */
    dayKey: function (d) {
      d = d || new Date();
      return d.getFullYear() + '-' + util.pad(d.getMonth() + 1) + '-' + util.pad(d.getDate());
    },
    /* مدة بصيغة د:ث — mm:ss */
    clock: function (sec) {
      sec = Math.max(0, Math.round(sec));
      var m = Math.floor(sec / 60), s = sec % 60;
      return util.pad(m) + ':' + util.pad(s);
    },
    num: function (v, d) {
      if (v === null || v === undefined || isNaN(v)) return '—';
      return Number(v).toFixed(d === undefined ? 1 : d);
    }
  };

  /* ---------------------------------------------------------------------------
     2) التخزين — persistent store (localStorage, device only)
     ------------------------------------------------------------------------- */
  var KEY = 'nazar.v1';
  var DEFAULT_STATE = {
    version: 1,
    settings: {
      lang: 'ar',            // اللغة الافتراضية — default language
      theme: 'light',
      reduceMotion: false,
      distanceCm: 40,
      optotype: 'E'          // 'E' = tumbling E, 'C' = Landolt C
    },
    calibration: null,       // { ppmm, deviceSig, date, method }
    measurements: [],        // { id, type, correction, eye, date, distanceCm, ppmm, value, stale }
    sessions: [],            // { id, exerciseId, date, seconds, completed }
    prescriptions: [],       // { id, date, od:{sph,cyl,axis,add}, os:{...}, pd }
    lensTrials: [],          // { id, date, eye, distanceCm, dioptre }
    plan: { done: {} }       // { done: { 'YYYY-MM-DD': ['exId', ...] } }
  };

  var storageOk = true;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var store = {
    state: clone(DEFAULT_STATE),
    load: function () {
      try {
        var raw = localStorage.getItem(KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          /* دمج آمن مع الافتراضي — merge with defaults so old backups still open */
          store.state = Object.assign(clone(DEFAULT_STATE), parsed);
          store.state.settings = Object.assign(clone(DEFAULT_STATE.settings), parsed.settings || {});
          store.state.plan = Object.assign({ done: {} }, parsed.plan || {});
          ['measurements', 'sessions', 'prescriptions', 'lensTrials'].forEach(function (k) {
            if (!Array.isArray(store.state[k])) store.state[k] = [];
          });
        }
      } catch (e) {
        storageOk = false;
      }
      return store.state;
    },
    save: function () {
      try {
        localStorage.setItem(KEY, JSON.stringify(store.state));
        storageOk = true;
      } catch (e) {
        storageOk = false;
        NZ.ui.toast(T('err.storage'));
      }
    },
    ok: function () { return storageOk; },
    settings: function () { return store.state.settings; },
    /* إضافة قياس — append a measurement record */
    addMeasurement: function (m) {
      m.id = util.uid();
      m.date = m.date || new Date().toISOString();
      store.state.measurements.push(m);
      store.save();
      return m;
    },
    addSession: function (s) {
      s.id = util.uid();
      s.date = s.date || new Date().toISOString();
      store.state.sessions.push(s);
      store.save();
      return s;
    },
    addPrescription: function (p) {
      p.id = util.uid();
      p.date = p.date || new Date().toISOString();
      store.state.prescriptions.push(p);
      store.save();
      return p;
    },
    addLensTrial: function (t) {
      t.id = util.uid();
      t.date = t.date || new Date().toISOString();
      store.state.lensTrials.push(t);
      store.save();
      return t;
    },
    latestPrescription: function () {
      var list = store.state.prescriptions.slice().sort(function (a, b) {
        return new Date(b.date) - new Date(a.date);
      });
      return list[0] || null;
    },
    /* آخر قياس بنفس النوع والعين والوضع — newest matching measurement */
    lastMeasurement: function (type, eye, correction, before) {
      var list = store.state.measurements.filter(function (m) {
        return m.type === type && m.eye === eye && m.correction === correction &&
          (!before || new Date(m.date) < new Date(before));
      }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
      return list[0] || null;
    },
    /* آخر قياس بالوضع المقابل لنفس الاختبار والعين — matching record in the other mode */
    oppositeMode: function (type, eye, correction, excludeId) {
      var want = correction === 'glasses' ? 'none' : 'glasses';
      var list = store.state.measurements.filter(function (m) {
        return m.type === type && m.eye === eye && m.correction === want && m.id !== excludeId;
      }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
      return list[0] || null;
    },
    reset: function () {
      store.state = clone(DEFAULT_STATE);
      store.save();
    },
    merge: function (obj) {
      var added = 0;
      ['measurements', 'sessions', 'prescriptions', 'lensTrials'].forEach(function (k) {
        var incoming = Array.isArray(obj[k]) ? obj[k] : [];
        var seen = {};
        store.state[k].forEach(function (x) { seen[x.id] = true; });
        incoming.forEach(function (x) {
          if (!x || !x.id || seen[x.id]) return;
          store.state[k].push(x); seen[x.id] = true; added++;
        });
      });
      if (obj.settings && !store.state.settings.lang) store.state.settings = Object.assign(store.state.settings, obj.settings);
      store.save();
      return added;
    }
  };

  /* ---------------------------------------------------------------------------
     3) حسابات البصريات — optics math
     المرجع: رمز 5 دقائق قوسية (5 arcmin) = 1.0 لوجمار.
     Reference: a 5 arc-minute optotype is logMAR 0 (6/6 or 20/20).
     ------------------------------------------------------------------------- */
  var ARCMIN_PER_DEG = 1 / 60;
  var LOGMAR_UNIT = 5 * ARCMIN_PER_DEG * Math.PI / 180;  // ≈ 0.0014544 rad

  var optics = {
    /* معامل التحويل من المعايرة — px per mm, or null */
    ppmm: function () {
      var c = store.state.calibration;
      return c && c.ppmm > 0 ? c.ppmm : null;
    },
    mmToPx: function (mm) {
      var p = optics.ppmm();
      return p ? mm * p : null;
    },
    pxToMm: function (px) {
      var p = optics.ppmm();
      return p ? px / p : null;
    },
    /* حجم الرمز بالمليمتر لمسافة ولوجمار معينين — optotype height in mm */
    optotypeMm: function (logmar, distanceCm) {
      var d = distanceCm * 10; // mm
      return d * LOGMAR_UNIT * Math.pow(10, logmar);
    },
    /* عدد البكسلات في درجة بصرية واحدة — pixels per degree of visual angle */
    pxPerDeg: function (distanceCm) {
      var p = optics.ppmm();
      if (!p) return null;
      return (distanceCm * 10) * Math.tan(Math.PI / 180) * p;
    },
    /* سنيلين 6/س — Snellen denominator for a logMAR */
    snellen6: function (logmar) { return 6 * Math.pow(10, logmar); },
    snellen20: function (logmar) { return 20 * Math.pow(10, logmar); },
    logmarFromSnellen: function (den6) { return Math.log(den6 / 6) / Math.LN10; },
    /* نص سنيلين مقرّب لأقرب قيمة معتادة — rounded conventional Snellen label */
    snellenLabel: function (logmar) {
      var table = [
        [1.0, '6/60', '20/200'], [0.9, '6/48', '20/160'], [0.8, '6/38', '20/125'],
        [0.7, '6/30', '20/100'], [0.6, '6/24', '20/80'], [0.5, '6/19', '20/63'],
        [0.4, '6/15', '20/50'], [0.3, '6/12', '20/40'], [0.2, '6/9.5', '20/32'],
        [0.1, '6/7.5', '20/25'], [0.0, '6/6', '20/20'], [-0.1, '6/4.8', '20/16'],
        [-0.2, '6/3.8', '20/12.5']
      ];
      var best = table[0];
      table.forEach(function (row) {
        if (Math.abs(row[0] - logmar) < Math.abs(best[0] - logmar)) best = row;
      });
      return best[1] + ' (' + best[2] + ')';
    },
    /* المسافة القصوى المعقولة لقياس حدّة النظر على شاشة — practical limit note */
    minPxFor: function (logmar, distanceCm) {
      var mm = optics.optotypeMm(logmar, distanceCm);
      var p = optics.ppmm();
      if (!p) return 0;
      return mm * p;
    }
  };

  /* ---------------------------------------------------------------------------
     4) مقارنة القياسين (بدون/بالنظارة) — comparison between the two modes
     كل اختبار بيقارن بوحدته — each test compares in its own units.
     ------------------------------------------------------------------------- */
  var compare = {
    /* ترجع {ar,en,dir} أو null — returns a readable difference or null */
    diff: function (a, b) {
      if (!a || !b) return null;
      var type = a.type;
      var va = a.value || {}, vb = b.value || {};
      if (type === 'acuity') {
        var dLog = (vb.logmar - va.logmar);
        return {
          unit: 'lines',
          amount: Math.round(dLog * 10) / 10,
          better: dLog < -0.05 ? 'glasses' : (dLog > 0.05 ? 'none' : 'same'),
          text: T('test.lines') + ': ' + (dLog > 0 ? '+' : '') + (Math.round(dLog * 10) / 10),
          detail: (va.snellen || '') + ' → ' + (vb.snellen || '')
        };
      }
      if (type === 'contrast') {
        var ta = (va.freqs && va.freqs[0]) ? va.freqs[0].threshold : null;
        var tb = (vb.freqs && vb.freqs[0]) ? vb.freqs[0].threshold : null;
        if (ta && tb) {
          var rel = (tb - ta) / ta * 100;
          return {
            unit: '%',
            amount: Math.round(rel),
            better: rel < -5 ? 'glasses' : (rel > 5 ? 'none' : 'same'),
            text: 'Δ ' + (rel > 0 ? '+' : '') + Math.round(rel) + '%',
            detail: util.num(ta, 1) + '% → ' + util.num(tb, 1) + '%'
          };
        }
      }
      if (type === 'astig') {
        if (!va.axis && !vb.axis) return { unit: 'deg', amount: 0, better: 'same', text: '—', detail: '' };
        var ax = va.axis, bx = vb.axis;
        if (ax === null || bx === null) {
          return { unit: 'deg', amount: null, better: 'same', text: T('test.astigNone'), detail: '' };
        }
        var dd = Math.abs(((bx - ax) % 180 + 180) % 180);
        if (dd > 90) dd = 180 - dd;
        return { unit: 'deg', amount: dd, better: 'same', text: dd + '°', detail: ax + '° → ' + bx + '°' };
      }
      if (type === 'amsler') {
        var ma = (va.marked || []).length, mb = (vb.marked || []).length;
        return {
          unit: 'cells', amount: mb - ma,
          better: mb < ma ? 'glasses' : (mb > ma ? 'none' : 'same'),
          text: ma + ' → ' + mb, detail: T('test.amslerMarked')
        };
      }
      if (type === 'colour') {
        var sa = va.correct || 0, sb = vb.correct || 0;
        return {
          unit: 'plates', amount: sb - sa,
          better: sb > sa ? 'glasses' : (sb < sa ? 'none' : 'same'),
          text: sa + ' → ' + sb, detail: ''
        };
      }
      return null;
    },
    /* عرض المقارنة كبطاقة — render the comparison card */
    render: function (container, current, other) {
      var box = util.el('div', { class: 'card' });
      box.appendChild(util.el('h3', { text: T('corr.compareTitle') }));
      if (!other) {
        box.appendChild(util.el('p', { class: 'muted small', text: T('corr.noPair') }));
        return box;
      }
      var d = compare.diff(current, other);
      var curMode = current.correction === 'glasses' ? T('corr.with') : T('corr.without');
      var othMode = other.correction === 'glasses' ? T('corr.with') : T('corr.without');
      var kv = util.el('dl', { class: 'kv' });
      kv.appendChild(util.el('dt', { text: T('c.estimate') + ' — ' + curMode }));
      kv.appendChild(util.el('dd', { text: compare.summary(current) }));
      kv.appendChild(util.el('dt', { text: T('c.estimate') + ' — ' + othMode }));
      kv.appendChild(util.el('dd', { text: compare.summary(other) }));
      if (d) {
        kv.appendChild(util.el('dt', { text: T('corr.diff') }));
        kv.appendChild(util.el('dd', { text: d.text + (d.detail ? ' — ' + d.detail : '') }));
      }
      box.appendChild(kv);
      if (d && d.better !== 'same') {
        box.appendChild(util.el('p', {
          class: 'small', style: { marginTop: '.5rem' },
          text: (d.better === 'glasses' ? T('corr.improved') : T('corr.worse')) + ' — ' + d.text
        }));
      } else if (d) {
        box.appendChild(util.el('p', { class: 'small', text: T('corr.same') }));
      }
      box.appendChild(util.el('p', { class: 'muted xs', text: T('corr.pairAge', { d: NZ.i18n.date(other.date) }) }));
      box.appendChild(util.el('div', { class: 'legal', style: { marginTop: '.6rem' }, text: T('honest.compare') }));
      return box;
    },
    /* نص مختصر للقياس — one-line summary of a measurement */
    summary: function (m) {
      var v = m.value || {};
      if (m.type === 'acuity') return (v.snellen || '') + ' · logMAR ' + util.num(v.logmar, 1);
      if (m.type === 'contrast') {
        return (v.freqs || []).map(function (f) { return f.cpd + ' cpd: ' + util.num(f.threshold, 1) + '%'; }).join(' · ');
      }
      if (m.type === 'astig') return v.axis === null || v.axis === undefined ? T('test.astigNone') : v.axis + '°';
      if (m.type === 'amsler') return (v.marked || []).length ? ((v.marked || []).length + ' ' + T('test.amslerMarked')) : T('test.amslerClean');
      if (m.type === 'colour') return (v.correct || 0) + '/' + (v.total || 0);
      if (m.type === 'lens') return util.num(v.dioptre, 2) + ' D';
      return '';
    }
  };

  /* ---------------------------------------------------------------------------
     5) الموجّه — hash router (#/route/param)
     ------------------------------------------------------------------------- */
  var router = {
    views: {},
    current: '',
    register: function (name, fn) { router.views[name] = fn; },
    go: function (route, opts) {
      if (location.hash === '#/' + route) { router.render(); }
      else location.hash = '#/' + route;
      if (opts && opts.replace) history.replaceState(null, '', '#/' + route);
    },
    parse: function () {
      var h = (location.hash || '#/home').replace(/^#\/?/, '');
      var parts = h.split('/');
      return { name: parts[0] || 'home', param: parts[1] || '' };
    },
    render: function () {
      var r = router.parse();
      var view = router.views[r.name] || router.views['home'];
      router.current = r.name;
      var main = document.getElementById('view');
      if (!main) return;
      util.clear(main);
      try {
        view(main, r.param);
      } catch (e) {
        main.appendChild(util.el('div', { class: 'notice danger', text: T('err.body') }));
        if (window.console) console.error(e);
      }
      NZ.ui.syncNav(r.name);
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    }
  };

  /* ---------------------------------------------------------------------------
     6) مكوّنات الواجهة — UI components
     ------------------------------------------------------------------------- */
  var ui = {
    /* بطاقة — card */
    card: function (opts) {
      var o = opts || {};
      var c = util.el('div', { class: 'card' + (o.cls ? ' ' + o.cls : '') });
      if (o.title) c.appendChild(util.el('h2', { text: o.title }));
      if (o.body) c.appendChild(util.el('p', { class: o.bodyClass || '', text: o.body }));
      (o.children || []).forEach(function (x) { if (x) c.appendChild(x); });
      return c;
    },
    /* تنبيه — notice */
    notice: function (kind, title, body) {
      var icons = { info: 'ℹ', warn: '!', danger: '!', ok: '✓' };
      var n = util.el('div', { class: 'notice ' + kind, role: kind === 'danger' ? 'alert' : 'note' });
      n.appendChild(util.el('span', { class: 'notice-ico', text: icons[kind] || 'ℹ' }));
      var box = util.el('div');
      if (title) box.appendChild(util.el('b', { text: title, style: { display: 'block', marginBottom: '.2rem' } }));
      if (body) box.appendChild(util.el('div', { text: body }));
      n.appendChild(box);
      return n;
    },
    /* قائمة العلامات الخطرة — red flags list */
    redFlags: function (compact) {
      var box = util.el('div', { class: 'notice danger' });
      box.appendChild(util.el('span', { class: 'notice-ico', text: '!' }));
      var inner = util.el('div');
      inner.appendChild(util.el('b', { text: T('honest.flagTitle') }));
      var ul = util.el('ul', { class: 'flag-list', style: { marginTop: '.35rem' } });
      ['honest.flag1', 'honest.flag2', 'honest.flag3', 'honest.flag4', 'honest.flag5', 'honest.flag6']
        .forEach(function (k) { ul.appendChild(util.el('li', { text: T(k) })); });
      inner.appendChild(ul);
      if (!compact) inner.appendChild(util.el('p', { class: 'small', style: { marginTop: '.4rem' }, text: T('honest.flagFoot') }));
      box.appendChild(inner);
      return box;
    },
    /* شريحة وضع القياس — correction chip */
    modeChip: function (correction) {
      return util.el('span', {
        class: 'chip ' + (correction === 'glasses' ? 'brand' : ''),
        text: correction === 'glasses' ? T('corr.with') : T('corr.without')
      });
    },
    /* اختيار من عدة — segmented control */
    segmented: function (options, value, onChange, opts) {
      var wrap = util.el('div', { class: 'segmented', role: 'group', 'aria-label': (opts && opts.label) || '' });
      options.forEach(function (o) {
        var b = util.el('button', {
          type: 'button', text: o.label,
          'aria-pressed': o.value === value ? 'true' : 'false',
          onclick: function () {
            Array.prototype.forEach.call(wrap.children, function (x) { x.setAttribute('aria-pressed', 'false'); });
            b.setAttribute('aria-pressed', 'true');
            onChange(o.value);
          }
        });
        wrap.appendChild(b);
      });
      return wrap;
    },
    /* حوار — modal dialog */
    modal: function (title, children, actions) {
      var back = util.el('div', { class: 'modal-backdrop', role: 'dialog', 'aria-modal': 'true' });
      var box = util.el('div', { class: 'modal' });
      box.appendChild(util.el('h2', { text: title }));
      (children || []).forEach(function (c) { if (c) box.appendChild(c); });
      var row = util.el('div', { class: 'row end', style: { marginTop: '1rem' } });
      (actions || []).forEach(function (a) {
        row.appendChild(util.el('button', {
          class: 'btn ' + (a.kind || ''), type: 'button', text: a.label,
          onclick: function () {
            if (a.onClick && a.onClick() === false) return;
            back.remove();
          }
        }));
      });
      box.appendChild(row);
      back.appendChild(box);
      document.body.appendChild(back);
      return { el: back, close: function () { back.remove(); } };
    },
    toast: function (msg) {
      var host = document.querySelector('.toast');
      if (!host) { host = util.el('div', { class: 'toast' }); document.body.appendChild(host); }
      util.clear(host);
      host.appendChild(util.el('div', { text: msg }));
      clearTimeout(ui._toastTimer);
      ui._toastTimer = setTimeout(function () { util.clear(host); }, 2600);
    },
    /* سطر صدق مختصر أعلى الاختبار — compact honesty line where the test is taken */
    honestLine: function () {
      return util.el('div', {
        class: 'row',
        style: {
          gap: '.4rem', alignItems: 'center', padding: '.45rem .7rem',
          background: 'var(--brand-soft)', border: '1px solid color-mix(in srgb, var(--brand) 20%, transparent)',
          borderRadius: 'var(--r-sm)', margin: '.2rem 0 .5rem'
        }
      }, [
        util.el('span', { class: 'chip brand', text: T('honest.short') }),
        util.el('span', { class: 'xs muted', text: T('honest.noDiag') })
      ]);
    },
    /* سطر المعايرة والمسافة — the calibration and distance a result was taken at */
    calibLine: function (m) {
      var parts = [];
      if (m.distanceCm) parts.push(T('c.distance') + ': ' + m.distanceCm + ' ' + T('c.cm'));
      if (m.ppmm) parts.push(T('set.calibration') + ': ' + Number(m.ppmm).toFixed(2) + ' px/mm');
      if (!parts.length) return null;
      return util.el('p', { class: 'xs muted', style: { marginTop: '.4rem' }, text: parts.join(' · ') });
    },
    /* بطاقة إخلاء المسؤولية القصيرة — short screening disclaimer */
    honest: function (kind) {
      var body = kind === 'exercises' ? T('honest.exercises') : (kind === 'compare' ? T('honest.compare') : T('honest.long'));
      return util.el('div', { class: 'legal', text: body });
    },
    /* زر رجوع — back button */
    backBtn: function (to) {
      return util.el('button', {
        class: 'btn ghost sm', type: 'button', text: '‹ ' + T('c.back'),
        onclick: function () { router.go(to || 'home'); }
      });
    },
    /* عنوان صفحة — page header */
    pageHead: function (title, sub, right) {
      var head = util.el('div', { class: 'row between', style: { marginBottom: '.8rem' } });
      var left = util.el('div');
      left.appendChild(util.el('h1', { text: title, style: { marginBottom: '.1rem' } }));
      if (sub) left.appendChild(util.el('p', { class: 'muted small', text: sub, style: { margin: 0 } }));
      head.appendChild(left);
      if (right) head.appendChild(right);
      return head;
    },
    /* تفعيل الروابط في الشريط الجانبي والشريط السفلي — nav state */
    syncNav: function (name) {
      var map = { home: 'home', tests: 'tests', 'test': 'tests', exercises: 'exercises', exercise: 'exercises', plan: 'exercises', log: 'log', glasses: 'glasses', settings: 'settings' };
      var active = map[name] || '';
      Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (b) {
        if (b.dataset.nav === active) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
      });
    }
  };

  /* ---------------------------------------------------------------------------
     7) رسم بياني بسيط (SVG) — tiny line chart
     ------------------------------------------------------------------------- */
  function lineChart(opts) {
    var w = opts.width || 640, h = opts.height || 220;
    var pad = { t: 14, r: 26, b: 30, l: 40 };
    var series = (opts.series || []).filter(function (s) { return s.points && s.points.length; });
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('class', 'chart');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.label || '');
    svg.setAttribute('width', '100%');

    if (!series.length) {
      var t = document.createElementNS(svgNS, 'text');
      t.setAttribute('x', w / 2); t.setAttribute('y', h / 2);
      t.setAttribute('text-anchor', 'middle');
      t.textContent = opts.emptyText || '';
      svg.appendChild(t);
      return svg;
    }

    var xs = [], ys = [];
    series.forEach(function (s) {
      s.points.forEach(function (p) { xs.push(+p.x); ys.push(+p.y); });
    });
    var xMin = Math.min.apply(null, xs), xMax = Math.max.apply(null, xs);
    var yMin = Math.min.apply(null, ys), yMax = Math.max.apply(null, ys);
    if (xMin === xMax) { xMin -= 86400000; xMax += 86400000; }
    if (yMin === yMax) { yMin -= 1; yMax += 1; }
    var yPad = (yMax - yMin) * 0.15 || 0.5;
    yMin -= yPad; yMax += yPad;
    if (opts.yMin !== undefined) yMin = opts.yMin;
    if (opts.yMax !== undefined) yMax = opts.yMax;

    var X = function (v) { return pad.l + (v - xMin) / (xMax - xMin) * (w - pad.l - pad.r); };
    var Y = function (v) { return pad.t + (1 - (v - yMin) / (yMax - yMin)) * (h - pad.t - pad.b); };

    function mk(tag, attrs) {
      var e = document.createElementNS(svgNS, tag);
      Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      return e;
    }

    /* خطوط أفقية مع خطوات لطيفة — horizontal grid with nice steps */
    var span = yMax - yMin;
    var steps = [0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100];
    var step = opts.yStep || steps.find(function (x) { return span / x <= 5; }) || span / 4;
    var decimals = step < 1 ? (step < 0.1 ? 2 : 1) : 0;
    var first = Math.ceil(yMin / step) * step;
    for (var v = first; v <= yMax + 1e-9; v += step) {
      var y = Y(v);
      svg.appendChild(mk('line', { x1: pad.l, y1: y, x2: w - pad.r, y2: y, class: 'grid-line' }));
      var label = mk('text', { x: pad.l - 6, y: y + 3, 'text-anchor': 'end' });
      label.textContent = opts.yFormat ? opts.yFormat(v) : v.toFixed(decimals);
      svg.appendChild(label);
    }
    /* تواريخ المحور الأفقي — x labels (first, middle, last) */
    var fmt = opts.xFormat || function (v) {
      var d = new Date(v);
      return d.getDate() + '/' + (d.getMonth() + 1);
    };
    [xMin, (xMin + xMax) / 2, xMax].forEach(function (v, idx) {
      var x = X(v);
      var tx = mk('text', { x: x, y: h - 10, 'text-anchor': idx === 0 ? 'start' : (idx === 2 ? 'end' : 'middle') });
      tx.textContent = fmt(v);
      svg.appendChild(tx);
    });

    series.forEach(function (s, si) {
      var pts = s.points.slice().sort(function (a, b) { return a.x - b.x; });
      var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1); }).join(' ');
      svg.appendChild(mk('path', { d: d, class: si % 2 === 0 ? 'line-a' : 'line-b' }));
      pts.forEach(function (p) {
        svg.appendChild(mk('circle', { cx: X(p.x), cy: Y(p.y), r: 3.2, class: si % 2 === 0 ? 'pt-a' : 'pt-b' }));
      });
    });
    return svg;
  }

  /* ---------------------------------------------------------------------------
     8) التصدير — export helpers
     ------------------------------------------------------------------------- */
  var exporter = {
    json: function () {
      var payload = {
        app: 'nazar', version: NZ.VERSION, exportedAt: new Date().toISOString(),
        settings: store.state.settings, calibration: store.state.calibration,
        measurements: store.state.measurements, sessions: store.state.sessions,
        prescriptions: store.state.prescriptions, lensTrials: store.state.lensTrials
      };
      util.download('nazar-backup-' + util.dayKey() + '.json', JSON.stringify(payload, null, 2), 'application/json');
    },
    csv: function () {
      var rows = [['date', 'test', 'mode', 'eye', 'distance_cm', 'px_per_mm', 'summary', 'value_json']];
      store.state.measurements.slice().sort(function (a, b) { return new Date(a.date) - new Date(b.date); })
        .forEach(function (m) {
          rows.push([
            new Date(m.date).toISOString(), m.type, m.correction, m.eye,
            m.distanceCm || '', m.ppmm ? m.ppmm.toFixed(3) : '',
            compare.summary(m).replace(/,/g, ';'),
            JSON.stringify(m.value || {}).replace(/"/g, "'")
          ]);
        });
      var csv = rows.map(function (r) { return r.join(','); }).join('\r\n');
      util.download('nazar-measurements-' + util.dayKey() + '.csv', '\ufeff' + csv, 'text/csv');
    }
  };

  /* تصدير — expose */
  NZ.util = util;
  NZ.store = store;
  NZ.optics = optics;
  NZ.compare = compare;
  NZ.router = router;
  NZ.ui = ui;
  NZ.chart = lineChart;
  NZ.export = exporter;
  NZ.t = T;
})(window.NZ = window.NZ || {});
