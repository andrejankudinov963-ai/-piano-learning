// Adaptation of bars 1–8, Mozart K.265, Breitkopf & Härtel 1878, series XXI no.6.
// Simplified cadence (no ornament). Original right-hand register.
(()=>{
  const right=[60,60,67,67,69,69,67,null,65,65,64,64,62,62,60,null];
  const left=[48,60,64,60,65,60,64,60,62,57,60,55,53,55,48,null];
  const section=(a,b)=>right.slice(a,b).map((r,i)=>[left[a+i],r==null?null:r+12]);
  const stages=[
    ['Начало · такты 1–2','Найди До5, на октаву выше среднего до. Сыграй его дважды и перенеси мизинец на соль.',section(0,4)],
    ['Ответ · такты 3–4','Сдвинь кисть на одну клавишу вправо. На четвёртой доле у правой руки остаётся звучать соль.',section(4,8)],
    ['Спуск · такты 5–8','Правая рука идёт вниз парами. В конце выдержи до два счёта.',section(8,16)],
    ['Восемь тактов','Соедини три отрывка. Проверь, получается ли перейти к фа без остановки.',section(0,16)]
  ];
  const piece={id:'pl-k265-8',title:'Моцарт · Маленькая звезда',artist:'Тема K. 265 · первые 8 тактов',icon:'✦',color:'#223b35',genre:'classic',difficulty:2,key:'C',tempo:72,
    study:stages,source:'https://vmirror.imslp.org/files/imglnks/usimg/b/b3/IMSLP56885-PMLP55775-Mozart_Werke_Breitkopf_Serie_21_KV265.pdf#page=1'};
  window.SONGS=[piece,...(window.SONGS||[]).filter(s=>s.id!==piece.id)];
})();

function pianoCoach({sheet,item,stages,saveProgress,progress,render,play,light,label,microphone,bindMic,close,complete}){
  let part=Math.max(0,Math.min(progress.part||0,stages.length-1)),hand=item.study?'right':'both',index=0,mode='guide',speed=75;
  let timer=0,misses=0,combo=new Set(),startTime=0,playing=false,done=false,loop=false;
  const $=selector=>sheet.querySelector(selector);
  const eventList=()=>stages[part][2].map((pair,beat)=>({
    beat:stages[part][3]?.[beat]??beat,notes:pair.filter((n,j)=>n!=null && (hand==='both'||(hand==='left'?j===0:j===1))),
    bass:item.study && hand!=='right'?pair[0]:null
  })).filter(e=>e.notes.length);
  const unit=()=>60000/(Number(item.tempo)||80)*100/speed;
  const id=()=>part+'-'+hand;
  const stop=()=>{clearTimeout(timer);playing=false};
  function reset(){
    stop(); index=0;misses=0;combo.clear();done=false;startTime=0;
  }
  function mount(){
    reset();
    const [title,tip]=stages[part];
    sheet.innerHTML=`<div class="sheet-head"><div><div class="sheet-kicker">Разбор · ${part+1} из ${stages.length}</div><h2></h2></div><button class="close-x" aria-label="Закрыть">✕</button></div>
    <div class="sheet-body coach">
      <div class="tools"><select aria-label="Фраза" id="sections"></select>
      ${item.study?'<select id="hand" aria-label="Партия"><option value="right">Правая рука</option><option value="left">Левая рука</option><option value="both">Обе руки</option></select>':''}
      <select aria-label="Скорость" id="speed"><option value="50">50%</option><option value="75">75%</option><option value="100">100%</option></select></div>
      <p class="tip"></p>
      <div class="tools"><button id="listenDemo">▶ Послушать</button><button id="guide">С подсказками</button><button id="blind">По памяти</button><button id="repeat" aria-pressed="false">↻ Повтор</button>
      <button data-mic>${microphone()?'Выключить микрофон':'Включить микрофон'}</button><span data-listening></span></div>
      <div class="readout"><strong role="status"></strong><small></small></div>
      <div class="coach-scroll"><div class="roll"></div><div class="piano-keys-big" id="songKeys"></div></div>
      <div class="tools"><button id="retry">Сначала</button><button id="nextSection"></button><span class="result"></span></div>
      ${item.source?'<p class="credit">Учебная версия · без украшения в конце и знака повтора. <a target="_blank" rel="noopener">Ноты издания 1878 года ↗</a></p>':''}
    </div>`;
    $('.sheet-head h2').textContent=item.title;
    if(item.source)$('.credit a').href=item.source;
    $('.tip').textContent=hand==='left'?'Начни с нижней ноты синего цвета. Сначала выучи бас отдельно, сохраняя ровный счёт.':hand==='both'&&item.study?'Синий — левая рука, золотой — правая. Бери обе ноты вместе. На экране можно нажимать по очереди.':tip;
    stages.forEach(([name],i)=>$('#sections').add(new Option((progress.best[i+'-'+hand]!=null?'✓ ':'')+name,i)));
    $('#sections').value=part;
    $('#sections').onchange=e=>{part=Number(e.target.value);progress.part=part;saveProgress();mount()};
    if($('#hand')){$('#hand').value=hand;$('#hand').onchange=e=>{hand=e.target.value;mount()}}
    $('#speed').value=speed;
    $('#speed').onchange=e=>{speed=+e.target.value;reset();show()};
    $('.close-x').onclick=close;
    $('#guide').onclick=()=>{mode='guide';reset();show()};
    $('#blind').onclick=()=>{mode='blind';reset();show()};
    $('#repeat').setAttribute('aria-pressed',loop);
    $('#repeat').onclick=e=>{loop=!loop;e.target.setAttribute('aria-pressed',loop)};
    $('#retry').onclick=()=>{reset();show()};
    $('#listenDemo').onclick=()=>{if(playing){reset();show()}else demo()};
    $('#nextSection').onclick=()=>{
      if(part<stages.length-1){progress.part=++part;saveProgress();mount()}
      else if(item.study && hand!=='both'){hand=hand==='right'?'left':'both';part=0;mount()}
      else close();
    };
    bindMic(sheet);
    const values=eventList().flatMap(e=>e.notes);
    const first=Math.min(48,Math.floor(Math.min(...values)/12)*12);
    const last=Math.max(83,Math.floor(Math.max(...values)/12)*12+11);
    const size=(last-first+1)/12*7;
    $('.coach-scroll').style.setProperty('--count',size);
    render($('#songKeys'),first,last,false,true);
    sheet.scrollTop=0;show();
  }
  function show(message){
    const events=eventList(),current=events[index],blind=mode==='blind'&&!playing;
    $('#guide').setAttribute('aria-pressed',mode==='guide');
    $('#blind').setAttribute('aria-pressed',mode==='blind');
    $('#listenDemo').textContent=playing?'■ Стоп':'▶ Послушать';
    $('#nextSection').textContent=part<stages.length-1?'Следующая фраза →':hand==='right'?'К левой руке →':hand==='left'?'Соединить руки →':'К песням';
    $('.readout small').textContent=Math.min(index+1,events.length)+' / '+events.length+' · '+Math.round(60000/unit())+' уд/мин';
    $('.readout strong').textContent=message||(playing?'Слушай':blind?'Сыграй по памяти':'Сыграй '+(current?.notes||[]).filter(n=>!combo.has(n)).map(label).join(' + '));
    $('.result').textContent=progress.best[id()]!=null?'Лучшая точность · '+progress.best[id()]+'%':'';
    const roll=$('.roll'),board=$('#songKeys');roll.replaceChildren();
    board.querySelectorAll('.nextKey').forEach(k=>k.classList.remove('nextKey'));
    if(!current||blind)return;
    for(const ev of events.slice(index,index+5)){
      for(const n of ev.notes){
        const key=board.querySelector('[data-midi="'+n+'"]');
        if(!key)continue;
        if(ev===current&&!combo.has(n))key.classList.add('nextKey');
        const bar=document.createElement('span');
        bar.textContent=label(n);bar.className=n===ev.bass?'bass':'';
        const x=key.getBoundingClientRect().left-board.getBoundingClientRect().left+key.offsetWidth/2;
        bar.style.left=x+'px';bar.style.bottom=4+(ev.beat-current.beat)*30+'px';
        if(ev===current){bar.classList.add('now');if(combo.has(n))bar.style.opacity=.3}
        if(playing && !matchMedia('(prefers-reduced-motion: reduce)').matches)bar.animate([{transform:'translateY(0)'},{transform:'translateY(30px)'}],{duration:unit(),fill:'forwards'});
        roll.append(bar);
      }
    }
    const focus=Array.from(roll.querySelectorAll('.now')).find(b=>b.style.opacity!=='0.3')||roll.querySelector('.now'),scroll=$('.coach-scroll');
    if(focus && (focus.offsetLeft<scroll.scrollLeft+10||focus.offsetLeft>scroll.scrollLeft+scroll.clientWidth-48))scroll.scrollLeft=focus.offsetLeft-scroll.clientWidth*.4;
  }
  function demo(){
    reset();playing=true;
    const events=eventList();
    function tick(){
      const e=events[index];
      if(!e){reset();show('Твоя очередь');return}
      show();e.notes.forEach(n=>{play(n,Math.min(1.3,unit()*.00085));light(n,'play',Math.min(500,unit()*.8))});
      timer=setTimeout(()=>{index++;tick()},Math.max(60,((events[index+1]?.beat??(item.local?e.beat+1:stages[part][2].length))-e.beat)*unit()));
    }
    tick();
  }
  function input(n){
    if(playing||done)return;
    const events=eventList(),e=events[index];
    if(!e)return;
    if(!e.notes.includes(n)){misses++;light(n,'bad',300);show('Прозвучала '+label(n)+(mode==='blind'?' · попробуй ещё':'. Нужна '+e.notes.map(label).join(' + ')));return}
    if(combo.has(n))return;
    if(!startTime)startTime=performance.now();
    combo.add(n);light(n,'ok',300);
    if(combo.size<e.notes.length){show();return}
    combo.clear();index++;
    if(index<events.length){show();return}
    done=true;
    const accuracy=Math.round(100*events.length/(events.length+misses));
    progress.best[id()]=Math.max(progress.best[id()]||0,accuracy);
    if(mode==='blind'&&!misses)progress.passed[id()]=true;
    const earned=stages.every((_,i)=>progress.passed[i+'-both']);
    if(earned)complete();
    saveProgress();
    show((earned?'Проверка пройдена':mode==='blind'&&!misses?'Без ошибок':'Фраза сыграна')+' · '+accuracy+'% · '+((performance.now()-startTime)/1000).toFixed(1)+' с');
    if(!loop&&!earned)$('.result').textContent=mode==='blind'&&!misses?'✓ По памяти':item.study?'Для зачёта сыграй все фразы обеими руками по памяти.':item.local?'Для зачёта сыграй все фразы по памяти.':'Повтори по памяти, затем вернись к проверке песни.';
    if(loop)timer=setTimeout(()=>{if(loop){reset();show()}},1000);
  }
  mount();return {input,stop,expected:()=>eventList()[index]?.notes||[]};
}
