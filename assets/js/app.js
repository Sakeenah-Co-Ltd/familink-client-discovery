/* ============================================================================
   Familink — Client Discovery (Sakeenah Co Ltd discovery engine)
   The interview engine: navigation, rendering, validation, autosave, submit.
   ==========================================================================*/
(function () {
  'use strict';

  /* =========================================================================
     DOM references
     ====================================================================== */
  const dom = {
    stage:        document.getElementById('stage'),
    progressBar:  document.getElementById('progressbar'),
    progressFill: document.getElementById('progressFill'),
    meta:         document.getElementById('meta'),
    metaSection:  document.getElementById('metaSection'),
    metaCount:    document.getElementById('metaCount'),
    metaTime:     document.getElementById('metaTime'),
    saved:        document.getElementById('savedBadge'),
    navbar:       document.getElementById('navbar'),
    btnBack:      document.getElementById('btnBack'),
    btnNext:      document.getElementById('btnNext'),
    btnNextLabel: document.getElementById('btnNextLabel'),
    kbdHint:      document.getElementById('kbdHint'),
    resume:       document.getElementById('resumeOverlay'),
    resumeSpot:   document.getElementById('resumeSpot'),
    resumeWhen:   document.getElementById('resumeWhen'),
    btnResume:    document.getElementById('btnResume'),
    btnRestart:   document.getElementById('btnRestart'),
    sending:      document.getElementById('sendingOverlay'),
    sendingLabel: document.getElementById('sendingLabel'),
    gotcha:       document.getElementById('gotcha')
  };

  /* =========================================================================
     State
     ====================================================================== */
  const state = {
    i: 0,              // absolute index into SCREENS
    answers: {},       // id -> string | string[] | { subId: value }
    files: [],         // File objects — session only, never persisted
    nudged: {},        // ids already softly warned about (so we never nag twice)
    dir: 1,            // 1 forward, -1 backward
    sent: false
  };

  const IS_HOVER = window.matchMedia('(hover: hover)').matches;
  const PROSE_TYPES = ['text', 'longtext', 'choice', 'multi', 'group', 'files'];
  const MOD_KEY = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl';

  /* =========================================================================
     Small helpers
     ====================================================================== */
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };

  const words = s => (s || '').trim().split(/\s+/).filter(Boolean).length;

  const escapeHtml = s => String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const stripTags = s => String(s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

  const debounce = (fn, ms) => {
    let t;
    return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  };

  const bytes = n => {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(0) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  };

  const icon = {
    check: '<svg viewBox="0 0 24 24" fill="none"><path d="m5 13 4 4L19 7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tick:  '<svg viewBox="0 0 24 24" fill="none"><path d="m5 13 4 4L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    info:  '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5M12 8h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5l3.2 1.9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    list:  '<svg viewBox="0 0 24 24" fill="none"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    lock:  '<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="10" width="16" height="10" rx="2.5" stroke="currentColor" stroke-width="1.7"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    upload:'<svg viewBox="0 0 24 24" fill="none"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    file:  '<svg viewBox="0 0 24 24" fill="none"><path d="M14 3v5h5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M19 8v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    x:     '<svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };

  /* =========================================================================
     Screen visibility, numbering & time estimates
     ====================================================================== */
  const isVisible = s => {
    if (s.type === 'files' && !CONFIG.allowUploads) return false;
    return !s.showIf || !!s.showIf(state.answers);
  };
  const isQuestion = s => PROSE_TYPES.indexOf(s.type) !== -1;

  /** Every screen currently reachable, in order. */
  const visibleScreens = () => SCREENS.filter(isVisible);

  /** Every reachable *question* — this is the "X" in "Question 12 of X". */
  const visibleQuestions = () => visibleScreens().filter(isQuestion);

  /** 1-based position of the current (or next upcoming) question. */
  function questionPosition() {
    const qs = visibleQuestions();
    const current = SCREENS[state.i];
    if (isQuestion(current)) return qs.indexOf(current) + 1;
    // On a statement/welcome screen, report the question that comes next.
    for (let j = state.i + 1; j < SCREENS.length; j++) {
      if (isVisible(SCREENS[j]) && isQuestion(SCREENS[j])) return qs.indexOf(SCREENS[j]) + 1;
    }
    return qs.length;
  }

  /**
   * Screen weights assume a client who writes to the full recommended word
   * count. Most write two or three sentences. PACE converts the authored
   * weights into a realistic median. Raise it towards 1 for a more
   * conservative estimate; lower it if clients tell you it ran short.
   */
  const PACE = 0.62;

  /** Minutes of work still ahead, from the current screen onwards. */
  function minutesLeft() {
    let m = 0;
    const start = isQuestion(SCREENS[state.i]) ? state.i + 1 : state.i;
    for (let j = start; j < SCREENS.length; j++) {
      const s = SCREENS[j];
      if (isVisible(s) && isQuestion(s)) m += (s.weight || 0.5);
    }
    return Math.max(1, Math.round(m * PACE));
  }

  function totalMinutes() {
    return Math.round(visibleQuestions().reduce((m, s) => m + (s.weight || 0.5), 0) * PACE);
  }

  /* =========================================================================
     Persistence — localStorage autosave
     ====================================================================== */
  const flashSaved = debounce(() => {
    dom.saved.classList.add('is-visible');
    setTimeout(() => dom.saved.classList.remove('is-visible'), 1600);
  }, 120);

  const save = debounce(() => {
    if (state.sent) return;
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify({
        v: 1, i: state.i, answers: state.answers, nudged: state.nudged, at: Date.now()
      }));
      flashSaved();
    } catch (_) { /* private browsing, quota — fail quietly */ }
  }, 350);

  function loadSaved() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !data.answers || !Object.keys(data.answers).length) return null;
      return data;
    } catch (_) { return null; }
  }

  const clearSaved = () => { try { localStorage.removeItem(CONFIG.storageKey); } catch (_) {} };

  /* =========================================================================
     Meeting notes — `prefill` on a screen seeds its answer, so the client
     confirms or corrects what we already know instead of typing it again.
     ====================================================================== */
  const clone = v => JSON.parse(JSON.stringify(v));

  /** Same value, ignoring the order of ticked options. */
  const sameAsPrefill = (v, p) => {
    if (Array.isArray(v) && Array.isArray(p)) return JSON.stringify(v.slice().sort()) === JSON.stringify(p.slice().sort());
    return JSON.stringify(v) === JSON.stringify(p);
  };

  const PREFILL_MARK = '  [meeting note, not changed by client]';

  function seedPrefill(answers) {
    SCREENS.forEach(s => {
      if (!s.id || s.prefill === undefined) return;
      if (s.type === 'group') {
        const g = answers[s.id] && typeof answers[s.id] === 'object' ? answers[s.id] : {};
        Object.keys(s.prefill).forEach(k => { if (g[k] === undefined) g[k] = s.prefill[k]; });
        answers[s.id] = g;
      } else if (answers[s.id] === undefined) {
        answers[s.id] = clone(s.prefill);
      }
    });
    return answers;
  }

  function timeAgo(ts) {
    const mins = Math.round((Date.now() - ts) / 60000);
    if (mins < 1) return 'moments ago';
    if (mins < 60) return mins + (mins === 1 ? ' minute ago' : ' minutes ago');
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return hrs + (hrs === 1 ? ' hour ago' : ' hours ago');
    const days = Math.round(hrs / 24);
    return days + (days === 1 ? ' day ago' : ' days ago');
  }

  /* =========================================================================
     Chrome — progress rail, meta, navbar
     ====================================================================== */
  function updateChrome() {
    const screen = SCREENS[state.i];
    if (!screen) return;               // past the end: the success screen owns the chrome
    const qs = visibleQuestions();
    const pos = questionPosition();
    const isIntro = screen.type === 'welcome';
    const isEnd = screen.type === 'submit' || screen.type === 'success';

    // Progress: welcome = 0%, submit = 100%
    const pct = isIntro ? 0 : isEnd ? 100 : Math.round(((pos - 1) / qs.length) * 100);
    dom.progressFill.style.width = pct + '%';
    dom.progressBar.setAttribute('aria-valuenow', String(pct));

    // Meta
    if (isIntro || screen.type === 'success') {
      dom.meta.hidden = true;
    } else {
      dom.meta.hidden = false;
      dom.metaSection.textContent = screen.section || 'Almost done';
      if (isEnd) {
        dom.metaCount.textContent = 'All ' + qs.length + ' questions complete';
        dom.metaTime.textContent = 'Ready to send';
      } else {
        const remaining = qs.length - pos;
        dom.metaCount.textContent = 'Question ' + pos + ' of ' + qs.length;
        dom.metaTime.textContent = remaining > 0
          ? remaining + ' remaining · about ' + minutesLeft() + ' min left'
          : 'Last question';
      }
    }

    // Navbar
    dom.navbar.hidden = screen.type === 'welcome' || screen.type === 'success';
    dom.navbar.dataset.first = String(firstVisibleIndex() === state.i);
    dom.stage.dataset.nav = dom.navbar.hidden ? 'off' : 'on';

    if (screen.type === 'submit') {
      dom.btnNextLabel.textContent = 'Send my answers';
    } else if (screen.type === 'statement') {
      dom.btnNextLabel.textContent = 'Continue';
    } else {
      dom.btnNextLabel.textContent = isLastQuestion() ? 'Review & send' : 'Continue';
    }

    // Tell the truth about the keyboard: inside a textarea, Enter is a newline.
    dom.kbdHint.hidden = screen.type === 'files';
    dom.kbdHint.innerHTML = screen.type === 'longtext'
      ? 'Press <kbd>' + MOD_KEY + '</kbd> + <kbd>Enter</kbd> to continue'
      : 'Press <kbd>Enter</kbd> to continue';
  }

  const firstVisibleIndex = () => SCREENS.findIndex(isVisible);

  function isLastQuestion() {
    const qs = visibleQuestions();
    return qs.length > 0 && qs[qs.length - 1] === SCREENS[state.i];
  }

  /* =========================================================================
     Rendering
     ====================================================================== */
  let seq = 0; // stagger counter, reset per screen

  /** Append a child and give it its animation delay slot. */
  function add(parent, node) {
    node.style.setProperty('--i', seq++);
    parent.appendChild(node);
    return node;
  }

  function render(reverse) {
    const screen = SCREENS[state.i];
    const old = dom.stage.querySelector('.screen');

    if (old) {
      old.classList.remove('screen--in');
      old.classList.add('screen--out');
      if (reverse) old.classList.add('is-reverse');
      setTimeout(() => old.remove(), 280);
    }

    seq = 0;
    const node = el('div', 'screen screen--in' + (reverse ? ' is-reverse' : ''));
    node.dataset.type = screen.type;
    if (screen.id) node.dataset.id = screen.id;

    const builders = {
      welcome: buildWelcome,
      statement: buildStatement,
      submit: buildSubmit,
      text: buildQuestion,
      longtext: buildQuestion,
      choice: buildQuestion,
      multi: buildQuestion,
      group: buildQuestion,
      files: buildQuestion
    };
    (builders[screen.type] || buildQuestion)(node, screen);

    dom.stage.appendChild(node);
    updateChrome();
    focusFirst(node);
    window.scrollTo(0, 0);
  }

  /** Move focus somewhere useful without ambushing mobile users with a keyboard. */
  function focusFirst(node) {
    if (!IS_HOVER) { dom.stage.focus({ preventScroll: true }); return; }
    const target = node.querySelector('input:not([type=radio]):not([type=checkbox]):not([type=file]), textarea');
    if (target) target.focus({ preventScroll: true });
    else dom.stage.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------- welcome */
  function buildWelcome(node, s) {
    const qs = visibleQuestions();

    add(node, el('span', 'eyebrow', escapeHtml(s.eyebrow || 'Client Discovery')));
    add(node, el('h1', 'welcome__title', s.title));
    s.body.forEach(p => add(node, el('p', 'welcome__lead', escapeHtml(p))));

    const box = el('div', 'influences');
    box.appendChild(el('p', 'influences__title', 'Your answers directly influence'));
    const ul = el('ul', 'influences__grid');
    s.influences.forEach(item => {
      const li = el('li');
      li.innerHTML = icon.tick + '<span>' + escapeHtml(item) + '</span>';
      ul.appendChild(li);
    });
    box.appendChild(ul);
    add(node, box);

    s.closing.forEach(p => add(node, el('p', 'welcome__lead', escapeHtml(p))));

    const facts = el('div', 'welcome__facts');
    facts.innerHTML =
      '<span class="fact">' + icon.clock + '<span>Approximately <strong>' + totalMinutes() + '–' + (totalMinutes() + 5) + ' minutes</strong></span></span>' +
      '<span class="fact">' + icon.list + '<span><strong>0 of ' + qs.length + '</strong> answered</span></span>' +
      '<span class="fact">' + icon.lock + '<span>Saves automatically as you go</span></span>';
    add(node, facts);

    const cta = el('button', 'btn btn--primary btn--lg');
    cta.type = 'button';
    cta.innerHTML = '<span>Begin Interview</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    cta.addEventListener('click', () => next());
    add(node, cta);
  }

  /* -------------------------------------------------------------- statement */
  function buildStatement(node, s) {
    node.classList.add('statement');
    if (s.eyebrow) add(node, el('span', 'eyebrow', escapeHtml(s.eyebrow)));
    add(node, el('h2', 'statement__title', s.title));
    add(node, el('p', 'statement__body', escapeHtml(s.body)));

    const cta = el('button', 'btn btn--primary btn--lg');
    cta.type = 'button';
    cta.innerHTML = '<span>Continue</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    cta.addEventListener('click', () => next());
    add(node, cta);
  }

  /* ----------------------------------------------------------------- submit */
  function buildSubmit(node, s) {
    const qs = visibleQuestions();
    const answered = qs.filter(q => q.type === 'files' ? state.files.length > 0 : hasAnswer(q.id)).length;

    add(node, el('span', 'eyebrow', 'Final step'));
    add(node, el('h2', 'statement__title', s.title));
    add(node, el('p', 'statement__body', escapeHtml(s.body)));

    const facts = el('div', 'welcome__facts');
    facts.innerHTML =
      '<span class="fact">' + icon.check + '<span><strong>' + answered + ' of ' + qs.length + '</strong> questions answered</span></span>' +
      (state.files.length ? '<span class="fact">' + icon.file + '<span><strong>' + state.files.length + '</strong> file' + (state.files.length === 1 ? '' : 's') + ' attached</span></span>' : '');
    add(node, facts);

    const note = el('p', 'submit-note', escapeHtml(s.note));
    add(node, note);

    if (answered < qs.length) {
      add(node, el('div', 'submit-warn',
        'You have left ' + (qs.length - answered) + ' question' + (qs.length - answered === 1 ? '' : 's') +
        ' blank. That is completely fine — but if any of them felt important, now is a good moment to go back.'));
    }
  }

  /* -------------------------------------------------------------- questions */
  function buildQuestion(node, s) {
    if (s.section) add(node, el('span', 'eyebrow', escapeHtml(s.section)));
    add(node, el('h2', 'q-title', s.title));
    if (s.desc) add(node, el('p', 'q-desc', s.desc));
    if (s.help) {
      const h = el('p', 'q-help');
      h.innerHTML = '<span>' + s.help + '</span>';
      add(node, h);
    }

    const field = el('div', 'field');
    add(node, field);

    const fieldBuilders = {
      text: fieldText,
      longtext: fieldLongtext,
      choice: fieldChoice,
      multi: fieldMulti,
      group: fieldGroup,
      files: fieldFiles
    };
    fieldBuilders[s.type](field, s);
  }

  /* ------------------------------------------------------------ field: text */
  function fieldText(field, s) {
    field.classList.add('field--line');
    const input = el('input', 'input-line');
    input.type = s.inputType || 'text';
    input.id = s.id;
    input.value = state.answers[s.id] || '';
    input.placeholder = s.placeholder || '';
    input.setAttribute('aria-label', stripTags(s.title));
    if (s.autocomplete) input.autocomplete = s.autocomplete;
    if (s.maxChars) input.maxLength = s.maxChars;
    field.appendChild(input);

    let counter = null;
    if (s.maxChars) {
      const foot = el('div', 'field-foot');
      counter = el('span', 'counter');
      foot.appendChild(el('span', '', ''));
      foot.appendChild(counter);
      field.appendChild(foot);
      const paint = () => {
        const n = input.value.length;
        counter.textContent = n + ' / ' + s.maxChars;
        counter.classList.toggle('is-good', n > 20 && n <= s.maxChars);
      };
      paint();
      input.addEventListener('input', paint);
    }

    input.addEventListener('input', () => {
      state.answers[s.id] = input.value;
      clearNote(field);
      save();
    });
  }

  /* -------------------------------------------------------- field: longtext */
  function fieldLongtext(field, s) {
    const area = el('textarea', 'input-area');
    area.id = s.id;
    area.rows = 4;
    area.value = state.answers[s.id] || '';
    area.placeholder = s.placeholder || '';
    area.setAttribute('aria-label', stripTags(s.title));
    field.appendChild(area);

    const foot = el('div', 'field-foot');
    const left = el('span', '', s.recommend ? 'Recommended: ' + s.recommend[0] + '–' + s.recommend[1] + ' words' : (s.optional ? 'Optional' : ''));
    const counter = el('span', 'counter');
    foot.appendChild(left);
    foot.appendChild(counter);
    field.appendChild(foot);

    const paint = () => {
      const n = words(area.value);
      counter.textContent = n === 1 ? '1 word' : n + ' words';
      if (s.recommend) {
        counter.classList.toggle('is-good', n >= s.recommend[0] && n <= s.recommend[1]);
        counter.classList.toggle('is-over', n > s.recommend[1] * 1.6);
      } else {
        counter.classList.toggle('is-good', n >= (s.minWords || 15));
      }
    };

    const grow = () => {
      area.style.height = 'auto';
      area.style.height = area.scrollHeight + 'px';
    };

    area.addEventListener('input', () => {
      state.answers[s.id] = area.value;
      grow(); paint(); clearNote(field); save();
    });

    paint();
    requestAnimationFrame(grow);
  }

  /* ---------------------------------------------------------- field: choice */
  function fieldChoice(field, s) {
    const wrap = el('div', 'choices');
    wrap.setAttribute('role', 'radiogroup');
    wrap.setAttribute('aria-label', stripTags(s.title));

    normaliseOptions(s.options).forEach((opt, n) => {
      const id = s.id + '__' + n;
      const item = el('div', 'choice');

      const input = el('input');
      input.type = 'radio';
      input.name = s.id;
      input.id = id;
      input.value = opt.value;
      input.checked = state.answers[s.id] === opt.value;

      const label = el('label');
      label.setAttribute('for', id);
      label.innerHTML =
        '<span class="choice__key" aria-hidden="true">' + String.fromCharCode(65 + n) + '</span>' +
        '<span class="choice__text"><span class="choice__label">' + escapeHtml(opt.label) + '</span>' +
        (opt.hint ? '<span class="choice__hint">' + escapeHtml(opt.hint) + '</span>' : '') + '</span>' +
        '<span class="choice__tick" aria-hidden="true">' + icon.check + '</span>';

      input.addEventListener('change', () => {
        state.answers[s.id] = opt.value;
        clearNote(field);
        save();
        // A single choice needs no confirmation — move on, gently.
        clearTimeout(autoAdvanceTimer);
        autoAdvanceTimer = setTimeout(() => {
          if (SCREENS[state.i] === s) next();
        }, CONFIG.autoAdvanceDelay);
      });

      item.appendChild(input);
      item.appendChild(label);
      wrap.appendChild(item);
    });

    field.appendChild(wrap);
  }
  let autoAdvanceTimer = null;

  /* ----------------------------------------------------------- field: multi */
  function fieldMulti(field, s) {
    const chosen = Array.isArray(state.answers[s.id]) ? state.answers[s.id].slice() : [];
    const wrap = el('div', 'chips');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', stripTags(s.title));

    const options = s.options.slice();
    if (s.allowOther) options.push('Other');

    options.forEach((label, n) => {
      const id = s.id + '__' + n;
      const item = el('div', 'chip');

      const input = el('input');
      input.type = 'checkbox';
      input.id = id;
      input.value = label;
      input.checked = chosen.indexOf(label) !== -1;

      const lab = el('label');
      lab.setAttribute('for', id);
      lab.innerHTML = '<span class="chip__dot" aria-hidden="true">' + icon.tick + '</span><span>' + escapeHtml(label) + '</span>';

      input.addEventListener('change', () => {
        const list = Array.isArray(state.answers[s.id]) ? state.answers[s.id].slice() : [];
        const at = list.indexOf(label);
        if (input.checked && at === -1) list.push(label);
        if (!input.checked && at !== -1) list.splice(at, 1);
        state.answers[s.id] = list;
        clearNote(field);
        if (s.allowOther) toggleOther(field, s, list.indexOf('Other') !== -1);
        save();
      });

      item.appendChild(input);
      item.appendChild(lab);
      wrap.appendChild(item);
    });

    field.appendChild(wrap);
    if (s.allowOther) toggleOther(field, s, chosen.indexOf('Other') !== -1);
  }

  /** The free-text box that unfurls when "Other" is picked. */
  function toggleOther(field, s, show) {
    const existing = field.querySelector('.other-field');
    if (!show) { if (existing) existing.remove(); return; }
    if (existing) return;

    const box = el('div', 'other-field field--line');
    const input = el('input', 'input-line');
    input.type = 'text';
    input.placeholder = 'Tell us more…';
    input.setAttribute('aria-label', 'Other — please specify');
    input.value = state.answers[s.id + '_other'] || '';
    input.addEventListener('input', () => {
      state.answers[s.id + '_other'] = input.value;
      save();
    });
    box.appendChild(input);
    field.appendChild(box);
    if (IS_HOVER) input.focus();
  }

  /* ----------------------------------------------------------- field: group */
  function fieldGroup(field, s) {
    const stored = state.answers[s.id] && typeof state.answers[s.id] === 'object' ? state.answers[s.id] : {};
    state.answers[s.id] = stored;

    const allUrls = s.fields.every(f => f.type === 'url');
    const wrap = el('div', 'group' + (allUrls ? ' group--split' : ''));

    s.fields.forEach(f => {
      if (f.type === 'choice') {
        const block = el('div', 'group__block');
        block.appendChild(el('p', 'group__legend', escapeHtml(f.label)));
        const chips = el('div', 'chips');
        chips.setAttribute('role', 'radiogroup');
        chips.setAttribute('aria-label', f.label);

        f.options.forEach((opt, n) => {
          const id = s.id + '_' + f.id + '__' + n;
          const item = el('div', 'chip');
          const input = el('input');
          input.type = 'radio';
          input.name = s.id + '_' + f.id;
          input.id = id;
          input.checked = stored[f.id] === opt;
          const lab = el('label');
          lab.setAttribute('for', id);
          lab.innerHTML = '<span class="chip__dot" aria-hidden="true">' + icon.tick + '</span><span>' + escapeHtml(opt) + '</span>';
          input.addEventListener('change', () => { stored[f.id] = opt; save(); });
          item.appendChild(input);
          item.appendChild(lab);
          chips.appendChild(item);
        });

        block.appendChild(chips);
        wrap.appendChild(block);
        return;
      }

      // Floating-label text / url / textarea
      const box = el('div', 'float');
      const isArea = f.type === 'longtext';
      const input = el(isArea ? 'textarea' : 'input');
      if (!isArea) input.type = f.type === 'url' ? 'url' : 'text';
      input.id = s.id + '_' + f.id;
      input.placeholder = f.placeholder || ' ';
      input.value = stored[f.id] || '';

      const label = el('label', 'float__label', escapeHtml(f.label));
      label.setAttribute('for', input.id);

      const grow = () => { if (isArea) { input.style.height = 'auto'; input.style.height = input.scrollHeight + 'px'; } };
      input.addEventListener('input', () => { stored[f.id] = input.value; grow(); save(); });

      box.appendChild(input);
      box.appendChild(label);
      wrap.appendChild(box);
      if (isArea) { box.style.gridColumn = '1 / -1'; requestAnimationFrame(grow); }
    });

    field.appendChild(wrap);
  }

  /* ----------------------------------------------------------- field: files */
  function fieldFiles(field, s) {
    const drop = el('div', 'drop');
    drop.innerHTML =
      '<span class="drop__icon" aria-hidden="true">' + icon.upload + '</span>' +
      '<span class="drop__title">Drag files here, or click to browse</span>' +
      '<span class="drop__sub">Images, PDFs, documents — up to ' + CONFIG.maxUploadMB + ' MB each</span>';

    const input = el('input');
    input.type = 'file';
    input.multiple = true;
    input.setAttribute('aria-label', 'Upload your files');
    drop.appendChild(input);
    field.appendChild(drop);

    const list = el('div', 'filelist');
    field.appendChild(list);

    const paint = () => {
      list.innerHTML = '';
      state.files.forEach((file, n) => {
        const row = el('div', 'fileitem');
        row.innerHTML =
          '<span class="fileitem__icon" aria-hidden="true">' + icon.file + '</span>' +
          '<span class="fileitem__meta"><span class="fileitem__name">' + escapeHtml(file.name) + '</span>' +
          '<span class="fileitem__size">' + bytes(file.size) + '</span></span>';
        const x = el('button', 'fileitem__x', icon.x);
        x.type = 'button';
        x.setAttribute('aria-label', 'Remove ' + file.name);
        x.addEventListener('click', () => { state.files.splice(n, 1); paint(); });
        row.appendChild(x);
        list.appendChild(row);
      });
      if (state.files.length) {
        const hint = el('p', 'submit-note', 'Files are held in this browser tab only. If you close it before sending, you will need to add them again.');
        list.appendChild(hint);
      }
    };

    const accept = files => {
      const rejected = [];
      Array.from(files).forEach(f => {
        if (f.size > CONFIG.maxUploadMB * 1048576) { rejected.push(f.name); return; }
        if (!state.files.some(x => x.name === f.name && x.size === f.size)) state.files.push(f);
      });
      paint();
      if (rejected.length) {
        note(field, '<strong>' + escapeHtml(rejected.join(', ')) + '</strong> ' +
          (rejected.length === 1 ? 'is' : 'are') + ' larger than ' + CONFIG.maxUploadMB +
          ' MB. Send ' + (rejected.length === 1 ? 'it' : 'them') + ' to us by email afterwards and we will match ' +
          (rejected.length === 1 ? 'it' : 'them') + ' to your answers.');
      }
    };

    input.addEventListener('change', () => { accept(input.files); input.value = ''; });

    ['dragenter', 'dragover'].forEach(e =>
      drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach(e =>
      drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', ev => { if (ev.dataTransfer) accept(ev.dataTransfer.files); });

    paint();
  }

  function normaliseOptions(options) {
    return options.map(o => (typeof o === 'string' ? { value: o, label: o } : o));
  }

  /* =========================================================================
     Gentle validation
     ====================================================================== */
  function note(field, html) {
    clearNote(field);
    const n = el('div', 'field-note');
    n.setAttribute('role', 'status');
    n.innerHTML = icon.info + '<span>' + html + '</span>';
    field.appendChild(n);
  }

  function clearNote(field) {
    const n = field.querySelector('.field-note');
    if (n) n.remove();
  }

  const hasAnswer = id => {
    const v = state.answers[id];
    if (v == null) return false;
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === 'object') return Object.values(v).some(x => String(x || '').trim());
    return String(v).trim().length > 0;
  };

  /**
   * Returns true if we may advance.
   * Required fields hold the line once. Short answers are nudged once,
   * then respected — we encourage, we never trap.
   */
  function validate(s) {
    if (!isQuestion(s)) return true;
    if (s.type === 'files' || s.type === 'group') return true;

    const node = dom.stage.querySelector('.screen');
    const field = node && node.querySelector('.field');
    if (!field) return true;

    const value = state.answers[s.id];
    const filled = hasAnswer(s.id);

    // 1. Required
    if (s.required && !filled) {
      note(field, s.type === 'multi'
        ? 'Please choose at least one option so we know where to focus.'
        : "We'll need this one — it shapes too much of the website to skip.");
      focusField(field);
      return false;
    }

    // 2. Email must be usable, or we simply cannot reach them
    if (s.inputType === 'email' && filled && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value).trim())) {
      note(field, "That doesn't look quite like a complete email address. Could you check it? It's the only way we can send your drafts back to you.");
      focusField(field);
      return false;
    }

    // 3. Soft nudge on thin answers — once, then we trust them
    if (s.minWords && filled && words(value) < s.minWords && !state.nudged[s.id]) {
      state.nudged[s.id] = true;
      save();
      note(field, 'This answer seems quite short. Would you like to add a little more detail? More context usually helps us create a much better website — but press <strong>Continue</strong> again if you are happy with it.');
      focusField(field);
      return false;
    }

    return true;
  }

  function focusField(field) {
    const t = field.querySelector('input:not([type=radio]):not([type=checkbox]), textarea');
    if (t) t.focus({ preventScroll: true });
  }

  /* =========================================================================
     Navigation
     ====================================================================== */
  function next() {
    clearTimeout(autoAdvanceTimer);
    const current = SCREENS[state.i];

    if (current.type === 'submit') { submit(); return; }
    if (!validate(current)) return;

    for (let j = state.i + 1; j < SCREENS.length; j++) {
      if (isVisible(SCREENS[j])) {
        state.i = j;
        save();
        render(false);
        return;
      }
    }
  }

  function back() {
    clearTimeout(autoAdvanceTimer);
    for (let j = state.i - 1; j >= 0; j--) {
      if (isVisible(SCREENS[j])) {
        state.i = j;
        save();
        render(true);
        return;
      }
    }
  }

  dom.btnNext.addEventListener('click', () => next());
  dom.btnBack.addEventListener('click', () => back());

  /* Keyboard: Enter advances; textareas keep Enter for newlines. */
  document.addEventListener('keydown', e => {
    if (state.sent || !dom.resume.hidden || !dom.sending.hidden) return;

    const t = e.target;
    const isArea = t && t.tagName === 'TEXTAREA';
    const isButton = t && t.tagName === 'BUTTON';

    if (e.key === 'Enter') {
      if (isButton) return;                         // let the button do its job
      if (isArea && !(e.metaKey || e.ctrlKey)) return; // newline
      e.preventDefault();
      next();
      return;
    }

    // Alt + arrows step through the interview from anywhere
    if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); back(); }
    if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); next(); }
  });

  /* =========================================================================
     Submission
     ====================================================================== */

  /** Turn the answers into a readable, ordered payload for the inbox. */
  function buildPayload() {
    const fd = new FormData();
    const name = state.answers.name || 'Unknown';
    const business = state.answers.business_name || 'Unknown business';

    fd.append('_subject', CONFIG.emailSubject + ' — ' + business);
    if (state.answers.email) fd.append('email', state.answers.email);
    fd.append('Submitted by', name + (state.answers.role ? ' (' + state.answers.role + ')' : ''));
    fd.append('Business', business);

    let n = 0;
    visibleScreens().filter(isQuestion).forEach(s => {
      n++;
      const num = String(n).padStart(2, '0');
      const label = num + '. [' + s.section + '] ' + stripTags(s.title);

      if (s.type === 'files') {
        state.files.forEach(f => fd.append('attachment', f, f.name));
        fd.append(label, state.files.length ? state.files.map(f => f.name).join(', ') : '— none —');
        return;
      }

      if (s.type === 'group') {
        const g = state.answers[s.id] || {};
        let any = false;
        s.fields.forEach(f => {
          const v = String(g[f.id] || '').trim();
          if (!v) return;
          any = true;
          const kept = s.prefill && s.prefill[f.id] !== undefined && sameAsPrefill(g[f.id], s.prefill[f.id]);
          fd.append(label + ' → ' + f.label, v + (kept ? PREFILL_MARK : ''));
        });
        if (!any) fd.append(label, '— not answered —');
        return;
      }

      const kept = s.prefill !== undefined && sameAsPrefill(state.answers[s.id], s.prefill);
      let v = state.answers[s.id];
      if (Array.isArray(v)) {
        v = v.slice();
        const other = String(state.answers[s.id + '_other'] || '').trim();
        const at = v.indexOf('Other');
        if (other && at !== -1) v[at] = 'Other: ' + other;
        v = v.join(', ');
      }
      v = String(v == null ? '' : v).trim();
      fd.append(label, v ? v + (kept ? PREFILL_MARK : '') : '— not answered —');
    });

    fd.append('_meta', 'Completed ' + new Date().toLocaleString() + ' · ' + n + ' questions · ' + state.files.length + ' files');
    return fd;
  }

  async function submit() {
    if (dom.gotcha.value) return;         // a bot filled the honeypot
    if (state.sent || state.sending) return;  // one request at a time, never twice
    state.sending = true;

    dom.sending.hidden = false;
    dom.sendingLabel.textContent = state.files.length ? 'Uploading your files…' : 'Sending your answers…';

    const payload = buildPayload();
    const configured = CONFIG.formspreeEndpoint && !/YOUR_FORM_ID/.test(CONFIG.formspreeEndpoint);

    try {
      if (!configured) {
        // Endpoint not yet set: run through the flow without pretending to send.
        console.warn('[Discovery] Formspree endpoint is not configured. Set CONFIG.formspreeEndpoint in assets/js/config.js.');
        console.info('[Discovery] Payload that would have been sent:', Object.fromEntries(payload.entries()));
        await new Promise(r => setTimeout(r, 1400));
        finish(true);
        return;
      }

      const res = await fetch(CONFIG.formspreeEndpoint, {
        method: 'POST',
        body: payload,
        headers: { Accept: 'application/json' }
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg = data.errors ? data.errors.map(e => e.message).join(', ') : 'Server responded with ' + res.status;
        throw new Error(msg);
      }

      finish(false);
    } catch (err) {
      state.sending = false;
      dom.sending.hidden = true;
      const field = dom.stage.querySelector('.screen');
      const existing = field.querySelector('.submit-warn.is-error');
      if (existing) existing.remove();
      const warn = el('div', 'submit-warn is-error',
        "We couldn't send your answers just now — <strong>" + escapeHtml(err.message) + '</strong>. ' +
        'Nothing has been lost; everything is saved in this browser. Please try again in a moment, or email us at ' +
        '<a href="mailto:' + CONFIG.fallbackEmail + '">' + CONFIG.fallbackEmail + '</a> and we will take it from there.');
      field.appendChild(warn);
    }
  }

  function finish(dryRun) {
    state.sent = true;
    clearSaved();
    dom.sending.hidden = true;
    renderSuccess(dryRun);
  }

  /* -------------------------------------------------------------- success */
  function renderSuccess(dryRun) {
    state.i = SCREENS.length; // past the end
    const old = dom.stage.querySelector('.screen');
    if (old) old.remove();

    seq = 0;
    const node = el('div', 'screen screen--in success');
    const firstName = String(state.answers.name || '').trim().split(/\s+/)[0];

    const seal = el('div', 'success__seal');
    seal.innerHTML = '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="42" stroke="currentColor" stroke-width="3.5"/>' +
      '<path d="M32 51.5 44 63l25-26" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    add(node, seal);

    add(node, el('h1', 'success__title', firstName
      ? 'Thank you, ' + escapeHtml(firstName) + '.'
      : 'Thank you.'));

    add(node, el('p', 'success__body', 'Your answers have been received. Every one of them.'));
    const channel = Array.isArray(state.answers.comms) && state.answers.comms.length
      ? 'via ' + escapeHtml(state.answers.comms[0])
      : 'using the details you gave us';
    add(node, el('p', 'success__body',
      'We will now read through everything carefully — twice — before a single pixel is drawn. ' +
      'If anything needs clarifying, we will be in touch ' + channel + ' within two working days.'));
    add(node, el('p', 'success__body', 'You have given us an unusually strong foundation. It is going to show in the work.'));

    const meta = el('div', 'success__meta');
    meta.innerHTML = 'Sakeenah Co Ltd · <a href="mailto:' + CONFIG.fallbackEmail + '">' + CONFIG.fallbackEmail + '</a>' +
      (dryRun ? '<br><br><strong>Developer note:</strong> no endpoint is configured, so nothing was sent. Add your Formspree endpoint in <code>assets/js/config.js</code>.' : '');
    add(node, meta);

    dom.stage.appendChild(node);
    dom.progressFill.style.width = '100%';
    dom.progressBar.setAttribute('aria-valuenow', '100');
    dom.navbar.hidden = true;
    dom.meta.hidden = true;
    dom.stage.dataset.nav = 'off';
    dom.stage.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* =========================================================================
     Resume dialog
     ====================================================================== */
  function offerResume(data) {
    const restore = () => {
      state.answers = seedPrefill(data.answers || {});
      state.nudged = data.nudged || {};
      state.i = Math.min(data.i || 0, SCREENS.length - 1);
      while (state.i > 0 && !isVisible(SCREENS[state.i])) state.i--;
    };

    // Describe where they were, using the restored answers for conditionals.
    const snapshot = { answers: state.answers, i: state.i };
    restore();
    const screen = SCREENS[state.i];
    dom.resumeSpot.textContent = isQuestion(screen)
      ? 'question ' + questionPosition() + ' of ' + visibleQuestions().length
      : (screen.section || 'the introduction');
    dom.resumeWhen.textContent = timeAgo(data.at || Date.now());

    // Roll back until they choose.
    state.answers = snapshot.answers;
    state.i = snapshot.i;

    dom.resume.hidden = false;
    dom.btnResume.focus();

    dom.btnResume.addEventListener('click', () => {
      restore();
      dom.resume.hidden = true;
      render(false);
    }, { once: true });

    dom.btnRestart.addEventListener('click', () => {
      clearSaved();
      dom.resume.hidden = true;
      render(false);
    }, { once: true });
  }

  /* =========================================================================
     Boot
     ====================================================================== */
  function init() {
    if (!Array.isArray(SCREENS) || !SCREENS.length) return;

    // Warn the developer early, in the console only — never the client.
    if (/YOUR_FORM_ID/.test(CONFIG.formspreeEndpoint)) {
      console.warn('[Discovery] Add your Formspree endpoint to assets/js/config.js before going live.');
    }

    seedPrefill(state.answers);
    const saved = loadSaved();
    render(false);
    if (saved) offerResume(saved);

    // A last line of defence against a lost interview.
    window.addEventListener('beforeunload', e => {
      if (state.sent || !Object.keys(state.answers).length) return;
      if (SCREENS[state.i] && SCREENS[state.i].type === 'welcome') return;
      e.preventDefault();
      e.returnValue = '';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
