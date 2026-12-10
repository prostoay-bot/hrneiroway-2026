(() => {
  'use strict';
  const dialog = document.querySelector('#nw-order');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const cfg = window.HRNewspaperPricing;
  const designs = new Map([...document.querySelectorAll('[data-newspaper-design]')].map(card => [
    card.dataset.newspaperDesign, { name: card.querySelector('h2').textContent.trim(), button: card.querySelector('.nw-order-button') }
  ]));
  const el = id => document.getElementById(id);
  const title = el('nw-order-title'), total = el('nw-order-total'), options = el('nw-order-extras');
  const contact = el('nw-order-send'), note = el('nw-order-note'), date = el('nw-order-date');
  const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
  const priceOf = id => cfg.pricesByDesign[id] ?? cfg.basePrice;
  const isPrice = value => Number.isSafeInteger(value) && value > 0;
  const themes = new Map(Object.entries({editorial:"Газетный стиль",party:"Вечеринка",memories:"История в фотографиях"}));
  let active, origin, activeTheme;
  function refresh() {
    const base = priceOf(active);
    el("nw-order-price").textContent = isPrice(base) ? currency.format(base) : "Цена пока не указана";
    const totalRow = el("nw-order-total-row");
    if (!isPrice(base)) {
      total.textContent = '';
      totalRow.hidden = true;
      contact.removeAttribute('href');
      contact.hidden = true;
      note.textContent = 'Заказать можно будет после утверждения цены.';
      return;
    }
    const selected = [...options.querySelectorAll('input')].map(input => {
      const option = cfg.extras[Number(input.dataset.extra)];
      const count = option.perBlock ? Math.min(20, Math.max(0, Math.floor(input.valueAsNumber || 0))) : Number(input.checked);
      return { ...option, count };
    }).filter(option => option.count > 0);
    totalRow.hidden = selected.length === 0;
    const full = base + selected.reduce((sum, option) => sum + option.price * option.count, 0);
    total.textContent = currency.format(full);
    const lines = [
      'Здравствуйте! Хочу заказать персональную газету.',
      'Дизайн: «' + designs.get(active).name + '».',
      'Готовый шаблон с адаптацией текстов и заменой фото: ' + currency.format(base) + '.'
    ];
    if (activeTheme) lines.splice(2, 0, 'Оформление: «' + activeTheme + '».');
    selected.forEach(o => lines.push(o.name + (o.perBlock ? ' × ' + o.count : '') + ': ' + currency.format(o.price * o.count) + '.'));
    if (date.value) lines.push('К какой дате нужна газета: ' + date.value.split('-').reverse().join('.') + '.');
    lines.push('Предварительная стоимость: ' + currency.format(full) + '.');
    contact.href = 'https://t.me/Marina_x6?text=' + encodeURIComponent(lines.join('\n'));
    contact.hidden = false;
    note.textContent = 'Подтвержу окончательную стоимость после заявки. Кнопка откроет черновик в Telegram, без оплаты.';
  }
  function open(id, button, style) {
    if (!designs.has(id) || dialog.open || document.documentElement.dataset.giftCommerce === 'off') return;
    active = id; origin = button;
    activeTheme = id === "sobytie-dnya" ? (themes.get(style) || themes.get("editorial")) : "";
    const themeLabel = el("nw-order-theme");
    themeLabel.textContent = activeTheme ? "Оформление: " + activeTheme : "";
    themeLabel.hidden = !activeTheme;
    title.textContent = designs.get(id).name;
    date.value = '';
    el('nw-extras-details').open = false;
    dialog.querySelector('.nw-included').open = false;
    options.querySelectorAll('input').forEach(input => { if (input.type === 'number') input.value = '0'; else input.checked = false; });
    refresh();
    dialog.showModal();
    if (dialog.open) document.dispatchEvent(new CustomEvent('hr-gift-calculator-open', {detail: 'newspaper'}));
  }
  cfg.extras.forEach((option, i) => {
    if (!isPrice(option.price) || typeof option.name !== 'string') return;
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.dataset.extra = String(i);
    input.type = option.perBlock ? 'number' : 'checkbox';
    if (option.perBlock) {
      input.min = '0'; input.max = '20'; input.step = '1'; input.value = '0';
      input.inputMode = 'numeric';
    }
    const name = document.createElement('span');
    name.textContent = option.name;
    const price = document.createElement('span');
    price.className = 'nw-extra-price';
    price.textContent = '+' + currency.format(option.price) + (option.perBlock ? ' за блок' : '');
    label.append(input, name, price);
    options.append(label);
  });
  el('nw-extras-details').hidden = !options.querySelector('input');
  options.addEventListener('input', refresh);
  options.addEventListener('change', event => {
    const input = event.target;
    if (input.type === 'number') input.value = String(Math.min(20, Math.max(0, Math.floor(input.valueAsNumber || 0))));
    refresh();
  });
  date.addEventListener('input', refresh);
  designs.forEach((design, id) => {
    design.button.addEventListener('click', () => open(id, design.button));
  });
  dialog.addEventListener('close', () => origin?.focus({ preventScroll: true }));
  const allPrices = [...designs.keys()].map(priceOf);
  const introPrice = el('nw-intro-price');
  if (introPrice && allPrices.length && isPrice(allPrices[0]) && allPrices.every(p => p === allPrices[0])) {
    introPrice.textContent = 'От\u00a0' + currency.format(allPrices[0]);
    introPrice.hidden = false;
  }
  const params = new URLSearchParams(location.search);
  const requested = params.get('dizayn');
  if (designs.has(requested)) {
    const button = designs.get(requested).button;
    button.scrollIntoView({ block: 'center' });
    open(requested, button, params.get("oformlenie"));
  }
})();
