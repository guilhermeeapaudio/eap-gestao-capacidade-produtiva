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
export function liveBalances(sim,time,sel){
 const k=sim.details.findIndex(d=>d.i===sel),d=sim.details[k]
 const b=$('balanceNow')
 const stock=$('liveStock')
 const current=stationBalance(sim,sel,time)
 stock.hidden=!current
 if(current){
  const message='Saldo a processar'+(current.group?' do grupo':'')+' · '+current.pending+' un.\nÀs 08:00 · '+current.opening+'  ·  Recebidas · '+current.delivered+'\nEm fila · '+current.queue+'  ·  Em produção · '+current.inProgress
  if(stock.textContent!==message)stock.textContent=message
 }
 const station=sim.support.stations[sel-route.length]
 const plan=d?.base??station?.group.base
 let text=''
 if(plan){
  const shared=station&&sim.support.stations.filter(s=>s?.task===station.task).length>1
  const v=d?balances(sim,k,time):null
  const total=d?.required??station.target
  const required=Math.max(0,total-plan)
  const reserve=inputReserve(sim,sel)
  const next=d?sim.details[k+1]:null
  const ideal=next?.ideal??(station?.progress===sim.support.lid.first?sim.support.lid.reserve:null)
  const {real:made}=productionBuffer(v?v.done:count(station.progress,time*sim.total/duration),plan,ideal)
  const left=Math.max(0,required-made)
  const lines=[reserve==null?'Reserva na entrada · a calcular':'Reserva na entrada · '+bufferLabel(reserve,plan)+(d?.assumed?' *':station&&reserve?' no grupo':''),
   'Meta '+plan+' · Total a produzir '+total+(shared?' no grupo':''),
   'Buffer real produzido · '+bufferLabel(made,plan)]
  if(d?.group)lines.push('Operações em conjunto · '+d.group.cycle+' s/un. '+(d.group.internal?'Sem reserva interna.':''))
  if(ideal!=null&&!next?.needs&&!station)lines.push('Reserva para a próxima etapa · '+ideal+' un.')
  if(d?.consumption!=null&&next)lines.push(next.name+' planeja usar '+d.consumption+' · Saldo inicial '+next.opening)
  if(shared)lines.push('Desta bancada · '+bufferLabel(count(station.bufferEnds,time*sim.total/duration),plan))
  lines.push(required?'Falta produzir · '+left+' un. extras · '+(100*Math.min(made,required)/required).toLocaleString('pt-BR',{maximumFractionDigits:1})+'% atendido':'Sem reserva adicional necessária')
  if(next?.needs){
   const waiting=balances(sim,k+1,time).queue
   lines.push('Para '+next.name+' · reservar '+next.ideal+' un.','Na fila agora '+waiting+' · Saldo previsto · '+next.closing)
   if(next.closing<next.ideal)lines.push('Reserva em risco · faltam '+(next.ideal-next.closing)+' un.')
  }else if(station?.progress===sim.support.lid.first){
   lines.push('Para GLD-02 e apoios · reservar '+sim.support.lid.reserve+' un.','Previsão às 17:54 · '+sim.support.lid.pending+' un.')
  }
  if(sel===0)lines.shift()
  text=lines.join('\n')
 }
 const hint=$('blockHint')
 const summary=sim.policy.mode!=='supply'?'Plano salvo em andamento. Novo cálculo no próximo turno. ':d?.ideal?sim.policy.protectionMinutes!=null?'Proteção de '+sim.policy.protectionMinutes+' min. ':d.ideal+' un. para começar até a primeira entrega em '+d.firstDelivery+' s. ':''
 const ref=station&&station.progress===sim.support.lid.ends&&(!sim.support.lid.first.length||!sim.support.lid.ends.length)
 const note=(d?.assumed||ref?'* Referência com 1 operador no posto sem equipe ou parado. ':'')+summary+(plan&&d&&k?d.needs?'Entrada desejada amanhã · '+d.ideal+' un. '+(d.closing<d.ideal?'Faltarão '+(d.ideal-d.closing)+' pela previsão.':'Previsão de saldo suficiente.'):'Sem previsão de abastecimento para este bloco.':station?.group===sim.support.lid?'A reserva da tampa é compartilhada entre bancadas da mesma etapa.':station?'Kit · entrada de matéria-prima.':!plan?'Informe a quantidade planejada.':d?'Início da linha · matéria-prima.':'QC sem tempo medido não entram no cálculo.')
 if(hint.textContent!==note)hint.textContent=note
 if(b.textContent!==text)b.textContent=text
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
