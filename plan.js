'use strict';

const storageKey='reme-seo-audit:2026-12-14:plan-v1';
const phases=['До старта','Дни 1–3','Дни 4–10','Дни 11–25','Дни 26–45','Дни 46–65','Дни 66–90'];
const endDays=[0,3,10,25,45,65,90];
const phaseOf = day => endDays.findIndex(end=>end>=day);
const filters={priority:'',status:'',phase:'',q:'',view:'list'};
function originalPlan() {
  return {start:'',log:[],tasks:planRows.map(r=>({
    id:r[0].toLowerCase(), name:r[2], who:r[5], note:'', priority:r[1], status:0, done:'', due:'',
    stage:phaseOf(Number(r[4].split('–')[1]))
  }))};
}

function taskDetails(id) {
  const row=evidence.get(id);
  if(!row)return '';
  return `<div class="evidence">
    <div class="spread"><div class="inline">${priorityTag(row[1])}<strong>${row[0]}</strong>${esc(row[12])}</div>
      <small>Дни ${row[4]}</small></div>
    ${[['Основание',6],['Что сделать',7],['Критерий приёмки',8],['Понадобится',10]].map(([title,i])=>`<div><h3>${title}</h3><p>${esc(row[i])}</p></div>`).join('')}
    ${dataLink(row[9],'Данные · '+row[9])}
  </div>`;
}
function inspectTask(id) {
  const base=evidence.get(id);
  if(!base)return;
  const edit=plan.tasks.some(t=>t.id===id)?`<button class="btn primary" data-action="edit" data-id="${id}">${icon('edit')}Изменить в плане</button>`:'';
  openDialog(base[2],taskDetails(id)+`<div class="dialog-actions"><a class="btn" href="#plan">Весь план</a>${edit}</div>`);
}
function newID(){
  return 'my-'+Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('');
}
function editTask(id) {
  const prior=plan.tasks.find(t=>t.id===id);
  if(id && !prior)return;
  const t=prior??{id:newID(),name:'',who:'',note:'',stage:Number(filters.phase||1),
    status:0,due:'',done:'',priority:filters.priority||'P1'};
  const base=evidence.has(t.id);
  openDialog(prior?'Задача '+(base?codeFor(t):'плана'):'Новая задача',`
    <form id="task-form">
      <label class="full">Название<input name="name" value="${esc(t.name)}" required maxlength="160"></label>
      <label>Статус<select name="status">${options(numbered(statusNames),t.status)}</select></label>
      <label>Приоритет<select name="priority">${options(priorities.map((p,i)=>[p,p+' · '+priorityNames[i]]),t.priority)}</select></label>
      <label>Исполнитель<input name="who" maxlength="72" value="${esc(t.who)}"></label>
      <label>Срок вручную<input name="due" type="date" min="2000-01-01" max="2100-12-31" value="${t.due}"></label>
      ${base?'':`<label class="full">Этап<select name="stage">${options(numbered(phases),t.stage)}</select></label>`}
      <label class="full">Заметка о решении<textarea name="note" rows="3" maxlength="2000" placeholder="Без данных пациентов и паролей">${esc(t.note)}</textarea></label>
      <div class="dialog-actions full">${prior&&!base?`<button type="button" data-action="delete" data-id="${t.id}" class="text-link danger">Удалить</button>`:''}
        <button type="button" class="btn" data-action="close">Отменить</button><button type="submit" class="btn primary">Сохранить</button>
      </div>
    </form>${taskDetails(t.id)}`);
  const form=$('#task-form');
  if(!prior)form.elements.namedItem('name').focus();
  form.onsubmit=event=>{
    event.preventDefault();
    const f=Object.fromEntries(new FormData(form));
    if(!f.name.trim()){toast('Введите название задачи.');return}
    const updated=statusUpdate({...t,name:f.name.trim(),who:f.who.trim(),note:f.note.trim(),priority:f.priority,
      due:f.due,stage:Number(f.stage??t.stage)},Number(f.status));
    const tasks=prior?plan.tasks.map(item=>item.id===id?updated:item):[...plan.tasks,updated];
    if(!prior) Object.assign(filters,{q:'',phase:'',priority:'',status:''});
    updatePlan({...plan,tasks},(prior?'Изменено':'Добавлено')+' — '+updated.name+' ('+statusNames[updated.status]+')');
  };
}
function planCSV() {
  const headers=['Код','Приоритет','Статус','Название','Исполнитель','Дни','Срок','Завершено','Заметка','Основание','Действие','Проверка','Лист'];
  const rows=plan.tasks.map(t=>{
    const r=evidence.get(t.id);
    return [codeFor(t),t.priority,statusNames[t.status],t.name,t.who,r?.[4]??phases[t.stage],dueDate(t),t.done,t.note,...(r?.slice(6,10)??['','','',''])];
  });
  exportCSV('План-'+localDay(),[headers,...rows]);
}
function backup(){
  const payload={format:'ReMe-plan-v1',created:new Date().toISOString(),plan};
  download('ReMe-plan-'+localDay()+'.json',JSON.stringify(payload,null,2),'application/json');
}
function confirmChange(title,message,action,onConfirm) {
  openDialog(title,`<p>${esc(message)}</p><div class="dialog-actions"><button data-action="backup" class="text-link">Скачать текущую копию</button>
    <button data-action="close" class="btn">Отмена</button><button id="confirm" class="btn primary">${action}</button></div>`);
  $('#confirm').onclick=onConfirm;
}
async function importPlan(file) {
  if (!file) return;
  try {
    if(file.size>4*1024*1024)throw new Error();
    const imported=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
    if(imported?.format!=='ReMe-plan-v1'||!validPlan(imported.plan))throw new Error();
    const incoming=imported.plan;
    const count=counts(incoming.tasks)[3];
    confirmChange('Восстановить план из копии?',`В файле ${incoming.tasks.length} задач, из них выполнено ${count}. Загруженный план заменит текущий в этом браузере. У задач из старой версии может не быть привязки к аудиту. Публичный отчёт останется прежним.`,'Восстановить',()=>{
      Object.assign(filters,{priority:'',status:'',phase:'',q:''});
      updatePlan(incoming,'Восстановление из копии JSON');
    });
  } catch {toast('Выберите корректную копию ReMe-plan-v1 в формате JSON до 4 МБ.')}
}
function historyView() {
  const entries=plan.log.map(item=>`<li><time>${esc(item.at.length===10?partsDate(item.at):new Date(item.at).toLocaleString('ru-RU'))}</time>${esc(item.text)}</li>`);
  openDialog('История плана',entries.length?`<ul class="history">${entries.join('')}</ul>`:'<p>В этом браузере изменений плана ещё нет.</p>');
}
function handlePlanAction(action,el) {
  const id=el.dataset.id;
  if(action==='edit')editTask(id);
  if(action==='inspect')inspectTask(id);
  if(action==='add')editTask();
  if(action==='plan-csv')planCSV();
  if(action==='backup')backup();
  if(action==='history')historyView();
  if(action==='import')$('#file-plan').click();
  if(action==='delete'){
    const t=plan.tasks.find(t=>t.id===id);
    if(!t || evidence.has(id))return;
    if(plan.tasks.length===1){toast('В плане должна остаться хотя бы одна задача.');return}
    confirmChange('Удалить задачу?',t.name,'Удалить',()=>updatePlan({...plan,tasks:plan.tasks.filter(t=>t.id!==id)},'Удалено — '+t.name));
  }
  if(action==='reset') confirmChange('Вернуть первоначальный план?', 'Восстановятся 34 задачи из аудита без ваших изменений и дополнительных задач. Можно предварительно скачать копию.', 'Восстановить',()=>{
    Object.assign(filters,{priority:'',status:'',phase:'',q:''});
    updatePlan(originalPlan(),'Восстановление исходного плана');
  });
  if(action==='view'){filters.view=el.dataset.view;renderPlan()}
  if(action==='clear-filters') {
    history.replaceState(null,'','#plan');
    renderPlan('');
  }
}
function changeTaskControl(el) {
  if(el.dataset.state)moveTask(el.dataset.state,Number(el.value));
  if(el.id==='start' && el.checkValidity() && (!el.value||validDate(el.value))){
    updatePlan({...plan,start:el.value},el.value?'Старт '+partsDate(el.value):'Дата старта снята');
  }
  if(el.id==='file-plan'){importPlan(el.files[0]);el.value=''}
  const key={'task-priority':'priority','task-status':'status','task-phase':'phase'}[el.id];
  if (key) {
    filters[key]=el.value;
    if(key==='priority')history.replaceState(null,'','#plan'+(el.value?'/'+el.value:''));
    renderTasks();
  }
}
main.addEventListener('dragstart',e=>{
  const ticket=e.target.closest('.ticket');
  if (!ticket) return;
  e.dataTransfer.setData('application/x-reme-task',ticket.dataset.task);
  e.dataTransfer.effectAllowed='move';
});
main.addEventListener('dragover',e=>{
  const lane=e.target.closest('.lane');
  if(!lane||!e.dataTransfer.types.includes('application/x-reme-task'))return;
  e.preventDefault();lane.classList.add('over');
});
main.addEventListener('dragleave',e=>{
  const lane=e.target.closest('.lane');
  if(lane&&!lane.contains(e.relatedTarget))lane.classList.remove('over');
});
main.addEventListener('drop',e=>{
  const lane=e.target.closest('.lane');
  if (!lane) return;
  e.preventDefault();lane.classList.remove('over');
  moveTask(e.dataTransfer.getData('application/x-reme-task'),Number(lane.dataset.lane));
});
main.addEventListener('dragend',()=>$$('.lane.over').forEach(el=>el.classList.remove('over')));
function localDay(date=new Date()){
  return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
function dueDate(task) {
  if (task.due) return task.due;
  if (!plan.start || !task.stage) return '';
  const days=Number(evidence.get(task.id)?.[4].split('–').at(-1)) || endDays[task.stage];
  const date=new Date(plan.start+'T12:00:00Z');
  date.setUTCDate(date.getUTCDate()+days-1);
  return date.toISOString().slice(0,10);
}
function isLate(task) {
  return task.status!==3 && dueDate(task) && dueDate(task)<localDay();
}
let storedCopy=null, memoryOnly=false;
function warnLocal(message) {$('#warning').textContent=message}
function loadPlan() {
  try {
    storedCopy=localStorage.getItem(storageKey);
    if(storedCopy===null) return originalPlan();
    const data=JSON.parse(storedCopy);
    if(validPlan(data))return data;
    throw new Error('Invalid plan');
  } catch {
    memoryOnly=true;
    warnLocal('Локальное хранилище недоступно или содержит неподходящие данные. Скачайте копию JSON перед закрытием вкладки.');
    return originalPlan();
  }
}
let plan=loadPlan();

function updatePlan(next,logText) {
  next.log=[{at:new Date().toISOString(),text:logText},...next.log].slice(0,150);
  if(!validPlan(next)){toast('Не удалось проверить данные плана. Проверьте поля и даты.');return false}
  if (!memoryOnly) {
    try {
      if(localStorage.getItem(storageKey)!==storedCopy){
        warnLocal('План изменился в соседней вкладке. Обновите страницу перед сохранением. Текущие поля не перезаписаны.');
        toast('Сохранение остановлено. Проверьте другую вкладку.');
        return false;
      }
      const raw=JSON.stringify(next);
      localStorage.setItem(storageKey,raw);
      storedCopy=raw;
    } catch {
      memoryOnly=true;
      warnLocal('Изменения останутся только до закрытия вкладки. Скачайте резервную копию JSON.');
    }
  }
  plan=next;
  hideDialog();
  if (location.hash.startsWith('#plan'))renderPlan();
  toast(memoryOnly?'Изменения в этой вкладке. Скачайте копию JSON.':'План сохранён в этом браузере.');
  return true;
}
window.addEventListener('storage',event=>{
  if(memoryOnly || event.key!==storageKey || event.newValue===storedCopy) return;
  if(modal.open)warnLocal('Открыта новая версия плана в другой вкладке. Перед сохранением обновите страницу.');
  else {
    plan=loadPlan();
    if(location.hash.startsWith('#plan'))renderPlan();
    toast('План обновлён в другой вкладке.');
  }
});
function statusUpdate(task,status) {
  return {...task,status,done:status===3?(task.done||localDay()):''};
}
function moveTask(id,status) {
  const task=plan.tasks.find(t=>t.id===id);
  if(!task || task.status===status || !statusNames[status])return;
  const tasks=plan.tasks.map(t=>t===task?statusUpdate(t,status):t);
  if(!updatePlan({...plan,tasks},task.name+' — '+statusNames[status]) && !modal.open) renderPlan();
}
function counts(tasks) {
  return statusNames.map((_,n)=>tasks.filter(t=>t.status===n).length);
}
function timing(t) {
  const suggested=evidence.get(t.id)?.[4];
  if (t.status===3) return 'Готово '+partsDate(t.done);
  if (dueDate(t)) return (isLate(t)?'Просрочено, ':'До ')+partsDate(dueDate(t));
  return suggested?'Дни '+suggested:phases[t.stage];
}
const codeFor = t=>evidence.get(t.id)?.[0]||'Своя';
const directionFor = t=>evidence.get(t.id)?.[12]||'Дополнительно';
function taskTitle(task) {
  return `<button class="task-name" type="button" data-action="edit" data-id="${task.id}">${esc(task.name)}</button>`;
}
function stateSelector(task) {
  return `<select class="status s${task.status}" data-state="${task.id}" aria-label="Статус задачи ${esc(task.name)}">${options(numbered(statusNames),task.status)}</select>`;
}
function taskLine(t) {
  return `<li class="task-line">
    <span class="code">${codeFor(t)}</span>${priorityTag(t.priority)}
    <div class="task-focus">${taskTitle(t)}<div class="task-small">${esc(directionFor(t))}${t.note?' · Есть заметка':''}</div></div>
    <div class="task-person">${esc(t.who||'Не назначен')}</div>
    <span class="timing ${isLate(t)?'late':''}">${esc(timing(t))}</span>${stateSelector(t)}
  </li>`;
}
function board(tasks) {
  return `<div class="board">${statusNames.map((name,n)=>{
    const items=tasks.filter(t=>t.status===n);
    return `<section class="lane" data-lane="${n}"><div class="spread"><h3>${name}</h3><span>${items.length}</span></div>
      ${items.map(t=>`<article class="ticket" draggable="true" data-task="${t.id}">
        <div class="spread">${priorityTag(t.priority)}<small>${codeFor(t)}</small></div>
        ${taskTitle(t)}<small>${esc(t.who||'Не назначен')}</small>
        <small class="${isLate(t)?'late':''}">${esc(timing(t))}</small>${stateSelector(t)}
      </article>`).join('')}
      ${items.length?'':'<p class="drop">Нет задач</p>'}</section>`;
  }).join('')}</div>`;
}
function getTasks() {
  return plan.tasks.filter(t=>
    (!filters.priority||filters.priority===t.priority) &&
    (filters.status===''||String(t.status)===filters.status) &&
    (filters.phase===''||String(t.stage)===filters.phase) &&
    (!filters.q||matches([t.name,t.who,t.note,t.priority,codeFor(t),directionFor(t),...(evidence.get(t.id)??[]).slice(6,11)],filters.q))
  ).sort((a,b)=>a.priority.localeCompare(b.priority) || a.stage-b.stage);
}
function renderTasks() {
  const items=getTasks();
  $('#task-count').textContent=`Показано ${items.length} из ${plan.tasks.length}`;
  $('#task-results').innerHTML=!items.length?
    '<div class="empty">Подходящих задач нет. <button data-action="clear-filters" class="text-link">Сбросить фильтры</button></div>':
    filters.view==='list'?`<ul class="tasks surface">${items.map(taskLine).join('')}</ul>`:board(items);
}
function renderPlan(scope) {
  if(scope!==undefined) {
    Object.assign(filters,{priority:priorities.includes(scope)?scope:'',status:'',phase:'',q:''});
  }
  const c=counts(plan.tasks);
  const late=plan.tasks.filter(isLate).length;
  const progress=c[3]/plan.tasks.length;
  main.innerHTML=`${pageTitle('План на 90 дней','Нажмите название задачи, чтобы увидеть основание, действия и критерий приёмки. Сроки до согласования старта указаны в днях.')}
    <section class="plan-progress surface block"><div>
      <div class="spread"><h3>Готово ${c[3]} из ${plan.tasks.length}</h3><strong>${percent(progress,0)}</strong></div>
      <progress value="${c[3]}" max="${plan.tasks.length}" aria-label="Прогресс плана"></progress>
      <div class="progress-status">${c.map((n,i)=>`<span>${statusNames[i]} <b>${n}</b></span>`).join('')}${late?`<span class="late">Просрочено ${late}</span>`:''}</div>
    </div>
    <div class="start-date"><label for="start">Дата старта</label><input id="start" type="date" min="2000-01-01" max="2100-09-30" value="${plan.start}"></div>
    <button type="button" class="btn primary" data-action="add">${icon('plus')}Новая задача</button></section>
    <div class="local-note">${icon('info')}<span>Изменения сохраняются только в вашем браузере. Для переноса скачайте копию JSON. Excel и публичные таблицы сохраняют исходные данные.</span></div>
    <div class="toolbar">
      ${searchBox('task-q','Найти задачу или исполнителя',filters.q)}
      <select id="task-priority" aria-label="Приоритет">${options([['','Все приоритеты'],...priorities.map((p,n)=>[p,p+' · '+priorityNames[n]])],filters.priority)}</select>
      <select id="task-status" aria-label="Статус">${options([['','Все статусы'],...numbered(statusNames)],filters.status)}</select>
      <select id="task-phase" aria-label="Этап по сроку завершения">${options([['','Все сроки'],...numbered(phases)],filters.phase)}</select>
      <button class="text-link" data-action="clear-filters">Сбросить</button>
    </div>
    <div class="spread modes"><span id="task-count" aria-live="polite"></span><div class="toggle">${[['list','Список'],['board','Доска']].map(([v,label])=>`<button type="button" data-action="view" data-view="${v}" aria-pressed="${filters.view===v}">${icon(v)}${label}</button>`).join('')}</div></div>
    <div id="task-results"></div>
    <div class="plan-tools">
      <button data-action="plan-csv" class="btn">${icon('grid')}План в CSV</button><button data-action="backup" class="btn">${icon('download')}Копия JSON</button>
      <button data-action="import" class="btn">${icon('upload')}Загрузить копию</button><input type="file" accept=".json,application/json" id="file-plan" hidden>
      <button data-action="history" class="btn">${icon('history')}История</button><button data-action="reset" class="text-link">Исходный план</button>
    </div>`;
  renderTasks();
}
