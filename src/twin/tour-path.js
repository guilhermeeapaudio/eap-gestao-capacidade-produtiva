import {spots,belts,racks,pathSpots} from './floor.js'
const blocks=[
 ...spots.map(([x,z])=>[x+.13,z+.1,1.81,1.68]),
 ...belts.map(b=>[b.x,b.z,b.width/2,b.depth/2]),
 ...racks.map(([x,z])=>[x,z,.6,1.06])
]
export function walkable(x,z,figures=[]){
 if(Math.abs(x)>30.8||z< -9||z>11.45)return false
 return blocks.every(([a,b,w,d])=>Math.abs(x-a)>w+.26||Math.abs(z-b)>d+.26)&&
 figures.every(f=>!f.visible||Math.hypot(x-f.position.x,z-f.position.z)>.68)
}
// Uma transição entre corredores evita cruzar as esteiras transversais.
export const stops=pathSpots.map(([x,z],i)=>[x+(i===4?-1.25:i===9?1.25:i>=5&&i<10?.95:-.95),z+(i>=10?4.25:3.55)])
export function segment(i){
 const [x,z]=stops[i], [a,b]=stops[i+1]
 return [[x,z],[a,b]]
}
export function travel(i,fraction){
 if(stops[i][1]!==stops[i+1][1])return stops[i+(fraction>=.5?1:0)]
 const points=segment(i)
 const lengths=points.slice(1).map(([x,z],k)=>Math.hypot(x-points[k][0],z-points[k][1]))
 let d=fraction*lengths.reduce((n,v)=>n+v,0)
 for(let k=0;k<lengths.length;k++){
  if(d<=lengths[k]||k===lengths.length-1)return points[k].map((v,j)=>v+(points[k+1][j]-v)*d/lengths[k])
  d-=lengths[k]
 }
}
