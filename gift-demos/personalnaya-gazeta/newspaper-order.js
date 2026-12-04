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
    const selected = [...options.querySelectorAll('input:checked')].map(input => cfg.extras[Number(input.value)]);
    const hasQuote = selected.some(option => !isPrice(option.price));
    totalRow.hidden = selected.length === 0;
    const full = base + selected.reduce((sum, option) => sum + (isPrice(option.price) ? option.price : 0), 0);
    total.textContent = currency.format(full) + (hasQuote ? ' + дополнения' : '');
    const lines = [
      'Здравствуйте! Хочу заказать персональную газету.',
      'Дизайн: «' + designs.get(active).name + '».',
      'Готовый шаблон с адаптацией текстов и заменой фото: ' + currency.format(base) + '.'
    ];
    if (activeTheme) lines.splice(2, 0, 'Оформление: «' + activeTheme + '».');
    selected.forEach(o => lines.push(o.name + ': ' + (isPrice(o.price) ? currency.format(o.price) : 'согласуем стоимость') + '.'));
    if (date.value) lines.push('К какой дате нужна газета: ' + date.value.split('-').reverse().join('.') + '.');
    lines.push(hasQuote ? 'Стоимость без дополнений по согласованию: ' + currency.format(full) + '.' : 'Итого: ' + currency.format(full) + '.');
    contact.href = 'https://t.me/Marina_x6?text=' + encodeURIComponent(lines.join('\n'));
    contact.hidden = false;
    note.textContent = (hasQuote ? 'Цена дополнений не включена. ' : '') + 'Откроется черновик сообщения в Telegram. Оплата на сайте не списывается.';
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
    options.querySelectorAll('input').forEach(input => { input.checked = false; });
    refresh();
    dialog.showModal();
  }
  cfg.extras.forEach((option, i) => {
    if ((!isPrice(option.price) && option.price !== null) || typeof option.name !== 'string') return;
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox'; input.value = String(i);
    label.append(input, document.createTextNode(option.name + (isPrice(option.price) ? ' · ' + currency.format(option.price) : '')));
    options.append(label);
  });
  el('nw-extras-details').hidden = !options.querySelector('input');
  options.addEventListener('change', refresh);
  date.addEventListener('input', refresh);
  designs.forEach((design, id) => {
    design.button.addEventListener('click', () => open(id, design.button));
    const badge = design.button.closest('.nw-card').querySelector('.nw-card-price');
    if (badge && isPrice(priceOf(id))) {
      badge.textContent = currency.format(priceOf(id));
      badge.hidden = false;
    }
  });
  dialog.addEventListener('close', () => origin?.focus({ preventScroll: true }));
  const allPrices = [...designs.keys()].map(priceOf);
  const introPrice = el('nw-intro-price');
  if (introPrice && allPrices.length && isPrice(allPrices[0]) && allPrices.every(p => p === allPrices[0])) {
    introPrice.textContent = currency.format(allPrices[0]);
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
