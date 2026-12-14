'use strict';

const aliases={
  sources:'Техническая база',tech:'Метаданные',team:'Специалисты',doctors:'Специалисты',
  services:'Услуги',prices:'Каталог',queries:'Фразы',mobile:'Мобильный сайт',speed:'Скорость',
  contacts:'Контакты',appointments:'Запись',redirects:'Переадресации',index:'Индекс',
  demand:'Вордстат',competitors:'Примеры конкурентов',editorial:'Редактура'
};
const dataState={table:null,q:'',page:0,size:25,order:-1,direction:1,filterColumn:-1,value:''};
const collator=new Intl.Collator('ru',{numeric:true,sensitivity:'base'});
const labelsByField={
  'План':1,'Индекс':3,'Услуги':2,'Магазин':2,'Расхождения цен':0,'Каталог':3,'Карты':7,
  'Цены на сайте':8,'ПроДокторов':6,'Переадресации':2,'Ошибки 404':7,'Вне карт':2,
  'Метаданные':15,'Техническая база':0,'Запись':2,'От клиники':0,'Контакты по блокам':3,
  'Скорость':1,'Каналы':0,'Фразы':1,'Обход адресов':3,'Динамика поиска':0,'Движение в поиске':2,
  'Ссылки в HTML':6,'Состав':2,'Каталог и темы':1,'Прежний прайс':11
};
function datasetIndex(){
  const groups=[...new Set(audit.sheets.map(t=>t.group))];
  return groups.map(group=>`<section class="dataset-group"><h3>${group}</h3><div class="dataset-links">${audit.sheets.filter(t=>t.group===group).map(t=>
    `<a href="${dataPath(t.name)}"><span>${esc(t.name)}</span><span>${number(t.rows.length)}</span></a>`
  ).join('')}</div></section>`).join('');
}
function dataPage(key,query) {
  const name=aliases[key]??key;
  const t=datasets.get(name);
  Object.assign(dataState,{table:t,q:query,page:0,order:-1,direction:1,filterColumn:labelsByField[name]??-1,value:''});
  const downloads=`<div class="spread files"><span>${audit.sheets.length} таблиц · ${number(audit.records)} строк</span>
    <a href="${audit.csv}" download class="btn">${icon('download')}Все CSV в ZIP</a></div>`;
  if(!t) {
    main.innerHTML=`${pageTitle('Данные аудита','В таблицах можно искать, фильтровать и сортировать строки. Для каждой выборки указаны период и ограничения.')}
      ${downloads}
      ${key?'<p class="note">Раздел по прежней ссылке не найден. Выберите таблицу из списка.</p>':''}
      <div class="directory">${datasetIndex()}</div>`;
    return;
  }
  const groups=[...new Set(audit.sheets.map(s=>s.group))];
  const choice=groups.map(group=>`<optgroup label="${esc(group)}">${options(audit.sheets.filter(x=>x.group===group).map(s=>[s.name,s.name]),name)}</optgroup>`).join('');
  const col=dataState.filterColumn;
  const terms=col<0?[]:[...new Set(t.rows.map(r=>String(r[col]??'')))].filter(Boolean).sort(collator.compare);
  const clause=terms.length>1?`<select id="column-filter" aria-label="${esc(t.columns[col])}">${options([['',t.columns[col]+' · Все'],...terms.map(x=>[x,x])],'')}</select>`:'';
  main.innerHTML=`<div class="spread dataset-switch">
      <a class="text-link" href="#data">${icon('grid')}Все таблицы</a>
      <select aria-label="Набор данных" id="data-select">${choice}</select></div>
    ${pageTitle(esc(t.title),esc(t.description))}
    <div class="toolbar table-tools">
      ${searchBox('data-q','Поиск по всем столбцам',query)}${clause}
      <button type="button" class="text-link" data-action="clear-data">Сбросить</button>
      <button type="button" class="btn" data-action="table-csv">${icon('download')}Выборка CSV</button>
    </div>
    <p class="caption data-tip">Нажмите на строку, чтобы увидеть все поля. Заголовки столбцов меняют порядок сортировки.</p>
    <div id="table-region"></div>${downloads}`;
  renderTable();
}
function filteredRows() {
  const {table,q,order,direction,value,filterColumn}=dataState;
  const items=table.rows.map((r,index)=>({r,index})).filter(({r})=>
    (!value||String(r[filterColumn])===value)&&(!q||matches(r,q)));
  if (order>=0)items.sort((a,b)=>{
    const x=a.r[order], y=b.r[order];
    if (x==null||x==='')return (y==null||y==='')?0:1;
    if (y==null||y==='')return -1;
    return direction*(typeof x==='number'&&typeof y==='number'?x-y:collator.compare(String(x),String(y)));
  });
  return items;
}
function valueText(t,j,x) {
  if (x==null||x==='')return '—';
  if(t.dates?.includes(j))return partsDate(x);
  if(typeof x!=='number')return String(x);
  const fmt=t.formats?.[String.fromCharCode(65+j)]??'';
  const decimals=fmt.match(/\.(0+)/)?.[1].length??0;
  if(fmt.includes('%'))return percent(x,decimals);
  if (/^ID|^№|HTTP|^Код|Первый ответ|Финальный ответ/.test(t.columns[j]))return String(x);
  return number(x,fmt?decimals:(Number.isInteger(x)?0:2));
}
function warningCell(t,j,x) {
  const rule=t.warn?.[String.fromCharCode(65+j)];
  if (rule==='nonzero')return typeof x==='number'&&x!==0;
  if (rule==='repeat')return x>1;
  if (rule==='description')return x===0||x>1;
  return Array.isArray(rule)&&rule.includes(x);
}
function tableBody(t,items) {
  return items.map(({r,index})=>`<tr data-record="${index}">${r.map((x,j)=>{
    const cls=[typeof x==='number'?'num':'',warningCell(t,j,x)?'hot':'',x==null||x===''?'blank':''].join(' ');
    const val=esc(valueText(t,j,x));
    const text=j===0?`<button type="button" class="row-detail" aria-label="Открыть строку ${index+1}. ${val}">${val}</button>`:val;
    return `<td class="${cls}">${text}</td>`;
  }).join('')}</tr>`).join('');
}
function renderTable() {
  const {table:t,order,direction,size}=dataState;
  const rows=filteredRows(),pages=Math.max(1,Math.ceil(rows.length/size));
  const p=dataState.page=Math.min(pages-1,Math.max(0,dataState.page));
  const items=rows.slice(p*size,(p+1)*size);
  const widths=t.widths.map((x,j)=>Math.min(Math.max(x+12,j===0?115:108),j===0?255:400));
  const heads=t.columns.map((key,j)=>{
    const sort=order!==j?'none':direction===1?'ascending':'descending';
    return `<th scope="col" aria-sort="${sort}"><button type="button" data-action="sort" data-column="${j}">${esc(key)}${sort==='none'?'':`<span aria-hidden="true">${direction===1?'▲':'▼'}</span>`}</button></th>`;
  }).join('');
  const controls=`<div class="pager"><span aria-live="polite">${rows.length?'Строки '+(1+p*size)+'–'+(items.length+p*size)+' из '+number(rows.length):'Нет подходящих строк'}</span>
    <div><button class="btn" data-action="previous" ${p?'':'disabled'}>Назад</button>
      <span>${p+1} / ${pages}</span><button class="btn" data-action="next" ${p<pages-1?'':'disabled'}>Далее</button></div></div>`;
  $('#table-region').innerHTML=`${controls}${items.length?`<div class="grid-window surface" tabindex="0" role="region" aria-label="${esc(t.name)}">
    <table class="data-table" aria-label="${esc(t.name)}" style="width:${widths.reduce((a,b)=>a+b,0)}px">
      <colgroup>${widths.map(w=>`<col style="width:${w}px">`).join('')}</colgroup>
      <thead><tr>${heads}</tr></thead><tbody>${tableBody(t,items)}</tbody>
    </table></div>`:'<div class="empty">Измените запрос или сбросьте фильтры.</div>'}`;
  $('[data-action="table-csv"]').disabled=!items.length;
}
function rowModal(index) {
  const t=dataState.table, r=t.rows[index];
  if(!r) return;
  const fields=t.columns.map((key,j)=>{
    const val=valueText(t,j,r[j]);
    let text=esc(val);
    if(/^https?:\/\/[^\s]+$/i.test(val))text=`<a target="_blank" rel="noopener noreferrer" href="${esc(val)}">${esc(val)}</a>`;
    if(['Путь','Адрес','Посадочная','Персональный путь'].includes(key)&&/^\/[a-z0-9/_-]*$/i.test(val))
      text=`<a target="_blank" rel="noopener noreferrer" href="https://reme-clinic.ru${esc(val)}">${esc(val)}</a>`;
    if(t.name==='План' && j===9)text=dataLink(val);
    return `<dt>${esc(key)}</dt><dd class="${warningCell(t,j,r[j])?'late':''}">${text}</dd>`;
  }).join('');
  openDialog(`${t.name} · Строка ${index+1}`,`<dl class="detail-fields">${fields}</dl>`);
}
function filterTable(el) {
  if(el.id==='data-select') {location.hash=dataPath(el.value);return}
  if(el.id==='data-q'){
    dataState.q=el.value;
    history.replaceState(null,'',dataPath(dataState.table.name,el.value));
  }
  if(el.id==='column-filter') dataState.value=el.value;
  dataState.page=0;
  renderTable();
}
function tableAction(action,el) {
  if(!dataState.table)return;
  if (action==='table-csv') {
    exportCSV(dataState.table.name,[dataState.table.columns,...filteredRows().map(item=>item.r)]);
    return;
  }
  if (action==='clear-data'){
    history.replaceState(null,'',dataPath(dataState.table.name));
    dataPage(dataState.table.name,'');
    return;
  }
  const panel=$('.grid-window'), left=panel?.scrollLeft??0;
  if(action==='previous')dataState.page--;
  else if(action==='next')dataState.page++;
  else if(action==='sort'){
    const key=Number(el.dataset.column);
    dataState.direction=dataState.order===key?-dataState.direction:1;
    dataState.order=key;dataState.page=0;
  }else return;
  renderTable();
  if($('.grid-window'))$('.grid-window').scrollLeft=left;
  if(action==='sort')$(`[data-column="${el.dataset.column}"]`)?.focus({preventScroll:true});
}
