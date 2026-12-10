(()=>{
const section=document.getElementById('scratch-gifts');if(!section)return;const calc=section.querySelector('#calculator'),out=document.querySelector('#total'),note=document.querySelector('#quote-note');function update(){const music=calc.querySelector('[data-extra]').checked?150:0;const motion=calc.querySelector('[name=animation]:checked').value;const cost=(590+music+(motion==='request'?0:Number(motion))).toLocaleString('ru-RU');const order=section.querySelector('#scratch-custom-order');
 const text='Здравствуйте, Марина! Хочу обсудить индивидуальную открытку. '+(music?'Добавить музыку. ':'')+(motion==='request'?'Нужна сложная анимация. ':motion==='300'?'Нужна простая анимация. ':'')+'Ориентир без дополнительных договорённостей: от '+cost+' ₽.';
 order.href='https://t.me/Marina_x6?text='+encodeURIComponent(text);
 out.textContent='от\u00a0'+cost+'\u00a0₽';note.textContent=motion==='request'?'Сложная анимация не включена в расчёт. Её стоимость уточним отдельно.':'Окончательную стоимость согласуем до начала работы.';}calc.addEventListener('change',update);update();const modal=section.querySelector('#scratch-modal'),frame=section.querySelector('#scratch-modal-frame');
const orderLink=section.querySelector('#scratch-modal-order'),heading=section.querySelector('#scratch-modal-heading'),close=section.querySelector('#scratch-modal-close');
let opener=null,frameResize=null,closingByPointer=false;
const doResize=()=>{const main=frame.contentDocument?.querySelector('main');if(main)frame.style.setProperty('--scratch-frame-height',Math.ceil(main.getBoundingClientRect().height+5)+'px');};
for(const link of section.querySelectorAll('.folder-button')){
 link.addEventListener('click', e=>{
  if(typeof modal.showModal!=='function'||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();opener=link;
  const url=new URL(link.href);url.searchParams.set('embed','1');
  heading.textContent=link.querySelector('.pocket-title').textContent;
  frame.title=heading.textContent;
  orderLink.href=link.dataset.order;
  frame.style.removeProperty('--scratch-frame-height');modal.showModal();frame.src=url.href;close.focus();
 });
}
frame.addEventListener('load',()=>{
 frameResize?.disconnect();
 const main=frame.contentDocument?.querySelector('main');
 if(!modal.open||!main)return;
 doResize();frameResize=new ResizeObserver(doResize);frameResize.observe(main);
 frame.contentDocument.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();modal.close();}});
});
close.addEventListener('click',()=>modal.close());
modal.addEventListener('pointerdown',e=>{closingByPointer=e.target===modal;});
modal.addEventListener('click',e=>{if(closingByPointer&&e.target===modal)modal.close();closingByPointer=false;});
modal.addEventListener('close',()=>{frameResize?.disconnect();frame.removeAttribute('src');opener?.focus({preventScroll:true});opener=null;});
const route=section.querySelector('.album-route'),thread=route.querySelector('.album-thread'),line=thread.querySelector('path');
function albumLine(){
 const box=route.getBoundingClientRect(),[a,b,c,d]=[...route.querySelectorAll('.folder-window,.price-collage')].map(x=>x.getBoundingClientRect());
 if(!box.width||!d)return;
 const x=v=>Math.round(v-box.left),y=v=>Math.round(v-box.top);
 const pts=[[x(a.right-2),y(a.top+a.height*.46)],[x(b.left+2),y(b.top+b.height*.45)],[x(b.left+2),y(b.top+b.height*.67)],[x(c.right-2),y(c.top+c.height*.46)],[x(c.right-2),y(c.top+c.height*.63)],[x(d.left+2),y(d.top+d.height*.45)]];
 thread.setAttribute('viewBox','0 0 '+box.width+' '+box.height);
 const bend=(u,v)=>{const dx=(v[0]-u[0])*.62;return 'M '+u.join(' ')+' C '+(u[0]+dx)+' '+u[1]+' '+(v[0]-dx)+' '+v[1]+' '+v.join(' ');};
 line.setAttribute('d',bend(pts[0],pts[1])+' '+bend(pts[2],pts[3])+' '+bend(pts[4],pts[5]));
}
new ResizeObserver(albumLine).observe(route);document.fonts.ready.then(albumLine);

})();
