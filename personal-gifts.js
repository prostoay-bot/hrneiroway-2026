'use strict';

document.querySelector('.gifts-cover-photo')?.addEventListener('click', event => {
  const photo = event.currentTarget;
  const inColor = photo.getAttribute('aria-pressed') !== 'true';
  photo.setAttribute('aria-pressed', String(inColor));
  photo.setAttribute('aria-description', inColor ? 'Показать коробки в чёрно-белом виде' : 'Показать коробки в цвете');
});
