'use strict';

const release = audit.release;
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
    decision:`Ссылки «Сайт» и «Акции» исправлены. ${release.routeCheck} В Директе нужно проверить адрес объявления.`,
    ids:[1,2,3,10,11], tables:['Ошибки 404','Переадресации','Ссылки в HTML','Входы']
  },{
    name:'Индексация', summary:"До правок в поиске было 37 из 39 страниц услуг",
    text:"В выгрузке с обходами по 23 ноября 87 из 127 текущих URL отмечены в поиске. У 34 статус BAD_QUALITY, у Bellarti выбран другой адрес. Пять статей отсутствуют в файле.",
    decision:`Адрес Bellarti исправлен. Все 127 страниц отвечают 200. Вебмастер обработал ${release.queue} заявок на переобход, включая пять статей. Видимость в поиске проверяем отдельно.`,
    ids:[6,21,22,27,31,33],tables:['Индекс','Вне карт','Движение в поиске','Обход','Метаданные']
  },{
    name:'Онлайн-запись и телефоны',summary:`Проверено ${release.calls} из 343 ссылок на звонок`,
    text:`${release.post} ${release.bookingProgress} Общая кнопка Яндекса открывает одну процедуру от 4 500 ₽.`,
    decision:"Номер сайта приведён к +7 499 649-80-58. Цель Метрики обновлена. Для общей кнопки в Картах проверена прямая ссылка на выбор услуги.",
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
    decision:"Яндекс отклонил три из шести предложений. Проверить изображение клиники в shop/picture и загрузку фото специалистов.",
    ids:[14,15,16],tables:['Специалисты','Фид Яндекса','Состав','Фото и параметры']
  },{
    name:'Запросы и содержание',summary:"Три страницы получили 1 117 показов без кликов",
    text:"С 28 ноября по 11 декабря у страницы удаления сосудов 529 показов, коррекции бровей — 300, RSL — 288. У Morpheus8 четыре клика на 710 показов.",
    decision:`Обновлены заголовки и описания ${release.seo} страниц. На странице гипергидроза вместо заглушки размещены ссылка на прайс и прямая запись. Из четырёх статей добавлены переходы к услугам.`,
    ids:[20,25,26,29,30,32],tables:['Поиск','Фразы','Спрос и конкуренты','Редактура','Проекты метатегов']
  },{
    name:'Мобильный сайт и скорость',summary:'Исправлены 40 заголовков и две формы на 31 странице',
    text:"В тесте 13 декабря при ширине 390 пикселей блок Morpheus8 вышел за край на 144 пикселя. На главной медиана LCP по трём мобильным замерам — 15 секунд.",
    decision:'В 83 из 92 сравнений заголовков и форм был виден дефект. После правки он не повторился. Ещё восемь пар показывают страницу 404 и контакты. Проверили их на 19 и 8 ширинах соответственно.',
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
      <div class="decision"><h3>Результат и следующий шаг</h3><p>${t.decision}</p>${i===7?'<a class="text-link" href="before-after.html">Сравнить снимки</a>':''}</div>
      <div class="task-links"><b>Задачи</b>${t.ids.map(id=>taskLink(id)).join('')}</div>
      <div class="link-row">${t.tables.map(n=>dataLink(n)).join('')}</div>
    </article>`).join('')}</div></div>`;
}
const firstSteps=[
  {
    title:'Мобильная вёрстка',
    why:'Обрезались заголовки и подписи согласия под формами.',
    action:'Исправили 40 заголовков и две формы на 31 странице. На странице 404 добавили пояснение и кнопки перехода.',
    check:'Галерея содержит снимки блоков по исходным и обновлённым версиям сайта. Ширина в каждой паре одинакова.',
    tasks:[23,24]
  },{
    title:'Ссылки и запись',
    why:'Старый адрес пигментации дал 86 входов за 28 дней.',
    action:`В контактах разделили чат и канал Telegram. Заменили ${release.direct} из 48 коротких ссылок записи. Исправили /offers и /offers/. Все 50 старых адресов прошли проверку.`,
    check:release.routeCheck+" "+release.headerProgress,
    tasks:[1,2,3,4,7]
  },{
    title:'Поиск Яндекса',
    why:'В адресе Bellarti были пробелы. У трёх услуг было 1 117 показов без кликов.',
    action:`Исправили основной адрес Bellarti и обновили метатеги на ${release.seo} страницах. Все 127 заголовков и описаний уникальны. Исправлены вкладки 23 товаров. Яндекс обработал все ${release.queue} заявок на переобход.`,
    check:'Включение в поиск и рост кликов проверяются отдельно после обхода.',
    tasks:[6,25]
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
  return `${pageTitle('Что передать клинике','Остались две внешние задачи. Доступ к Тильде, Метрике и Вебмастеру уже есть.')}
    <article class="surface block message"><div class="spread"><h2>Сообщение для Re’Me</h2><button type="button" class="btn primary" data-action="copy">${icon('copy')}Скопировать</button></div>
    <p id="request-text">${esc(requestText)}</p></article>
    <div class="link-row section"><a class="btn" href="#plan/P0">${icon('list')}Задачи первого этапа</a>${dataLink('Контакты')}${dataLink('Ошибки 404')}${dataLink('Запись')}</div>`;
}
function hero() {
  const count=release.checked;
  return `<section class="hero">
    ${silk()}
    <div class="hero-copy">
      <div class="stamp"><span>reme-clinic.ru</span><i></i><time datetime="2026-12-14">14 декабря 2026</time></div>
      <h1>SEO-аудит <em>Re’Me</em></h1>
      <p>Проверены <strong>127 страниц</strong> из карт сайта. Обновлено <strong>${count}</strong>. Яндекс обработал <strong>${release.queue} заявок</strong> на переобход.</p>
      <div class="actions"><a href="before-after.html" class="btn light">${icon('file')}До и после · ${release.pairs} пар</a>
      <a class="btn ghost" href="#plan/P0">Срочные задачи</a></div>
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
    <p class="subtle">Срез Вебмастера до переобхода</p>
    <div class="ring-layout"><div class="ring" aria-hidden="true" style="background:conic-gradient(${segments.join(',')})"><div>
      <b>${percent(inSearch/indexRows.length)}</b><span>в поиске</span>
    </div></div><ul class="index-legend">${legend.join('')}</ul></div>
    <p class="note">В исходном срезе в поиске было 37 из 39 страниц услуг. У 32 из 50 товаров статус LOW_DEMAND.</p>
  </article>`;
}
function nextSteps(){
  const steps=firstSteps.map((step,i)=>`<article class="surface block">
    <div class="step-meta"><span>0${i+1}</span><div class="task-links">${step.tasks.map(id=>taskLink(id)).join('')}</div></div>
    <h3>${step.title}</h3><p>${step.action}</p>
    <details><summary>Причина и проверка</summary><p>${step.why}</p><p>${step.check}</p></details>
  </article>`).join('');
  return `<section class="section phase-one"><div class="section-head">
      <h2>Что изменилось</h2><a class="text-link" href="#flow">Две задачи для клиники ↗</a></div>
    <div class="steps">${steps}</div>
    <div class="decision phone-hold"><div class="task-links">${taskLink(5)}</div><p><strong>Единый номер +7 499 649-80-58.</strong> Проверено ${release.calls} из 343 ссылок на звонок. Цель Метрики обновлена.${release.phoneNext}</p></div>
    <p class="after-phase"><strong>Далее</strong> — переходы из Яндекса, <a class="text-link" href="${dataPath('Расхождения цен')}">35 расхождений с прайсом</a> и <a class="text-link" href="${dataPath('Специалисты')}">карточки специалистов</a>.</p>
  </section>`;
}
function overview(){
  return `${hero()}${nextSteps()}<section class="section"><div class="section-head">
    <h2>Показатели до правок</h2><span class="caption">Метрика за 16 ноября — 13 декабря 2026</span>
    </div>${kpis()}<div class="pair charts">${barChart()}${indexChart()}</div></section>`;
}
