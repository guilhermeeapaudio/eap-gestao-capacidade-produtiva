import {twinHost,scope} from './dom.js'
import {allowed} from './support.js'
import {route,rows,netMinutes,duration} from './line.js'
import {names as defaults,people,posts,previous,outside,sync} from './team.js'
const $=id=>scope.getElementById(id)

const key='eap-lab.p400.versions.1'
const idx=code=>rows.findIndex(r=>r.name===code)
const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max
const at=t=>new Date(t).toLocaleString('pt-BR')
const message=text=>$('saveStatus').textContent=text
function check(v){
 const valid=condition=>{if(!condition)throw Error('Versão inválida ou incompatível.')}
 valid(v?.format===key&&Number.isFinite(new Date(v.date).getTime())&&typeof v.date==='string')
 valid(typeof v.name==='string'&&v.name.length<=70&&v.name.trim())
 valid(integer(v.day??1,1,Number.MAX_SAFE_INTEGER)&&integer(v.finishedStock??0,0,Number.MAX_SAFE_INTEGER))
 valid(!v.opening||(typeof v.opening==='object'&&!Array.isArray(v.opening)&&Object.entries(v.opening).every(([code,n])=>idx(code)>0&&rows[idx(code)].cycle!==null&&integer(n,0,Number.MAX_SAFE_INTEGER))))
 valid(v.goal===null||integer(v.goal,0,Number.MAX_SAFE_INTEGER))
 valid(integer(v.minutes,1,netMinutes)&&integer(v.time,0,duration)&&[1,30,120].includes(v.speed))
 valid(typeof v.selected==='string'&&['space','flow'].includes(v.view))
 // A ordem das bancadas pertence ao laboratório atual. Nunca regrave o original ao abrir.
 valid(Array.isArray(v.stations)&&v.stations.length>0)
 const byCode=new Map()
 for(const s of v.stations){
  valid(typeof s.code==='string'&&s.code.trim()&&!byCode.has(s.code)&&typeof s.off==='boolean')
  valid(s.cycle===null||integer(s.cycle,10,150))
  byCode.set(s.code,s)
 }
 if(v.support!=null)valid(typeof v.support==='object'&&Object.entries(v.support).every(([key,n])=>['lid','kit','pending','kitStock','lidStock'].includes(key)&&(n===null||integer(n,0,Number.MAX_SAFE_INTEGER))))
 const added=[],retired=v.stations.filter(s=>idx(s.code)<0).map(s=>s.code)
 const stations=rows.map(r=>{
  const saved=byCode.get(r.name)
  if(!saved)added.push(r.name)
  const task=r.fixed||(r.support&&saved?.task!=='both'?saved?.task??'':'')
  valid(allowed(r,task))
  return {code:r.name,task,cycle:r.base===null?null:saved?.cycle??r.base,off:r.base!==null&&!!saved?.off}
 })
 valid(Array.isArray(v.team)&&v.team.length<=1000)
 const loads=rows.map(()=>0),names=new Set()
 for(const p of v.team){
  valid(typeof p.name==='string'&&p.name.trim()&&p.name.length<=45&&!names.has(p.name))
  names.add(p.name)
  valid(typeof p.removed==='boolean'&&Array.isArray(p.posts)&&(!p.removed||!p.posts.length))
  valid(new Set(p.posts).size===p.posts.length)
  for(const code of p.posts)valid(byCode.has(code)&&(idx(code)<0||++loads[idx(code)]<=4))
 }
 if(v.bufferPolicy!=null){
  const {items,targets,lidReserve,mode,keepRunning}=v.bufferPolicy
  const groups=v.bufferPolicy.groups
  if(groups!=null){
   valid(Array.isArray(groups)&&groups.length<=route.length)
   groups.forEach((g,i)=>{if(g)valid(integer(g.first,0,i)&&integer(g.last,i,route.length-1)&&integer(g.cycle,1,150*route.length))})
  }
  const minutes=v.bufferPolicy.protectionMinutes
  valid(minutes==null||Number.isFinite(minutes)&&minutes>=0&&minutes<=netMinutes)
  valid(keepRunning==null||Array.isArray(keepRunning)&&keepRunning.every(code=>typeof code==='string'&&code.length<=64))
  valid(mode==null||['supply','local','startup','demand','auto','minimum','5','10','15','30','40','60','full'].includes(mode))
  valid(Array.isArray(targets)&&targets.length===route.length&&targets.every(n=>integer(n,0,Number.MAX_SAFE_INTEGER)))
  valid(integer(lidReserve,0,Number.MAX_SAFE_INTEGER)&&Array.isArray(items)&&items.length===route.filter(r=>r.base).length)
  items.forEach((item,k)=>{
   valid(item.name===route.filter(r=>r.base)[k].name&&route[item.i]?.name===item.name)
   valid(['ideal','capacity','opening','reserve','required','base'].every(key=>integer(item[key],0,Number.MAX_SAFE_INTEGER)))
   valid(item.continuous===null||integer(item.continuous,0,Number.MAX_SAFE_INTEGER))
   valid(!item.destination||item.destination===items[k+1]?.name)
  })
 }
 if(v.shift!=null){
  valid(Array.isArray(v.shift)&&v.shift.length<=duration+1)
  v.shift.forEach((e,k)=>{
   valid(integer(e.at,k?v.shift[k-1].at+1:0,k?duration:0))
   valid(Array.isArray(e.locks)&&e.locks.every(i=>integer(i,0,rows.length-1)))
   valid(Array.isArray(e.team)&&e.team.length<=v.team.length)
   const counts=rows.map(()=>0)
   for(const ids of e.team)valid(Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length&&ids.every(i=>integer(i,-2,rows.length-1)&&(i<0?ids.length===1:!e.locks.includes(i)&&++counts[i]<=4)))
  })
 }
 valid(byCode.has(v.selected))
 // Só o antigo elenco numerado usa a correspondência pela posição original.
 const team=v.team.map((p,i)=>{
  const numbered=i<defaults.length&&p.name==='Operador '+String(i+1).padStart(2,'0')
  const name=numbered&&!names.has(defaults[i])?defaults[i]:p.name
  return {...p,name,posts:p.posts.filter(code=>idx(code)>=0)}
 })
 const selected=idx(v.selected)>=0?v.selected:rows[0].name
 return {...v,stations,team,selected,added,retired,legacyLid:v.stations.some(s=>s.task==='both')}
}
function download(v){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(v,null,2)],{type:'application/json'}))
 a.download='EAP-P400-8-'+v.date.replace(/[^0-9]/g,'')+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
let pending=null,saving=false,base
function read(){return pending??twinHost.readVersions()}
function queueSave(list,notice){
 if(!pending)base=JSON.stringify(read())
 pending=list
 message('Sincronizando…')
 if(saving)return
 saving=true
 queueMicrotask(async()=>{
  try{
   while(pending){
    const batch=pending
    await twinHost.writeVersions(batch,base)
    base=JSON.stringify(batch)
    if(batch===pending)pending=null
   }
   message(notice)
  }catch(error){
   pending=null
   message(error.message)
  }finally{
   saving=false
   twinHost.dispatchEvent(new Event('versions-refresh'))
  }
 })
}

function button(title,action){
 const el=document.createElement('button')
 el.textContent=title
 el.onclick=action
 return el
}
export function versions(current,restore){
 function capture(){
  const v=current()
  return {...v,format:key,date:new Date().toISOString(),name:'P400-8 · Dia '+v.day+' · '+(v.goal?v.goal+' unidades':'Sem plano'),
   stations:rows.map(r=>({code:r.name,task:r.task,off:r.off,cycle:r.cycle})),
   team:people.map(p=>({name:p.name,removed:p.station===outside,posts:posts(p).map(i=>rows[i].name)}))}
 }
 function load(v){
  v=check(v)
  const info=[v.legacyLid?'A operação combinada foi retirada. Os operadores da bancada de apoio foram mantidos. Selecione uma etapa da tampa para essa bancada.':'',v.added.length?'Novos recursos sem alocação: '+v.added.join(', '):'',v.retired.length?'Recursos ausentes na estrutura atual: '+v.retired.join(', ')+'. Os vínculos correspondentes ficam apenas no original.':''].filter(Boolean)
  if(!confirm(['Abrir '+v.name+'? Os ajustes atuais ainda não salvos serão substituídos.',...info].join('\n')))return
  people.splice(0,people.length,...v.team.map((p,id)=>{
   const ids=p.posts.map(idx)
   return {id,name:p.name,station:p.removed?outside:ids.shift()??-1,extra:ids}
  }))
  previous.length=0
  sync()
  rows.forEach((r,i)=>{r.task=v.stations[i].task;r.cycle=v.stations[i].cycle;r.off=v.stations[i].off})
  restore(v,idx(v.selected))
  if(info.length)$('feedback').textContent=info.join(' · ')
 }
 twinHost.addEventListener('versions-refresh',()=>{if(!pending)render()})
 function write(list,notice,change){
  try{queueSave(list,notice);render();return true}
  catch{message('Não foi possível gravar no navegador. Baixe uma cópia do cenário atual.')}
 }
 function render(){
  const container=$('saved')
  container.replaceChildren()
  let list
  try{list=read()}catch{message('Armazenamento local indisponível. Use Baixar atual e Abrir arquivo.');return}
  if(!list.length)container.textContent='Nenhuma versão salva.'
  list.forEach((v,i)=>{
   const row=document.createElement('article'),info=document.createElement('div'),title=document.createElement('b'),detail=document.createElement('p')
   try{check(v)}catch{
    row.textContent='Versão incompatível. O registro original foi preservado.'
    container.append(row)
    return
   }
   title.textContent=v.name
   detail.textContent=at(v.date)+' · '+v.minutes+' min úteis · '+v.team.filter(p=>p.posts.length).length+' na linha'
   info.append(title,detail)
   row.append(info,button('Abrir',()=>load(v)),button('Baixar',()=>download(v)),button('Renomear',()=>{
    const name=prompt('Nome da versão',v.name)?.trim()
    if(!name)return
    if(name.length>70)return message('Use até 70 caracteres.')
    modify(i,v,{...v,name})
   }),button('Excluir',()=>{if(confirm('Excluir esta versão salva de '+at(v.date)+'?'))modify(i,v,null)}))
   container.append(row)
  })
 }
 function modify(i,v,replacement){
  try{
   const list=[...read()]
   if(JSON.stringify(list[i])!==JSON.stringify(v)){render();return message('A lista mudou. Confira a versão e tente novamente.')}
   if(replacement)list[i]=replacement
   else list.splice(i,1)
   write(list,replacement?'Nome atualizado.':'Versão excluída.',{v,replacement})
  }catch{message('Não foi possível atualizar a lista.')}
 }
 function save(){
  try{const v=capture();check(v);return write([v,...read()],'Versão salva.',{v,replacement:v})}
  catch{message('Não foi possível salvar. Confira os dados ou use Baixar atual.')}
 }
 $('downloadNow').onclick=()=>{try{download(capture())}catch{message('Confira os dados da simulação antes de baixar.')}}
 $('openFile').onclick=()=>$('sourceFile').click()
 $('sourceFile').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  try{
   if(file.size>2000000)throw Error()
   load(JSON.parse(await file.text()))
  }catch{message('Arquivo inválido ou incompatível. A simulação foi preservada.')}
 }
 $('importFiles').onclick=()=>$('imports').click()
 $('imports').onchange=async e=>{
  let imported=0,invalid=0
  for(const file of Array.from(e.target.files)){
   try{
    if(file.size>2000000)throw Error()
    const v=JSON.parse(await file.text())
    check(v)
    if(!read().some(item=>JSON.stringify(item)===JSON.stringify(v))){
     queueSave([v,...read()],'Importação concluída.')
     imported++
    }
   }catch{invalid++}
  }
  e.target.value=''
  render();message(imported+' nova(s) versão(ões) importada(s) · '+invalid+' inválida(s).')
 }
 $('saveNow').onclick=save
 return Object.assign(()=>{message('');render();},{save})
}
