'use strict';

const traffic = datasets.get('Трафик').rows;
const indexRows = datasets.get('Индекс').rows.filter(r=>['Основная','Магазин','Статьи'].includes(r[1]));
const inSearch = indexRows.filter(r=>r[3]==='SEARCHABLE').length;
const urgentRows = planRows.filter(r=>r[1]==='P0');
const comparisons = datasets.get('Расхождения цен').rows;
const differentPrices = new Set(comparisons.map(row=>row[1])).size;

function silk() {
  // The line motif from the original Re’Me report, drawn without external images.
  const rings=Array.from({length:142},(_,i)=>{
    const u=i/141,t=2*Math.PI*u;
    const x=318+148*Math.cos(t+.26),y=155+118*Math.sin(t+.26);
    const a=99+37*Math.sin(2*t-.1), b=51+26*Math.sin(2*t+.5);
    const f=n=>n.toFixed(2);
    return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" transform="rotate(${f(u*540+26)} ${f(x)} ${f(y)})" opacity="${f(.42+.25*(1+Math.sin(t+1.2)))}"/>`;
  }).join('');
  return `<svg aria-hidden="true" class="silk" viewBox="0 0 610 315" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="silk" x1="0" x2="1" y1="0" y2=".8"><stop stop-color="#72c5a4"/><stop offset=".5" stop-color="#e2ffe0"/><stop offset="1" stop-color="#69c2b0"/></linearGradient></defs>
    <g fill="none" stroke="url(#silk)" stroke-width="1.02" transform="rotate(-15 316 155)">${rings}</g></svg>`;
}

const topics=[
  {
    name:'Реклама и переходы', summary:"Два адреса дали 67,4% просмотров «404»",
    text:"У старой страницы пигментации 96 просмотров «404», у /offers — 55. Из 86 входов на первый адрес 85 отмечены меткой кампании 95987811083.",
    decision:"Сверить объявления и настроить 301. В копии блога «Акции» ведут на /#service. Сразу за якорем идёт блок специальных предложений.",
    ids:[1,2,3,10,11], tables:['Ошибки 404','Переадресации','Ссылки в HTML','Входы']
  },{
    name:'Индексация', summary:"В Яндексе есть 37 из 39 страниц услуг",
    text:"Из 127 адресов в картах сайта в поиске 89. У 34 статус LOW_DEMAND, у Bellarti выбран другой адрес, у трёх статей статус неизвестен.",
    decision:"Исправить адрес Bellarti. Проверить три статьи и девять адресов вне карт, которые возвращают 404.",
    ids:[6,21,22,27,31,33],tables:['Индекс','Вне карт','Движение в поиске','Обход','Метаданные']
  },{
    name:'Онлайн-запись и телефоны',summary:"У двух ссылок на запись не указан номер клиники",
    text:"В статье о блефаропластике пропущен orgid. Запись из Яндекса ведёт на удаление новообразования от 4 500 ₽. На 64 страницах подпись телефона отличается от номера набора.",
    decision:"Проверен общий вход в SQNS с orgid=15452. Для сайта согласован единый телефон. При запуске сверить цель Метрики и подмену по каналам.",
    ids:[4,5,7,19],tables:['Запись','Контакты','Контакты по блокам','Кнопки на телефоне']
  },{
    name:'Метрика и заявки',summary:"Два визита с экраном завершения записи",
    text:"В 294 визитах зафиксирован вход в форму, в 18 — нажатие кнопки, в двух — экран завершения. Эти группы могут пересекаться.",
    decision:"Проверить цели и переходы между доменами. Количество реальных записей можно подтвердить только по итогам SQNS.",
    ids:[8,9,34],tables:['Трафик','Цели','Срезы','Каналы']
  },{
    name:'Цены и площадки',summary:"35 расхождений по 30 позициям прайса",
    text:"28 сравнений с сайтом и семь с Картами дали разные суммы. Из 300 цен ПроДокторов предварительно сопоставлена 251. В 2ГИС видны 50 из 336 позиций.",
    decision:"Проверить по полученному прайсу объёмы, зоны и акции. В 31 описании Карт сверить упоминание метро «Берёзовая Роща».",
    ids:[12,13,17,18,28],tables:['Расхождения цен','Между страницами','Каталог','Карты','ПроДокторов']
  },{
    name:'Специалисты',summary:"У двух специалистов одна общая ссылка",
    text:"У Капустиной и Титовой в файле указан /about/#doctors. При этом все четыре персональные страницы есть в поиске.",
    decision:"Подставить персональные ссылки. Для Дарьи Капустиной использовать должность «косметолог-эстетист» из карточки. Спорные специальности проверить до отправки в Яндекс.",
    ids:[14,15,16],tables:['Специалисты','Фид Яндекса','Состав','Фото и параметры']
  },{
    name:'Запросы и содержание',summary:"Три страницы получили 1 117 показов без кликов",
    text:"С 28 ноября по 11 декабря у страницы удаления сосудов 529 показов, коррекции бровей — 300, RSL — 288. У Morpheus8 четыре клика на 710 показов.",
    decision:"Проверить позиции и заголовки этих услуг. Заполнить страницу гипергидроза. Для 39 услуг есть проекты заголовков и описаний.",
    ids:[20,25,26,29,30,32],tables:['Поиск','Фразы','Спрос и конкуренты','Редактура','Проекты метатегов']
  },{
    name:'Мобильный сайт и скорость',summary:"На 27 страницах содержимое выходит за край экрана",
    text:"В тесте 13 декабря при ширине 390 пикселей блок Morpheus8 вышел за край на 144 пикселя. На главной медиана LCP по трём мобильным замерам — 15 секунд.",
    decision:"Сначала проверить кнопки записи, ширину блоков и загрузку главной. Повторить тест на шести ширинах экрана.",
    ids:[23,24],tables:['Мобильный сайт','Скорость','Кнопки на телефоне']
  }
];
function auditView(section) {
  return `${pageTitle('Результаты аудита','Выберите тему или откройте задачу по её номеру.')}
    <div class="audit-grid"><aside class="toc surface" aria-label="Направления аудита">
      ${topics.map((t,i)=>`<a href="#audit/${i+1}" ${Number(section)===i+1?'aria-current="true"':''}><span>0${i+1}</span>${t.name}</a>`).join('')}
      <a class="method-link" href="${dataPath('Техническая база')}">${icon('file')} Источники</a>
    </aside>
    <div class="findings">${topics.map((t,i)=>`<article class="surface block finding" id="finding-${i+1}">
      <div class="label">0${i+1} / ${t.name}</div>
      <h2>${t.summary}</h2><p>${t.text}</p>
      <div class="decision"><h3>Что сделать</h3><p>${t.decision}</p></div>
      <div class="task-links"><b>Задачи</b>${t.ids.map(id=>taskLink(id)).join('')}</div>
      <div class="link-row">${t.tables.map(n=>dataLink(n)).join('')}</div>
    </article>`).join('')}</div></div>`;
}
const firstSteps=[
  {
    title:'Реклама и ссылки',
    why:'86 входов на старый адрес удаления пигментации за 28 дней.',
    action:'В черновиках исправлены «Акции» и «Сайт». Редирект проверен локально. Осталось включить его и сверить рекламу.',
    check:'Переход открывает нужную страницу без ошибки 404. Метки рекламы сохраняются.',
    tasks:[1,2,3]
  },{
    title:'Онлайн-запись',
    why:'В двух ссылках из статьи пропущен идентификатор клиники в SQNS.',
    action:'Две ссылки в копии статьи исправлены. Для Карт и Яндекс Врачей проверена запись без выбора процедуры.',
    check:'Открывается запись в Re’Me без заранее выбранной процедуры.',
    tasks:[4,7]
  },{
    title:'Страница Bellarti',
    why:'В canonical и og:url есть пробелы. Яндекс выбрал другой URL.',
    action:'В черновике исправлены адреса для поиска и соцсетей. После публикации нужен повторный обход Яндекса.',
    check:'Оба адреса ведут на страницу услуги. После обхода сверить выбор Яндекса.',
    tasks:[6]
  }
];
const requestText=`Добрый день! Просьба передать коллегам две правки.

1. В Директе проверьте объявление и быстрые ссылки по удалению пигментации, метка кампании 95987811083. Рабочий адрес — https://reme-clinic.ru/cosmetology/woman/udaleniye-pigmentatsii
Сохраните рекламные метки.

2. В Картах и Яндекс Врачах общая запись ведёт на одну процедуру. Поставьте для общей кнопки https://app3.sqns.ru/booking/booking?orgid=15452&utm_source=yandexmap#/main
В SQNS проверьте контактный телефон. Основной номер клиники — +7 499 649-80-58.`;
function taskLink(id,label) {
  const key='r'+String(id).padStart(2,'0');
  const r=evidence.get(key);
  return `<button type="button" data-action="inspect" data-id="${key}" aria-label="${esc(r[0]+' '+r[2])}" title="${esc(r[2])}">${esc(label||r[0])}</button>`;
}
function accessView() {
  return `${pageTitle('Что передать клинике','Правки сайта и Bellarti подготовлены в копиях. Для Директа и карточки нужны действия их владельцев.')}
    <article class="surface block message"><div class="spread"><h2>Сообщение для Re’Me</h2><button type="button" class="btn primary" data-action="copy">${icon('copy')}Скопировать</button></div>
    <p id="request-text">${esc(requestText)}</p></article>
    <div class="link-row section"><a class="btn" href="#plan/P0">${icon('list')}Задачи первого этапа</a>${dataLink('Контакты')}${dataLink('Ошибки 404')}${dataLink('Запись')}</div>`;
}
function hero() {
  const two=traffic[10][2]+traffic[11][2];
  return `<section class="hero">
    ${silk()}
    <div class="hero-copy">
      <div class="stamp"><span>reme-clinic.ru</span><i></i><time datetime="2026-12-14">14 декабря 2026</time></div>
      <h1>SEO-аудит <em>Re’Me</em></h1>
      <p>На старый адрес удаления пигментации и ссылку «Акции» пришлось <strong>${two} из ${traffic[9][2]} просмотров «404»</strong> за 28 дней. Исправления подготовлены в копиях.</p>
      <div class="actions"><a href="#flow" class="btn light">${icon('file')}Сообщение клинике</a>
      <a class="btn ghost" href="#plan/P0">Срочные задачи (${urgentRows.length})</a></div>
    </div>
  </section>`;
}
function kpis() {
  const card=(label,value,note,table,chip='',tone='')=>`<a href="${dataPath(table)}" class="kpi surface">
    <span>${label}</span><div class="metric"><strong>${value}</strong>${chip?`<span class="delta ${tone}">${chip}</span>`:''}</div><small>${note}</small></a>`;
  return `<div class="kpis">
    ${card('Визиты из поиска',number(traffic[3][2]),'Все домены счётчика','Трафик',signed(traffic[3][4]),'negative')}
    ${card('В поиске Яндекса',`${inSearch}<span> / ${indexRows.length}</span>`,'Адреса из трёх карт сайта','Индекс',percent(inSearch/indexRows.length))}
    ${card('Просмотры «404»',number(traffic[9][2]),'По заголовку страницы','Ошибки 404',signed(traffic[9][4]),'negative')}
    ${card('Цены для сверки',comparisons.length,`По ${differentPrices} позициям прайса`,'Расхождения цен')}
  </div>`;
}
function barChart() {
  const selected=[['Яндекс',4],['Google',5],['Реклама',6],['Прямые',7]];
  const max=Math.max(...selected.flatMap(([,i])=>traffic[i].slice(1,3)));
  return `<article class="surface block">
    <div class="spread"><h3>Источники визитов</h3><a class="text-link" href="${dataPath('Трафик')}">Все каналы</a></div>
    <div class="legend"><span><i class="dot green"></i>16 ноя — 13 дек</span><span><i class="dot grey"></i>19 окт — 15 ноя</span></div>
    <div class="bars">${selected.map(([label,i])=>{
      const [,previous,current]=traffic[i];
      return `<div class="bar-row"><span>${label}</span><div class="bar-pair">
        <div><div class="bar green" style="width:${100*current/max}%"></div><b>${number(current)}</b></div>
        <div><div class="bar grey" style="width:${100*previous/max}%"></div><span>${number(previous)}</span></div>
      </div></div>`;
    }).join('')}</div>
    <p class="note">Из Яндекса на 110 визитов меньше при тех же 130 посетителях.</p>
  </article>`;
}
function indexChart() {
  const items=[['SEARCHABLE','В поиске','green'],['LOW_DEMAND','Низкий спрос или ценность','ochre'],['Нет строки','Нет данных в выгрузках','grey'],['NOT_CANONICAL','Другой основной адрес','red']];
  let start=0;
  const segments=[],legend=[];
  for (const [code,label,color] of items){
    const n=indexRows.filter(r=>r[3]===code).length;
    const stop=start+100*n/indexRows.length;
    segments.push(`var(--${color}) ${start}% ${stop}%`);
    start=stop;
    legend.push(`<li><i class="dot ${color}"></i><span>${label}</span><strong>${n}</strong></li>`);
  }
  return `<article class="surface block">
    <div class="spread"><h3>Индексация в Яндексе</h3><a class="text-link" href="${dataPath('Индекс')}">По адресам</a></div>
    <p class="subtle">Срез Вебмастера от 14 декабря</p>
    <div class="ring-layout"><div class="ring" aria-hidden="true" style="background:conic-gradient(${segments.join(',')})"><div>
      <b>${percent(inSearch/indexRows.length)}</b><span>в поиске</span>
    </div></div><ul class="index-legend">${legend.join('')}</ul></div>
    <p class="note">В поиске 37 из 39 страниц услуг. У 32 из 50 товаров статус LOW_DEMAND.</p>
  </article>`;
}
function nextSteps(){
  const steps=firstSteps.map((step,i)=>`<article class="surface block">
    <div class="step-meta"><span>0${i+1}</span><div class="task-links">${step.tasks.map(id=>taskLink(id)).join('')}</div></div>
    <h3>${step.title}</h3><p>${step.action}</p>
    <details><summary>Причина и проверка</summary><p>${step.why}</p><p>${step.check}</p></details>
  </article>`).join('');
  return `<section class="section phase-one"><div class="section-head">
      <h2>Первый этап</h2><span class="caption">Публикация на сайте клиники после согласования</span></div>
    <div class="steps">${steps}</div>
    <div class="decision phone-hold"><div class="task-links">${taskLink(5)}</div><p><strong>Единый номер +7 499 649-80-58.</strong> В локальных копиях исправлены 343 ссылки звонка на 72 страницах. Перед запуском сверим цель Метрики.</p></div>
    <p class="after-phase"><strong>Затем</strong> сверим <a class="text-link" href="${dataPath('Расхождения цен')}">35 расхождений в ценах</a> и <a class="text-link" href="${dataPath('Специалисты')}">карточки специалистов</a> по полученным файлам.</p>
  </section>`;
}
function overview(){
  return `${hero()}${nextSteps()}<section class="section"><div class="section-head">
    <h2>Основные показатели</h2><span class="caption">Метрика за 16 ноября — 13 декабря 2026</span>
    </div>${kpis()}<div class="pair charts">${barChart()}${indexChart()}</div></section>`;
}
