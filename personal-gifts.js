(()=>{'use strict';const items=[['kitchen','Знакомая кухня из Бюро потерянного детства'],['tea','Чай в блюдце и сухарик'],['sewing','Коробка из-под печенья с нитками']];let index=0;const image=document.querySelector('#bureau-image'),count=document.querySelector('#bureau-count');function show(n){index=(n+items.length)%items.length;image.src='/assets/images/personal-gifts/'+items[index][0]+'-light.jpg';image.alt=items[index][1];count.textContent=String(index+1).padStart(2,'0')+' / 03';}document.querySelector('[data-prev]').addEventListener('click',()=>show(index-1));document.querySelector('[data-next]').addEventListener('click',()=>show(index+1));})();

document.querySelector('.gifts-cover-photo')?.addEventListener('click', event => {
  const photo = event.currentTarget;
  const inColor = photo.getAttribute('aria-pressed') !== 'true';
  photo.setAttribute('aria-pressed', String(inColor));
  photo.setAttribute('aria-label', inColor ? 'Показать коробки в чёрно-белом виде' : 'Показать коробки в цвете');
});
