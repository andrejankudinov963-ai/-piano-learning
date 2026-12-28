/* Each measure is a list of [sixteenth offset, MIDI note(s), length].
   A tie is represented by extending the duration of the first attack. */
function makeStudy(meta,measures,order,sections,ticks){
  function section(title,tip,ids){
    const events=[],times=[],bars=[],lengths=[];
    let clock=0;
    for(const bar of ids){
      const size=typeof ticks==='number'?ticks:ticks[bar-1];
      const byTime=new Map();
      measures[bar-1].forEach((part,hand)=>part.forEach(([at,chord,dur])=>{
        if(at>=size || at<0 || !Number.isFinite(at))throw Error(meta.id+' measure '+bar);
        if(!byTime.has(at))byTime.set(at,[[],[]]);
        for(const n of [].concat(chord)){
          if(!Number.isInteger(n)||n<0||n>127)throw Error('Bad pitch at '+bar);
          byTime.get(at)[hand].push([n,dur/4]);
        }
      }));
      for(const [at,v] of [...byTime.entries()].sort((a,b)=>a[0]-b[0])){
        events.push(v.map(xs=>xs.map(x=>x[0])));lengths.push(v.map(xs=>xs.map(x=>x[1])));
        times.push((clock+at)/4);bars.push(bar);
      }
      clock+=size;
    }
    return [title,tip,events,times,bars,lengths,clock/4];
  }
  const study=sections.map(([first,last,name,tip])=>section(name+' · '+first+'–'+last,tip,Array.from({length:last-first+1},(_,i)=>i+first)));
  study.push(section('Целиком · '+order.length+' такт.',meta.guide,order));
  return {...meta,study,score:true};
}
function staff(notes,spacing=4){
  const events=[];
  notes.forEach((value,i)=>{
    if(value===null){if(events.length)events.at(-1)[2]+=spacing}
    else if(value!==0)events.push([i*spacing,value,spacing]);
  });
  return events;
}
function series(first,last){return Array.from({length:last-first+1},(_,i)=>i+first)}
window.studies=[];
(()=>{
 // Mozart, K.265, Tema, Breitkopf & Härtel 1878, series XXI no.6.
 const right=[72,72,79,79,81,81,79,null,77,77,76,76,74,74,72,null,
  79,79,77,77,76,76,74,74,79,79,77,77,76,76,74,74];
 const left=[48,60,64,60,65,60,64,60,62,57,60,55,53,55,48,null,
  64,55,62,55,60,55,59,55,64,55,62,55,60,62,60,59];
 const theme=series(0,15).map(i=>[staff(left.slice(i*2,i*2+2)),staff(right.slice(i*2,i*2+2))]);
 theme.push(...theme.slice(0,8));
 studies.push(makeStudy({id:'mozart-k265-t',title:'Маленькая звезда',artist:'В. А. Моцарт · Тема K. 265',genre:'classic',icon:'✦',color:'#325249',key:'C',meter:2,tempo:84,difficulty:2,
 guide:'Вся тема с повторами. Начни с мелодии, затем соедини её с басом на первой доле.',
 credit:'Вся тема без последующих вариаций. Упрощены украшения и бас. Breitkopf & Härtel, 1878.',
 source:'https://vmirror.imslp.org/files/imglnks/usimg/b/b3/IMSLP56885-PMLP55775-Mozart_Werke_Breitkopf_Serie_21_KV265.pdf#page=1'},
 theme,[...series(1,8),...series(1,8),...series(9,24),...series(9,24)],[
 [1,4,'Начало','Начни с До5. Повтори звук, затем перенеси руку на соль. На длинной соль левая рука продолжает играть.'],
 [5,8,'Ответ','Спускайся парами по белым клавишам. После последнего до выжди вторую долю.'],
 [9,16,'Середина','Одинаковая мелодия звучит дважды. Послушай, как меняется бас в конце.'],
 [17,24,'Возвращение','Соедини первые две фразы по памяти.']],8));

 // New Britain. William Walker, Southern Harmony, 1835. Simple bass in G major.
 const melody=[[62,null],[67,null,null,null,71,67],[71,null,null,null,69,null],[67,null,null,null,64,null],[62,null,null,null,62,null],
 [67,null,null,null,71,67],[71,null,null,null,69,null],[74,null,null,null,null,null],[0,0,0,0,71,null],
 [74,null,null,null,71,67],[71,null,null,null,69,null],[67,null,null,null,64,null],[62,null,null,null,62,null],
 [67,null,null,null,71,67],[71,null,null,null,69,null],[67,null,null,null,null,null],[0,0,0,0]];
 const bass=[0,43,43,48,43,43,43,50,50,43,43,48,43,43,50,43,43];
 const hymn=melody.map((ns,i)=>[i?[[0,bass[i],i===16?8:12]]:[],staff(ns,2)]);
 hymn[7][1][0][2]=20;hymn[15][1][0][2]=20;
 studies.push(makeStudy({id:'new-britain-1835',title:'Amazing Grace',artist:'Традиционная мелодия · New Britain',genre:'folk',icon:'❦',color:'#604357',key:'G',meter:3,tempo:68,difficulty:1,guide:'Начни с короткого ре перед первой сильной долей. Спой про себя одну строфу и повтори её на клавишах.',credit:'Одна полная строфа. Учебная версия в соль мажоре с простым басом по Southern Harmony, 1835.',source:'https://www.hymnary.org/tune/new_britain'},
 hymn,series(1,17),[[1,5,'Затакт','Сыграй короткое ре. Следующее соль приходится на первый удар.'],[6,9,'Выше','Перенеси руку к верхнему ре. Раздели движения руки и пальцев.'],[10,13,'Спуск','Сначала послушай нисходящий ход от верхнего ре.'],[14,17,'Окончание','Дай последнему соль спокойно прозвучать.']], [4,...Array(15).fill(12),8]));
 // Friedrich Burgmüller, Op.100 No.1. Benoît aîné plate 410 B, 1851.
 const eight=(...n)=>staff(n,2),held=(...n)=>[[0,n,16]],twice=(...n)=>eight(...n,...n);
 const m=[],add=(l,r)=>m.push([l,r]);
 const c=held(48,52,55),desc=twice(77,74,72,71),walking=twice(55,59,60,64);
 add(c,twice(79,76,74,72));add(held(48,53,57),twice(84,81,79,77));
 add([[0,[48,52,55],32]],eight(79,76,74,72,71,72,76,77));add([],eight(79,76,74,72,71,72,74,76));
 add(held(47,53,55),twice(79,77,76,74));add(c,twice(77,76,74,72));
 add(held(50,54,60),eight(71,69,72,71,74,72,71,69));add([[0,[55,59],12]],eight(67,71,72,74,67,null,0,0));
 add(walking,desc);const rise=eight(55,57,59,60,64,60,65,60);
 add(rise,held(72,76));add(walking,desc);add(rise,held(72,76));
 add([[0,57,8],[8,[57,60],8]],eight(79,75,74,72,78,75,74,72));
 add(held(55,62,64),eight(83,79,72,74,77,76,67,69));
 add([[0,[48,65],8],[8,[48,65],8]],eight(72,71,67,69,72,71,76,74));
 add(eight(60,64,65,67,60,null,0,0),[[0,72,12]]);
 const run=eight(72,71,72,74,76,77,79,72);
 const flat=[[0,[60,65,70],8],[8,[60,65,70],8]];
 add([[0,[60,64],8]],run);add(flat,desc);add(held(60,64,67),run);add(flat,desc);
 add(eight([60,64,67],null,0,0,48,52,53,55),[[0,72,4]]);
 add(eight(48,null,null,null,48,52,53,55),[[0,[67,72,76],8]]);add(held(48,55),held(64,72));
 studies.push(makeStudy({id:'la-candeur-1851',title:'Искренность',artist:'Ф. Бургмюллер · Этюд op. 100 № 1',genre:'classic',icon:'♬',color:'#75422c',key:'C',meter:4,tempo:120,difficulty:4,guide:'Восьмые идут ровно. Обрати внимание на две разные концовки повторяемого раздела.',credit:'La Candeur. Учебная версия этюда с повторами. Упрощены голоса и артикуляция. Париж, Benoît aîné, 1851.',source:'https://s9.imslp.org/files/imglnks/usimg/3/3f/IMSLP888592-PMLP7983-burgmuller_25_etudes_op.100.pdf#page=3'},
 m,[...series(1,8),...series(1,8),...series(9,16),...series(9,15),...series(17,23)],[[1,4,'Короткие дуги','Дели восьмые на группы по четыре. Поднимай кисть в конце каждой дуги.'],[5,8,'Каданс','В седьмом такте возьми фа-диез левой рукой.'],[9,12,'Смена ролей','Теперь движется и левая рука. Выучи её партию отдельно.'],[13,16,'Первая концовка','Проверь ми-бемоль и фа-диез в правой руке.'],[17,20,'Вторая концовка','Слушай, как меняется аккорд под похожими фразами.'],[21,23,'Финал','Передай движение от правой руки к левой.']],16));
})();
// Christian Petzold. BWV Anh. 114, Bach-Gesellschaft Ausgabe XLIII/2, 1894.
// Two-part study with simplified bass and without ornaments.
(()=>{
 const m=[
 [74,67,69,71,72],[74,67,67],[76,72,74,76,78],[79,67,67],
 [72,74,72,71,69],[71,72,71,69,67],[66,67,69,71,67],[69,null,null],
 [74,67,69,71,72],[74,67,67],[76,72,74,76,78],[79,67,67],
 [72,74,72,71,69],[71,72,71,69,67],[69,71,69,67,66],[67,null,null],
 [83,79,81,83,79],[81,74,76,78,74],[79,76,78,79,74],[73,71,73,69],
 [69,71,73,74,76,78],[79,78,76],[78,69,73],[74,null,null],
 [74,67,66,67],[76,67,66,67],[74,72,71],[69,67,66,67,69],
 [62,64,66,67,69,71],[72,71,69],[71,74,67,66],[67,null,null]];
 const bass=[43,47,48,47,45,43,50,50,43,47,48,47,45,43,50,43,43,42,40,45,45,47,45,50,47,48,47,45,50,48,50,43];
 const bars=m.map((a,i)=>{
   const n=a.length===5?[a[0],null,...a.slice(1)]:a.length===4?[a[0],a[1],a[2],null,a[3],null]:a;
   return [[[0,bass[i],12]],staff(n,n.length===3?4:2)];
 });
 studies.push(makeStudy({id:'petzold-g-1894',title:'Менуэт соль мажор',artist:'Кристиан Петцольд · BWV Anh. 114',genre:'dance',key:'G',meter:3,tempo:102,difficulty:3,icon:'𝄞',color:'#4c506b',guide:'Две части с повторами. На первую долю каждой тройки опирайся чуть сильнее.',credit:'Учебный менуэт с упрощённой левой рукой и без украшений. Bach-Gesellschaft, 1894, том 43.2, с. 26.',source:'https://imslp.org/wiki/Special:ImagefromIndex/532968'},
 bars,[...series(1,16),...series(1,16),...series(17,32),...series(17,32)],[[1,8,'Первая фраза','Считай раз-и, два-и, три-и. На «раз» держи ре, на «два» начинай движение вверх.'],[9,16,'Второе окончание','Сравни две концовки. Вторая возвращает нас на соль.'],[17,24,'Выше по клавиатуре','Посмотри, где появляется до-диез. Дойди до ре и задержись на нём.'],[25,32,'Возвращение','Проверь нижнюю опору и сыграй последние восемь тактов ровно.']],12));
})();
