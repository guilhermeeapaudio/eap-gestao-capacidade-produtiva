import {transitWindow} from './line.js'
import {createTour} from './tour.js'
import {pathSpots,spots,racks,belts,positions} from './floor.js'
import {crew,share} from './team.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export function setup(root,select,pick,lowPower=false){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-12,12,8,-8,.1,150)
 const renderer=new T.WebGLRenderer({antialias:!lowPower,alpha:true})
 renderer.setPixelRatio(Math.min(lowPower?1:2,devicePixelRatio));root.append(renderer.domElement)
 const controls=new OrbitControls(camera,renderer.domElement)
 controls.maxPolarAngle=1.38;controls.minZoom=.55;controls.maxZoom=4
 const steel=0x91a9bf,dark=0x243b51,white=0xdee9f4,black=0x0c1a2a,orange=0xff9436,mint=0x43e0c5
 let group,parts=[]
 function part(g,x,y,z,c,rz=0,rx=0){
  g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z)
  const color=new T.Color(c),a=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<a.length;i+=3)color.toArray(a,i)
  g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)
 }
 const box=(x,y,z,w,h,d,c,r)=>part(new T.BoxGeometry(w,h,d),x,y,z,c,r)
 const cyl=(x,y,z,r,h,c,rx)=>part(new T.CylinderGeometry(r,r,h,24),x,y,z,c,0,rx)
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.19})
 function flush(){const m=new T.Mesh(mergeGeometries(parts),mat);group.add(m);parts.forEach(g=>g.dispose());parts=[];return m}
 const paint=(g,c,x,y,z)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);group.add(m);return m}

 scene.add(new T.HemisphereLight(0xe1f3ff,0x9baabf,1.8))
 const lamp=new T.DirectionalLight(0xfff3d9,2.25);lamp.position.set(-6,12,6);scene.add(lamp)
 const rim=new T.DirectionalLight(0x83baff,1.4);rim.position.set(4,5,-8);scene.add(rim)
 const grid=new T.GridHelper(90,90,0x304354,0x304354);grid.position.y=-.55;grid.material.transparent=true;grid.material.opacity=.35;scene.add(grid)
 group=scene
 box(0,-.29,1,64,.5,22.5,0x182e42);box(0,-.06,1,63.9,.1,22.4,0x556778)
 for(let i=-30;i<=30;i++)box(i,0,1,.014,.01,20.2,0x3e5061)
 for(let i=-9;i<=11;i++)box(0,0,i,61,.01,.014,0x3e5061)
 for(const side of [-1,1]){
  box(0,.01,1+10.7*side,62,.015,.055,0xbfcfd6)
  box(31.3*side,.01,1,.055,.015,21.4,0xbfcfd6)
  for(let j=-30;j<=30;j++)box(j,.012,side*3.25,.5,.015,.05,0xffc561)
 }
 for(let i=0;i<16;i++){
  const x=-28.8+i*3.6
  box(x,.85,-9.45,.12,1.7,.13,steel)
  box(x+1.75,.43,-9.45,3.45,.85,.1,dark)
  box(x+1.75,1.48,-9.45,3.5,.08,.1,steel)
  for(let a=0;a<8;a++)box(x+.18+a*.45,1.1,-9.45,.025,.64,.03,steel)
 }
 for(const [index,[x,z]] of racks.entries()){
   const i=index%3
   for(const dx of [-.54,.54])for(const dz of [-1,1])box(x+dx,.86,z+dz,.09,1.72,.09,dark)
   for(let k=0;k<3;k++){
    box(x,.12+k*.65,z,1.15,.1,2.1,orange)
    for(let a=-1;a<=1;a++)if((i+k+a)%3!==0){
     box(x,.4+k*.65,z+a*.64,.87,.46,.57,0xb88958)
     box(x,.4+k*.65,z+a*.64,.1,.48,.58,0xd8b993)
    }
   }
 }
 for(const {x:cx,z:cz,vertical:v,width,depth} of belts){
  box(cx,.71,cz,v?1:width,.25,v?depth:1,black)
  for(let j=-16;j<=16;j++)box(cx+(v?0:j*.195),.86,cz+(v?j*.15:0),v?.92:.15,.055,v?.15:.92,steel)
  for(const sign of [-1,1]){
   box(cx+(v?.52*sign:0),.83,cz+(v?0:.52*sign),v?.08:width,.17,v?depth:.08,dark)
   for(const k of [-1,1])box(cx+(v?.42*sign:k),.36,cz+(v?k:.42*sign),.1,.7,.1,dark)
  }
 }
 flush()
 const nodes=spots.map(([x,z],i)=>{
  group=new T.Group();group.position.set(x,0,z);scene.add(group)
  box(.13,.024,.1,3.62,.02,3.36,0x33465a)
  box(0,.07,0,3.35,.12,3.1,dark)
  const frame=paint(new T.BoxGeometry(3.46,.048,3.21),mint,0,.065,0)
  box(0,.53,0,2.8,.8,1.82,white)
  for(let k=-1;k<=1;k++){
   box(k*.9,.53,.92,.86,.71,.04,steel)
   box(k*.9+.27,.69,.95,.16,.05,.05,black)
  }
  box(0,.95,0,3,.12,2,dark)
  if(i>=pathSpots.length+3){
   box(0,1.03,0,3,.13,2,0x53798f)
   for(const a of [-.8,0,.8]){
    cyl(a,1.15,.25,.33,.14,dark)
    cyl(a,1.24,.25,.23,.04,steel)
   }
   for(const dx of [-1.3,1.3])box(dx,1.75,-.7,.1,1.5,.1,steel)
   box(0,2.5,-.57,2.9,.12,.42,white)
   if(i===pathSpots.length+4){box(0,2,-.24,.32,.9,.3,orange);cyl(0,1.48,-.24,.05,.22,steel)}
  }else if(i>=pathSpots.length){
   box(0,1.02,0,3,.08,2,steel)
   box(0,1.42,-.87,2.85,.75,.08,dark)
   for(const dx of [-1,0,1])box(dx,1.18,-.54,.75,.25,.46,mint)
  }else if([5,6,8].includes(i)){
   box(0,1.54,-.55,.15,1.08,.16,black)
   box(0,2.05,-.47,2.19,1.36,.14,black)
   box(0,2.05,-.38,2,1.15,.05,0x263453)
   for(let k=-8;k<=8;k++)box(k*.1,2.05+Math.sin(k*.6)*.26,-.34,.1,.07,.04,0xe2aaff)
   box(0,1.05,.46,1.28,.09,.46,steel)
  }else if(i===9||i===14){
   cyl(0,1.12,0,.52,.23,black);cyl(0,1.34,0,.41,.24,orange)
   box(-.35,1.97,0,.46,1.56,.52,orange,.54)
   box(.08,2.63,0,1.82,.37,.44,orange,-.25)
   box(.9,2.07,0,.22,.73,.26,dark)
   for(const [a,b] of [[0,1.4],[-.72,2.79],[.91,2.39]]){
    cyl(a,b,0,.31,.62,black,Math.PI/2);cyl(a,b,.33,.18,.07,steel,Math.PI/2)
   }
  }else if([2,7,12].includes(i)){
   box(0,1.88,-.67,2.84,1.8,.5,steel)
   for(const a of [-1.21,1.21])box(a,1.84,0,.42,1.68,1.8,white)
   box(0,2.74,0,2.92,.32,1.91,white);box(0,2.7,.98,2.9,.09,.05,i===2?orange:mint)
   box(0,1.84,.85,1.98,1.55,.06,0x132c41)
   for(const a of [-.48,.48])box(a,1.86,.9,.82,1.3,.04,0x287186)
   box(.16,1.8,.96,.08,.42,.08,steel)
   for(let k=0;k<5;k++)box(.85,2.91,.58-k*.14,.69,.03,.06,dark)
  }else{
   for(let a of [-1.31,1.31])box(a,1.72,-.73,.11,1.58,.14,steel)
   box(0,2.53,-.55,2.86,.13,.56,white)
   for(let j=-1;j<=1;j++){
    if(i>=11){box(j*.84,1.32,0,.7,.64,.74,0xb98756);box(j*.84,1.32,0,.1,.65,.75,0xebc69b)}
    else{cyl(j*.82,1.10,0,.35,.18,black);cyl(j*.82,1.22,0,.28,.09,steel)}
   }
   box(0,1.98,-.65,2.57,.75,.12,dark)
   for(let j=-2;j<=2;j++)box(j*.47,1.97,-.49,.38,.29,.33,0x3584ae)
  }
  box(1.31,1.47,1.06,.59,.78,.23,black);box(1.31,1.55,1.185,.46,.4,.03,0x46b7cd)
  for(let j=-1;j<=1;j++)box(1.31+j*.14,1.2,1.19,.08,.08,.03,j?orange:mint)
  box(-1.32,2,-.86,.06,2,.06,black)
  const light=paint(new T.CylinderGeometry(.12,.12,.31,16),mint,-1.32,3.04,-.86)
  const mesh=flush();mesh.userData.index=i
  const pin=document.createElement('button');pin.className='pin';pin.dataset.post=i;pin.onclick=()=>select(i);root.append(pin)
  return {mesh,pin,frame,light,pos:new T.Vector3(x,3.38,z)}
 })
 const route=new T.Group();scene.add(route);group=route
 const line=new T.Line(new T.BufferGeometry().setFromPoints(pathSpots.map(([x,z])=>new T.Vector3(x,1.04,z))),new T.LineDashedMaterial({color:mint,dashSize:.22,gapSize:.17}))
 line.computeLineDistances();route.add(line)
 const partsInTransit=pathSpots.slice(1).map(()=>paint(new T.BoxGeometry(.4,.26,.4),0x54ffcd,0,0,0))

 // Uma geometria compartilhada para cada grupo de personagens.
 group=new T.Group()
 for(const side of [-1,1]){
  box(side*.13,.4,0,.19,.69,.21,dark)
  box(side*.13,.095,-.04,.2,.14,.32,black)
  box(side*.32,1.03,-.02,.13,.47,.19,0x2279a2,side*.09)
  box(side*.32,.83,-.16,.14,.16,.34,0xe6ad82)
  box(side*.16,1.07,0,.055,.55,.39,0xd8ff77)
 }
 box(0,1.02,0,.51,.64,.36,0x2183ad)
 box(0,.94,0,.54,.07,.39,0xd8ff77)
 cyl(0,1.50,0,.2,.34,0xce956c)
 cyl(0,1.67,0,.26,.08,0xffb031)
 cyl(0,1.76,0,.22,.14,0xffb031)
 const person=flush()
 const figures=[]
 let held=null,hovered=null

 function drag(id,from,dest){
  const m=figures.find(o=>o.visible&&o.userData.id===id&&o.userData.station===from)
  if(!m)return
  if(!held)held={m,start:m.position.clone()}
  m.position.copy(held.start)
  if(dest>=0&&dest!==from&&crew(dest).length<4&&!crew(dest).some(p=>p.id===id)){
   const team=crew(dest),n=team.length+1
   const slot=positions(dest,n).find(([px,pz])=>positions(dest,n-1).every(([x,z])=>Math.hypot(px-x,pz-z)>1.1))
   if(slot)m.position.set(slot[0],0,slot[1])
  }
  dirty=true
 }
 function drop(){
  if(held){held.m.position.copy(held.start);held=null;dirty=true}
 }
 function makeFigure(id){
  const m=person.clone();scene.add(m);m.userData.id=id
  const ring=new T.Mesh(new T.RingGeometry(.41,.51,28),new T.MeshBasicMaterial({color:mint,side:T.DoubleSide}))
  ring.rotation.x=-Math.PI/2;ring.position.y=.04;m.add(ring)
  const tag=document.createElement('button')
  tag.hidden=true;tag.className='personTag'
  tag.onpointerdown=e=>pick(m.userData.id,e,m.userData.station)
  tag.onclick=e=>{if(!e.detail)select(m.userData.station)}
  const leader=document.createElement('i')
  leader.hidden=true;leader.className='nameLeader'
  root.append(leader,tag);Object.assign(m.userData,{tag,leader})
  return m
 }
 const ray=new T.Raycaster();let start,dirty=true
 const canvas=renderer.domElement
 function hit(x,y,meshes){
  const r=canvas.getBoundingClientRect()
  if(!r.width||x<r.left||x>r.right||y<r.top||y>r.bottom)return
  ray.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),camera)
  return ray.intersectObjects(meshes,false)[0]?.object
 }
 const tour=createTour(root,controls,figures,canvas,()=>{start=null;highlight(null);dirty=true})
 const machines=nodes.map(n=>n.mesh)
 const stationAt=(x,y)=>hit(x,y,machines)?.userData.index
 function highlight(m){
  if(hovered===m)return
  hovered=m
  canvas.style.cursor=m?'grab':''
  dirty=true
 }
 canvas.addEventListener('pointermove',e=>{
  if(tour.active)return
  if(e.buttons||e.pointerType==='touch')return highlight(null)
  const m=hit(e.clientX,e.clientY,[...figures.filter(f=>f.visible),...machines])
  highlight(m?.userData.tag?m:null)
 })
 canvas.addEventListener('pointerleave',()=>highlight(null))
 canvas.addEventListener('pointerdown',e=>{
  if(tour.active)return
  highlight(null)
  start=[e.clientX,e.clientY]
  const obj=hit(...start,[...figures.filter(m=>m.visible),...machines])
  if(obj?.userData.id!=null&&e.button===0){
   e.stopImmediatePropagation();start=null;pick(obj.userData.id,e,obj.userData.station)
  }
 },true)
 canvas.onpointerup=e=>{
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return
  const i=stationAt(e.clientX,e.clientY);if(i!=null)select(i)
 }
 let show=true,lastFrame=-1,lastJobs,transit
 function fit(top=false){controls.target.set(0,1,0);camera.position.set(...(top?[0,34,.01]:[0,39,25]));camera.zoom=1;camera.updateProjectionMatrix();controls.update();dirty=true}
 function resize(){
  const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return
  renderer.setSize(w,h);const half=Math.max(12.4,33*h/w)
  camera.top=half;camera.bottom=-half;camera.left=-half*w/h;camera.right=-camera.left;camera.updateProjectionMatrix();dirty=true
 }
 root.addEventListener('milestone',()=>{dirty=true})
 new ResizeObserver(resize).observe(root);controls.addEventListener('change',()=>dirty=true);fit();resize()
 return {tour,drag,drop,stationAt,fit,zoom(f){camera.zoom=T.MathUtils.clamp(camera.zoom*f,.55,4);camera.updateProjectionMatrix();dirty=true},
 labels(){show=!show;dirty=true},path(){route.visible=!route.visible;dirty=true},
 update(names,colors,selected,people,chosen,status){
  let slot=0
  spots.forEach(([x,z],station)=>{
   const team=crew(station)
   team.forEach((p,k)=>{
    const m=figures[slot]??=makeFigure(p.id)
    slot++
    m.visible=true
    const tag=m.userData.tag
    Object.assign(m.userData,{id:p.id,station})
    tag.dataset.station=station;tag.dataset.person=p.id
    tag.textContent=p.name+share(p)
    tag.title=p.name+' · '+names[station]+share(p)
    tag.classList.toggle('picked',chosen===p.id)
    const [px,pz]=positions(station,team.length)[k]
    m.position.set(px,0,pz)
    m.rotation.y=Math.atan2(px-x,pz-z)
    m.children[0].visible=p.id===chosen
   })
  })
  for(const m of figures.slice(slot)){m.visible=false;m.userData.tag.hidden=true}
  nodes.forEach(({pin,frame,light},i)=>{
   pin.textContent=root.clientWidth>750||i>=pathSpots.length?names[i]:String(i+1).padStart(2,'0');pin.classList.toggle('chosen',selected===i)
   pin.title=names[i]+' · '+status[i].label
   pin.classList.toggle('alert',!!status[i].marker)
   if(status[i].marker&&status[i].rate!==null)pin.textContent+=' '+(root.clientWidth>750?status[i].marker:status[i].bottleneck?'◆':'!')
   pin.style.setProperty('--c',colors[i]);light.material.color.set(colors[i]);frame.material.color.set(selected===i||status[i].late?colors[i]:dark)
   frame.scale.setScalar(selected===i?1.065:1)
  });dirty=true},
 draw(t,run,jobs,now,delta){
  if(root.hidden)return
  if(tour.active)tour.frame(delta)
  if(!tour.active&&!dirty&&(!route.visible||(!run&&now===lastFrame&&jobs===lastJobs)))return
  if(lastJobs!==jobs){
   transit=partsInTransit.map((_,i)=>transitWindow(jobs,i))
   lastJobs=jobs
  }
  lastFrame=now
  if(dirty){
   camera.updateMatrixWorld()
   const used=[]
   for(const {pos,pin} of nodes){
    const v=pos.clone().project(camera),x=(v.x+1)*root.clientWidth/2,y=(1-v.y)*root.clientHeight/2-10
    pin.hidden=!show||x<52||x>root.clientWidth-36||y<30||y>root.clientHeight-44
    if(pin.hidden)continue
    const width=pin.offsetWidth
    pin.hidden=x-width/2<6||x+width/2>root.clientWidth-6||used.some(([a,b,w])=>Math.abs(a-x)<(w+width)/2+4&&Math.abs(b-y)<33)
    if(!pin.hidden)used.push([x,y,width])
    pin.style.left=x+'px';pin.style.top=y+'px'
   }
   const bounds=used.map(([x,y,w])=>[x-w/2,y-26,x+w/2,y+1])
   const viewport=root.getBoundingClientRect()
   for(const el of root.closest('#view').querySelectorAll('.tools,.legend,#showSchedule,#wideClock,#tourStart')){
    const r=el.getBoundingClientRect()
    bounds.push([r.left-viewport.left,r.top-viewport.top,r.right-viewport.left,r.bottom-viewport.top])
   }
   for(const m of figures){
    const {tag,leader}=m.userData;leader.hidden=true
    tag.hidden=true
    const ring=m.children[0]
    ring.visible=tag.classList.contains('picked')||tag.classList.contains('met')
    ring.material.color.set(tag.classList.contains('picked')?0x8bceff:tag.classList.contains('complete')?0x45ff9a:0xffd071)
    if(!m.visible||hovered!==m||held?.m===m)continue
    // Project the top of the helmet and allow for its brim in plan view.
    const head=m.position.clone()
    head.y+=1.84
    const v=head.project(camera)
    const x=(v.x+1)*root.clientWidth/2,y=(1-v.y)*root.clientHeight/2
    if(x<0||x>root.clientWidth||y<0||y>root.clientHeight)continue
    tag.hidden=false
    const w=tag.offsetWidth,h=tag.offsetHeight
    const gap=5+Math.ceil(.26*root.clientHeight*camera.zoom/(camera.top-camera.bottom))
    let placed=false
    search:for(let level=0;level<7;level++){
     for(const shift of [0,-.35,.35,-.5,.5]){
     const l=Math.max(4,Math.min(root.clientWidth-w-4,x-w/2+shift*w)),t=y-gap-h-level*(h+3)
     if(t<4||t+h>root.clientHeight-4)continue
     if(bounds.some(([a,b,c,d])=>l<c+1&&l+w>a-1&&t<d+1&&t+h>b-1))continue
     bounds.push([l,t,l+w,t+h])
     leader.hidden=false
     leader.style.cssText='left:'+x+'px;top:'+(t+h)+'px;height:'+(y-t-h-2)+'px'
     tag.style.left=l+'px';tag.style.top=t+'px';placed=true;break search
     }
    }
    if(!placed){
     tag.style.left=Math.max(4,Math.min(root.clientWidth-w-4,x-w/2))+'px'
     tag.style.top=Math.max(4,Math.min(root.clientHeight-h-4,y-gap-h))+'px'
    }
   }
   dirty=false
  }
  partsInTransit.forEach((m,i)=>{const [x,z]=spots[i],[a,b]=spots[i+1],f=.19+.62*((t+i*.27)%1);m.visible=transit[i](now);m.position.set(x+(a-x)*f,1.05,z+(b-z)*f)})
  renderer.render(scene,tour.active?tour.camera:camera)
 }}
}
