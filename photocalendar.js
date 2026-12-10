(() => {
  'use strict';
  const root = document.querySelector('#fotokalendar');
  if (!root) return;
  const modal = root.querySelector('.pc-lightbox');
  const examples = Array.from(root.querySelectorAll('[data-pc-zoom]'));
  let active = 0;
  let motion;
  let closing = false;
  const large = modal.querySelector('.pc-lightbox-img');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function clearMotion() {
    motion?.cancel();
    motion = null;
    modal.classList.remove('pc-moving');
  }
  function showExample(index) {
    active = (index + examples.length) % examples.length;
    const a = examples[active];
    const thumb = a.querySelector('img');
    large.width = Number(thumb.getAttribute('width'));
    large.height = Number(thumb.getAttribute('height'));
    large.src = a.href;
    large.alt = thumb.alt;
    modal.querySelector('.pc-lightbox-count').textContent = (active + 1) + ' / ' + examples.length;
  }
  function thumbTransform(source, target) {
    if (!source.width || !target.width) return null;
    const scale = Math.min(source.width / target.width, source.height / target.height);
    const x = source.left + source.width/2 - target.left - target.width/2;
    const y = source.top + source.height/2 - target.top - target.height/2;
    return `translate(${x}px, ${y}px) scale(${scale})`;
  }
  function zoom(from, to, duration, onFinish) {
    modal.classList.add('pc-moving');
    const a = large.animate([{transform:from},{transform:to}],{
      duration,easing:'cubic-bezier(.22,.78,.19,1)',fill:'both'
    });
    motion = a;
    a.onfinish = () => {
      if (motion !== a) return;
      clearMotion();
      onFinish?.();
    };
  }
  function closeExample() {
    if (closing || !modal.open) return;
    const current = getComputedStyle(large).transform;
    clearMotion();
    const a = examples[active];
    const source = a.querySelector('img').getBoundingClientRect();
    const transform = thumbTransform(source, large.getBoundingClientRect());
    if (reduceMotion.matches || !large.animate || !transform ||
        source.bottom < 0 || source.top > innerHeight) {
      modal.close();
      return;
    }
    closing = true;
    zoom(current,transform,245,() => { closing = false; modal.close(); });
  }
  function changeExample(delta) {
    if (closing) return;
    clearMotion();
    showExample(active + delta);
  }
  if (typeof modal.showModal === 'function') {
    examples.forEach((a, index) => a.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (modal.open) return;
      a.focus({preventScroll:true});
      const source = a.querySelector('img').getBoundingClientRect();
      showExample(index);
      modal.showModal();
      if (reduceMotion.matches || !large.animate) return;
      const transform = thumbTransform(source,large.getBoundingClientRect());
      if (transform) zoom(transform,'none',440);
    }));
    modal.querySelector('.pc-lightbox-close').addEventListener('click',closeExample);
    modal.querySelector('[data-pc-prev]').addEventListener('click',() => changeExample(-1));
    modal.querySelector('[data-pc-next]').addEventListener('click',() => changeExample(1));
    modal.addEventListener('cancel',event => { event.preventDefault(); closeExample(); });
    modal.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        changeExample(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
    modal.addEventListener('click', event => {
      if (event.target !== modal) return;
      const box = modal.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) closeExample();
    });
  }

  const settings = root.querySelector('.pc-settings');
  const year = root.querySelector('#pc-year');
  const period = root.querySelector('#pc-period');
  const month = root.querySelector('#pc-month');
  const monthField = root.querySelector('#pc-month-field');
  const format = root.querySelector('#pc-format');
  const orientation = root.querySelector('#pc-orientation');
  const grid = root.querySelector('#pc-grid');
  const error = root.querySelector('#pc-year-error');
  const orders = root.querySelectorAll('#pc-order,[data-pc-order]');
  const base = new URL(orders[0].href);
  const orderMessage = base.searchParams.get('text');
  const now = new Date();
  year.value = now.getFullYear() + (now.getMonth() === 11 ? 1 : 0);
  const nameOfMonth = index => month.options[index].text;
  const weekdays = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  function utc(y,m,d) {
    const date = new Date(0);
    date.setUTCFullYear(y,m,d);
    return date;
  }
  function monthTable(y,m) {
    const offset = (utc(y,m,1).getUTCDay() + 6) % 7;
    const length = utc(y,m+1,0).getUTCDate();
    const table = document.createElement('table');
    table.className = 'pc-month';
    table.createCaption().textContent = nameOfMonth(m) + ' ' + y;
    const header = table.createTHead().insertRow();
    for (const day of weekdays) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = day;
      header.append(th);
    }
    const body = table.createTBody();
    for (let slot=0; slot < offset + length; ) {
      const row = body.insertRow();
      for (let c=0; c<7; c++,slot++) {
        const date = slot - offset + 1;
        row.insertCell().textContent = date > 0 && date <= length ? date : '';
      }
    }
    return table;
  }
  function render(checkEmpty = false) {
    const single = period.value === 'month';
    monthField.hidden = !single;
    const num = year.valueAsNumber;
    const goodYear = Number.isInteger(num) && num >= 1 && num <= 9999;
    const showError = !goodYear && (checkEmpty || year.value !== '' || year.validity.badInput);
    error.hidden = !showError;
    year.setAttribute('aria-invalid', String(showError));
    grid.replaceChildren();
    if (!goodYear) {
      orders.forEach(a => { a.href = base.href; });
      return;
    }
    const months = single ? [+month.value-1] : Array.from({length:12}, (_, i) => i);
    grid.append(...months.map(m => monthTable(num,m)));
    const parts = ['Год: ' + num + '.', 'Период: ' + (single ? nameOfMonth(+month.value-1) : 'весь год') + '.'];
    if (orientation.value) parts.push('Ориентация: ' + orientation.value + '.');
    if (format.value.trim()) parts.push('Формат: ' + format.value.trim() + '.');
    const url = new URL(base);
    url.searchParams.set('text', orderMessage + '\n' + parts.join('\n'));
    orders.forEach(a => { a.href = url.href; });
  }
  settings.hidden = false;
  settings.addEventListener('toggle', () => {
    if (!settings.open) return;
    render();
    document.dispatchEvent(new CustomEvent('hr-gift-calculator-open', {detail: 'photo_calendar'}));
  });
  settings.addEventListener('input', () => render());
  settings.addEventListener('change', () => render());
  year.addEventListener('blur', () => render(true));
})();
