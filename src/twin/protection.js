// Uma fila por destino. Cada operador só entrega unidades inteiras.
export function reserveFor(minutes,weights,cycle){
 return weights.reduce((n,w)=>n+Math.floor((minutes*60+1e-8)/(cycle*w)),0)
}

// Agrupa postos consecutivos apenas se a mesma pessoa estiver dedicada a eles.
// Mantém os identificadores físicos e um intervalo de trabalho para cada operação.
export function groupsFor(path){
 const groups=[]
 for(let first=0;first<path.length;first++){
  const r=path[first],id=r.laneIds?.[0]
  if(!r.cycle||r.off||id==null||r.weights.length!==1)continue
  const count=r.weights[0]
  if(count<2||count>path.length-first)continue
  const block=path.slice(first,first+count)
  if(!block.every(x=>x.cycle&&!x.off&&x.weights.length===1&&x.weights[0]===count&&x.laneIds?.[0]===id))continue
  const cycle=block.reduce((s,x)=>s+x.cycle,0)
  block.forEach((x,k)=>groups[first+k]={first,last:first+count-1,cycle,weight:1,internal:k>0})
  first+=count-1
 }
 return groups
}
