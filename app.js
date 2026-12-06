/* =========================================================
   Piano Learning — app.js
   Навигация, клавиатура, звук, микрофон, курс, песни, XP,
   достижения, огонёк, календарь и проверки уроков.
   ========================================================= */

(() => {
  'use strict';

  const LS_KEY = 'pianoLearning.v2.progress';

  const RU = ['До', 'До#', 'Ре', 'Ре#', 'Ми', 'Фа', 'Фа#', 'Соль', 'Соль#', 'Ля', 'Ля#', 'Си'];
  const EN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const WHITE_PC = new Set([0, 2, 4, 5, 7, 9, 11]);
  const BLACK_PC = new Set([1, 3, 6, 8, 10]);

  const ACHIEVEMENTS = [
    { id: 'first_note', icon: '🎹', title: 'Первая нота', text: 'Сыграть первую ноту на клавиатуре.', check: s => s.totalKeys > 0 },
    { id: 'mic_on', icon: '🎙️', title: 'Сайт тебя услышал', text: 'Включить микрофон и получить первую распознанную ноту.', check: s => s.micDetected > 0 },
    { id: 'lesson_1', icon: '📖', title: 'Первый урок', text: 'Полностью пройти первый урок с проверкой.', check: s => doneLessons(s).length >= 1 },
    { id: 'level_1_half', icon: '🪵', title: 'Разогрев рук', text: 'Пройти 7 уроков первого уровня.', check: s => doneLessons(s).length >= 7 },
    { id: 'level_1_done', icon: '🏛️', title: 'Первый уровень', text: 'Закончить все 14 уроков первого уровня.', check: s => doneLessons(s).length >= 14 },
    { id: 'five_day_fire', icon: '🔥', title: 'Пять дней подряд', text: 'Поддерживать серию 5 дней.', check: s => calcStreak(s).current >= 5 },
    { id: 'ten_day_fire', icon: '🌿', title: 'Привычка музыканта', text: 'Поддерживать серию 10 дней.', check: s => calcStreak(s).current >= 10 },
    { id: 'xp_500', icon: '⭐', title: '500 XP', text: 'Набрать 500 опыта.', check: s => s.xp >= 500 },
    { id: 'xp_1500', icon: '🌟', title: '1500 XP', text: 'Набрать 1500 опыта.', check: s => s.xp >= 1500 },
    { id: 'practice_50', icon: '⏱️', title: '50 упражнений', text: 'Выполнить 50 практических заданий.', check: s => s.practiceTasks >= 50 },
    { id: 'note_master', icon: '🎯', title: 'Точный слух', text: 'Дать 25 правильных ответов в тренажёре нот.', check: s => s.correctNotes >= 25 },
    { id: 'chord_first', icon: '🎼', title: 'Первый аккорд', text: 'Правильно собрать первый аккорд.', check: s => s.correctChords >= 1 },
    { id: 'chord_20', icon: '🧱', title: 'Аккордовая база', text: 'Правильно собрать 20 аккордов.', check: s => s.correctChords >= 20 },
    { id: 'song_1', icon: '🎵', title: 'Первая песня', text: 'Выучить первую песню через проверку.', check: s => doneSongs(s).length >= 1 },
    { id: 'song_5', icon: '📀', title: 'Мини-репертуар', text: 'Выучить 5 песен.', check: s => doneSongs(s).length >= 5 },
    { id: 'no_hints', icon: '🕯️', title: 'Без подсказок', text: 'Пройти проверку с выключенными подписями клавиш.', check: s => s.noHintPasses >= 1 },
    { id: 'rhythm_10', icon: '🥁', title: 'Держу пульс', text: 'Пройти 10 ритмических заданий.', check: s => s.rhythmPasses >= 10 },
    { id: 'exported', icon: '💾', title: 'Прогресс сохранён', text: 'Экспортировать прогресс в файл.', check: s => s.exported },
    { id: 'returning', icon: '🚪', title: 'Вернулся к инструменту', text: 'Открыть сайт в разные дни хотя бы 3 раза.', check: s => Object.keys(s.days || {}).length >= 3 },
    { id: 'persistent', icon: '🌳', title: 'Музыка растёт', text: 'Открыть сайт в разные дни хотя бы 14 раз.', check: s => Object.keys(s.days || {}).length >= 14 }
  ];

  const NOTE_RANGE = buildNoteRange(48, 83); // C3-B5, 3 октавы
  const COMPUTER_KEYS = [
    'a','w','s','e','d','f','t','g','y','h','u','j',
    'k','o','l','p',';',"'",'z','x','c','v','b','n',
    'm',',','.','/','q','2','3','r','5','6','7','i'
  ];

  const CHORDS = [
    { name: 'C', ru: 'До мажор', notes: ['C4', 'E4', 'G4'] },
    { name: 'F', ru: 'Фа мажор', notes: ['F4', 'A4', 'C5'] },
    { name: 'G', ru: 'Соль мажор', notes: ['G4', 'B4', 'D5'] },
    { name: 'Am', ru: 'Ля минор', notes: ['A4', 'C5', 'E5'] },
    { name: 'Dm', ru: 'Ре минор', notes: ['D4', 'F4', 'A4'] },
    { name: 'Em', ru: 'Ми минор', notes: ['E4', 'G4', 'B4'] }
  ];

  let state = loadState();
  let audio = null;
  let mic = null;
  let ui = {};
  let activeView = 'home';
  let practiceMode = 'free';
  let noteLang = 'ru';
  let currentPractice = null;
  let currentLesson = null;
  let currentSong = null;
  let lessonPageIndex = 0;
  let calendarDate = new Date();

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    cacheUI();
    ensureToday();
    initHeader();
    initHeroPiano();
    initBigPiano();
    initPractice();
    initCourse();
    initSongs();
    initAchievements();
    initCalendar();
    initExportImport();
    updateAllStats();
    showView(location.hash?.replace('#', '') || 'home', false);
    bindGlobalKeys();
    toast('Новый интерфейс загружен. После добавления lessons.js появятся полные уроки.', 'ok', 3800);
  }

  function cacheUI() {
    ui.nav = document.getElementById('nav');
    ui.burger = document.getElementById('burger');
    ui.streak = document.getElementById('streak');
    ui.xp = document.getElementById('xp');
    ui.lvl = document.getElementById('lvl');
    ui.levelFill = document.getElementById('levelFill');
    ui.nextLessonTxt = document.getElementById('nextLessonTxt');
    ui.courseWrap = document.getElementById('courseWrap');
    ui.bigKeys = document.getElementById('bigKeys');
    ui.heroKeys = document.getElementById('heroKeys');
    ui.heroPlay = document.getElementById('heroPlay');
    ui.modeSeg = document.getElementById('modeSeg');
    ui.langSeg = document.getElementById('langSeg');
    ui.micBtn = document.getElementById('micBtn');
    ui.micStatus = document.getElementById('micStatus');
    ui.pPrompt = document.getElementById('pPrompt');
    ui.pScore = document.getElementById('pScore');
    ui.pAction = document.getElementById('pAction');
    ui.lessonModal = document.getElementById('lessonModal');
    ui.lessonSheet = document.getElementById('lessonSheet');
    ui.songModal = document.getElementById('songModal');
    ui.songSheet = document.getElementById('songSheet');
    ui.songGrid = document.getElementById('songGrid');
    ui.songFilters = document.getElementById('songFilters');
    ui.diffFilters = document.getElementById('diffFilters');
    ui.songSearch = document.getElementById('songSearch');
    ui.achGrid = document.getElementById('achGrid');
    ui.fireChip = document.getElementById('fireChip');
    ui.fireModal = document.getElementById('fireModal');
    ui.fireNow = document.getElementById('fireNow');
    ui.fireBest = document.getElementById('fireBest');
    ui.fireTotal = document.getElementById('fireTotal');
    ui.calGrid = document.getElementById('calGrid');
    ui.calTitle = document.getElementById('calTitle');
    ui.calPrev = document.getElementById('calPrev');
    ui.calNext = document.getElementById('calNext');
    ui.exportBtn = document.getElementById('exportBtn');
    ui.importInput = document.getElementById('importInput');
  }

  /* =========================================================
     STATE
     ========================================================= */

  function defaultState() {
    return {
      xp: 0,
      completedLessons: {},
      lessonChecks: {},
      completedSongs: {},
      songChecks: {},
      achievements: {},
      days: {},
      bestStreak: 0,
      totalKeys: 0,
      micDetected: 0,
      practiceTasks: 0,
      correctNotes: 0,
      correctChords: 0,
      rhythmPasses: 0,
      noHintPasses: 0,
      exported: false,
      lastVisit: null,
      settings: {
        noteLang: 'ru',
        micSensitivity: 0.12
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? deepMerge(defaultState(), JSON.parse(raw)) : defaultState();
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  }

  function deepMerge(base, incoming) {
    for (const k in incoming) {
      if (incoming[k] && typeof incoming[k] === 'object' && !Array.isArray(incoming[k])) {
        base[k] = deepMerge(base[k] || {}, incoming[k]);
      } else {
        base[k] = incoming[k];
      }
    }
    return base;
  }

  function ensureToday() {
    const today = isoDay();
    if (!state.days[today]) state.days[today] = { visits: 0, tasks: 0, xp: 0, minutes: 0 };
    state.days[today].visits += 1;
    state.lastVisit = today;
    const streak = calcStreak(state);
    state.bestStreak = Math.max(state.bestStreak || 0, streak.current);
    saveState();
  }

  function markPractice(xp = 0, task = true) {
    const today = isoDay();
    if (!state.days[today]) state.days[today] = { visits: 0, tasks: 0, xp: 0, minutes: 0 };
    if (task) {
      state.days[today].tasks += 1;
      state.practiceTasks += 1;
    }
    if (xp) {
      state.xp += xp;
      state.days[today].xp += xp;
    }
    const streak = calcStreak(state);
    state.bestStreak = Math.max(state.bestStreak || 0, streak.current);
    checkAchievements();
    saveState();
    updateAllStats();
  }

  function addXP(amount, reason = 'XP') {
    state.xp += amount;
    const today = isoDay();
    if (!state.days[today]) state.days[today] = { visits: 0, tasks: 0, xp: 0, minutes: 0 };
    state.days[today].xp += amount;
    saveState();
    updateAllStats();
    toast(`+${amount} XP · ${reason}`, 'ok');
  }

  function doneLessons(s = state) {
    return Object.keys(s.completedLessons || {}).filter(k => s.completedLessons[k]);
  }

  function doneSongs(s = state) {
    return Object.keys(s.completedSongs || {}).filter(k => s.completedSongs[k]);
  }

  function isoDay(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function calcStreak(s = state) {
    let current = 0;
    const d = new Date();
    for (;;) {
      const key = isoDay(d);
      const day = s.days?.[key];
      if (day && ((day.tasks || 0) > 0 || (day.xp || 0) > 0 || (day.visits || 0) > 0)) {
        current++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return { current, best: Math.max(s.bestStreak || 0, current), total: Object.keys(s.days || {}).length };
  }

  /* =========================================================
     HEADER / NAV
     ========================================================= */

  function initHeader() {
    document.querySelectorAll('[data-go]').forEach(el => {
      el.addEventListener('click', e => {
        e.preventDefault();
        showView(el.dataset.go || 'home');
      });
    });

    document.querySelectorAll('.nav-b').forEach(btn => {
      btn.addEventListener('click', () => showView(btn.dataset.view));
    });

    ui.burger?.addEventListener('click', () => ui.nav.classList.toggle('open'));

    document.querySelector('.brand')?.addEventListener('click', e => {
      e.preventDefault();
      showView('home');
    });

    ui.fireChip?.addEventListener('click', () => {
      renderCalendar();
      openModal('fireModal');
    });
  }

  function showView(view, push = true) {
    const allowed = ['home', 'course', 'practice', 'songs', 'achievements'];
    if (!allowed.includes(view)) view = 'home';
    activeView = view;

    document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === view));
    document.querySelectorAll('.nav-b').forEach(b => b.classList.toggle('on', b.dataset.view === view));
    ui.nav?.classList.remove('open');

    if (push) {
      history.replaceState(null, '', `#${view}`);
    }

    if (view === 'course') initCourse();
    if (view === 'songs') renderSongs();
    if (view === 'achievements') renderAchievements();
  }

  function updateAllStats() {
    const lvl = getLevelFromXP(state.xp);
    const nextXP = xpForLevel(lvl + 1);
    const curXP = xpForLevel(lvl);
    const pct = Math.max(0, Math.min(100, ((state.xp - curXP) / (nextXP - curXP)) * 100));

    if (ui.xp) ui.xp.textContent = state.xp;
    if (ui.lvl) ui.lvl.textContent = lvl;
    if (ui.levelFill) ui.levelFill.style.width = `${pct}%`;

    const streak = calcStreak();
    if (ui.streak) ui.streak.textContent = streak.current;
    if (ui.fireNow) ui.fireNow.textContent = streak.current;
    if (ui.fireBest) ui.fireBest.textContent = streak.best;
    if (ui.fireTotal) ui.fireTotal.textContent = streak.total;

    const next = getNextLesson();
    if (ui.nextLessonTxt && next) {
      ui.nextLessonTxt.textContent = `Урок ${next.id}. ${next.title}`;
    }

    checkAchievements(false);
  }

  function getLevelFromXP(xp) {
    return Math.floor(Math.sqrt(xp / 120)) + 1;
  }

  function xpForLevel(level) {
    return Math.pow(level - 1, 2) * 120;
  }

  /* =========================================================
     AUDIO SYNTH
     ========================================================= */

  function getAudio() {
    if (!audio) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audio = new Ctx();
    }
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }

  function playNote(note, duration = 0.75, velocity = 0.78) {
    const ctx = getAudio();
    const midi = typeof note === 'number' ? note : noteToMidi(note);
    const freq = midiToFreq(midi);
    const now = ctx.currentTime;

    const master = ctx.createGain();
    const lowpass = ctx.createBiquadFilter();
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(4200, now);
    lowpass.frequency.exponentialRampToValueAtTime(1800, now + duration);

    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.23 * velocity, now + 0.015);
    master.gain.exponentialRampToValueAtTime(0.12 * velocity, now + 0.16);
    master.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    if (pan) {
      pan.pan.value = Math.max(-0.5, Math.min(0.5, (midi - 64) / 40));
      lowpass.connect(pan);
      pan.connect(master);
    } else {
      lowpass.connect(master);
    }
    master.connect(ctx.destination);

    const partials = [
      { type: 'sine', mul: 1, gain: 1 },
      { type: 'triangle', mul: 2, gain: 0.24 },
      { type: 'sine', mul: 3, gain: 0.11 },
      { type: 'sine', mul: 4, gain: 0.05 }
    ];

    partials.forEach(p => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(freq * p.mul, now);
      g.gain.setValueAtTime(p.gain, now);
      osc.connect(g);
      g.connect(lowpass);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });

    return midi;
  }

  function playChord(notes, duration = 0.9) {
    notes.forEach((n, i) => setTimeout(() => playNote(n, duration, 0.62), i * 18));
  }

  function playSequence(notes, gap = 420, duration = 0.55) {
    notes.forEach((n, i) => setTimeout(() => playNote(n, duration), i * gap));
  }

  /* =========================================================
     PIANO KEYS
     ========================================================= */

  function buildNoteRange(start, end) {
    const arr = [];
    for (let midi = start; midi <= end; midi++) {
      const pc = midi % 12;
      const oct = Math.floor(midi / 12) - 1;
      arr.push({
        midi,
        pc,
        octave: oct,
        name: `${EN[pc]}${oct}`,
        ru: `${RU[pc]}${oct}`,
        en: `${EN[pc]}${oct}`,
        white: WHITE_PC.has(pc),
        black: BLACK_PC.has(pc),
        freq: midiToFreq(midi)
      });
    }
    return arr;
  }

  function initHeroPiano() {
    if (!ui.heroKeys) return;
    renderPiano(ui.heroKeys, 60, 83, true, false);
    ui.heroPlay?.addEventListener('click', () => {
      playSequence(['C4', 'E4', 'G4', 'C5', 'B4', 'G4', 'E4', 'C4'], 230, 0.45);
      ['C4', 'E4', 'G4', 'C5', 'B4', 'G4', 'E4', 'C4'].forEach((n, i) => {
        setTimeout(() => flashKey(ui.heroKeys, noteToMidi(n), 'play'), i * 230);
      });
    });
  }

  function initBigPiano() {
    if (!ui.bigKeys) return;
    renderPiano(ui.bigKeys, 48, 83, false, true);
    updateKeyLabels();
  }

  function renderPiano(container, startMidi, endMidi, hero = false, interactive = true) {
    container.innerHTML = '';
    const notes = buildNoteRange(startMidi, endMidi);
    const whites = notes.filter(n => n.white);
    const whiteMap = new Map();
    whites.forEach((n, i) => whiteMap.set(n.midi, i));

    notes.forEach(n => {
      if (!n.white) return;
      const key = document.createElement('button');
      key.className = hero ? 'hk-w' : 'pk-w';
      key.dataset.midi = n.midi;
      key.dataset.note = n.name;
      key.dataset.pc = n.pc;
      key.dataset.oct = n.octave;
      key.setAttribute('aria-label', n.ru);
      if (interactive) bindKeyEvent(key, n.midi);
      container.appendChild(key);
    });

    const whiteCount = whites.length;
    notes.forEach(n => {
      if (!n.black) return;
      const prevWhiteMidi = findPrevWhite(n.midi);
      const prevIndex = whiteMap.get(prevWhiteMidi);
      if (prevIndex == null) return;
      const key = document.createElement('button');
      key.className = hero ? 'hk-b' : 'pk-b';
      key.dataset.midi = n.midi;
      key.dataset.note = n.name;
      key.dataset.pc = n.pc;
      key.dataset.oct = n.octave;
      key.style.left = `${((prevIndex + 1) / whiteCount) * 100}%`;
      key.setAttribute('aria-label', n.ru);
      if (interactive) bindKeyEvent(key, n.midi);
      container.appendChild(key);
    });
  }

  function bindKeyEvent(key, midi) {
    key.addEventListener('pointerdown', e => {
      e.preventDefault();
      handlePlayedMidi(midi, 'screen');
    });
  }

  function findPrevWhite(midi) {
    let m = midi - 1;
    while (m >= 0) {
      if (WHITE_PC.has(m % 12)) return m;
      m--;
    }
    return midi - 1;
  }

  function handlePlayedMidi(midi, source = 'screen') {
    playNote(midi);
    flashAllKeys(midi, 'hit');

    if (source === 'screen') {
      state.totalKeys += 1;
      markPractice(0, false);
    }

    if (currentLesson) lessonInput(midi, source);
    else if (currentSong) songInput(midi, source);
    else practiceInput(midi, source);
  }

  function flashAllKeys(midi, cls = 'hit', ms = 260) {
    [ui.bigKeys, ui.heroKeys].filter(Boolean).forEach(container => flashKey(container, midi, cls, ms));
  }

  function flashKey(container, midi, cls = 'hit', ms = 260) {
    const key = container.querySelector(`[data-midi="${midi}"]`);
    if (!key) return;
    key.classList.add(cls);
    setTimeout(() => key.classList.remove(cls), ms);
  }

  function setKeyState(midi, cls, ms = 600) {
    const key = ui.bigKeys?.querySelector(`[data-midi="${midi}"]`);
    if (!key) return;
    key.classList.add(cls);
    setTimeout(() => key.classList.remove(cls), ms);
  }

  function updateKeyLabels() {
    if (!ui.bigKeys) return;
    const off = noteLang === 'off';
    ui.bigKeys.querySelectorAll('[data-midi]').forEach(k => {
      const midi = +k.dataset.midi;
      const pc = midi % 12;
      const oct = Math.floor(midi / 12) - 1;
      k.textContent = off ? '' : noteLang === 'ru' ? `${RU[pc]}${oct}` : `${EN[pc]}${oct}`;
      k.classList.toggle('lbl-off', off);
    });
  }

  function bindGlobalKeys() {
    window.addEventListener('keydown', e => {
      if (e.repeat) return;
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      const idx = COMPUTER_KEYS.indexOf(e.key.toLowerCase());
      if (idx < 0) return;

      const note = NOTE_RANGE[idx];
      if (!note) return;
      e.preventDefault();
      handlePlayedMidi(note.midi, 'computer');
    });

    window.addEventListener('hashchange', () => {
      showView(location.hash.replace('#', '') || 'home', false);
    });
  }

  /* =========================================================
     PRACTICE
     ========================================================= */

  function initPractice() {
    ui.modeSeg?.addEventListener('click', e => {
      const b = e.target.closest('[data-mode]');
      if (!b) return;
      practiceMode = b.dataset.mode;
      ui.modeSeg.querySelectorAll('.seg-b').forEach(x => x.classList.toggle('on', x === b));
      startPracticeMode(practiceMode);
    });

    ui.langSeg?.addEventListener('click', e => {
      const b = e.target.closest('[data-lang]');
      if (!b) return;
      noteLang = b.dataset.lang;
      state.settings.noteLang = noteLang;
      ui.langSeg.querySelectorAll('.seg-b').forEach(x => x.classList.toggle('on', x === b));
      updateKeyLabels();
      saveState();
    });

    noteLang = state.settings.noteLang || 'ru';
    ui.langSeg?.querySelectorAll('.seg-b').forEach(b => b.classList.toggle('on', b.dataset.lang === noteLang));
    updateKeyLabels();

    ui.micBtn?.addEventListener('click', toggleMic);

    ui.pAction?.addEventListener('click', () => startPracticeMode(practiceMode));

    startPracticeMode('free');
  }

  function startPracticeMode(mode) {
    currentPractice = null;
    ui.pAction.hidden = true;
    clearKeyHighlights();

    if (mode === 'free') {
      ui.pPrompt.textContent = 'Свободная игра — просто жми клавиши';
      ui.pScore.textContent = 'Совет: включи микрофон и попробуй сыграть ту же ноту на своём инструменте.';
      return;
    }

    if (mode === 'note') {
      const note = randomFrom(NOTE_RANGE.filter(n => n.white && n.midi >= 60 && n.midi <= 72));
      currentPractice = {
        type: 'note',
        target: note.midi,
        started: Date.now()
      };
      ui.pPrompt.innerHTML = `Сыграй ноту <em>${labelNote(note.midi, false)}</em>`;
      ui.pScore.textContent = 'Можно нажать экранную клавишу или сыграть на настоящем инструменте через микрофон.';
      return;
    }

    if (mode === 'chord') {
      const chord = randomFrom(CHORDS);
      currentPractice = {
        type: 'chord',
        chord,
        expected: chord.notes.map(noteToMidi),
        got: [],
        started: Date.now()
      };
      ui.pPrompt.innerHTML = `Собери аккорд <em>${chord.name}</em> (${chord.ru})`;
      ui.pScore.textContent = 'Через микрофон аккорд проверяется по нотам по очереди: сыграй три звука аккорда один за другим.';
      return;
    }

    if (mode === 'interval') {
      const base = randomFrom([60, 62, 64, 65, 67]);
      const intervals = [
        { name: 'секунда', steps: 2 },
        { name: 'терция', steps: 4 },
        { name: 'кварта', steps: 5 },
        { name: 'квинта', steps: 7 }
      ];
      const int = randomFrom(intervals);
      currentPractice = {
        type: 'sequence',
        expected: [base, base + int.steps],
        got: [],
        label: `${labelNote(base)} → ${int.name}`
      };
      ui.pPrompt.innerHTML = `Сыграй интервал: <em>${labelNote(base)}</em>, затем <em>${int.name}</em> вверх`;
      ui.pScore.textContent = 'Сначала исходная нота, потом верхняя.';
      return;
    }

    if (mode === 'rhythm') {
      currentPractice = {
        type: 'rhythm',
        target: 60,
        beats: [],
        maxBeats: 4,
        last: null
      };
      ui.pPrompt.innerHTML = `Ритм: сыграй <em>4 ровные четверти</em> на любой ноте`;
      ui.pScore.textContent = 'Старайся держать одинаковые промежутки. Темп около 60 BPM.';
      return;
    }
  }

  function practiceInput(midi) {
    if (!currentPractice) return;

    if (currentPractice.type === 'note') {
      if (samePitchClassOrExact(midi, currentPractice.target, true)) {
        state.correctNotes += 1;
        if (noteLang === 'off') state.noHintPasses += 1;
        markPractice(8, true);
        setKeyState(midi, 'ok');
        toast('Верно. Следующая нота.', 'ok');
        startPracticeMode('note');
      } else {
        setKeyState(midi, 'bad');
        ui.pScore.innerHTML = `Ты сыграл <b>${labelNote(midi)}</b>. Нужно: <b>${labelNote(currentPractice.target)}</b>.`;
      }
      return;
    }

    if (currentPractice.type === 'chord') {
      const expected = currentPractice.expected;
      if (expected.includes(midi) && !currentPractice.got.includes(midi)) {
        currentPractice.got.push(midi);
        setKeyState(midi, 'ok');
        ui.pScore.innerHTML = `Верно: ${currentPractice.got.map(n => `<b>${labelNote(n)}</b>`).join(', ')}. Осталось: ${expected.length - currentPractice.got.length}.`;
      } else if (currentPractice.got.includes(midi)) {
        ui.pScore.textContent = 'Эта нота уже засчитана. Найди следующую ноту аккорда.';
      } else {
        setKeyState(midi, 'bad');
        ui.pScore.innerHTML = `В аккорде ${currentPractice.chord.name} нет ноты <b>${labelNote(midi)}</b> в этом положении.`;
      }

      if (currentPractice.got.length === expected.length) {
        state.correctChords += 1;
        markPractice(12, true);
        toast('Аккорд собран правильно.', 'ok');
        setTimeout(() => startPracticeMode('chord'), 700);
      }
      return;
    }

    if (currentPractice.type === 'sequence') {
      const i = currentPractice.got.length;
      const need = currentPractice.expected[i];
      if (samePitchClassOrExact(midi, need, true)) {
        currentPractice.got.push(need);
        setKeyState(midi, 'ok');
        ui.pScore.textContent = `Верно: ${currentPractice.got.length}/${currentPractice.expected.length}`;
        if (currentPractice.got.length === currentPractice.expected.length) {
          markPractice(10, true);
          toast('Интервал сыгран правильно.', 'ok');
          setTimeout(() => startPracticeMode('interval'), 700);
        }
      } else {
        setKeyState(midi, 'bad');
        ui.pScore.innerHTML = `Нужно было сыграть <b>${labelNote(need)}</b>, а прозвучало <b>${labelNote(midi)}</b>.`;
      }
      return;
    }

    if (currentPractice.type === 'rhythm') {
      const now = performance.now();
      currentPractice.beats.push(now);
      setKeyState(midi, 'ok', 120);
      const n = currentPractice.beats.length;
      ui.pScore.textContent = `Удар ${n}/${currentPractice.maxBeats}`;

      if (n >= currentPractice.maxBeats) {
        const gaps = [];
        for (let i = 1; i < currentPractice.beats.length; i++) gaps.push(currentPractice.beats[i] - currentPractice.beats[i - 1]);
        const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
        const drift = Math.max(...gaps.map(g => Math.abs(g - avg)));
        const ok = drift < 180;
        if (ok) {
          state.rhythmPasses += 1;
          markPractice(10, true);
          toast('Ритм ровный.', 'ok');
        } else {
          markPractice(0, true);
          toast('Ритм плавает. Попробуй медленнее.', 'err');
        }
        ui.pScore.innerHTML = ok
          ? `Средний промежуток: <b>${Math.round(avg)} мс</b>. Отклонение: <b>${Math.round(drift)} мс</b>.`
          : `Отклонение <b>${Math.round(drift)} мс</b>. Считай вслух: раз — два — три — четыре.`;
        ui.pAction.hidden = false;
        ui.pAction.textContent = 'Повторить';
        currentPractice = null;
      }
    }
  }

  function clearKeyHighlights() {
    ui.bigKeys?.querySelectorAll('.ok,.bad,.hit').forEach(k => k.classList.remove('ok', 'bad', 'hit'));
  }

  /* =========================================================
     MICROPHONE PITCH DETECTION
     ========================================================= */

  async function toggleMic() {
    if (mic?.active) {
      stopMic();
      return;
    }
    await startMic();
  }

  async function startMic() {
    try {
      const ctx = getAudio();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0.12;
      source.connect(analyser);

      mic = {
        active: true,
        stream,
        source,
        analyser,
        buffer: new Float32Array(analyser.fftSize),
        lastMidi: null,
        stableCount: 0,
        lastAcceptedAt: 0
      };

      ui.micBtn.classList.add('on');
      ui.micBtn.innerHTML = `
        <svg viewBox="0 0 24 24" width="14"><path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
        Микрофон включён
      `;
      setMicStatus('Сыграй одиночную ноту. Для лучшей точности убери фоновые звуки и сделай звук синтезатора громче.', 'ok');

      micLoop();
    } catch (err) {
      console.error(err);
      setMicStatus('Не удалось включить микрофон. Проверь разрешение браузера.', 'err');
      toast('Микрофон не включился.', 'err');
    }
  }

  function stopMic() {
    if (!mic) return;
    mic.active = false;
    mic.stream?.getTracks()?.forEach(t => t.stop());
    mic = null;
    ui.micBtn.classList.remove('on');
    ui.micBtn.innerHTML = `
      <svg viewBox="0 0 24 24" width="14"><path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
      Включить микрофон
    `;
    setMicStatus('');
  }

  function micLoop() {
    if (!mic?.active) return;
    mic.analyser.getFloatTimeDomainData(mic.buffer);

    const rms = getRMS(mic.buffer);
    if (rms < (state.settings.micSensitivity || 0.12) * 0.08) {
      setMicStatus('Микрофон включён. Жду достаточно громкую одиночную ноту…', 'ok');
      requestAnimationFrame(micLoop);
      return;
    }

    const result = yinPitch(mic.buffer, audio.sampleRate);
    if (result && result.freq > 50 && result.freq < 2000 && result.confidence > 0.72) {
      const midiFloat = 69 + 12 * Math.log2(result.freq / 440);
      const midi = Math.round(midiFloat);
      const cents = Math.round((midiFloat - midi) * 100);

      if (mic.lastMidi === midi) {
        mic.stableCount += 1;
      } else {
        mic.lastMidi = midi;
        mic.stableCount = 1;
      }

      setMicStatus(`Слышу: ${labelNote(midi)} · ${Math.round(result.freq)} Гц · отклонение ${cents > 0 ? '+' : ''}${cents} центов`, 'ok');

      const now = performance.now();
      if (mic.stableCount >= 2 && now - mic.lastAcceptedAt > 450) {
        mic.lastAcceptedAt = now;
        state.micDetected += 1;
        saveState();
        handlePlayedMidi(midi, 'mic');
      }
    } else {
      setMicStatus('Сигнал есть, но нота определяется неуверенно. Играй одну клавишу без аккорда.', 'err');
    }

    requestAnimationFrame(micLoop);
  }

  function setMicStatus(text, type) {
    if (!ui.micStatus) return;
    ui.micStatus.textContent = text || '';
    ui.micStatus.classList.toggle('ok', type === 'ok');
    ui.micStatus.classList.toggle('err', type === 'err');
  }

  function getRMS(buf) {
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    return Math.sqrt(sum / buf.length);
  }

  /*
    YIN pitch detection.
    Хорош для одиночных нот. Для одновременных аккордов физически
    ненадёжен, поэтому аккорды проверяются как арпеджио.
  */
  function yinPitch(buffer, sampleRate) {
    const threshold = 0.12;
    const half = Math.floor(buffer.length / 2);
    const yin = new Float32Array(half);

    for (let tau = 1; tau < half; tau++) {
      let sum = 0;
      for (let i = 0; i < half; i++) {
        const diff = buffer[i] - buffer[i + tau];
        sum += diff * diff;
      }
      yin[tau] = sum;
    }

    yin[0] = 1;
    let runningSum = 0;
    for (let tau = 1; tau < half; tau++) {
      runningSum += yin[tau];
      yin[tau] *= tau / runningSum;
    }

    let tauEstimate = -1;
    for (let tau = 2; tau < half; tau++) {
      if (yin[tau] < threshold) {
        while (tau + 1 < half && yin[tau + 1] < yin[tau]) tau++;
        tauEstimate = tau;
        break;
      }
    }

    if (tauEstimate === -1) return null;

    const betterTau = parabolicInterpolation(yin, tauEstimate);
    const freq = sampleRate / betterTau;
    const confidence = 1 - yin[tauEstimate];

    return { freq, confidence };
  }

  function parabolicInterpolation(arr, tau) {
    const x0 = tau < 1 ? tau : tau - 1;
    const x2 = tau + 1 < arr.length ? tau + 1 : tau;
    if (x0 === tau) return arr[tau] <= arr[x2] ? tau : x2;
    if (x2 === tau) return arr[tau] <= arr[x0] ? tau : x0;

    const s0 = arr[x0];
    const s1 = arr[tau];
    const s2 = arr[x2];
    return tau + (s2 - s0) / (2 * (2 * s1 - s2 - s0));
  }

  /* =========================================================
     COURSE
     ========================================================= */

  function getLessons() {
    if (Array.isArray(window.LESSONS) && window.LESSONS.length) return window.LESSONS;
    return fallbackLessons();
  }

  function initCourse() {
    renderCourse();
  }

  function renderCourse() {
    const lessons = getLessons();
    const grouped = groupBy(lessons, l => l.level || 1);
    const done = new Set(doneLessons());

    ui.courseWrap.innerHTML = '';

    Object.keys(grouped).sort((a, b) => +a - +b).forEach(level => {
      const list = grouped[level];
      const module = document.createElement('section');
      module.className = 'module open';

      const completed = list.filter(l => done.has(String(l.id))).length;
      const pct = Math.round((completed / list.length) * 100);

      module.innerHTML = `
        <div class="mod-head">
          <div class="mod-ic">${level}</div>
          <div class="mod-meta">
            <h3>${escapeHTML(levelTitle(+level))}</h3>
            <div class="sub">${completed}/${list.length} уроков · ${levelGoal(+level)}</div>
          </div>
          <div class="mod-right">
            <div class="ring" style="--p:${pct}"><span>${pct}%</span></div>
            <div class="chev">⌄</div>
          </div>
        </div>
        <div class="lessons"></div>
      `;

      module.querySelector('.mod-head').addEventListener('click', () => module.classList.toggle('open'));

      const lessonsBox = module.querySelector('.lessons');
      list.forEach(lesson => {
        const locked = !isLessonUnlocked(lesson.id);
        const isDone = !!state.completedLessons[lesson.id];

        const row = document.createElement('button');
        row.className = `lesson ${isDone ? 'done' : ''} ${locked ? 'lock' : ''}`;
        row.innerHTML = `
          <span class="ln">${isDone ? '✓' : lesson.id}</span>
          <span class="lt">
            <b>${escapeHTML(lesson.title)}</b>
            <small>${escapeHTML(lesson.short || lesson.description || 'Теория, практика и проверка')}</small>
          </span>
          <span class="tag ${isDone ? 'goal' : 'new'}">${locked ? 'закрыто' : isDone ? 'пройден' : `${lesson.duration || 25} мин`}</span>
        `;

        row.addEventListener('click', e => {
          e.stopPropagation();
          if (locked) {
            toast('Сначала пройди предыдущий урок.', 'err');
            return;
          }
          openLesson(lesson.id);
        });

        lessonsBox.appendChild(row);
      });

      ui.courseWrap.appendChild(module);
    });
  }

  function isLessonUnlocked(id) {
    id = +id;
    if (id === 1) return true;
    return !!state.completedLessons[id - 1];
  }

  function getNextLesson() {
    return getLessons().find(l => !state.completedLessons[l.id]) || getLessons()[getLessons().length - 1];
  }

  function openLesson(id) {
    const lesson = getLessons().find(l => +l.id === +id);
    if (!lesson) return;

    currentLesson = normalizeLesson(lesson);
    currentSong = null;
    lessonPageIndex = 0;

    if (!state.lessonChecks[currentLesson.id]) {
      state.lessonChecks[currentLesson.id] = {
        pagesDone: {},
        checksDone: {},
        startedAt: Date.now()
      };
    }

    renderLessonModal();
    openModal('lessonModal');
  }

  function normalizeLesson(lesson) {
    const pages = Array.isArray(lesson.pages) && lesson.pages.length
      ? lesson.pages
      : [
          { title: 'Цель урока', html: `<p>${escapeHTML(lesson.short || lesson.description || 'В этом уроке ты изучишь новую тему и сразу применишь её на клавиатуре.')}</p>` },
          { title: 'Теория', html: '<p>Подробное содержание появится после подключения lessons.js.</p>' }
        ];

    const checks = Array.isArray(lesson.checks) && lesson.checks.length
      ? lesson.checks
      : [
          {
            type: 'note',
            title: 'Проверка',
            prompt: 'Сыграй До первой октавы',
            expected: 'C4',
            help: 'Найди белую клавишу слева от группы из двух чёрных клавиш.'
          }
        ];

    return { ...lesson, pages, checks };
  }

  function renderLessonModal() {
    const lesson = currentLesson;
    const prog = state.lessonChecks[lesson.id] || { pagesDone: {}, checksDone: {} };
    const totalTabs = lesson.pages.length + 1;
    const checksDone = Object.values(prog.checksDone || {}).filter(Boolean).length;
    const pagesDone = Object.values(prog.pagesDone || {}).filter(Boolean).length;
    const progressPct = Math.round(((pagesDone + checksDone) / (lesson.pages.length + lesson.checks.length)) * 100);

    const tabs = [
      ...lesson.pages.map((p, i) => `<button class="${lessonPageIndex === i ? 'on' : ''} ${prog.pagesDone[i] ? 'done' : ''}" data-ltab="${i}">${escapeHTML(p.title || `Страница ${i + 1}`)}</button>`),
      `<button class="${lessonPageIndex === lesson.pages.length ? 'on' : ''} ${checksDone === lesson.checks.length ? 'done' : ''}" data-ltab="${lesson.pages.length}">Практика</button>`
    ].join('');

    ui.lessonSheet.innerHTML = `
      <div class="sheet-head">
        <div>
          <div class="sheet-kicker">Урок ${lesson.id} · Уровень ${lesson.level || 1}</div>
          <h2>${escapeHTML(lesson.title)}</h2>
        </div>
        <button class="close-x" data-close="lessonModal">✕</button>
      </div>
      <div class="sheet-body">
        <div class="les-progress"><div style="width:${progressPct}%"></div></div>
        <div class="les-tabs">${tabs}</div>
        <div id="lessonPage"></div>
      </div>
    `;

    ui.lessonSheet.querySelector('[data-close]')?.addEventListener('click', () => closeModal('lessonModal'));
    ui.lessonSheet.querySelectorAll('[data-ltab]').forEach(b => {
      b.addEventListener('click', () => {
        const idx = +b.dataset.ltab;
        if (idx > 0 && !canOpenLessonTab(idx)) {
          toast('Сначала прочитай предыдущую страницу.', 'err');
          return;
        }
        lessonPageIndex = idx;
        renderLessonModal();
      });
    });

    renderLessonPage();
  }

  function canOpenLessonTab(idx) {
    if (!currentLesson) return false;
    if (idx === 0) return true;
    const prog = state.lessonChecks[currentLesson.id];
    for (let i = 0; i < idx; i++) {
      if (i < currentLesson.pages.length && !prog.pagesDone[i]) return false;
    }
    return true;
  }

  function renderLessonPage() {
    const lesson = currentLesson;
    const container = ui.lessonSheet.querySelector('#lessonPage');
    const prog = state.lessonChecks[lesson.id];

    if (lessonPageIndex < lesson.pages.length) {
      const p = lesson.pages[lessonPageIndex];
      container.innerHTML = `
        <article class="les-page">
          <h3>${escapeHTML(p.title || 'Материал урока')}</h3>
          ${p.html || `<p>${escapeHTML(p.text || '')}</p>`}
          ${p.note ? `<div class="note">${escapeHTML(p.note)}</div>` : ''}
          <div class="les-nav">
            <button class="btn btn-g" ${lessonPageIndex === 0 ? 'disabled' : ''} id="lessonPrev">Назад</button>
            <button class="btn btn-p" id="lessonNext">${lessonPageIndex === lesson.pages.length - 1 ? 'К практике' : 'Дальше'}</button>
          </div>
        </article>
      `;

      container.querySelector('#lessonPrev')?.addEventListener('click', () => {
        if (lessonPageIndex > 0) {
          lessonPageIndex--;
          renderLessonModal();
        }
      });

      container.querySelector('#lessonNext')?.addEventListener('click', () => {
        prog.pagesDone[lessonPageIndex] = true;
        saveState();
        if (lessonPageIndex < lesson.pages.length) lessonPageIndex++;
        renderLessonModal();
      });

      return;
    }

    renderLessonPractice(container);
  }

  function renderLessonPractice(container) {
    const lesson = currentLesson;
    const prog = state.lessonChecks[lesson.id];
    const checks = lesson.checks || [];

    let html = `
      <article class="les-page">
        <h3>Практика и проверка</h3>
        <p>Здесь урок нельзя закрыть одной кнопкой. Нужно выполнить задания на экранной клавиатуре или на своём инструменте через микрофон.</p>
        <div class="note">Для аккордов через микрофон играй звуки по очереди. Одновременное распознавание аккордов через обычный микрофон нестабильно, поэтому сайт проверяет честный арпеджированный вариант.</div>
    `;

    checks.forEach((check, i) => {
      const done = !!prog.checksDone[i];
      html += `
        <div class="les-check" data-check="${i}">
          <div class="check-prompt">${done ? '✓ ' : ''}${check.prompt || check.title || 'Выполни задание'}</div>
          <div class="hint">${done ? 'Задание засчитано.' : check.help || 'Сыграй нужную ноту на клавиатуре или своём инструменте.'}</div>
        </div>
      `;
    });

    const allDone = checks.every((_, i) => prog.checksDone[i]);

    html += `
        <div class="les-nav">
          <button class="btn btn-g" id="lessonBackToText">Назад к тексту</button>
          <button class="btn btn-p" id="finishLesson" ${allDone ? '' : 'disabled'}>${state.completedLessons[lesson.id] ? 'Урок уже пройден' : 'Завершить урок'}</button>
        </div>
      </article>
    `;

    container.innerHTML = html;

    container.querySelector('#lessonBackToText')?.addEventListener('click', () => {
      lessonPageIndex = Math.max(0, lesson.pages.length - 1);
      renderLessonModal();
    });

    container.querySelector('#finishLesson')?.addEventListener('click', () => finishLesson());

    prepareActiveLessonCheck();
  }

  function prepareActiveLessonCheck() {
    const lesson = currentLesson;
    const prog = state.lessonChecks[lesson.id];
    const idx = lesson.checks.findIndex((_, i) => !prog.checksDone[i]);
    lesson.activeCheckIndex = idx;
    lesson.activeSequence = [];
    lesson.activeChord = [];
  }

  function lessonInput(midi, source) {
    const lesson = currentLesson;
    if (!lesson) return;

    const prog = state.lessonChecks[lesson.id];
    const i = lesson.activeCheckIndex;
    if (i < 0) return;

    const check = lesson.checks[i];
    const type = check.type || 'note';

    if (type === 'note') {
      const expected = normalizeExpectedMidi(check.expected);
      const ok = samePitchClassOrExact(midi, expected, check.exact !== false);
      handleCheckResult(ok, midi, expected, i);
      return;
    }

    if (type === 'sequence') {
      const expected = (check.expected || []).map(normalizeExpectedMidi);
      if (!lesson.activeSequence) lesson.activeSequence = [];
      const pos = lesson.activeSequence.length;
      const need = expected[pos];
      const ok = samePitchClassOrExact(midi, need, check.exact !== false);
      if (ok) {
        lesson.activeSequence.push(need);
        setKeyState(midi, 'ok');
        toast(`Верно ${lesson.activeSequence.length}/${expected.length}`, 'ok', 900);
        if (lesson.activeSequence.length === expected.length) {
          completeLessonCheck(i, check.xp || 10);
        }
      } else {
        setKeyState(midi, 'bad');
        toast(`Нужно ${labelNote(need)}, прозвучало ${labelNote(midi)}.`, 'err');
        lesson.activeSequence = [];
      }
      return;
    }

    if (type === 'chord') {
      const expected = (check.expected || []).map(normalizeExpectedMidi);
      if (!lesson.activeChord) lesson.activeChord = [];
      if (expected.includes(midi) && !lesson.activeChord.includes(midi)) {
        lesson.activeChord.push(midi);
        setKeyState(midi, 'ok');
        toast(`Нота аккорда засчитана: ${labelNote(midi)}`, 'ok', 900);
        if (lesson.activeChord.length === expected.length) {
          state.correctChords += 1;
          completeLessonCheck(i, check.xp || 12);
        }
      } else if (lesson.activeChord.includes(midi)) {
        toast('Эта нота уже была. Найди следующую.', 'err');
      } else {
        setKeyState(midi, 'bad');
        toast(`${labelNote(midi)} не входит в этот аккорд.`, 'err');
      }
      return;
    }

    if (type === 'any') {
      completeLessonCheck(i, check.xp || 5);
    }
  }

  function handleCheckResult(ok, midi, expected, index) {
    if (ok) {
      setKeyState(midi, 'ok');
      completeLessonCheck(index, 8);
    } else {
      setKeyState(midi, 'bad');
      toast(`Неверно: ты сыграл ${labelNote(midi)}, нужно ${labelNote(expected)}.`, 'err');
    }
  }

  function completeLessonCheck(index, xp) {
    const lesson = currentLesson;
    state.lessonChecks[lesson.id].checksDone[index] = true;
    markPractice(xp, true);
    toast('Задание засчитано.', 'ok');
    renderLessonModal();
  }

  function finishLesson() {
    const lesson = currentLesson;
    const prog = state.lessonChecks[lesson.id];
    const allPages = lesson.pages.every((_, i) => prog.pagesDone[i]);
    const allChecks = lesson.checks.every((_, i) => prog.checksDone[i]);

    if (!allPages || !allChecks) {
      toast('Нужно пройти все страницы и проверки.', 'err');
      return;
    }

    if (!state.completedLessons[lesson.id]) {
      state.completedLessons[lesson.id] = true;
      addXP(25, `Урок ${lesson.id}`);
    }

    saveState();
    checkAchievements();
    closeModal('lessonModal');
    currentLesson = null;
    renderCourse();
  }

  function levelTitle(level) {
    const map = {
      1: 'Первое знакомство с инструментом',
      2: 'Ритм и первые мелодии',
      3: 'Аккорды и игра двумя руками',
      4: 'Гаммы, тональности и гармония',
      5: 'Аккомпанемент и выразительность',
      6: 'Чтение нот и техника',
      7: 'Слух, импровизация и стили',
      8: 'Репертуар и самостоятельность'
    };
    return map[level] || `Уровень ${level}`;
  }

  function levelGoal(level) {
    const map = {
      1: 'клавиатура, посадка, первые ноты',
      2: 'длительности, метроном, мелодии',
      3: 'интервалы, аккорды, обе руки',
      4: 'тональности, гаммы, обращения',
      5: 'аккомпанемент, педаль, тембры',
      6: 'басовый ключ, чтение с листа',
      7: 'слух, подбор, импровизация',
      8: 'итоговая самостоятельная игра'
    };
    return map[level] || 'новые навыки';
  }

  /* =========================================================
     SONGS
     ========================================================= */

  function getSongs() {
    if (Array.isArray(window.SONGS) && window.SONGS.length) return window.SONGS;
    return fallbackSongs();
  }

  function initSongs() {
    ui.songFilters?.addEventListener('click', e => {
      const b = e.target.closest('[data-f]');
      if (!b) return;
      ui.songFilters.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b));
      renderSongs();
    });

    ui.diffFilters?.addEventListener('click', e => {
      const b = e.target.closest('[data-d]');
      if (!b) return;
      ui.diffFilters.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('on', x === b));
      renderSongs();
    });

    ui.songSearch?.addEventListener('input', renderSongs);
    renderSongs();
  }

  function renderSongs() {
    if (!ui.songGrid) return;
    const songs = getSongs();

    const filter = ui.songFilters?.querySelector('.on')?.dataset.f || 'all';
    const diff = ui.diffFilters?.querySelector('.on')?.dataset.d || 'all';
    const q = (ui.songSearch?.value || '').trim().toLowerCase();

    const filtered = songs.filter(s => {
      if (filter.startsWith('g:') && s.genre !== filter.slice(2)) return false;
      if (diff !== 'all' && String(s.difficulty) !== String(diff)) return false;
      if (q) {
        const hay = `${s.title} ${s.artist} ${(s.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    ui.songGrid.innerHTML = filtered.map(s => songCardHTML(s)).join('');

    ui.songGrid.querySelectorAll('[data-song]').forEach(card => {
      card.addEventListener('click', () => openSong(card.dataset.song));
    });
  }

  function songCardHTML(song) {
    const done = !!state.completedSongs[song.id];
    return `
      <article class="song" data-song="${escapeAttr(song.id)}">
        <div class="song-top">
          <div class="cover" style="background:${song.color || '#f1e5cb'}">${song.icon || '🎵'}</div>
          <span class="diff d-${song.difficulty || 1}">${diffText(song.difficulty || 1)}</span>
        </div>
        <div>
          <h3>${done ? '✓ ' : ''}${escapeHTML(song.title)}</h3>
          <div class="artist">${escapeHTML(song.artist || 'Неизвестный автор')}</div>
        </div>
        <div class="song-foot">
          <span class="g-badge">${genreText(song.genre)}</span>
          <span>${song.minutes || 15} мин</span>
          <span>${song.steps?.length || 5} шагов</span>
        </div>
      </article>
    `;
  }

  function openSong(id) {
    const song = getSongs().find(s => s.id === id);
    if (!song) return;

    currentSong = normalizeSong(song);
    currentLesson = null;

    if (!state.songChecks[currentSong.id]) {
      state.songChecks[currentSong.id] = { stepsDone: {}, activeStep: 0 };
    }

    renderSongModal();
    openModal('songModal');
  }

  function normalizeSong(song) {
    const steps = Array.isArray(song.steps) && song.steps.length
      ? song.steps
      : [
          { title: 'Послушай пример', text: 'Сначала пойми настроение, темп и направление мелодии.' },
          { title: 'Правая рука', text: 'Разбери первую фразу медленно, без педали.', check: { type: 'sequence', expected: ['C4', 'D4', 'E4'] } },
          { title: 'Левая рука', text: 'Добавь простой бас или аккорд.', check: { type: 'note', expected: 'C3' } },
          { title: 'Соедини руки', text: 'Играй очень медленно. Цель — не скорость, а чистота.' },
          { title: 'Исполни целиком', text: 'Сыграй фрагмент без остановки.', check: { type: 'sequence', expected: ['C4', 'D4', 'E4', 'D4', 'C4'] } }
        ];
    return { ...song, steps };
  }
  function renderSongModal() {
    const song = currentSong;
    const prog = state.songChecks[song.id];
    const doneCount = song.steps.filter((_, i) => prog.stepsDone[i]).length;
    const allDone = song.steps.every((_, i) => prog.stepsDone[i]);
    const pct = Math.round((doneCount / song.steps.length) * 100);
    const learned = !!state.completedSongs[song.id];

    const video = song.yt
      ? `<div class="vframe"><iframe src="https://www.youtube.com/embed/${escapeAttr(song.yt)}?rel=0" title="${escapeAttr(song.title)}" allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
      : `<div class="vframe"><div class="vframe-empty">Видеоразбор пока не добавлен.<br><small>Вставь ID ролика в поле <code>yt</code> этой песни в songs.js</small></div></div>`;

    const steps = song.steps.map((st, i) => {
      const done = !!prog.stepsDone[i];
      const active = !done && i === song.steps.findIndex((_, j) => !prog.stepsDone[j]);
      const check = st.check;
      let checkBlock = '';

      if (check && !done) {
        const expectedTxt = Array.isArray(check.expected)
          ? check.expected.map(e => labelNote(normalizeExpectedMidi(e))).join(' → ')
          : labelNote(normalizeExpectedMidi(check.expected));
        checkBlock = `
          <div class="les-check" style="margin-top:10px">
            <div class="check-prompt">${escapeHTML(check.prompt || 'Сыграй на инструменте')}</div>
            <div class="hint">${active ? `Ожидается: ${expectedTxt}. Играй на экранной клавиатуре или на своём пианино с включённым микрофоном.` : 'Сначала закончи предыдущий шаг.'}</div>
            ${active && check.listen ? `<div style="text-align:center;margin-top:10px"><button class="btn btn-g" data-listen="${i}">Послушать, как звучит</button></div>` : ''}
          </div>`;
      }

      return `
        <div class="song-step" style="${active ? 'background:#fbf3e1;border-radius:12px;padding:14px' : ''}">
          <div style="flex:1">
            <b>${done ? '✓ ' : ''}${escapeHTML(st.title)}</b>
            <p>${escapeHTML(st.text || '')}</p>
            ${checkBlock}
            ${!check && !done && active ? `<div style="margin-top:10px"><button class="btn btn-p" data-stepdone="${i}">Шаг выполнен</button></div>` : ''}
          </div>
        </div>`;
    }).join('');

    ui.songSheet.innerHTML = `
      <div class="sheet-head">
        <div>
          <div class="sheet-kicker">${genreText(song.genre)} · ${diffText(song.difficulty || 1)}</div>
          <h2>${escapeHTML(song.title)}</h2>
          <div style="color:var(--muted);font-size:.9rem;margin-top:4px">${escapeHTML(song.artist || '')}</div>
        </div>
        <button class="close-x" data-close="songModal">✕</button>
      </div>
      <div class="sheet-body">
        ${video}
        <div class="les-progress"><div style="width:${pct}%"></div></div>
        <p style="color:var(--muted);font-size:.9rem;margin-bottom:14px">
          Пройдено шагов: <b>${doneCount}/${song.steps.length}</b>.
          ${song.key ? `Тональность: <b>${escapeHTML(song.key)}</b>.` : ''}
          ${song.tempo ? ` Темп: <b>${song.tempo} BPM</b>.` : ''}
        </p>
        <div class="song-steps">${steps}</div>
        <div class="les-nav">
          <button class="btn btn-g" data-close="songModal">Закрыть</button>
          <button class="btn btn-p" id="finishSong" ${allDone && !learned ? '' : 'disabled'}>
            ${learned ? 'Песня уже выучена' : 'Отметить выученной'}
          </button>
        </div>
      </div>`;

    ui.songSheet.querySelectorAll('[data-close]').forEach(b =>
      b.addEventListener('click', () => { closeModal('songModal'); currentSong = null; })
    );

    ui.songSheet.querySelectorAll('[data-stepdone]').forEach(b =>
      b.addEventListener('click', () => {
        prog.stepsDone[+b.dataset.stepdone] = true;
        markPractice(5, true);
        saveState();
        renderSongModal();
      })
    );

    ui.songSheet.querySelectorAll('[data-listen]').forEach(b =>
      b.addEventListener('click', () => {
        const st = song.steps[+b.dataset.listen];
        const ex = st.check?.expected;
        const notes = (Array.isArray(ex) ? ex : [ex]).map(normalizeExpectedMidi);
        playSequence(notes, 480, 0.6);
      })
    );

    ui.songSheet.querySelector('#finishSong')?.addEventListener('click', finishSong);

    song.activeSeq = [];
  }

  function songInput(midi) {
    const song = currentSong;
    if (!song) return;
    const prog = state.songChecks[song.id];
    const i = song.steps.findIndex((_, j) => !prog.stepsDone[j]);
    if (i < 0) return;

    const check = song.steps[i].check;
    if (!check) return;

    const type = check.type || 'note';
    const exact = check.exact !== false;

    if (type === 'note') {
      const need = normalizeExpectedMidi(check.expected);
      if (samePitchClassOrExact(midi, need, exact)) {
        setKeyState(midi, 'ok');
        prog.stepsDone[i] = true;
        markPractice(check.xp || 8, true);
        toast('Шаг пройден.', 'ok');
        saveState();
        renderSongModal();
      } else {
        setKeyState(midi, 'bad');
        toast(`Нужно ${labelNote(need)}, прозвучало ${labelNote(midi)}.`, 'err');
      }
      return;
    }

    if (type === 'sequence' || type === 'chord') {
      const expected = (check.expected || []).map(normalizeExpectedMidi);
      if (!song.activeSeq) song.activeSeq = [];

      if (type === 'chord') {
        if (expected.includes(midi) && !song.activeSeq.includes(midi)) {
          song.activeSeq.push(midi);
          setKeyState(midi, 'ok');
        } else if (!expected.includes(midi)) {
          setKeyState(midi, 'bad');
          toast(`${labelNote(midi)} не входит в этот аккорд.`, 'err');
          return;
        }
      } else {
        const need = expected[song.activeSeq.length];
        if (samePitchClassOrExact(midi, need, exact)) {
          song.activeSeq.push(need);
          setKeyState(midi, 'ok');
        } else {
          setKeyState(midi, 'bad');
          toast(`Сбились. Нужно было ${labelNote(need)}. Начни фразу заново.`, 'err');
          song.activeSeq = [];
          return;
        }
      }

      toast(`${song.activeSeq.length}/${expected.length}`, 'ok', 700);

      if (song.activeSeq.length === expected.length) {
        prog.stepsDone[i] = true;
        markPractice(check.xp || 14, true);
        toast('Фраза сыграна правильно.', 'ok');
        saveState();
        renderSongModal();
      }
    }
  }

  function finishSong() {
    const song = currentSong;
    const prog = state.songChecks[song.id];
    if (!song.steps.every((_, i) => prog.stepsDone[i])) {
      toast('Сначала пройди все шаги разбора.', 'err');
      return;
    }
    if (!state.completedSongs[song.id]) {
      state.completedSongs[song.id] = true;
      addXP(60, `Песня: ${song.title}`);
    }
    saveState();
    checkAchievements();
    closeModal('songModal');
    currentSong = null;
    renderSongs();
  }

  function diffText(d) {
    return ['', 'Новичок', 'Лёгкая', 'Средняя', 'Сложная', 'Виртуоз'][d] || 'Новичок';
  }

  function genreText(g) {
    const map = {
      games: 'Игры', anime: 'Аниме', films: 'Фильмы', pop: 'Поп',
      classic: 'Классика', folk: 'Народные', kids: 'Детские'
    };
    return map[g] || 'Разное';
  }

  /* =========================================================
     ACHIEVEMENTS
     ========================================================= */

  function initAchievements() {
    renderAchievements();
  }

  function renderAchievements() {
    if (!ui.achGrid) return;
    ui.achGrid.innerHTML = ACHIEVEMENTS.map(a => {
      const unlocked = !!state.achievements[a.id];
      return `
        <div class="ach ${unlocked ? 'unl' : 'lock'}">
          <div class="badge">${unlocked ? a.icon : '🔒'}</div>
          <div>
            <h4>${escapeHTML(a.title)}</h4>
            <p>${escapeHTML(a.text)}</p>
          </div>
        </div>`;
    }).join('');
  }

  function checkAchievements(notify = true) {
    let changed = false;
    ACHIEVEMENTS.forEach(a => {
      if (state.achievements[a.id]) return;
      let ok = false;
      try { ok = a.check(state); } catch { ok = false; }
      if (ok) {
        state.achievements[a.id] = Date.now();
        changed = true;
        if (notify) toast(`Достижение: ${a.title}`, 'ok', 3200);
      }
    });
    if (changed) {
      saveState();
      renderAchievements();
    }
  }

  /* =========================================================
     CALENDAR
     ========================================================= */

  function initCalendar() {
    ui.calPrev?.addEventListener('click', () => {
      calendarDate.setMonth(calendarDate.getMonth() - 1);
      renderCalendar();
    });
    ui.calNext?.addEventListener('click', () => {
      calendarDate.setMonth(calendarDate.getMonth() + 1);
      renderCalendar();
    });
  }

  function renderCalendar() {
    if (!ui.calGrid) return;
    const months = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
    const y = calendarDate.getFullYear();
    const m = calendarDate.getMonth();
    ui.calTitle.textContent = `${months[m]} ${y}`;

    const first = new Date(y, m, 1);
    const startDow = (first.getDay() + 6) % 7; // понедельник первый
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const todayKey = isoDay();

    let html = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d => `<div class="cal-dow">${d}</div>`).join('');
    for (let i = 0; i < startDow; i++) html += `<div class="cal-cell empty"></div>`;

    for (let d = 1; d <= daysInMonth; d++) {
      const key = isoDay(new Date(y, m, d));
      const day = state.days[key];
      const active = day && ((day.tasks || 0) > 0 || (day.xp || 0) > 0 || (day.visits || 0) > 0);
      const title = active ? `${day.tasks || 0} заданий, ${day.xp || 0} XP` : 'Нет занятий';
      html += `<div class="cal-cell ${active ? 'on' : ''} ${key === todayKey ? 'today' : ''}" title="${title}">${d}</div>`;
    }

    ui.calGrid.innerHTML = html;
    const s = calcStreak();
    ui.fireNow.textContent = s.current;
    ui.fireBest.textContent = s.best;
    ui.fireTotal.textContent = s.total;
  }

  /* =========================================================
     EXPORT / IMPORT
     ========================================================= */

  function initExportImport() {
    ui.exportBtn?.addEventListener('click', () => {
      state.exported = true;
      saveState();
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `piano-learning-progress-${isoDay()}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      checkAchievements();
      toast('Файл с прогрессом сохранён.', 'ok');
    });

    ui.importInput?.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          state = deepMerge(defaultState(), data);
          saveState();
          updateAllStats();
          renderCourse();
          renderSongs();
          renderAchievements();
          toast('Прогресс загружен.', 'ok');
        } catch {
          toast('Файл повреждён или имеет неверный формат.', 'err');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });
  }

  /* =========================================================
     MODALS / TOASTS
     ========================================================= */

  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add('on');
    document.body.style.overflow = 'hidden';
    if (!m.dataset.bound) {
      m.dataset.bound = '1';
      m.addEventListener('click', e => { if (e.target === m) closeModal(id); });
    }
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove('on');
    document.body.style.overflow = '';
    if (id === 'lessonModal') currentLesson = null;
    if (id === 'songModal') currentSong = null;
  }

  function toast(msg, type = '', ms = 2200) {
    const box = document.getElementById('toasts');
    if (!box) return;
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transition = 'opacity .3s';
      setTimeout(() => t.remove(), 300);
    }, ms);
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      ['lessonModal', 'songModal', 'fireModal'].forEach(closeModal);
    }
  });

  /* =========================================================
     UTILS
     ========================================================= */

  function midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function noteToMidi(name) {
    if (typeof name === 'number') return name;
    const m = String(name).trim().match(/^([A-Ga-g])([#b]?)(-?\d+)$/);
    if (!m) return 60;
    const base = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1].toLowerCase()];
    const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
    return (parseInt(m[3], 10) + 1) * 12 + base + acc;
  }

  function normalizeExpectedMidi(x) {
    return typeof x === 'number' ? x : noteToMidi(x);
  }

  function samePitchClassOrExact(played, expected, exact = true) {
    if (exact) return played === expected;
    return played % 12 === expected % 12;
  }

  function labelNote(midi, withOctave = true) {
    const pc = midi % 12;
    const oct = Math.floor(midi / 12) - 1;
    const names = noteLang === 'en' ? EN : RU;
    return withOctave ? `${names[pc]}${oct}` : names[pc];
  }

  function randomFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function groupBy(arr, fn) {
    return arr.reduce((acc, item) => {
      const k = fn(item);
      (acc[k] = acc[k] || []).push(item);
      return acc;
    }, {});
  }

  function escapeHTML(str) {
    return String(str ?? '').replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function escapeAttr(str) { return escapeHTML(str).replace(/`/g, ''); }

  /* =========================================================
     FALLBACK DATA (пока не подключены lessons.js / songs.js)
     ========================================================= */

  function fallbackLessons() {
    const titles = [
      'Знакомство с инструментом', 'Посадка и положение рук', 'Нумерация пальцев',
      'Находим ноту До', 'Ноты Ре и Ми', 'Ноты Фа и Соль', 'Ноты Ля и Си',
      'Октавы и вся клавиатура', 'Позиция правой руки', 'Позиция левой руки',
      'Первое чувство ритма', 'Первые последовательности', 'Знакомство с нотным станом',
      'Контрольная № 1'
    ];
    return titles.map((t, i) => ({
      id: i + 1,
      level: 1,
      title: t,
      short: 'Полное содержание появится после подключения lessons.js',
      duration: 25
    }));
  }

  function fallbackSongs() {
    return [
      { id: 'ode', title: 'Ода к радости', artist: 'Бетховен', genre: 'classic', difficulty: 1, icon: '🎼', color: '#f3e3c6', minutes: 12, key: 'C', tempo: 90 },
      { id: 'twinkle', title: 'Ёлочка', artist: 'Народная', genre: 'kids', difficulty: 1, icon: '🌲', color: '#e4ead7', minutes: 10, key: 'C', tempo: 100 },
      { id: 'kalinka', title: 'Калинка', artist: 'Народная', genre: 'folk', difficulty: 2, icon: '🪆', color: '#eec6a8', minutes: 18, key: 'Am', tempo: 120 }
    ];
  }

  /* публичный интерфейс для index.html */
  window.PL = {
    closeModal,
    openModal,
    showView,
    playNote,
    get state() { return state; }
  };

})();
 
