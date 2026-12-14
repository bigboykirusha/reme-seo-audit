'use strict';

const views={overview:'Обзор',audit:'Аудит',plan:'План на 90 дней',data:'Данные',flow:'Клинике'};
function navigate() {
  const [path,params='']=location.hash.slice(1).split('?');
  const [root,sub='']=path.split('/');
  const view=Object.hasOwn(views,root)?root:'overview';
  const key=safeDecode(sub);
  hideDialog();
  for (const a of $$('nav a')) {
    if (a.hash==='#'+view) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  document.title=views[view]+' — Re’Me · SEO-аудит 14.12.2026';
  if(view==='overview') main.innerHTML=overview();
  if(view==='audit') main.innerHTML=auditView(key);
  if(view==='plan') renderPlan(key);
  if(view==='flow') main.innerHTML=accessView();
  if(view==='data') dataPage(key,new URLSearchParams(params).get('q')??'');
  main.focus({preventScroll:true});
  if(view==='audit'&&/^[1-8]$/.test(key))$('#finding-'+key).scrollIntoView({block:'start'});
  else window.scrollTo(0,0);
}
async function copyRequest() {
  try {
    await navigator.clipboard.writeText(requestText);
    toast('Сообщение скопировано.');
  } catch {
    const range=document.createRange();
    range.selectNodeContents($('#request-text'));
    const selection=window.getSelection();
    selection.removeAllRanges();selection.addRange(range);
    toast('Текст выделен. Используйте команду «Копировать».');
  }
}
function printPlan(){
  const items=getTasks();
  return `<h1>План на 90 дней</h1><p>Начало ${plan.start?partsDate(plan.start):'не назначено'}. В выборке ${items.length} из ${plan.tasks.length} задач.</p>
    ${items.map(t=>{
      const row=evidence.get(t.id);
      return `<article><h3>${codeFor(t)} · ${t.priority} · ${esc(t.name)}</h3>
        <p>${statusNames[t.status]} · ${esc(timing(t))} · ${esc(t.who||'Не назначен')}</p>
        ${row?`<p>${esc(row[7])}</p><p><b>Приёмка</b> — ${esc(row[8])}</p>`:''}
        ${t.note?`<p>${esc(t.note)}</p>`:''}</article>`;
    }).join('')}`;
}
function preparePrint() {
  const view=location.hash.slice(1).split('/')[0];
  let content;
  if(view==='plan')content=printPlan();
  else if(view==='data'&&dataState.table) {
    const t=dataState.table;
    const rows=filteredRows().slice(dataState.page*dataState.size,(dataState.page+1)*dataState.size);
    content=`<h1>${esc(t.title)}</h1><p>${esc(t.description)}</p><p>Печать видимой страницы таблицы. Весь набор доступен в CSV.</p>`+rows.map(({r,index})=>
      `<article><h3>Строка ${index+1}</h3>${r.map((v,i)=>v==null||v===''?'':`<p><b>${esc(t.columns[i])}</b> — ${esc(valueText(t,i,v))}</p>`).join('')}</article>`
    ).join('');
  } else content=main.innerHTML;
  $('#printout').innerHTML=`<div class="print-head">Re’Me / SEO-аудит <span>14.12.2026</span></div>${content}`;
}
document.addEventListener('click',event=>{
  const row=event.target.closest('[data-record]');
  if(row){rowModal(Number(row.dataset.record));return}
  const a=event.target.closest('a[href^="#"]');
  if(a){
    if(a.hash==='#main'){event.preventDefault();main.focus();return}
    hideDialog();
    if(a.hash===location.hash){event.preventDefault();navigate()}
    return;
  }
  const el=event.target.closest('[data-action]');
  if(!el)return;
  const action=el.dataset.action;
  if(action==='print'){window.print();return}
  if(action==='copy'){copyRequest();return}
  if(action==='close'){hideDialog();return}
  if(['next','previous','table-csv','clear-data','sort'].includes(action))tableAction(action,el);
  else handlePlanAction(action,el);
});
main.addEventListener('change',e=>{
  if(['column-filter','data-select'].includes(e.target.id))filterTable(e.target);
  else changeTaskControl(e.target);
});
main.addEventListener('input',e=>{
  if(e.target.id==='task-q'){filters.q=e.target.value;renderTasks()}
  if(e.target.id==='data-q')filterTable(e.target);
});
modal.addEventListener('click',e=>{
  if(e.target!==modal||$('#task-form',modal))return;
  const rect=modal.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)hideDialog();
});
window.addEventListener('hashchange',navigate);
window.addEventListener('beforeprint',preparePrint);
window.addEventListener('afterprint',()=>$('#printout').replaceChildren());
navigate();
