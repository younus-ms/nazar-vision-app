/* =============================================================================
   نظر | Nazar — الهيكل والصفحات العامة (app shell, home, tests, settings)
   يبني الشريط العلوي والقائمة الجانبية والشريط السفلي، ويسجّل صفحات البداية.
   Builds the shell and registers home, tests list and settings views.
   ============================================================================= */
(function (NZ) {
  'use strict';

  var t = NZ.t, util = NZ.util, ui = NZ.ui, store = NZ.store, router = NZ.router;

  /* أيقونات SVG صغيرة — tiny inline icons */
  var ICONS = {
    home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
    eye: 'M12 5c5 0 9 4.5 9 7s-4 7-9 7-9-4.5-9-7 4-7 9-7zm0 3.2A3.8 3.8 0 1 0 12 16a3.8 3.8 0 0 0 0-7.8z',
    activity: 'M3 12h4l2-6 4 12 2-6h6',
    list: 'M4 6h16M4 12h16M4 18h10',
    glasses: 'M2 12h3l2-4h5l2 4h3M7 12a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm10 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    settings: 'M4 7h5M15 7h5M4 12h9M17 12h3M4 17h3M11 17h9M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M19 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M13 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0'
  };
  function icon(name) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'ico');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '20'); svg.setAttribute('height', '20');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', ICONS[name] || ICONS.home);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '1.8');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(p);
    return svg;
  }

  var NAV = [
    { route: 'home', key: 'nav.home', icon: 'home' },
    { route: 'tests', key: 'nav.tests', icon: 'eye' },
    { route: 'exercises', key: 'nav.exercises', icon: 'activity' },
    { route: 'log', key: 'nav.log', icon: 'list' },
    { route: 'glasses', key: 'nav.glasses', icon: 'glasses' }
  ];

  /* ---------------------------------------------------------------------------
     بناء الهيكل — build the shell
     ------------------------------------------------------------------------- */
  function buildShell() {
    var app = document.getElementById('app');
    util.clear(app);

    /* الشريط العلوي — top bar */
    var top = util.el('header', { class: 'topbar' });
    var brand = util.el('div', { class: 'brand' }, [
      util.el('div', { class: 'brand-mark', text: 'ن' }),
      util.el('div', { class: 'brand-text' }, [
        util.el('b', { text: t('app.name') }),
        util.el('small', { text: t('app.tagline') })
      ])
    ]);
    top.appendChild(brand);
    top.appendChild(util.el('div', { class: 'topbar-spacer' }));
    var breakBadge = util.el('span', { class: 'chip brand', id: 'break-badge', hidden: true });
    top.appendChild(breakBadge);
    var langBtn = util.el('button', {
      class: 'icon-btn', type: 'button', title: t('set.language'),
      'aria-label': t('set.language'), text: NZ.i18n.lang === 'ar' ? 'EN' : 'ع',
      onclick: function () {
        var next = NZ.i18n.lang === 'ar' ? 'en' : 'ar';
        store.state.settings.lang = next;
        store.save();
        NZ.i18n.setLang(next);
        buildShell();
        router.render();
      }
    });
    top.appendChild(langBtn);
    var themeBtn = util.el('button', {
      class: 'icon-btn', type: 'button', title: t('set.theme'),
      'aria-label': t('set.theme'),
      text: store.state.settings.theme === 'dark' ? '☀' : '☾',
      onclick: function () {
        var next = store.state.settings.theme === 'dark' ? 'light' : 'dark';
        store.state.settings.theme = next;
        store.save();
        document.documentElement.dataset.theme = next;
        buildShell();
        router.render();
      }
    });
    top.appendChild(themeBtn);
    top.appendChild(util.el('button', {
      class: 'icon-btn', type: 'button', title: t('nav.settings'),
      'aria-label': t('nav.settings'),
      onclick: function () { router.go('settings'); }
    }, [icon('settings')]));
    app.appendChild(top);

    /* الجسم — body with side nav */
    var layout = util.el('div', { class: 'layout' });
    var side = util.el('nav', { class: 'sidenav', 'aria-label': t('app.name') });
    var group = util.el('div', { class: 'nav-group' });
    group.appendChild(util.el('div', { class: 'nav-label', text: t('app.name') }));
    NAV.forEach(function (n) {
      var b = util.el('button', {
        class: 'navlink', type: 'button', dataset: { nav: n.route },
        onclick: function () { router.go(n.route); }
      }, [icon(n.icon), util.el('span', { text: t(n.key) })]);
      group.appendChild(b);
    });
    side.appendChild(group);

    var group2 = util.el('div', { class: 'nav-group' });
    group2.appendChild(util.el('div', { class: 'nav-label', text: t('c.more') }));
    [
      { route: 'plan', key: 'nav.plan', icon: 'activity' },
      { route: 'calibrate', key: 'cal.title', icon: 'settings' },
      { route: 'settings', key: 'nav.settings', icon: 'settings' }
    ].forEach(function (n) {
      group2.appendChild(util.el('button', {
        class: 'navlink', type: 'button', dataset: { nav: n.route },
        onclick: function () { router.go(n.route); }
      }, [icon(n.icon), util.el('span', { text: t(n.key) })]));
    });
    side.appendChild(group2);
    layout.appendChild(side);

    var main = util.el('main', { class: 'main' });
    main.appendChild(util.el('div', { id: 'view' }));
    layout.appendChild(main);
    app.appendChild(layout);

    /* الشريط السفلي — bottom tabs (mobile) */
    var tabs = util.el('nav', { class: 'tabbar', 'aria-label': t('app.name') });
    NAV.forEach(function (n) {
      tabs.appendChild(util.el('button', {
        type: 'button', dataset: { nav: n.route },
        onclick: function () { router.go(n.route); }
      }, [icon(n.icon), util.el('span', { text: t(n.key) })]));
    });
    app.appendChild(tabs);

    /* تذييل — footer */
    var footer = util.el('footer', { class: 'footer', style: { maxWidth: 'var(--maxw)', margin: '1.2rem auto 0', padding: '1rem .9rem 0' } });
    footer.appendChild(util.el('div', { class: 'row' }, [
      util.el('span', { text: t('app.name') + ' · ' + t('set.version', { v: NZ.VERSION }) }),
      util.el('span', { text: '·' }),
      util.el('span', { text: t('honest.short') })
    ]));
    main.appendChild(footer);
  }

  /* ---------------------------------------------------------------------------
     الرئيسية — home
     ------------------------------------------------------------------------- */
  function homeView(root) {
    var wrap = util.el('div', { class: 'view' });
    var calStatus = NZ.calib.status();
    var lastAcuity = store.state.measurements.filter(function (m) { return m.type === 'acuity'; })
      .sort(function (a, b) { return new Date(b.date) - new Date(a.date); })[0];

    /* بطاقة البداية — hero */
    var hero = util.el('div', { class: 'hero' });
    var heroText = util.el('div');
    heroText.appendChild(util.el('div', { class: 'hero-badge', text: t('honest.short') }));
    heroText.appendChild(util.el('h1', { text: t('app.name') }));
    heroText.appendChild(util.el('p', { class: 'lede', text: t('app.tagline') }));
    var heroRow = util.el('div', { class: 'row' });
    if (calStatus === 'none') {
      heroRow.appendChild(util.el('button', {
        class: 'btn primary lg', type: 'button', text: t('cal.save') + ' →',
        onclick: function () { router.go('calibrate'); }
      }));
    } else {
      heroRow.appendChild(util.el('button', {
        class: 'btn primary lg', type: 'button', text: t('c.startTest'),
        onclick: function () { router.go('tests'); }
      }));
    }
    heroRow.appendChild(util.el('button', {
      class: 'btn lg', type: 'button', text: t('ex.startSession'),
      onclick: function () { router.go('exercises'); }
    }));
    heroText.appendChild(heroRow);
    if (calStatus === 'none') {
      heroText.appendChild(util.el('p', { class: 'muted small', style: { marginTop: '.5rem' }, text: t('cal.why') }));
    }
    hero.appendChild(heroText);

    var heroSide = util.el('div', { class: 'card' });
    heroSide.appendChild(util.el('h3', { text: t('corr.compareTitle') }));
    heroSide.appendChild(util.el('p', { class: 'small muted', text: t('corr.hint') }));
    if (lastAcuity) {
      heroSide.appendChild(util.el('div', { class: 'result-hero', style: { marginTop: '.4rem' } }, [
        util.el('div', { class: 'big', text: lastAcuity.value.snellen }),
        util.el('div', { class: 'small muted', text: NZ.compare.summary(lastAcuity) })
      ]));
      heroSide.appendChild(util.el('div', { class: 'row', style: { marginTop: '.4rem' } }, [
        ui.modeChip(lastAcuity.correction),
        util.el('span', { class: 'xs muted', text: NZ.i18n.date(lastAcuity.date) })
      ]));
    }
    hero.appendChild(heroSide);
    wrap.appendChild(hero);

    /* إجراءات سريعة — quick actions */
    var quick = util.el('div', { class: 'quick', style: { marginTop: '.9rem' } });
    [
      { route: 'tests', title: t('nav.tests'), sub: t('test.acuity.desc') },
      { route: 'exercises', title: t('nav.exercises'), sub: t('ex.why') },
      { route: 'log', title: t('nav.log'), sub: t('log.storageNote') },
      { route: 'glasses', title: t('nav.glasses'), sub: t('gl.why') }
    ].forEach(function (q) {
      quick.appendChild(util.el('button', {
        class: 'q', type: 'button',
        onclick: function () { router.go(q.route); }
      }, [
        util.el('b', { text: q.title }),
        util.el('small', { text: q.sub })
      ]));
    });
    wrap.appendChild(quick);

    /* خطة النهاردة — today's plan */
    var todayIdx = new Date().getDay();
    var planList = NZ.exercises.PLAN[todayIdx] || [];
    var doneToday = store.state.plan.done[util.dayKey()] || [];
    var planCard = util.el('div', { class: 'card', style: { marginTop: '.9rem' } });
    planCard.appendChild(util.el('h3', { text: t('ex.plan.title') }));
    if (!planList.length) {
      planCard.appendChild(util.el('p', { class: 'muted small', text: t('ex.plan.rest') }));
    } else {
      var ul = util.el('ul', { style: { paddingInlineStart: '1.1rem' } });
      planList.forEach(function (id) {
        ul.appendChild(util.el('li', {
          text: t('ex.' + id + '.name') + (doneToday.indexOf(id) !== -1 ? ' ✓' : '')
        }));
      });
      planCard.appendChild(ul);
      planCard.appendChild(util.el('button', {
        class: 'btn sm', type: 'button', text: t('ex.plan.startToday'),
        onclick: function () { router.go('exercise/' + planList[0]); }
      }));
    }
    wrap.appendChild(planCard);

    /* علامات الخطر — red flags */
    wrap.appendChild(util.el('div', { style: { marginTop: '.9rem' } }, [ui.redFlags()]));

    /* إخلاء المسؤولية — disclaimers */
    wrap.appendChild(util.el('div', { style: { marginTop: '.9rem' } }, [
      util.el('div', { class: 'legal', text: t('honest.long') }),
      util.el('div', { class: 'legal', style: { marginTop: '.5rem' }, text: t('honest.exercises') })
    ]));

    root.appendChild(wrap);
  }

  /* ---------------------------------------------------------------------------
     صفحة الفحص — tests list
     ------------------------------------------------------------------------- */
  function testsView(root) {
    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('nav.tests'), t('honest.short'), null));
    wrap.appendChild(ui.notice('info', t('corr.choose'), t('corr.hint')));

    var calStatus = NZ.calib.status();
    if (calStatus === 'none') {
      wrap.appendChild(util.el('div', { style: { marginTop: '.7rem' } }, [
        ui.notice('warn', t('cal.gateTitle'), t('cal.gateBody'))
      ]));
      wrap.appendChild(util.el('button', {
        class: 'btn primary', type: 'button', text: t('cal.save') + ' →',
        style: { marginTop: '.6rem' },
        onclick: function () { router.go('calibrate'); }
      }));
    } else if (calStatus === 'stale') {
      wrap.appendChild(util.el('div', { style: { marginTop: '.7rem' } }, [
        ui.notice('warn', t('cal.deviceChanged'), null)
      ]));
    }

    var TESTS = [
      { route: 'test-acuity', key: 'acuity' },
      { route: 'test-contrast', key: 'contrast' },
      { route: 'test-astig', key: 'astig' },
      { route: 'test-amsler', key: 'amsler' },
      { route: 'test-colour', key: 'colour' }
    ];
    var grid = util.el('div', { class: 'grid cols-2', style: { marginTop: '.9rem' } });
    TESTS.forEach(function (x) {
      var card = util.el('div', { class: 'card ex-card' });
      card.appendChild(util.el('h3', { text: t('test.' + x.key + '.name') }));
      card.appendChild(util.el('p', { class: 'small muted', text: t('test.' + x.key + '.desc'), style: { margin: 0 } }));
      var last = store.state.measurements.filter(function (m) { return m.type === x.key; })
        .sort(function (a, b) { return new Date(b.date) - new Date(a.date); })[0];
      var meta = util.el('div', { class: 'ex-meta', style: { marginTop: '.5rem' } });
      if (calStatus === 'none') meta.appendChild(util.el('span', { class: 'chip danger', text: t('test.notCalibrated') }));
      if (last) meta.appendChild(util.el('span', { class: 'chip', text: NZ.i18n.date(last.date) }));
      card.appendChild(meta);
      card.appendChild(util.el('button', {
        class: 'btn primary sm', type: 'button', text: t('c.startTest'),
        style: { marginTop: '.6rem' },
        onclick: function () { router.go(x.route); }
      }));
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    wrap.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.7rem' }, text: t('honest.noDiag') }));
    root.appendChild(wrap);
  }

  /* ---------------------------------------------------------------------------
     الإعدادات — settings
     ------------------------------------------------------------------------- */
  function settingsView(root) {
    var s = store.state.settings;
    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('set.title'), null, null));

    /* اللغة — language */
    var langCard = util.el('div', { class: 'card' });
    langCard.appendChild(util.el('h3', { text: t('set.defaultLang') }));
    langCard.appendChild(ui.segmented([
      { value: 'ar', label: 'العربية' },
      { value: 'en', label: 'English' }
    ], s.lang, function (v) {
      s.lang = v; store.save(); NZ.i18n.setLang(v); buildShell(); router.render();
      ui.toast(t('set.saved'));
    }));
    wrap.appendChild(langCard);

    /* المظهر — theme */
    var themeCard = util.el('div', { class: 'card', style: { marginTop: '.7rem' } });
    themeCard.appendChild(util.el('h3', { text: t('set.theme') }));
    themeCard.appendChild(ui.segmented([
      { value: 'light', label: t('set.light') },
      { value: 'dark', label: t('set.dark') }
    ], s.theme, function (v) {
      s.theme = v; store.save(); document.documentElement.dataset.theme = v;
      buildShell(); router.render();
    }));
    wrap.appendChild(themeCard);

    /* تقليل الحركة — reduce motion */
    var motionCard = util.el('div', { class: 'card', style: { marginTop: '.7rem' } });
    var cb = util.el('input', {
      type: 'checkbox', checked: !!s.reduceMotion,
      onchange: function (e) { s.reduceMotion = e.target.checked; store.save(); }
    });
    motionCard.appendChild(util.el('label', { class: 'switch' }, [cb, util.el('span', { text: t('set.reduceMotion') })]));
    motionCard.appendChild(util.el('p', { class: 'muted xs', text: t('set.reduceMotionHelp') }));
    wrap.appendChild(motionCard);

    /* مسافة ورمز — distance and optotype */
    var testCard = util.el('div', { class: 'card', style: { marginTop: '.7rem' } });
    testCard.appendChild(util.el('h3', { text: t('test.setup') }));
    testCard.appendChild(util.el('label', { class: 'field' }, [util.el('span', { text: t('set.distance') })]));
    testCard.appendChild(ui.segmented([40, 50, 60, 100].map(function (d) {
      return { value: d, label: String(d) };
    }), s.distanceCm, function (v) { s.distanceCm = v; s.distanceTouched = true; store.save(); }));
    testCard.appendChild(util.el('label', { class: 'field', style: { marginTop: '.6rem' } }, [util.el('span', { text: t('set.optotype') })]));
    testCard.appendChild(ui.segmented([
      { value: 'E', label: t('set.tumblingE') },
      { value: 'C', label: t('set.landoltC') }
    ], s.optotype, function (v) { s.optotype = v; store.save(); }));
    wrap.appendChild(testCard);

    /* المعايرة — calibration */
    var calCard = util.el('div', { class: 'card', style: { marginTop: '.7rem' } });
    calCard.appendChild(util.el('h3', { text: t('set.calibration') }));
    var c = store.state.calibration;
    if (c) {
      calCard.appendChild(util.el('p', {
        class: 'small',
        text: t('cal.result', { ppmm: c.ppmm.toFixed(2), w: (window.screen.width / c.ppmm / 10).toFixed(1) }) +
          ' · ' + NZ.i18n.dateTime(c.date)
      }));
    } else {
      calCard.appendChild(util.el('p', { class: 'small muted', text: t('set.notCalibrated') }));
    }
    calCard.appendChild(util.el('button', {
      class: 'btn sm', type: 'button', text: t('cal.recal'),
      onclick: function () { router.go('calibrate'); }
    }));
    wrap.appendChild(calCard);

    /* البيانات — data */
    var dataCard = util.el('div', { class: 'card', style: { marginTop: '.7rem' } });
    dataCard.appendChild(util.el('h3', { text: t('set.data') }));
    dataCard.appendChild(util.el('p', { class: 'small muted', text: t('log.storageNote') }));
    var row = util.el('div', { class: 'row' });
    row.appendChild(util.el('button', {
      class: 'btn sm', type: 'button', text: t('log.exportJson'),
      onclick: function () { NZ.export.json(); }
    }));
    row.appendChild(util.el('button', {
      class: 'btn sm', type: 'button', text: t('log.exportCsv'),
      onclick: function () { NZ.export.csv(); }
    }));
    dataCard.appendChild(row);
    wrap.appendChild(dataCard);

    /* عن التطبيق — about */
    var about = util.el('div', { class: 'card', style: { marginTop: '.7rem' } });
    about.appendChild(util.el('h3', { text: t('set.about') }));
    about.appendChild(util.el('p', { class: 'small', text: t('set.version', { v: NZ.VERSION }) }));
    about.appendChild(util.el('p', { class: 'small muted', text: t('set.offlineBody') }));
    about.appendChild(util.el('p', { class: 'small', text: t('honest.long') }));
    about.appendChild(util.el('p', { class: 'small', text: t('honest.exercises') }));
    about.appendChild(util.el('p', { class: 'small muted', text: t('honest.noDiag') }));
    wrap.appendChild(about);

    root.appendChild(wrap);
  }

  /* ---------------------------------------------------------------------------
     الإقلاع — boot
     ------------------------------------------------------------------------- */
  function boot() {
    NZ.VERSION = NZ.VERSION || '1.0.1';
    store.load();
    var s = store.state.settings;
    /* على الشاشات الكبيرة الافتراضي ٦٠ سم، وعلى الموبايل ٤٠ سم — desktop sits further away */
    if (!s.distanceTouched) {
      s.distanceCm = window.innerWidth >= 900 ? 60 : 40;
    }
    NZ.i18n.setLang(s.lang || 'ar');
    document.documentElement.dataset.theme = s.theme || 'light';

    router.register('home', homeView);
    router.register('tests', testsView);
    router.register('settings', settingsView);

    buildShell();
    router.render();
    window.addEventListener('hashchange', function () { router.render(); });
    NZ.exercises.breakTimer.refresh();
    if (!store.ok()) ui.toast(t('err.storage'));
  }

  NZ.boot = boot;
  NZ.buildShell = buildShell;
})(window.NZ = window.NZ || {});
