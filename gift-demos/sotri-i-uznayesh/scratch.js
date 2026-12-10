(() => {
 const picks=[...document.querySelectorAll('[data-pick]')];
 for(const b of picks)b.addEventListener('click',()=>{for(const x of picks){const yes=x===b;x.setAttribute('aria-pressed',String(yes));document.getElementById(x.dataset.pick).hidden=!yes;}document.body.dataset.theme=b.dataset.pick;});
 const selection=new URLSearchParams(location.search).get('example');
 if(selection)picks.find(b=>b.dataset.pick===selection)?.click();
 const palette={
 'foil-onyx':['#100f12','#1c191e','#30292b','#1a181c','#111013'],
 'foil-silver':['#9c94a7','#d8d4e2','#faf5f8','#a7a2b5','#ddd9e7'],
 'foil-champagne':['#b79c5d','#d3bd84','#f0daaa','#c0a871','#e4cf9e'],
 'foil-bronze':['#aa7b69','#d4a786','#f1c9a2','#b0806a','#e7bfa3']};
 for(const panel of document.querySelectorAll('.scratch')){
  const card=panel.closest('article'),secret=panel.querySelector('.secret'),action=card.querySelector('.reveal'),c=panel.querySelector('canvas'),ctx=c.getContext('2d'),shape=panel.dataset.shape;
  const stagePhoto=card.querySelector('.stage img');
  const wine=panel.classList.contains('foil-wine');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let flakeTime=0;
  function flakes(x,y,r){
   if(!wine||reduced.matches||performance.now()-flakeTime<36)return;
   flakeTime=performance.now();
   for(let i=0;i<4;i++){
    const a=Math.random()*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a);
    const chip=document.createElement('i');chip.className='scratch-chip';chip.setAttribute('aria-hidden','true');
    chip.style.cssText='left:'+(x+dx*r*.7)+'px;top:'+(y+dy*r*.7)+'px;background:'+['#d5a78d','#ac6e77','#edc5ac'][i%3];
    panel.append(chip);
    const anim=chip.animate([{opacity:.82,transform:'rotate(0)'},{opacity:0,transform:'translate('+dx*24+'px,'+(dy*18+11)+'px) rotate(145deg)'}],{duration:400,easing:'ease-out',fill:'forwards'});
    anim.onfinish=()=>chip.remove();
   }
  }
  const letterShapes={
   'С':'M24 16C29 4 15 -5 8 7C0 19 0 43 9 53C15 60 22 55 25 48M24 16Q21 18 21 14',
   'Ю':'M3 2V54M3 28H12M21 2C9 2 9 54 21 54S34 2 21 2Z',
   'Р':'M4 54V2H11C29 2 31 29 11 31H4',
   'П':'M4 54V2H24V54',
   'И':'M4 2V54L24 2V54',
   'З':'M5 10C7 -1 22 -2 23 12C24 20 18 25 11 26C22 24 28 36 24 47C21 59 7 58 4 49Q2 44 6 43',
   'Д':'M2 58V49H28V58M5 49C10 40 12 24 13 2H23V49',
   'Л':'M1 51C3 58 8 53 10 42L17 2L27 54',
   'Я':'M25 54V2H18C1 2 0 26 17 29H25M17 29L3 54',
   'Т':'M2 4Q13 0 28 3M15 3V54',
   'Е':'M24 2H5V54H24M5 27H22',
   'Б':'M24 2H5V54H13C31 54 30 25 14 25H5'
  };
  function dinnerLettering(box,rect,color){
   const lines=['СЮРПРИЗ','ДЛЯ ТЕБЯ'];
   const scale=Math.min(1.52,w*.57/238,box.height/123);
   const heights=[-63,6];
   ctx.strokeStyle=color;ctx.lineWidth=1.9;ctx.lineCap='round';ctx.lineJoin='round';
   lines.forEach((line,k)=>{
    const advance=[...line].map(letter=>letter===' '?18:letter==='Ю'?37:34);
    const full=advance.reduce((a,b)=>a+b,0)-4;
    ctx.save();ctx.translate(w/2-full*scale/2,box.top-rect.top+box.height/2+heights[k]*scale);
    ctx.scale(scale,scale);
    [...line].forEach((letter,i)=>{
     if(letterShapes[letter])ctx.stroke(new Path2D(letterShapes[letter]));
     ctx.translate(advance[i],0);
    });
    ctx.restore();
   });
  }
  function wineFace(){
   ctx.fillStyle=getComputedStyle(panel).getPropertyValue('--dinner-cover-color').trim()||'#E10600';ctx.fillRect(0,0,w,h);
   let seed=31;
   for(let i=0;i<w*h/24;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed/4294967296*w;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=seed/4294967296*h;ctx.fillStyle=i%2?'#fff0db12':'#1e101928';ctx.fillRect(x,y,1.1,.7);}
   const heart=new Path2D('M1 25C-12 13-30 3-27-11C-25-23-10-23-2-9C1-21 14-34 24-26C39-14 16 12 1 25ZM1 24C-8 13-29 2-24-13C-20-23-10-20-2-9C4-20 14-30 23-24C34-16 18 9 1 24');
   const heartScale=Math.max(.50,Math.min(1,w/680));
   const side=Math.max(31,Math.min(w*.21,(w-177)/2-12));
   for(const [x,y,angle,mirror] of [[side,h*.47,-.18,1],[w-side,h*.46,.17,-1]]){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(heartScale*mirror,heartScale);
    ctx.strokeStyle='#ffe0ca';ctx.lineWidth=2.05;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(heart);ctx.restore();
   }
   const rect=panel.getBoundingClientRect();
   for(const el of panel.querySelectorAll('.dinner-cover span')){
    const style=getComputedStyle(el),b=el.getBoundingClientRect(),size=parseFloat(style.fontSize),spacing=parseFloat(style.letterSpacing)||0;
    if(el.classList.contains('dinner-cover-title')){dinnerLettering(b,rect,style.color);continue;}
    ctx.font='italic 400 '+size+'px Georgia';ctx.letterSpacing=spacing+'px';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=style.color;
    const lines=el.innerText.split('\n'),lineHeight=b.height/lines.length;
    lines.forEach((line,i)=>ctx.fillText(line,b.x-rect.x+b.width/2,b.y-rect.y+(i+.5)*lineHeight));
   }
  }

  const colors=palette[[...panel.classList].find(s=>s in palette)];
  let w=0,h=0,opened=false,pid=null,previous=null,strokes=[],erased=new Set(),count=0;
  const NX=28,NY=14;
  function member(x,y){if(shape==='ellipse')return ((x-.5)/.47)**2+((y-.5)/.46)**2<=1;if(shape==='heart'){const u=(x-.5)*2.18,v=(.47-y)*2.37;return (u*u+v*v-1)**3-u*u*v*v*v<.03;}return true;}
  function paint(){
   if(!ctx||panel.clientWidth<1||panel.clientHeight<1)return;
   const nw=panel.clientWidth,nh=panel.clientHeight,d=Math.min(2,window.devicePixelRatio||1);
   if(nw===w&&nh===h&&c.width)return;
   w=nw;h=nh;c.width=Math.round(w*d);c.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);ctx.globalCompositeOperation='source-over';
   if(wine){wineFace();}else if(panel.classList.contains('foil-onyx')){
    ctx.fillStyle='#0b0c0d';ctx.fillRect(0,0,w,h);
    // Abstract colour behind the sandblasted surface, never the hidden ticket.
    ctx.save();ctx.scale(w,h);
    for(const [x,y,r,middle,outer] of [
     [.12,.73,.52,'#626970','#1d252b'],
     [.88,.12,.46,'#655b50','#302823'],
     [.84,1.08,.43,'#464b54','#262830']
    ]){
     const glow=ctx.createRadialGradient(x,y,.035,x,y,r);
     glow.addColorStop(0,middle);glow.addColorStop(.60,outer);glow.addColorStop(1,'#0000');
     ctx.fillStyle=glow;ctx.fillRect(0,0,1,1);
    }
    ctx.restore();
    let grit=67;
    const dot=()=>{grit=(Math.imul(grit,1664525)+1013904223)>>>0;return grit/4294967296;};
    for(let i=0;i<w*h/5;i++){
     ctx.fillStyle=i%2?'#f6f2ed19':'#0004';ctx.fillRect(dot()*w,dot()*h,.9,.9);
    }
    const edge=Math.min(15,w*.04,h*.045);
    for(const [x,y,W,H,dx,dy,opacity] of [[0,0,w,edge,0,edge,.38],[0,h-edge,w,edge,0,-edge,.29],[0,0,edge,h,edge,0,.32],[w-edge,0,edge,h,-edge,0,.22]]){
     const startX=dx<0?x+W:x,startY=dy<0?y+H:y;
     const frost=ctx.createLinearGradient(startX,startY,startX+dx,startY+dy);
     frost.addColorStop(0,'rgba(214,222,225,'+opacity+')');frost.addColorStop(.3,'rgba(165,176,183,'+opacity*.34+')');frost.addColorStop(1,'#0000');
     ctx.fillStyle=frost;ctx.fillRect(x,y,W,H);
    }
   }else{
   const g=ctx.createLinearGradient(0,h,w,0);for(let i=0;i<5;i++)g.addColorStop(i*.25,colors[i]);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   let seed=19;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};for(let i=0;i<w*h/16;i++){ctx.fillStyle=panel.classList.contains('foil-onyx')?(i%2?'#0002':'#e5c08b24'):(i%2?'rgba(55,39,31,.11)':'rgba(255,249,221,.39)');ctx.fillRect(rand()*w,rand()*h,1+rand()*2,.35+rand()*.85);}
   }
   erased.clear();count=0;for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)if(member((x+.5)/NX,(y+.5)/NY))count++;
   let p=null;for(const next of strokes){if(next)erase(next,p);p=next;}
   panel.classList.add('ready');
  }
  function reveal(){
   if(opened)return;opened=true;pid=null;previous=null;panel.classList.add('ready','started','open');secret.setAttribute('aria-hidden','false');secret.setAttribute('aria-live','polite');action.textContent='Попробовать ещё раз';card.classList.add('is-revealed');stagePhoto?.setAttribute('aria-hidden','false');
  }
  function reset(){
   opened=false;pid=null;previous=null;strokes=[];erased.clear();w=0;h=0;panel.classList.remove('ready','started','open');secret.setAttribute('aria-hidden','true');secret.removeAttribute('aria-live');action.textContent='Открыть без стирания';card.classList.remove('is-revealed');stagePhoto?.setAttribute('aria-hidden','true');paint();
  }
  function erase(pt,last){
   const X=pt.x*w,Y=pt.y*h,A=(last?.x??pt.x)*w,B=(last?.y??pt.y)*h,r=wine?Math.max(26,Math.min(44,w*.092)):Math.max(18,Math.min(29,w*.087));
   ctx.globalCompositeOperation='destination-out';ctx.strokeStyle='#000';ctx.fillStyle='#000';ctx.lineWidth=2*r;ctx.lineCap='round';
   ctx.beginPath();ctx.arc(X,Y,r,0,2*Math.PI);ctx.fill();if(last){ctx.beginPath();ctx.moveTo(A,B);ctx.lineTo(X,Y);ctx.stroke();}
   const dx=X-A,dy=Y-B,v=dx*dx+dy*dy;
   if(wine){
    const radius=r,n=Math.max(1,Math.ceil(Math.sqrt(v)/7));
    for(let j=0;j<=n;j++){
     const a=A+dx*j/n,b=B+dy*j/n;
     for(let k=0;k<6;k++){
      const t=k*Math.PI/3+Math.sin(a*2+b)*.45, edge=radius*(.87+.12*Math.sin(a+b+k*3));
      ctx.beginPath();ctx.arc(a+Math.cos(t)*edge,b+Math.sin(t)*edge,1.4+2.5*Math.abs(Math.sin(a*.3+b+k)),0,Math.PI*2);ctx.fill();
     }
    }
   }
   for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){
    const fx=(x+.5)/NX,fy=(y+.5)/NY,i=y*NX+x;if(!member(fx,fy)||erased.has(i))continue;
    const px=fx*w-A,py=fy*h-B,u=v?Math.max(0,Math.min(1,(px*dx+py*dy)/v)):0;
    if(Math.hypot(px-u*dx,py-u*dy)<=r)erased.add(i);
   }
  }
  function step(e){
   if(!w||!h)return;const b=c.getBoundingClientRect(),p={x:(e.clientX-b.left)/w,y:(e.clientY-b.top)/h};
   strokes.push(p);erase(p,previous);previous=p;flakes(p.x*w,p.y*h,23);if(erased.size>=Math.ceil(count*(wine?.76:.43)))reveal();
  }
  if(ctx){paint();new ResizeObserver(paint).observe(panel);
    c.addEventListener('pointerdown',e=>{if(opened||pid!==null||e.button!==0)return;pid=e.pointerId;c.setPointerCapture(pid);panel.classList.add('started');strokes.push(null);step(e)});
    c.addEventListener('pointermove',e=>{if(!opened&&e.pointerId===pid)step(e)});
    for(const t of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(t,e=>{if(e.pointerId===pid){pid=null;previous=null}});
  }else c.hidden=true;
  action.addEventListener('click',()=>opened?reset():reveal());
 }
})();
