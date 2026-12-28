// Perspective solid model. World axes: x along keyboard, y towards player, z up.
function studioInstrument(host, board) {
  const canvas=host.querySelector('canvas'), g=canvas.getContext('2d');
  const keys=Array.from(board.children);
  const view=host.querySelector('#angle');
  let flat=false, frame=0, scale=1, pitch=0, yaw=0;
  let w,h;
  function point(x,y,z){
    x-=415; y-=196;
    const u=x*Math.cos(yaw)-y*Math.sin(yaw);
    const v=y*Math.cos(yaw)+x*Math.sin(yaw);
    const perspective=2200/(2200-(v*Math.sin(pitch)+z*Math.cos(pitch)));
    return [w/2+scale*perspective*u,canvas.offsetTop+h*.46+scale*perspective*(v*Math.cos(pitch)-z*Math.sin(pitch))];
  }
  const path=ps=>{g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
  function paint(ps,color,stroke){
    path(ps);g.fillStyle=color;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=.65;g.stroke()}
  }
  function grad(a,b,...colors){
    const fill=g.createLinearGradient(...a,...b);
    colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));return fill
  }
  function box(x,y,z,width,length,depth,top,front,side,edge){
    const corners=alt=>[[x,y],[x+width,y],[x+width,y+length],[x,y+length]].map(([u,v])=>point(u,v,alt));
    const a=corners(z),b=corners(z-depth);
    const sx=Math.sin(yaw)>0?[1,2]:[0,3],sy=Math.cos(yaw)>0?[3,2]:[0,1];
    const sideFace=([i,j],color)=>paint([a[i],a[j],b[j],b[i]],color,edge);
    sideFace(sx,side);sideFace(sy,front);
    paint(a,Array.isArray(top)?grad(a[0],a[3],...top):top,edge);
    // Convex hull is also the actual pointer target, at any yaw.
    const all=[...a,...b].sort((u,v)=>u[0]-v[0]||u[1]-v[1]);
    function chain(list){
      const pts=[];
      for(const q of list){
        while(pts.length>1){
          const [u,v]=pts.slice(-2);
          if((v[0]-u[0])*(q[1]-u[1])>(v[1]-u[1])*(q[0]-u[0]))break;
          pts.pop();
        }
        pts.push(q);
      }
      pts.pop();return pts;
    }
    return chain(all).concat(chain(all.reverse()));
  }
  const spin=host.querySelector('#spin'),voice=host.querySelector('#voice'),gain=host.querySelector('#gain');
  const switches=[],travel=new Map();
  voice.addEventListener('change',schedule);gain.addEventListener('input',schedule);
  canvas.onpointerup=e=>{
    if(!grab||Math.hypot(e.clientX-grab[0],e.clientY-grab[1])>5)return;
    const rect=host.getBoundingClientRect();
    const found=switches.find(([shape])=>{
      path(shape);
      return g.isPointInPath((e.clientX-rect.left)*canvas.width/w,(e.clientY-rect.top-canvas.offsetTop)*canvas.height/h)
    });
    if(!found)return;
    if(found[1]===5){gain.value=[20,45,70,100][found[2]];gain.dispatchEvent(new Event('input'))}
    else {voice.selectedIndex=found[1];voice.dispatchEvent(new Event('change'))}
    host.querySelector('output').textContent=found[1]===5?'Громкость '+gain.value+'%':voice.value;
    energy=1;schedule();
  };

  let angle=-13,tilt=.76,auto=false,stamp=0,grab=null,drift=0,energy=0,scroll=0;
  let target=angle,elevation=tilt;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let entrance=reduced?0:1;
  function setAuto(enabled){
    auto=enabled;stamp=0;spin.setAttribute('aria-pressed',auto);spin.textContent=auto?'Остановить':'Вращать';schedule();
  }
  function perspective(){
    entrance=0;flat=false;view.textContent='Вид сверху';view.setAttribute('aria-pressed',false);
  }
  spin.onclick=()=>{perspective();elevation=.8;drift=0;setAuto(!auto)};
  canvas.onpointerdown=e=>{
    setAuto(false);target=angle;drift=0;grab=[e.clientX,e.clientY,angle,tilt];canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!grab||Math.hypot(e.clientX-grab[0],e.clientY-grab[1])<5)return;
    perspective();
    const dest=grab[2]+(e.clientX-grab[0])*320/w;
    drift=Math.max(-4,Math.min(4,(dest-target)*.43));target=dest;
    elevation=Math.max(.035,Math.min(1.19,grab[3]+(e.clientY-grab[1])*2/h));schedule();
  };
  canvas.onlostpointercapture=()=>{grab=null;schedule()};
  window.addEventListener('scroll',()=>{if(!reduced&&host.offsetWidth){scroll=Math.min(1,window.scrollY/650);schedule()}},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)setAuto(false)});
  const panel=document.createElement('canvas');
  panel.width=2280;panel.height=375;
  const p=panel.getContext('2d');p.scale(3,3);
  function panelFace(){
    p.fillStyle='#20262b';p.fillRect(0,0,760,125);
    p.strokeStyle='#cfae74';p.lineWidth=.7;
    p.font='bold 8px sans-serif';p.fillStyle='#e3c28e';
    ['PIANO','RHODES','ORGAN','GRAND','CRYSTAL','VOLUME'].forEach((label,i)=>{
      const x=6+i*125;p.strokeRect(x,6,121,112);p.fillText(label,x+7,18);
      for(let j=0;j<12;j++){p.fillRect(x+7+j*9.5,26,1,j%3?3:6)}
      for(let j=0;j<4;j++){
        const u=x+18+28*j;
        p.fillStyle='#080907';p.fillRect(u-2,41,4,43);
        p.fillStyle='#bba57d';for(let k=0;k<8;k++)p.fillRect(u+5,41+k*6,4,.65);
      }
    });
    const [a,b,c,d]=[[35,16],[795,16],[795,141],[35,141]].map(([x,y])=>point(x,y,44));
    for(let j=0;j<20;j++){
      const l=point(35+j*38,16,44),r=point(73+j*38,16,44),e=point(35+j*38,141,44);
      g.save();g.transform((r[0]-l[0])/38,(r[1]-l[1])/38,(e[0]-l[0])/125,(e[1]-l[1])/125,...l);
      g.drawImage(panel,j*114,0,114,375,0,0,38.7,125);g.restore()
    }
  }
  function knob(x,y){
    const ring=(r,z)=>Array.from({length:24},(_,j)=>point(x+r*Math.cos(j*Math.PI/12),y+r*Math.sin(j*Math.PI/12),z));
    const a=ring(11,46),b=ring(10,65);
    for(let i=0;i<24;i++){
      const j=(i+1)%24;if(b[i][0]<b[j][0])continue;
      paint([a[i],a[j],b[j],b[i]],i%2?'#383b3b':'#16181a');
    }
    paint(b,grad(b[15],b[3],'#a2a094','#343636','#121418'),'#d7cba3');
    const t=x*.7;paint([point(x,y,66),point(x+10*Math.cos(t),y+10*Math.sin(t),66)],null,'#ffe8ad');
  }
  function draw(now){
    frame=0; w=host.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio||1,2.5);
    canvas.width=w*ratio;canvas.height=h*ratio;g.scale(ratio,ratio);g.translate(0,-canvas.offsetTop);
    const dt=stamp?Math.min(now-stamp,50):16;stamp=now;
    if(auto)target+=dt*.022;
    if(!grab){target+=drift;drift*=.91}
    const ease=reduced?1:1-Math.exp(-dt/(grab?36:116));
    angle+=(target-angle)*ease;tilt+=(elevation-tilt)*ease;energy*=.94;
    host.style.setProperty('--energy',energy.toFixed(2));
    entrance=Math.max(0,entrance-dt/1050);
    yaw=(angle-49*entrance**3+(flat?0:scroll*10))*Math.PI/180; pitch=tilt;
    const cs=Math.abs(Math.cos(yaw)),sn=Math.abs(Math.sin(yaw));
    scale=(1-.26*entrance)*Math.min(w/(870*cs+430*sn+65),h/((430*cs+870*sn)*Math.cos(pitch)+94*Math.sin(pitch)+74));
    if(auto||entrance||Math.abs(drift)>.01||Math.abs(angle-target)>.04||Math.abs(tilt-elevation)>.001||energy>.01)schedule();
    g.save();g.shadowBlur=30;g.shadowColor='#000';g.shadowOffsetY=20;
    box(0,0,-12,830,398,21,'#191a19','#0a0909','#111');g.restore();
    box(0,0,8,830,398,32,['#44413b','#0c0d0e'],'#1c1b19','#211814','#171819');
    box(18,1,42,794,149,43,['#585955','#151615'],'#100f0f','#222','#787266');
    panelFace();switches.length=0;
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
      const x=51+i*125+j*28;
      if(i===0||i===5)knob(x,73);else if(i!==3)box(x-7,54+((j*13+i*19)%37),53,15,12,9,['#d2c19e','#353431','#9f947e'],'#111','#393831','#121212');
      const lit=i===5?+gain.value>=[20,45,70,100][j]:voice.selectedIndex===i;
      const cap=box(x-8,110,50,19,15,6,lit?['#b7fffb','#36cfca']:['#7f827d','#363733'],'#111','#282823','#0c0c0c');switches.push([cap,i,j]);
    }
    box(421,49,49,103,50,5,'#0c1716','#121412','#444','#ad9769');
    for(let i=0;i<26;i++){
      const length=3+Math.abs(Math.sin(.3*i)*Math.cos(.17*i+Number(host.dataset.tone||0)+energy*5))*35;
      box(425+i*3.7,94-length,50,2,length,1,'#76e3ca','#2c7566','#173');
    }
    g.save();g.shadowBlur=15;g.shadowColor='#69fff2';box(26,149,22,778,6,6,'#54e1cb','#2b8788','#354');g.restore();
    for(const x of [0,803]){
      box(x,0,48,27,398,72,['#854c2e','#bf8351','#66361f','#c68351'],'#824e2e','#67381e','#51331c');
      for(let i=0;i<12;i++)box(x+1.5+i*2,2,48.1,.7,393,.1,'#461d0e42','#48280c','#24190c');
      for(const y of [12,382])box(x+10,y,49,6,6,2,'#d7c3a3','#322','#161616');
    }
    const count=keys.filter(k=>k.classList.contains('hk-w')).length, unit=770/count;
    const ordered=keys.map((k,index)=>({k,index,layer:k.classList.contains('hk-b')?1:0}));
    ordered.sort((a,b)=>a.layer-b.layer||(a.index-b.index)*Math.sin(yaw));
    for(const {k,index:i} of ordered){
      const black=k.classList.contains('hk-b'), down=k.matches('.hit,.ok,.play,.ctrl-sel,.press');
      const x=black?30+parseFloat(k.dataset.pos)*7.7-unit*.305:30+i*unit;
      const z=black?46:20, len=black?139:223, wide=black?unit*.61:unit-1.6;
      const top=down?['#bc782c','#ffda7e','#ffb844']:black?['#171819','#414340','#171819','#333538']:['#bcb6a6','#f6f5eb','#fffef9','#e2dfd3'];
      const depth=travel.get(k)||0,goal=down?7:0;
      const next=reduced?goal:depth+(goal-depth)*(down?.6:.32);
      travel.set(k,next);if(Math.abs(goal-next)>.05)schedule();
      const y=154, level=z-next;
      if(black){g.save();g.shadowColor='#18140fc9';g.shadowBlur=7*scale;g.shadowOffsetX=4*scale;g.shadowOffsetY=6*scale}
      if(down){g.save();g.shadowBlur=28;g.shadowColor="#ffba61"}
      let poly=box(x,y,level,wide,len,black?26:19,top,black?'#090a0a':'#aea99b',black?'#141414':'#827d74',black?'#080909':'#918d83');
      if(down)g.restore();if(black)g.restore();
      const left=Math.min(...poly.map(a=>a[0])),right=Math.max(...poly.map(a=>a[0])),up=Math.min(...poly.map(a=>a[1])),bottom=Math.max(...poly.map(a=>a[1]));
      k.style.cssText='--x:'+left+'px;--y:'+up+'px;--w:'+(right-left)+'px;--h:'+(bottom-up)+'px;clip-path:polygon('+poly.map(a=>(a[0]-left)+'px '+(a[1]-up)+'px').join(',')+');';
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
  keys.forEach(k=>{
    k.dataset.pos=k.style.left||'0%';
    k.addEventListener('pointerdown',()=>{setAuto(false);target=angle;drift=0;energy=1;host.dataset.tone=k.dataset.midi;k.classList.add('press');schedule()});
    const release=()=>k.classList.remove('press');
    for(const ev of ['pointerup','pointercancel','pointerleave','lostpointercapture'])k.addEventListener(ev,release);
    new MutationObserver(schedule).observe(k,{attributes:true,attributeFilter:['class']});
  });
  view.onclick=()=>{setAuto(false);entrance=0;flat=!flat;target=flat?Math.round(angle/360)*360:Math.round(angle/360)*360-13;elevation=flat?.02:.76;drift=0;view.setAttribute('aria-pressed',flat);view.textContent=flat?'В перспективе':'Вид сверху';schedule()};
  new ResizeObserver(schedule).observe(host);
  schedule();
}

// A ribbon of sound, drawn independently from the key hit areas.
document.addEventListener('DOMContentLoaded',()=>{
  const stage=document.querySelector('.studio.hero');
  const field=document.createElement('canvas'),g=field.getContext('2d');
  field.className='ribbon';stage.prepend(field);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active=false,frame=0,last=0,u=.65,v=.5,aim=u,high=v,pulse=0;
  stage.addEventListener('pointermove',e=>{
    const r=stage.getBoundingClientRect();aim=(e.clientX-r.left)/r.width;high=(e.clientY-r.top)/r.height;
  });
  stage.addEventListener('pointerdown',()=>pulse=1);
  function draw(time){
    if(!active)return;
    if(!reduce)frame=requestAnimationFrame(draw);
    if(time-last<32)return;last=time;
    const w=field.clientWidth,h=field.clientHeight;
    if(!w||!h)return;
    const d=Math.min(1.6,devicePixelRatio);
    if(field.width!==Math.round(w*d)||field.height!==Math.round(h*d)){field.width=Math.round(w*d);field.height=Math.round(h*d)}
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
    u+=(aim-u)*.045;v+=(high-v)*.045;pulse*=.94;
    const t=time*.00033,accent=['#84ffe4','#ffbf80','#a4bcff'][+document.body.dataset.light||0];
    g.fillStyle=g.strokeStyle=accent;
    for(let i=0;i<36;i++){
      const k=i/36,phase=t+k*2;
      g.beginPath();
      for(let j=0;j<=110;j++){
        const s=j/110,x=s*w;
        const y=h*(.64+.16*Math.cos(s*7+phase)+.17*Math.sin(10*s+phase*.6)+.19*(k-.5)+.2*(v-.5)+.04*pulse);
        g.lineTo(x,y);
      }
      g.globalAlpha=.026+.04*k;g.stroke();
    }
    for(let i=1;i<510;i++){
      const z=(i*.3731+t*.035)%1,x=((i*.618+t*.008)%1+.08*(u-.5)*z)*w;
      const y=((i*.74117+.02*Math.sin(i+t)+.07*(v-.5)*z+1)%1)*h;
      const r=.4+z*z*(1.55+pulse);
      g.globalAlpha=z*(x>w*.35?.62:.18);g.fillRect(x,y,r,r);
    }
  }
  new IntersectionObserver(([e])=>{active=e.isIntersecting;cancelAnimationFrame(frame);if(active)draw(performance.now()+40)}).observe(stage);
});
