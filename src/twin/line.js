// Número de eventos ocorridos até o instante consultado, inclusive após retroceder.
export function eventsUntil(times,t){
 let lo=0,hi=times.length
 while(lo<hi){
  const mid=(lo+hi)>>>1
  if(times[mid]<=t)lo=mid+1
  else hi=mid
 }
 return lo
}
export function transitWindow(jobs,i){
 const entries=[],exits=[]
 for(const job of jobs){
  const start=job[i].end,end=job[i+1].end
  if(Number.isFinite(end)&&start<end){entries.push(start);exits.push(end)}
 }
 entries.sort((a,b)=>a-b)
 exits.sort((a,b)=>a-b)
 return now=>eventsUntil(entries,now)>eventsUntil(exits,now)
}
export const duration=594*60
export const netMinutes=duration/60-90-20
export const rows=[
 ['GLD-01','Montar o plug no T-yoke',31],
 ['GLI-01','Montar o ímã no T-yoke e a arruela no conjunto',49],
 ['MGT-01','Magnetizar o conjunto',19],
 ['BCL-01','Aplicar e fixar a tela e o EVA',15],
 ['BMD-01','Montar o driver com conjunto, reparo e tampa',25],
 ['QC-01','Configurar curva de resposta',null],
 ['QC-02','Configurar curva de resposta',null],
 ['CBT-01','Realizar teste de exaustão',120],
 ['QC-03','Verificar conformidade eletroacústica',null],
 ['LGL-01','Identificar e etiquetar o driver',19],
 ['BCD-01','Limpar e proteger o driver',23],
 ['BEM-01','Embalar individualmente o driver',14],
 ['SEL-01','Fechar com filme poliolefínico',26],
 ['DFG-01','Embalar em caixa master',78],
 ['FAQ-01','Arquear a caixa master',54]
].map(([name,part,base])=>({name,part,base,cycle:base,off:false,parallel:1,weights:[1]}))
export const route=rows.slice()
for(const suffix of ['01','02','03']){
 rows.push({name:'BAP-'+suffix,part:'Bancada de apoio - '+suffix,support:true,base:null,cycle:null,off:false,parallel:0,weights:[]})
}
for(const [name,task,part] of [['BVD-01','first','Inspecionar, posicionar e aplicar adesivo'],['GLD-02','second','Injetar cola e instalar o oring']]){
 rows.push({name,part,task,fixed:task,support:true,base:null,cycle:null,off:false,parallel:0,weights:[]})
}
export const step=i=>rows[i].support?'A'+(i-route.length+1):String(i+1).padStart(2,'0')
export function workLanes(r,total,cycle=r.cycle){
 if(!cycle||r.off)return []
 const times=r.shifts||r.weights.map(weight=>[{from:0,to:duration,weight}])
 return times.map(spans=>{
  const periods=spans.map(s=>({from:s.from*total/duration,to:s.to*total/duration,w:s.weight}))
  const capacity=Math.floor((periods.reduce((n,p)=>n+(p.to-p.from)/p.w,0)+1e-8)/cycle)
  return {free:0,capacity,finish(ready){
   let remaining=cycle,start
   for(const p of periods){
    const t=Math.max(this.free,ready,p.from)
    if(t>=p.to)continue
    start??=t
    if(t+remaining*p.w<=p.to+1e-8)return {start,end:Math.min(p.to,t+remaining*p.w)}
    remaining-=(p.to-t)/p.w
   }
   return {end:Infinity}
  }}
 })
}
// Menor instante disponível de cada posto paralelo, em segundos produtivos.
export function simulate(minutes,goal,opening={},policy=null,path=route){
 const total=minutes*60
 // Cada vínculo recebe uma fração igual do turno do operador.
 const productionLimit=i=>goal>0&&policy?.keepRunning?.includes(path[i].name)?Infinity:policy?.targets[i]??goal
 const limit=workLanes(path[0],total).reduce((n,l)=>n+l.capacity,0)
 const jobs=Array.from({length:path[0].off?0:Math.min(productionLimit(0),limit)},()=>[])
 for(const [index,r] of path.entries()){
  // Material já liberado ontem entra diretamente no posto de destino.
  // Só instancia o que pode ser processado hoje. O restante continua em saldo.
  const target=productionLimit(index)
  const stock=opening[r.name]||0
  const group=policy?.groups?.[index]
  // A dedicação termina quando a equipe efetivamente muda. Escalas com troca
  // manual mantêm as faixas de tempo registradas por pessoa.
  const dedicated=group&&path.slice(group.first,group.last+1).every(x=>
   !x.off&&(!x.shifts||x.shifts.length===1&&x.shifts[0].length===1&&x.shifts[0][0].from===0&&x.shifts[0][0].weight===group.last-group.first+1))
  const free=dedicated?workLanes({...r,shifts:null,weights:[1]},total):workLanes(r,total)
  const capacity=free.reduce((n,l)=>n+l.capacity,0)
  if(index&&stock&&r.cycle!==null){
   for(let k=0;k<Math.min(stock,target,capacity);k++){
    const carried=Array.from({length:index},()=>({start:Infinity,end:Infinity}))
    carried.from=index
    jobs.push(carried)
   }
  }

  const ready=job=>job.from===index?0:job.at(-1)?.end??0
  // Um posto dedicado pode terminar antes de um compartilhado.
  jobs.sort((a,b)=>ready(a)-ready(b))
  // Peças já existentes no meio do grupo têm prioridade na abertura.
  let available=0
  if(dedicated){
   for(let j=index+1;j<=group.last;j++){
    const qty=Math.min(opening[path[j].name]||0,productionLimit(j))
    available+=qty*path.slice(j,group.last+1).reduce((sum,x)=>sum+x.cycle,0)
   }
  }
  let scheduled=0
  for(const job of jobs){
   // Uma etapa sem medição preserva apenas a sequência do roteiro.
   if(r.cycle===null){
    const arrival=ready(job)
    job.push({start:arrival,end:arrival})
    continue
   }
   let start=Infinity,end=Infinity,lane=-1
   if(dedicated&&free.length)free[0].free=available
   if(!r.off&&scheduled<target)free.forEach((available,i)=>{
    const {start:t,end:finish}=available.finish(ready(job))
    if(finish<end){lane=i;start=t;end=finish}
   })
   if(lane>=0){
    free[lane].free=end;scheduled++
    if(dedicated)available=end+path.slice(index+1,group.last+1).reduce((sum,x)=>sum+x.cycle,0)
   }
   job.push({start,end,lane})
  }
 }
 const times=(i,field)=>jobs.map(job=>job[i][field]).sort((a,b)=>a-b)
 const semiEnds=times(Math.min(3,path.length-2),'end')
 const assemblyStarts=times(Math.min(4,path.length-1),'start')
 const finalEnds=times(path.length-1,'end')
 function read(time){
  const now=time*total/duration
  return {semi:eventsUntil(semiEnds,now),used:eventsUntil(assemblyStarts,now),finished:eventsUntil(finalEnds,now)}
 }
 const finishedByPost=path.map((_,i)=>jobs.filter(j=>j[i].end<=total).length)
 const closing={}
 for(let i=1;i<path.length;i++){
  const remaining=(opening[path[i].name]||0)+finishedByPost[i-1]-finishedByPost[i]
  if(remaining>0)closing[path[i].name]=remaining
 }
 return {goal,policy,read,forecast:read(duration),jobs,total,opening,closing}
}
