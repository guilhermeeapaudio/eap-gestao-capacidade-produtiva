import {reserveFor} from './protection.js'
import {rows,route,workLanes} from './line.js'
import {sizeQueue,extraNeeded,productionBuffer} from './buffers.js'

export const parts={
 lid:'0802036 — TAMPA DRIVER P400',
 kit:'1902017 — KIT PARAFUSOS DRIVER - P400, P400ND e P400L'
}
export const tasks={
 first:{product:'lid',cycle:19,code:'BVD-01',title:'01 · Inspecionar, posicionar e aplicar adesivo'},
 second:{product:'lid',cycle:23,code:'GLD-02',title:'02 · Injetar cola e instalar o oring'},
 kit:{product:'kit',cycle:21,code:'BAP-01, BAP-02 ou BAP-03',title:'01 · Montar kit de parafuso'}
}
export const benches=rows.slice(route.length)
export const allowed=(r,key)=>r.fixed?r.fixed===key:key===''||(r.support&&Object.hasOwn(tasks,key))
export function supportRun(sim,plan,settings){
 const total=sim.total
 const firstStock=settings.pending||0
 const result={}
 const stations=benches.map(r=>{
  const task=tasks[r.task]
  if(!task)return null
  const lanes=workLanes(r,total,task.cycle)
  return {task,lanes,operations:[],bufferEnds:[],ends:[],capacity:lanes.reduce((n,l)=>n+l.capacity,0)}
 })
 // A operação pode usar mais de uma bancada, mas cada unidade tem um único destino.
 function run(keys,qty,arrivals=null){
  if(qty>0&&sim.policy?.keepRunning?.includes(tasks[keys[0]].code))qty=arrivals?.length??Infinity
  const lanes=stations.flatMap((s,i)=>s&&keys.includes(benches[i].task)?s.lanes.map((l,index)=>({l,s,index})):[])
  const ends=[]
  for(let n=0;n<qty;n++){
   const ready=arrivals?arrivals[n]:0
   let best,end=Infinity
   for(const lane of lanes){
    const finish=lane.l.finish(ready).end
    if(finish<end){best=lane;end=finish}
   }
   if(!(end<=total))break
   best.s.operations.push({start:best.l.finish(ready).start,end,lane:best.index})
   best.l.free=end
   best.s.ends.push(end)
   if(n>=(settings[best.s.task.product]??plan))best.s.bufferEnds.push(end)
   ends.push(end)
  }
  return ends
 }
 for(const product of ['lid','kit']){
  const base=settings[product]??plan,goal=base
  const active=stations.some(s=>s?.task.product===product)
  const ends=product==='kit'?run(['kit'],goal):[]
  const group={opening:firstStock,base,goal,active,ends,stock:settings[product+'Stock']||0}
  if(product==='lid'){
   const left=goal&&sim.policy?.keepRunning?.includes(tasks.second.code)?Infinity:goal
   const pool=key=>stations.flatMap((s,i)=>s&&benches[i].task===key?s.lanes:[])
   const nominal=(key,seconds)=>pool(key).length?pool(key):workLanes({weights:[1]},total,seconds)
   const upstream=sizeQueue(nominal('first',19),null,goal)
   const queue=sizeQueue(nominal('second',23),upstream.ends,goal)
   const minutes=sim.policy?.protectionMinutes
   const weights=benches.flatMap(r=>r.task==='second'&&!r.off?r.weights:[])
   const ideal=sim.policy?.lidReserve??(minutes==null?queue.ideal:goal?reserveFor(minutes,weights.length?weights:[1],tasks.second.cycle):0)
   group.reserve=ideal
   group.continuous=ideal
   group.firstGoal=minutes==null?goal+extraNeeded(ideal,firstStock):Math.max(0,goal+ideal-firstStock)
   for(const s of stations)if(s){s.ends=[];s.operations=[];s.bufferEnds=[];s.lanes.forEach(l=>l.free=0)}
   const first=run(['first'],group.firstGoal)
   const secondCapacity=stations.reduce((n,s)=>n+(s?.task===tasks.second?s.capacity:0),0)
   const arrivals=Array(Math.min(firstStock,left,secondCapacity)).fill(0).concat(first)
   const second=run(['second'],Math.min(left,arrivals.length),arrivals)
   group.starts=stations.flatMap(s=>s?.task===tasks.second?s.operations.map(op=>op.start):[]).sort((a,b)=>a-b)
   group.pending=firstStock+first.length-second.length
   ends.push(...second)
   ends.sort((a,b)=>a-b)
   group.first=first
  }
  result[product]=group
 }
 for(const s of stations){
  if(!s)continue
  const group=result[s.task.product]
  s.group=group
  s.progress=s.task===tasks.first?group.first:group.ends
  s.done=s.ends.length
  s.target=s.task===tasks.first?group.firstGoal:group.goal
  s.late=s.progress.length<s.target
  const waiting=s.task===tasks.second&&s.late&&group.pending===0&&s.capacity>s.done
  s.label=s.task.code+' · '+(!s.lanes.length?'Sem operador':!group.goal?'Sem plano':waiting?'Aguardando BVD-01':s.late?'Abaixo da necessidade':'Atende ao plano')
  s.color=!s.lanes.length?'#ff747e':waiting?'#71c6ff':s.late?'#ffc173':'#58e3c3'
  s.marker=s.late?'!':''
  s.rate=s.lanes.reduce((n,l)=>n+l.capacity*3600/total,0)
 }
 return {...result,stations}
}
export function supportClose(run,settings){
 const next={...settings,pending:run.lid.pending}
 for(const key of ['lid','kit']){
  const g=run[key]
  next[key+'Stock']=g.stock+productionBuffer(g.ends.length,g.base,null).real
 }
 return next
}
