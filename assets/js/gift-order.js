(() => {
  'use strict';
  const catalog = window.HRGiftCatalog;
  if (!catalog) return;
  const { gifts, money, quantity, calculate, message, telegramUrl } = catalog;
  let dialog, current, opener, selection = {}, wishValues = {}, currentText = '', scrollPosition = 0;
  const drafts = new Map();
  const node = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  function button(text, className) {
    const element = node('button', className, text);
    element.type = 'button';
    return element;
  }
  const commerceEnabled = () => document.documentElement.dataset.giftCommerce !== 'off';
  function fitDialog() {
    if (!dialog?.open) return;
    const viewport = window.visualViewport;
    const height = viewport?.height || window.innerHeight;
    const top = viewport?.offsetTop || 0;
    dialog.style.height = Math.min(800, Math.floor(height * .9)) + 'px';
    dialog.style.maxHeight = Math.floor(height * .9) + 'px';
    dialog.style.top = top + 'px';
    dialog.style.bottom = Math.max(0, window.innerHeight - top - height) + 'px';
    if (height < window.innerHeight - 80 && dialog.contains(document.activeElement)) {
      requestAnimationFrame(() => document.activeElement.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
    }
  }
  function makeDialog() {
    dialog = node('dialog', 'gift-order');
    dialog.id = 'gift-order-dialog';
    dialog.setAttribute('aria-labelledby', 'go-title');
    dialog.setAttribute('aria-describedby', 'go-intro');
    dialog.addEventListener('close', () => {
      drafts.set(current.id, { selection: { ...selection }, wishes: { ...wishValues } });
      document.body.classList.remove('gift-order-open');
      document.body.style.removeProperty('--go-scroll-top');
      window.scrollTo({ top: scrollPosition, behavior: 'instant' });
      opener?.focus({ preventScroll: true });
    });
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const controls = [...dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),summary,[tabindex="0"]')]
        .filter(element => element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden');
      const first = controls[0], last = controls[controls.length - 1];
      if (!first) return;
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active.id === 'go-title')) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault(); first.focus();
      }
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    document.body.append(dialog);
    window.addEventListener('resize', fitDialog);
    window.visualViewport?.addEventListener('resize', fitDialog);
    window.visualViewport?.addEventListener('scroll', fitDialog);
  }
  function optionRow(option) {
    const row = node('div', 'go-option');
    const info = node('div', 'go-option-info');
    const label = node('label', 'go-option-name', option.name);
    label.htmlFor = 'go-' + option.id;
    const description = node('p', 'go-option-description', option.description);
    description.id = 'go-help-' + option.id;
    const help = button('i', 'go-info');
    help.setAttribute('aria-label', 'Пояснение: ' + option.name);
    help.setAttribute('aria-expanded', 'false');
    help.setAttribute('aria-controls', description.id);
    description.hidden = true;
    help.addEventListener('click', () => {
      description.hidden = !description.hidden;
      help.setAttribute('aria-expanded', String(!description.hidden));
    });
    info.append(label, help);
    row.append(info, node('span', 'go-option-price', money(option.price) + (option.type === 'quantity' ? ' / шт.' : '')));
    if (option.type === 'toggle') {
      const input = node('input', 'go-checkbox');
      input.type = 'checkbox';
      input.id = label.htmlFor;
      input.checked = Boolean(selection[option.id]);
      input.setAttribute('aria-describedby', description.id);
      input.addEventListener('change', () => { selection[option.id] = input.checked; update(); });
      row.prepend(input);
    } else {
      const stepper = node('div', 'go-stepper');
      const minus = button('−', 'go-minus');
      minus.setAttribute('aria-label', 'Уменьшить: ' + option.name);
      const plus = button('+', 'go-plus');
      plus.setAttribute('aria-label', 'Увеличить: ' + option.name);
      const input = node('input', 'go-quantity');
      input.id = label.htmlFor;
      input.type = 'number';
      input.inputMode = 'numeric';
      input.min = '0'; input.max = String(option.max); input.step = '1';
      input.value = String(selection[option.id] || 0);
      input.setAttribute('aria-label', 'Количество: ' + option.name);
      input.setAttribute('aria-describedby', description.id);
      const sync = () => {
        const count = quantity(option, input.value);
        selection[option.id] = count;
        minus.disabled = count === 0;
        plus.disabled = count === option.max;
        if (input.value !== '') input.value = String(count);
        update();
      };
      input.addEventListener('input', sync);
      input.addEventListener('blur', () => { input.value = String(selection[option.id] || 0); });
      minus.addEventListener('click', () => { input.value = String((selection[option.id] || 0) - 1); sync(); });
      plus.addEventListener('click', () => { input.value = String((selection[option.id] || 0) + 1); sync(); });
      minus.disabled = !selection[option.id];
      plus.disabled = selection[option.id] === option.max;
      stepper.append(minus, input, plus);
      row.append(stepper);
    }
    row.append(description);
    return row;
  }
  function block(number, title) {
    const section = node('section', 'go-section');
    const heading = node('h3', 'go-section-title');
    heading.append(node('span', 'go-section-index', number), document.createTextNode(title));
    section.append(heading);
    return section;
  }
  function build(gift) {
    dialog.replaceChildren();
    const header = node('header', 'go-header');
    const heading = node('div', 'go-heading');
    const title = node('h2', '', gift.orderTitle || 'Ваш персональный подарок');
    title.id = 'go-title'; title.tabIndex = -1;
    const intro = node('p', '', gift.orderSubtitle || gift.description);
    intro.id = 'go-intro';
    heading.append(title, intro);
    const close = button('×', 'go-close');
    close.setAttribute('aria-label', 'Закрыть окно заказа');
    close.addEventListener('click', () => dialog.close());
    header.append(heading, close);
    const body = node('div', 'go-body');
    const main = node('div', 'go-main');
    const product = node('section', 'go-product-panel');
    product.setAttribute('aria-label', 'Ваш подарок');
    const overview = node('div', 'go-product');
    const image = node('img', 'go-preview');
    image.src = gift.image; image.alt = 'Превью подарка ' + gift.name; image.width = 1100; image.height = 773; image.decoding = 'async';
    const productInfo = node('div');
    productInfo.append(node('p', 'go-product-name', gift.name), node('p', 'go-product-description', gift.description), node('p', 'go-product-price', money(gift.basePrice)));
    const demo = node('a', 'go-demo-link', 'Посмотреть пример ↗');
    demo.href = gift.demoUrl; demo.target = '_blank'; demo.rel = 'noopener noreferrer';
    const isDemo = location.pathname.replace(/\/+$/, '') === gift.demoUrl.replace(/\/+$/, '');
    if (!isDemo) productInfo.append(demo);
    overview.append(image, productInfo);
    const details = node('details', 'go-included');
    details.open = matchMedia('(min-width: 900px)').matches;
    details.append(node('summary', '', 'В стоимость входит'));
    const list = node('ul');
    gift.included.forEach(item => list.append(node('li', '', item)));
    details.append(list, node('p', 'go-small', 'Музыкальное сопровождение — по желанию, отдельно.'));
    product.append(overview, details);
    const extras = block('02', 'Сделайте подарок особенным');
    extras.append(node('p', 'go-section-intro', 'Дополнения — по желанию. Все функции примера уже включены.'));
    gift.categories.forEach(category => {
      const group = node('fieldset', 'go-category');
      group.append(node('legend', '', category.name));
      category.options.forEach(option => group.append(optionRow(option)));
      extras.append(group);
    });
    extras.append(node('p', 'go-small', 'Индивидуальный дизайн, сложные изменения и нестандартные механики рассчитываются отдельно.'));
    const wishes = node('details', 'go-wishes');
    const wishesTitle = node('summary', '', 'Ваши пожелания');
    wishesTitle.append(node('span', '', 'необязательно'));
    wishes.append(wishesTitle);
    wishes.append(node('p', 'go-section-intro', 'Все поля необязательные. Личные материалы передадите позже в Telegram.'));
    const fields = node('div', 'go-fields');
    [
      { id: 'name', label: 'Ваше имя', type: 'text', max: 80, autocomplete: 'given-name' },
      { id: 'occasion', label: 'Повод для подарка', type: 'text', max: 120, placeholder: 'Например, годовщина отношений' },
      { id: 'date', label: 'Желаемая дата готовности', type: 'date' },
      { id: 'notes', label: 'Дополнительные пожелания', type: 'textarea', max: 1000, placeholder: 'Что важно учесть в вашей истории?' }
    ].forEach(field => {
      const label = node('label', field.id === 'notes' ? 'go-field go-field-wide' : 'go-field');
      label.append(node('span', '', field.label));
      const input = node(field.type === 'textarea' ? 'textarea' : 'input');
      if (field.type !== 'textarea') input.type = field.type;
      else input.rows = 3;
      input.name = field.id;
      if (field.max) input.maxLength = field.max;
      if (field.autocomplete) input.autocomplete = field.autocomplete;
      if (field.placeholder) input.placeholder = field.placeholder;
      input.value = wishValues[field.id] || '';
      input.addEventListener('input', () => { wishValues[field.id] = input.value; update(); });
      label.append(input); fields.append(label);
    });
    wishes.append(fields);
    const cost = node('details', 'go-cost-details');
    cost.id = 'go-cost-details';
    cost.append(node('summary', '', 'Проверить расчёт'));
    const summary = node('div', 'go-cost');
    const baseRow = node('p', 'go-cost-line');
    baseRow.append(node('span', '', 'Готовая концепция ' + gift.name), node('span', '', money(gift.basePrice)));
    summary.append(baseRow, node('ul', 'go-selected'));
    const extraRow = node('p', 'go-cost-line go-extras-line');
    extraRow.append(node('span', '', 'Стоимость дополнений'), node('span', 'go-extras-price'));
    const totalRow = node('p', 'go-cost-line go-summary-total');
    totalRow.append(node('span', '', 'Итого'), node('span', 'go-summary-total-value'));
    summary.append(extraRow, totalRow);
    cost.append(summary);
    main.append(product, extras);
    body.append(main, wishes, cost);
    const footer = node('footer', 'go-footer');
    const total = node('div', 'go-total');
    const breakdown = node('div', 'go-price-breakdown');
    breakdown.append(node('span', '', 'База ' + money(gift.basePrice)), node('span', 'go-footer-extras'));
    const breakdownToggle = button('Расчёт', 'go-breakdown-toggle');
    breakdownToggle.setAttribute('aria-controls', cost.id);
    breakdownToggle.setAttribute('aria-expanded', 'false');
    breakdownToggle.addEventListener('click', () => {
      cost.open = !cost.open;
      if (cost.open) cost.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
    cost.addEventListener('toggle', () => breakdownToggle.setAttribute('aria-expanded', String(cost.open)));
    breakdown.append(breakdownToggle);
    total.append(breakdown);
    const output = node('output', 'go-total-value');
    output.setAttribute('aria-live', 'polite'); output.setAttribute('aria-atomic', 'true');
    total.append(output);
    const action = node('a', 'go-submit', 'Оформить заказ');
    action.target = '_blank'; action.rel = 'noopener noreferrer';
    action.addEventListener('click', () => {
      const fallback = dialog.querySelector('.go-fallback');
      fallback.hidden = false;
      cost.open = true;
      requestAnimationFrame(() => fallback.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
    });
    const handoff = node('div', 'go-handoff');
    handoff.append(action, node('p', 'go-handoff-note', 'Обсудим детали вашего подарка в Telegram'));
    footer.append(total, handoff, node('p', 'go-terms', 'Окончательная стоимость, сроки изготовления и период доступности подарка по ссылке согласовываются индивидуально'));
    const fallback = node('details', 'go-fallback'); fallback.hidden = true;
    fallback.append(node('summary', '', 'Текст не появился в Telegram?'));
    fallback.append(node('p', '', 'Скопируйте заявку и вставьте её в переписку с @' + gift.contact + '. Сообщение отправляете только вы.'));
    const copy = button('Скопировать заявку', 'go-copy');
    const status = node('p', 'go-copy-status'); status.setAttribute('role', 'status');
    const text = node('textarea', 'go-copy-text'); text.readOnly = true; text.hidden = true;
    text.setAttribute('aria-label', 'Текст заявки для ручного копирования'); text.rows = 5;
    copy.addEventListener('click', async () => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(currentText);
        status.textContent = 'Заявка скопирована. Вставьте её в Telegram.';
      } catch (_) {
        text.hidden = false;
        text.focus(); text.select();
        status.textContent = 'Текст выделен. Скопируйте его вручную и вставьте в Telegram.';
      }
    });
    fallback.append(copy, status, text);
    // The fallback lives in the scrolled content, keeping the fixed action area compact.
    cost.append(fallback);
    dialog.append(header, body, footer);
    update();
  }
  function update() {
    const result = calculate(current, selection);
    const list = dialog.querySelector('.go-selected'); list.replaceChildren();
    if (!result.selected.length) list.append(node('li', 'go-empty', 'Без дополнительных услуг'));
    result.selected.forEach(option => {
      const row = node('li', 'go-cost-line');
      row.append(node('span', '', option.name + (option.type === 'quantity' ? ' × ' + option.quantity : '')), node('span', '', money(option.subtotal)));
      list.append(row);
    });
    dialog.querySelector('.go-extras-price').textContent = money(result.extras);
    dialog.querySelector('.go-footer-extras').textContent = '+ дополнения ' + money(result.extras);
    dialog.querySelector('.go-total-value').textContent = money(result.total);
    dialog.querySelector('.go-summary-total-value').textContent = money(result.total);
    currentText = message(current, selection, wishValues);
    dialog.querySelector('.go-submit').href = telegramUrl(current, currentText);
    dialog.querySelector('.go-copy-text').value = currentText;
    dialog.querySelector('.go-copy-status').textContent = '';
  }
  function open(id, source) {
    const gift = gifts[id];
    if (!gift || !commerceEnabled()) return;
    opener = source; current = gift;
    const draft = drafts.get(id);
    selection = { ...(draft?.selection || {}) }; wishValues = { ...(draft?.wishes || {}) };
    if (!dialog) makeDialog();
    build(gift);
    scrollPosition = window.scrollY;
    document.body.style.setProperty('--go-scroll-top', '-' + scrollPosition + 'px');
    document.body.classList.add('gift-order-open');
    const wasOpen = dialog.open;
    dialog.showModal();
    fitDialog();
    dialog.querySelector('.go-body').scrollTop = 0;
    dialog.querySelector('#go-title').focus({ preventScroll: true });
    // Emit only after the real calculator opened; never include customer selections.
    if (id === 'love-story' && !wasOpen && dialog.open) {
      document.dispatchEvent(new CustomEvent('hr-gift-calculator-open', {detail: 'love_story'}));
    }
  }
  document.querySelectorAll('[data-gift-base-price]').forEach(element => {
    const gift = gifts[element.dataset.giftBasePrice];
    if (gift) element.textContent = (element.dataset.giftPricePrefix || 'от ') + money(gift.basePrice);
  });
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-gift-order]');
    if (!trigger || !gifts[trigger.dataset.giftOrder]) return;
    if (!commerceEnabled()) { event.preventDefault(); return; }
    event.preventDefault(); open(trigger.dataset.giftOrder, trigger);
  });
})();
