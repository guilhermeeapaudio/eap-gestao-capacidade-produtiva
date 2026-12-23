import {twinHost,scope} from './dom.js'
import * as T from 'three'
import {stops,travel,walkable} from './tour-path.js'
import {pathSpots,spots} from './floor.js'
import {rows,step,route} from './line.js'

export function createTour(root,controls,figures,canvas,refresh){
 const $=id=>scope.getElementById(id)
 const camera=new T.PerspectiveCamera(64,1,.055,105)
 camera.rotation.order='YXZ'
 const keys=new Set()
 const view=$('view')
 let active=false,paused=false,manual=false,stage=0,elapsed=0,prior,drag,yaw=0,pitch=0,walk=0
 const fraction=()=>Math.max(0,Math.min(1,(elapsed-3.5)/4.5))
 const ease=t=>t*t*(3-2*t)
 const pose=i=>{
  const [x,z]=stops[i], [a,b]=pathSpots[i]
  return Math.atan2(x-a,z-b)
 }
 const clear=()=>{keys.clear();drag=null}
 function station(i){
  stage=i
  $('tourIndex').textContent=(rows[i].support?'Apoio':step(i)+' / '+route.length)+' · '+rows[i].name
  $('tourTask').textContent=rows[i].part
  $('tourPick').value=String(i)
 }
 function buttons(){
  $('tourPause').textContent=manual?'Voltar ao passeio':paused?(stage===route.length-1&&elapsed>=3.5?'Repetir':'Continuar'):'Pausar'
  $('tourFree').classList.toggle('active',manual)
  $('tourPrev').disabled=stage===0
  $('tourNext').disabled=stage>=route.length-1
  $('tourHint').textContent=manual?'W A S D · Shift para acelerar · Arraste para olhar':'Arraste para olhar · WASD para caminhar · Esc para sair'
 }
 function jump(i){
  clear()
  manual=false
  elapsed=0
  station(i)
  yaw=pose(i);pitch=-.075
  camera.position.set(stops[i][0],1.68,stops[i][1])
  canvas.style.opacity='1'
  buttons()
 }
 function enter(){
  if(active)return
  prior=view.classList.contains('expanded')
  view.classList.add('expanded','touring')
  active=true;paused=false
  controls.enabled=false
  $('tourUI').hidden=false
  jump(0)
  $('tourPause').focus({preventScroll:true})
  refresh()
 }
 function exit(){
  if(!active)return
  clear();active=false;controls.enabled=true
  view.classList.remove('touring')
  view.classList.toggle('expanded',prior)
  $('tourUI').hidden=true
  canvas.style.opacity=''
  refresh()
  $('tourStart').focus({preventScroll:true})
 }
 function free(){
  if(manual)return
  manual=true;paused=true;canvas.style.opacity='1'
  buttons()
 }
 function resume(){
  if(manual){paused=false;jump(Math.min(stage,route.length-1));return}
  if(paused&&stage===route.length-1&&elapsed>=3.5){paused=false;jump(0);return}
  paused=!paused;buttons()
 }
 for(const [i,r] of route.entries())$('tourPick').add(new Option(step(i)+' · '+r.name+' — '+r.part,i))
 $('tourPick').onchange=e=>jump(+e.target.value)
 $('tourPause').onclick=resume
 $('tourFree').onclick=free
 $('tourPrev').onclick=()=>jump(Math.max(0,stage-1))
 $('tourNext').onclick=()=>jump(Math.min(route.length-1,stage+1))
 $('tourExit').onclick=exit
 $('tourStart').onclick=enter
 window.addEventListener('keydown',e=>{if(twinHost.hidden)return;
  if(!active)return
  if(e.key==='Escape'){e.stopImmediatePropagation();exit();return}
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(!['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code))return
  e.preventDefault()
  if(e.code.startsWith('Key'))free()
  keys.add(e.code)
 },true)
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',clear)
 canvas.addEventListener('pointerdown',e=>{
  if(!active)return
  drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
  if(!active||!drag)return
  yaw-=(e.clientX-drag[0])*.005
  pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.005,-1.3,1.3)
  drag=[e.clientX,e.clientY]
 })
 canvas.addEventListener('lostpointercapture',()=>{drag=null})
 for(const b of scope.querySelectorAll('#tourPad button')){
  b.onpointerdown=e=>{free();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.key)
 }
 function frame(dt){
  const aspect=root.clientWidth/Math.max(1,root.clientHeight)
  if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
  const pos=camera.position
  if(manual){
   const forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS'))
   const side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
   const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?3.8:1.8
   const dist=dt*speed/Math.max(1,Math.hypot(forward,side))
   const dx=(side*Math.cos(yaw)-forward*Math.sin(yaw))*dist
   const dz=(-forward*Math.cos(yaw)-side*Math.sin(yaw))*dist
   const pieces=Math.max(1,Math.ceil(dist/.1))
   for(let n=0;n<pieces;n++){
    if(walkable(pos.x+dx/pieces,pos.z,figures))pos.x+=dx/pieces
    if(walkable(pos.x,pos.z+dz/pieces,figures))pos.z+=dz/pieces
   }
   walk+=Math.hypot(dx,dz)
   pos.y=1.68+(forward||side?Math.sin(walk*5)*.022:0)
   const nearest=spots.reduce((best,[x,z],i)=>Math.hypot(x-pos.x,z-pos.z)<Math.hypot(spots[best][0]-pos.x,spots[best][1]-pos.z)?i:best,0)
   if(stage!==nearest){station(nearest);buttons()}
  }else if(!paused&&!drag){
   elapsed+=dt*Number($('tourSpeed').value)
   if(stage===route.length-1&&elapsed>=3.5){paused=true;buttons()}
   else if(elapsed>=8)jump(stage+1)
   const t=ease(fraction())
   const crossing=stage===4||stage===9
   if(stage<route.length-1){
    const [x,z]=travel(stage,t)
    pos.set(x,1.68+(crossing?0:Math.sin(t*36)*.017*Math.sin(t*Math.PI)),z)
   }
   canvas.style.opacity=String(crossing?Math.min(1,Math.max(0,(Math.abs(t-.5)-.025)*7)):1)
   const aim=pose(stage)+(stage<route.length-1?(pose(stage+1)-pose(stage))*t:0)
   yaw+=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw))*(1-Math.exp(-dt*3))
   pitch+=(-.075-pitch)*(1-Math.exp(-dt*3))
  }
  camera.rotation.set(pitch,yaw,0,'YXZ')
  const count=$('times').children[stage]?.querySelector('output')?.textContent
  const label=rows[stage].locked?'Concluído':count&&count!=='—'?count+' un. produzidas':'Sem tempo validado'
  if($('tourCount').textContent!==label)$('tourCount').textContent=label
 }
 return {get active(){return active},frame,camera,exit}
}
