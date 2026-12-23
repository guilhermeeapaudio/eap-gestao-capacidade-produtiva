import {twinHost,scope} from './dom.js'
import {bindExports} from './closing-export.js'
import {productionBuffer} from './buffers.js'
import {rows,route} from './line.js'
import {people} from './team.js'
import {supportClose,tasks} from './support.js'

const $=id=>scope.getElementById(id)
const percent=(n,base)=>base>0?(n/base).toLocaleString('pt-BR',{style:'percent',maximumFractionDigits:2}):'—'
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0)

// Uma única fotografia do turno para a conferência e a transferência.
export function settlement(sim,settings){
 const opening={...sim.closing}
 const support=supportClose(sim.support,settings)
 const names=(index,operations)=>{
  const ids=new Set(operations.filter(o=>o.end<=sim.total).map(o=>rows[index].laneIds?.[o.lane]))
  return [...ids].map(id=>people[id]?.name).filter(Boolean).join(', ')
 }
 const transfers=sim.details.slice(1).map((dest,k)=>{
  const source=sim.details[k]
  return {
   origin:source.name,team:names(source.i,sim.jobs.map(job=>job[source.i])),
   to:dest.name,via:route.slice(source.i+1,dest.i).map(r=>r.name).join(', '),
   before:dest.opening,made:source.done,used:dest.done,balance:opening[dest.name]||0,
   goal:sim.goal,ideal:dest.needs?dest.ideal:null
  }
 })
 const lid=sim.support.lid
 if(lid.first.length||lid.ends.length||lid.opening||lid.active&&lid.base){
  const codes=task=>sim.support.stations.flatMap((s,k)=>s?.task===task?[rows[route.length+k].name]:[]).join(', ')
  const team=sim.support.stations.flatMap((s,k)=>s?.task===tasks.first?[names(route.length+k,s.operations)]:[]).filter(Boolean)
  transfers.push({origin:codes(tasks.first),team:team.join(', '),to:codes(tasks.second),via:'Tampa · 0802036',
   before:lid.opening,made:lid.first.length,used:lid.ends.length,balance:support.pending,goal:lid.base,ideal:lid.reserve||null})
 }
 return {opening,support,transfers,total:sum(opening)+support.pending,extra:Math.max(0,sim.forecast.finished-sim.goal)}
}

export function showClosing(sim,day,summary){
 const dialog=$('closing')
 $('closeDayTitle').textContent='Fechamento do dia '+day+' · 17:54'
 $('closingTotals').textContent=sim.forecast.finished+' de '+sim.goal+' drivers prontos  ·  '+sum(summary.opening)+' peças na linha  ·  '+summary.support.pending+(summary.support.pending===1?' tampa em processo':' tampas em processo')+(sim.policy?.protectionMinutes!=null?' · Proteção '+sim.policy.protectionMinutes+' min':'')
 const body=$('closingRows')
 body.replaceChildren()
 for(const r of summary.transfers){
  const tr=document.createElement('tr')
  tr.dataset.to=r.to
  const {real}=productionBuffer(r.made,r.goal,r.ideal)
  const values=[r.origin,r.to,r.before,r.made,r.used,r.balance,r.ideal??'—',real,r.ideal==null?'—':Math.max(0,r.balance-r.ideal)]
  values.forEach((value,i)=>{
   const cell=document.createElement('td')
   cell.textContent=value
   const detail=i===0?r.team:i===1?r.via:i===5?percent(r.balance,r.goal):i===7?percent(real,r.goal):i===6&&r.ideal!=null&&r.balance<r.ideal?'Faltam '+(r.ideal-r.balance):''
   if(detail){
    const small=document.createElement('small')
    small.textContent=detail
    cell.append(small)
   }
   tr.append(cell)
  })
  body.append(tr)
 }
 $('closingQuestion').textContent='Transferir '+summary.total+' peças e abrir o dia '+(day+1)+' às 08:00?'
 $('acceptDay').textContent='Sim, abrir dia '+(day+1)
 bindExports(sim,day,summary)
 dialog.showModal()
 $('closeScroll').scrollTop=0
 $('closeScroll').scrollLeft=0
}
