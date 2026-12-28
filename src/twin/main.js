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
let chosen=null,source=null,drag=null
function select(i){
 if(chosen!==null){addResource(chosen,(i+rows.length)%rows.length);return}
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
try{model=setup($('model'),select,begin,twinHost.lowPower);$('tourStart').hidden=false}catch(err){console.error(err);view(true);$('space').disabled=true;$('space').textContent='3D indisponível'}
rows.forEach((r,i)=>$('sequence').add(new Option((r.fixed?'Tampa':r.support?'Apoio':step(i))+' · '+r.name+' — '+r.part,String(i))))
function browse(i){
 chosen=null;source=null;sel=i;update()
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
 $('target').disabled=!goal||simulation.forecast.finished>=goal||rows.some(r=>r.off)||!crew(-1).length
 $('target').textContent=rows.some(r=>r.off)?'Retome os postos para simular':!crew(-1).length?'Sem reserva disponível':'Simular reforço'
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
 if(row.cycle===null&&!st.task)capacity.push(['Sem ciclo medido. É possível alocar operadores.'])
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
 showTeam()
 $('parallel').value=row.parallel
 for(const option of $('parallel').options)option.disabled=+option.value>row.parallel+crew(-1).length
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
 model?.update(rows.map((r,i)=>(r.support?'':step(i)+' · ')+r.name+(r.parallel>1?' ×'+r.parallel:'')),colors,sel,people,chosen,status)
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
  const freed=crew(-1).map(p=>p.name)
  if(drag)cleanup()
  chosen=null
  update()
  if($('roster').open)renderRoster()
  if(freed.length&&time>0)$('feedback').textContent='Reserva disponível · '+freed.join(', ')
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
 $('parallel').disabled=!!rows[sel].locked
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
 resetTeam()
 chosen=null
 rows.forEach(r=>{r.cycle=r.base;r.off=false})
 $('minutes').value=netMinutes
 update()
}
$('restore').onclick=restoreLine
$('resetAll').onclick=()=>{
 if(!confirm('Voltar ao padrão inicial? A quantidade planejada e os ajustes desta simulação serão apagados.'))return
 cleanup()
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
$('parallel').onchange=e=>{change(()=>resizeTeam(sel,+e.target.value))}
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
twinHost.addEventListener('suspend',()=>{play(false);cleanup();model?.tour.exit();expand(false);cancelAnimationFrame(frame)})
twinHost.addEventListener('resume',()=>{cancelAnimationFrame(frame);last=performance.now();update();frame=requestAnimationFrame(tick)})
function showTeam(){
 for(const [id,index] of [['reserve',-1],['crew',sel]]){
  const host=$(id)
  host.replaceChildren()
  for(const p of crew(index)){
   const b=document.createElement('button')
   b.className='worker'+(chosen===p.id?' picked':'')
   b.dataset.id=p.id;b.textContent=p.name+share(p);b.title='Mover '+p.name
   b.onpointerdown=e=>begin(p.id,e,index)
   b.onclick=e=>{if(!e.detail)choose(p.id,index)}
   host.append(b)
   if(index>=0){
    const remove=document.createElement('button')
    remove.textContent='×'
    remove.title='Retirar '+p.name+' deste recurso'
    remove.setAttribute('aria-label',remove.title)
    remove.onclick=()=>change(()=>unlink(p.id,index),p.name+' · Vínculo retirado')
    host.append(remove)
   }
  }
  if(!host.childElementCount)host.textContent=index===-1?'Solte aqui':'Sem operador'
 }
 $('person').innerHTML='<option value="">Selecionar operador…</option>'+people.filter(p=>p.station!==outside).map(p=>'<option value="'+p.id+'">'+escapeName(p.name)+' · '+(posts(p).map(i=>rows[i].name).join(' + ')||'Reserva')+'</option>').join('')
 if(rows[sel].locked)$('crew').textContent='✓ Equipe liberada · Posto bloqueado'
 if(chosen===null)source=null
 $('person').value=chosen??''
 $('put').disabled=chosen===null||!linkable(people[chosen],sel)
 $('put').textContent=rows[sel].locked?'Concluído':chosen!==null&&posts(people[chosen]).includes(sel)?'Já vinculado':crew(sel).length>=4?'Posto cheio':'Vincular aqui'
 $('release').disabled=chosen===null||people[chosen].station===-1
 $('undo').disabled=!previous.length
 $('feedback').textContent=chosen===null?'Arraste um operador ou selecione a pessoa e o destino.':people[chosen].name+(source!=null&&source>=0?' · Backspace remove de '+rows[source].name+'.':'')+' Escolha outro posto para vincular. Esc cancela.'
}
function choose(id,from){
 chosen=chosen===id&&source===from?null:id
 source=chosen===null?null:from
 if(from>=0)sel=from
 update()
 if(chosen!==null&&from>=0)$('crew').querySelector('.picked')?.focus({preventScroll:true})

}
function change(action,message='Equipe atualizada',save=true){
 const before=snapshot(),was=simulation.forecast.finished
 action()
 if(save)record(before)
 track(time)
 chosen=null;update()
 const n=simulation.forecast.finished,d=n-was
 $('feedback').textContent=message+(simulation.goal?' · '+was+' → '+n+' drivers ('+(d>0?'+':'')+d+') · '+$('diff').textContent:'')
}
function move(id,i,from=null){
 if(rows[i]?.locked)return blocked(i)
 const p=people[id]
 if(i>=0&&posts(p).includes(i)){chosen=null;update();return}
 if(i>=0&&crew(i).length>=4){$('feedback').textContent='Limite de quatro pessoas neste posto.';return}
 if(from!=null&&from>=0&&posts(p).includes(from)){
  change(()=>{
   unlink(id,from)
   if(i>=0){link(id,i);sel=i}
  },p.name+' · '+rows[from].name+' → '+(rows[i]?.name||'Reserva'))
  return
 }
 if(i>=0){addResource(id,i);return}
 change(()=>{assign(id,i);if(i>=0)sel=i},p.name+' → '+(i===outside?'Fora da equipe':rows[i]?.name||'Reserva'))
}
function begin(id,e,from){
 if(e.button!==0||drag)return
 e.preventDefault()
 const ghost=document.createElement('div');ghost.id='ghost';ghost.textContent=people[id].name;ghost.hidden=true;scope.querySelector('.shell').append(ghost)
 drag={id,from,x:e.clientX,y:e.clientY,pointer:e.pointerId,ghost}
}
function destination(e){
 const el=scope.elementFromPoint(e.clientX,e.clientY)
 if(el?.closest('.personTag'))return +el.closest('.personTag').dataset.station
 if(el?.closest('#reserve'))return -1
 const post=el?.closest('[data-post]')
 if(post)return +post.dataset.post
 if(el?.closest('#crew'))return sel
 if(el?.tagName==='CANVAS')return model?.stationAt(e.clientX,e.clientY)
}
function cleanup(){
 model?.drop();drag?.ghost.remove();drag=null
 scope.querySelectorAll('.drop').forEach(b=>b.classList.remove('drop'))
}
window.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.pointer)return
 if(drag.ghost.hidden&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
 drag.ghost.hidden=false

 drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'
 const candidate=destination(e),dest=rows[candidate]?.locked?null:candidate
 if(dest===drag.dest)return
 drag.dest=dest
 if(drag.from>=0)model?.drag(drag.id,drag.from,dest)
 scope.querySelectorAll('.drop').forEach(b=>b.classList.remove('drop'))
 if(dest===-1)$('reserve').classList.add('drop')
 else if(dest!=null)scope.querySelectorAll('[data-post="'+dest+'"]').forEach(b=>b.classList.add('drop'))
})
window.addEventListener('pointerup',e=>{
 if(!drag||drag.pointer!==e.pointerId)return
 const {id,ghost,from}=drag,click=ghost.hidden,i=destination(e)
 cleanup()
 if(click)choose(id,from)
 else if(i!=null)move(id,i,from)
})
window.addEventListener('pointercancel',cleanup)
window.addEventListener('blur',cleanup)
window.addEventListener('keydown',e=>{if(twinHost.hidden)return;
 if(e.key!=='Backspace'||e.repeat||e.isComposing||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return
 if(drag||model?.tour.active||scope.querySelector('dialog[open]')||!$('archive').hidden)return
 if(e.composedPath()[0].isContentEditable||e.composedPath()[0].closest?.('input,textarea,select,[role="textbox"]'))return
 const id=chosen,index=source
 if(id===null||index==null||index<0||index!==sel||!posts(people[id]).includes(index))return
 e.preventDefault()
 change(()=>unlink(id,index),people[id].name+' · Retirado de '+rows[index].name)
})
window.addEventListener('keydown',e=>{if(twinHost.hidden)return;if(e.key==='Escape'){cleanup();chosen=null;update()}})
$('reserve').onclick=e=>{if(e.target===$('reserve')&&chosen!==null)move(chosen,-1,source)}
$('person').onchange=e=>{source=null;chosen=e.target.value===''?null:+e.target.value;update()}
$('put').onclick=()=>addResource(chosen,sel)
function blocked(i){$('feedback').textContent=rows[i].name+' · Produção necessária concluída. Escolha outro recurso.'}
function addResource(id,i){
 if(rows[i]?.locked)return blocked(i)
 if(!linkable(people[id],i)){
  $('feedback').textContent=posts(people[id]).includes(i)?'Operador já vinculado a este recurso.':'Limite de quatro pessoas neste posto.'
  return
 }
 change(()=>{link(id,i);sel=i},people[id].name+' + '+rows[i].name)
}
function linkable(p,i){return !rows[i].locked&&!posts(p).includes(i)&&crew(i).length<4}
$('release').onclick=()=>move(chosen,-1)
$('undo').onclick=()=>change(undo,'Alteração desfeita',false)
$('target').onclick=()=>{
 const {goal,total}=simulation
 change(()=>{
  let result=simulation
  while(result.forecast.finished<goal&&crew(-1).length){
   const slowest=route.map((r,i)=>i).filter(i=>!rows[i].locked&&rows[i].cycle&&rows[i].parallel<4).sort((a,b)=>pace(rows[a])-pace(rows[b]))[0]
   if(slowest==null||!assign(crew(-1)[0].id,slowest))break
   track(time);prepare(time)
   result=simulate(total/60,goal,opening,sizeLine(total,goal,opening,keepRunning,protectionMinutes()))
  }
 },'Reforço com a reserva')
}

function escapeName(name){
 const span=document.createElement('span')
 span.textContent=name
 return span.innerHTML
}
function destinations(select,current){
 select.replaceChildren(new Option(current<0?'':'Sem recurso',''))
 rows.forEach((r,i)=>{
  const opt=new Option(r.name+' · '+(r.support?r.part:i<4?'1002019':'P400-8')+(r.cycle===null?' · Sem tempo':''),String(i))
  opt.disabled=!!r.locked||i!==current&&crew(i).length>=4
  if(r.locked)opt.textContent+=" · Concluído"
  select.add(opt)
 })
 select.value=current<0||select.id==='newPost'&&crew(current).length>=4?'':String(current)
}
const searchKey=text=>text.trim().replace(/\s+/g,' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function filterRoster(){
 const query=searchKey($('newName').value)
 let count=0
 for(const item of $('members').children){
  item.hidden=!searchKey(people[item.dataset.id].name).includes(query)
  if(!item.hidden)count++
 }
 $('matches').textContent=!query?'':count===0?'Nenhum operador encontrado.':count===1?'1 operador encontrado':count+' operadores encontrados'
 const exact=people.find(p=>searchKey(p.name)===query)
 const submit=$('addForm').querySelector('button')
 submit.disabled=!query||!!exact&&exact.station!==outside
 submit.textContent=exact?.station===outside?'Reincluir':'Adicionar'
}
$('newName').oninput=()=>{
 filterRoster()
 $('members').scrollTop=0
}
$('newName').onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing){
  e.preventDefault()
  $('members').querySelector('.member:not([hidden]) select, .member:not([hidden]) .return')?.focus()
 }
}
function renderRoster(){
 const list=$('members'),offset=list.scrollTop
 list.replaceChildren()
 destinations($('newPost'),Number($('newPost').value||-1))
 const active=people.filter(p=>p.station!==outside)
 $('total').textContent=active.length+' na equipe · '+crew(-1).length+' na reserva'
 $('revert').disabled=!previous.length
 for(const p of [...active,...crew(outside)]){
  const removed=p.station===outside
  const item=document.createElement('div'),label=document.createElement('span'),action=document.createElement('button')
  item.className='member';item.dataset.id=p.id
  label.textContent=p.name
  item.append(label)
  if(removed){
   const info=document.createElement('small')
   info.textContent='Fora da equipe'
   item.append(info)
   action.className='return'
  }else{
   const links=document.createElement('div')
   links.className='links'
   function picker(current){
    const wrap=document.createElement('div'),dest=document.createElement('select')
    dest.setAttribute('aria-label','Recurso de '+p.name)
    destinations(dest,current)
    for(const opt of dest.options)if(opt.value!==''&&+opt.value!==current&&!linkable(p,+opt.value))opt.disabled=true
    dest.onchange=()=>{
     const i=dest.value===''?-1:+dest.value
     change(()=>{
      if(current>=0)unlink(p.id,current)
      if(i>=0){link(p.id,i);sel=i}
     },p.name+' · Recursos atualizados')
     reportTeam()
    }
    wrap.append(dest)
    if(current>=0){
     const del=document.createElement('button')
     del.textContent='×';del.title='Desvincular '+rows[current].name
     del.onclick=()=>{change(()=>unlink(p.id,current),'Vínculo retirado');reportTeam()}
     wrap.append(del)
    }
    links.append(wrap)
    return dest
   }
   if(p.station<0)picker(-1)
   else{
    posts(p).forEach(picker)
    const more=picker(-1)
    more.options[0].textContent='+ Recurso'
    more.className='more'
    more.disabled=!rows.some((r,i)=>linkable(p,i))
    const portion=document.createElement('small')
    portion.textContent=(simulation.total/60/posts(p).length).toLocaleString('pt-BR',{maximumFractionDigits:1})+' min por recurso'+share(p)
    links.append(portion)
   }
   item.append(links)
  }
  action.className+=' membership';action.textContent=removed?'Reincluir':'Remover'
  action.setAttribute('aria-label',action.textContent+' '+p.name)
  action.onclick=()=>{move(p.id,removed?-1:outside);reportTeam()}
  item.append(action)
  list.append(item)
 }
 filterRoster()
 list.scrollTop=offset
}
function reportTeam(){
 $('result').textContent=$('feedback').textContent
 renderRoster()
}
$('manage').onclick=()=>{
 play(false)
 cleanup();chosen=null;update()
 $('newName').value=''
 renderRoster()
 $('newPost').value=''
 $('result').textContent=simulation.goal?'Projeção atual · '+$('forecast').textContent+' drivers':'Informe a quantidade no painel para comparar saldos.'
 $('roster').showModal()
 $('members').scrollTop=0
}
$('dismiss').onclick=()=>$('roster').close()
$('revert').onclick=()=>{change(undo,'Alteração desfeita',false);reportTeam()}
$('addForm').onsubmit=e=>{
 e.preventDefault()
 const name=$('newName').value.trim().replace(/\s+/g,' ')
 if(!name){$('result').textContent='Informe um nome.';return}
 const existing=people.find(p=>searchKey(p.name)===searchKey(name))
 if(existing&&existing.station!==outside){$('result').textContent='Essa pessoa já está na equipe. Escolha o posto na lista.';return}
 const i=Number($('newPost').value||-1)
 if(rows[i]?.locked)return blocked(i)
 if(i>=0&&crew(i).length>=4){$('result').textContent='Este posto está completo.';return}
 change(()=>{
  const p=existing||{id:people.length,name,station:outside,extra:[]}
  if(!existing)people.push(p)
  assign(p.id,i)
  if(i>=0)sel=i
 },name+' → '+(rows[i]?.name||'Reserva'))
 $('newName').value=''
 reportTeam()
}



import {versions} from './versions.js'
const listVersions=versions(()=>({
 bufferPolicy:policy,shift:events(),support:{...settings},day,opening,finishedStock,goal:$('qty').value===''?null:$('qty').valueAsNumber,
 minutes:simulation.total/60,time:Math.floor(time),speed:Number($('speed').value),
 selected:rows[sel].name,view:$('model').hidden?'flow':'space'
}), (v,index)=>{
 cleanup();play(false);chosen=null;sel=index;phase=0;time=v.time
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
 play(false);cleanup();chosen=null;update()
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
 play(false);cleanup();previous.length=0;chosen=null
 restart()
 settings=support
 day++;finishedStock+=extra;opening=nextOpening;time=phase=0
 update()
 const ok=listVersions.save()
 $('feedback').textContent='Dia '+day+' · '+total+' peças transferidas. '+(ok?'Início do turno salvo em Versões.':'Falha ao salvar. Baixe uma cópia em Versões.')
}

twinHost.dataset.ready='true'
