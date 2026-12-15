'use strict';
// Тамагочи: ничего не сохраняет и никуда не отправляет. Только реакции на кнопки.
(() => {
  const bubble = document.getElementById('bubble');
  const stage = document.getElementById('stage');
  const hearts = document.getElementById('hearts');
  if (!bubble || !stage || !hearts) return;

  const news = [
    'Пять страниц переписаны по прайсу и проверены обходом.',
    'Яндекс не упал: около 51 клика в неделю, как и раньше.',
    'Показы растут, а клики нет: страницы стоят на 2–3-й странице.',
    'Записи почти не измеряются: нужен счёт из SQNS.',
    'RSL на телефоне шире экрана. Пакет S19 ждёт решения.',
    'Ближайшая проверка: 22 декабря.',
  ];
  const feedLines = ['Ням! Цены по прайсу — вкусно.', 'Спасибо! Ещё немного данных, пожалуйста.', 'Сыта. Можно проверять страницы.'];
  const petLines = ['Мур.', 'Приятно. Продолжаем?', 'Клац! Это был комплимент.'];
  let n = 0;
  let timer;

  const say = (text) => {
    bubble.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => (bubble.textContent = 'Я слежу за задачами.'), 7000);
  };
  const play = (cls) => {
    stage.classList.remove('feed', 'pet');
    void stage.offsetWidth;
    stage.classList.add(cls);
  };
  const heart = () => {
    const h = document.createElement('span');
    h.className = 'heart';
    h.style.left = 40 + Math.random() * 45 + '%';
    h.innerHTML = '<svg viewBox="0 0 9 8" shape-rendering="crispEdges" width="18" height="16" fill="currentColor"><path d="M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z"/></svg>';
    hearts.append(h);
    setTimeout(() => h.remove(), 1500);
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  const actions = {
    feed() { play('feed'); say(pick(feedLines)); },
    pet() { play('pet'); say(pick(petLines)); for (let i = 0; i < 3; i++) setTimeout(heart, i * 160); },
    news() { say(news[n++ % news.length]); },
  };
  document.querySelectorAll('[data-pet]').forEach((b) => b.addEventListener('click', () => actions[b.dataset.pet]()));
  stage.addEventListener('click', actions.pet);
})();
