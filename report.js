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
    name:'Реклама и переходы', summary:'Два адреса дали 67,4% просмотров «404»',
    text:'Из 224 просмотров с заголовком «404» за 28 дней 96 относятся к удалению пигментации и 55 к /offers. На старый путь пигментации было 86 входов, у 85 есть метка одной кампании. Как минимум 69 входов Метрика относит к Директу. Эти группы пересекаются.',
    decision:'Проверить назначения в рекламе и Яндекс Бизнесе. Сначала подтвердить адрес действующей услуги и раздела акций. Для смены адресов проверить точные правила 301 и сохранить метки кампаний.',
    ids:[1,2,3,10,11], tables:['Ошибки 404','Переадресации','Ссылки в HTML','Входы']
  },{
    name:'Индексация', summary:'37 из 39 страниц услуг присутствуют в Яндексе',
    text:'Все 127 URL из карт вернули HTTP 200. В Яндексе есть 89 точных совпадений. У 34 адресов статус LOW_DEMAND, у Bellarti другой канонический URL, три статьи отсутствуют в обоих списках. Из 107 уникальных адресов в выгрузке поиска 18 находятся вне текущих карт, из них девять теперь отвечают 404.',
    decision:'Исправить пробелы в canonical и og:url Bellarti. Изучить спрос и содержание страниц с LOW_DEMAND. Три статьи проверить отдельно по URL и дате обхода. Для Google нужен доступ в Search Console.',
    ids:[6,21,22,27,31,33],tables:['Индекс','Вне карт','Движение в поиске','Обход','Метаданные']
  },{
    name:'Онлайн-запись и телефоны',summary:'У двух ссылок из статьи отсутствует идентификатор клиники',
    text:'В статье о блефаропластике две ссылки SQNS без orgid. В актуальном HTML контактов параметр уже есть. Общая запись Яндекса при проверке 13 декабря открывала выбранную процедуру. На 64 страницах номер +7 499 372-27-97 подписан на ссылке набора +7 905 780-96-58. В Картах и сообщении клиники указан +7 499 649-80-58.',
    decision:'Вместе с администратором уточнить назначение номеров и работу UIS и Roistat. Повторить проверку на телефоне для прямого, поискового и рекламного визита. Ссылки из статьи и контактов проверять по отдельности.',
    ids:[4,5,7,19],tables:['Запись','Контакты','Контакты по блокам','Кнопки на телефоне']
  },{
    name:'Метрика и заявки',summary:'2 визита с экраном завершения требуют сверки с SQNS',
    text:'Из 2 328 визитов в счётчике 1 810 начались на основном домене. В отчёте по источникам учтено 2 308 визитов. Вход в форму отмечен в 294 визитах, нажатие кнопки записи в 18, экран завершения в двух. Это разные условия, которые могут пересекаться.',
    decision:'Сверить цели по ID и доменам, проверить путь через внешнюю форму. Запросить обезличенные суточные итоги по записям и отменам. Пока неизвестно, сколько обращений завершилось приёмом и оплатой.',
    ids:[8,9,34],tables:['Трафик','Цели','Срезы','Каналы']
  },{
    name:'Цены и площадки',summary:'35 расхождений по 30 позициям требуют согласования',
    text:'В файле клиники 369 позиций. Для 307 найдена как минимум одна предварительная пара. В 28 сравнениях с сайтом и семи с Картами суммы отличаются. Отдельные 19 сравнений между страницами частично пересекаются с этим списком. Разница может объясняться зоной, объёмом или акцией.',
    decision:'Получить действующий прайс с кодами и датой, подтвердить 24 пометки клиники. В 31 описании Карт проверить упоминание метро «Берёзовая Роща». На ПроДокторов из 300 открытых сумм предварительно сопоставлена 251. В 2ГИС видны 50 цен из 336 позиций.',
    ids:[12,13,17,18,28],tables:['Расхождения цен','Между страницами','Каталог','Карты','ПроДокторов']
  },{
    name:'Специалисты',summary:'У двух специалистов в файле общий адрес вместо персонального',
    text:'Файл клиники содержит 4 профиля. В карточке Яндекса видно 6 специалистов, на ПроДокторов 3, в выборке SQNS от 13 декабря — 7. Все четыре персональные страницы из проверки находятся в поиске. У Капустиной и Титовой в файле один URL /about/#doctors. Должности расходятся с представлением на сайте.',
    decision:'Подтвердить у медицинского руководителя состав, специальности, права на фото и цены приёма. Уточнить поставщика данных Яндекса, привести структуру фида к актуальному формату, сверить ссылки с записями и проверить результат обработки.',
    ids:[14,15,16],tables:['Специалисты','Фид Яндекса','Состав','Фото и параметры']
  },{
    name:'Запросы и содержание',summary:'Три страницы получили 1 117 показов без кликов',
    text:'За 28 ноября — 11 декабря в мониторинге запросов Яндекса 5 529 показов и 102 клика по 62 адресам. У страницы удаления сосудов 529 показов, у коррекции бровей 300, у RSL 288, все без кликов. У Morpheus8 четыре клика при 710 показах. На странице гипергидроза сохранилась текстовая заглушка.',
    decision:'Для этих тем проверить позиции по запросам, содержание страницы и отображение в выдаче. Сверить с клиникой варианты лечения и цены. Для 39 услуг подготовлены проекты Title, H1 и Description. Им нужна редакторская и медицинская проверка.',
    ids:[20,25,26,29,30,32],tables:['Поиск','Фразы','Спрос и конкуренты','Редактура','Проекты метатегов']
  },{
    name:'Мобильный сайт и скорость',summary:'На ширине 390 пикселей у 27 страниц есть выход за экран',
    text:'В тесте 13 декабря на странице Morpheus8 зафиксирован выход за край на 144 пикселя. Медиана времени появления основного элемента на главной по трём лабораторным запускам на телефоне составила 15,04 секунды. У части страниц замеры неполные.',
    decision:'Повторить замеры в тех же условиях и на реальном устройстве. Начать с первого экрана главной и блоков, которые мешают читать страницу или открыть запись. После правок перепроверить шесть размеров экрана.',
    ids:[23,24],tables:['Мобильный сайт','Скорость','Кнопки на телефоне']
  }
];
function auditView(section) {
  return `${pageTitle('Результаты аудита','Что обнаружено, как проверить и какие изменения предложены. Все показатели относятся к датам исходных выборок.')}
    <div class="audit-grid"><aside class="toc surface" aria-label="Направления аудита">
      ${topics.map((t,i)=>`<a href="#audit/${i+1}" ${Number(section)===i+1?'aria-current="true"':''}><span>0${i+1}</span>${t.name}</a>`).join('')}
      <a class="method-link" href="${dataPath('Техническая база')}">${icon('file')} Источники</a>
    </aside>
    <div class="findings">${topics.map((t,i)=>`<article class="surface block finding" id="finding-${i+1}">
      <div class="label">0${i+1} / ${t.name}</div>
      <h2>${t.summary}</h2><p>${t.text}</p>
      <div class="decision"><h3>Что сделать</h3><p>${t.decision}</p></div>
      <div class="task-links"><b>Задачи</b>${t.ids.map(id=>{
        const key='r'+String(id).padStart(2,'0'), task=evidence.get(key);
        return `<button type="button" data-action="inspect" data-id="${key}" title="${esc(task[2])}">${task[0]}</button>`;
      }).join('')}</div>
      <div class="link-row">${t.tables.map(n=>dataLink(n)).join('')}</div>
    </article>`).join('')}</div></div>`;
}
const requestText=`Коллеги, добрый день! Аудит Re’Me готов. Для первого этапа просим:

1. Доступ по роли к Яндекс Бизнесу и рекламным кампаниям. В первую очередь нужно проверить ссылку в кампании 95987811083 и кнопку записи в Картах.
2. Подтвердить основной телефон, схему подмены номеров в UIS и Roistat и общую ссылку SQNS для организации 15452. Нужны обезличенные итоги записей и отмен по дням.
3. Утверждённый прайс с кодами, датой действия и акциями, актуальный список специалистов с должностями, ценами приёма и ссылками на запись. Подскажите, кто обновляет данные врачей и услуг в Яндексе.
4. Для следующего этапа — доступы к ПроДокторов и 2ГИС, просмотр Google Search Console.

Тильда, Метрика и Вебмастер уже доступны для проверки. Просим назвать ответственного за согласование текстов, цен и публикации. Пароли и данные пациентов присылать не нужно.`;
function accessView() {
  return `${pageTitle('Доступы и решения','Для просмотра уже открыты Тильда, Яндекс Метрика и Вебмастер. Для внедрения нужно согласовать роли, исходные данные и ответственного за публикацию.')}
    <article class="surface block message"><div class="spread"><h2>Сообщение для Re’Me</h2><button type="button" class="btn primary" data-action="copy">${icon('copy')}Скопировать</button></div>
    <p id="request-text">${esc(requestText)}</p></article>
    <section class="section"><div class="section-head"><h2>По направлениям</h2>${dataLink('От клиники','Открыть таблицу')}</div>
      <div class="request-grid">${datasets.get('От клиники').rows.map(([topic,who,what,why,ids])=>`<article class="surface block">
        <div class="spread"><span class="label">${esc(topic)}</span><small>${esc(ids)}</small></div>
        <h3>${esc(who)}</h3><p>${esc(what)}</p><p class="note">${esc(why)}</p>
      </article>`).join('')}</div>
    </section>`;
}
function hero() {
  return `<section class="hero">
    ${silk()}
    <div class="hero-copy">
      <div class="stamp"><span>reme-clinic.ru</span><i></i><time datetime="2026-12-14">14 декабря 2026</time></div>
      <h1>SEO-аудит <em>Re’Me</em></h1>
      <p>Начать стоит с рекламы и записи. За 28 дней на старую страницу удаления пигментации пришлось <strong>86 входов</strong>. Сейчас адрес возвращает ошибку 404.</p>
      <div class="actions"><a href="#plan/P0" class="btn light">${icon('list')}Срочные задачи (${urgentRows.length})</a>
      <a class="btn ghost" href="#audit">Результаты аудита</a></div>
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
    <p class="note">Яндекс дал на 110 визитов меньше. В обоих периодах было по 130 посетителей из Яндекса. Нужно проверить повторные визиты и распределение по доменам.</p>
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
    <p class="note">В поиске есть 37 из 39 страниц услуг. Основная часть исключений приходится на магазин. Статус LOW_DEMAND получили 32 из 50 карточек.</p>
  </article>`;
}
const firstSteps=[
  ['01','Остановить переходы на ошибку','Проверить кампанию 95987811083, исправить назначение объявлений и настроить перенаправление. На два адреса пришлось 151 из 224 просмотров «404».','R01–R03','Ошибки 404'],
  ['02','Проверить путь до записи','Уточнить телефоны и правила подмены, проверить виджет SQNS и ссылку в Яндексе. Сверить экран завершения с агрегатами записей.','R04, R05, R07, R08','Запись'],
  ['03','Восстановить адрес Bellarti','На странице с 117 входами проверить пробелы в canonical и og:url. После согласованной правки проверить выбор Яндекса при новом обходе.','R06','Индекс']
];
function nextSteps(){
  return `<section class="section"><div class="section-head"><h2>Что делать в первую очередь</h2><a class="text-link" href="#plan">План на 90 дней</a></div>
    <div class="steps">${firstSteps.map(([n,title,text,codes,table])=>`<article class="surface block"><div class="step-meta"><span>${n}</span><small>${codes}</small></div>
      <h3>${title}</h3><p>${text}</p>${dataLink(table)}</article>`).join('')}</div></section>`;
}
function overview(){
  return `${hero()}<section class="section"><div class="section-head">
    <h2>Основные показатели</h2><span class="caption">Метрика за 16 ноября — 13 декабря 2026</span>
    </div>${kpis()}<div class="pair charts">${barChart()}${indexChart()}</div></section>
    ${nextSteps()}
    <section class="section reference">
      <div><h2>До внедрения</h2><p>Результаты отражают состояние на дату проверки. Изменения на сайте клиники и в кабинетах не вносились. Сначала нужны подтверждение цен, маршрутов записи и согласование публикации.</p></div>
      <a class="btn primary" href="#flow">Что запросить у клиники</a>
    </section>`;
}
