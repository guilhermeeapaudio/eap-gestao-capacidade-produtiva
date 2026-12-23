import {rows,workLanes} from './line.js'
export const names=["Carlos","Emerson","Francisco de Assis","Francisco Jailton","Francisco Jonathan","João Paulo","Leidiane","Leonardo","Lucas","Maria","Rafael","Roberto","Sebastião"]
export const outside=-2
const initialTeam=()=>names.map((name,id)=>({name,id,station:-1,extra:[]}))
export const people=initialTeam()
export const posts=p=>p.station<0?[]:[p.station,...p.extra]
export const crew=i=>people.filter(p=>p.station===i||p.extra.includes(i))
export const share=p=>posts(p).length>1?' · '+(100/posts(p).length).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':''
export const pace=r=>r.locked||r.cycle===null?null:r.off?0:r.weights.reduce((sum,w)=>sum+3600/(w*r.cycle),0)
export const previous=[]
export function sync(){
 rows.forEach((r,i)=>{
  r.weights=crew(i).map(p=>posts(p).length)
  r.parallel=r.weights.length
 })
}
sync()
export function resetTeam(){
 people.splice(0,people.length,...initialTeam())
 previous.length=0
 sync()
}
export function snapshot(){return people.map(p=>[p.station,...p.extra])}
export function record(before){
 if(before.length!==people.length||JSON.stringify(before)!==JSON.stringify(snapshot()))previous.push(before)
}
export function undo(){
 const before=previous.pop()
 if(before)people.forEach((p,i)=>{[p.station,...p.extra]=before[i]??[outside]})
 sync()
}
export function assign(id,i){
 if(rows[i]?.locked)return false
 if(i>=0&&!posts(people[id]).includes(i)&&crew(i).length>=4)return false
 people[id].extra=[]
 people[id].station=i
 sync()
 return true
}
export function link(id,i){
 const p=people[id]
 if(!rows[i]||rows[i].locked||p.station===outside||posts(p).includes(i)||crew(i).length>=4)return false
 if(p.station<0)p.station=i
 else p.extra.push(i)
 sync()
 return true
}
export function unlink(id,i){
 const p=people[id],remaining=posts(p).filter(j=>j!==i)
 if(p.station<0)return
 p.station=remaining.shift()??-1
 p.extra=remaining
 sync()
}
export function resizeTeam(i,n){
 if(rows[i]?.locked)return
 while(crew(i).length>n)unlink(crew(i).at(-1).id,i)
 while(crew(i).length<n&&crew(-1).length)assign(crew(-1)[0].id,i)
}
export function assess(sim){
 const rates=rows.map((r,i)=>sim.policy?.groups?.[i]&&!r.locked&&!r.off?3600/sim.policy.groups[i].cycle:pace(r))
 const min=Math.min(...rates.filter(v=>v!==null))

 let source=null,received=sim.policy?.targets[0]??sim.goal
 return rows.map((r,i)=>{
  if(r.cycle===null)return {done:null,capacity:null,rate:null,bottleneck:false,color:'#e2aaff',label:(r.support?'Apoio · ':'Sem tempo validado · ')+(r.parallel?'Alocado':'Sem operador'),marker:'◷',late:false}
  const goal=sim.policy?.protectionMinutes!=null?sim.policy.targets[i]:sim.goal
  received+=sim.opening[r.name]||0
  if(received>=goal)source=null
  const done=sim.jobs.filter(j=>j[i].end<=sim.total).length
  const capacity=sim.policy?.groups?.[i]?Math.floor(sim.total/sim.policy.groups[i].cycle):workLanes(r,sim.total).reduce((sum,l)=>sum+l.capacity,0)
  const bottleneck=rates[i]===min&&min>0
  const idle=!r.locked&&(r.off||!r.parallel)
  const shortage=goal>capacity
  const late=done<goal
  // Sem medição, o posto não interrompe a origem da restrição.
  const upstream=late&&received<goal?source:null
  const waiting=!!upstream&&!idle&&!shortage
  const state=!goal&&sim.goal?'Saldo suficiente':r.off?'Parado':!r.parallel?'Sem operador':shortage?'Capacidade insuficiente':
   waiting?'Aguardando abastecimento do '+upstream:late?'Tempo de percurso':goal?'Atende ao plano':'Disponível'
  const color=idle?'#ff747e':bottleneck?'#ffc173':shortage?'#ff747e':waiting?'#71c6ff':late?'#c2ccde':'#58e3c3'
  const label=(bottleneck?'Gargalo · ':'')+state
  const marker=(bottleneck?'◆ ':'')+(idle?'!':late?'−'+(goal-done):'')
  const unused=goal&&capacity?100*(capacity-done)/capacity:null
  const result={done,capacity,rate:rates[i],bottleneck,color,label,marker,late,unused,upstream,received,waiting}
  // Propaga a restrição anterior até outro posto com capacidade menor que a entrada.
  if(shortage&&capacity<received)source=r.name
  received=done
  return result
 })
}
