// Orthographic solid model. World axes: x along keyboard, y towards player, z up.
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
    return [w/2+scale*u,canvas.offsetTop+h*.54+scale*(v*Math.cos(pitch)-z*Math.sin(pitch))];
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
  const orbit=host.querySelector('#orbit'),spin=host.querySelector('#spin');
  let angle=-11,auto=false,stamp=0,grab=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let entrance=reduced?0:1;
  function setAuto(enabled){
    auto=enabled;stamp=0;spin.setAttribute('aria-pressed',auto);spin.textContent=auto?'Стоп':'Вращать';schedule();
  }
  function change(deg){
    entrance=0;flat=false;view.textContent='Вид сверху';view.setAttribute('aria-pressed',false);
    angle=((deg+540)%360)-180;orbit.value=angle;schedule();
  }
  orbit.oninput=()=>{setAuto(false);change(Number(orbit.value))};
  spin.onclick=()=>{change(angle);setAuto(!auto)};
  canvas.onpointerdown=e=>{
    setAuto(false);grab=[e.clientX,angle];canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{if(grab)change(grab[1]+(e.clientX-grab[0])*240/w)};
  canvas.onlostpointercapture=()=>grab=null;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)setAuto(false)});
  const panel=document.createElement('canvas');
  panel.width=2280;panel.height=375;
  const p=panel.getContext('2d');p.scale(3,3);
  function panelFace(){
    p.fillStyle='#21221f';p.fillRect(0,0,760,125);
    p.strokeStyle='#cfae74';p.lineWidth=.7;
    p.font='bold 8px sans-serif';p.fillStyle='#e3c28e';
    ['MASTER','OSCILLATOR','FILTER','MONITOR','ENVELOPE','OUTPUT'].forEach((label,i)=>{
      const x=6+i*125;p.strokeRect(x,6,121,112);p.fillText(label,x+7,18);
      for(let j=0;j<12;j++){p.fillRect(x+7+j*9.5,26,1,j%3?3:6)}
      for(let j=0;j<4;j++){
        const u=x+18+28*j;
        p.fillStyle='#080907';p.fillRect(u-2,41,4,43);
        p.fillStyle='#bba57d';for(let k=0;k<8;k++)p.fillRect(u+5,41+k*6,4,.65);
      }
    });
    const [a,b,,d]=[[35,16],[795,16],[795,141],[35,141]].map(([x,y])=>point(x,y,44));
    g.save();g.transform((b[0]-a[0])/760,(b[1]-a[1])/760,(d[0]-a[0])/125,(d[1]-a[1])/125,...a);g.drawImage(panel,0,0,760,125);g.restore();
  }
  function draw(now){
    frame=0; w=host.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio||1,2.5);
    canvas.width=w*ratio;canvas.height=h*ratio;g.scale(ratio,ratio);g.translate(0,-canvas.offsetTop);
    const dt=stamp?Math.min(now-stamp,50):16;stamp=now;
    if(auto){angle=(angle+dt*.031+540)%360-180;orbit.value=angle}
    entrance=Math.max(0,entrance-dt/1050);
    yaw=flat?0:(angle-26*entrance**3)*Math.PI/180; pitch=flat?.12:.73;
    const cs=Math.abs(Math.cos(yaw)),sn=Math.abs(Math.sin(yaw));
    scale=Math.min(w/(830*cs+398*sn+30),h/((398*cs+830*sn)*Math.cos(pitch)+90*Math.sin(pitch)+28));
    if(auto||entrance)schedule();
    g.save();g.shadowBlur=30;g.shadowColor='#000';g.shadowOffsetY=20;
    box(0,0,-12,830,398,21,'#191a19','#0a0909','#111');g.restore();
    box(0,0,8,830,398,32,['#44413b','#0c0d0e'],'#1c1b19','#211814','#171819');
    box(18,1,42,794,149,43,['#585955','#151615'],'#100f0f','#222','#787266');
    panelFace();
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
      const x=51+i*125+j*28;
      if(i!==3)box(x-7,54+((j*13+i*19)%37),53,15,12,9,['#d2c19e','#353431','#9f947e'],'#111','#393831','#121212');
      box(x-8,110,50,19,15,6,j===i%4?['#ffe4a3','#e68e36']:['#7f827d','#363733'],'#111','#282823','#0c0c0c');
    }
    box(421,49,49,103,50,5,'#0c1716','#121412','#444','#ad9769');
    for(let i=0;i<26;i++){
      const length=3+Math.abs(Math.sin(.3*i)*Math.cos(.17*i+Number(host.dataset.tone||0)))*35;
      box(425+i*3.7,94-length,50,2,length,1,'#76e3ca','#2c7566','#173');
    }
    box(26,149,14,778,6,6,'#a44b34','#621e1a','#621e1a');
    for(const x of [0,803]){
      box(x,0,48,27,398,72,['#854c2e','#bf8351','#66361f','#c68351'],'#824e2e','#67381e','#51331c');
      for(let i=0;i<12;i++)box(x+1.5+i*2,2,48.1,.7,393,.1,'#461d0e42','#48280c','#24190c');
      for(const y of [12,382])box(x+10,y,49,6,6,2,'#d7c3a3','#322','#161616');
    }
    const count=keys.filter(k=>k.classList.contains('hk-w')).length, unit=770/count;
    let i=0;
    for(const k of keys){
      const black=k.classList.contains('hk-b'), down=k.matches('.hit,.ok,.play,.ctrl-sel,.press');
      const x=black?30+parseFloat(k.dataset.pos)*7.7-unit*.305:30+i++*unit;
      const z=black?46:20, len=black?139:223, wide=black?unit*.61:unit-1.6;
      const top=down?['#bc782c','#ffda7e','#ffb844']:black?['#171819','#414340','#171819','#333538']:['#bcb6a6','#f6f5eb','#fffef9','#e2dfd3'];
      const y=154, level=z-(down?7:0);
      if(black){g.save();g.shadowColor='#18140fc9';g.shadowBlur=7*scale;g.shadowOffsetX=4*scale;g.shadowOffsetY=6*scale}
      let poly=box(x,y,level,wide,len,black?26:19,top,black?'#090a0a':'#aea99b',black?'#141414':'#827d74',black?'#080909':'#918d83');
      if(black)g.restore();
      const left=Math.min(...poly.map(a=>a[0])),right=Math.max(...poly.map(a=>a[0])),up=Math.min(...poly.map(a=>a[1])),bottom=Math.max(...poly.map(a=>a[1]));
      k.style.cssText='--x:'+left+'px;--y:'+up+'px;--w:'+(right-left)+'px;--h:'+(bottom-up)+'px;clip-path:polygon('+poly.map(a=>(a[0]-left)+'px '+(a[1]-up)+'px').join(',')+');';
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
  keys.forEach(k=>{
    k.dataset.pos=k.style.left||'0%';
    k.addEventListener('pointerdown',()=>{setAuto(false);host.dataset.tone=k.dataset.midi;k.classList.add('press');schedule()});
    const release=()=>k.classList.remove('press');
    for(const ev of ['pointerup','pointercancel','pointerleave','lostpointercapture'])k.addEventListener(ev,release);
    new MutationObserver(schedule).observe(k,{attributes:true,attributeFilter:['class']});
  });
  view.onclick=()=>{setAuto(false);entrance=0;flat=!flat;view.setAttribute('aria-pressed',flat);view.textContent=flat?'В перспективе':'Вид сверху';schedule()};
  new ResizeObserver(schedule).observe(host);
  schedule();
}
