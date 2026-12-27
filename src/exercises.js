/* =============================================================================
   نظر | Nazar — التمارين (guided eye-comfort sessions)
   كل تمرين ليه هدف مكتوب بكلام بسيط، ومؤقت، وخطوات. الهدف راحة وتحمّل فقط.
   Every exercise states its purpose in plain words, with a timer and steps.
   Comfort and stamina only — never a treatment claim.
   ============================================================================= */
(function (NZ) {
  'use strict';

  var t = NZ.t, util = NZ.util, ui = NZ.ui, store = NZ.store, router = NZ.router;

  /* تعريف التمارين — exercise catalogue */
  var EX = {
    nearfar: { id: 'nearfar', kind: 'cycle', minutes: 3, cycles: 8, nearSec: 10, farSec: 10 },
    pursuit: { id: 'pursuit', kind: 'pursuit', minutes: 1, seconds: 60 },
    saccade: { id: 'saccade', kind: 'saccade', minutes: 1, seconds: 45 },
    convergence: { id: 'convergence', kind: 'convergence', minutes: 2, reps: 8 },
    blink: { id: 'blink', kind: 'blink', minutes: 1, count: 20 },
    break2020: { id: 'break2020', kind: 'break', minutes: 1 }
  };
  var ORDER = ['nearfar', 'pursuit', 'saccade', 'convergence', 'blink', 'break2020'];

  /* الخطة الأسبوعية: ٠=الأحد … ٦=السبت — weekly plan by weekday */
  var PLAN = {
    0: ['nearfar', 'blink'],
    1: ['pursuit', 'break2020'],
    2: ['saccade', 'blink'],
    3: ['nearfar', 'convergence'],
    4: ['pursuit', 'saccade'],
    5: [],
    6: ['convergence', 'blink']
  };

  /* ---------------------------------------------------------------------------
     مؤقت استراحة ٢٠-٢٠-٢٠ (يعمل في الخلفية) — background 20-20-20 timer
     ------------------------------------------------------------------------- */
  var breakTimer = {
    KEY: 'nazar.break.start',
    start: function () {
      try { localStorage.setItem(breakTimer.KEY, String(Date.now())); } catch (e) {}
      breakTimer.refresh();
    },
    stop: function () {
      try { localStorage.removeItem(breakTimer.KEY); } catch (e) {}
      breakTimer.refresh();
    },
    startedAt: function () {
      try {
        var v = localStorage.getItem(breakTimer.KEY);
        return v ? Number(v) : null;
      } catch (e) { return null; }
    },
    remaining: function () {
      var s = breakTimer.startedAt();
      if (!s) return null;
      return 20 * 60 * 1000 - (Date.now() - s);
    },
    refresh: function () {
      var badge = document.getElementById('break-badge');
      if (!badge) return;
      var rem = breakTimer.remaining();
      if (rem === null) { badge.hidden = true; return; }
      badge.hidden = false;
      badge.textContent = rem > 0
        ? t('ex.break2020.remaining', { t: util.clock(rem / 1000) })
        : t('ex.break2020.lookAway');
      badge.className = 'chip ' + (rem > 0 ? 'brand' : 'warn');
    }
  };
  setInterval(function () { breakTimer.refresh(); }, 1000);

  /* ---------------------------------------------------------------------------
     مشغّل الجلسة — session runner
     ------------------------------------------------------------------------- */
  function runSession(root, exId, onDone) {
    var ex = EX[exId];
    if (!ex) { router.go('exercises'); return; }

    util.clear(root);
    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('ex.' + ex.id + '.name'), t('ex.' + ex.id + '.purpose'), ui.backBtn('exercises')));
    root.appendChild(wrap);

    var card = util.el('div', { class: 'card pad-lg' });
    wrap.appendChild(card);

    /* عنوان وهدف — purpose line */
    card.appendChild(util.el('p', { class: 'small muted', text: t('ex.howTo') + ': ' + t('ex.' + ex.id + '.steps') }));

    /* حلقة المؤقت — timer ring */
    var ring = util.el('div', { class: 'ring' });
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    var track = document.createElementNS(svgNS, 'circle');
    track.setAttribute('cx', '60'); track.setAttribute('cy', '60'); track.setAttribute('r', '52');
    track.setAttribute('class', 'track');
    var prog = document.createElementNS(svgNS, 'circle');
    prog.setAttribute('cx', '60'); prog.setAttribute('cy', '60'); prog.setAttribute('r', '52');
    prog.setAttribute('class', 'prog');
    var CIRC = 2 * Math.PI * 52;
    prog.setAttribute('stroke-dasharray', String(CIRC));
    prog.setAttribute('stroke-dashoffset', '0');
    svg.appendChild(track); svg.appendChild(prog);
    var ringLabel = util.el('div', { class: 'ring-label' }, [
      util.el('div', { class: 't', text: '00:00' }),
      util.el('div', { class: 's', text: t('ex.session') })
    ]);
    ring.appendChild(svg); ring.appendChild(ringLabel);
    var ringWrap = util.el('div', { class: 'timer-wrap' }, [ring]);
    if (ex.kind !== 'break') card.appendChild(ringWrap);

    /* مسرح التمرين — exercise stage */
    var stageHost = util.el('div', { style: { marginTop: '.4rem' } });
    card.appendChild(stageHost);

    /* خطوة حالية — current step */
    var stepBox = util.el('div', { class: 'step-box', text: '' });
    card.appendChild(stepBox);

    /* أزرار — controls */
    var controls = util.el('div', { class: 'row', style: { justifyContent: 'center', marginTop: '.8rem' } });
    card.appendChild(controls);

    wrap.appendChild(ui.notice('warn', null, t('honest.exercises')));
    wrap.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.5rem' }, text: t('honest.stopIf') }));

    var state = {
      running: true, started: Date.now(), acc: 0, last: Date.now(),
      done: false, kind: ex.kind, phase: 0, sub: 0, jumps: 0
    };
    var totalSec = ex.kind === 'cycle' ? ex.cycles * (ex.nearSec + ex.farSec)
      : ex.kind === 'pursuit' ? ex.seconds
        : ex.kind === 'saccade' ? ex.seconds
          : ex.kind === 'convergence' ? ex.reps * 9
            : ex.kind === 'blink' ? ex.count * 3.5 : 60;

    /* --- المسرح حسب النوع — per-kind stage --- */
    var stage = null, dot = null, stageCtx = null;

    function buildStage() {
      util.clear(stageHost);
      if (ex.kind === 'cycle') {
        stage = util.el('div', { class: 'stage', style: { minHeight: '220px' } });
        var near = util.el('div', {
          style: {
            width: '22px', height: '22px', borderRadius: '50%',
            background: 'var(--brand)', boxShadow: '0 0 0 8px color-mix(in srgb, var(--brand) 18%, transparent)'
          }
        });
        stage.appendChild(near);
        stageHost.appendChild(stage);
        state.nearEl = near;
      } else if (ex.kind === 'pursuit') {
        stage = util.el('div', { class: 'pursuit-stage' });
        dot = util.el('div', { class: 'pursuit-dot' });
        stage.appendChild(dot);
        stageHost.appendChild(stage);
      } else if (ex.kind === 'saccade') {
        stage = util.el('div', { class: 'pursuit-stage', style: { aspectRatio: '16/9' } });
        dot = util.el('div', { class: 'pursuit-dot' });
        stage.appendChild(dot);
        stageHost.appendChild(stage);
        /* أهداف في الأطراف — corner targets */
        ['10%', '90%'].forEach(function (p, i) {
          stage.appendChild(util.el('div', {
            style: {
              position: 'absolute', left: p, top: (i ? '80%' : '20%'),
              width: '8px', height: '8px', borderRadius: '50%', background: 'var(--line-strong)',
              transform: 'translate(-50%,-50%)'
            }
          }));
        });
      } else if (ex.kind === 'convergence') {
        stage = util.el('div', { class: 'stage', style: { minHeight: '240px' } });
        dot = util.el('div', {
          style: {
            width: '18px', height: '18px', borderRadius: '50%',
            background: 'var(--brand)', transition: 'transform .4s linear'
          }
        });
        stage.appendChild(dot);
        stageHost.appendChild(stage);
      } else if (ex.kind === 'blink') {
        stage = util.el('div', { class: 'stage', style: { minHeight: '180px' } });
        stage.appendChild(util.el('div', {
          id: 'blink-face', style: { fontSize: '2rem', fontWeight: '800' }, text: t('ex.blink.open')
        }));
        stageHost.appendChild(stage);
      } else {
        /* استراحة ٢٠-٢٠-٢٠ — break timer card */
        stage = util.el('div', { class: 'stage', style: { minHeight: '160px', flexDirection: 'column', gap: '.6rem' } });
        stage.appendChild(util.el('div', { id: 'break-text', class: 'center', text: t('ex.break2020.steps') }));
        stageHost.appendChild(stage);
        controls.appendChild(util.el('button', {
          class: 'btn primary', type: 'button', text: t('ex.break2020.start'),
          onclick: function () { breakTimer.start(); ui.toast(t('ex.break2020.running')); }
        }));
        controls.appendChild(util.el('button', {
          class: 'btn', type: 'button', text: t('ex.break2020.breakNow'),
          onclick: function () { startBreakNow(); }
        }));
      }
    }

    function startBreakNow() {
      breakTimer.stop();
      var left = 20;
      var el = document.getElementById('break-text');
      var iv = setInterval(function () {
        left--;
        if (el) el.textContent = t('ex.break2020.lookAway') + ' — ' + left + 's';
        if (left <= 0) {
          clearInterval(iv);
          if (el) el.textContent = t('ex.break2020.done');
          saveSession(true, 20);
        }
      }, 1000);
    }

    /* --- أوامر التشغيل — controls --- */
    var pauseBtn = util.el('button', {
      class: 'btn', type: 'button', text: t('c.pause'),
      onclick: function () {
        state.running = !state.running;
        pauseBtn.textContent = state.running ? t('c.pause') : t('c.resume');
        stepBox.textContent = state.running ? stepBox.dataset.text || '' : t('ex.paused');
      }
    });
    var stopBtn = util.el('button', {
      class: 'btn danger', type: 'button', text: t('c.stop'),
      onclick: function () { finish(false); }
    });
    if (ex.kind !== 'break') {
      controls.appendChild(pauseBtn);
      controls.appendChild(stopBtn);
    }

    /* --- الحلقة الرئيسية — main loop --- */
    var raf = null;
    var timer = setInterval(loop, 100);

    function loop() {
      if (!document.body.contains(card)) { cleanup(); return; }
      if (!state.running || state.done) return;
      var now = Date.now();
      var dt = (now - state.last) / 1000;
      state.last = now;
      state.acc += dt;
      if (state.kind === 'cycle') tickCycle();
      else if (state.kind === 'pursuit') tickPursuit(dt);
      else if (state.kind === 'saccade') tickSaccade();
      else if (state.kind === 'convergence') tickConvergence();
      else if (state.kind === 'blink') tickBlink();
      updateRing();
    }

    function cleanup() {
      clearInterval(timer);
      if (raf) cancelAnimationFrame(raf);
    }

    function updateRing() {
      var total = totalSec;
      var done = Math.min(state.acc, total);
      var left = Math.max(0, total - done);
      ringLabel.querySelector('.t').textContent = util.clock(left);
      prog.setAttribute('stroke-dashoffset', String(CIRC * (1 - done / total)));
    }

    function setStep(text) {
      stepBox.textContent = text;
      stepBox.dataset.text = text;
    }

    /* تمرين القريب/البعيد — near/far cycles */
    function tickCycle() {
      var cycleLen = ex.nearSec + ex.farSec;
      var idx = Math.floor(state.acc / cycleLen);
      var inCycle = state.acc - idx * cycleLen;
      var near = inCycle < ex.nearSec;
      var n = Math.min(idx + 1, ex.cycles);
      setStep((near ? t('ex.nearfar.near') : t('ex.nearfar.far')) + ' · ' + t('ex.cycle', { n: n, total: ex.cycles }));
      if (state.nearEl) {
        state.nearEl.style.opacity = near ? '1' : '.25';
        state.nearEl.style.transform = near ? 'scale(1)' : 'scale(.7)';
      }
      if (state.acc >= ex.cycles * cycleLen) finish(true);
    }

    /* التتبع الأملس — smooth pursuit along a figure-eight */
    function tickPursuit(dt) {
      var w = stage.clientWidth, h = stage.clientHeight;
      var T = state.acc;
      var reduce = store.state.settings.reduceMotion;
      var speed = store.state.settings.pursuitSpeed || 1;
      var x, y;
      if (reduce) {
        /* حركة متقطعة خطوة بخطوة — stepped motion when reduced */
        var stepIdx = Math.floor(T / 1.2);
        var a = stepIdx * Math.PI / 4;
        x = 0.5 + 0.32 * Math.sin(a);
        y = 0.5 + 0.26 * Math.sin(2 * a);
      } else {
        var u = T * 0.55 * speed;
        x = 0.5 + 0.34 * Math.sin(u);
        y = 0.5 + 0.28 * Math.sin(2 * u);
      }
      dot.style.left = (x * 100) + '%';
      dot.style.top = (y * 100) + '%';
      setStep(t('ex.pursuit.steps'));
      if (state.acc >= ex.seconds) finish(true);
    }

    /* الانتقالات السريعة — saccades between targets */
    function tickSaccade() {
      var period = 1.5;
      var idx = Math.floor(state.acc / period);
      var side = idx % 2;
      dot.style.left = side ? '85%' : '15%';
      dot.style.top = idx % 4 < 2 ? '22%' : '78%';
      if (idx !== state.jumps) {
        state.jumps = idx;
        setStep(t('ex.saccade.steps') + ' · ' + t('ex.saccade.jumps') + ': ' + idx);
      }
      if (state.acc >= ex.seconds) finish(true);
    }

    /* التقارب — convergence reps (screen approximation) */
    function tickConvergence() {
      var cycle = 9;                       // ٦ ثواني اقتراب + ٣ ثواني ثبت
      var idx = Math.floor(state.acc / cycle);
      var inCycle = state.acc - idx * cycle;
      var phase = inCycle < 6 ? 'approach' : 'hold';
      var p = phase === 'approach' ? inCycle / 6 : 1;
      var scale = 0.4 + p * 1.4;
      if (dot) dot.style.transform = 'scale(' + scale.toFixed(2) + ')';
      setStep(phase === 'approach'
        ? t('ex.convergence.steps')
        : t('ex.convergence.hold') + ' · ' + t('ex.cycle', { n: Math.min(idx + 1, ex.reps), total: ex.reps }));
      if (state.acc >= ex.reps * cycle) finish(true);
    }

    /* الرمش — blinking cycles */
    function tickBlink() {
      var cycle = 3.5;                     // ٢ ثانية قفل + ١.٥ ثانية فتح
      var idx = Math.floor(state.acc / cycle);
      var inCycle = state.acc - idx * cycle;
      var closing = inCycle < 2;
      var face = document.getElementById('blink-face');
      if (face) face.textContent = closing ? t('ex.blink.close') : t('ex.blink.open');
      setStep(t('ex.blink.count', { n: Math.min(idx + 1, ex.count), total: ex.count }));
      if (state.acc >= ex.count * cycle) finish(true);
    }

    /* نهاية الجلسة — finish and save */
    function finish(completed) {
      if (state.done) return;
      state.done = true;
      cleanup();
      var secs = Math.round(state.acc);
      saveSession(completed, secs);
      util.clear(root);
      var done = util.el('div', { class: 'view' });
      done.appendChild(ui.pageHead(t('ex.' + ex.id + '.name'), t('ex.' + ex.id + '.purpose'), null));
      var c = util.el('div', { class: 'card pad-lg center' });
      c.appendChild(util.el('div', { style: { fontSize: '2.4rem', marginBottom: '.3rem' }, text: completed ? '✓' : '•' }));
      c.appendChild(util.el('h2', { text: completed ? t('ex.completed') : t('ex.partial') }));
      c.appendChild(util.el('p', { class: 'muted', text: completed ? t('ex.completedBody') : util.clock(secs) }));
      done.appendChild(c);
      done.appendChild(util.el('div', { class: 'legal', style: { marginTop: '.8rem' }, text: t('honest.exercises') }));
      var row = util.el('div', { class: 'row', style: { marginTop: '.8rem' } });
      row.appendChild(util.el('button', {
        class: 'btn primary', type: 'button', text: t('nav.exercises'),
        onclick: function () { router.go('exercises'); }
      }));
      row.appendChild(util.el('button', {
        class: 'btn', type: 'button', text: t('nav.plan'),
        onclick: function () { router.go('plan'); }
      }));
      done.appendChild(row);
      root.appendChild(done);
      if (onDone) onDone();
    }

    function saveSession(completed, secs) {
      if (secs < 10) return;
      store.addSession({ exerciseId: ex.id, seconds: secs, completed: !!completed });
      var key = util.dayKey();
      var done = store.state.plan.done[key] || [];
      if (completed && done.indexOf(ex.id) === -1) done.push(ex.id);
      store.state.plan.done[key] = done;
      store.save();
    }

    buildStage();
    updateRing();
    setStep(t('ex.' + ex.id + '.steps'));
  }

  /* ---------------------------------------------------------------------------
     صفحة التمارين — exercises list
     ------------------------------------------------------------------------- */
  function exercisesView(root) {
    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('ex.title'), t('ex.why'), null));
    wrap.appendChild(ui.notice('info', t('honest.short'), t('honest.exercises')));

    var grid = util.el('div', { class: 'grid cols-2', style: { marginTop: '.9rem' } });
    ORDER.forEach(function (id) {
      var ex = EX[id];
      var card = util.el('div', { class: 'card ex-card' });
      card.appendChild(util.el('h3', { text: t('ex.' + id + '.name') }));
      card.appendChild(util.el('p', { class: 'small muted', text: t('ex.' + id + '.purpose'), style: { margin: 0 } }));
      var meta = util.el('div', { class: 'ex-meta', style: { marginTop: '.5rem' } });
      meta.appendChild(util.el('span', { class: 'chip', text: '⏱ ' + t('ex.plan.minutes', { n: ex.minutes }) }));
      card.appendChild(meta);
      card.appendChild(util.el('button', {
        class: 'btn primary sm', type: 'button', text: t('ex.startSession'),
        style: { marginTop: '.6rem' },
        onclick: function () { router.go('exercise/' + id); }
      }));
      grid.appendChild(card);
    });
    wrap.appendChild(grid);

    wrap.appendChild(util.el('div', { class: 'card', style: { marginTop: '.9rem' } }, [
      util.el('h3', { text: t('ex.plan.title') }),
      util.el('p', { class: 'small muted', text: t('ex.plan.intro') }),
      util.el('button', {
        class: 'btn', type: 'button', text: t('nav.plan'),
        onclick: function () { router.go('plan'); }
      })
    ]));

    wrap.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.7rem' }, text: t('honest.motion') }));
    root.appendChild(wrap);
  }

  /* ---------------------------------------------------------------------------
     الخطة الأسبوعية — weekly plan
     ------------------------------------------------------------------------- */
  function planView(root) {
    var wrap = util.el('div', { class: 'view' });
    wrap.appendChild(ui.pageHead(t('ex.plan.title'), t('ex.plan.intro'), ui.backBtn('exercises')));

    var today = new Date();
    var todayIdx = today.getDay();
    var todayKey = util.dayKey();
    var doneToday = store.state.plan.done[todayKey] || [];
    var weekSessions = store.state.sessions.filter(function (s) {
      return (Date.now() - new Date(s.date).getTime()) < 7 * 86400000;
    }).length;

    wrap.appendChild(util.el('div', { class: 'row', style: { marginBottom: '.6rem' } }, [
      util.el('span', { class: 'chip brand', text: t('ex.plan.weekDone', { n: weekSessions }) })
    ]));

    var grid = util.el('div', { class: 'grid cols-3', style: { marginTop: '.4rem' } });
    var dayNames = [];
    for (var d = 0; d < 7; d++) {
      var dt = new Date(today);
      dt.setDate(today.getDate() - todayIdx + d);
      dayNames.push(dt);
    }
    dayNames.forEach(function (dt, idx) {
      var isToday = idx === todayIdx;
      var list = PLAN[idx] || [];
      var card = util.el('div', { class: 'plan-day' + (isToday ? ' today' : '') });
      card.appendChild(util.el('h4', {
        text: dt.toLocaleDateString(NZ.i18n.lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long' }) +
          (isToday ? ' · ' + t('c.today') : '')
      }));
      if (!list.length) {
        card.appendChild(util.el('div', { class: 'small muted', text: t('ex.plan.rest') }));
      } else {
        var ul = util.el('ul');
        list.forEach(function (id) {
          var isDone = isToday && doneToday.indexOf(id) !== -1;
          ul.appendChild(util.el('li', {
            text: t('ex.' + id + '.name') + (isDone ? ' ✓' : '')
          }));
        });
        card.appendChild(ul);
        if (isToday) {
          card.appendChild(util.el('button', {
            class: 'btn primary sm', type: 'button', text: t('ex.startSession'),
            style: { marginTop: '.4rem' },
            onclick: function () { router.go('exercise/' + list[0]); }
          }));
        }
      }
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    wrap.appendChild(util.el('p', { class: 'muted xs', style: { marginTop: '.7rem' }, text: t('ex.plan.noPressure') }));
    root.appendChild(wrap);
  }

  NZ.router.register('exercises', exercisesView);
  NZ.router.register('exercise', function (root, param) { runSession(root, param || 'nearfar'); });
  NZ.router.register('plan', planView);
  NZ.exercises = { EX: EX, ORDER: ORDER, PLAN: PLAN, breakTimer: breakTimer, run: runSession };
})(window.NZ = window.NZ || {});
