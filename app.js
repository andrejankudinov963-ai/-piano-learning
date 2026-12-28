/* =========================================================
   Piano Learning — app.js  (полная версия)
   ========================================================= */
(() => {
'use strict';

const LS_KEY = 'pianoLearning.v3';
const RU = ['До','До#','Ре','Ре#','Ми','Фа','Фа#','Соль','Соль#','Ля','Ля#','Си'];
const EN = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const WHITE = new Set([0,2,4,5,7,9,11]);
const OCT_NAME = {1:'контроктава',2:'большая октава',3:'малая октава',4:'первая октава',5:'вторая октава',6:'третья октава',7:'четвёртая октава'};

/* ---------- Разблокировка режимов практики ---------- */
const PRACTICE_UNLOCKS = {
  free:     { lesson: 0,  title: 'Свободная игра' },
  note:     { lesson: 1,  title: 'Угадай ноту' },
  rhythm:   { lesson: 4,  title: 'Ритм' },
  chord:    { lesson: 7,  title: 'Аккорды' },
  interval: { lesson: 6,  title: 'Интервалы' }
};

const CHORDS = [
  { name:'C',  ru:'До мажор',  notes:['C4','E4','G4'] },
  { name:'F',  ru:'Фа мажор',  notes:['F3','A3','C4'] },
  { name:'G',  ru:'Соль мажор',notes:['G3','B3','D4'] },
  { name:'Am', ru:'Ля минор',  notes:['A3','C4','E4'] },
  { name:'Dm', ru:'Ре минор',  notes:['D4','F4','A4'] },
  { name:'Em', ru:'Ми минор',  notes:['E4','G4','B4'] }
];

const LEVEL_TITLES = ['Новичок у клавиш','Ученик студии','Домашний музыкант','Читатель нот','Аккордовый практик','Уверенный начинающий','Самостоятельный исполнитель','Музыкант-исследователь'];

/* ---------- Достижения ---------- */
const ACHIEVEMENTS = [
  {id:'first_note',   icon:'🎹', title:'Первая нота',        text:'Сыграть первую ноту на сайте.',                 c:s=>s.totalKeys>0},
  {id:'hero_chord',   icon:'🎛️', title:'Аккорд мышью',       text:'Собрать аккорд через Ctrl + ЛКМ.',              c:s=>s.ctrlChords>=1},
  {id:'chord_master5',icon:'🧱', title:'Пять аккордов',      text:'Собрать 5 аккордов Ctrl + ЛКМ.',                c:s=>s.ctrlChords>=5},
  {id:'mic_on',       icon:'🎙️', title:'Сайт тебя услышал',  text:'Получить первую ноту через микрофон.',          c:s=>s.micDetected>0},
  {id:'mic_30',       icon:'👂', title:'Слух включён',       text:'30 нот распознано микрофоном.',                 c:s=>s.micDetected>=30},
  {id:'mic_chord',    icon:'🔊', title:'Аккорд по воздуху',  text:'Микрофон распознал созвучие из 3 нот.',          c:s=>s.micChords>=1},
  {id:'lesson_1',     icon:'📖', title:'Первый урок',        text:'Пройти урок с настоящей проверкой.',            c:s=>dl(s).length>=1},
  {id:'lesson_3',     icon:'📗', title:'Втянулся',           text:'Пройти 3 урока.',                               c:s=>dl(s).length>=3},
  {id:'lesson_5',     icon:'📚', title:'Серьёзный ученик',   text:'Пройти 5 уроков.',                              c:s=>dl(s).length>=5},
  {id:'level1_done',  icon:'🏅', title:'Первый уровень',     text:'Закончить весь первый уровень.',                c:s=>dl(s).length>=10},
  {id:'modal_keys',   icon:'🎼', title:'Играю прямо в уроке',text:'Сыграть на клавиатуре внутри урока.',           c:s=>s.modalKeyPlays>=1},
  {id:'curious',      icon:'🔐', title:'Любопытный',         text:'Заглянуть в закрытый режим практики.',          c:s=>s.lockedClicks>=1},
  {id:'fire5',        icon:'🔥', title:'Пять дней подряд',   text:'Серия 5 дней.',                                 c:s=>streak(s).current>=5},
  {id:'fire10',       icon:'🌿', title:'Привычка музыканта', text:'Серия 10 дней.',                                c:s=>streak(s).current>=10},
  {id:'fire30',       icon:'🌳', title:'Месяц за клавишами', text:'Серия 30 дней.',                                c:s=>streak(s).current>=30},
  {id:'early',        icon:'🌅', title:'Утренний музыкант',  text:'Заниматься до 9 утра.',                         c:s=>s.earlyBird},
  {id:'night',        icon:'🌙', title:'Ночная репетиция',   text:'Заниматься после 23:00.',                       c:s=>s.nightOwl},
  {id:'xp500',        icon:'⭐', title:'500 XP',             text:'Набрать 500 опыта.',                            c:s=>s.xp>=500},
  {id:'xp1500',       icon:'🌟', title:'1500 XP',            text:'Набрать 1500 опыта.',                           c:s=>s.xp>=1500},
  {id:'xp5000',       icon:'💫', title:'5000 XP',            text:'Набрать 5000 опыта.',                           c:s=>s.xp>=5000},
  {id:'keys100',      icon:'💯', title:'100 нажатий',        text:'Сыграть 100 клавиш.',                           c:s=>s.totalKeys>=100},
  {id:'keys1000',     icon:'🏆', title:'1000 нажатий',       text:'Сыграть 1000 клавиш.',                          c:s=>s.totalKeys>=1000},
  {id:'notes25',      icon:'🎯', title:'Точный глаз',        text:'25 верных ответов в «Угадай ноту».',            c:s=>s.correctNotes>=25},
  {id:'blind10',      icon:'🕶️', title:'Без подписей',       text:'10 верных нот без подсказок.',                  c:s=>s.noHintPasses>=10},
  {id:'rhythm10',     icon:'🥁', title:'Держу пульс',        text:'10 ритмических заданий.',                       c:s=>s.rhythmPasses>=10},
  {id:'interval10',   icon:'📏', title:'Чувство расстояния', text:'10 интервалов подряд верно.',                   c:s=>s.correctIntervals>=10},
  {id:'song_step',    icon:'🎧', title:'Разучил фрагмент',   text:'Пройти проверочный шаг песни.',                 c:s=>songStepCount(s)>=1},
  {id:'song_1',       icon:'🎵', title:'Первая песня',       text:'Выучить песню полностью.',                      c:s=>ds(s).length>=1},
  {id:'song_5',       icon:'📀', title:'Мини-репертуар',     text:'Выучить 5 песен.',                              c:s=>ds(s).length>=5},
  {id:'song_full',    icon:'🎺', title:'Полная версия',      text:'Пройти песню в режиме «Полная версия».',        c:s=>s.fullVersionsDone>=1},
  {id:'sv_fan',       icon:'🌾', title:'Фермер',             text:'Выучить 3 темы из Stardew Valley.',             c:s=>ds(s).filter(x=>x.startsWith('sv-')||['stoh-68-v1','score-winter','score-spring','score-cloud'].includes(x)).length>=3},
  ...[25,35,45,50].map(n=>({id:'course'+n,icon:'✦',title:'Рубеж '+n,text:'Пройти '+n+' уроков.',c:s=>Object.keys(s.completedLessons).length>=n})),
  {id:'genre_explorer',icon:'🧭',title:'Исследователь',      text:'Выучить песни из 3 разных жанров.',             c:s=>genresLearned(s)>=3},
  {id:'perfectionist',icon:'💎', title:'Перфекционист',      text:'Пройти проверку с первой попытки 10 раз.',      c:s=>s.firstTryWins>=10},
  {id:'exported',     icon:'💾', title:'Прогресс сохранён',  text:'Выгрузить прогресс в файл.',                    c:s=>s.exported},
  {id:'returning',    icon:'🚪', title:'Вернулся',           text:'Заниматься в 3 разных дня.',                    c:s=>Object.keys(s.days||{}).length>=3},
  {id:'persistent',   icon:'🗓️', title:'14 дней практики',   text:'Заниматься в 14 разных дней.',                  c:s=>Object.keys(s.days||{}).length>=14}
];

/* ---------- Глобальные переменные ---------- */
let S = load();
let ac = null, mic = null, ui = {};
let mode = 'free', lang = 'ru';
let practice = null, lesson = null, song = null;
let page = 0, calDate = new Date();
let ctrl = { notes:new Set(), timer:null };
let coach=null;
let songVariant = 'part', phraseSpeed=1;

document.addEventListener('DOMContentLoaded', init);

function init(){
  cache(); today(); header(); heroPiano(); bigPiano();
  initPractice(); renderCourse(); initSongs(); renderAch();
  initCal(); initIO(); refresh();
  view(location.hash.replace('#','')||'home', false);
  compKeys(); extras();
}

function cache(){
  const g = id => document.getElementById(id);
  ui = {
    nav:g('nav'), burger:g('burger'), streak:g('streak'), xp:g('xp'), lvl:g('lvl'),
    fill:g('levelFill'), next:g('nextLessonTxt'), course:g('courseWrap'),
    big:g('bigKeys'), hero:g('heroKeys'), heroPlay:g('heroPlay'),
    modeSeg:g('modeSeg'), langSeg:g('langSeg'), micBtn:g('micBtn'), micStatus:g('micStatus'),
    prompt:g('pPrompt'), score:g('pScore'), action:g('pAction'),
    lModal:g('lessonModal'), lSheet:g('lessonSheet'),
    sModal:g('songModal'), sSheet:g('songSheet'),
    grid:g('songGrid'), filters:g('songFilters'), diffs:g('diffFilters'), search:g('songSearch'),
    ach:g('achGrid'), fireChip:g('fireChip'), fNow:g('fireNow'), fBest:g('fireBest'), fTotal:g('fireTotal'),
    cal:g('calGrid'), calTitle:g('calTitle'), calPrev:g('calPrev'), calNext:g('calNext'),
    exp:g('exportBtn'), imp:g('importInput'),
    xpChip:document.querySelector('.chip-xp'), lvlChip:document.querySelector('.chip-lvl')
  };
}

/* =========================================================
   СОСТОЯНИЕ
   ========================================================= */
function blank(){
  return { xp:0, completedLessons:{}, lessonChecks:{}, completedSongs:{}, songChecks:{},
    achievements:{}, days:{}, bestStreak:0, totalKeys:0, ctrlChords:0, micDetected:0, micChords:0,
    practiceTasks:0, correctNotes:0, correctChords:0, correctIntervals:0, rhythmPasses:0,
    noHintPasses:0, modalKeyPlays:0, lockedClicks:0, firstTryWins:0, fullVersionsDone:0,
    earlyBird:false, nightOwl:false, exported:false, settings:{ lang:'ru' } };
}
function load(){ try{ const r=localStorage.getItem(LS_KEY); return r?merge(blank(),JSON.parse(r)):blank(); }catch{ return blank(); } }
function save(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(S)); }catch{} }
function merge(a,b){ for(const k in b){ if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])) a[k]=merge(a[k]||{},b[k]); else a[k]=b[k]; } return a; }
function dl(s=S){ return Object.keys(s.completedLessons||{}).filter(k=>s.completedLessons[k]); }
function ds(s=S){ return Object.keys(s.completedSongs||{}).filter(k=>s.completedSongs[k]); }
function songStepCount(s=S){
  let count=Object.values(s.studies||{}).reduce((a,v)=>a+Object.keys(v.best||{}).length,0);
  for(const item of songs()){
    for(const [name,v] of Object.entries(variants(item))){
      const progress=s.songChecks?.[item.id]?.[name];
      if(progress) count+=v?.steps?.filter((step,i)=>step.check && progress.stepsDone[i]).length||0;
    }
  }
  return count;
}
function genresLearned(s=S){
  const all = window.SONGS||[]; const set=new Set();
  ds(s).forEach(id=>{ const f=all.find(x=>x.id===id); if(f) set.add(f.genre); });
  return set.size;
}
function iso(d=new Date()){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function today(){
  const k=iso(); if(!S.days[k]) S.days[k]={visits:0,tasks:0,xp:0};
  S.days[k].visits++;
  const h=new Date().getHours();
  if(h<9) S.earlyBird=true; if(h>=23) S.nightOwl=true;
  S.bestStreak=Math.max(S.bestStreak||0, streak(S).current); save();
}
function streak(s=S){
  let c=0; const d=new Date();
  for(;;){ const v=s.days?.[iso(d)]; if(v&&(v.visits||v.tasks||v.xp)){ c++; d.setDate(d.getDate()-1);} else break; }
  return { current:c, best:Math.max(s.bestStreak||0,c), total:Object.keys(s.days||{}).length };
}
function task(xp=0,count=true){
  const k=iso(); if(!S.days[k]) S.days[k]={visits:0,tasks:0,xp:0};
  if(count){ S.days[k].tasks++; S.practiceTasks++; }
  if(xp){ S.xp+=xp; S.days[k].xp+=xp; }
  S.bestStreak=Math.max(S.bestStreak||0,streak(S).current);
  ach(); save(); refresh();
}
function addXP(n,why){ S.xp+=n; const k=iso(); if(!S.days[k])S.days[k]={visits:0,tasks:0,xp:0}; S.days[k].xp+=n; save(); refresh(); toast(`+${n} XP · ${why}`,'ok'); }
function lvlOf(xp){ return Math.floor(Math.sqrt(xp/120))+1; }
function xpFor(l){ return (l-1)**2*120; }

/* =========================================================
   ШАПКА И НАВИГАЦИЯ
   ========================================================= */
function header(){
  document.querySelectorAll('[data-go]').forEach(e=>e.addEventListener('click',ev=>{ev.preventDefault();view(e.dataset.go||'home');}));
  document.querySelectorAll('.nav-b').forEach(b=>b.addEventListener('click',()=>view(b.dataset.view)));
  ui.burger?.addEventListener('click',()=>ui.nav.classList.toggle('open'));
  document.querySelector('.brand')?.addEventListener('click',e=>{e.preventDefault();view('home');});
  ui.fireChip?.addEventListener('click',()=>{renderCal();open('fireModal');});
  ui.xpChip?.addEventListener('click',statsPanel);
  ui.lvlChip?.addEventListener('click',levelPanel);
  window.addEventListener('hashchange',()=>view(location.hash.replace('#','')||'home',false));
}
function view(v,push=true){
  if(!['home','course','practice','songs','harmony','achievements'].includes(v)) v='home';
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id===v));
  document.querySelectorAll('.nav-b').forEach(b=>b.classList.toggle('on',b.dataset.view===v));
  ui.nav?.classList.remove('open');
  if(push) history.replaceState(null,'','#'+v);
  if(v==='course') renderCourse();
  if(v==='songs') renderSongs();
  if(v==='achievements') renderAch();
  if(v==='practice') locks();
  window.scrollTo({top:0,behavior:'smooth'});
}
function refresh(){
  const l=lvlOf(S.xp), a=xpFor(l), b=xpFor(l+1);
  ui.xp.textContent=S.xp; ui.lvl.textContent=l;
  ui.fill.style.width=Math.max(0,Math.min(100,(S.xp-a)/(b-a)*100))+'%';
  const st=streak(); ui.streak.textContent=st.current;
  if(ui.fNow){ui.fNow.textContent=st.current;ui.fBest.textContent=st.best;ui.fTotal.textContent=st.total;}
  const n=nextLesson(); if(ui.next&&n) ui.next.textContent=`Урок ${n.id}. ${n.title}`;
  ach(false); locks();
}
function statsPanel(){
  const st=streak();
  modalInfo('Твоя статистика', `
    <div class="fire-stats">
      <div><b>${S.xp}</b><span>опыта</span></div>
      <div><b>${dl().length}</b><span>уроков</span></div>
      <div><b>${ds().length}</b><span>песен</span></div>
    </div>
    <div class="fire-stats">
      <div><b>${S.totalKeys}</b><span>нажатий клавиш</span></div>
      <div><b>${S.micDetected}</b><span>нот через микрофон</span></div>
      <div><b>${Object.keys(S.achievements).length}</b><span>достижений</span></div>
    </div>
    <div class="fire-stats">
      <div><b>${S.practiceTasks}</b><span>заданий</span></div>
      <div><b>${st.total}</b><span>дней практики</span></div>
      <div><b>${st.best}</b><span>лучшая серия</span></div>
    </div>`);
}
function levelPanel(){
  const l=lvlOf(S.xp), need=Math.max(0,xpFor(l+1)-S.xp), t=LEVEL_TITLES[Math.min(LEVEL_TITLES.length-1,l-1)];
  let rows='';
  for(let i=1;i<=8;i++){
    rows+=`<div class="song-step" style="${i===l?'background:#fbf3e1;border-radius:12px;padding:10px':''}">
      <div style="flex:1"><b>${i===l?'▶ ':''}Уровень ${i}: ${LEVEL_TITLES[i-1]}</b><p>${xpFor(i)} XP${i===l?' · ты здесь':''}</p></div></div>`;
  }
  modalInfo(`Уровень ${l}: ${t}`, `<p style="color:var(--muted);margin-bottom:14px">До следующего уровня: <b>${need} XP</b>.</p><div class="song-steps">${rows}</div>`);
}
function modalInfo(title, body){
  let m=document.getElementById('infoModal');
  if(!m){ m=document.createElement('div'); m.className='modal'; m.id='infoModal';
    m.innerHTML='<div class="sheet" style="max-width:620px"><div class="sheet-head"><div><div class="sheet-kicker">Piano Learning</div><h2 id="infoT"></h2></div><button class="close-x" id="infoX">✕</button></div><div class="sheet-body" id="infoB"></div></div>';
    document.body.appendChild(m);
    m.querySelector('#infoX').addEventListener('click',()=>close('infoModal'));
  }
  m.querySelector('#infoT').textContent=title;
  m.querySelector('#infoB').innerHTML=body;
  open('infoModal');
}

/* =========================================================
   ЗВУК
   ========================================================= */
function ctx(){ if(!ac){ const C=window.AudioContext||window.webkitAudioContext; ac=new C(); } if(ac.state==='suspended') ac.resume(); return ac; }
function freq(m){ return 440*Math.pow(2,(m-69)/12); }
let listenAfter=0, voice=0, masterVolume=1;
// Shared soundboard with early reflections and a damped stereo tail.
let bus;
function hammerTone(c,m,f,t,dur,v,kind){
  if(!bus){
    bus=c.createDynamicsCompressor();bus.threshold.value=-16;bus.ratio.value=3;bus.attack.value=.004;
    bus.connect(c.destination);
    const ir=c.createBuffer(2,Math.floor(c.sampleRate*1.35),c.sampleRate);
    for(let i=0;i<2;i++){
      const data=ir.getChannelData(i);
      for(let j=950;j<data.length;j++)data[j]=(Math.random()*2-1)*Math.exp(-6*j/data.length);
    }
    const room=c.createConvolver(),wet=c.createGain();room.buffer=ir;wet.gain.value=.14;
    bus.connect(room);room.connect(wet);wet.connect(c.destination);
  }
  const out=c.createGain(),pan=c.createStereoPanner();
  pan.pan.value=Math.min(.48,Math.max(-.48,(m-64)/85));
  out.connect(pan);pan.connect(bus);
  const soft=kind===3,glass=kind===4;
  const length=Math.min(6,dur+(soft?1.1:.42));
  out.gain.setValueAtTime(.0001,t);out.gain.linearRampToValueAtTime(.21*v,t+(soft?.014:.004));
  out.gain.setTargetAtTime(.00001,t+dur,soft?.22:.083);
  const stiffness=.00013*Math.pow(2,Math.abs(60-m)/17);
  const spectrum=glass?[1,.42,.25,.13,.06]:[.86,.52,.32,.18,.11,.08,.056,.033,.02,.014,.009,.006];
  spectrum.forEach((amp,i)=>{
    const k=i+1,hz=glass?f*[1,2.01,3.98,5.41,8.2][i]:f*k*Math.sqrt((1+stiffness*k*k)/(1+stiffness));
    if(hz>Math.min(c.sampleRate*.45,soft?4700:11500))return;
    const offsets=i<3&&!glass&&m>40?[0,-1.7,2.2]:[0];
    for(const cents of offsets){
      const o=c.createOscillator(),a=c.createGain();
      o.frequency.value=hz*2**(cents/1200);
      const decay=Math.min(3,(glass?2.1:1.55)*2**((58-m)/35)/k**.94);
      const peak=amp*(soft?.67:1)**i*(cents?.24:1);
      a.gain.setValueAtTime(peak,t);a.gain.exponentialRampToValueAtTime(peak*.42,t+Math.min(.26,decay*.38));
      a.gain.setTargetAtTime(0,t+Math.min(.26,decay*.38),decay);
      o.connect(a);a.connect(out);o.start(t);o.stop(t+Math.min(length,decay*7+.1));
    }
  });
  if(!glass){
    const sample=c.createBuffer(1,Math.floor(c.sampleRate*.036),c.sampleRate),x=sample.getChannelData(0);
    for(let i=1;i<x.length;i++)x[i]=.82*x[i-1]+(Math.random()-.5)*(soft?.025:.065)*Math.exp(-i/(c.sampleRate*.008));
    const hit=c.createBufferSource();hit.buffer=sample;hit.connect(out);hit.start(t);
  }
}

function playNote(n,dur=0.9,vel=.75){
  dur=Math.max(.16,dur);
  if(!masterVolume)return typeof n==='number'?n:toMidi(n);
  vel*=masterVolume;
  listenAfter=Math.max(listenAfter,performance.now()+dur*1000+180);
  const c=ctx(), m=typeof n==='number'?n:toMidi(n), f=freq(m), t=c.currentTime;
  if(c.createDynamicsCompressor && (voice===0||voice>=3)){
    hammerTone(c,m,f,t,dur,vel,voice);return m;
  }
  const g=c.createGain(), lp=c.createBiquadFilter();
  const ring=voice===0?Math.max(.26,Math.min(1.4,1.1-(m-55)*.018)):0;
  const tail=dur+ring;
  const release=Math.min(.14,dur*.45);
  lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(14000,2500+f*4+vel*3500),t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(f*1.35,1250),t+release);
  if(voice===0 && c.createBuffer){
    const sample=c.createBuffer(1,Math.floor(c.sampleRate*.023),c.sampleRate);
    const v=sample.getChannelData(0);
    for(let i=0;i<v.length;i++)v[i]=(Math.random()*2-1)*.075*Math.exp(-i/(c.sampleRate*.005));
    const hammer=c.createBufferSource();hammer.buffer=sample;hammer.connect(lp);hammer.start(t);
  }
  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(.19*vel,t+.006);
  g.gain.exponentialRampToValueAtTime(.105*vel,t+release);
  g.gain.exponentialRampToValueAtTime(.0001,t+tail);
  lp.connect(g); g.connect(c.destination);
  [
    [[1,.85,'sine'],[1.0016,.28,'sine'],[2.0008,.38,'sine'],[3.003,.17,'sine'],[4.009,.095,'sine'],[5.018,.06,'sine'],[6.031,.035,'sine'],[8.074,.022,'sine']],
    [[1,1,'sine'],[1.003,.24,'sine'],[3,.09,'sine'],[7,.06,'sine']],
    [[1,.7,'sine'],[2,.43,'sine'],[3,.28,'sine'],[4,.2,'sine']]
  ][voice].forEach(([mul,amp,ty])=>{
    if(f*mul>=c.sampleRate*.48)return;
    const o=c.createOscillator(), og=c.createGain();
    o.type=ty; o.frequency.setValueAtTime(f*mul,t); og.gain.setValueAtTime(amp,t);
    if(voice===0&&mul>1.5)og.gain.exponentialRampToValueAtTime(.0001,t+Math.min(tail,1.65/mul));
    o.connect(og); og.connect(lp); o.start(t); o.stop(t+tail+.05);
  });
  return m;
}
function playChord(ns,dur=1.1){ctx(); ns.forEach((n,i)=>setTimeout(()=>playNote(n,dur,.6),i*16)); }
function playSeq(ns,gap=430,dur=.6){ctx(); listenAfter=Math.max(listenAfter,performance.now()+(ns.length-1)*gap+dur*1000+180); ns.forEach((n,i)=>setTimeout(()=>{ const m=playNote(n,dur); flashAll(m,'play',gap-40); },i*gap)); }

/* =========================================================
   КЛАВИАТУРА
   ========================================================= */
function range(a,b){ const r=[]; for(let m=a;m<=b;m++){ const pc=m%12; r.push({midi:m,pc,oct:Math.floor(m/12)-1,white:WHITE.has(pc)}); } return r; }
function prevWhite(m){ let x=m-1; while(x>0&&!WHITE.has(x%12)) x--; return x; }

function renderPiano(box,a,b,hero=false,live=true){
  if(!box) return;
  box.innerHTML='';
  const ns=range(a,b), ws=ns.filter(n=>n.white), map=new Map();
  ws.forEach((n,i)=>map.set(n.midi,i));
  ns.filter(n=>n.white).forEach(n=>{
    const k=document.createElement('button');
    k.className=hero?'hk-w':'pk-w'; k.dataset.midi=n.midi;
    k.setAttribute('aria-label',RU[n.pc]+n.oct);
    if(live) bindKey(k,n.midi);
    box.appendChild(k);
  });
  ns.filter(n=>!n.white).forEach(n=>{
    const i=map.get(prevWhite(n.midi)); if(i==null) return;
    const k=document.createElement('button');
    k.className=hero?'hk-b':'pk-b'; k.dataset.midi=n.midi;
    k.style.left=((i+1)/ws.length*100)+'%';
    k.setAttribute('aria-label',RU[n.pc]+n.oct);
    if(live) bindKey(k,n.midi);
    box.appendChild(k);
  });
  labels(box);
}
let dragBoard=null;
for(const event of ['pointerup','pointercancel','blur']) window.addEventListener(event,()=>dragBoard=null);
function bindKey(key, midi) {
  key.addEventListener('click', e=>{ if(e.detail===0) played(midi,'screen'); });
  key.addEventListener('pointermove', e=>{
    if(e.pointerType!=='mouse'||e.buttons!==1||e.ctrlKey||e.metaKey||!dragBoard || dragBoard.board!==key.parentElement)return;
    if(dragBoard.last===key || Math.hypot(e.clientX-dragBoard.x,e.clientY-dragBoard.y)<5)return;
    dragBoard.last=key;dragBoard.x=e.clientX;dragBoard.y=e.clientY;
    played(midi,'screen');
  });
  ensureCtrlChordHandlers();

  key.addEventListener('pointerdown', event => {
    if(event.button!==0) return;
    dragBoard={board:key.parentElement,last:key,x:event.clientX,y:event.clientY};
    event.preventDefault();

    if (event.ctrlKey || event.metaKey) {
      ctx();
      ctrl.held = true;
      ctrlAdd(midi);
      return;
    }

    played(midi, 'screen');
  });

  key.addEventListener('contextmenu', event => {
    if (ctrl.held || event.ctrlKey || event.metaKey) {
      event.preventDefault();
    }
  });
}

function ensureCtrlChordHandlers() {
  if (window.__pianoCtrlHandlersInstalled) return;
  window.__pianoCtrlHandlersInstalled = true;

  const releaseChord = event => {
    if (
      event.key === 'Control' ||
      event.key === 'Meta' ||
      event.code === 'ControlLeft' ||
      event.code === 'ControlRight' ||
      event.code === 'MetaLeft' ||
      event.code === 'MetaRight'
    ) {
      finishCtrlChord();
    }
  };

  document.addEventListener('keyup', releaseChord, true);
  window.addEventListener('keyup', releaseChord, true);

  window.addEventListener('blur', cancelCtrlChord);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelCtrlChord();
  });
}

function ctrlAdd(midi) {
  if (ctrl.notes.has(midi)) {
    ctrl.notes.delete(midi);

    boxes().forEach(box => {
      box
        .querySelector(`[data-midi="${midi}"]`)
        ?.classList.remove('ctrl-sel');
    });
  } else {
    ctrl.notes.add(midi);

    boxes().forEach(box => {
      box
        .querySelector(`[data-midi="${midi}"]`)
        ?.classList.add('ctrl-sel');
    });
  }

  /*
   * Резервный запуск.
   * Если браузер не передал отпускание Ctrl, аккорд прозвучит
   * через 1,4 секунды после последнего выбранного звука.
   */
  clearTimeout(ctrl.timer);

  ctrl.timer = setTimeout(() => {
    if (ctrl.notes.size) finishCtrlChord();
  }, 1400);
}

function finishCtrlChord() {
  clearTimeout(ctrl.timer);
  ctrl.timer = null;
  ctrl.held = false;

  if (!ctrl.notes.size) return;

  const notes = [...ctrl.notes].sort((a, b) => a - b);
  ctrl.notes.clear();

  boxes().forEach(box => {
    box.querySelectorAll('.ctrl-sel').forEach(key => {
      key.classList.remove('ctrl-sel');
    });
  });

  ctx();

  if (notes.length === 1) {
    played(notes[0], 'screen');
    return;
  }

  playChord(notes, 1.25);

  notes.forEach(note => {
    flashAll(note, 'ok', 800);
    route(note, 'screen');
  });

  S.ctrlChords = (S.ctrlChords || 0) + 1;
  S.totalKeys = (S.totalKeys || 0) + notes.length;

  task(0, false);
  save();
  ach();

  toast(
    'Аккорд: ' + notes.map(note => short(note)).join(' + '),
    'ok',
    1800
  );
}

function cancelCtrlChord() {
  clearTimeout(ctrl.timer);
  ctrl.timer = null;
  ctrl.held = false;
  ctrl.notes.clear();

  boxes().forEach(box => {
    box.querySelectorAll('.ctrl-sel').forEach(key => {
      key.classList.remove('ctrl-sel');
    });
  });
}
function played(m,src='screen'){
  if(src!=='mic')playNote(m,lesson||coach||song ? .85:1.55);
  if(document.getElementById('harmony')?.classList.contains('on'))harmonyInput(m);
  const out=document.getElementById('displayNote');
  if(out) out.textContent=short(m);
  flashAll(m,'hit');
  if(src==='screen'){
    S.totalKeys++;
    if(document.getElementById('lessonModal')?.classList.contains('on')||document.getElementById('songModal')?.classList.contains('on')) S.modalKeyPlays++;
    task(0,false);
  }
  route(m,src);
}
function route(m,src){
  if(coach) coach.input(m,src);
  else if(lesson) lessonInput(m);
  else if(song){songInput(m); showPhrase();}
  else if(document.getElementById('practice')?.classList.contains('on')) practiceInput(m);
}
function boxes(){ return [ui.big,ui.hero,document.getElementById('chordKeys'),document.getElementById('labKeys'),document.getElementById('lessonKeys'),document.getElementById('songKeys')].filter(Boolean); }
function flashAll(m,cls='hit',ms=280){ boxes().forEach(b=>flashKey(b,m,cls,ms)); }
function flashKey(box,m,cls,ms=280){ const k=box?.querySelector(`[data-midi="${m}"]`); if(!k) return; k.classList.add(cls); setTimeout(()=>k.classList.remove(cls),ms); }
function mark(m,cls,ms=700){ boxes().forEach(b=>{ const k=b.querySelector(`[data-midi="${m}"]`); if(k){k.classList.add(cls); setTimeout(()=>k.classList.remove(cls),ms);} }); }
function labels(box){
  if(!box||box===ui.hero) return;
  const hide = (lang==='off') || (mode==='note' && box===ui.big && practice);
  box.querySelectorAll('[data-midi]').forEach(k=>{
    const m=+k.dataset.midi, pc=m%12, o=Math.floor(m/12)-1;
    k.textContent = hide?'':(lang==='ru'?RU[pc]+o:EN[pc]+o);
    k.classList.toggle('lbl-off',hide);
  });
}
function allLabels(){ boxes().forEach(labels); }

let harmonyInput=()=>{};
function extras(){
  const el=id=>document.getElementById(id);
  const themes=['Лагуна','Закат','Север'],theme=el('theme');
  let at=Number(localStorage.getItem('pl-light'))||0;
  function show(){document.body.dataset.light=at;theme.title='Тема «'+themes[at]+'». Сменить';theme.textContent=['◒','◐','◑'][at]}
  show();theme.onclick=()=>{at=(at+1)%3;show();localStorage.setItem('pl-light',at);toast(themes[at],'ok')};
  const source=el('voice'),target=el('soundPicker');
  [...source.options].forEach((opt,i)=>{
    const b=document.createElement('button');b.textContent=opt.text;
    b.onclick=()=>{source.selectedIndex=i;source.onchange({target:source});playNote(64)};
    target.append(b);
  });
  source.onchange=()=>{voice=source.selectedIndex;[...target.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===voice))};source.onchange();
  const root=el('rootNote'),quality=el('quality'),board=el('chordKeys');
  RU.forEach((n,i)=>root.add(new Option(n+' · '+EN[i],i)));
  const types={'Мажор':[0,4,7],'Минор':[0,3,7],'Уменьшённое':[0,3,6],'Увеличенное':[0,4,8],sus2:[0,2,7],sus4:[0,5,7],maj7:[0,4,7,11],m7:[0,3,7,10],'7':[0,4,7,10]};
  Object.keys(types).forEach(n=>quality.add(new Option(n,n)));quality.selectedIndex=1;
  renderPiano(board,60,83,false,true);
  let notes=[],hit=new Set();
  function rebuild(){
    notes=types[quality.value].map(n=>n+60+Number(root.value));hit.clear();
    el('formula').textContent=notes.map(short).join('   ·   ');
    board.querySelectorAll('button').forEach(k=>k.classList.toggle('guide',notes.includes(+k.dataset.midi)));
    el('chordReport').textContent='Сыграй отмеченные точки в любом порядке.';
  }
  harmonyInput=m=>{
    if(hit.size===notes.length)hit.clear();
    const ok=notes.includes(m);if(ok)hit.add(m);
    el('chordReport').textContent=!ok?'Вместо '+short(m)+' попробуй '+short(notes.find(n=>!hit.has(n))):hit.size===notes.length?'Аккорд собран! Теперь сыграй его ещё раз.':'Осталось · '+notes.filter(n=>!hit.has(n)).map(short).join(' ');
  };
  root.onchange=quality.onchange=rebuild;rebuild();
  el('strum').onclick=()=>{ctx();playChord(notes)};el('broken').onclick=()=>{ctx();playSeq(notes)};
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('rise');io.unobserve(e.target)}}));
  document.querySelectorAll('.resume,.module,.view-head,.prac-toolbar,.sec-h').forEach(x=>io.observe(x));
}

function heroPiano(){
  if(!ui.hero) return;
  renderPiano(ui.hero,60,83,true,true);
  studioInstrument(document.getElementById('heroStage'),ui.hero);
  document.getElementById('gain').oninput=e=>masterVolume=e.target.value/70;
  document.getElementById('voice').onchange=e=>voice=e.target.selectedIndex;
  ui.heroPlay?.addEventListener('click',()=>playSeq(['C4','E4','G4','C5','B4','G4','E4','C4'],240,.5));
}
function bigPiano(){
  renderPiano(ui.big,48,83,false,true);
  const shell=ui.big?.closest('.piano-shell')?.parentElement;
  if(shell && !shell.querySelector('.practice-hint')){
    const h=document.createElement('div');
    h.className='practice-hint';
    h.innerHTML='ЛКМ — нота &nbsp;·&nbsp; <b>Ctrl + ЛКМ</b> — аккорд';
    shell.appendChild(h);
  }
}

function compKeys(){
  const K=['z','s','x','d','c','v','g','b','h','n','j','m','q','2','w','3','e','r','5','t','6','y','7','u','i','9','o','0','p'];
  const base=48;
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey) return;
    const t=document.activeElement?.tagName?.toLowerCase();
    if(t==='input'||t==='textarea'||t==='select') return;
    const i=K.indexOf((e.code?.replace(/^(Key|Digit)/,'')||e.key).toLowerCase()); if(i<0) return;
    e.preventDefault(); played(base+i,'computer');
  });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') ['lessonModal','songModal','fireModal','infoModal'].forEach(close); });
}

/* =========================================================
   НАЗВАНИЯ НОТ
   ========================================================= */
function toMidi(n){
  if(typeof n==='number') return n;
  const m=String(n).trim().match(/^([A-Ga-g])([#b]?)(-?\d+)$/); if(!m) return 60;
  const base={c:0,d:2,e:4,f:5,g:7,a:9,b:11}[m[1].toLowerCase()];
  return (parseInt(m[3],10)+1)*12+base+(m[2]==='#'?1:m[2]==='b'?-1:0);
}
function short(m){ const pc=m%12,o=Math.floor(m/12)-1; return (lang==='en'?EN[pc]:RU[pc])+o; }
function full(m){
  const pc=m%12,o=Math.floor(m/12)-1;
  return `${RU[pc]} ${OCT_NAME[o]||o+'-я октава'} (${EN[pc]}${o})`;
}
function seqText(arr){ return arr.map(x=>short(toMidi(x))).join(' → '); }

/* =========================================================
   ПРАКТИКА
   ========================================================= */
function initPractice(){
  lang=S.settings.lang||'ru';
  ui.langSeg?.querySelectorAll('.seg-b').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
  ui.modeSeg?.addEventListener('click',e=>{
    const b=e.target.closest('[data-mode]'); if(!b) return;
    const m=b.dataset.mode;
    if(!unlocked(m)){
      S.lockedClicks++; save(); ach();
      toast(`Режим «${PRACTICE_UNLOCKS[m].title}» откроется после урока ${PRACTICE_UNLOCKS[m].lesson}.`,'err',2800);
      return;
    }
    mode=m; ui.modeSeg.querySelectorAll('.seg-b').forEach(x=>x.classList.toggle('on',x===b)); start(m);
  });
  ui.langSeg?.addEventListener('click',e=>{
    const b=e.target.closest('[data-lang]'); if(!b) return;
    lang=b.dataset.lang; S.settings.lang=lang; save();
    ui.langSeg.querySelectorAll('.seg-b').forEach(x=>x.classList.toggle('on',x===b));
    allLabels();
  });
  ui.micBtn?.addEventListener('click',toggleMic);
  ui.action?.addEventListener('click',()=>start(mode));
  locks(); start('free');
}
function unlocked(m){ const r=PRACTICE_UNLOCKS[m]; return !r||!r.lesson||!!S.completedLessons[r.lesson]; }
function locks(){
  ui.modeSeg?.querySelectorAll('[data-mode]').forEach(b=>{
    const m=b.dataset.mode, ok=unlocked(m), r=PRACTICE_UNLOCKS[m];
    b.classList.toggle('locked',!ok);
    b.title = ok?'':`Откроется после урока ${r.lesson}`;
    if(!b.dataset.base) b.dataset.base=b.textContent.replace('🔒 ','').trim();
    b.textContent = ok?b.dataset.base:'🔒 '+b.dataset.base;
  });
  if(!unlocked(mode)){ mode='free'; ui.modeSeg?.querySelectorAll('.seg-b').forEach(x=>x.classList.toggle('on',x.dataset.mode==='free')); }
}
function announceUnlock(id){
  Object.entries(PRACTICE_UNLOCKS).forEach(([m,d])=>{ if(d.lesson===+id) toast(`Открыт новый режим практики: ${d.title}`,'ok',4200); });
  locks();
}
function start(m){
  practice=null; ui.action.hidden=true;
  ui.big?.querySelectorAll('.ok,.bad,.hit').forEach(k=>k.classList.remove('ok','bad','hit'));
  if(!unlocked(m)){ m='free'; mode='free'; }

  if(m==='free'){
    allLabels();
    ui.prompt.textContent='Свободная игра';
    ui.score.innerHTML='ЛКМ — нота &nbsp;·&nbsp; <b>Ctrl + ЛКМ</b> — аккорд &nbsp;·&nbsp; микрофон слышит твой инструмент';
    return;
  }
  if(m==='note'){
    const pool=range(55,79).filter(n=>n.white);
    const n=pool[Math.floor(Math.random()*pool.length)];
    practice={type:'note',target:n.midi,tries:0};
    ui.prompt.innerHTML=`Найди и сыграй: <em>${full(n.midi)}</em>`;
    ui.score.textContent='Подписи скрыты специально: ищи ноту по группам чёрных клавиш.';
    allLabels();
    return;
  }
  if(m==='chord'){
    const c=CHORDS[Math.floor(Math.random()*CHORDS.length)];
    practice={type:'chord',chord:c,exp:c.notes.map(toMidi),got:[],tries:0};
    ui.prompt.innerHTML=`Собери аккорд <em>${c.name}</em> (${c.ru})`;
    ui.score.innerHTML=`Ноты: ${c.notes.map(x=>short(toMidi(x))).join(', ')}. Можно зажать <b>Ctrl</b> и кликнуть три клавиши сразу.`;
    allLabels();
    return;
  }
  if(m==='interval'){
    const base=[60,62,64,65,67][Math.floor(Math.random()*5)];
    const iv=[{n:'секунда',s:2},{n:'терция',s:4},{n:'кварта',s:5},{n:'квинта',s:7}][Math.floor(Math.random()*4)];
    practice={type:'seq',exp:[base,base+iv.s],got:[],tries:0,kind:'interval'};
    ui.prompt.innerHTML=`Сыграй <em>${iv.n}</em> вверх от ноты <em>${full(base)}</em>`;
    ui.score.textContent=`Сначала нижняя нота, затем верхняя через ${iv.s} полутонов.`;
    allLabels();
    return;
  }
  if(m==='rhythm'){
    practice={type:'rhythm',beats:[],max:4};
    ui.prompt.innerHTML='Ритм: сыграй <em>4 ровные доли</em> на любой клавише';
    ui.score.textContent='Считай вслух: раз — два — три — четыре. Темп около 60 ударов в минуту.';
    allLabels();
  }
}
function practiceInput(m){
  if(!practice) return;
  const p=practice;

  if(p.type==='note'){
    p.tries++;
    if(m===p.target){
      S.correctNotes++; if(p.tries===1) S.firstTryWins++;
      S.noHintPasses++; mark(m,'ok'); task(8);
      toast('Верно: '+full(m),'ok'); setTimeout(()=>start('note'),500);
    } else {
      mark(m,'bad');
      const d=m>p.target?'левее':'правее';
      ui.score.innerHTML=`Это <b>${full(m)}</b>. Нужна <b>${full(p.target)}</b> — ищи ${d}.`;
    }
    return;
  }
  if(p.type==='chord'){
    if(p.exp.includes(m)&&!p.got.includes(m)){
      p.got.push(m); mark(m,'ok');
      ui.score.innerHTML=`Есть: ${p.got.map(short).join(', ')}. Осталось ${p.exp.length-p.got.length}.`;
      if(p.got.length===p.exp.length){ S.correctChords++; task(14); toast('Аккорд собран.','ok'); setTimeout(()=>start('chord'),700); }
    } else if(!p.exp.includes(m)){
      mark(m,'bad'); ui.score.innerHTML=`<b>${short(m)}</b> не входит в ${p.chord.name}.`;
    }
    return;
  }
  if(p.type==='seq'){
    const need=p.exp[p.got.length];
    if(m===need){
      p.got.push(m); mark(m,'ok');
      ui.score.textContent=`Верно ${p.got.length}/${p.exp.length}`;
      if(p.got.length===p.exp.length){
        if(p.kind==='interval') S.correctIntervals++;
        task(12); toast('Интервал сыгран верно.','ok'); setTimeout(()=>start(mode),700);
      }
    } else {
      mark(m,'bad'); p.got=[];
      ui.score.innerHTML=`Нужна <b>${full(need)}</b>, прозвучала <b>${short(m)}</b>. Начни сначала.`;
    }
    return;
  }
  if(p.type==='rhythm'){
    p.beats.push(performance.now()); mark(m,'ok',140);
    ui.score.textContent=`Удар ${p.beats.length}/${p.max}`;
    if(p.beats.length>=p.max){
      const g=[]; for(let i=1;i<p.beats.length;i++) g.push(p.beats[i]-p.beats[i-1]);
      const avg=g.reduce((a,b)=>a+b,0)/g.length, dev=Math.max(...g.map(x=>Math.abs(x-avg)));
      const ok=dev<190;
      if(ok){ S.rhythmPasses++; task(12); toast('Ритм ровный.','ok'); } else { task(0); toast('Ритм плавает.','err'); }
      ui.score.innerHTML=ok?`Средний промежуток <b>${Math.round(avg)} мс</b>, отклонение <b>${Math.round(dev)} мс</b>.`
        :`Отклонение <b>${Math.round(dev)} мс</b>. Попробуй медленнее и считай вслух.`;
      ui.action.hidden=false; ui.action.textContent='Повторить'; practice=null;
    }
  }
}

/* =========================================================
   МИКРОФОН: ноты (YIN) + созвучия (спектр)
   ========================================================= */
async function toggleMic(){ if(mic?.on){ stopMic(); return; } await startMic(); }
async function startMic(){
  const pending=document.querySelector('.modal.on [data-mic]');
  try{
    const c=ctx();
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    if(mic?.on || pending?.isConnected===false || pending && !pending.closest('.modal.on')){
      stream.getTracks().forEach(t=>t.stop()); return;
    }
    const src=c.createMediaStreamSource(stream);
    const an=c.createAnalyser(); an.fftSize=8192; an.smoothingTimeConstant=.05;
    const hp=c.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=55;
    src.connect(hp); hp.connect(an);
    mic={on:true,stream,an,buf:new Float32Array(an.fftSize),spec:new Float32Array(an.frequencyBinCount),last:null,stable:0,at:0,chordAt:0};
    ui.micBtn.classList.add('on');
    ui.micBtn.innerHTML='<svg viewBox="0 0 24 24" width="14"><path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg> Микрофон включён';
    micStatus('Микрофон работает. Играй одиночные ноты или аккорды — сайт попробует распознать и то и другое.','ok');
    loop();
  }catch(e){ micStatus('Не удалось включить микрофон. Разреши доступ в браузере.','err'); toast('Микрофон не включился.','err'); }
}
function stopMic(){
  if(!mic) return; mic.on=false; mic.stream.getTracks().forEach(t=>t.stop()); mic=null;
  ui.micBtn.classList.remove('on');
  ui.micBtn.innerHTML='<svg viewBox="0 0 24 24" width="14"><path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg> Включить микрофон';
  micStatus('');
}
function micStatus(t,k){
  document.querySelectorAll('[data-listening]').forEach(el=>el.textContent=t||''); if(!ui.micStatus) return; ui.micStatus.textContent=t||''; ui.micStatus.classList.toggle('ok',k==='ok'); ui.micStatus.classList.toggle('err',k==='err'); }
function rms(b){ let s=0; for(let i=0;i<b.length;i++) s+=b[i]*b[i]; return Math.sqrt(s/b.length); }

function mountMic(parent){
  const button=parent.querySelector('[data-mic]');
  button.onclick=async()=>{
    button.disabled=true;
    await toggleMic();
    button.disabled=false;
    button.textContent=mic?.on?'Выключить микрофон':'Включить микрофон';
  };
}
function loop(){
  if(!mic?.on) return;
  const now=performance.now();
  const session=mic;
  requestAnimationFrame(()=>{if(session===mic) loop()});
  if(now<listenAfter || now-(mic.frame||0)<28) return;
  mic.frame=now;
  mic.an.getFloatTimeDomainData(mic.buf);
  const buf=mic.buf.subarray(4096);
  const level=rms(buf);
  if(level<.006){
    mic.last=null; mic.sent=null; mic.stable=0;
    micStatus('Сыграй ноту','ok');
    return;
  }
  let notes=detectChord();
  if(!notes.length){
    const y=yin(buf,ac.sampleRate);
    if(!y || y.conf<.85 || y.f<55 || y.f>2200){
      mic.stable=0;
      micStatus('Не удалось разобрать звук. Сыграй ещё раз.','err');
      return;
    }
    const pitch=69+12*Math.log2(y.f/440);
    if(Math.abs(pitch-Math.round(pitch))>.4){mic.stable=0;return;}
    notes=[Math.round(pitch)];
  }
  const id=notes.join(',');
  if(mic.last!==id){mic.last=id;mic.stable=0;}
  if(++mic.stable<3 || mic.sent===id) return;
  mic.sent=id;
  micStatus('Слышу '+notes.map(short).join(' + '),'ok');
  S.micDetected+=notes.length;
  if(notes.length>1) S.micChords++;
  save();
  const sheet=document.querySelector('.modal.on .sheet-body');
  if(notes.length>1 && (lesson||song)){
    const active=coach?{type:'chord',expected:coach.expected()}:lesson ? lesson.checks.find((_,i)=>!S.lessonChecks[lesson.id].checks[i])
      : variants(song)[songVariant].steps.find((_,i)=>!S.songChecks[song.id][songVariant].stepsDone[i])?.check;
    if(active?.type!=='chord') return;
    const expected=active.expected.map(toMidi);
    if(notes.some(n=>!expected.includes(n)) || notes.length!==expected.length){
      micStatus('Попробуй ещё раз. Слышу '+notes.map(short).join(' + '),'err');
      return;
    }
  }
  for(const n of notes){
    if(sheet && !sheet.isConnected) break;
    played(n,'mic');
  }
}
function detectChord(){
  mic.an.getFloatFrequencyData(mic.spec);
  const sr=ac.sampleRate, n=mic.spec.length, bw=sr/2/n;
  let max=-Infinity; for(let i=0;i<n;i++) if(mic.spec[i]>max) max=mic.spec[i];
  if(max<-70) return [];
  const peaks=[];
  for(let i=2;i<n-2;i++){
    const v=mic.spec[i];
    if(v>max-26 && v>mic.spec[i-1] && v>mic.spec[i+1] && v>mic.spec[i-2] && v>mic.spec[i+2]){
      const left=mic.spec[i-1],right=mic.spec[i+1];
      const offset=.5*(left-right)/(left-2*v+right);
      const f=(i+(Number.isFinite(offset)?offset:0))*bw; if(f>70&&f<2500) peaks.push({f,v});
    }
  }
  if(peaks.length<2) return [];
  peaks.sort((a,b)=>b.v-a.v);
  const found=[];
  for(const p of peaks.slice(0,10).filter(p=>p.v>max-19).sort((a,b)=>a.f-b.f)){
    const m=Math.round(69+12*Math.log2(p.f/440));
    if(found.some(x=>x===m)) continue;
    // отбрасываем обертоны уже найденных нот
    if(found.some(x=>{ const r=p.f/freq(x); return Math.abs(r-Math.round(r))<0.04 && Math.round(r)>=2; })) continue;
    found.push(m);
    if(found.length>=4) break;
  }
  return found.length>=2?found.sort((a,b)=>a-b):[];
}
function yin(buf,sr){
  const th=.12, h=Math.floor(buf.length/2), y=new Float32Array(h);
  for(let t=1;t<h;t++){ let s=0; for(let i=0;i<h;i++){ const d=buf[i]-buf[i+t]; s+=d*d; } y[t]=s; }
  y[0]=1; let run=0;
  for(let t=1;t<h;t++){ run+=y[t]; y[t]*=t/run; }
  let tau=-1;
  for(let t=2;t<h;t++){ if(y[t]<th){ while(t+1<h&&y[t+1]<y[t]) t++; tau=t; break; } }
  if(tau<0) return null;
  const x0=tau>1?tau-1:tau, x2=tau+1<h?tau+1:tau;
  const better = (x0===tau||x2===tau)?tau:tau+(y[x2]-y[x0])/(2*(2*y[tau]-y[x2]-y[x0]));
  return { f:sr/better, conf:1-y[tau] };
}

/* =========================================================
   КУРС
   ========================================================= */
function lessons(){ return (window.LESSONS&&window.LESSONS.length)?window.LESSONS:[{id:1,level:1,title:'lessons.js не подключён',short:'Проверь файл',duration:5,pages:[{title:'Ошибка',html:'<p>Файл lessons.js не загрузился.</p>'}],checks:[{type:'any',prompt:'Нажми любую клавишу'}]}]; }
function nextLesson(){ const L=lessons(); return L.find(l=>!S.completedLessons[l.id])||L[L.length-1]; }
function unlockedLesson(id){ return +id===1 || !!S.completedLessons[+id-1]; }

function renderCourse(){
  const L=lessons(), done=new Set(dl()), byLevel={};
  L.forEach(l=>{ (byLevel[l.level||1]=byLevel[l.level||1]||[]).push(l); });
  ui.course.innerHTML='';
  Object.keys(byLevel).sort((a,b)=>a-b).forEach(lv=>{
    const list=byLevel[lv], c=list.filter(l=>done.has(String(l.id))).length, pct=Math.round(c/list.length*100);
    const sec=document.createElement('section'); sec.className='module open';
    sec.innerHTML=`<div class="mod-head"><div class="mod-ic">${lv}</div>
      <div class="mod-meta"><h3>${esc(levelName(+lv))}</h3><div class="sub">${c}/${list.length} уроков · ${esc(levelGoal(+lv))}</div></div>
      <div class="mod-right"><div class="ring" style="--p:${pct}"><span>${pct}%</span></div><div class="chev">⌄</div></div></div>
      <div class="lessons"></div>`;
    sec.querySelector('.mod-head').addEventListener('click',()=>sec.classList.toggle('open'));
    const box=sec.querySelector('.lessons');
    list.forEach(l=>{
      const lock=!unlockedLesson(l.id), ok=!!S.completedLessons[l.id];
      const row=document.createElement('button');
      row.className='lesson '+(ok?'done ':'')+(lock?'lock':'');
      row.innerHTML=`<span class="ln">${ok?'✓':l.id}</span>
        <span class="lt"><b>${esc(l.title)}</b><small>${esc(l.short||'')}</small></span>
        <span class="tag ${ok?'goal':'new'}">${lock?'закрыто':ok?'пройден':'Заданий · '+l.checks.length}</span>`;
      row.addEventListener('click',e=>{ e.stopPropagation(); if(lock){ toast('Сначала пройди предыдущий урок.','err'); return; } openLesson(l.id); });
      box.appendChild(row);
    });
    ui.course.appendChild(sec);
  });
}
function levelName(n){ return {1:'Основы: клавиатура, ритм и первые мелодии',2:'Аккорды и игра двумя руками',3:'Гаммы и тональности',4:'Аккомпанемент',5:'Чтение нот',6:'Слух и импровизация',7:'Стили',8:'Репертуар'}[n]||'Уровень '+n; }
function levelGoal(n){ return {1:'от первой клавиши до своей первой мелодии',2:'трезвучия, бас, две руки',3:'гаммы, ступени, слух',4:'бас-аккорд, арпеджио, педаль',5:'скрипичный и басовый ключ',6:'подбор на слух и импровизация',7:'поп, вальс, баллада',8:'самостоятельный разбор'}[n]||''; }

function openLesson(id){
  const l=lessons().find(x=>+x.id===+id); if(!l) return;
  lesson=normLesson(l); song=null; page=0;
  if(!S.lessonChecks[lesson.id]) S.lessonChecks[lesson.id]={pages:{},checks:{},tries:{}};
  drawLesson(); open('lessonModal');
}
function normLesson(l){
  return { ...l,
    pages: (l.pages&&l.pages.length)?l.pages:[{title:'Урок',html:'<p>Содержание не задано.</p>'}],
    checks:(l.checks&&l.checks.length)?l.checks:[{type:'any',prompt:'Нажми любую клавишу'}] };
}
function drawLesson(){
  const l=lesson, p=S.lessonChecks[l.id];
  const pd=l.pages.filter((_,i)=>p.pages[i]).length, cd=l.checks.filter((_,i)=>p.checks[i]).length;
  const pct=Math.round((pd+cd)/(l.pages.length+l.checks.length)*100);
  const tabs=[...l.pages.map((x,i)=>`<button class="${page===i?'on':''} ${p.pages[i]?'done':''}" data-t="${i}">${esc(x.title||'Стр. '+(i+1))}</button>`),
    `<button class="${page===l.pages.length?'on':''} ${cd===l.checks.length?'done':''}" data-t="${l.pages.length}">Практика</button>`].join('');
  ui.lSheet.innerHTML=`<div class="sheet-head"><div><div class="sheet-kicker">Урок ${l.id} · Заданий: ${l.checks.length}</div><h2>${esc(l.title)}</h2></div>
    <button class="close-x" data-x>✕</button></div>
    <div class="sheet-body"><div class="les-progress"><div style="width:${pct}%"></div></div>
    <div class="les-tabs">${tabs}</div><div id="lp"></div></div>`;
  ui.lSheet.querySelector('[data-x]').addEventListener('click',()=>close('lessonModal'));
  ui.lSheet.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{
    const i=+b.dataset.t;
    for(let j=0;j<Math.min(i,l.pages.length);j++) if(!p.pages[j]) return toast('Сначала прочитай предыдущую страницу.','err');
    page=i; drawLesson();
  }));
  drawPage();
  ui.lSheet.scrollTop=0;
}
function workshop(box,pg){
  const [instruction,expected,question,answers,right,why]=pg.workshop;
  const panel=box.querySelector('.lab');
  panel.innerHTML=`<b>Попробуй сейчас</b><p>${esc(instruction)}</p>
    <div class="tools"><button id="sample">▶ Пример</button>
    ${[7,8].includes(lesson.id)?'<button id="stack">Аккорд</button>':''}
    <button id="names">Скрыть подписи</button><span class="labResult" role="status"></span></div>
    <div class="labBoard"><div class="piano-keys-big" id="labKeys"></div></div>
    <p><b>${esc(question)}</b></p><div class="tools">${answers.map((a,i)=>`<button data-answer="${i}">${esc(a)}</button>`).join('')}</div>
    <p class="reason" role="status"></p>`;
  const board=panel.querySelector('#labKeys');
  const start=Math.min(...expected)<60?48:60;
  renderPiano(board,start,Math.max(start+23,Math.max(...expected)>start+23?83:start+23),false,true);
  let at=0;
  panel.querySelector('#names').onclick=e=>{const off=board.classList.toggle('anonymous');e.target.textContent=off?'Показать подписи':'Скрыть подписи'};
  panel.querySelector('#sample').onclick=()=>{at=0;playSeq(expected,lesson.id===4?760:510,.55)};
  const stack=panel.querySelector('#stack');
  if(stack)stack.onclick=()=>playChord(expected.slice(0,3));
  board.onNote=m=>{
    panel.querySelectorAll('.staff g').forEach((el,i)=>el.classList.toggle('lit',i===at&&m===expected[at]));
    if(m===expected[at])at++;else {panel.querySelector('.labResult').textContent='Звучит '+short(m)+' · найди '+short(expected[at]);return}
    panel.querySelector('.labResult').textContent=at===expected.length?'Верно!':('Дальше · '+short(expected[at]));
    if(at===expected.length)at=0;
  };
  panel.querySelectorAll('[data-answer]').forEach(button=>button.onclick=()=>{
    const ok=+button.dataset.answer===right;
    panel.querySelectorAll('[data-answer]').forEach(b=>b.removeAttribute('aria-pressed'));
    button.setAttribute('aria-pressed','true');if(ok)panel.dataset.solved='yes';
    panel.querySelector('.reason').textContent=ok?'Верно. '+why:'Попробуй ещё раз. '+why;
  });
  if(lesson.id===9||[27,28,29,30].includes(lesson.id)){
    const bass=lesson.id===30,white=bass?[40,41,43,45,47,48,50,52,53,55,57]:[60,62,64,65,67,69,71,72,74,76,77];
    const y=n=>80-6*white.indexOf(n);
    const svg=`<svg viewBox="0 0 310 96" class="staff" role="img" aria-label="${bass?'Басовый':'Скрипичный'} ключ. ${expected.map(short).join(', ')}">
     ${[20,32,44,56,68].map(v=>`<path d="M5 ${v} H305" stroke="#887452"/>`).join('')}
     <text x="12" y="69" font-size="66">${bass?'𝄢':'𝄞'}</text>
     ${expected.map((n,i)=>`<g transform="translate(${72+i*210/(expected.length-1)} ${y(n)})">${n===60?'<path d="M-13 0h26" stroke="currentColor"/>':''}<ellipse rx="8" ry="5" transform="rotate(-16)"/><path d="M7 0v-27" stroke="currentColor" stroke-width="2"/></g>`).join('')}</svg>`;
    panel.querySelector('.labBoard').insertAdjacentHTML('beforebegin',svg);
  }
}
function drawPage(){
  const l=lesson, p=S.lessonChecks[l.id], box=ui.lSheet.querySelector('#lp');
  if(page<l.pages.length){
    const pg=l.pages[page];
    box.innerHTML=`<article class="les-page"><h3>${esc(pg.title||'')}</h3>${pg.html||''}
      ${pg.note?`<div class="note">${esc(pg.note)}</div>`:''}
      ${pg.workshop?'<div class="lab"></div>':''}
      ${pg.play&&!pg.workshop?`<div style="text-align:center;margin:14px 0"><button class="btn btn-g" id="pp">▶ Послушать пример</button></div>`:''}
      <div class="les-nav"><button class="btn btn-g" id="pb" ${page===0?'disabled':''}>Назад</button>
      <button class="btn btn-p" id="pn">${page===l.pages.length-1?'К практике':'Дальше'}</button></div></article>`;
    if(pg.workshop)workshop(box,pg);
    box.querySelector('#pp')?.addEventListener('click',()=>playSeq(pg.play,430,.6));
    box.querySelector('#pb')?.addEventListener('click',()=>{ if(page>0){page--;drawLesson();} });
    box.querySelector('#pn')?.addEventListener('click',()=>{if(pg.quiz&&!p.pages[page]&&!box.querySelector('.lab[data-solved]'))return toast('Выбери верный ответ под клавиатурой.','err'); p.pages[page]=true; save(); page++; drawLesson(); });
    return;
  }
  drawChecks(box);
}
function drawChecks(box){
  const l=lesson, p=S.lessonChecks[l.id];
  if(l.id===50&&Object.values(S.studies||{}).some(s=>s.concert>=80))p.checks[l.checks.length-1]=true;
  const current=l.checks.findIndex((_,j)=>!p.checks[j]);
  let h=`<article class="les-page"><h3>${current<0?'Все задания выполнены':esc(l.checks[current].prompt)}</h3><div role="status" class="progressHint">${current<0?'Можно завершить урок':('Задание '+(current+1)+' из '+l.checks.length+' · '+esc(l.checks[current].help||''))}</div>
    <p>Можно играть на экране или включить микрофон для своего инструмента.</p>
    <div class="listen"><button class="btn btn-g" data-mic>${mic?.on?'Выключить микрофон':'Включить микрофон'}</button><span data-listening></span></div>
      <div class="modal-piano-wrap"><div class="modal-piano-title">Клавиатура урока</div>
      <div class="piano-shell modal-piano-shell"><div class="piano-top"></div>
      <div class="piano-keys-big" id="lessonKeys"></div><div class="piano-bottom"></div></div>
      <div class="modal-piano-hint">ЛКМ — нота · <b>Ctrl + ЛКМ</b> — аккорд</div></div>`;
  l.checks.forEach((c,i)=>{
    const done=!!p.checks[i], act=!done&&i===l.checks.findIndex((_,j)=>!p.checks[j]);
    const exp=c.expected&&!c.ear?(Array.isArray(c.expected)?seqText(c.expected):short(toMidi(c.expected))):'';
    h+=`<div class="les-check" style="${act?'border-color:var(--amber)':''}">
      <div class="check-prompt">${done?'✓ ':''}${esc(c.prompt||'Задание')}</div>
      <div class="hint">${done?'Задание засчитано.':act?(esc(c.help||'')+(exp?` Ожидается: <b>${exp}</b>.`:'')):'Сначала выполни предыдущее.'}</div>
      ${act&&c.expected?`<div style="text-align:center;margin-top:10px"><button class="btn btn-g" data-l="${i}">▶ Послушать</button></div>`:''}
    </div>`;
  });
  const all=l.checks.every((_,i)=>p.checks[i]);
  h+=`<div class="les-nav"><button class="btn btn-g" id="bk">Назад к тексту</button>
    <button class="btn btn-p" id="fin" ${all?'':'disabled'}>${S.completedLessons[l.id]?'Урок пройден':'Завершить урок'}</button></div></article>`;
  box.innerHTML=h;
  if(l.checks[current]?.type==='performance'){
    const go=document.createElement('button');go.className='btn btn-p';go.textContent='Выбрать пьесу';
    go.onclick=()=>{close('lessonModal');view('songs')};box.querySelector('.progressHint').append(go);
  }
  mountMic(box);
  renderPiano(document.getElementById('lessonKeys'),48,83,false,true);
  box.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{
    const c=l.checks[+b.dataset.l], e=c.expected;
    const ns=(Array.isArray(e)?e:[e]).map(toMidi);
    if(c.ear){ns.forEach((m,i)=>setTimeout(()=>playNote(m,.45),i*550));return}
    c.type==='chord'?playChord(ns,1.2):playSeq(ns,470,.6);
  }));
  box.querySelector('#bk').addEventListener('click',()=>{ page=Math.max(0,l.pages.length-1); drawLesson(); });
  box.querySelector('#fin').addEventListener('click',finishLesson);
  l.seq=[]; l.chord=[]; l.beats=[];
}
function lessonInput(m){
  const l=lesson; if(!l)return;if(page<l.pages.length){document.getElementById('labKeys')?.onNote?.(m);return}
  const p=S.lessonChecks[l.id], i=l.checks.findIndex((_,j)=>!p.checks[j]);
  if(i<0) return;
  const c=l.checks[i], t=c.type||'note';
  p.tries[i]=(p.tries[i]||0)+1;

  if(t==='pulse'){
    const now=performance.now();
    const beats=l.beats??=[];
    if(beats.length && now-beats.at(-1)>2000)beats.length=0;
    beats.push(now);
    if(beats.length<4){toast('Удар '+beats.length+' из 4','ok',450);return;}
    const gaps=beats.slice(1).map((v,i)=>v-beats[i]);
    const avg=(beats[3]-beats[0])/3;
    l.beats=[];
    if(avg>=420&&avg<=1400&&gaps.every(d=>Math.abs(d-avg)<avg*.21)){
      S.rhythmPasses++;okCheck(i,12);
    }else toast('Попробуй ровнее. Между ударами прошло '+gaps.map(Math.round).join(' / ')+' мс.','err');
    return;
  }
  if(t==='any'){ okCheck(i,c.xp||5); return; }
  if(t==='note'){
    const e=toMidi(c.expected);
    if(m===e){ mark(m,'ok'); okCheck(i,c.xp||8); }
    else { mark(m,'bad'); toast(`Это ${short(m)}. Нужна ${full(e)}.`,'err'); }
    return;
  }
  if(t==='sequence'){
    const e=c.expected.map(toMidi); l.seq=l.seq||[];
    if(m===e[l.seq.length]){
      l.seq.push(m); mark(m,'ok'); toast(`${l.seq.length}/${e.length}`,'ok',800);
      if(l.seq.length===e.length) okCheck(i,c.xp||12);
    } else { mark(m,'bad'); toast(c.ear?'Послушай ещё раз и начни с первой ноты.':`Нужна ${full(e[l.seq.length])}. Начни фразу заново.`,'err'); l.seq=[]; }
    return;
  }
  if(t==='chord'){
    const e=c.expected.map(toMidi); l.chord=l.chord||[];
    if(e.includes(m)&&!l.chord.includes(m)){
      l.chord.push(m); mark(m,'ok'); toast(`${l.chord.length}/${e.length}`,'ok',800);
      if(l.chord.length===e.length){ S.correctChords++; okCheck(i,c.xp||14); }
    } else if(!e.includes(m)){ mark(m,'bad'); toast(`${short(m)} не входит в аккорд.`,'err'); }
  }
}
function okCheck(i,xp){
  const l=lesson, p=S.lessonChecks[l.id];
  p.checks[i]=true; if((p.tries[i]||1)===1) S.firstTryWins++;
  l.seq=[]; l.chord=[];
  task(xp); toast('Задание засчитано.','ok'); drawLesson();
}
function finishLesson(){
  const l=lesson, p=S.lessonChecks[l.id];
  if(!l.pages.every((_,i)=>p.pages[i])||!l.checks.every((_,i)=>p.checks[i])) return toast('Пройди все страницы и задания.','err');
  if(!S.completedLessons[l.id]){ S.completedLessons[l.id]=true; addXP(l.xp||30,'Урок '+l.id); announceUnlock(l.id); }
  save(); ach(); close('lessonModal'); lesson=null; renderCourse();
}

/* =========================================================
   ПЕСНИ
   ========================================================= */
function songs(){ return (window.SONGS&&window.SONGS.length)?window.SONGS:[]; }
function initSongs(){
  const uploader=document.getElementById('midiFile');
  uploader.onchange=async()=>{
    const file=uploader.files[0];if(!file)return;
    const status=document.getElementById('fileStatus');
    try{
      if(file.size>5000000)throw Error('Выбери файл до 5 МБ.');
      const bytes=await file.arrayBuffer();
      const {stages,tempo}=readStudyMidi(bytes);
      const digest=await crypto.subtle.digest('SHA-256',bytes);
      const id='local-'+Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('');
      const item={id,title:file.name.replace(/\.midi?$/i,''),artist:'Мой MIDI',tempo,genre:'custom',difficulty:2,local:stages};
      window.SONGS=[item,...songs().filter(x=>x.id!==id)];
      status.textContent='Готово. Фраз в файле — '+(stages.length-1);
      renderSongs();openSong(id);
    }catch(error){status.textContent=error.message}
    finally{uploader.value=''}
  };
  ui.filters?.addEventListener('click',e=>{ const b=e.target.closest('[data-f]'); if(!b) return;
    ui.filters.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b)); renderSongs(); });
  ui.diffs?.addEventListener('click',e=>{ const b=e.target.closest('[data-d]'); if(!b) return;
    ui.diffs.querySelectorAll('[data-d]').forEach(x=>x.classList.toggle('on',x===b)); renderSongs(); });
  ui.search?.addEventListener('input',renderSongs);
  renderSongs();
}
function artwork(piece){
  const n=Array.from(String(piece.id)).reduce((a,c)=>a+c.charCodeAt(0),0);
  const fill='#ffedbd',ink='#051d2b',x=75+n%210;
  const count=(size,fn)=>Array.from({length:size},(_,i)=>fn(i)).join('');
  const circle=(cx,cy,r,color,alpha=1)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" opacity="${alpha}"/>`;
  const line=(d,opacity=.75,color=fill)=>`<path d="${d}" stroke="${color}" stroke-width="1" fill="none" opacity="${opacity}"/>`;
  const stars=count(36,j=>circle((n+j*119)%413,(n+j*421)%72,j%3===0?1.4:.75,'#fffdf3',.78));
  const genre=piece.genre;
  let scene=stars+circle(x,47,28,fill,.96);
  if(genre==='classic'){
    scene=count(18,j=>line(`M0 ${100-j*5} Q${x} ${-130+12*j} 420 ${125-6*j}`,.47));
    scene+=circle(x,58,40,ink,.68)+circle(x,58,30,fill)+circle(x,58,6,ink);
  }else if(genre==='jazz'||genre==='dance'||genre==='pop'){
    scene=count(45,j=>line('M'+(j*10)+' 0v110',.12));
    scene+=count(4,i=>`<g transform="translate(${x-70+60*i} ${48+Math.sin(n+i)*33}) rotate(-28)">${circle(0,0,44,i%2?ink:'#ba7151')}${count(8,j=>`<circle r="${20+j*3}" stroke="#fff4" stroke-width=".6" fill="none"/>`)}${circle(0,0,15,fill)}${circle(0,0,4,ink)}</g>`);
  }else if(String(piece.artist).includes('Minecraft')){
    scene+=count(3,j=>count(27,i=>`<rect x="${i*16}" y="${40+22*j+Math.round(Math.cos(i*.51+n+j)*2)*9}" width="17" height="120" fill="${['#a8c9a8','#497c75','#123537'][j]}"/>`));
  }else if(String(piece.artist).includes('Undertale')||genre==='anime'){
    scene+=count(2,j=>count(32,i=>`<g transform="translate(${14*i} ${50+30*j+Math.cos(i*13.4+n+j)*24})"><rect width="17" height="110" fill="${j?ink:'#252737'}"/>${count(3,l=>`<rect x="4" y="${6+l*7}" width="4" height="3" fill="${(l+i)%2?fill:'#b384af'}"/>`)}</g>`));
  }else if(genre==='ambient'||genre==='films'){
    scene+=count(14,j=>line(`M0 ${65+j*4} Q105 ${30+j*7} 210 ${68+j*4} T420 ${65+j*4}`,.65));
  }else{
    const ridge=j=>count(28,i=>[i*16,50+15*j+Math.sin(i*.67+n+j)*10+Math.sin(i*2.35+n)*5].join(',')+' ');
    scene+=count(4,i=>`<polygon points="0,110 ${ridge(i)}420,110" fill="${i===0?'#eadfc3':ink}" opacity="${.29+i*.15}"/>`);
    if(genre==='games')scene+=count(12,i=>`<path transform="translate(${40*i+9} 110) scale(${.5+.25*Math.sin(i*3+n)})" fill="${ink}" d="M-25 0L-10 -25H-17L-6 -44H-11L0 -66 11 -44H6L17 -25H10L25 0Z"/>`);
  }
  return `<svg viewBox="0 0 420 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scene}</svg>`;
}
function renderSongs(){
  if(!ui.grid) return;
  const f=ui.filters?.querySelector('.on')?.dataset.f||'all';
  const d=ui.diffs?.querySelector('.on')?.dataset.d||'all';
  ui.filters?.querySelectorAll('[data-f^="g:"]').forEach(el=>{
    el.hidden=!songs().some(s=>'g:'+s.genre===el.dataset.f);
  });
  const q=(ui.search?.value||'').trim().toLowerCase();
  const list=songs().filter(s=>{
    if(f.startsWith('g:')&&s.genre!==f.slice(2)) return false;
    if(d!=='all'&&String(s.difficulty)!==d) return false;
    if(q&&!`${s.title} ${s.artist} ${(s.tags||[]).join(' ')}`.toLowerCase().includes(q)) return false;
    return true;
  });
  ui.grid.innerHTML=list.length?list.map(s=>{
    const done=!!S.completedSongs[s.id];
    return `<article role="button" tabindex="0" class="song" data-s="${esc(s.id)}">
      <div class="song-top" style="--art:${s.color||'#425765'}">${artwork(s)}<div class="cover" style="background:${s.color||'#f1e5cb'}">${s.icon||'♫'}</div>
      <span class="diff d-${s.difficulty||1}">${diffName(s.difficulty||1)}</span></div>
      <div><h3>${done?'✓ ':''}${esc(s.title)}</h3><div class="artist">${esc(s.artist||'')}</div></div>
      <div class="song-foot"><span class="g-badge">${genreName(s.genre)}</span><span>${s.key||''}</span>
      <span>${s.study?(s.id==='satie-theme'?'Тема · 20 тактов':Math.max(...s.study.at(-1)[4])+' такт.'):s.versions?'фрагмент + полная':'разбор'}</span></div></article>`;
  }).join(''):'<p style="color:var(--muted)">Ничего не найдено.</p>';
  ui.grid.querySelectorAll('[data-s]').forEach(c=>{c.onclick=()=>openSong(c.dataset.s);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click()}}});
}
function diffName(d){ return ['','Новичок','Лёгкая','Средняя','Сложная','Виртуоз'][d]||'Новичок'; }
function genreName(g){ return {ambient:'Эмбиент',jazz:'Джаз и блюз',dance:'Танцы',games:'Игры',anime:'Аниме',films:'Фильмы',pop:'Поп',classic:'Классика',folk:'Народные',kids:'Детские'}[g]||'Разное'; }

function openSong(id){
  const s=songs().find(x=>x.id===id); if(!s) return;
  song=s; lesson=null; songVariant='part';
  if(!S.songChecks[s.id]) S.songChecks[s.id]={part:{stepsDone:{}},full:{stepsDone:{}}};
  if(!S.songChecks[s.id].part) S.songChecks[s.id]={part:{stepsDone:{}},full:{stepsDone:{}}};
  open('songModal');
  if(s.study||s.local)launchCoach(s,s.study||s.local);else drawSong();
}
function launchCoach(item,stages){
  coach?.stop();
  S.studies??={};
  const progress=S.studies[item.id]??={part:0,best:{},passed:{}};
  coach=pianoCoach({sheet:ui.sSheet,item,stages,saveProgress:save,progress,render:renderPiano,play:playNote,light:flashAll,label:short,
    microphone:()=>mic?.on,bindMic:mountMic,close:()=>{close('songModal');renderSongs()},
    complete:()=>{
      if((item.study||item.local) && !S.completedSongs[item.id]){
        S.completedSongs[item.id]=true;S.fullVersionsDone++;task(100);renderSongs();
      }
    }});
}
function variants(s){
  if(s.versions) return s.versions;
  return { part:{ label:'Разбор', steps:s.steps||[] }, full:null };
}
function drawSong(){
  const s=song, V=variants(s), v=V[songVariant]||V.part;
  const prog=S.songChecks[s.id][songVariant]||(S.songChecks[s.id][songVariant]={stepsDone:{}});
  const steps=v?.steps||[];
  const done=steps.filter((_,i)=>prog.stepsDone[i]).length;
  const pct=steps.length?Math.round(done/steps.length*100):0;
  const all=steps.length&&steps.every((_,i)=>prog.stepsDone[i]);
  const learned=!!prog.finished;

  const video=s.yt?`<div class="vframe"><iframe src="https://www.youtube.com/embed/${esc(s.yt)}?rel=0" title="${esc(s.title)}" allow="encrypted-media;picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
     :'';

  const tabs=V.full?`<div class="seg" style="margin-bottom:14px">
      <button class="seg-b ${songVariant==='part'?'on':''}" data-v="part">Фрагмент · ${V.part.steps.length} шагов</button>
      <button class="seg-b ${songVariant==='full'?'on':''}" data-v="full">Полная версия · ${V.full.steps.length} шагов</button>
    </div>`:'';

  let list='';
  steps.forEach((st,i)=>{
    const d=!!prog.stepsDone[i], act=!d&&i===steps.findIndex((_,j)=>!prog.stepsDone[j]);
    const c=st.check;
    let inner='';
    if(c&&!d){
      const exp=Array.isArray(c.expected)?seqText(c.expected):short(toMidi(c.expected));
      inner=`<div class="les-check" style="margin-top:10px;${act?'border-color:var(--amber)':''}">
        <div class="check-prompt">${esc(c.prompt||'Сыграй фрагмент')}</div>
        <div class="hint">${act?`Ожидается: <b>${exp}</b>`:'Сначала закончи предыдущий шаг.'}</div>
        ${act?`<div style="text-align:center;margin-top:10px"><button class="btn btn-g" data-play="${i}">▶ Послушать этот фрагмент</button></div>`:''}
      </div>`;
    }
    list+=`<div class="song-step" style="${act?'background:#fbf3e1;border-radius:12px;padding:14px':''}">
      <div style="flex:1"><b>${d?'✓ ':''}${esc(st.title)}</b><p>${esc(st.text||'')}</p>${inner}
      ${!c&&!d&&act?`<div style="margin-top:10px"><button class="btn btn-p" data-done="${i}">Перейти дальше</button></div>`:''}</div></div>`;
  });

  ui.sSheet.innerHTML=`<div class="sheet-head"><div>
      <div class="sheet-kicker">${genreName(s.genre)} · ${diffName(s.difficulty)} · ${esc(s.key||'')}${s.tempo?' · '+s.tempo+' BPM':''}</div>
      <h2>${esc(s.title)}</h2><div style="color:var(--muted);font-size:.9rem;margin-top:4px">${esc(s.artist||'')}</div></div>
      <button class="close-x" data-x>✕</button></div>
    <div class="sheet-body">${tabs}
      <button class="btn btn-p" id="train">Разучить по фразам →</button>
      ${video?'<details><summary>Посмотреть видеоразбор</summary>'+video+'</details>':''}
      <div class="les-progress"><div style="width:${pct}%"></div></div>
      <p style="color:var(--muted);font-size:.9rem;margin:10px 0 14px">Пройдено: <b>${done}/${steps.length}</b>${v?.note?' · '+esc(v.note):''}</p>
      <div class="listen"><button class="btn btn-g" data-mic>${mic?.on?'Выключить микрофон':'Включить микрофон'}</button><span data-listening></span></div>
      <div class="modal-piano-wrap"><div class="modal-piano-title">Клавиатура песни</div><div id="phrase" aria-live="polite"></div>
        <div class="listen" id="rehearse" hidden>
          <label>Скорость примера <select id="rate"><option value="0.5">50%</option><option value="0.75">75%</option><option value="1">100%</option></select></label>
          <button class="btn btn-g" id="restartPhrase">Сначала</button>
        </div>
        <div class="piano-shell modal-piano-shell"><div class="piano-top"></div>
        <div class="piano-keys-big" id="songKeys"></div><div class="piano-bottom"></div></div>
        <div class="modal-piano-hint">ЛКМ — нота · <b>Ctrl + ЛКМ</b> — аккорд</div></div>
      <div class="song-steps">${list}</div>
      <div class="les-nav"><button class="btn btn-g" data-x>Закрыть</button>
      <button class="btn btn-p" id="fs" ${all&&!learned?'':'disabled'}>${learned?'Готово':songVariant==='part'&&V.full?'К полной версии':'Отметить выученной'}</button></div></div>`;

  const drills=steps.filter(step=>step.check?.expected!=null).map(step=>{
    const c=step.check;
    const notes=[].concat(c.expected).map(toMidi);
    return [step.title,step.text||c.prompt,c.type==='chord'?[notes]:notes.map(n=>[n])];
  }).filter(stage=>stage[2].length);
  const train=ui.sSheet.querySelector('#train');
  train.hidden=!drills.length;
  train.onclick=()=>launchCoach({...s,id:s.id+'-'+songVariant},drills);
  mountMic(ui.sSheet);
  const rate=ui.sSheet.querySelector('#rate');
  rate.value=String(phraseSpeed);
  rate.onchange=()=>phraseSpeed=Number(rate.value);
  ui.sSheet.querySelector('#restartPhrase').onclick=()=>{s.seq=[];s.chord=[];showPhrase();};
  renderPiano(document.getElementById('songKeys'),48,83,false,true);
  ui.sSheet.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>{close('songModal');song=null;}));
  ui.sSheet.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>{ songVariant=b.dataset.v; drawSong(); }));
  ui.sSheet.querySelectorAll('[data-done]').forEach(b=>b.addEventListener('click',()=>{ prog.stepsDone[+b.dataset.done]=true; save(); drawSong(); }));
  ui.sSheet.querySelectorAll('[data-play]').forEach(b=>b.addEventListener('click',()=>{
    const c=steps[+b.dataset.play].check, e=c.expected;
    const ns=(Array.isArray(e)?e:[e]).map(toMidi);
    c.type==='chord'?playChord(ns,1.3):playSeq(ns, (c.gap||430)/phraseSpeed, .62);
  }));
  ui.sSheet.querySelector('#fs')?.addEventListener('click',finishSong);
  s.seq=[]; s.chord=[];
  showPhrase();
}
function showPhrase(){
  const target=document.getElementById('phrase');
  if(!target || !song) return;
  const variantsForSong=variants(song);
  const steps=(variantsForSong[songVariant]||variantsForSong.part).steps;
  const progress=S.songChecks[song.id][songVariant];
  const check=steps.find((_,i)=>!progress.stepsDone[i])?.check;
  if(!check) return;
  const notes=[].concat(check.expected).map(toMidi);
  const chord=check.type==='chord';
  document.getElementById('rehearse').hidden=notes.length<2;
  document.getElementById('rate').disabled=chord;
  const position=song.seq.length;
  target.replaceChildren();
  document.querySelectorAll('#songKeys .nextKey').forEach(k=>k.classList.remove('nextKey'));
  notes.forEach((m,i)=>{
    const done=chord?song.chord.includes(m):i<position;
    const current=!done && (chord||i===position);
    const chip=document.createElement('span');
    chip.className=done?'passed':current?'current':'';
    chip.textContent=short(m);
    target.append(chip);
    if(current){
      const key=document.querySelector('#songKeys [data-midi="'+m+'"]');
      key?.classList.add('nextKey');
      if(key && !chord) key.closest('.modal-piano-wrap').scrollLeft=key.offsetLeft-key.closest('.modal-piano-wrap').clientWidth/2;
    }
  });
  const active=target.querySelector('.current');
  if(active) target.scrollLeft=active.offsetLeft-target.clientWidth/3;
}
function songInput(m){
  const s=song; if(!s) return;
  const V=variants(s), v=V[songVariant]||V.part, steps=v?.steps||[];
  const prog=S.songChecks[s.id][songVariant];
  const i=steps.findIndex((_,j)=>!prog.stepsDone[j]); if(i<0) return;
  const c=steps[i].check; if(!c) return;
  const t=c.type||'note';

  if(t==='note'){
    const e=toMidi(c.expected);
    if(m===e){ mark(m,'ok'); prog.stepsDone[i]=true; task(c.xp||8); toast('Шаг пройден.','ok'); save(); drawSong(); }
    else { mark(m,'bad'); toast(`Нужна ${full(e)}, прозвучала ${short(m)}.`,'err'); }
    return;
  }
  if(t==='chord'){
    const e=c.expected.map(toMidi); s.chord=s.chord||[];
    if(e.includes(m)&&!s.chord.includes(m)){
      s.chord.push(m); mark(m,'ok'); toast(`${s.chord.length}/${e.length}`,'ok',800);
      if(s.chord.length===e.length){ s.chord=[]; prog.stepsDone[i]=true; S.correctChords++; task(c.xp||14); toast('Аккорд верный.','ok'); save(); drawSong(); }
    } else if(!e.includes(m)){ mark(m,'bad'); toast(`${short(m)} не входит в аккорд.`,'err'); }
    return;
  }
  const e=c.expected.map(toMidi); s.seq=s.seq||[];
  if(m===e[s.seq.length]){
    s.seq.push(m); mark(m,'ok');
    if(e.length>6) toast(`${s.seq.length}/${e.length}`,'ok',600);
    if(s.seq.length===e.length){ s.seq=[]; prog.stepsDone[i]=true; task(c.xp||16); toast('Фраза сыграна верно.','ok'); save(); drawSong(); }
  } else { mark(m,'bad'); toast(`Нужна ${full(e[s.seq.length])}. Попробуй ещё раз.`,'err'); }
}
function finishSong(){
  const s=song, V=variants(s), v=V[songVariant]||V.part;
  const prog=S.songChecks[s.id][songVariant];
  if(!v.steps.every((_,i)=>prog.stepsDone[i])) return toast('Сначала пройди все шаги.','err');
  if(prog.finished) return;
  prog.finished=true;
  if(songVariant==='full') S.fullVersionsDone++;
  if(songVariant==='part' && V.full){
    save(); songVariant='full'; drawSong(); return;
  }
  if(!S.completedSongs[s.id]){ S.completedSongs[s.id]=true; addXP(songVariant==='full'?120:60,'Песня: '+s.title); }
  save(); ach(); close('songModal'); song=null; renderSongs();
}

/* =========================================================
   ДОСТИЖЕНИЯ, КАЛЕНДАРЬ, ЭКСПОРТ
   ========================================================= */
function renderAch(){
  if(!ui.ach) return;
  const u=ACHIEVEMENTS.filter(a=>S.achievements[a.id]).length;
  ui.ach.innerHTML=`<div style="grid-column:1/-1;color:var(--muted);font-size:.9rem;margin-bottom:4px">Открыто ${u} из ${ACHIEVEMENTS.length}</div>`+
    ACHIEVEMENTS.map(a=>{ const ok=!!S.achievements[a.id];
      return `<div class="ach ${ok?'unl':'lock'}"><div class="badge">${ok?a.icon:'🔒'}</div>
      <div><h4>${esc(a.title)}</h4><p>${esc(a.text)}</p></div></div>`; }).join('');
}
function ach(notify=true){
  let ch=false;
  ACHIEVEMENTS.forEach(a=>{ if(S.achievements[a.id]) return;
    let ok=false; try{ ok=a.c(S); }catch{}
    if(ok){ S.achievements[a.id]=Date.now(); ch=true; if(notify) toast('Достижение: '+a.title,'ok',3600); } });
  if(ch){ save(); renderAch(); }
}
function initCal(){
  ui.calPrev?.addEventListener('click',()=>{ calDate.setMonth(calDate.getMonth()-1); renderCal(); });
  ui.calNext?.addEventListener('click',()=>{ calDate.setMonth(calDate.getMonth()+1); renderCal(); });
}
function renderCal(){
  if(!ui.cal) return;
  const M=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  const y=calDate.getFullYear(), m=calDate.getMonth();
  ui.calTitle.textContent=`${M[m]} ${y}`;
  const start=(new Date(y,m,1).getDay()+6)%7, days=new Date(y,m+1,0).getDate(), tk=iso();
  let h=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>`<div class="cal-dow">${d}</div>`).join('');
  for(let i=0;i<start;i++) h+='<div class="cal-cell empty"></div>';
  for(let d=1;d<=days;d++){
    const k=iso(new Date(y,m,d)), v=S.days[k], on=v&&(v.visits||v.tasks||v.xp);
    h+=`<div class="cal-cell ${on?'on':''} ${k===tk?'today':''}" title="${on?`${v.tasks||0} заданий · ${v.xp||0} XP`:'Нет занятий'}">${d}</div>`;
  }
  ui.cal.innerHTML=h;
  const st=streak(); ui.fNow.textContent=st.current; ui.fBest.textContent=st.best; ui.fTotal.textContent=st.total;
}
function initIO(){
  ui.exp?.addEventListener('click',()=>{
    S.exported=true; save();
    const b=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=`piano-progress-${iso()}.json`; a.click();
    URL.revokeObjectURL(a.href); ach(); toast('Прогресс сохранён в файл.','ok');
  });
  ui.imp?.addEventListener('change',e=>{
    const f=e.target.files?.[0]; if(!f) return;
    const r=new FileReader();
    r.onload=()=>{ try{ S=merge(blank(),JSON.parse(r.result)); save(); refresh(); renderCourse(); renderSongs(); renderAch(); toast('Прогресс загружен.','ok'); }
      catch{ toast('Файл повреждён.','err'); } };
    r.readAsText(f); e.target.value='';
  });
}

/* =========================================================
   МОДАЛКИ, ТОСТЫ, УТИЛИТЫ
   ========================================================= */
function open(id){
  const m=document.getElementById(id); if(!m) return;
  m.classList.add('on'); document.body.style.overflow='hidden';
  if(!m.dataset.b){ m.dataset.b='1'; m.addEventListener('click',e=>{ if(e.target===m) close(id); }); }
}
function close(id){
  const m=document.getElementById(id); if(!m) return;
  m.classList.remove('on'); document.body.style.overflow='';
  if((id==='lessonModal'&&lesson || id==='songModal'&&song) && mic?.on) stopMic();
  if(id==='lessonModal') lesson=null;
  if(id==='songModal'){coach?.stop();coach=null;song=null;}
}
function toast(msg,kind='',ms=2300){
  const box=document.getElementById('toasts'); if(!box) return;
  const t=document.createElement('div'); t.className='toast '+kind; t.innerHTML=msg;
  box.appendChild(t);
  setTimeout(()=>{ t.style.opacity='0'; t.style.transition='opacity .3s'; setTimeout(()=>t.remove(),300); },ms);
}
function esc(s){ return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

window.PL={ closeModal:close, openModal:open, showView:view, playNote, get state(){return S;} };

})();
