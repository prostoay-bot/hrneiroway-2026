(()=>{
const section=document.getElementById('scratch-gifts');if(!section)return;const calc=section.querySelector('#calculator'),out=document.querySelector('#total'),note=document.querySelector('#quote-note');function update(){const music=calc.querySelector('[data-extra]').checked?150:0;const motion=calc.querySelector('[name=animation]:checked').value;const cost=(590+music+(motion==='request'?0:Number(motion))).toLocaleString('ru-RU');const order=section.querySelector('#scratch-custom-order');
 const text='Здравствуйте, Марина! Хочу обсудить индивидуальную открытку. '+(music?'Добавить музыку. ':'')+(motion==='request'?'Нужна сложная анимация. ':motion==='300'?'Нужна простая анимация. ':'')+'Ориентир без дополнительных договорённостей: от '+cost+' ₽.';
 order.href='https://t.me/Marina_x6?text='+encodeURIComponent(text);
 out.textContent='от\u00a0'+cost+'\u00a0₽';note.textContent=motion==='request'?'Сложная анимация не включена в расчёт. Её стоимость уточним отдельно.':'Окончательную стоимость согласуем до начала работы.';}calc.addEventListener('change',update);update();for(const button of section.querySelectorAll('.folder-button')){
 button.addEventListener('click',()=>{
  const open=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!open));
  button.querySelector('.pocket-cta>span').textContent=open?'Посмотреть открытку':'Свернуть';
  document.getElementById(button.getAttribute('aria-controls')).hidden=open;
 });
}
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
