// Original teaching pieces. Each character spans an equal division of a bar.
// A dash sustains the previous note. Dots are rests.
function studyBook(meta,measures,parts,order){
  const sections=parts.map(([n,title,tip],i)=>[n,(parts[i+1]?.[0]||measures.length+1)-1,title,tip]);
  studies.push(makeStudy(meta,measures,order||measures.map((_,i)=>i+1),sections,meta.meter*4));
}
(()=>{
const pitch={c:60,d:62,e:64,f:65,g:67,a:69,b:71,h:70,s:63,x:66,y:68,z:61};
const chords={C:[48,52,55],D:[50,53,57],E:[52,55,59],F:[41,45,48],G:[43,47,50],A:[45,48,52],B:[46,50,53],H:[40,44,47],J:[50,54,57],K:[43,46,50],L:[48,51,55]};
const patterns=['0','0-2-','0121','03-2','0.12.12.','0*1*','02*2','0.2*.2*.','01232121','02*','0**','0.2.3.2.','0.**.2**','0*2*3*2*'];
function line(s,n,decode){
  const step=n*4/s.length,r=[];
  [...s].forEach((x,i)=>{
    if(x==='-')r.at(-1)[2]+=step;
    else if(x!=='.')r.push([i*step,decode(x),step]);
  });return r;
}
const colors=['#325962','#684357','#54699d','#336759','#7d493a','#58517a','#2e5652'];
function song(id,title,genre,style,difficulty,tempo,key,meter,p,bass,right,tip,second){
  const tunes=right.split(' ');
  if(tunes.length!==bass.length)throw Error(title);
  const verse=tunes.map((s,i)=>{
    const a=chords[bass[i]],pat=patterns[Array.isArray(p)?p[i%p.length]:p];
    return [line(pat,meter,x=>x==='*'?[a[1],a[2]]:x==='3'?a[0]+12:a[+x]),line(s,meter,x=>pitch[x.toLowerCase()]+(x===x.toUpperCase()?12:0))];
  });
  const n=verse.length;
  const reprise=verse.slice(0,4).map(([l,r],i)=>[l,r.map(([t,m,d])=>[t,difficulty>2&&i%2===0&&m<=71?m+12:m,d])]);
  const ending=verse.slice(-4);
  const measures=verse.concat(reprise,ending);
  studyBook({id:'pl-'+id,title,artist:'Piano Learning · '+style,genre,tempo,key,meter,difficulty,icon:'◒♩✶◈☾✦♫'[id%7],color:colors[id%7],
    tags:[style,'оригинал'],guide:tip,credit:'Оригинальная учебная пьеса Piano Learning. Проверяются клавиши и момент нажатия.'},measures,
    [[1,'Тема',tip],[9,'Ответ',second],[n+1,'Реприза','Соедини знакомое начало с последней фразой. Послушай, как меняется регистр.']]);
}
song(1,'Маяк у причала','ambient','Минимализм',1,72,'C',4,0,'CAFGCEGCFGEAFGCC',
'e-g- a-e- f-a- g--- e-dc b--- d-ge c--- a-gf g-d- b-ge a--- f-ed d-g- e-d- c---',
'Пусть левая рука держит одну клавишу весь такт. Сыграй ми и соль поверх баса.','На смене баса продолжай считать до четырёх, даже если правая играет один звук.');
song(2,'Два воробья','folk','Полька',1,84,'C',2,0,'CGCGFGCCDFGCDFGC',
'eg gd ec dg fa gd eg c- df af gb ec fd ac bd c-',
'Считай парами. На первый звук каждой пары нажимай бас.','В начале ответа поставь большой палец правой на ре и посмотри на следующий скачок.');
song(3,'Окна поезда','films','Кинозарисовка',1,66,'Am',3,0,'AFCGADEAFGCEFDHA',
'a-e f-g e-d g-- a-c d-f e-- a-- f-a g-b C-g b-- a-f d-f y-b a--',
'Спой верхнюю ноту, пока считаешь три удара.','Соль-диез перед концом находится справа от соль и тянется к ля.');
song(4,'Яблоневый сад','games','Пастораль',2,85,'C',4,1,'CFAGCFGCDFECDFGC',
'egCe fa-g a-ce d-g- egCa g-fa bgde c--- dfag a-gf e-bd C-ge fd-a fa-C bg-d c---',
'В левой руке две опоры. Второй бас совпадает с третьей долей.','Сначала разучи спуск от верхнего до, затем добавь низкие звуки.');
song(5,'Бумажный змей','anime','Лирическая тема',2,91,'G',4,1,'GJECCJGGECGJCEJG',
'bdga x-ad g-be e-g- e-gC axd- bgda g--- b-eG ECga d-bD A-x- g-eC b-ge axda g---',
'Отметь фа-диез, первую чёрную в тройке. Возвращайся к ней без поиска.','Проверь, что верхнее ми звучит выше до. Разучи скачок медленно.');
song(6,'Медовый вальс','dance','Вальс',2,94,'C',3,9,'CGEAFGCCDFECFGGC',
'egC b-g geb a-- acf gbd e-g c-- fad C-a bge g-- a-f gbD b-d c--',
'Бас звучит на раз. Два следующих движения сделай легче.','Сыграй левую отдельно, пока три удара не станут ровными.');
song(7,'Звонок в июне','pop','Инди-поп',2,96,'C',4,2,'CGAFCGFCAGFCEFGC',
'.egg d-bd ceag f--- .ege dg-b afga g--- e-aC b-gd fag- e--- g-eb a-gf dg-b c---',
'Первые бас и мелодия вступают по очереди. Не заполняй паузу в правой руке.','На длинной ми сохрани ровное движение левой.');
song(8,'Мокрый асфальт','jazz','Блюз',3,78,'C',4,6,'CCCCFFCCGFCCGGCC',
'c-sf xgg- h-gs c--- f-gh a-sf g-xg c--- d-gh a-fs c-sg h-g- d-fg .hga g-sc c---',
'Послушай переход фа, фа-диез, соль. Сыграй на одном дыхании.','На вторую и четвёртую доли бери два звука левой одновременно.');
song(9,'Лунный рынок','dance','Регги',3,83,'Am',4,7,'ADFGADEAFGCADEHA',
'.ea- .fad .aac .gb- .eag .f-a .bge a--- .cfa .dgb .egC .a-e .daf .b-g .y-b a---',
'Лови короткие аккорды между ударами. Сначала простучи только левую.','Убери педаль. Паузы между аккордами поддерживают движение.');
song(10,'Город в облаках','games','Чиптюн',3,115,'G',4,11,'GEJCGEJGCEGJAEJG',
'gdbdG-db egbeg-bd axdaD-xd egCe-g-C bgdbG-gd ebegb-eg dxaD-xda g--- egeC-gCe b-egE-bg gbdG-dbD axdaD--- aceaC-ae egbE-bg- Daxdaxda g---',
'Правая играет по два коротких звука на долю. Низкая нота совпадает с первым из них.','Сначала отработай перенос к верхней ре на 50% скорости.');
song(11,'Между кадрами','films','Неоклассика',3,74,'Am',4,8,'AFCEADEAFCEADGHA',
'e-aC f-e- g-CG E--- a-be f-ad b-ge a--- C-af g-eC b-eg a--- a-fd g-db y-eb a---',
'На одну четверть мелодии приходятся две восьмые баса. Считай «раз-и».','Перед сменой гармонии проверь последнее движение левой, затем добавь правую.');
song(12,'На террасе','jazz','Босанова',4,98,'C',4,4,'DGCEADGCFEDGADGC',
'.fa-c-af b-d-g--b C-ge--g- b-e-g-b- a-ce--ag f-ad--fa .bd-g-ab g--- .ac-f-ag e-b-g-eb .fa-d-f- g-b--dg- a-ce--ea f-d-af-d b-g-d--b c---',
'Сыграй бас и пропусти следующую восьмую. Верх вступает в оставленное место.','Выдели слабые доли и отдельно повтори такты с синкопами.');
song(13,'Искры на льду','anime','Финальные титры',4,128,'Am',4,8,'AFGCAEHAFCGEDFHA',
'aeabC-ea fgacfaCf gbdgD-bg egeCE-ge .eaCabag egbegbEg ybeyB-by a--- CfagfaCf geCeG-eg dbgdGBdg egbE-bg- dfadF-af acfagfca ebybEybe a---',
'Сначала пройди правую по шагам и наметь переносы кисти между октавами.','Сбавь скорость перед высокой си. Собери по четыре восьмые без рывка.');
song(14,'Пятый перрон','jazz','Буги-вуги',5,144,'C',4,13,'CCFFCCGCFGCAGGCC',
'egCegCge cegabege acFacCaf facfagfa cegCegCe gahegeca bdGbdgbd c--- fgaCfagf gbdGbgdg egCgeCge aceCaeca dbgdgbdg ghdGbgdg egCgegec c---',
'Разучи левой чередование баса и двухзвучий. Рука перемещается целиком.','Добейся ровных восьмых на половине скорости. Затем веди верхний голос ярче баса.');
// Short study of the opening strain from Satie's 1895 Paris edition.
const theme=[[],[],[],[78,81],[79,78,73],[71,73,74],[69],[],[73,74,76],[71],[],[],[],[78,81],[79,78,73],[71,73,74],[69],[],[73,74,76],[78]];
const gym=theme.map((ns,i)=>[i%2?[[0,38,4],[4,[54,57,61],8]]:[[0,43,4],[4,[55,59,66],8]],ns.map((m,j)=>[(ns.length===2?4:0)+4*j,m,ns.length===1?(i===9?24:20):4])]);
gym.at(-1)[1][0][2]=12;
studyBook({id:'satie-theme',title:'Гимнопедия № 1 · тема',artist:'Эрик Сати · учебное переложение',genre:'classic',icon:'☾',color:'#37485d',key:'D',tempo:68,meter:3,difficulty:3,
guide:'Дай басу прозвучать до аккорда. Мелодия вступает в четвёртом такте.',credit:'Начальная тема, 20 тактов. Учебная версия по изданию Эрика Сати, Париж, 1895. Бас упрощён.',source:'https://imslp.org/wiki/Special:ImagefromIndex/965445'},gym,[[1,'Вступление','Слушай бас. На вторую долю возьми три звука одновременно.'],[5,'Первая фраза','Сохрани мягкий пульс левой на длинной ля.'],[13,'Возвращение','Последнюю фразу заверши на фа-диез.']]);
})();
