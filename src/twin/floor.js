export const pathSpots=[-6.5,0,6.5].flatMap((z,j)=>[-18,-9,0,9,18].map(x=>[j===1?-x:x,z]))
export const spots=[...pathSpots,...[-6.5,0,6.5].map(z=>[27,z]),[-27,-4],[-27,3]]
export const racks=[-22,22].flatMap(x=>[-5.5,0,5.5].map(z=>[x,z]))
export const belts=pathSpots.slice(1).map(([x,z],i)=>{
 const [a,b]=spots[i]
 return {x:(x+a)/2,z:(z+b)/2,vertical:x===a,width:x===a?1.12:6.4,depth:x===a?4.9:1.12}
})
// Keep the full operator footprint, including its selection ring, clear of equipment.
const obstacles=[
 ...spots.map(([x,z])=>({x:x+.13,z:z+.1,width:3.62,depth:3.36})),
 ...racks.map(([x,z])=>({x,z,width:1.18,depth:2.1})),...belts
]
const clearance=.60
function clear([x,z]){
 return x-clearance> -30.5&&x+clearance<30.5&&Math.abs(z)+clearance<9.7&&
 obstacles.every(o=>Math.abs(x-o.x)>=o.width/2+clearance||Math.abs(z-o.z)>=o.depth/2+clearance)
}
function layout(i,n){
 const [x,z]=spots[i]
 const turn=belts[i]?.vertical
 const offsets=turn?[[0],[x>0?-1.45:1.45],[-1.35,1.35],[-2.6,-1.35,1.35],[-2.6,-1.35,1.35,2.6]][n]:
  Array.from({length:n},(_,k)=>(k-(n-1)/2)*(n===2?2.2:1.48))
 return offsets.map(dx=>{
  const candidate=[x+dx,z+2.4]
  if(clear(candidate))return candidate
  const alternate=[x+dx,z+2.85]
  if(clear(alternate))return alternate
  throw Error('Posição obstruída no posto '+i)
 })
}
const slots=spots.map((_,i)=>[[],...Array.from({length:4},(_,k)=>layout(i,k+1))])
export const positions=(i,n)=>slots[i][n]
