'use strict';

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T12:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value &&
    value >= '2000-01-01' && value <= '2100-12-31'
}

function validPlan(plan) {
  const text = (value, limit) => typeof value === 'string' && value.length <= limit
  const keys = (item, allowed) => item && typeof item === 'object' && !Array.isArray(item) &&
    Object.keys(item).every(key => allowed.includes(key))
  const optionalDate = value => value === '' || validDate(value)
  if (!keys(plan,['start','tasks','log']) || !optionalDate(plan.start) ||
      !Array.isArray(plan.tasks) || !plan.tasks.length || plan.tasks.length > 300 ||
      !Array.isArray(plan.log) || plan.log.length > 150) return false
  const ids = new Set()
  for (const t of plan.tasks) {
    if (!keys(t,['id','name','who','note','priority','stage','status','due','done']) ||
      !text(t.id,64) || !/^[a-z0-9-]+$/.test(t.id) || ids.has(t.id) ||
      !text(t.name,160) || !t.name.trim() || !text(t.who,72) || !text(t.note,2000) ||
      !Number.isInteger(t.stage) || t.stage < 0 || t.stage > 6 ||
      ![0,1,2,3].includes(t.status) || !['P0','P1','P2'].includes(t.priority) ||
      !optionalDate(t.due) || !(t.status === 3 ? validDate(t.done) : t.done === '')) return false
    ids.add(t.id)
  }
  return plan.log.every(row => keys(row,['at','text']) && text(row.text,1000) &&
    text(row.at,32) && (validDate(row.at) ||
    (/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(row.at) &&
      Number.isFinite(Date.parse(row.at)) && new Date(row.at).toISOString() === row.at)))
}
