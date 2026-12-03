(function (root) {
  'use strict';
  const gifts = {
    'love-story': {
      id: 'love-story',
      name: 'Love Story',
      orderTitle: 'Создайте свою историю любви',
      orderSubtitle: 'Ваши фотографии, ваши воспоминания и ваша история в персональном цифровом подарке',
      description: 'Персональная история любви по готовой концепции',
      image: '/assets/images/personal-gifts/love-new-light.jpg',
      demoUrl: '/gift-demos/love-story/',
      basePrice: 1990,
      contact: 'Marina_x6',
      included: [
        'Персонализация готовой концепции: ваши имена и памятные даты',
        'Замена демонстрационных фотографий вашими и размещение готовых текстов',
        'Хронология отношений из трёх событий с просмотром фотографий',
        'Счётчик продолжительности отношений в днях, годах и месяцах',
        'Десять интерактивных карточек с признаниями, прогрессом открытия и финальным эффектом',
        'Секретное письмо в открывающемся конверте',
        'Все декоративные элементы, иллюстрации и анимации актуальной демонстрации',
        'Адаптация для телефона и компьютера',
        'Один раунд правок',
        'Публикация по индивидуальной ссылке на согласованный срок'
      ],
      categories: [
        { id: 'design', name: 'Дизайн и оформление', options: [
          { id: 'palette', name: 'Изменение цветовой гаммы', price: 300, type: 'toggle', description: 'Подберу цвета под вашу историю. Оформление готовой концепции уже входит в базу.' }
        ] },
        { id: 'photos', name: 'Фотографии', options: [
          { id: 'neuroPhotos', name: 'Генерация нейрофотографий', price: 100, type: 'quantity', max: 99, description: 'Создание новых изображений по согласованной идее. Укажите число фотографий.' },
          { id: 'photoEditing', name: 'Обработка фотографий', price: 100, type: 'quantity', max: 99, description: 'Дополнительная обработка ваших снимков. Обычная замена фото уже включена.' }
        ] },
        { id: 'texts', name: 'Тексты', options: [
          { id: 'writing', name: 'Помощь с написанием текстов', price: 300, type: 'toggle', description: 'Помогу сформулировать вашу историю и признания. Размещение готовых текстов уже включено.' },
          { id: 'storyBlocks', name: 'Дополнительный смысловой блок', price: 300, type: 'quantity', max: 99, description: 'Ещё одна глава или событие сверх трёх событий готовой хронологии.' }
        ] },
        { id: 'media', name: 'Музыка и видео', options: [
          { id: 'music', name: 'Музыкальное сопровождение', price: 200, type: 'toggle', description: 'Добавлю согласованную композицию с управлением воспроизведением.' },
          { id: 'video', name: 'Добавление готового видео', price: 300, type: 'toggle', description: 'Размещу готовое видео заказчика внутри подарка.' }
        ] },
        { id: 'interactive', name: 'Интерактивные элементы', options: [
          { id: 'interactiveBlocks', name: 'Дополнительный стандартный интерактивный блок', price: 500, type: 'quantity', max: 99, description: 'Новый блок сверх готового образца. Существующие карточки, фотографии и письмо уже включены.' },
          { id: 'animation', name: 'Дополнительная стандартная анимация', price: 500, type: 'toggle', description: 'Один новый эффект сверх анимаций, уже присутствующих в примере.' }
        ] },
        { id: 'materials', name: 'Дополнительные материалы', options: [
          { id: 'qrCard', name: 'Макет открытки с QR-кодом для печати', price: 300, type: 'toggle', description: 'Макет бумажной открытки со ссылкой на подарок. Саму печать заказываете отдельно.' }
        ] }
      ]
    }
  };
  const optionsOf = gift => gift.categories.flatMap(category => category.options);
  const money = value => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(value);
  function quantity(option, value) {
    if (option.type === 'toggle') return value === true || value === 1 ? 1 : 0;
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(option.max, Math.max(0, Math.floor(number))) : 0;
  }
  function calculate(gift, selection = {}) {
    const selected = optionsOf(gift).map(option => {
      const count = quantity(option, selection[option.id]);
      return { ...option, quantity: count, subtotal: count * option.price };
    }).filter(option => option.quantity > 0);
    const extras = selected.reduce((sum, option) => sum + option.subtotal, 0);
    return { base: gift.basePrice, extras, total: gift.basePrice + extras, selected };
  }
  function dateText(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const [year, month, day] = value.split('-').map(Number);
    return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(year, month - 1, day));
  }
  function message(gift, selection, wishes = {}) {
    const cost = calculate(gift, selection);
    const lines = [
      'Здравствуйте! Хочу заказать персональный подарок ' + gift.name + '.',
      '', 'Готовая концепция: ' + money(cost.base) + '.'
    ];
    if (cost.selected.length) {
      lines.push('', 'Дополнительные услуги:');
      cost.selected.forEach(option => lines.push('• ' + option.name + (option.type === 'quantity' ? ', ' + option.quantity + ' шт.' : '') + ': ' + money(option.subtotal) + '.'));
    }
    lines.push('', 'Предварительная стоимость: ' + money(cost.total) + '.');
    const fields = [['name', 'Имя'], ['occasion', 'Повод'], ['date', 'Желаемая дата готовности'], ['notes', 'Дополнительные пожелания']];
    const filled = fields.map(([id, label]) => {
      const value = String(wishes[id] || '').trim();
      return value ? label + ': ' + (id === 'date' ? dateText(value) : value) : '';
    }).filter(Boolean);
    if (filled.length) lines.push('', ...filled);
    return lines.join('\n');
  }
  const telegramUrl = (gift, text) => 'https://t.me/' + gift.contact + '?text=' + encodeURIComponent(text);
  const api = { gifts, optionsOf, money, quantity, calculate, message, telegramUrl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HRGiftCatalog = api;
})(typeof window !== 'undefined' ? window : globalThis);
