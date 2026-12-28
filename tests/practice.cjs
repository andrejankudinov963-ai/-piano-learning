const assert=require('node:assert/strict'), fs=require('fs');
global.window=global;global.addEventListener=()=>{};
global.document={addEventListener,querySelector:()=>null,getElementById:()=>null,createElement:()=>({dataset:{},style:{},setAttribute(){},addEventListener(k,f){this[k]=f}})};
global.requestAnimationFrame=()=>{};
require(process.cwd()+'/lessons.js')
require(process.cwd()+'/academy.js')
eval(fs.readFileSync('app.js','utf8').replace('window.PL=',`
let tones=[];
let param={setValueAtTime(){},exponentialRampToValueAtTime(){}};
ac={sampleRate:48000,currentTime:0,destination:{},createGain:()=>({gain:param,connect(){}}),createBiquadFilter:()=>({frequency:param,connect(){}}),createOscillator:()=>({frequency:{setValueAtTime:f=>tones.push(f)},start(){},stop(){},connect(){}})};
task=toast=flashAll=drawSong=mark=practiceInput=micStatus=ach=close=renderSongs=addXP=()=>{};
let keys=[];ui.hero={appendChild:k=>keys.push(k)};
heroPiano=()=>renderPiano(ui.hero,60,83,true,true);heroPiano();
assert.equal(keys.length,24);
for(let k of keys){
 tones=[];k.pointerdown({button:0,preventDefault(){}});
 assert.equal(tones.length,8);assert.equal(tones[0],freq(+k.dataset.midi));
}
console.log('24 keys including',keys.slice(-3).map(k=>k.dataset.midi));
for(const sr of [44100,48000]){
 for(let m=48;m<84;m++){
 const a=Float32Array.from({length:4096},(_,i)=>.3*Math.sin(i*2*Math.PI*freq(m)/sr));
 assert.equal(Math.round(69+12*Math.log2(yin(a,sr).f/440)),m);
 }}
console.log('72 pitch tests passed');
let now=10000;global.performance={now:()=>now};listenAfter=0;
mic={on:true,buf:new Float32Array(8192),spec:new Float32Array(4096),an:{getFloatTimeDomainData(){},getFloatFrequencyData(){}}};
mic.spec.fill(-100);let frames=()=>{for(let i=0;i<20;i++){now+=34;loop()}};
let sound=()=>mic.buf.forEach((v,i,a)=>a[i]=.2*Math.sin(i*2*Math.PI*440/48000));
tones=[];sound();frames();assert.equal(S.micDetected,1);assert.equal(tones.length,0);
mic.buf.fill(0);frames();sound();frames();assert.equal(S.micDetected,2);
for(let m of [60,64,67])mic.spec[Math.round(freq(m)*8192/48000)]=-24;
assert.deepEqual(detectChord(),[60,64,67]);console.log('hold, release, feedback and triad passed');
song={id:'demo',versions:{part:{steps:[{check:{type:'sequence',expected:[60,62,64]}}]},full:{steps:[{check:{type:'chord',expected:[60,64,67]}}]}},seq:[],chord:[]};
window.SONGS=[song];S.songChecks.demo={part:{stepsDone:{}},full:{stepsDone:{}}};
[60,65,62,64].forEach(songInput);assert.equal(songStepCount(),1);finishSong();assert.equal(songVariant,'full');assert(!S.completedSongs.demo);
[60,64,67].forEach(songInput);assert.equal(songStepCount(),2);finishSong();assert(S.completedSongs.demo);
console.log('song passed');
for(const l of lessons())for(const c of l.checks)for(const n of [].concat(c.expected||[])) assert(toMidi(n)>=48&&toMidi(n)<=83,n);
drawLesson=()=>{};lesson=lessons().find(l=>l.id===15);page=lesson.pages.length;S.lessonChecks[15]={checks:{},tries:{}};
for(const t of [0,450,1800,2300]){now=t;lessonInput(60)}assert(!S.lessonChecks[15].checks[0]);
for(const t of [3000,3800,4600,5400]){now=t;lessonInput(60)}assert(S.lessonChecks[15].checks[0]);
console.log(lessons().length,'lessons checked');
window.PL=`))
assert.equal(LESSONS.length,50);
LESSONS.forEach((l,i)=>{
 assert.equal(l.id,i+1);
 assert(l.pages.some(x=>x.workshop),l.title);
 for(const pg of l.pages)if(pg.workshop){
  const [,ns,,opts,index]=pg.workshop;
  assert(opts[index]&&ns.length);
  for(const m of ns)assert(Number.isInteger(m)&&m>=48&&m<=83,l.title);
 }
});
