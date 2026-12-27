/* =============================================================================
   نظر | Nazar — السجل والاتجاهات (log, trends, export)
   كل قياس وجلسة محفوظين على الجهاز فقط. التصدير ملف JSON أو CSV.
   Every measurement and session stays on this device; export as JSON or CSV.
   ============================================================================= */
(function (NZ) {
  'use strict';

  var t = NZ.t, util = NZ.util, ui = NZ.ui, store = NZ.store, router = NZ.router;

  var TEST_LABEL = {
    acuity: 'test.acuity.name', contrast: 'test.contrast.name', astig: 'test.astig.name',
    amsler: 'test.amsler.name', colour: 'test.colour.name', lens: 'gl.lensPower'
  };

  function measurementItem(m) {
    var item = util.el('div', { class: 'item' });
    var head = util.el('div', { class: 'item-head' });
    var left = util.el('div', { class: 'row', style: { gap: '.4rem' } });
    left.appendChild(util.el('b', { class: 'item-title', text: t(TEST_LABEL[m.type] || m.type) }));
    left.appendChild(ui.modeChip(m.correction));
    left.appendChild(util.el('span', { class: 'chip', text: t('c.' + m.eye) }));
    head.appendChild(left);
    head.appendChild(util.el('span', { class: 'item-sub', text: NZ.i18n.dateTime(m.date) }));
    item.appendChild(head);
    item.appendChild(util.el('div', { class: 'small', text: NZ.compare.summary(m) }));

    var det = util.el('details', { style: { marginTop: '.3rem' } });
    det.appendChild(util.el('summary', { class: 'xs muted', text: t('c.details') }));
    var kv = util.el('dl', { class: 'kv', style: { marginTop: '.3rem' } });
    kv.appendChild(util.el('dt', { text: t('c.distance') }));
    kv.appendChild(util.el('dd', { text: (m.distanceCm || '—') + ' ' + t('c.cm') }));
    kv.appendChild(util.el('dt', { text: 'px/mm' }));
    kv.appendChild(util.el('dd', { text: m.ppmm ? Number(m.ppmm).toFixed(2) : '—' }));
    if (m.stale) {
      kv.appendChild(util.el('dt', { text: t('cal.title') }));
      kv.appendChild(util.el('dd', { text: t('cal.deviceChanged') }));
    }
    if (m.type === 'acuity' && m.value) {
      kv.appendChild(util.el('dt', { text: 'logMAR' }));
      kv.appendChild(util.el('dd', { text: util.num(m.value.logmar, 1) }));
      kv.appendChild(util.el('dt', { text: t('test.trials') }));
      kv.appendChild(util.el('dd', { text: m.value.trials + ' · ' + m.value.correct + ' ✓' }));
    }
    if (m.type === 'contrast' && m.value && m.value.freqs) {
      m.value.freqs.forEach(function (f) {
        kv.appendChild(util.el('dt', { text: f.cpd + ' ' + t('test.cpd') }));
        kv.appendChild(util.el('dd', { text: util.num(f.threshold, 1) + '%' }));
      });
    }
    if (m.type === 'amsler' && m.value) {
      kv.appendChild(util.el('dt', { text: t('test.amslerMarked') }));
      kv.appendChild(util.el('dd', { text: String((m.value.marked || []).length) }));
    }
    if (m.type === 'colour' && m.value) {
      kv.appendChild(util.el('dt', { text: t('test.colourScore', { n: m.value.correct, total: m.value.total }) }));
      kv.appendChild(util.el('dd', { text: m.value.controlOk ? '✓' : '!' }));
    }
    det.appendChild(kv);
    det.appendChild(util.el('button', {
      class: 'btn ghost sm', type: 'button', text: t('c.delete'),
      onclick: function () {
        store.state.measurements = store.state.measurements.filter(function (x) { return x.id !== m.id; });
        store.save();
        router.go('log');
      }
    }));
    item.appendChild(det);
    return item;
  }

  /* رسم الاتجاه — trend chart for one test, one mode, one eye */
  function trendCard(testType, title) {
    var card = util.el('div', { class: 'card' });
    card.appendChild(util.el('h3', { text: title }));
    card.appendChild(util.el('p', { class: 'muted xs', text: t('log.modeSeries') }));

    var mode = 'none', eye = 'right';
    var controls = util.el('div', { class: 'row', style: { marginBottom: '.5rem' } });
    var modeSeg = ui.segmented([
      { value: 'none', label: t('corr.without') },
      { value: 'glasses', label: t('corr.with') }
    ], mode, function (v) { mode = v; draw(); });
    var eyeSeg = ui.segmented([
      { value: 'right', label: t('c.right') },
      { value: 'left', label: t('c.left') }
    ], eye, function (v) { eye = v; draw(); });
    controls.appendChild(modeSeg);
    controls.appendChild(eyeSeg);
    card.appendChild(controls);

    var chartHost = util.el('div', { class: 'chart-wrap' });
    card.appendChild(chartHost);

    function draw() {
      util.clear(chartHost);
      var pts = store.state.measurements.filter(function (m) {
        return m.type === testType && m.correction === mode && m.eye === eye;
      }).map(function (m) {
        var y = null;
        if (testType === 'acuity') y = m.value.logmar;
        if (testType === 'contrast') y = m.value.freqs && m.value.freqs[0] ? m.value.freqs[0].threshold : null;
        if (testType === 'colour') y = m.value.correct;
        if (testType === 'astig') y = m.value.axis;
        return y === null || y === undefined ? null : { x: new Date(m.date).getTime(), y: y };
      }).filter(Boolean);

      if (pts.length < 2) {
        chartHost.appendChild(util.el('p', { class: 'muted small', text: t('log.trendEmpty') }));
        return;
      }
      chartHost.appendChild(NZ.chart({
        series: [{ label: t('corr.' + (mode === 'glasses' ? 'with' : 'without')), points: pts }],
        height: 200,
        label: title,
        yFormat: function (v) { return Number(v).toFixed(1); }
      }));
    }
    draw();
    return card;
  }

  /* جلسات أسبوعية — sessions per week chart */
  function sessionsCard() {
    var card = util.el('div', { class: 'card' });
    card.appendChild(util.el('h3', { text: t('log.trendSessions') }));
    var host = util.el('div', { class: 'chart-wrap' });
    card.appendChild(host);

    var weeks = 8;
    var now = new Date();
    var buckets = [];
    for (var i = weeks - 1; i >= 0; i--) {
      var end = new Date(now); end.setDate(now.getDate() - i * 7);
      var start = new Date(end); start.setDate(end.getDate() - 6);
      buckets.push({ start: start, end: end, count: 0 });
    }
    store.state.sessions.forEach(function (s) {
      var d = new Date(s.date);
      buckets.forEach(function (b) {
        if (d >= b.start && d <= new Date(b.end.getTime() + 86399999)) b.count++;
      });
    });
    var total = buckets.reduce(function (a, b) { return a + b.count; }, 0);
    if (!total) {
      host.appendChild(util.el('p', { class: 'muted small', text: t('log.emptySessions') }));
      return card;
    }
    host.appendChild(NZ.chart({
      series: [{
        label: t('log.sessions'),
        points: buckets.map(function (b) { return { x: b.end.getTime(), y: b.count }; })
      }],
      height: 160, label: t('log.trendSessions'), yMin: 0, yStep: 1,
      yFormat: function (v) { return String(Math.round(v)); }
    }));
    return card;
  }

  function logView(root) {
    var tab = 'measurements';
    var filterTest = 'all', filterMode = 'all';

    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('log.title'), t('log.storageNote'), null));

    var tabs = util.el('div', { style: { marginBottom: '.7rem' } });
    var body = util.el('div');
    wrap.appendChild(tabs);
    wrap.appendChild(body);
    root.appendChild(wrap);

    function renderTabs() {
      util.clear(tabs);
      tabs.appendChild(ui.segmented([
        { value: 'measurements', label: t('log.measurements') },
        { value: 'sessions', label: t('log.sessions') },
        { value: 'trends', label: t('log.trends') }
      ], tab, function (v) { tab = v; render(); }));
    }

    function render() {
      renderTabs();
      util.clear(body);
      if (tab === 'measurements') renderMeasurements();
      else if (tab === 'sessions') renderSessions();
      else renderTrends();
    }

    function renderMeasurements() {
      var list = store.state.measurements.slice().sort(function (a, b) {
        return new Date(b.date) - new Date(a.date);
      }).filter(function (m) {
        return (filterTest === 'all' || m.type === filterTest) &&
          (filterMode === 'all' || m.correction === filterMode);
      });

      var filters = util.el('div', { class: 'row', style: { marginBottom: '.6rem' } });
      filters.appendChild(ui.segmented([
        { value: 'all', label: t('log.all') },
        { value: 'acuity', label: t('test.acuity.name') },
        { value: 'contrast', label: t('test.contrast.name') },
        { value: 'astig', label: t('test.astig.name') },
        { value: 'amsler', label: t('test.amsler.name') },
        { value: 'colour', label: t('test.colour.name') }
      ], filterTest, function (v) { filterTest = v; render(); }));
      filters.appendChild(ui.segmented([
        { value: 'all', label: t('log.all') },
        { value: 'none', label: t('corr.without') },
        { value: 'glasses', label: t('corr.with') }
      ], filterMode, function (v) { filterMode = v; render(); }));
      body.appendChild(filters);

      if (!list.length) {
        body.appendChild(util.el('p', { class: 'muted', text: t('log.emptyMeasure') }));
      } else {
        var l = util.el('div', { class: 'list' });
        list.forEach(function (m) { l.appendChild(measurementItem(m)); });
        body.appendChild(l);
      }

      /* تصدير واستيراد — export / import / clear */
      var tools = util.el('div', { class: 'card', style: { marginTop: '.9rem' } });
      tools.appendChild(util.el('h3', { text: t('c.export') }));
      var row = util.el('div', { class: 'row' });
      row.appendChild(util.el('button', {
        class: 'btn', type: 'button', text: t('log.exportJson'),
        onclick: function () { NZ.export.json(); ui.toast(t('log.exported')); }
      }));
      row.appendChild(util.el('button', {
        class: 'btn', type: 'button', text: t('log.exportCsv'),
        onclick: function () { NZ.export.csv(); ui.toast(t('log.exported')); }
      }));
      var fileInput = util.el('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' } });
      fileInput.addEventListener('change', function () {
        var f = fileInput.files && fileInput.files[0];
        if (!f) return;
        util.readFile(f, function (txt) {
          try {
            var obj = JSON.parse(txt);
            var n = store.merge(obj);
            ui.toast(t('log.imported', { n: n }));
            render();
          } catch (e) { ui.toast(t('err.title')); }
        });
      });
      row.appendChild(fileInput);
      row.appendChild(util.el('button', {
        class: 'btn', type: 'button', text: t('log.importJson'),
        onclick: function () { fileInput.click(); }
      }));
      tools.appendChild(row);
      tools.appendChild(util.el('button', {
        class: 'btn danger', type: 'button', text: t('log.clear'),
        style: { marginTop: '.6rem' },
        onclick: function () {
          ui.modal(t('log.clear'), [util.el('p', { text: t('log.clearConfirm') })], [
            { label: t('c.cancel') },
            {
              label: t('c.delete'), kind: 'danger', onClick: function () {
                store.reset();
                NZ.i18n.setLang(store.state.settings.lang);
                router.go('home');
              }
            }
          ]);
        }
      }));
      tools.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.5rem' }, text: t('log.storageNote') }));
      body.appendChild(tools);
    }

    function renderSessions() {
      var list = store.state.sessions.slice().sort(function (a, b) {
        return new Date(b.date) - new Date(a.date);
      });
      if (!list.length) {
        body.appendChild(util.el('p', { class: 'muted', text: t('log.emptySessions') }));
      } else {
        var l = util.el('div', { class: 'list' });
        list.slice(0, 100).forEach(function (s) {
          var ex = NZ.exercises.EX[s.exerciseId];
          var item = util.el('div', { class: 'item' });
          var head = util.el('div', { class: 'item-head' });
          head.appendChild(util.el('b', {
            class: 'item-title',
            text: ex ? t('ex.' + ex.id + '.name') : s.exerciseId
          }));
          head.appendChild(util.el('span', { class: 'item-sub', text: NZ.i18n.dateTime(s.date) }));
          item.appendChild(head);
          item.appendChild(util.el('div', {
            class: 'small muted',
            text: util.clock(s.seconds) + ' · ' + (s.completed ? t('ex.completed') : t('ex.partial'))
          }));
          l.appendChild(item);
        });
        body.appendChild(l);
      }
      body.appendChild(util.el('div', { style: { marginTop: '.8rem' } }, [sessionsCard()]));
    }

    function renderTrends() {
      body.appendChild(util.el('div', { class: 'grid cols-2' }, [
        trendCard('acuity', t('log.trendAcuity')),
        trendCard('contrast', t('log.trendContrast'))
      ]));
      body.appendChild(util.el('div', { style: { marginTop: '.8rem' } }, [sessionsCard()]));
      body.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.6rem' }, text: t('honest.compare') }));
    }

    render();
  }

  NZ.router.register('log', logView);
})(window.NZ = window.NZ || {});
