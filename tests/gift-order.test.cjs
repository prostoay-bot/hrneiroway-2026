const { test } = require('node:test');
const assert = require('node:assert/strict');
const api = require('../assets/js/gift-order-config.js');
const gift = api.gifts['love-story'];

test('the base and the requested example cost the quoted amounts', () => {
  assert.equal(api.calculate(gift).total, 799);
  assert.equal(api.calculate(gift, { palette: true, neuroPhotos: 3, music: true }).total, 1399);
  assert.equal(api.calculate(gift, { palette: false, neuroPhotos: 0, music: false }).total, 799);
});
test('quantities cannot create negative, fractional or nonfinite charges', () => {
  for (const value of [-4, Infinity, NaN, 'invalid', '']) {
    assert.equal(api.calculate(gift, { neuroPhotos: value }).total, 799);
  }
  assert.equal(api.calculate(gift, { neuroPhotos: 2.9 }).total, 999);
  assert.equal(api.calculate(gift, { neuroPhotos: 999 }).total, 10699);
});
test('all ten additions are charged once with the correct units', () => {
  const options = api.optionsOf(gift);
  assert.equal(options.length, 10);
  assert.equal(new Set(options.map(option => option.id)).size, 10);
  const selection = Object.fromEntries(options.map(option => [option.id, option.type === 'toggle' ? true : 2]));
  const result = api.calculate(gift, selection);
  assert.equal(result.extras, 2750);
  assert.equal(result.total, 3549);
  assert.equal(result.selected.length, 10);
});
test('only selected additions and filled fields appear in the Telegram draft', () => {
  const message = api.message(gift, { palette: true, neuroPhotos: 3, music: true }, {
    name: 'Анна & Саша', occasion: 'годовщина', notes: 'Люблю 💕\nНовая строка'
  });
  const link = new URL(api.telegramUrl(gift, message));
  assert.equal(link.origin, 'https://t.me');
  assert.equal(link.pathname, '/Marina_x6');
  assert.equal(link.searchParams.get('text'), message);
  assert(message.includes('Анна & Саша'));
  assert(message.includes('3 шт.'));
  assert(!message.includes('Желаемая дата'));
  assert(!message.includes('Обработка фотографий'));
  assert(!api.message(gift, {}).includes('Дополнительные услуги:'));
});
test('a filled date is readable and optional blanks stay absent', () => {
  const message = api.message(gift, {}, { name: '  ', date: '2026-12-20' });
  assert(message.includes('20 декабря 2026'));
  assert(!message.includes('Имя:'));
});

test('the new quoted tariff is the single source for all additions', () => {
  assert.deepEqual(Object.fromEntries(api.optionsOf(gift).map(o => [o.id, o.price])), {
    palette: 200, neuroPhotos: 100, photoEditing: 100, writing: 300,
    storyBlocks: 200, music: 100, video: 150, interactiveBlocks: 350,
    animation: 300, qrCard: 200
  });
});
