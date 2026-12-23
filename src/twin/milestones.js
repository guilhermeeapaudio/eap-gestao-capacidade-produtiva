import {twinHost,scope} from './dom.js'
import {productionBuffer} from './buffers.js'
import {bufferLabel,stationBalance} from './report.js'
import {lastCrew} from './shift.js'
import {rows,step,duration} from './line.js'
import {posts,people} from './team.js'


export function milestones(sim,plan,status){
 return rows.map((row,i)=>{
  const s=status[i]
  if(s.task){
   const at=n=>s.progress[n-1]==null?null:Math.ceil(s.progress[n-1]*duration/sim.total)
   const quota=s.group.base
   return {ends:s.progress,own:s.ends,planned:at(quota),measured:true,plan:quota,target:s.target,assist:!row.locked&&s.late&&!s.label.includes('Aguardando')&&row.parallel<4&&s.done===s.capacity}
  }
  const measured=row.cycle!==null
  // As linhas paralelas podem concluir fora da ordem de entrada.
  const ends=measured?sim.jobs.map(job=>job[i].end).filter(t=>t<=sim.total).sort((a,b)=>a-b):[]
  const when=n=>ends[n-1]===undefined?null:Math.ceil(ends[n-1]*duration/sim.total)
  const target=sim.policy?.targets[i]??sim.goal,quota=plan
  const demand=sim.policy?.items.find(d=>d.i===i)?.demand??target
  const shortage=Math.max(0,demand-status[i].capacity)
  const assist=!row.locked&&plan>0&&measured&&!row.off&&row.parallel<4&&shortage>0&&(sim.forecast.finished<plan||sim.policy?.protectionMinutes!=null)
  return {ends,shortage,plan:quota,target,planned:when(quota),assist,measured}
 })
}
function countAt(ends,time,total){
 let lo=0,hi=ends.length
 while(lo<hi){
  const mid=(lo+hi)>>1
  if(ends[mid]<=time*total/duration)lo=mid+1
  else hi=mid
 }
 return lo
}
const $=id=>scope.getElementById(id)
const compact=()=>(twinHost.clientWidth<1400)
function toggle(open){
 $('view').classList.toggle('docked',open)
 $('schedule').hidden=!open
 $('showSchedule').hidden=open
}
export function initSchedule(){
 $('showSchedule').onclick=()=>toggle(true)
 $('hideSchedule').onclick=()=>toggle(false)
 toggle(!compact())
}
export function schedule(sim,plan,status,sel,select,format){
 const points=milestones(sim,plan,status)
 const target=sim.goal
 const stamp=t=>t==null?'—':format(t,true)
 const panel=$('times')
 const scroll=panel.scrollTop
 panel.replaceChildren()
 $('planHead').textContent='Meta às'
 $('marginHead').textContent='Buffer real'
 $('margin').textContent=sim.policy.protectionMinutes==null?'Buffer por etapa':sim.policy.protectionMinutes?'Peças completas':'Sem reserva'
 $('livePost').hidden=!points[sel].plan||!points[sel].measured
 const entries=points.map(({planned,buffer,measured},i)=>{
  const b=document.createElement('button')
  b.dataset.post=i
  b.classList.toggle('focusRow',i===sel)
  b.innerHTML='<b>'+(rows[i].support?'':step(i)+' ')+rows[i].name+'</b>'+(measured?'<span>—</span><span></span><span></span>':rows[i].support?'<small>Apoio</small>':'<small>Sem tempo validado</small>')
  const now=document.createElement('output')
  now.className='liveCount'
  b.children[0].after(now)
  if(measured){
   const p=points[i]
   const shared=p.own&&points.filter(other=>other.ends===p.ends).length>1
   const destination=sim.details.find(d=>d.i===i)
   const input=destination?.destination?destination.reserve:status[i].progress===sim.support.lid.first?sim.support.lid.reserve:null
   const mark=sim.details.find(d=>d.name===destination?.destination)?.assumed?' *':''
   b.children[3].textContent=input==null?'—':bufferLabel(input,p.plan)+(shared&&input?' grupo':mark)
   b.children[3].className='requiredBuffer'
   b.children[4].className='madeBuffer'
  }
  b.onclick=()=>{if(compact())toggle(false);select(i)}
  panel.append(b)
  return b
 })
 panel.scrollTop=scroll
 const help=points.flatMap((p,i)=>p.assist?[i]:[])
 const chips=(id,ids,action,title)=>{
  const host=$(id)
  host.replaceChildren()
  for(const i of ids){
   const b=document.createElement('button')
   b.textContent=title(i)
   b.onclick=()=>{if(compact())toggle(false);action(i)}
   host.append(b)
  }
 }
 const links=rows.map((_,i)=>lastCrew(i))
 const activePosts=p=>links.flatMap((ids,i)=>ids.includes(p.id)?[i]:[])
 const indicators=rows.map((r,i)=>[...scope.querySelectorAll('#diagram [data-post="'+i+'"],#bars [data-post="'+i+'"],.pin[data-post="'+i+'"]')].map(el=>{
  el.querySelector('.currentUnits')?.remove()
  const out=document.createElement('span')
  out.className='currentUnits'
  if(el.matches('.pin'))el.append(out)
  else el.querySelector('b').prepend(out)
  return out
 }))
 let lastChips,previous=''
 return time=>{
  const counts=points.map(p=>countAt(p.ends,time,sim.total))
  const own=points.map((p,i)=>p.own?countAt(p.own,time,sim.total):counts[i])
  const key=counts.join(',')+'|'+(time===duration)
  if(key===previous)return
  previous=key
  const met=i=>points[i].plan>0&&counts[i]>=points[i].plan&&(!points[i].own||own[i]>0)
  const complete=i=>rows[i].locked||points[i].measured&&points[i].target>0&&counts[i]>=points[i].target
  const ready=p=>p.station===-1&&activePosts(p).some(i=>rows[i].locked)
  const need=time<duration?help:[]
  const done=people.filter(p=>p.station!==-2&&activePosts(p).some(met))
  $('crewDone').hidden=!done.length
  $('helpNeeded').hidden=!need.length
  const signature=need.join()+':'+done.map(p=>p.id+'-'+ready(p)).join()
  if(lastChips!==signature){
   lastChips=signature
   chips('support',need,select,i=>rows[i].name+' · −'+(points[i].shortage??(points[i].target-status[i].progress.length)))
   chips('achieved',done.map(p=>p.id),id=>select(activePosts(people[id]).find(met)),id=>people[id].name+(ready(people[id])?' ✓✓':' ✓'))
  }
  const goal=points[sel].target
  const produced=counts[sel]
  $('livePost').hidden=!points[sel].measured||!goal
  $('postCaption').textContent=points[sel].own?'Grupo · agora':'Produzido / plano'
  $('postCount').textContent=produced.toLocaleString('pt-BR')+' / '+goal.toLocaleString('pt-BR')
  $('postProgress').max=goal||1
  $('postProgress').value=produced
  if(points[sel].own)$('postCaption').textContent='Grupo ('+own[sel]+' aqui)'
  $('showSchedule').textContent='Horários'+(plan?' · '+points.filter((_,i)=>met(i)).length+' ✓':'')+(need.length?' · '+need.length+' reforço':'')
  let changed=false
  entries.forEach((b,i)=>{
   if(b.classList.contains('met')!==met(i)||b.classList.contains('complete')!==complete(i)||b.classList.contains('needs')!==need.includes(i))changed=true
   b.classList.toggle('needs',need.includes(i))
   b.classList.toggle('met',met(i))
   b.classList.toggle('complete',complete(i))
   b.title=rows[i].name+' · '+(points[i].measured?own[i]+' un. concluídas':'Sem tempo validado')
   const actual=stationBalance(sim,i,time)
   if(actual){
    let label=b.querySelector('.pendingStock')
    if(!label){
     label=document.createElement('span')
     label.className='pendingStock'
     b.firstElementChild.append(label)
    }
    const value=(actual.group?'Grupo ':'Saldo ')+actual.pending
    if(label.textContent!==value)label.textContent=value
    b.title+=' · Saldo inicial '+actual.opening+' · A processar '+actual.pending
   }
   const value=points[i].measured?String(own[i]):'—'
   if(b.children[1].textContent!==value){
    b.children[1].textContent=value
    for(const out of indicators[i])out.textContent=!points[i].measured?'':out.parentElement.matches('.pin')?' · '+value:'Agora · '+value+' un.'
   }
   if(b.children.length===5){
    const p=points[i]
    const hit=met(i)?stamp(p.planned):'—'
    if(b.children[2].textContent!==hit)b.children[2].textContent=hit
    const extra=p.own?status[i].bufferEnds.filter(t=>t<=time*sim.total/duration).length:productionBuffer(counts[i],p.plan,null).real
    if(b.dataset.extra!==String(extra)){
     b.dataset.extra=String(extra)
     b.children[4].textContent=bufferLabel(extra,p.plan)
    }
    b.children[2].classList.toggle('hit',met(i))
    b.children[4].classList.toggle('hit',complete(i))
   }
  })
  if(changed)scope.getElementById('model').dispatchEvent(new Event('milestone'))
  for(const el of scope.querySelectorAll('.pin,#bars .bar,#diagram [data-post],.personTag,#crew .worker')){
   const i=Number(el.dataset.station??el.dataset.post??sel)
   const person=el.matches('.personTag,.worker')
   el.classList.toggle('needs',!person&&need.includes(i))
   el.classList.toggle('met',met(i))
   el.classList.toggle('complete',complete(i))
  }
 }
}
