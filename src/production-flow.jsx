import React,{memo,useCallback,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ReactFlow,Background,Controls,Handle,Position,ConnectionMode,applyNodeChanges} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './production-flow.css';

const Card=memo(({data})=><div className={'production-step kind-'+data.kind}>
  {Object.values(Position).map(side=><Handle key={side} id={side} position={side} type="source" />)}
  <span>{data.category}</span>
  <strong>{data.label}</strong>
  <small>{data.meta}</small>
</div>);
const nodeTypes={production:Card};
const viewports=new Map();
const fitOptions={padding:.1,maxZoom:1,minZoom:.6};
const controls={zoomIn:'Aproximar',zoomOut:'Afastar',fitView:'Enquadrar fluxo'};
const ariaLabelConfig=Object.fromEntries(Object.entries(controls).map(([action,label])=>['controls.'+action+'.ariaLabel',label]));

function initialNodes({nodes,labels,saved,orientation}){
  const vertical=orientation==='vertical';
  let semi=0, operation=0;
  return nodes.map(item=>{
    const kind=item.visualType||item.type;
    let position;
    switch(kind){
      case 'company':position={x:0,y:0};break;
      case 'product':position={x:284,y:0};break;
      case 'semi':position={x:vertical?0:284,y:164+semi++*166};break;
      case 'operation':position=vertical?{x:284,y:164+operation*166}:{x:568+operation*284,y:0};operation++;break;
      case 'resource':position=vertical?{x:568,y:164+(operation-1)*166}:{x:568+(operation-1)*284,y:164};break;
    }
    const prior=saved?.[item.key];
    if(Number.isFinite(prior?.x)&&Number.isFinite(prior?.y)) position={x:prior.x,y:prior.y};
    const category=kind==='semi'?'Semiacabado':labels[item.type]||item.type;
    return {id:item.key,type:'production',position,data:{...item,kind,category},ariaLabel:[category,item.label,item.meta].join(' · ')};
  });
}

function center(node){
  return {x:node.position.x+(node.measured?.width??216)/2,y:node.position.y+(node.measured?.height??98)/2};
}
export function connections(links,nodes,orientation){
  const lookup=new Map(nodes.map(node=>[node.id,center(node)]));
  return links.map(({source,target,relation,kind})=>{
    const a=lookup.get(source),b=lookup.get(target);
    const dx=b.x-a.x,dy=b.y-a.y;
    let sides=Math.abs(dx)/216>Math.abs(dy)/98
      ?(dx>0?['right','left']:['left','right'])
      :(dy>0?['bottom','top']:['top','bottom']);
    // Keep sequential links on the main axis whenever the cards clear each other.
    const vertical=orientation==='vertical';
    if(kind==='route' && (vertical?Math.abs(dy)>130:Math.abs(dx)>232)){
      sides=vertical?(dy>0?['bottom','top']:['top','bottom']):(dx>0?['right','left']:['left','right']);
    }
    if(kind==='ownership' && vertical && Math.abs(dx)>240 && Math.abs(dy)<100)
      sides=['top','top'];
    if(kind==='dependency' && vertical && Math.abs(dx)>240)
      sides=dx>0?['right','left']:['left','right'];
    if(kind==='dependency' && !vertical && Math.abs(dy)>250 && Math.abs(dx)<100)
      sides=['left','left'];
    return {id:source+'>'+target,source,target,sourceHandle:sides[0],targetHandle:sides[1],
      type:'smoothstep',className:'link-'+kind,data:{relation},focusable:!!relation,
      interactionWidth:18,pathOptions:{borderRadius:12,offset:16}};
  });
}
function Flow({model,detail,edit}){
  const [nodes,setNodes]=useState(()=>initialNodes(model));
  const onNodesChange=useCallback(changes=>setNodes(previous=>applyNodeChanges(changes,previous)),[]);
  const edges=useMemo(()=>connections(model.edges,nodes,model.orientation),[nodes,model]);
  const viewport=viewports.get(model.storageKey);
  const save=useCallback((_,node,moved)=>{
    try{
      const saved=JSON.parse(localStorage.getItem(model.storageKey)||'{}')||{};
      for(const n of moved?.length?moved:[node]) saved[n.id]=n.position;
      localStorage.setItem(model.storageKey,JSON.stringify(saved));
    }catch{console.warn('Não foi possível guardar o posicionamento local.')}
  },[model]);
  return <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes}
    connectionMode={ConnectionMode.Loose} nodesConnectable={false} edgesReconnectable={false}
    onNodesChange={onNodesChange} onNodeDragStop={save} deleteKeyCode={null}
    onNodeClick={(_,node)=>node.data.id&&detail(node.data.type,node.data.id)}
    onEdgeClick={(_,edge)=>edge.data.relation&&edit(edge.data.relation)}
    onMoveEnd={(_,v)=>viewports.set(model.storageKey,v)}
    defaultViewport={viewport||{x:64,y:60,zoom:.88}} fitView={!viewport && nodes.length<=6} fitViewOptions={fitOptions}
    minZoom={.05} maxZoom={2.5} nodeDragThreshold={4} ariaLabelConfig={ariaLabelConfig}
    >
    <Background gap={20} size={1.2} color="var(--ap-line)" />
    <Controls showInteractive={false} position="top-left" fitViewOptions={{padding:.08,maxZoom:1}} />
  </ReactFlow>;
}
let root;
export function unmount(){root?.unmount();root=null;}
export function mount(host,model,detail,edit){
  root=createRoot(host);
  root.render(<Flow model={model} detail={detail} edit={edit}/>);
}
