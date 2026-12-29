import {twinHost,scope} from './dom.js'
import {bindExports,snapshot,closingHead,closingCells} from './closing-export.js'
import {rows,route} from './line.js'
import {people} from './team.js'
import {supportClose,tasks} from './support.js'

const $=id=>scope.getElementById(id)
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
 const data=snapshot(sim,day,summary)
 // A meta diária já aparece no resumo da tela. No PDF ela também tem uma coluna.
 const onScreen=values=>values.filter((_,index)=>index!==2)
 const header=$('closingHead')
 header.replaceChildren(...onScreen(closingHead).map(label=>{
  const th=document.createElement('th')
  th.scope='col'
  th.textContent=label
  return th
 }))
 const body=$('closingRows')
 body.replaceChildren()
 for(const r of data.records){
  const tr=document.createElement('tr')
  tr.dataset.to=r.to
  onScreen(closingCells(r)).forEach((value,i)=>{
   const cell=document.createElement('td')
   const [main,...details]=String(value).split('\n')
   cell.textContent=main
   const detail=details.join(' ')
   if(i===8&&r.delta<0)cell.className='reserveShortfall'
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
 bindExports(data)
 dialog.showModal()
 $('closeScroll').scrollTop=0
 $('closeScroll').scrollLeft=0
}
