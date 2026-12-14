'use strict';

const audit = window.REME_DATA;
const datasets = new Map(audit.sheets.map(t => [t.name, t]));
const planRows = datasets.get('План').rows;
const evidence = new Map(planRows.map(row => [row[0].toLowerCase(), row]));
const $ = (selector, node = document) => node.querySelector(selector);
const $$ = (selector, node = document) => [...node.querySelectorAll(selector)];
const main = $('#main');
const modal = $('#editor');
const statusNames = ['В плане','В работе','На проверке','Готово'];
const priorities = ['P0','P1','P2'];
const priorityNames = ['Срочно','В первую очередь','Плановое развитие'];
const symbols = {
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  upload:'M12 15V3M7 8l5-5 5 5M4 16v4h16v-4',
  print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6zM17 10.5h1',
  plus:'M5 12h14M12 5v14',
  close:'M6 6l12 12M6 18 18 6',
  history:'M3 12a9 9 0 1 0 2-5M3 3v5h5M12 7v5l4 2',
  search:'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
  copy:'M9 8h11v13H9zM15 5V3H4v13h2',
  check:'M4 12l5 5L20 6',
  calendar:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h1M12 14h1M8 17h1',
  file:'M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h5',
  grid:'M3 4h18v16H3zM3 10h18M3 15h18M10 4v16',
  list:'M4 6h1M9 6h11M4 12h1M9 12h11M4 18h1M9 18h11',
  board:'M3 5h18v14H3zM9 5v14M15 5v14',
  edit:'M4 16 16 4l4 4L8 20H4zM13 7l4 4',
  stats:'M4 20h16M6 16v-5M12 16V5M18 16V9',
  pin:'M12 22s8-8 8-13A8 8 0 0 0 4 9c0 5 8 13 8 13ZM12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  clock:'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0ZM12 7v5l4 2',
  user:'M12 3a4 4 0 1 0 .01 0M4 21a8 7 0 0 1 16 0',
  info:'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0ZM12 11v5M12 7v.5',
  menu:'M4 6h16M4 12h16M4 18h16'
};
function icon(name) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[name]}"/></svg>`;
}
function esc(value) {
  return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const norm = text => String(text??'').toLocaleLowerCase('ru').replaceAll('ё','е').trim();
const matches = (fields,query) => {
  const haystack=norm(fields.join(' '));
  return norm(query).split(/\s+/).every(q=>haystack.includes(q));
};
const formatters = new Map();
function number(n, decimals=0) {
  if (!formatters.has(decimals)) formatters.set(decimals, new Intl.NumberFormat('ru-RU',{minimumFractionDigits:decimals,maximumFractionDigits:decimals,useGrouping:true}));
  return formatters.get(decimals).format(n).replace(/^(\d)(\d{3})(?=,|$)/,'$1 $2');
}
const percent = (n, decimals=1) => number(n*100,decimals)+'%';
const signed = value => (value<0?'−':value>0?'+':'')+percent(Math.abs(value));
const partsDate = iso => iso ? iso.slice(0,10).split('-').reverse().join('.') : '';
const dataPath = (name,q='') => '#data/'+encodeURIComponent(name)+(q?'?q='+encodeURIComponent(q):'');
const dataLink = (name,label=name,q='')=>`<a class="pill-link" href="${dataPath(name,q)}">${icon('grid')}${esc(label)}</a>`;
const priorityTag = priority => `<span class="priority ${priority}" title="${priorityNames[priorities.indexOf(priority)]}">${priority}</span>`;
function safeDecode(value) {
  try {return decodeURIComponent(value)} catch {return ''}
}
function openDialog(title,body,wide=false) {
  modal.classList.toggle('wide-dialog',wide);
  modal.innerHTML=`<div class="dialog-top"><h2 id="dialog-title">${esc(title)}</h2><button type="button" class="square" data-action="close" aria-label="Закрыть">${icon('close')}</button></div>${body}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop=0;
  $('.dialog-top button',modal).focus({preventScroll:true});
}
function hideDialog(){ if (modal.open) modal.close() }
let toastTimer;
function toast(text) {
  const target=$('#toast');
  target.textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{target.textContent=''},4000);
}
function download(name,text,type='text/plain;charset=utf-8') {
  const link=document.createElement('a');
  const url=URL.createObjectURL(new Blob([text],{type}));
  link.href=url;
  link.download=name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function exportCSV(name,rows) {
  const field = x=>{
    const val=typeof x==='string' && /^\s*[=+\-@]/.test(x)?"'"+x:String(x??'');
    return '"'+val.replaceAll('"','""')+'"';
  };
  download('ReMe-'+name+'.csv','\uFEFF'+rows.map(r=>r.map(field).join(';')).join('\r\n'),'text/csv;charset=utf-8');
}
function options(items,selected){
  return items.map(([value,label])=>`<option value="${esc(value)}"${String(selected)===String(value)?' selected':''}>${esc(label)}</option>`).join('');
}
const numbered = names => names.map((s,i)=>[i,s]);
function pageTitle(title,message) {
  return `<div class="heading"><h1>${title}</h1><p>${message}</p></div>`;
}
function searchBox(id,placeholder,value='') {
  return `<label class="search">${icon('search')}<input id="${id}" type="search" value="${esc(value)}" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}" autocomplete="off"></label>`;
}
