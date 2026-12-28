import {twinHost,scope} from './dom.js'
import {productionBuffer} from './buffers.js'

import {rows,route,duration} from './line.js'
import {people,crew} from './team.js'
const $=id=>scope.getElementById(id)
const stamp=t=>new Date((28800+t)*1000).toISOString().slice(11,19)
const min=t=>(t/60).toLocaleString('pt-BR',{maximumFractionDigits:2})
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function count(times,t){
 let a=0,b=times.length
 while(a<b){const mid=(a+b)>>1;if(times[mid]<=t)a=mid+1;else b=mid}
 return a
}
export function balances(sim,k,time){
 const item=sim.details[k],t=time*sim.total/duration
 const delivered=k?count(sim.details[k-1].ends,t):0
 const consumed=count(item.starts,t),done=count(item.ends,t)
 return {delivered,consumed,done,queue:item.opening+delivered-consumed,extra:productionBuffer(done,item.base,item.reserve).real}
}
const percent=new Intl.NumberFormat('pt-BR',{style:'percent',minimumFractionDigits:2,maximumFractionDigits:2})
export function bufferLabel(qty,plan){
 return plan>0?qty+' ('+percent.format(qty/plan)+')':'—'
}
export function inputReserve(sim,i){
 const d=sim.details.find(x=>x.i===i)
 if(d)return d.base&&(i===0||d.needs)?d.ideal:null
 const station=sim.support.stations[i-route.length]
 if(!station?.group.base)return null
 if(station.progress!==sim.support.lid.ends)return 0
 return sim.support.lid.reserve||null
}
// As peças em ciclo continuam no saldo até a conclusão.
export function stationBalance(sim,i,time){
 const k=sim.details.findIndex(d=>d.i===i)
 if(k>0){
  const {delivered,consumed,done,queue}=balances(sim,k,time)
  const opening=sim.details[k].opening
  return {opening,delivered,queue,inProgress:consumed-done,pending:opening+delivered-done}
 }
 const {stations,lid}=sim.support
 if(stations[i-route.length]?.progress!==lid.ends)return null
 const t=time*sim.total/duration
 const delivered=count(lid.first,t),done=count(lid.ends,t)
 const pending=lid.opening+delivered-done
 const inProgress=count(lid.starts,t)-done
 return {opening:lid.opening,delivered,queue:pending-inProgress,inProgress,pending,group:true}
}
// Atualiza apenas os valores alterados durante a reprodução.
export function showFacts(id,rows){
 const el=$(id)
 rows.forEach(([label,value,tone],i)=>{
  let line=el.children[i]
  if(!line){
   line=document.createElement('div')
   line.append(document.createElement('span'),document.createElement('strong'))
   el.append(line)
  }
  const kind=tone||(value==null?'note':'fact')
  if(line.className!==kind)line.className=kind
  if(line.firstChild.textContent!==label)line.firstChild.textContent=label
  if(line.lastChild.textContent!==String(value??''))line.lastChild.textContent=value??''
 })
 while(el.children.length>rows.length)el.lastChild.remove()
}
const units=n=>n.toLocaleString('pt-BR')+' un.'
export function liveBalances(sim,time,sel){
 const k=sim.details.findIndex(d=>d.i===sel),d=sim.details[k]
 const current=stationBalance(sim,sel,time)
 const station=sim.support.stations[sel-route.length]
 const plan=d?.base??station?.group.base
 const next=d?sim.details[k+1]:null
 const lid=sim.support.lid
 const now=[],shift=[],stock=[]
 if(current){
  now.push([current.group?'Saldo do grupo':'Saldo a processar',units(current.pending),'lead'],
   ['Na fila',units(current.queue)],['Em produção',units(current.inProgress)],
   ['Saldo às 08:00',units(current.opening)],['Recebidas até agora',units(current.delivered)])
 }else if(d||station)now.push(['Início da linha','Matéria-prima'])
 else now.push([rows[sel].support?'Escolha uma operação para acompanhar a bancada.':'Sem tempo validado. Este posto não entra no cálculo da capacidade.'])
 if(plan){
  const shared=station&&sim.support.stations.filter(s=>s?.task===station.task).length>1
  const total=d?.required??station.target
  const required=Math.max(0,total-plan)
  const reserve=inputReserve(sim,sel)
  const ideal=next?.ideal??(station?.progress===lid.first?lid.reserve:null)
  const done=d?balances(sim,k,time).done:count(station.progress,time*sim.total/duration)
  const {real:made}=productionBuffer(done,plan,ideal)
  const left=Math.max(0,required-made)
  now.push([shared?'Buffer do grupo':'Buffer produzido',bufferLabel(made,plan)])
  if(shared)now.push(['Desta bancada',bufferLabel(count(station.bufferEnds,time*sim.total/duration),plan)])
  shift.push(['Meta do produto',units(plan)],[shared?'Plano do grupo':'Plano do posto',units(total),'lead'])
  if(required)shift.push(['Extras a produzir',units(left)],['Extras atendidos',Math.min(made,required).toLocaleString('pt-BR')+' de '+required.toLocaleString('pt-BR')+' ('+(100*Math.min(made,required)/required).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%)'])
  if(d?.group)shift.push(['Ciclo conjunto',d.group.cycle+' s/un.'],...(d.group.internal?[['Sem reserva interna entre as operações.']]:[]))
  if(d?.consumption!=null&&next)shift.push(['Consumo de '+next.name,units(d.consumption)],['Saldo inicial de '+next.name,units(next.opening)])
  if(current){
   stock.push(['Entrada amanhã',d?.name??'Grupo','heading'],['Reserva necessária',reserve==null?'A calcular':bufferLabel(reserve,plan)])
   if(d?.needs){
    stock.push(['Saldo previsto',units(d.closing)])
    stock.push(d.closing<d.ideal?['Faltam na entrada',units(d.ideal-d.closing),'risk']:['Entrada suficiente','','ok'])
   }else if(d)stock.push(['Sem previsão de abastecimento para este bloco.'])
   if(station)stock.push(['A reserva da tampa é compartilhada entre bancadas da mesma etapa.'])
  }
  const first=station?.progress===lid.first
  if(next||first){
   const closing=next?next.closing:lid.pending
   stock.push(['Para amanhã',next?.name??'GLD-02 e apoios','heading'])
   if(next?.needs)stock.push(['Na fila agora',units(balances(sim,k+1,time).queue)])
   stock.push(['Reserva necessária',ideal==null?'A calcular':units(ideal)],['Saldo previsto',units(closing)])
   if(ideal!=null)stock.push(closing<ideal?['Faltam para reservar',units(ideal-closing),'risk']:['Reserva suficiente','','ok'])
  }else if(!current)stock.push(['Sem próxima etapa para abastecer.'])
  if(sim.policy.mode!=='supply')stock.push(['Plano salvo em andamento. Novo cálculo no próximo turno.'])
  else if(sim.policy.protectionMinutes!=null)stock.push(['Proteção',sim.policy.protectionMinutes+' min'])
  else if(d?.ideal)stock.push(['Primeira entrega',d.firstDelivery+' s'])
  if(d?.assumed||station&&station.progress===lid.ends&&(!lid.first.length||!lid.ends.length))stock.push(['Estimativa com 1 operador no posto parado ou sem equipe.'])
 }else stock.push([d||station?'Informe a quantidade planejada.':'Sem operação com tempo validado.'])
 showFacts('liveStock',now)
 showFacts('postPlan',shift)
 showFacts('balanceNow',stock)
}
const table=(headers,body)=>'<div class="scrollCalc"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body.map(row=>'<tr>'+row.map(v=>'<td>'+safe(v??'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export function operatorWindows(sim){
 const work=people.map(()=>[]),unknown=new Set()
 for(const [i,row] of rows.entries()){
  const ids=row.laneIds??crew(i).map(p=>p.id)
  if(!row.cycle&&!row.task){ids.forEach(id=>unknown.add(id));continue}
  if(row.support){
   const s=sim.support.stations[i-route.length]
   for(const op of s?.operations||[])work[ids[op.lane]]?.push(op)
  }else for(const job of sim.jobs){
   const op=job[i]
   if(op.end<=sim.total)work[ids[op.lane]]?.push(op)
  }
 }
 return people.filter(p=>p.station!==-2).map(p=>{
  const ops=work[p.id].sort((a,b)=>a.start-b.start)
  let last=0
  const gaps=[]
  for(const op of ops){
   if(op.start>last)gaps.push([last,op.start])
   last=Math.max(last,op.end)
  }
  if(last<sim.total)gaps.push([last,sim.total])
  const free=gaps.reduce((n,[a,b])=>n+b-a,0)
  return {name:p.name,unknown:unknown.has(p.id),gaps,free,occupied:sim.total-free}
 })
}
export function report(sim,day,time){
 const {lid,kit}=sim.support
 const scale=duration/sim.total
 const span=([a,b])=>stamp(Math.ceil(a*scale))+'–'+stamp(Math.floor(b*scale))
 return '<h2>P400-8 · Dia '+day+' · '+stamp(time)+'</h2>'+
 '<p>Meta informada <b>'+sim.goal+'</b> · '+min(sim.total)+' min úteis · Previsão <b>'+sim.forecast.finished+' drivers</b> · Faltam '+Math.max(0,sim.goal-sim.forecast.finished)+'</p>'+
 '<h3>Preparação do próximo dia · '+(sim.policy.mode==='supply'?'Buffer automático':'Plano salvo')+'</h3>'+
 (sim.policy.protectionMinutes!=null?'<p>Da última operação até a primeira, somamos o plano do destino e a reserva dele, descontando o estoque de abertura. A capacidade limita a previsão. O fechamento transfere o que realmente sobrou.</p>':
 '<p>A produção cobre o consumo possível do próximo posto e a reserva dele, descontando o saldo inicial. A meta é o mínimo planejado.</p>')+
 table(['Posto','Recebe de','Entrada hoje','Produzir hoje','Previsão hoje','Entrada desejada amanhã','Saldo previsto amanhã','Falta reservar'],sim.details.map(d=>[d.name,d.previous,d.previous?d.opening:null,d.required,d.done,d.needs?d.ideal+(d.assumed?' *':''):null,d.previous?d.closing:null,d.needs?Math.max(0,d.ideal-d.closing):null]))+
 '<h3>Como a reserva foi calculada?</h3>'+
 (sim.policy.protectionMinutes!=null?'<p>Proteção de '+sim.policy.protectionMinutes+' min. Dividimos '+(sim.policy.protectionMinutes*60).toLocaleString('pt-BR')+' s pelo ciclo efetivo de cada operador no destino e somamos as peças completas. Etapas consecutivas da mesma pessoa dedicada usam o ciclo combinado, sem reserva entre elas. A última fração de ciclo pode precisar de reposição.</p>':
 '<p>Contamos as peças iniciadas antes da primeira entrega do posto anterior, com todas as bancadas abastecidas na abertura. Essa reserva permite começar o turno. Podem ocorrer esperas depois, se o consumo for mais rápido que a reposição.</p>')+
 table(['Destino','Origem','Primeira entrega (s úteis)','Reserva de partida'],sim.details.slice(1).map((d,k)=>[d.name,d.previous,sim.policy.protectionMinutes==null?d.firstDelivery:sim.details[k].ends[0]??null,d.ideal]))+
 '<h3>Movimentação até agora</h3>'+
 table(['Recurso','Abertura','Recebidas','Iniciadas','Concluídas','Em fila','Extra planejado','Buffer real','Extra pendente'],sim.details.map((d,k)=>{
  const v=balances(sim,k,time)
  return [d.name,k?d.opening:null,k?v.delivered:null,v.consumed,v.done,k?v.queue:null,bufferLabel(Math.max(0,d.required-d.base),d.base),bufferLabel(v.extra,d.base),Math.max(0,d.required-d.base-v.extra)]
 }))+
 '<p>Os percentuais de buffer usam a meta informada. A reserva de entrada é o que deve ficar na fila de cada posto para amanhã.</p>'+
 '<h3>Dimensionamento e previsão até 17:54</h3>'+
 table(['Recurso','Ciclo (s)','Capacidade inicial','Buffer de entrada ideal','Meta','Produzir','Previsão','Fila final de entrada','Espera (min)','Situação'],sim.details.map(d=>[d.name,rows[d.i].cycle,d.capacity,d.ideal,d.base,d.required,d.done,d.previous?d.closing:null,min(d.seconds),d.diagnosis]))+
 '<p>* O cálculo usa uma pessoa como referência no posto parado ou sem equipe. A produção prevista considera só a equipe real. A reserva pode levar vários turnos para ser formada. Um déficit estrutural exige reforço. A fila final também inclui ciclos incompletos que reiniciam amanhã.</p>'+
 '<p>As reservas já formadas não são somadas de novo. Paradas e falta de material afetam a previsão, sem reduzir a meta.</p>'+
 '<p>Espera é o intervalo sem processamento no posto antes da última conclusão prevista. Pode incluir ausência de equipe. Os QC sem tempo validado não acrescentam duração. A escala muda a previsão ao longo do dia. A reserva usa a escala inicial. A opção de continuar mantém a operação ativa enquanto houver material, equipe e tempo. Remanejamentos atualizam a previsão de produção.</p>'+
 '<h3>Tampa e kit</h3>'+table(['Etapa','Abertura','Buffer ideal de entrada','Produzir','Previsão','Fila final'],[
 ['BVD-01 e apoios',null,null,lid.firstGoal,lid.first.length,null],
 ['GLD-02 e apoios',lid.pending-lid.first.length+lid.ends.length,lid.reserve,lid.goal,lid.ends.length,lid.pending],
 ['Kit · BAP',null,null,kit.goal,kit.ends.length,null]])+
 '<h3>Janelas por operador</h3><p>Horários previstos sem ciclo em nenhum vínculo, considerando a equipe e os remanejamentos já registrados. O fim de cada janela indica quando retornar. Avalie deslocamento e habilidades antes de mover uma pessoa. Os tempos de pausa estão diluídos na jornada.</p>'+
 table(['Operador','Em ciclo (min)','Sem ciclo (min)','Maior janela sem ciclo','Intervalos'],operatorWindows(sim).map(op=>{
  const longest=op.gaps.reduce((best,g)=>!best||g[1]-g[0]>best[1]-best[0]?g:best,null)
  return [op.name,min(op.occupied),min(op.free),op.unknown?'Conferir tarefa sem tempo':longest?span(longest):'—',op.gaps.length]
 }))+
 operatorWindows(sim).filter(op=>!op.unknown&&op.gaps.length).map(op=>'<details><summary>'+safe(op.name)+' · '+op.gaps.length+' intervalos</summary><p>'+op.gaps.map(span).join(' · ')+'</p></details>').join('')+
 '<p>Janelas são potenciais. O tempo em ciclo abrange o intervalo ocupado no simulador e considera sobreposições uma vez. O último intervalo pode representar liberação pelo fim da tarefa ou espera pelo material.</p>'
}
export function showReport(sim,day,time){
 const el=$('calcReport')
 el.innerHTML='<div class="buttons"><button id="closeCalc">Fechar</button><button id="printCalc">Imprimir relatório</button></div>'+report(sim,day,time)
 $('closeCalc').onclick=()=>el.close()
 $('printCalc').onclick=()=>window.print()
 el.showModal()
 el.scrollTop=0
}
