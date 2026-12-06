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

 
