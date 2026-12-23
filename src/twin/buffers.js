import {reserveFor,groupsFor} from './protection.js'
import {route,workLanes,duration} from './line.js'

// Simula a fila em ordem de chegada e escolhe a primeira conclusão disponível.
function feed(lanes,arrivals,stock,n){
 const free=lanes.map(()=>0),ends=[],starts=[]
 for(let j=0;j<n;j++){
  const ready=j<stock?0:arrivals[j-stock]
  if(ready==null)break
  let lane=-1,end=Infinity,start
  lanes.forEach((l,k)=>{
   l.free=free[k]
   const hit=l.finish(ready)
   if(hit.end<end){lane=k;end=hit.end;start=hit.start}
  })
  if(lane<0)break
  free[lane]=end
  starts.push(start);ends.push(end)
 }
 return {ends:ends.sort((a,b)=>a-b),starts:starts.sort((a,b)=>a-b)}
}
// Só cobrir os inícios anteriores à primeira entrega, inclusive com postos paralelos.
export function sizeQueue(lanes,arrivals,plan){
 const capacity=lanes.reduce((n,l)=>n+l.capacity,0)
 const n=Math.min(plan,capacity)
 const full=feed(lanes,[],n,n)
 const firstDelivery=arrivals?.[0]??0
 const ideal=full.starts.filter(t=>t<firstDelivery).length
 return {ideal,firstDelivery,capacity,ends:full.ends}
}
export function extraNeeded(ideal,opening){
 return Math.max(0,(ideal??0)-opening)
}
export function productionBuffer(done,goal,ideal){
 const real=Math.max(0,done-goal)
 return {real,above:ideal==null?null:Math.max(0,real-ideal)}
}
export function sizeLine(total,plan,opening,keepRunning=[],protectionMinutes=null,path=route){
 let reference=null
 const items=[]
 const custom=protectionMinutes!=null
 const groups=custom?groupsFor(path):[]
 const targets=path.map(()=>plan)
 for(const [i,row] of path.entries()){
  if(!row.cycle)continue
  const lanes=workLanes(row,total)
  // Sem escala, mostrar a referência sem lançar produção fictícia.
  const estimated=!row.weights.length||row.off
  const model=workLanes({...row,off:false,weights:estimated?[1]:row.weights,shifts:null},total)
  const q=sizeQueue(model,reference?.ends,plan)
  const group=groups[i]
  if(reference&&plan&&custom)q.ideal=group?.internal?0:reserveFor(protectionMinutes,group?[group.weight]:estimated?[1]:row.weights,group?.cycle??row.cycle)

  const assumed=estimated||!!reference?.estimated
  const capacity=group?Math.floor(total/group.cycle):lanes.reduce((n,l)=>n+l.capacity,0)
  const needs=!!(reference&&plan&&(custom||q.ideal))
  items.push({i,group,assumed,name:row.name,needs,capacity,ideal:q.ideal,firstDelivery:q.firstDelivery,
   continuous:null,
   blocked:capacity<plan||!!reference?.blocked,opening:opening[row.name]||0})
  reference={ends:q.ends,estimated,blocked:capacity<plan}
 }
 for(let k=items.length-1;k>=0;k--){
  const item=items[k],next=items[k+1]
  // Cada intermediário também consome material para abastecer o restante da linha.
  // Com proteção informada, a capacidade limita a previsão, não a demanda.
  item.destination=next?.name
  item.reserve=next?.ideal||0
  item.base=plan
  item.demand=plan
  item.consumption=next?(custom?next.required:Math.min(next.required,next.capacity)):0
  item.required=next?Math.max(custom?0:plan,item.consumption+item.reserve-next.opening):plan
  if(custom)item.demand=item.required
  targets[item.i]=item.required
 }
 return {items,targets,protectionMinutes,groups,keepRunning:[...keepRunning],mode:'supply'}
}
export function analysis(sim){
 const time=t=>Math.ceil(t*duration/sim.total)
 return sim.policy.items.map((item,k)=>{
  const i=item.i,ops=sim.jobs.map(j=>j[i]).filter(op=>op.end<=sim.total).sort((a,b)=>a.end-b.end)
  const prev=sim.policy.items[k-1]
  const ends=ops.map(o=>o.end)
  const starts=ops.map(o=>o.start).sort((a,b)=>a-b)
  const finish=ends.at(-1)||0
  const waits=[]
  // Disponibilidade do posto inteiro, descontando o trabalho simultâneo.
  let last=0
  for(const op of [...ops].sort((a,b)=>a.start-b.start)){
   if(op.start>last)waits.push([last,op.start])
   last=Math.max(last,op.end)
  }
  if(last<finish)waits.push([last,finish])
  const seconds=waits.reduce((n,[a,b])=>n+b-a,0)
  const gap=Math.max(0,item.required-ops.length)
  return {...item,ends,starts,done:ops.length,previous:prev?.name,
   actual:productionBuffer(ops.length,sim.goal,item.reserve).real,gap,closing:sim.closing[item.name]||0,
   seconds,waits:waits.map(([a,b])=>[time(a),time(b)]),finish:time(finish),
   diagnosis:!item.required?'Saldo suficiente':item.capacity<item.required?'Capacidade insuficiente':gap?'Espera crítica':seconds?'Espera natural':'Sem espera'}
 })
}
