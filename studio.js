window.SONGS=[...window.studies,...(window.SONGS||[]).filter(s=>!window.studies.some(t=>s.id===t.id || (s.title?.includes('Stardew Valley Overture')&&t.id==='stoh-68-v1')))];

function coachEvents(stage,hand,score){
  return stage[2].map((pair,i)=>{
    const notes=[];
    pair.forEach((value,j)=>{
      if(score && hand!=='both' && (hand==='left')!==(j===0))return;
      [].concat(value).forEach((m,k)=>{
        if(m==null||notes.some(n=>n.m===m))return;
        const length=stage[5]?.[i]?.[j]?.[k]??Math.min(1,(stage[3]?.[i+1]??i+1)-(stage[3]?.[i]??i));
        notes.push({m,length:Math.max(.12,length),left:score&&j===0});
      });
    });
    return {beat:stage[3]?.[i]??i,bar:stage[4]?.[i]??1,notes};
  }).filter(e=>e.notes.length);
}
function pianoCoach({sheet,item,stages,saveProgress,progress,render,play,light,label,microphone,bindMic,close,complete}){
  let part=Math.max(0,Math.min(progress.part||0,stages.length-1)),hand=item.score&&stages[part][2][0][1].length?'right':'both',speed=75;
  let mode='learn',loop=false,frame=0,repeatTimer=0,stream='',paused=false,epoch=0,position=0;
  let events=[],idx=0,hits=0,miss=0,wrong=0,early=0,late=0,done=false,combo=new Set(),end=0,barStart=1,barEnd=1,fromBeat=0;
  let drawnAt=0,coords={},bars=[],lastKey=-1,lastStatus='',lastBeat=-1,from=0,to=0;
  const $=s=>sheet.querySelector(s),stage=()=>stages[part];
  const unit=()=>60000/Math.max(20,Math.min(260,Number(item.tempo)||80))*100/speed;
  const stamp=()=>part+'-'+hand+'-'+mode+'-'+barStart+'-'+barEnd;
  const windowMs=()=>Math.min(200,unit()*.22);
  function stop(){
    cancelAnimationFrame(frame);clearTimeout(repeatTimer);stream='';paused=false;
  }
  function status(msg){
    if(lastStatus!==msg){$('.cue').textContent=msg;lastStatus=msg}
  }
  function loadStage(){
    const st=stage();
    const raw=coachEvents(st,hand,item.score);
    if(!raw.length&&hand!=='both'){hand='both';loadStage();status('В этой партии пауза · включены обе руки');return}
    const times=st[3]||st[2].map((_,i)=>i);
    const allBars=st[4]||times.map(()=>1);
    const first=allBars.indexOf(barStart);
    let last=allBars.length-1;
    if(st[4] && (barStart!==Math.min(...allBars)||barEnd!==Math.max(...allBars))){
      last=first;
      while(last+1<allBars.length && allBars[last+1]>=barStart && allBars[last+1]<=barEnd)last++;
    }
    fromBeat=times[first]||0;
    end=(times[last+1]??st[6]??((times.at(-1)||0)+1))-fromBeat;
    events=raw.filter(e=>e.beat>=fromBeat && e.beat<end+fromBeat).map(e=>({...e,beat:e.beat-fromBeat}));
    if(!events.length&&hand!=='both'){hand='both';loadStage();status('В этой партии пауза · включены обе руки');return}
    if($('#hand'))$('#hand').value=hand;
    const pitches=events.flatMap(e=>e.notes.map(n=>n.m));
    from=Math.max(0,Math.floor(Math.min(...pitches)/12)*12);to=Math.min(131,Math.floor(Math.max(...pitches)/12)*12+11);
    if(to-from<23){if(from>=60)from-=12;else to+=12}
    const count=(to-from+1)/12*7;
    $('.coach-scroll').style.setProperty('--count',count);
    render($('#songKeys'),from,to,false,true);
    reset();
  }
  function measure(){
    const board=$('#songKeys'),r=board.getBoundingClientRect();
    coords={};
    board.querySelectorAll('button').forEach(k=>{
      const a=k.getBoundingClientRect();
      coords[k.dataset.midi]={x:(a.left-r.left+a.width/2)*board.offsetWidth/(r.width||1),k};
    });
  }
  function mount(){
    stop();lastStatus='';
    const st=stage(),nums=st[4]||[1];barStart=Math.min(...nums);barEnd=Math.max(...nums);
    sheet.innerHTML=`<div class="sheet-head"><div><div class="sheet-kicker">Студия · <span class="by"></span></div><h2></h2></div><button class="close-x" aria-label="Закрыть">✕</button></div>
    <div class="sheet-body coach">
      <div class="tools"><select aria-label="Раздел" id="sections"></select>
      ${item.score?'<select id="hand" aria-label="Партия"><option value="right">Правая рука</option><option value="left">Левая рука</option><option value="both">Обе руки</option></select>':''}
      <label>Темп <select aria-label="Скорость" id="speed"><option value="35">35%</option><option value="50">50%</option><option value="75">75%</option><option value="90">90%</option><option value="100">100%</option></select></label>
      <button id="whole">Целиком</button>
      ${item.score?'<details class="rangePick"><summary>Выбрать такты</summary><label>От <select id="lo"></select></label> <label>до <select id="hi"></select></label></details>':''}</div>
      <p class="tip"></p>
      <div class="tools modes"><button id="listenDemo">▶ Пример</button><button data-mode="learn">По шагам</button><button data-mode="time">В ритме</button><button data-mode="blind">По памяти</button><button id="repeat" aria-pressed="false">↻ Повтор</button>
      <button data-mic>${microphone()?'Выключить микрофон':'Включить микрофон'}</button><span data-listening></span></div>
      <div class="readout"><strong role="status" class="cue"></strong><small></small></div>
      <div class="coach-scroll"><div class="roll"></div><div class="piano-keys-big" id="songKeys"></div></div>
      <progress class="track" max="1" value="0"></progress>
      <div class="tools"><button id="startTime">Начать</button><button id="retry">Сначала</button><button id="nextSection">Дальше →</button><span class="result"></span></div>
      <p class="explain"></p><p class="credit"></p></div>`;
    $('.by').textContent=item.artist||'Мой MIDI';
    $('.sheet-head h2').textContent=item.title;
    $('.tip').textContent=st[1]||'Начни с медленного темпа.';
    $('.credit').textContent=item.credit||'В этом режиме проверяется момент нажатия. Педаль и длина удержания не оцениваются.';
    if(item.source){
      const a=document.createElement('a');a.textContent=' Источник ↗';a.href=item.source;a.target='_blank';a.rel='noopener';$('.credit').append(a);
    }
    const change=i=>{progress.part=part=i;saveProgress();mount()};
    stages.forEach((s,i)=>$('#sections').add(new Option(s[0],i)));
    $('#sections').value=part;$('#sections').onchange=e=>change(+e.target.value);
    $('#whole').hidden=!item.score&&!item.local;$('#whole').onclick=()=>change(stages.length-1);
    if(item.score){
      $('#hand').value=hand;$('#hand').onchange=e=>{hand=e.target.value;loadStage()};
      for(let n=barStart;n<=barEnd;n++)for(const id of ['#lo','#hi'])$(id).add(new Option(n,n));
      $('#hi').value=barEnd;
      $('#lo').onchange=()=>{barStart=+$('#lo').value;barEnd=Math.max(barStart,barEnd);$('#hi').value=barEnd;loadStage()};
      $('#hi').onchange=()=>{barEnd=+$('#hi').value;barStart=Math.min(barEnd,barStart);$('#lo').value=barStart;loadStage()};
    }
    $('#nextSection').textContent=part+1<stages.length?'Следующий раздел →':'К песням';
    $('#nextSection').onclick=()=>part+1<stages.length?change(part+1):close();
    $('#speed').value=speed;$('#speed').onchange=e=>{speed=+e.target.value;reset()};
    $('.close-x').onclick=close;
    sheet.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;reset()});
    $('#repeat').setAttribute('aria-pressed',loop);
    $('#repeat').onclick=e=>{loop=!loop;e.target.setAttribute('aria-pressed',loop)};
    $('#retry').onclick=()=>reset();
    $('#listenDemo').onclick=()=>stream==='demo'?reset():begin('demo');
    $('#startTime').onclick=()=>{
      if(!stream)return begin('time');
      if(paused){epoch=performance.now()-position*unit();paused=false;tick()}
      else {paused=true;cancelAnimationFrame(frame);status('Пауза')}
      $('#startTime').textContent=paused?'Продолжить':'Пауза';
    };
    bindMic(sheet);sheet.scrollTop=0;loadStage();
  }
  function reset(){
    stop();idx=hits=miss=wrong=early=late=0;done=false;combo.clear();lastKey=-1;lastBeat=-1;position=0;
    $('#listenDemo').textContent='▶ Пример';$('#startTime').hidden=mode!=='time';$('#startTime').textContent='Начать';
    sheet.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
    const best=progress.best[stamp()];
    $('.result').textContent=best==null?'':'Рекорд · '+best+'%';
    $('.explain').textContent=({learn:'Игра останавливается на каждой группе нот. Синие — левая рука, золотые — правая. Собери созвучие по одной клавише или вместе.',time:'Нажми «Начать». После отсчёта играй, когда нижний край полоски коснётся линии. Ошибки не останавливают музыку.',blind:!item.score?'Сыграй без подсветки. Для зачёта пройди '+(item.local?'весь файл':'все разделы')+' без ошибок.':'Сыграй без подсветки. Для зачёта пьесы выбери «Целиком» и «Обе руки» и пройди её без ошибок.'})[mode];
    measure();paint(events[0]?.beat||0,true);
  }
  function paint(beat,redraw=false){
    const roll=$('.roll'),event=events[idx],hide=mode==='blind'&&stream!=='demo';
    const moving=!!stream,now=moving?beat:event?.beat||0;
    const step=mode==='learn'&&!moving;
    const tempo=Math.round(60000/unit());
    const range=Math.max(2.5,Math.min(5,3500/unit()));
    const scale=roll.clientHeight/range;
    const focus=event?.notes.find(n=>!combo.has(n.m));
    if(lastKey!==idx||redraw||now-drawnAt>=4){
      drawnAt=now;
      lastKey=idx;
      for(const {k} of Object.values(coords))k.classList.remove('nextKey');
      if(event&&!hide){
        for(const n of event.notes)if(!combo.has(n.m)&&step)coords[n.m]?.k.classList.add('nextKey');
        const scroll=$('.coach-scroll'),x=coords[focus?.m]?.x;
        if(x!=null && (x<scroll.scrollLeft+18||x>scroll.scrollLeft+scroll.clientWidth-18))scroll.scrollLeft=x-scroll.clientWidth*.44;
      }
      $('.readout small').textContent=(event?.bar&&item.score?'Такт '+event.bar+' · ':'')+Math.min(idx+1,events.length)+'/'+events.length+' · '+tempo+' BPM';
      if(!moving)status(mode==='time'?'Нажми «Начать»':hide?'Сыграй по памяти':'Сыграй '+(event?.notes||[]).filter(n=>!combo.has(n.m)).map(n=>label(n.m)).join(' + '));
      roll.replaceChildren();bars=[];
      if(!hide){
        for(let i=idx;i<events.length&&events[i].beat-now<range+5;i++)for(const n of events[i].notes){
          const bar=document.createElement('span');bar.textContent=label(n.m);
          bar.className=(n.left?'bass ':'')+(i===idx&&step?'now':'');
          if(i===idx&&combo.has(n.m))bar.style.opacity=.32;
          bar.style.left=coords[n.m].x+'px';
          bar.style.height=Math.max(11,Math.min(roll.clientHeight,n.length*scale-3))+'px';
          roll.append(bar);bars.push([bar,events[i].beat]);
        }
      }
    }
    for(const [bar,t] of bars)bar.style.transform='translate3d(0,'+((now-t)*scale)+'px,0)';
    $('.track').value=moving?Math.max(0,beat/end):idx/events.length;
  }
  function finish(){
    const timed=stream==='time';
    stop();done=true;$('#startTime').textContent='Сыграть снова';
    const score=Math.round(100*hits/Math.max(1,hits+miss+wrong));
    if(timed&&item.score&&hand==='both'&&part===stages.length-1&&fromBeat===0&&end===stage()[6])progress.concert=Math.max(progress.concert||0,score);
    progress.best[stamp()]=Math.max(progress.best[stamp()]||0,score);
    if(score===100&&mode==='blind'&&hand==='both'&&fromBeat===0&&end===(stage()[6]??end)){
      progress.passed[part+'-both']=true;
      if((item.score||item.local)?part===stages.length-1:stages.every((_,i)=>progress.passed[i+'-both']))complete();
    }
    saveProgress();$('.track').value=1;$('.roll').replaceChildren();
    sheet.querySelectorAll('.nextKey').forEach(k=>k.classList.remove('nextKey'));
    status('Точность · '+score+'%');
    $('.result').textContent='Верно '+hits+' · ошибок '+wrong+(timed?' · пропусков '+miss+' · раньше '+early+' · позже '+late:'');
    if(loop)repeatTimer=setTimeout(()=>{if(loop)timed?begin('time'):reset()},1300);
  }
  function begin(type){
    reset();stream=type;epoch=performance.now()+(type==='time'?(item.meter||4):1)*unit();
    lastKey=-1;$('#startTime').hidden=type!=='time';$('#startTime').textContent='Пауза';
    if(type==='demo')$('#listenDemo').textContent='■ Стоп';
    tick();
  }
  function tick(){
    if(!stream||paused)return;
    const now=performance.now();position=(now-epoch)/unit();
    if(stream==='demo'){
      while(idx<events.length&&events[idx].beat<=position){
        events[idx].notes.forEach(n=>{const ms=Math.min(3800,n.length*unit());play(n.m,Math.max(.15,ms*.001),.58);light(n.m,'play',Math.max(90,ms*.88))});
        idx++;
      }
      status('Слушай и следи за линией');
    }else{
      const tolerance=windowMs()+(microphone()?145:0);
      while(idx<events.length&&(position-events[idx].beat)*unit()>tolerance){
        miss+=events[idx].notes.length-combo.size;idx++;combo.clear();status('Пропуск · продолжай');
      }
      if(position<0)status('Приготовься · '+Math.ceil(-position));
      else if(lastBeat<0)status('Играй');
    }
    lastBeat=Math.floor(position);paint(position);
    if(position>=end+.28 && idx===events.length){
      if(stream==='demo'){if(loop)begin('demo');else reset()}else finish();
    }else frame=requestAnimationFrame(tick);
  }
  function input(m,src){
    if(done||paused||stream==='demo'||(mode==='time'&&!stream))return;
    const event=events[idx];if(!event||combo.has(m))return;
    const timing=stream==='time';
    const dt=performance.now()-epoch-event.beat*unit()-(src==='mic'?135:0);
    if(timing && Math.abs(dt)>windowMs()){
      if(dt<0)early++;else late++;
      status(dt<0?'Слишком рано':'Слишком поздно');wrong++;light(m,'bad',160);return;
    }
    if(!event.notes.some(n=>n.m===m)){
      wrong++;light(m,'bad',200);status('Слышу '+label(m)+(mode==='learn'?' · нужна '+event.notes.filter(n=>!combo.has(n.m)).map(n=>label(n.m)).join(' + '):' · другая нота'));return;
    }
    combo.add(m);hits++;light(m,'ok',190);
    if(timing){
      if(dt< -55)early++;if(dt>55)late++;
      status(Math.abs(dt)<56?'Точно':(dt<0?'Раньше на ':'Позже на ')+Math.round(Math.abs(dt))+' мс');
    }
    if(combo.size===event.notes.length){idx++;combo.clear()}
    if(idx===events.length&&!timing){finish();return}
    paint(position,true);
    if(coords[m]&&mode!=='blind'){
      const effect=document.createElement('i');effect.className='splash';effect.style.left=coords[m].x+'px';
      $('.roll').append(effect);setTimeout(()=>effect.remove(),300);
    }
  }
  mount();
  const observer=new ResizeObserver(()=>{if(!done&&sheet.isConnected&&$('#songKeys')){measure();paint(position,true)}});
  observer.observe(sheet);
  return {input,stop:()=>{observer.disconnect();stop()},expected:()=>events[idx]?.notes.map(n=>n.m)||[]};
}
