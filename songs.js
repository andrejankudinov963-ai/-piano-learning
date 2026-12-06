/* =========================================================
   Piano Learning — songs.js
   Библиотека песен: жанры, сложности, YouTube-видео, обучение
   через пошаговые проверки на инструменте.

   Важно:
   - check.type = note | sequence | chord
   - exact:false значит сайт принимает ту же ноту в другой октаве.
   - Для защищённых авторским правом песен здесь используются короткие
     учебные фразы и технические проверки, а не полная нотная запись.
   ========================================================= */

const C = '#f3e3c6';
const G = '#e4ead7';
const B = '#d9e8ef';
const A = '#f6e2b5';
const R = '#eec6a8';
const P = '#e8d8ee';

function stepListen(title, text) {
  return { title, text };
}

function stepNote(title, text, expected, prompt) {
  return {
    title,
    text,
    check: {
      type: 'note',
      expected,
      prompt: prompt || `Сыграй ноту ${expected}`,
      xp: 8
    }
  };
}

function stepSeq(title, text, expected, prompt, exact = true) {
  return {
    title,
    text,
    check: {
      type: 'sequence',
      expected,
      prompt: prompt || `Сыграй фразу: ${expected.join(' → ')}`,
      listen: true,
      exact,
      xp: Math.min(26, 8 + expected.length * 2)
    }
  };
}

function stepChord(title, text, expected, prompt) {
  return {
    title,
    text,
    check: {
      type: 'chord',
      expected,
      prompt: prompt || `Собери аккорд: ${expected.join(' + ')}`,
      listen: true,
      xp: 16
    }
  };
}

function beginnerSongSteps(key, right1, right2, leftRoot, finalPhrase) {
  return [
    stepListen(
      '1. Послушай и найди пульс',
      `Сначала послушай видео целиком. Не играй сразу. Найди, где ощущается сильная доля, и попробуй считать ровно: раз — два — три — четыре. Тональность учебного разбора: ${key}.`
    ),
    stepSeq(
      '2. Правая рука: первая фраза',
      'Сыграй короткую фразу правой рукой медленно. Цель — правильный порядок нот, не скорость.',
      right1,
      'Правая рука: сыграй первую фразу'
    ),
    stepSeq(
      '3. Правая рука: ответ',
      'Вторая фраза обычно отвечает первой. Играй её отдельно, пока не получится без остановки.',
      right2,
      'Правая рука: сыграй вторую фразу'
    ),
    stepNote(
      '4. Левая рука: басовая опора',
      'Левая рука пока играет только одну опорную ноту. Она помогает почувствовать тональность и начало такта.',
      leftRoot,
      `Левая рука: сыграй бас ${leftRoot}`
    ),
    stepSeq(
      '5. Соедини фразу',
      'Теперь сыграй учебный фрагмент целиком. Сначала медленно. Если ошибся — начни с первой ноты.',
      finalPhrase,
      'Финальная проверка: сыграй фрагмент целиком'
    )
  ];
}

function chordSongSteps(key, right1, chord1, chord2, finalPhrase) {
  return [
    stepListen(
      '1. Послушай форму',
      `Определи характер: спокойно, маршево, танцевально или лирично. Учебная тональность: ${key}.`
    ),
    stepSeq(
      '2. Правая рука',
      'Разбери мелодическую фразу отдельно. Не добавляй левую руку, пока правая не звучит уверенно.',
      right1,
      'Правая рука: сыграй фразу'
    ),
    stepChord(
      '3. Первый аккорд',
      'Собери аккорд по нотам. Через микрофон играй звуки по очереди, не одновременно.',
      chord1,
      'Собери первый аккорд'
    ),
    stepChord(
      '4. Второй аккорд',
      'Теперь другой аккорд. Сравни звучание: изменилась опора, значит изменилась гармония.',
      chord2,
      'Собери второй аккорд'
    ),
    stepSeq(
      '5. Финальный фрагмент',
      'Сыграй мелодический фрагмент без остановки. Левая рука пока может играть только бас или арпеджио отдельно.',
      finalPhrase,
      'Финальная проверка: сыграй фразу целиком'
    )
  ];
}

window.SONGS = [

/* =========================================================
   ИГРЫ — STARDЕW VALLEY, 10 песен
   ========================================================= */

{
  id: 'sv-overture',
  title: 'Stardew Valley Overture',
  artist: 'ConcernedApe / Eric Barone',
  genre: 'games',
  difficulty: 2,
  icon: '🌾',
  color: G,
  minutes: 20,
  key: 'C / G',
  tempo: 86,
  yt: 'J7apcOIkK9o',
  tags: ['Stardew Valley', 'game', 'ost', 'уютная'],
  steps: [
    stepListen(
      '1. Послушай вступление',
      'Сначала поймай настроение: мягкое вступление, ясная мелодия и спокойный пульс. Не пытайся сразу копировать всё видео — мы берём учебный фрагмент.'
    ),
    stepSeq(
      '2. Правая рука: узнаваемое движение вверх',
      'Сыграй фразу плавно, без резких ударов. Думай о движении мелодии, а не о скорости.',
      ['C4', 'E4', 'G4', 'A4', 'G4', 'E4'],
      'Сыграй первую фразу Overture'
    ),
    stepSeq(
      '3. Правая рука: ответ фразы',
      'Ответ возвращает мелодию вниз и завершает мысль. Следи, чтобы последняя нота прозвучала спокойно.',
      ['D4', 'F4', 'A4', 'G4', 'E4', 'C4'],
      'Сыграй вторую фразу Overture'
    ),
    stepChord(
      '4. Гармоническая опора C',
      'Аккорд До мажор даёт домашнее, устойчивое звучание. Через микрофон играй C–E–G по очереди.',
      ['C4', 'E4', 'G4'],
      'Собери аккорд C'
    ),
    stepSeq(
      '5. Проверка фрагмента',
      'Сыграй учебный фрагмент целиком: первая фраза плюс ответ. Только после этого песня засчитает шаг.',
      ['C4', 'E4', 'G4', 'A4', 'G4', 'E4', 'D4', 'F4', 'A4', 'G4', 'E4', 'C4'],
      'Финальная проверка Overture'
    )
  ]
},

{
  id: 'sv-spring',
  title: 'Spring (It’s a Big World Outside)',
  artist: 'ConcernedApe / Eric Barone',
  genre: 'games',
  difficulty: 3,
  icon: '🌱',
  color: G,
  minutes: 26,
  key: 'G',
  tempo: 98,
  yt: '1VmmCGyGo_c',
  tags: ['Stardew Valley', 'Spring', 'game ost'],
  steps: chordSongSteps(
    'G',
    ['G4', 'A4', 'B4', 'D5', 'B4', 'A4', 'G4'],
    ['G3', 'B3', 'D4'],
    ['C4', 'E4', 'G4'],
    ['G4', 'A4', 'B4', 'D5', 'B4', 'A4', 'G4', 'E4', 'G4']
  )
},

{
  id: 'sv-natures-crescendo',
  title: 'Summer (Nature’s Crescendo)',
  artist: 'ConcernedApe / Eric Barone',
  genre: 'games',
  difficulty: 4,
  icon: '☀️',
  color: A,
  minutes: 32,
  key: 'D / G',
  tempo: 112,
  yt: 'bViKBWiMlGo',
  tags: ['Stardew Valley', 'Summer', 'game ost'],
  steps: [
    stepListen(
      '1. Сначала характер',
      'Это более энергичная тема. Задача — не загнать темп, а сохранить ровную пульсацию и лёгкость.'
    ),
    stepSeq(
      '2. Правая рука: энергичный мотив',
      'Играй коротко и собранно. Не задерживай пальцы на клавишах дольше нужного.',
      ['D4', 'F#4', 'A4', 'B4', 'A4', 'F#4', 'E4'],
      'Сыграй летний мотив'
    ),
    stepSeq(
      '3. Ответ с движением вниз',
      'Фраза уходит вниз. Следи за Фа-диезом: это чёрная клавиша.',
      ['G4', 'F#4', 'E4', 'D4', 'E4', 'F#4', 'A4'],
      'Сыграй ответ мотива'
    ),
    stepChord(
      '4. Аккорд D',
      'Собери D major: D–F#–A. Если микрофон путается на аккорде, играй звуки по очереди.',
      ['D4', 'F#4', 'A4'],
      'Собери аккорд D major'
    ),
    stepSeq(
      '5. Финальный фрагмент',
      'Соедини две фразы без остановки. Темп можно взять медленнее оригинала.',
      ['D4', 'F#4', 'A4', 'B4', 'A4', 'F#4', 'E4', 'G4', 'F#4', 'E4', 'D4'],
      'Финальная проверка Nature’s Crescendo'
    )
  ]
},

{
  id: 'sv-raven',
  title: 'Fall (Raven’s Descent)',
  artist: 'ConcernedApe / Eric Barone',
  genre: 'games',
  difficulty: 4,
  icon: '🍂',
  color: R,
  minutes: 30,
  key: 'Am',
  tempo: 76,
  yt: 'EfPlD1CfkIU',
  tags: ['Stardew Valley', 'Fall', 'game ost', 'minor'],
  steps: [
    stepListen(
      '1. Услышь минорный характер',
      'Тема осенняя и немного мрачная. Играй мягко, не делай каждый звук одинаково ярким.'
    ),
    stepSeq(
      '2. Правая рука: минорная фраза',
      'Здесь важно не потерять Ля минор. Держи фразу как одно длинное движение.',
      ['A4', 'C5', 'B4', 'A4', 'E4', 'G4', 'F4', 'E4'],
      'Сыграй первую фразу Raven’s Descent'
    ),
    stepSeq(
      '3. Правая рука: нисходящий ответ',
      'Не ускоряйся на спуске. Каждая нота должна прозвучать отдельно.',
      ['C5', 'B4', 'A4', 'G4', 'F4', 'E4', 'D4', 'E4'],
      'Сыграй нисходящий ответ'
    ),
    stepChord(
      '4. Аккорд Am',
      'Am — главный цвет этого фрагмента: A–C–E.',
      ['A3', 'C4', 'E4'],
      'Собери аккорд Am'
    ),
    stepSeq(
      '5. Финальная проверка',
      'Сыграй учебный фрагмент целиком медленно и связно.',
      ['A4', 'C5', 'B4', 'A4', 'E4', 'G4', 'F4', 'E4', 'C5', 'B4', 'A4', 'G4', 'F4', 'E4'],
      'Финальная проверка Raven’s Descent'
    )
  ]
},

{
  id: 'sv-moonlight-jellies',
  title: 'Dance of the Moonlight Jellies',
  artist: 'ConcernedApe / Eric Barone',
  genre: 'games',
  difficulty: 3,
  icon: '🌙',
  color: B,
  minutes: 26,
  key: 'C / Am',
  tempo: 72,
  yt: 'WfhdPgoHmKA',
  tags: ['Stardew Valley', 'Moonlight Jellies', 'calm'],
  steps: beginnerSongSteps(
    'C / Am',
    ['E4', 'G4', 'A4', 'G4', 'E4'],
    ['D4', 'E4', 'G4', 'E4', 'C4'],
    'A3',
    ['E4', 'G4', 'A4', 'G4', 'E4', 'D4', 'E4', 'G4', 'E4', 'C4']
  )
},

{
  id: 'sv-pelican-town',
  title: 'Pelican Town',
  artist: 'ConcernedApe / Eric Barone',
  genre: 'games',
  difficulty: 3,
  icon: '🏡',
  color: C,
  minutes: 24,
  key: 'C',
  tempo: 92,
  yt: 'a8c6DWjyzk8',
  tags: ['Stardew Valley', 'Pelican Town', 'game ost'],
  steps: chordSongSteps(
    'C',
    ['C4', 'E4', 'G4', 'E4', 'D4', 'C4'],
    ['C3', 'E3', 'G3'],
    ['F3', 'A3', 'C4'],
    ['C4', 'E4', 'G4', 'E4', 'D4', 'C4', 'E4', 'F4', 'G4']
  )
},

{
  id: 'sv-nocturne-ice',
  title: 'Winter (Nocturne of Ice)',
  artist: 'ConcernedApe / Eric Barone',
  genre: 'games',
  difficulty: 4,
  icon: '❄️',
  color: B,
  minutes: 32,
  key: 'Em',
  tempo: 68,
  yt: 'ZjzNV4H0d30',
  tags: ['Stardew Valley', 'Winter', 'Nocturne'],
  steps: [
    stepListen(
      '1. Слушай холодное звучание',
      'Тема медленная. Здесь важна чистота и паузы между фразами. Не делай всё громким.'
    ),
    stepSeq(
      '2. Правая рука: первая линия',
      'Играй связно и тихо. Это не упражнение на скорость.',
      ['E4', 'G4', 'B4', 'A4', 'G4', 'E4'],
      'Сыграй первую линию'
    ),
    stepSeq(
      '3. Ответ в миноре',
      'Следи за направлением мелодии: вверх, затем мягкое возвращение.',
      ['D4', 'E4', 'G4', 'F#4', 'E4', 'B3'],
      'Сыграй ответ'
    ),
    stepChord(
      '4. Аккорд Em',
      'Em: E–G–B. Это минорная опора фрагмента.',
      ['E3', 'G3', 'B3'],
      'Собери Em'
    ),
    stepSeq(
      '5. Финальная проверка',
      'Соедини две короткие линии. Ошибка в Фа-диезе начнёт фразу заново.',
      ['E4', 'G4', 'B4', 'A4', 'G4', 'E4', 'D4', 'E4', 'G4', 'F#4', 'E4'],
      'Финальная проверка Nocturne of Ice'
    )
  ]
},

{
  id: 'sv-wind-still',
  title: 'Winter (The Wind Can Be Still)',
  artist: 'ConcernedApe / Eric Barone',
  genre: 'games',
  difficulty: 4,
  icon: '🌬️',
  color: B,
  minutes: 30,
  key: 'Dm',
  tempo: 70,
  yt: 'E8CgdBAdXsI',
  tags: ['Stardew Valley', 'Winter', 'game ost'],
  steps: chordSongSteps(
    'Dm',
    ['D4', 'F4', 'A4', 'G4', 'F4', 'E4', 'D4'],
    ['D3', 'F3', 'A3'],
    ['A3', 'C4', 'E4'],
    ['D4', 'F4', 'A4', 'G4', 'F4', 'E4', 'D4', 'C4', 'D4']
  )
},

{
  id: 'sv-stardrop-saloon',
  title: 'The Stardrop Saloon',
  artist: 'ConcernedApe / Eric Barone',
  genre: 'games',
  difficulty: 3,
  icon: '🍺',
  color: A,
  minutes: 24,
  key: 'C',
  tempo: 110,
  yt: '3vhUWcjBVj8',
  tags: ['Stardew Valley', 'saloon', 'game ost'],
  steps: [
    stepListen(
      '1. Почувствуй танцевальность',
      'Это более лёгкая, почти салунная тема. Играй с пружиной, но не превращай в спешку.'
    ),
    stepSeq(
      '2. Правая рука: короткий мотив',
      'Сыграй ноты отрывисто, но не резко. Между звуками должно быть немного воздуха.',
      ['C4', 'E4', 'G4', 'A4', 'G4', 'E4'],
      'Сыграй салунный мотив'
    ),
    stepSeq(
      '3. Ответ',
      'Ответ возвращает фразу к устойчивой До.',
      ['F4', 'E4', 'D4', 'C4', 'D4', 'E4', 'C4'],
      'Сыграй ответ'
    ),
    stepChord(
      '4. Аккорд G',
      'G major: G–B–D. Он создаёт ожидание возвращения в C.',
      ['G3', 'B3', 'D4'],
      'Собери G major'
    ),
    stepSeq(
      '5. Финальная проверка',
      'Сыграй фрагмент без остановки. Если сбился, начни сначала.',
      ['C4', 'E4', 'G4', 'A4', 'G4', 'E4', 'F4', 'E4', 'D4', 'C4'],
      'Финальная проверка Stardrop Saloon'
    )
  ]
},

{
  id: 'sv-grandpa',
  title: 'Grandpa’s Theme',
  artist: 'ConcernedApe / Eric Barone',
  genre: 'games',
  difficulty: 2,
  icon: '🕯️',
  color: P,
  minutes: 18,
  key: 'C',
  tempo: 66,
  yt: 'wCnujWu-hC8',
  tags: ['Stardew Valley', 'Grandpa', 'calm'],
  steps: beginnerSongSteps(
    'C',
    ['C4', 'E4', 'G4', 'E4', 'C4'],
    ['D4', 'F4', 'E4', 'D4', 'C4'],
    'C3',
    ['C4', 'E4', 'G4', 'E4', 'C4', 'D4', 'F4', 'E4', 'D4', 'C4']
  )
},

/* =========================================================
   ИГРЫ — другие
   ========================================================= */

{
  id: 'minecraft-sweden',
  title: 'Sweden',
  artist: 'C418 / Minecraft',
  genre: 'games',
  difficulty: 3,
  icon: '⛏️',
  color: G,
  minutes: 24,
  key: 'C',
  tempo: 72,
  yt: '',
  tags: ['Minecraft', 'game', 'calm'],
  steps: beginnerSongSteps(
    'C',
    ['C4', 'E4', 'G4', 'E4', 'D4'],
    ['C4', 'D4', 'E4', 'G4', 'E4'],
    'C3',
    ['C4', 'E4', 'G4', 'E4', 'D4', 'C4', 'D4', 'E4']
  )
},

{
  id: 'undertale-once-upon',
  title: 'Once Upon a Time',
  artist: 'Toby Fox / Undertale',
  genre: 'games',
  difficulty: 2,
  icon: '❤️',
  color: R,
  minutes: 18,
  key: 'C',
  tempo: 80,
  yt: '',
  tags: ['Undertale', 'game'],
  steps: beginnerSongSteps(
    'C',
    ['C4', 'D4', 'E4', 'G4', 'E4'],
    ['D4', 'E4', 'F4', 'E4', 'C4'],
    'C3',
    ['C4', 'D4', 'E4', 'G4', 'E4', 'D4', 'E4', 'F4', 'E4', 'C4']
  )
},

{
  id: 'zelda-lullaby',
  title: 'Zelda’s Lullaby',
  artist: 'Koji Kondo',
  genre: 'games',
  difficulty: 3,
  icon: '🛡️',
  color: B,
  minutes: 24,
  key: 'C',
  tempo: 76,
  yt: '',
  tags: ['Zelda', 'Nintendo', 'game'],
  steps: chordSongSteps(
    'C',
    ['E4', 'G4', 'D4', 'C4', 'D4', 'E4'],
    ['C3', 'E3', 'G3'],
    ['G3', 'B3', 'D4'],
    ['E4', 'G4', 'D4', 'C4', 'D4', 'E4', 'G4']
  )
},

{
  id: 'mario-theme-training',
  title: 'Mario Theme — учебный мотив',
  artist: 'Koji Kondo',
  genre: 'games',
  difficulty: 2,
  icon: '🍄',
  color: R,
  minutes: 16,
  key: 'C',
  tempo: 120,
  yt: '',
  tags: ['Mario', 'game', 'rhythm'],
  steps: [
    stepListen('1. Ритм важнее нот', 'Эта тема узнаётся прежде всего по ритму. Сначала прохлопай пульс, затем играй короткими звуками.'),
    stepSeq('2. Повторяющиеся ноты', 'Сыграй три одинаковых звука ровно, не склеивая их.', ['E4', 'E4', 'E4'], 'Три короткие ноты'),
    stepSeq('3. Маленький скачок', 'Добавь движение к До и Соль.', ['C4', 'E4', 'G4'], 'Сыграй C–E–G'),
    stepChord('4. Аккорд C', 'Опора темы — C major.', ['C4', 'E4', 'G4'], 'Собери C major'),
    stepSeq('5. Финальная проверка', 'Сыграй учебный ритмический фрагмент.', ['E4', 'E4', 'E4', 'C4', 'E4', 'G4'], 'Финальная проверка')
  ]
},

{
  id: 'tetris-korobeiniki',
  title: 'Korobeiniki / Tetris Theme',
  artist: 'Народная мелодия',
  genre: 'games',
  difficulty: 3,
  icon: '🧩',
  color: A,
  minutes: 22,
  key: 'Am',
  tempo: 116,
  yt: '',
  tags: ['Tetris', 'folk', 'game'],
  steps: chordSongSteps(
    'Am',
    ['E4', 'B3', 'C4', 'D4', 'C4', 'B3', 'A3'],
    ['A3', 'C4', 'E4'],
    ['E3', 'G#3', 'B3'],
    ['E4', 'B3', 'C4', 'D4', 'C4', 'B3', 'A3', 'A3', 'C4', 'E4']
  )
},

/* =========================================================
   АНИМЕ
   ========================================================= */

{
  id: 'ghibli-spirited-away',
  title: 'One Summer’s Day — учебный фрагмент',
  artist: 'Joe Hisaishi',
  genre: 'anime',
  difficulty: 4,
  icon: '🏮',
  color: P,
  minutes: 34,
  key: 'C',
  tempo: 70,
  yt: '',
  tags: ['Ghibli', 'anime', 'Hisaishi'],
  steps: beginnerSongSteps(
    'C',
    ['C4', 'E4', 'G4', 'B4', 'A4', 'G4'],
    ['E4', 'G4', 'A4', 'G4', 'E4', 'D4'],
    'C3',
    ['C4', 'E4', 'G4', 'B4', 'A4', 'G4', 'E4', 'G4', 'A4', 'G4', 'E4']
  )
},

{
  id: 'ghibli-totoro-path',
  title: 'Path of the Wind — учебный фрагмент',
  artist: 'Joe Hisaishi',
  genre: 'anime',
  difficulty: 3,
  icon: '🌳',
  color: G,
  minutes: 26,
  key: 'C',
  tempo: 80,
  yt: '',
  tags: ['Ghibli', 'Totoro', 'anime'],
  steps: beginnerSongSteps(
    'C',
    ['G4', 'A4', 'G4', 'E4', 'C4'],
    ['D4', 'E4', 'G4', 'E4', 'D4'],
    'C3',
    ['G4', 'A4', 'G4', 'E4', 'C4', 'D4', 'E4', 'G4', 'E4', 'D4']
  )
},

{
  id: 'naruto-sadness',
  title: 'Sadness and Sorrow — учебный фрагмент',
  artist: 'Toshio Masuda',
  genre: 'anime',
  difficulty: 3,
  icon: '🍥',
  color: B,
  minutes: 26,
  key: 'Am',
  tempo: 72,
  yt: '',
  tags: ['Naruto', 'anime', 'minor'],
  steps: chordSongSteps(
    'Am',
    ['A4', 'C5', 'B4', 'A4', 'E4', 'G4'],
    ['A3', 'C4', 'E4'],
    ['F3', 'A3', 'C4'],
    ['A4', 'C5', 'B4', 'A4', 'E4', 'G4', 'F4', 'E4']
  )
},

{
  id: 'your-name-sparkle',
  title: 'Sparkle — учебный мотив',
  artist: 'RADWIMPS',
  genre: 'anime',
  difficulty: 4,
  icon: '✨',
  color: P,
  minutes: 32,
  key: 'G',
  tempo: 86,
  yt: '',
  tags: ['Your Name', 'anime'],
  steps: chordSongSteps(
    'G',
    ['G4', 'B4', 'D5', 'B4', 'A4', 'G4'],
    ['G3', 'B3', 'D4'],
    ['D4', 'F#4', 'A4'],
    ['G4', 'B4', 'D5', 'B4', 'A4', 'G4', 'E4', 'G4']
  )
},

{
  id: 'evangelion-cruel-angel',
  title: 'A Cruel Angel’s Thesis — учебный мотив',
  artist: 'Hidetoshi Sato',
  genre: 'anime',
  difficulty: 4,
  icon: '🪽',
  color: R,
  minutes: 34,
  key: 'C minor',
  tempo: 128,
  yt: '',
  tags: ['Evangelion', 'anime'],
  steps: [
    stepListen('1. Сначала ритм', 'Это энергичная тема. Не начинай быстро: сперва держи ровную пульсацию.'),
    stepSeq('2. Правая рука: минорный мотив', 'Играй собранно. Следи за чёрными клавишами.', ['C4', 'Eb4', 'G4', 'Ab4', 'G4', 'Eb4'], 'Сыграй минорный мотив'),
    stepSeq('3. Ответ', 'Ответ должен звучать как продолжение, не как отдельное упражнение.', ['F4', 'G4', 'Ab4', 'G4', 'F4', 'Eb4'], 'Сыграй ответ'),
    stepChord('4. Аккорд Cm', 'Cm: C–Eb–G.', ['C4', 'Eb4', 'G4'], 'Собери Cm'),
    stepSeq('5. Финал', 'Соедини мотив и ответ.', ['C4', 'Eb4', 'G4', 'Ab4', 'G4', 'Eb4', 'F4', 'G4', 'Ab4', 'G4', 'F4', 'Eb4'], 'Финальная проверка')
  ]
},

/* =========================================================
   ФИЛЬМЫ
   ========================================================= */

{
  id: 'amelie-comptine',
  title: 'Comptine d’un autre été — учебный фрагмент',
  artist: 'Yann Tiersen',
  genre: 'films',
  difficulty: 4,
  icon: '🎞️',
  color: C,
  minutes: 36,
  key: 'Am',
  tempo: 78,
  yt: '',
  tags: ['Amelie', 'film', 'arpeggio'],
  steps: chordSongSteps(
    'Am',
    ['A4', 'C5', 'E5', 'C5', 'A4'],
    ['A3', 'C4', 'E4'],
    ['F3', 'A3', 'C4'],
    ['A4', 'C5', 'E5', 'C5', 'A4', 'G4', 'E4', 'C4']
  )
},

{
  id: 'interstellar-training',
  title: 'Interstellar Theme — учебный фрагмент',
  artist: 'Hans Zimmer',
  genre: 'films',
  difficulty: 3,
  icon: '🪐',
  color: B,
  minutes: 28,
  key: 'Am',
  tempo: 64,
  yt: '',
  tags: ['Interstellar', 'film', 'ost'],
  steps: [
    stepListen('1. Пульс как часы', 'Держи ровные повторяющиеся ноты. Здесь важна стабильность, а не сложная мелодия.'),
    stepSeq('2. Повторный пульс', 'Сыграй одинаковые ноты без ускорения.', ['A4', 'A4', 'A4', 'A4'], 'Сыграй 4 ровных A'),
    stepSeq('3. Малое движение', 'Добавь соседнее движение.', ['A4', 'B4', 'C5', 'B4', 'A4'], 'Сыграй движение вверх и назад'),
    stepChord('4. Аккорд Am', 'Опора в миноре.', ['A3', 'C4', 'E4'], 'Собери Am'),
    stepSeq('5. Финал', 'Сыграй короткий фрагмент с повтором.', ['A4', 'A4', 'A4', 'A4', 'B4', 'C5', 'B4', 'A4'], 'Финальная проверка')
  ]
},

{
  id: 'harry-potter-hedwig',
  title: 'Hedwig’s Theme — учебный мотив',
  artist: 'John Williams',
  genre: 'films',
  difficulty: 4,
  icon: '🪄',
  color: P,
  minutes: 34,
  key: 'Em',
  tempo: 88,
  yt: '',
  tags: ['Harry Potter', 'film', 'magic'],
  steps: chordSongSteps(
    'Em',
    ['E4', 'A4', 'C5', 'B4', 'A4', 'E5'],
    ['E3', 'G3', 'B3'],
    ['B3', 'D4', 'F#4'],
    ['E4', 'A4', 'C5', 'B4', 'A4', 'E5', 'D5', 'B4']
  )
},

{
  id: 'pirates-training',
  title: 'Pirates Theme — учебный мотив',
  artist: 'Klaus Badelt / Hans Zimmer',
  genre: 'films',
  difficulty: 3,
  icon: '🏴‍☠️',
  color: R,
  minutes: 24,
  key: 'Dm',
  tempo: 120,
  yt: '',
  tags: ['Pirates', 'film', 'rhythm'],
  steps: chordSongSteps(
    'Dm',
    ['D4', 'D4', 'D4', 'F4', 'G4', 'A4'],
    ['D3', 'F3', 'A3'],
    ['C3', 'E3', 'G3'],
    ['D4', 'D4', 'D4', 'F4', 'G4', 'A4', 'A4', 'G4', 'F4']
  )
},

{
  id: 'la-la-land-mia',
  title: 'Mia & Sebastian’s Theme — учебный фрагмент',
  artist: 'Justin Hurwitz',
  genre: 'films',
  difficulty: 4,
  icon: '🌆',
  color: A,
  minutes: 34,
  key: 'C',
  tempo: 76,
  yt: '',
  tags: ['La La Land', 'film', 'jazz'],
  steps: chordSongSteps(
    'C',
    ['E4', 'G4', 'B4', 'A4', 'G4', 'E4'],
    ['C4', 'E4', 'G4'],
    ['F3', 'A3', 'C4'],
    ['E4', 'G4', 'B4', 'A4', 'G4', 'E4', 'D4', 'E4', 'G4']
  )
},

/* =========================================================
   КЛАССИКА И ПЬЕСЫ ОБЩЕСТВЕННОГО ДОСТОЯНИЯ
   ========================================================= */

{
  id: 'ode-to-joy',
  title: 'Ода к радости',
  artist: 'Л. ван Бетховен',
  genre: 'classic',
  difficulty: 1,
  icon: '🎼',
  color: C,
  minutes: 14,
  key: 'C',
  tempo: 88,
  yt: '',
  tags: ['public domain', 'beginner'],
  steps: beginnerSongSteps(
    'C',
    ['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4'],
    ['C4', 'C4', 'D4', 'E4', 'E4', 'D4', 'D4'],
    'C3',
    ['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4', 'C4', 'C4', 'D4', 'E4', 'E4', 'D4', 'D4']
  )
},

{
  id: 'fur-elise',
  title: 'Für Elise — лёгкий фрагмент',
  artist: 'Л. ван Бетховен',
  genre: 'classic',
  difficulty: 3,
  icon: '🎹',
  color: P,
  minutes: 26,
  key: 'Am',
  tempo: 72,
  yt: 'tOpdCxy7N5M',
  tags: ['Beethoven', 'classic', 'public domain'],
  steps: [
    stepListen('1. Послушай узнаваемую фразу', 'Фрагмент строится на чередовании соседних нот и мягком минорном звучании.'),
    stepSeq('2. Правая рука: начало', 'Играй очень медленно. Главная трудность — не спутать соседние ноты.', ['E5', 'D#5', 'E5', 'D#5', 'E5', 'B4', 'D5', 'C5', 'A4'], 'Сыграй начало Für Elise'),
    stepSeq('3. Продолжение', 'Вторая часть фразы уходит к устойчивой ноте.', ['C4', 'E4', 'A4', 'B4', 'E4', 'G#4', 'B4', 'C5'], 'Сыграй продолжение'),
    stepChord('4. Аккорд Am', 'Собери A–C–E.', ['A3', 'C4', 'E4'], 'Собери Am'),
    stepSeq('5. Финальная проверка', 'Сыграй короткий узнаваемый фрагмент без остановки.', ['E5', 'D#5', 'E5', 'D#5', 'E5', 'B4', 'D5', 'C5', 'A4'], 'Финальная проверка')
  ]
},

{
  id: 'twinkle',
  title: 'Twinkle Twinkle Little Star',
  artist: 'Народная / Моцарт-вариации',
  genre: 'kids',
  difficulty: 1,
  icon: '⭐',
  color: A,
  minutes: 12,
  key: 'C',
  tempo: 88,
  yt: '',
  tags: ['kids', 'beginner', 'public domain'],
  steps: beginnerSongSteps(
    'C',
    ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4'],
    ['F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4'],
    'C3',
    ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4']
  )
},

{
  id: 'mary-lamb',
  title: 'Mary Had a Little Lamb',
  artist: 'Народная',
  genre: 'kids',
  difficulty: 1,
  icon: '🐑',
  color: G,
  minutes: 10,
  key: 'C',
  tempo: 86,
  yt: '',
  tags: ['kids', 'beginner'],
  steps: beginnerSongSteps(
    'C',
    ['E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4'],
    ['D4', 'D4', 'D4', 'E4', 'G4', 'G4'],
    'C3',
    ['E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4', 'D4', 'D4', 'D4', 'E4', 'G4', 'G4']
  )
},

{
  id: 'jingle-bells',
  title: 'Jingle Bells',
  artist: 'James Lord Pierpont',
  genre: 'kids',
  difficulty: 1,
  icon: '🔔',
  color: B,
  minutes: 12,
  key: 'C',
  tempo: 104,
  yt: '',
  tags: ['christmas', 'public domain'],
  steps: beginnerSongSteps(
    'C',
    ['E4', 'E4', 'E4', 'E4', 'E4', 'E4'],
    ['E4', 'G4', 'C4', 'D4', 'E4'],
    'C3',
    ['E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'G4', 'C4', 'D4', 'E4']
  )
},

{
  id: 'greensleeves',
  title: 'Greensleeves',
  artist: 'Английская народная',
  genre: 'folk',
  difficulty: 3,
  icon: '🍃',
  color: G,
  minutes: 22,
  key: 'Am',
  tempo: 76,
  yt: '',
  tags: ['folk', 'public domain'],
  steps: chordSongSteps(
    'Am',
    ['A4', 'C5', 'D5', 'E5', 'F5', 'E5', 'D5'],
    ['A3', 'C4', 'E4'],
    ['G3', 'B3', 'D4'],
    ['A4', 'C5', 'D5', 'E5', 'F5', 'E5', 'D5', 'C5', 'A4']
  )
},

{
  id: 'moonlight-theme',
  title: 'Moonlight Sonata — учебный фрагмент',
  artist: 'Л. ван Бетховен',
  genre: 'classic',
  difficulty: 4,
  icon: '🌙',
  color: B,
  minutes: 34,
  key: 'C# minor',
  tempo: 56,
  yt: '',
  tags: ['Beethoven', 'classic', 'public domain'],
  steps: [
    stepListen('1. Триольное ощущение', 'Оригинал сложнее, чем кажется. Здесь берём учебный фрагмент на плавное арпеджио.'),
    stepSeq('2. Арпеджио C#m', 'Играй звуки по очереди, ровно и тихо.', ['C#4', 'E4', 'G#4', 'E4'], 'Сыграй арпеджио C#m'),
    stepSeq('3. Арпеджио B', 'Вторая гармония должна звучать так же ровно.', ['B3', 'D#4', 'F#4', 'D#4'], 'Сыграй арпеджио B'),
    stepChord('4. Аккорд C#m', 'Собери C#–E–G#.', ['C#4', 'E4', 'G#4'], 'Собери C#m'),
    stepSeq('5. Финал', 'Соедини два арпеджио.', ['C#4', 'E4', 'G#4', 'E4', 'B3', 'D#4', 'F#4', 'D#4'], 'Финальная проверка')
  ]
},

{
  id: 'canon-d',
  title: 'Canon in D — учебный фрагмент',
  artist: 'И. Пахельбель',
  genre: 'classic',
  difficulty: 3,
  icon: '🏛️',
  color: C,
  minutes: 26,
  key: 'D',
  tempo: 80,
  yt: '',
  tags: ['classic', 'public domain'],
  steps: chordSongSteps(
    'D',
    ['D4', 'F#4', 'A4', 'F#4', 'G4', 'A4'],
    ['D3', 'F#3', 'A3'],
    ['A3', 'C#4', 'E4'],
    ['D4', 'F#4', 'A4', 'F#4', 'G4', 'A4', 'B4', 'A4']
  )
},

{
  id: 'swan-lake',
  title: 'Swan Lake Theme — учебный фрагмент',
  artist: 'П. И. Чайковский',
  genre: 'classic',
  difficulty: 3,
  icon: '🦢',
  color: B,
  minutes: 24,
  key: 'Am',
  tempo: 72,
  yt: '',
  tags: ['Tchaikovsky', 'classic', 'public domain'],
  steps: chordSongSteps(
    'Am',
    ['A4', 'B4', 'C5', 'E5', 'D5', 'C5', 'B4'],
    ['A3', 'C4', 'E4'],
    ['E3', 'G#3', 'B3'],
    ['A4', 'B4', 'C5', 'E5', 'D5', 'C5', 'B4', 'A4']
  )
},

{
  id: 'morning-mood',
  title: 'Morning Mood — учебный фрагмент',
  artist: 'Э. Григ',
  genre: 'classic',
  difficulty: 2,
  icon: '🌄',
  color: A,
  minutes: 18,
  key: 'C',
  tempo: 76,
  yt: '',
  tags: ['Grieg', 'classic', 'public domain'],
  steps: beginnerSongSteps(
    'C',
    ['C4', 'D4', 'E4', 'G4', 'E4'],
    ['D4', 'E4', 'F4', 'A4', 'F4'],
    'C3',
    ['C4', 'D4', 'E4', 'G4', 'E4', 'D4', 'E4', 'F4', 'A4', 'F4']
  )
},

/* =========================================================
   ПОП / СОВРЕМЕННЫЕ ПЬЕСЫ
   ========================================================= */

{
  id: 'river-flows-you',
  title: 'River Flows In You — учебный фрагмент',
  artist: 'Yiruma',
  genre: 'pop',
  difficulty: 4,
  icon: '💧',
  color: B,
  minutes: 38,
  key: 'A',
  tempo: 80,
  yt: 'w7mole4Cfak',
  tags: ['Yiruma', 'modern piano'],
  steps: [
    stepListen('1. Послушай арпеджио', 'Тема построена на мягких разложенных аккордах. Не играй жёстко.'),
    stepSeq('2. Правая рука: верхняя линия', 'Сыграй медленно, с плавным движением.', ['A4', 'C#5', 'E5', 'C#5', 'B4', 'A4'], 'Сыграй первую линию'),
    stepSeq('3. Ответ', 'Ответ должен быть таким же мягким.', ['F#4', 'A4', 'C#5', 'B4', 'A4'], 'Сыграй ответ'),
    stepChord('4. Аккорд A', 'A major: A–C#–E.', ['A3', 'C#4', 'E4'], 'Собери A major'),
    stepSeq('5. Финальная проверка', 'Сыграй учебный фрагмент целиком.', ['A4', 'C#5', 'E5', 'C#5', 'B4', 'A4', 'F#4', 'A4', 'C#5', 'B4', 'A4'], 'Финальная проверка River Flows In You')
  ]
},

{
  id: 'nuvole-bianche',
  title: 'Nuvole Bianche — учебный фрагмент',
  artist: 'Ludovico Einaudi',
  genre: 'pop',
  difficulty: 4,
  icon: '☁️',
  color: C,
  minutes: 36,
  key: 'F',
  tempo: 72,
  yt: '',
  tags: ['Einaudi', 'modern piano'],
  steps: chordSongSteps(
    'F',
    ['F4', 'A4', 'C5', 'A4', 'G4', 'F4'],
    ['F3', 'A3', 'C4'],
    ['C4', 'E4', 'G4'],
    ['F4', 'A4', 'C5', 'A4', 'G4', 'F4', 'E4', 'F4']
  )
},

{
  id: 'someone-like-you',
  title: 'Someone Like You — учебный аккомпанемент',
  artist: 'Adele',
  genre: 'pop',
  difficulty: 3,
  icon: '🎤',
  color: P,
  minutes: 28,
  key: 'A',
  tempo: 68,
  yt: '',
  tags: ['pop', 'accompaniment'],
  steps: [
    stepListen('1. Сначала аккомпанемент', 'В этой песне полезнее начать с арпеджио, а не с вокальной мелодии.'),
    stepSeq('2. Арпеджио A', 'Сыграй разложенный A major.', ['A3', 'E4', 'A4', 'C#5'], 'Арпеджио A'),
    stepSeq('3. Арпеджио E', 'Теперь разложенный E major.', ['E3', 'B3', 'E4', 'G#4'], 'Арпеджио E'),
    stepChord('4. Аккорд F#m', 'F#m: F#–A–C#.', ['F#3', 'A3', 'C#4'], 'Собери F#m'),
    stepSeq('5. Финал', 'Соедини две опоры медленно.', ['A3', 'E4', 'A4', 'C#5', 'E3', 'B3', 'E4', 'G#4'], 'Финальная проверка')
  ]
},

{
  id: 'perfect-training',
  title: 'Perfect — учебный фрагмент',
  artist: 'Ed Sheeran',
  genre: 'pop',
  difficulty: 3,
  icon: '💛',
  color: A,
  minutes: 26,
  key: 'G',
  tempo: 63,
  yt: '',
  tags: ['pop', 'ballad'],
  steps: chordSongSteps(
    'G',
    ['G4', 'A4', 'B4', 'D5', 'B4', 'A4'],
    ['G3', 'B3', 'D4'],
    ['E3', 'G3', 'B3'],
    ['G4', 'A4', 'B4', 'D5', 'B4', 'A4', 'G4']
  )
},

{
  id: 'let-it-be-training',
  title: 'Let It Be — учебная последовательность',
  artist: 'The Beatles',
  genre: 'pop',
  difficulty: 2,
  icon: '🎶',
  color: C,
  minutes: 20,
  key: 'C',
  tempo: 74,
  yt: '',
  tags: ['pop', 'chords'],
  steps: [
    stepListen('1. Слушай гармонию', 'Эта песня отлично подходит для первых последовательностей аккордов.'),
    stepChord('2. Аккорд C', 'C–E–G.', ['C4', 'E4', 'G4'], 'Собери C'),
    stepChord('3. Аккорд G', 'G–B–D.', ['G3', 'B3', 'D4'], 'Собери G'),
    stepChord('4. Аккорд Am', 'A–C–E.', ['A3', 'C4', 'E4'], 'Собери Am'),
    stepSeq('5. Мелодическая проверка', 'Сыграй простую учебную фразу в C.', ['C4', 'D4', 'E4', 'G4', 'E4', 'D4', 'C4'], 'Финальная проверка')
  ]
},

/* =========================================================
   НАРОДНЫЕ / ДЕТСКИЕ / ПРОСТЫЕ
   ========================================================= */

{
  id: 'kalinka',
  title: 'Калинка — учебный фрагмент',
  artist: 'Русская народная',
  genre: 'folk',
  difficulty: 2,
  icon: '🪆',
  color: R,
  minutes: 18,
  key: 'Am',
  tempo: 112,
  yt: '',
  tags: ['folk', 'russian'],
  steps: beginnerSongSteps(
    'Am',
    ['A4', 'A4', 'B4', 'C5', 'B4', 'A4'],
    ['E4', 'E4', 'F4', 'G4', 'F4', 'E4'],
    'A3',
    ['A4', 'A4', 'B4', 'C5', 'B4', 'A4', 'E4', 'E4', 'F4', 'G4', 'F4', 'E4']
  )
},

{
  id: 'katyusha',
  title: 'Катюша — учебный фрагмент',
  artist: 'М. Блантер',
  genre: 'folk',
  difficulty: 2,
  icon: '🌺',
  color: P,
  minutes: 20,
  key: 'Am',
  tempo: 92,
  yt: '',
  tags: ['russian', 'song'],
  steps: chordSongSteps(
    'Am',
    ['A4', 'B4', 'C5', 'B4', 'A4', 'E4'],
    ['A3', 'C4', 'E4'],
    ['E3', 'G#3', 'B3'],
    ['A4', 'B4', 'C5', 'B4', 'A4', 'E4', 'G4', 'F4', 'E4']
  )
},

{
  id: 'happy-birthday',
  title: 'Happy Birthday',
  artist: 'Patty Hill / Mildred Hill',
  genre: 'kids',
  difficulty: 1,
  icon: '🎂',
  color: A,
  minutes: 12,
  key: 'C',
  tempo: 90,
  yt: '',
  tags: ['birthday', 'beginner'],
  steps: beginnerSongSteps(
    'C',
    ['G4', 'G4', 'A4', 'G4', 'C5', 'B4'],
    ['G4', 'G4', 'A4', 'G4', 'D5', 'C5'],
    'C3',
    ['G4', 'G4', 'A4', 'G4', 'C5', 'B4', 'G4', 'G4', 'A4', 'G4', 'D5', 'C5']
  )
},

{
  id: 'we-wish',
  title: 'We Wish You a Merry Christmas',
  artist: 'Английская народная',
  genre: 'kids',
  difficulty: 2,
  icon: '🎄',
  color: G,
  minutes: 16,
  key: 'C',
  tempo: 104,
  yt: '',
  tags: ['christmas', 'folk'],
  steps: beginnerSongSteps(
    'C',
    ['G4', 'C5', 'C5', 'D5', 'C5', 'B4', 'A4'],
    ['A4', 'D5', 'D5', 'E5', 'D5', 'C5', 'B4'],
    'C3',
    ['G4', 'C5', 'C5', 'D5', 'C5', 'B4', 'A4', 'A4', 'D5', 'D5', 'E5', 'D5', 'C5', 'B4']
  )
},

{
  id: 'london-bridge',
  title: 'London Bridge',
  artist: 'Английская народная',
  genre: 'kids',
  difficulty: 1,
  icon: '🌉',
  color: B,
  minutes: 10,
  key: 'C',
  tempo: 96,
  yt: '',
  tags: ['kids', 'beginner'],
  steps: beginnerSongSteps(
    'C',
    ['G4', 'A4', 'G4', 'F4', 'E4', 'F4', 'G4'],
    ['D4', 'E4', 'F4', 'E4', 'F4', 'G4'],
    'C3',
    ['G4', 'A4', 'G4', 'F4', 'E4', 'F4', 'G4', 'D4', 'E4', 'F4', 'E4', 'F4', 'G4']
  )
},

{
  id: 'old-macdonald',
  title: 'Old MacDonald',
  artist: 'Народная',
  genre: 'kids',
  difficulty: 1,
  icon: '🐄',
  color: G,
  minutes: 12,
  key: 'C',
  tempo: 100,
  yt: '',
  tags: ['kids', 'beginner'],
  steps: beginnerSongSteps(
    'C',
    ['G4', 'G4', 'G4', 'D4', 'E4', 'E4', 'D4'],
    ['B4', 'B4', 'A4', 'A4', 'G4'],
    'C3',
    ['G4', 'G4', 'G4', 'D4', 'E4', 'E4', 'D4', 'B4', 'B4', 'A4', 'A4', 'G4']
  )
},

{
  id: 'frere-jacques',
  title: 'Frère Jacques',
  artist: 'Французская народная',
  genre: 'kids',
  difficulty: 1,
  icon: '🔔',
  color: C,
  minutes: 10,
  key: 'C',
  tempo: 92,
  yt: '',
  tags: ['kids', 'canon'],
  steps: beginnerSongSteps(
    'C',
    ['C4', 'D4', 'E4', 'C4'],
    ['C4', 'D4', 'E4', 'C4'],
    'C3',
    ['C4', 'D4', 'E4', 'C4', 'C4', 'D4', 'E4', 'C4']
  )
},

{
  id: 'scarborough-fair',
  title: 'Scarborough Fair',
  artist: 'Английская народная',
  genre: 'folk',
  difficulty: 3,
  icon: '🌿',
  color: G,
  minutes: 22,
  key: 'Dm',
  tempo: 74,
  yt: '',
  tags: ['folk', 'minor'],
  steps: chordSongSteps(
    'Dm',
    ['D4', 'F4', 'G4', 'A4', 'C5', 'A4'],
    ['D3', 'F3', 'A3'],
    ['C3', 'E3', 'G3'],
    ['D4', 'F4', 'G4', 'A4', 'C5', 'A4', 'G4', 'F4', 'D4']
  )
},

{
  id: 'house-rising-sun',
  title: 'House of the Rising Sun — учебный фрагмент',
  artist: 'Народная',
  genre: 'folk',
  difficulty: 3,
  icon: '🌅',
  color: A,
  minutes: 24,
  key: 'Am',
  tempo: 82,
  yt: '',
  tags: ['folk', 'arpeggio'],
  steps: [
    stepListen('1. Слушай арпеджио', 'Основа — разложенные аккорды. Сначала учим форму руки.'),
    stepSeq('2. Am арпеджио', 'Сыграй ноты Am по очереди.', ['A3', 'C4', 'E4', 'A4'], 'Арпеджио Am'),
    stepSeq('3. C арпеджио', 'Следующая опора — C major.', ['C3', 'E3', 'G3', 'C4'], 'Арпеджио C'),
    stepChord('4. Аккорд Dm', 'Dm: D–F–A.', ['D3', 'F3', 'A3'], 'Собери Dm'),
    stepSeq('5. Финал', 'Соедини два арпеджио.', ['A3', 'C4', 'E4', 'A4', 'C3', 'E3', 'G3', 'C4'], 'Финальная проверка')
  ]
},

/* =========================================================
   СПОКОЙНЫЕ ПЬЕСЫ / УЧЕБНЫЕ ЭТЮДЫ
   ========================================================= */

{
  id: 'study-five-notes',
  title: 'Этюд: пять нот',
  artist: 'Piano Learning',
  genre: 'kids',
  difficulty: 1,
  icon: '✋',
  color: C,
  minutes: 8,
  key: 'C',
  tempo: 60,
  yt: '',
  tags: ['exercise', 'beginner'],
  steps: [
    stepListen('1. Цель этюда', 'Этот этюд развивает ровность пальцев правой руки в позиции C–G.'),
    stepSeq('2. Вверх', 'Пять соседних нот вверх.', ['C4', 'D4', 'E4', 'F4', 'G4'], 'Сыграй вверх'),
    stepSeq('3. Вниз', 'Пять соседних нот вниз.', ['G4', 'F4', 'E4', 'D4', 'C4'], 'Сыграй вниз'),
    stepSeq('4. Через одну', 'Движение 1–3–5–3–1.', ['C4', 'E4', 'G4', 'E4', 'C4'], 'Сыграй через одну'),
    stepSeq('5. Финал', 'Соедини все движения.', ['C4', 'D4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4', 'C4'], 'Финальная проверка')
  ]
},

{
  id: 'study-left-hand',
  title: 'Этюд: левая рука',
  artist: 'Piano Learning',
  genre: 'kids',
  difficulty: 1,
  icon: '🤚',
  color: G,
  minutes: 8,
  key: 'C',
  tempo: 60,
  yt: '',
  tags: ['exercise', 'left hand'],
  steps: [
    stepListen('1. Цель этюда', 'Укрепляем левую руку без лишнего напряжения.'),
    stepSeq('2. Левая вверх', 'Пальцы 5–4–3–2–1.', ['C3', 'D3', 'E3', 'F3', 'G3'], 'Левая рука вверх'),
    stepSeq('3. Левая вниз', 'Пальцы 1–2–3–4–5.', ['G3', 'F3', 'E3', 'D3', 'C3'], 'Левая рука вниз'),
    stepSeq('4. Басовая опора', 'Будущая основа аккомпанемента.', ['C3', 'G3', 'C3'], 'Сыграй C–G–C'),
    stepSeq('5. Финал', 'Сыграй учебный фрагмент левой рукой.', ['C3', 'D3', 'E3', 'F3', 'G3', 'E3', 'D3', 'C3'], 'Финальная проверка')
  ]
},

{
  id: 'study-first-chords',
  title: 'Этюд: первые аккорды',
  artist: 'Piano Learning',
  genre: 'kids',
  difficulty: 2,
  icon: '🧱',
  color: A,
  minutes: 14,
  key: 'C',
  tempo: 70,
  yt: '',
  tags: ['exercise', 'chords'],
  steps: [
    stepListen('1. Цель этюда', 'Учимся собирать простые трезвучия по нотам.'),
    stepChord('2. C major', 'C–E–G.', ['C4', 'E4', 'G4'], 'Собери C'),
    stepChord('3. F major', 'F–A–C.', ['F3', 'A3', 'C4'], 'Собери F'),
    stepChord('4. G major', 'G–B–D.', ['G3', 'B3', 'D4'], 'Собери G'),
    stepSeq('5. Мелодическая проверка', 'Сыграй простую фразу над этими аккордами.', ['C4', 'E4', 'G4', 'F4', 'E4', 'D4', 'C4'], 'Финальная проверка')
  ]
},

{
  id: 'study-minor-mood',
  title: 'Этюд: минорное настроение',
  artist: 'Piano Learning',
  genre: 'kids',
  difficulty: 2,
  icon: '🌘',
  color: P,
  minutes: 14,
  key: 'Am',
  tempo: 66,
  yt: '',
  tags: ['exercise', 'minor'],
  steps: chordSongSteps(
    'Am',
    ['A4', 'C5', 'E5', 'C5', 'A4'],
    ['A3', 'C4', 'E4'],
    ['E3', 'G3', 'B3'],
    ['A4', 'C5', 'E5', 'C5', 'A4', 'G4', 'E4']
  )
},

{
  id: 'study-waltz',
  title: 'Этюд: первый вальс',
  artist: 'Piano Learning',
  genre: 'classic',
  difficulty: 2,
  icon: '💃',
  color: R,
  minutes: 16,
  key: 'C',
  tempo: 90,
  yt: '',
  tags: ['exercise', 'waltz'],
  steps: [
    stepListen('1. Размер 3/4', 'Вальс ощущается как раз-два-три, раз-два-три. Первая доля сильнее.'),
    stepSeq('2. Бас-аккорд-аккорд', 'Левая рука: бас, затем две верхние ноты.', ['C3', 'E3', 'G3'], 'Сыграй C–E–G как вальсовую опору'),
    stepSeq('3. Правая мелодия', 'Короткая фраза правой рукой.', ['E4', 'F4', 'G4', 'E4', 'D4', 'C4'], 'Сыграй правую руку'),
    stepChord('4. Аккорд C', 'Собери C major.', ['C4', 'E4', 'G4'], 'Собери C'),
    stepSeq('5. Финал', 'Сыграй фразу правой руки целиком.', ['E4', 'F4', 'G4', 'E4', 'D4', 'C4'], 'Финальная проверка')
  ]
}

];
