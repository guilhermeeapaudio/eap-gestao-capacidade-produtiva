import assert from 'node:assert/strict'
import {simulate,route,transitWindow,duration} from '../src/twin/line.js'
import {sizeLine} from '../src/twin/buffers.js'
import {reserveFor} from '../src/twin/protection.js'
const path=route.slice(0,5).map((r,i)=>({...r,weights:[i===2||i===3?2:1],laneIds:[i===3?2:i]}))
function run(goal,minutes,opening={}){
 const policy=sizeLine(484*60,goal,opening,[],minutes,path)
 return simulate(484,goal,opening,policy,path)
}
let day=run(400,32)
assert.deepEqual(day.policy.targets,[571,532,476,476,400])
assert.deepEqual(day.closing,{'GLI-01':39,'MGT-01':56,'BMD-01':76})
assert.deepEqual(path.map((_,i)=>Math.max(...day.jobs.map(j=>j[i].end).filter(Number.isFinite))),[17701,26099,23374,23389,19690])
assert.deepEqual(run(400,32,day.closing).policy.targets,[400,400,400,400,400])
assert.equal(reserveFor(10,[1,2],20),45)
for(const m of [0,1,10.5,23,40,125,484])for(const g of [0,30,237,400,980]){
 const a=run(g,m)
 assert.equal(a.policy.items[2].ideal,g?Math.floor(60*m/34):0)
 assert.equal(a.policy.items[3].ideal,0)
 assert.equal(a.policy.targets[0],g+a.policy.items.reduce((s,d)=>s+d.ideal,0))
 assert.equal(a.jobs.length,a.forecast.finished+Object.values(a.closing).reduce((s,v)=>s+v,0))
 const b=run(g,m,a.closing)
 for(const sim of [a,b]){
  const check=path.slice(1).map((_,i)=>transitWindow(sim.jobs,i))
  for(const time of [0,31,1920,duration,11520,0]){
   const now=time*sim.total/duration
   assert.deepEqual(sim.read(time),{
    semi:sim.jobs.filter(j=>j[3].end<=now).length,
    used:sim.jobs.filter(j=>j[4].start<=now).length,
    finished:sim.jobs.filter(j=>j[4].end<=now).length
   })
   check.forEach((test,i)=>assert.equal(test(now),sim.jobs.some(j=>j[i].end<=now&&j[i+1].end>now&&Number.isFinite(j[i+1].end))))
  }
 }
 assert.equal(b.jobs.filter(j=>j[0].end<=b.total).length+Object.values(a.closing).reduce((s,v)=>s+v,0),b.forecast.finished+Object.values(b.closing).reduce((s,v)=>s+v,0))
}
console.log('35 combinações e fluxo combinado validados')
