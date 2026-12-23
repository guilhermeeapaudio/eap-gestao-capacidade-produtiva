import {rows,route,duration} from './line.js'
import {people,snapshot,sync,outside,previous,posts} from './team.js'

let history=[],cursor=-1
export const events=()=>history
export function loadShift(saved=[]){
 history=saved
 cursor=-1
 rows.forEach(r=>r.locked=false)
}
export function track(t,automatic=false){
 const at=Math.floor(t)
 const team=snapshot()
 const locks=rows.flatMap((r,i)=>r.locked?[i]:[])
 history=history.filter(e=>e.at<at)
 history.push({at,team,locks})
 cursor=history.length-1
 if(automatic)previous.length=0
}
export function rewind(t){
 if(!history.length)return false
 const index=history.findLastIndex(e=>e.at<=t)
 if(index===cursor||index<0)return false
 cursor=index
 const {team,locks}=history[index]
 people.forEach((p,i)=>{[p.station,...p.extra]=team[i]??[outside]})
 rows.forEach((r,i)=>r.locked=locks.includes(i))
 previous.length=0
 sync()
 return true
}
export function back(t){return history[cursor]?.at>t&&rewind(t)}
export function restart(){
 rewind(0)
 loadShift()
 previous.length=0
}
export function prepare(t){
 if(!history.length)track(0)
 if(cursor<0)rewind(0)
 // O motor recebe faixas de trabalho por pessoa. Uma troca não reescreve o passado.
 const segments=rows.map(()=>new Map())
 for(let i=0;i<=cursor;i++){
  const event=history[i]
  const to=i<cursor?history[i+1].at:duration
  event.team.forEach((list,id)=>{
   if(list[0]<0)return
   for(const index of list){
    const map=segments[index]
    if(!map.has(id))map.set(id,[])
    const spans=map.get(id),last=spans.at(-1)
    if(last&&last.to===event.at&&last.weight===list.length)last.to=to
    else spans.push({from:event.at,to,weight:list.length})
   }
  })
 }
 rows.forEach((r,i)=>{r.laneIds=[...segments[i].keys()];r.shifts=cursor>0?[...segments[i].values()]:null})
}
export function completionEvents(sim){
 return rows.flatMap((r,i)=>{
  if(r.locked)return []
  const s=sim.support.stations[i-route.length]
  const goal=s?s.target:sim.policy?.targets[i]??sim.goal
  if(!s&&r.cycle===null)return []
  if(sim.policy?.keepRunning?.includes(s?.task.code??r.name))return []
  if(!goal&&!sim.policy?.groups?.[i])return (s?s.group.base:sim.goal)?[{at:1,i}]:[]
  const group=sim.policy?.groups?.[i]
  if(group){
   const ends=sim.jobs.map(j=>j[group.last].end).filter(end=>end<=sim.total)
   if(ends.length<sim.policy.targets[group.last]||route.slice(group.first,group.last+1).some(r=>sim.policy.keepRunning.includes(r.name)))return []
   return [{at:Math.max(1,Math.ceil(Math.max(0,...ends)*duration/sim.total)),i}]
  }
  const ends=s?s.progress:sim.jobs.map(j=>j[i].end).filter(end=>end<=sim.total)
  if(ends.length<goal)return []
  const at=Math.ceil(ends.reduce((a,b)=>Math.max(a,b),0)*duration/sim.total)
  return [{at,i}]
 }).sort((a,b)=>a.at-b.at)
}
export function release(t,completed){
 const next=history[cursor+1]
 const at=completed[0]?.at
 if(next&&next.at<=t&&!(at<next.at))return rewind(next.at)
 if(at==null||at>t)return false
 for(const c of completed)if(c.at===at)rows[c.i].locked=true
 for(const p of people){
  if(p.station<0)continue
  const keep=posts(p).filter(i=>!rows[i].locked)
  p.station=keep.shift()??-1
  p.extra=keep
 }
 sync()
 track(at,true)
 return true
}
export function lastCrew(index){
 for(let i=cursor;i>=0;i--){
  const ids=history[i].team.flatMap((list,id)=>list.includes(index)?[id]:[])
  if(ids.length)return ids
 }
 return []
}
