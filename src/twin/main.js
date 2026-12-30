import {twinHost,scope} from './dom.js'
import {settlement,showClosing} from './closing.js'
let reviewed=false,closingData=null
import {sizeLine,analysis} from './buffers.js'
import {showReport,liveBalances,showFacts} from './report.js'
let policy
import {track,events,loadShift,restart,prepare,back,completionEvents,release} from './shift.js'
let completed=[]
import {parts,benches,tasks,allowed,supportRun} from './support.js'
let settings={},keepRunning=new Set()
import {initSchedule,schedule} from './milestones.js'
let refreshSchedule,day=1,opening={},finishedStock=0
import {setup} from './scene.js'
import {createIcons,Footprints,Box,Workflow,CircleHelp,Scan,Map as MapIcon,Tags,Route,RotateCcw,Play,Pause} from 'lucide'
const $=id=>scope.getElementById(id)
const icons=()=>createIcons({root:scope,icons:{Footprints,Box,Workflow,CircleHelp,Scan,Map:MapIcon,Tags,Route,RotateCcw,Play,Pause}})
import {eventsUntil,rows,route,step,duration,netMinutes,simulate} from './line.js'
$('minutes').max=$('minutes').value=netMinutes
let sel=7,playing=false,time=0,rate=0,model,phase=0,simulation
import {sync,posts,share,pace,link,unlink,outside,people,crew,previous,resetTeam,record,snapshot,assign,undo,resizeTeam,assess} from './team.js'
function readRoster(){
 const roster=new Map()
 for(const item of twinHost.resourceRoster||[]){
   const station=rows.findIndex(r=>r.name===item.resource)
   if(station<0||rows.filter(r=>r.name===item.resource).length!==1)continue
   const current=roster.get(item.id)
   if(!current)roster.set(item.id,{name:item.name,id:roster.size,station,extra:[]})
   else if(current.station!==station&&!current.extra.includes(station))current.extra.push(station)
 }
 people.splice(0,people.length,...roster.values())
 sync()
}
readRoster()
let rosterKey=JSON.stringify(twinHost.resourceRoster)
function select(i){
sel=(i+rows.length)%rows.length;update()}
function expand(on){
 $('view').classList.toggle('expanded',on)
 $('expand').setAttribute('aria-pressed',String(on))
 $('expand').textContent=on?'×':'⛶'
 $('expand').title=on?'Voltar ao painel':'Ampliar fábrica'
 $('expand').setAttribute('aria-label',$('expand').title)
}
$('expand').onclick=()=>expand(!$('view').classList.contains('expanded'))
window.addEventListener('keydown',e=>{if(twinHost.hidden)return;if(e.key==='Escape')expand(false)})
function protectionMinutes(){
 const field=$('protection')
 return field.value===''||!field.validity.valid?null:Math.min(netMinutes,field.valueAsNumber)
}
$('protection').max=netMinutes
$('protection').oninput=pausePlan
$('protection').onchange=()=>{
 const field=$('protection')
 if(!field.validity.valid){field.value=Math.min(netMinutes,Math.max(0,+field.value||0));pausePlan()}
}
function view(flow){

 model?.tour.exit()
 $('tourStart').hidden=flow||!model
 $('archive').hidden=true
 scope.querySelector('main').hidden=false
 $('versions').classList.remove('active')
 $('model').hidden=flow;$('diagram').hidden=!flow;scope.querySelector('.tools').hidden=flow
 $('space').classList.toggle('active',!flow);$('flow').classList.toggle('active',flow)
}
try{model=setup($('model'),select,twinHost.lowPower);$('tourStart').hidden=false}catch(err){console.error(err);view(true);$('space').disabled=true;$('space').textContent='3D indisponível'}
rows.forEach((r,i)=>$('sequence').add(new Option((r.fixed?'Tampa':r.support?'Apoio':step(i))+' · '+r.name+' — '+r.part,String(i))))
function browse(i){
 sel=i;update()
 const entry=$('times').children[i]
 if(entry)$('times').scrollTop=entry.offsetTop-$('times').offsetTop-50
 if(!$('diagram').hidden){
  const item=$('diagram').querySelector('[data-post="'+i+'"]')
  $('diagram').scrollTop=item.offsetTop-70
 }
 if((twinHost.clientWidth<1400))$('hideSchedule').click()
}
$('sequence').onchange=e=>browse(+e.target.value)
for(const [k,r] of benches.entries()){
 const b=document.createElement('button')
 b.textContent=r.name
 b.onclick=()=>{browse(route.length+k);$('bench').scrollIntoView({block:'nearest'})}
 $('benchLinks').append(b)
}
for(const key of ['lid','kit']){
 const input=$(key+'Plan')
 input.oninput=()=>{
  if(!input.validity.valid)return
  settings[key]=input.value===''?null:input.valueAsNumber
  pausePlan()
 }
}
function pausePlan(){restart();time=phase=0;play(false);update()}
$('task').onchange=e=>{
 rows[sel].task=e.target.value
 $('parts').open=true
 pausePlan()
}
for(const button of scope.querySelectorAll('.postSwitch button')){
 button.onclick=()=>{
  for(const item of button.parentElement.children){
   item.setAttribute('aria-pressed',String(item===button))
   $(item.getAttribute('aria-controls')).hidden=item!==button
  }
 }
}
function update(){
 prepare(time)
 const row=rows[sel],rates=rows.map(pace)
 $('sequence').value=String(sel)
 $('stepTitle').textContent=row.fixed?'TAMPA · 0802036':row.support?'BANCADA DE APOIO':'ETAPA '+step(sel)+' DE '+route.length
 $('neighbors').textContent=row.fixed?(row.fixed==='first'?'01 / 02 · Próxima · GLD-02':'02 / 02 · Anterior · BVD-01'):row.support?'Apoio opcional':(sel?'Anterior · '+rows[sel-1].name:'Início')+'   /   '+(sel===route.length-1?'Fim':'Próxima · '+rows[sel+1].name)
 $('prev').disabled=sel===0
 $('next').disabled=sel===rows.length-1||sel===route.length-1
 const minutes=Math.max(1,Math.min(netMinutes,Math.round(+$('minutes').value||netMinutes)))
 const field=$('qty'),plan=field.validity.valid&&Number.isSafeInteger(field.valueAsNumber)?field.valueAsNumber:0
 const goal=plan
 // Fixa a reposição do turno antes das liberações automáticas.
 if(!policy||time===0)policy=sizeLine(minutes*60,plan,opening,keepRunning,protectionMinutes())
 for(const [i,g] of (policy.groups||[]).entries())if(g&&rates[i])rates[i]=3600/g.cycle
 simulation=simulate(minutes,goal,opening,policy)
 simulation.details=analysis(simulation)
 const run=simulation.support=supportRun(simulation,plan,settings)
 policy.lidReserve=run.lid.reserve
 completed=completionEvents(simulation)
 simulation.hasPlan=!!goal||['lid','kit'].some(key=>run[key].active&&run[key].goal)
 if(!simulation.hasPlan&&playing)play(false)
 for(const key of ['lid','kit']){
  const input=$(key+'Plan')
  input.placeholder=String(plan)
  if(scope.activeElement!==input)input.value=settings[key]??''
 }
 const operation=run.stations[sel-route.length]?.task.code??row.name
 $('keepRow').hidden=!row.cycle&&!run.stations[sel-route.length]
 $('keepRunning').value=operation
 $('keepRunning').checked=keepRunning.has(operation)
 $('keepHelp').textContent=row.support?'Aplica-se ao grupo desta operação.':''
 $('bench').hidden=!row.support
 $('task').parentElement.hidden=!!row.fixed
 if(row.support){
  const task=tasks[row.task]
  $('task').replaceChildren(new Option('Sem operação', ''))
  for(const [key,item] of Object.entries(tasks)){
   if(!allowed(row,key))continue
   const opt=new Option((item.product==='kit'?'Kit':'Tampa')+' · '+item.code+' · '+item.cycle+' s',key)
   $('task').add(opt)
  }
  $('task').value=row.task||''
  $('taskInfo').textContent=task?parts[task.product]+' · '+(task.product==='kit'?'ES - Apoio':'ES - Montagem de Tampas')+' · '+task.title:'Selecione uma operação de apoio.'
 }

 $('dayNumber').textContent='Dia '+day
 $('stockSummary').textContent='Saldos · '+(Object.values(opening).reduce((a,b)=>a+b,0)+(settings.pending||0))+' em processo'
 $('stockList').replaceChildren()
 for(const r of rows){
  const incoming=opening[r.name]||0,outgoing=simulation.closing[r.name]||0
  if(!incoming&&!outgoing)continue
  const entry=document.createElement('div')
  entry.textContent=r.name+' · '+incoming+' → '+outgoing
  $('stockList').append(entry)
 }
 if(settings.pending||run.lid.pending){
  const item=document.createElement('div')
  item.textContent='Tampa · GLD-02 e apoios · '+(settings.pending||0)+' → '+run.lid.pending
  $('stockList').append(item)
 }
 if(!$('stockList').childElementCount)$('stockList').textContent='Nenhuma peça entre postos.'
 $('finishedStock').textContent='Drivers excedentes · '+finishedStock+' → '+(finishedStock+Math.max(0,simulation.forecast.finished-plan))
 $('play').disabled=!simulation.hasPlan
 rate=Math.min(...rates.filter(v=>v!==null));if(!Number.isFinite(rate))rate=0
 const status=assess(simulation).map((s,i)=>run.stations[i-route.length]||s)
 status.forEach((s,i)=>{if(rows[i].locked)Object.assign(s,{label:'Concluído · Bloqueado',marker:'✓',color:'#71f3cd',late:false})})
 const colors=status.map(s=>s.color)
 const forecast=simulation.forecast.finished,diff=forecast-goal
 $('limit').textContent=route.every(r=>r.cycle===null||r.locked)?'Concluído':rate?rows[rates.indexOf(rate)].name:simulation.forecast.finished?'Parada parcial':'Linha parada'
 const st=status[sel],target=st.target??policy.targets[sel]??goal
 const product=row.fixed?'0802036':row.support?'Apoio':sel<4?'1002019':'P400-8'
 $('station').innerHTML='<h2>'+row.name+' <span>'+product+'</span></h2><p>'+row.part+'</p><b style="--signal:'+colors[sel]+'">'+st.label+'</b>'
 const predicted=st.task?st.progress.length:st.done
 const missing=Math.max(0,target-predicted)
 const fmt=n=>n.toLocaleString('pt-BR')
 $('postForecast').textContent=target&&predicted!=null?'Até 17:54 · '+fmt(predicted)+' un.'+(missing?' · Faltam '+fmt(missing):''):''
 $('postForecast').classList.toggle('short',missing>0)
 const capacity=[]
 if(row.cycle===null&&!st.task)capacity.push(['Sem ciclo medido.'])
 else capacity.push(['Capacidade do posto',fmt(st.capacity)+' un.'])
 if(sel===1)capacity.push(['Ciclo de referência','16 + 33 s'])
 if(st.task)capacity.push(['Previsto nesta bancada',fmt(st.done)])
 if(st.unused!=null){
  if(st.upstream){
   if(!st.waiting)capacity.push(['Restrição anterior',st.upstream])
   capacity.push(['Recebimento previsto',fmt(st.received)],['Pendentes às 17:54',fmt(st.received-st.done)])
  }
  capacity.push(['Ociosidade teórica',st.unused.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%'])
 }
 showFacts('postCapacity',capacity)
 $('cycle').hidden=$('stop').hidden=row.cycle===null
 if(row.cycle!==null)$('cycle').value=row.cycle;
 $('seconds').textContent=st.task?st.task.cycle+' s/un':row.cycle===null?'Sem tempo':row.cycle+' s/un'
 $('stop').textContent=row.off?'Retomar posto':'Parar posto'
 $('forecast').textContent=goal?forecast+' / '+goal:'—'
 $('diff').textContent=!goal?'':diff<0?'Faltam '+(-diff):'Plano atendido'
 $('diff').style.color=diff<0?'var(--gold)':'var(--a)'
 $('base').textContent=!goal?(field.validity.valid?'Informe a quantidade planejada para o P400-8.':'Use um número inteiro positivo.'):'1002019 · '+simulation.forecast.semi+' de '+goal+' conjuntos previstos. Ciclo alvo de '+(minutes*60/goal).toLocaleString('pt-BR',{maximumSignificantDigits:4})+' s/un.'
 for(const id of ['diagram','bars']){
  const el=$(id)
  rows.forEach((r,i)=>{
   let b=el.querySelector('[data-post="'+i+'"]')
   if(!b){
    if(i===route.length||i===route.length+3)el.insertAdjacentHTML('beforeend',i===route.length?'<h4>Bancadas de apoio</h4>':'<h4>0802036 · Tampa driver P400</h4>')
    if(i===0||i===4)el.insertAdjacentHTML('beforeend','<h4>'+(i===0?'1002019 · Conjunto magnético':'P400-8 · Driver Poliimida')+'</h4>')

    if(id==='diagram'&&i&&(!r.support||r.fixed==='second'))el.insertAdjacentHTML('beforeend','<center>↓</center>')
    b=document.createElement('button');b.dataset.post=i;b.onclick=()=>select(i);el.append(b)}
   b.style.setProperty('--c',colors[i]);b.className=(id==='bars'?'bar ':'')+(sel===i?'active':'')
   const n=rates[i]===null?'—':Number(rates[i].toFixed(1)).toLocaleString('pt-BR')
   const stat=status[i],target=policy.protectionMinutes==null?(stat.group?.base??goal):(stat.target??policy.targets[i]??goal),label=stat.label+(stat.late?' · −'+(target-stat.done):'')
   const team=crew(i).map(p=>p.name+share(p)).join(', ')||'Sem operador'
   if(stat.task){
    b.title=parts[stat.task.product]+' · '+stat.task.title+' · '+stat.task.cycle+' s/un'
    b.innerHTML=id==='bars'?r.name+' · '+r.parallel+' op.<b>'+stat.done+' un.</b><small>'+stat.label+'</small>':'<span>'+r.name+' · '+(stat.task.product==='kit'?'1902017':'0802036')+'<small>'+escapeName(team)+'</small></span><b>'+stat.done+' un.<small class="status">'+stat.label+'</small></b>'
    return
   }
   if(r.cycle===null){
    b.title=team+' · Sem tempo validado'
    b.innerHTML=id==='bars'?(r.support?'':step(i)+' · ')+r.name+' · '+r.parallel+' op.<b>—</b><small>'+label+'</small>':(r.support?'':step(i))+'<span>'+r.name+'<small>'+r.part+'</small><small>'+escapeName(team)+'</small></span><b>'+label+'</b>'
    return
   }
   b.title=stat.label+' · '+team+' · Capacidade própria de '+stat.capacity+' un.'
   b.innerHTML=id==='bars'?(r.support?'':step(i)+' · ')+r.name+' · '+r.parallel+' op.<b>'+(goal?stat.done+' un.':n+' un/h')+'</b><small>'+label+'</small>':
   step(i)+'<span>'+r.name+'<small>'+r.part+'</small><small>'+escapeName(team)+'</small></span><b>'+(goal?stat.done+' / '+target:n+' un/h')+'<small class="status">'+label+'</small></b>'
  })
 }
 model?.update(rows.map((r,i)=>(r.support?'':step(i)+' · ')+r.name+(r.parallel>1?' ×'+r.parallel:'')),colors,sel,people,null,status)
 refreshSchedule=schedule(simulation,plan,status,sel,browse,shiftTime)
 clock()
}
function shiftTime(t,seconds=false){
 const two=n=>String(Math.floor(n)).padStart(2,'0')
 return two(8+t/3600)+':'+two(t/60%60)+(seconds?':'+two(t%60):'')
}
function seek(t){
 if(playing)play(false)
 time=t
 clock()
}
for(const minute of [0,60,120,180,240,300,360,420,480,540,594]){
 const mark=document.createElement('button')
 mark.textContent=shiftTime(minute*60)
 mark.title='Ir para '+mark.textContent
 mark.style.left=100*minute*60/duration+'%'
 mark.onclick=()=>seek(minute*60)
 $('marks').append(mark)
}
const slider=$('time')
function preview(t){
 const fraction=t/duration
 $('peek').hidden=false
 $('peek').textContent=shiftTime(t,true)
 $('peek').style.left='clamp(36px,'+(8+(slider.clientWidth-16)*fraction)+'px,100% - 36px)'
}
slider.onpointermove=e=>{
 const w=slider.getBoundingClientRect()
 preview(e.buttons?+slider.value:Math.round(duration*Math.max(0,Math.min(1,(e.clientX-w.left-8)/(w.width-16)))))
}
slider.onpointerleave=slider.onblur=()=>{$('peek').hidden=true}
slider.onpointerup=e=>{if(e.pointerType!=='mouse')$('peek').hidden=true}
function clock(){
 if(back(time)||release(time,completed)){
  update()
  return
 }
 for(const id of ['cycle','task','stop']){
  const control=$(id)
  if(control.disabled!==(time>0||!!rows[sel].locked)){
   control.disabled=time>0||!!rows[sel].locked
   control.title=control.disabled?'Volte às 08:00 para configurar o turno.':''
  }
 }

 $('keepRunning').disabled=time>0
 refreshSchedule?.(time)
 liveBalances(simulation,time,sel)
 const label=shiftTime(time)
 if($('clock').textContent!==label){
  $('clock').textContent=label
  $('wideClock').textContent='Hora simulada · '+label
  slider.setAttribute('aria-valuetext',label)
 }
 const {goal}=simulation,result=simulation.read(time)
 $('time').value=time;$('count').textContent=goal?result.finished+' / '+goal:'—'
 $('rate').textContent=goal?result.semi+' / '+goal:'—'
 for(const k of ['lid','kit']){
  const g=simulation.support[k]
  const done=eventsUntil(g.ends,time*simulation.total/duration)
  $(k+'Progress').textContent=(g.active?'Agora · '+done+' / '+g.goal+' · Previsão · '+g.ends.length+' un.':'Sem bancada definida')+' · Excedente anterior · '+g.stock+(k==='lid'?' · Fila GLD-02 · '+(settings.pending||0)+' → '+g.pending:'')
 }
 if(time<duration)reviewed=false
 if(time>=duration&&simulation.hasPlan&&!reviewed&&!scope.querySelector('dialog[open]'))reviewClosing()
 $('nextDay').disabled=!simulation.hasPlan||time<duration
 $('nextDay').title=time<duration?'Leve o relógio até 17:54 para fechar o turno':'Transferir saldos e abrir o próximo turno'
 $('buffer').textContent='1002019 · '+((opening['BMD-01']||0)+result.semi-result.used)+' aguardando montagem'

}
function play(flag){playing=flag;$('play').innerHTML='<i data-lucide="'+(flag?'pause':'play')+'"></i>';icons()}
$('play').onclick=()=>{if(time>=duration){reviewClosing();return}play(!playing)}
slider.oninput=e=>{seek(+e.target.value);if(!$('peek').hidden)preview(time)}
$('reset').onclick=pausePlan
$('stop').onclick=()=>{rows[sel].off=!rows[sel].off;update()}
function restoreLine(){
 loadShift();time=phase=0;play(false)
 resetTeam();readRoster()
 rows.forEach(r=>{r.cycle=r.base;r.off=false})
 $('minutes').value=netMinutes
 update()
}
$('restore').onclick=restoreLine
$('resetAll').onclick=()=>{
 if(!confirm('Voltar ao padrão inicial? A quantidade planejada e os ajustes desta simulação serão apagados.'))return
 play(false)
 time=phase=0
 sel=7
 $('protection').value='';day=1;keepRunning.clear();opening={};finishedStock=0;settings={};benches.forEach(b=>b.task=b.fixed||'')
 $('qty').value=''
 $('speed').value='30'
 view(!model)
 if(model){
  for(const id of ['labels','path'])if(!$(id).classList.contains('active'))$(id).click()
  model.fit()
 }
 restoreLine()
 scope.querySelector('aside').scrollTop=0
 $('diagram').scrollTop=0
 $('feedback').textContent='Simulação restaurada. Informe a quantidade planejada para começar.'
}
$('cycle').oninput=e=>{rows[sel].cycle=+e.target.value;if(time&&policy?.protectionMinutes!=null)pausePlan();else update()}
$('prev').onclick=()=>browse(sel-1);$('next').onclick=()=>browse(sel+1)
$('minutes').onchange=e=>{e.target.value=Math.max(1,Math.min(netMinutes,Math.round(+e.target.value||netMinutes)));pausePlan()}
$('space').onclick=()=>view(false);$('flow').onclick=()=>view(true)
$('fit').onclick=()=>model.fit();$('topView').onclick=()=>model.fit(true)
$('plus').onclick=()=>model.zoom(1.2);$('minus').onclick=()=>model.zoom(.83)
for(const id of ['labels','path'])$(id).onclick=()=>{model[id]();$(id).classList.toggle('active')}
$('help').onclick=()=>scope.querySelector('dialog').showModal();$('close').onclick=()=>scope.querySelector('dialog').close()
window.addEventListener('resize',()=>{if(!twinHost.hidden)update()})
$('keepRunning').onchange=e=>{
 const {value,checked}=e.target
 if(checked)keepRunning.add(value)
 else keepRunning.delete(value)
 pausePlan()
}
$('qty').oninput=pausePlan

$('bufferReport').onclick=()=>{play(false);showReport(simulation,day,time)}
initSchedule()
update();play(false)
let last=performance.now()
function tick(now){
 if(twinHost.hidden)return
 if(twinHost.lowPower&&now-last<32){frame=requestAnimationFrame(tick);return}
 const delta=Math.min(.5,(now-last)/1000);last=now
 if(playing){time=Math.min(duration,time+delta*+$('speed').value);phase+=delta*rate/150;clock();if(time>=duration)play(false)}
 model?.draw(phase,playing,simulation.jobs,time*simulation.total/duration,delta);frame=requestAnimationFrame(tick)
}
let frame=requestAnimationFrame(tick)
twinHost.addEventListener('suspend',()=>{play(false);model?.tour.exit();expand(false);cancelAnimationFrame(frame)})
twinHost.addEventListener('resume',()=>{const next=JSON.stringify(twinHost.resourceRoster);if(next!==rosterKey){rosterKey=next;loadShift();readRoster();previous.length=0;time=phase=0;play(false)}cancelAnimationFrame(frame);last=performance.now();update();frame=requestAnimationFrame(tick)})
function escapeName(name){
 const span=document.createElement('span')
 span.textContent=name
 return span.innerHTML
}

import {versions} from './versions.js'
const listVersions=versions(()=>({
 bufferPolicy:policy,shift:events(),support:{...settings},day,opening,finishedStock,goal:$('qty').value===''?null:$('qty').valueAsNumber,
 minutes:simulation.total/60,time:Math.floor(time),speed:Number($('speed').value),
 selected:rows[sel].name,view:$('model').hidden?'flow':'space'
}), (v,index)=>{
 play(false);sel=index;phase=0;time=v.time
 reviewed=false;policy=v.bufferPolicy
 $('protection').value=policy?.protectionMinutes??''
 keepRunning=new Set(policy?.keepRunning??[])

 loadShift(policy?v.shift||[]:[])
 if(!policy&&v.shift?.length){
  people.forEach((p,i)=>{[p.station,...p.extra]=v.shift[0].team[i]??[outside]})
  sync()
 }
 settings={...v.support}
 day=v.day??1;opening=v.opening??{};finishedStock=v.finishedStock??0
 $('qty').value=v.goal??''
 $('minutes').value=v.minutes
 $('speed').value=v.speed
 view(!model||v.view==='flow')
 update()
 $('feedback').textContent='Versão aberta · '+v.name+' · Simulação pausada'
})
$('versions').onclick=()=>{

 model?.tour.exit()
 play(false);update()
 scope.querySelector('main').hidden=true
 $('archive').hidden=false
 $('space').classList.remove('active')
 $('flow').classList.remove('active')
 $('versions').classList.add('active')
 $('summary').textContent='P400-8 · Dia '+day+' · Plano '+($('qty').value||'—')+' · '+$('clock').textContent+' · '+(simulation.goal?'Projeção '+$('forecast').textContent:'Sem plano')+' · '+simulation.total/60+' min úteis'
 listVersions()
}


function reviewClosing(){
 if(time<duration||!simulation.hasPlan||$('closing').open)return
 reviewed=true
 play(false)
 model?.tour.exit()
 closingData=settlement(simulation,settings)
 showClosing(simulation,day,closingData)
}
$('nextDay').onclick=reviewClosing
$('stayDay').onclick=()=>$('closing').close()
$('acceptDay').onclick=()=>{
 if(!$('closing').open||time<duration||!closingData)return
 const {total,opening:nextOpening,support,extra}=closingData
 closingData=null
 $('closing').close()
 play(false);previous.length=0
 restart()
 settings=support
 day++;finishedStock+=extra;opening=nextOpening;time=phase=0
 update()
 const ok=listVersions.save()
 $('feedback').textContent='Dia '+day+' · '+total+' peças transferidas. '+(ok?'Início do turno salvo em Versões.':'Falha ao salvar. Baixe uma cópia em Versões.')
}

twinHost.dataset.ready='true'
