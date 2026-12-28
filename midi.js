// Local Standard MIDI Files, format 0 or 1. No uploads or network requests.
function readStudyMidi(buffer){
  const d=new DataView(buffer);
  let p=0,limit=d.byteLength;
  const fail=msg=>{throw new Error(msg||'Проверь, что это целый MIDI-файл.')};
  function take(n){if(p+n>limit)fail();p+=n;return p-n}
  const byte=()=>d.getUint8(take(1)),word=()=>d.getUint16(take(2)),long=()=>d.getUint32(take(4));
  function delta(){
    let n=0;
    for(let i=0;i<4;i++){const b=byte();n=n*128+(b&127);if(b<128)return n}
    fail();
  }
  if(long()!==0x4d546864||long()!==6)fail();
  const format=word(),tracks=word(),ppq=word();
  if(format>1||!tracks||!ppq||ppq>=32768)fail('Поддерживаются MIDI 0 и 1 с музыкальной шкалой времени.');
  const notes=[];
  let tempo=0;
  for(let track=0;track<tracks;track++){
    limit=d.byteLength;
    if(long()!==0x4d54726b)fail();
    const length=long();limit=p+length;if(limit>d.byteLength)fail();
    let tick=0,last=0;
    while(p<limit){
      tick+=delta();
      let status=byte();
      if(status<128){if(!last)fail();status=last;p--}
      if(status===255){
        const type=byte(),n=delta();
        if(type===81&&n===3&&!tempo)tempo=byte()*65536+word();else take(n);
        continue;
      }
      if(status===240||status===247){take(delta());last=0;continue}
      if(status>=240)fail();
      last=status;
      const code=status>>4,key=byte(),value=code===12||code===13?0:byte();
      if(key>127||value>127)fail();
      if(code===9 && value && (status&15)!==9){
        if(notes.length>=10000)fail('В файле больше 10 000 нот. Выбери более короткий отрывок.');
        notes.push({tick,key});
      }
    }
  }
  if(!notes.length)fail('В файле нет мелодических нот.');
  notes.sort((a,b)=>a.tick-b.tick||a.key-b.key);
  let first=notes[0].tick,events=[];
  for(const {tick,key} of notes){
    let event=events.at(-1);
    if(!event||event.tick!==tick){event={tick,pair:[]};events.push(event)}
    if(!event.pair.includes(key))event.pair.push(key);
  }
  const stages=[];
  for(let i=0;i<events.length;i+=12){
    const slice=events.slice(i,i+12);
    const pairs=slice.map(e=>e.pair);
    const times=slice.map(e=>(e.tick-slice[0].tick)/ppq);
    stages.push(['Фраза '+(stages.length+1),'Сыграй все звуки каждого созвучия. Темп примера взят из начала файла. Длительности удержания и педаль не проверяются.',pairs,times]);
  }
  stages.push(['Целиком','Играй от начала до конца в темпе начала файла. Удержание и педаль не проверяются.',events.map(e=>e.pair),events.map(e=>(e.tick-events[0].tick)/ppq)]);
  return {stages,tempo:Math.round(60000000/(tempo||500000))};
}
