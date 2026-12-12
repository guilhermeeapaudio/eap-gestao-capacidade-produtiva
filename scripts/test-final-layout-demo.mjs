import { readFileSync } from "node:fs";

const source=readFileSync("src/app.js","utf8");
const css=readFileSync("src/premium.css","utf8")+readFileSync("src/modules.css","utf8")+readFileSync("src/audit-print.css","utf8")+readFileSync("src/dashboard-structure-enhancements.css","utf8");
const take=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const flow=readFileSync("src/production-flow.jsx","utf8");
if(/onNodeClick|localStorage|model.saved/.test(flow)||source.includes("structureSavedPositions"))throw Error("Os nós só devem manter posição temporária, sem abrir detalhes.");
if(!flow.includes("applyNodeChanges")||!flow.includes("onEdgeClick"))throw Error("Interação do fluxo incompleta");
const dashboard=take("function renderDashboard()","function utilization(");
const structure=take("function renderStructureFlow()","function connectionId(");
const planning=take("function renderPlanning()","function renderSimulator");

for(const unwanted of ["Indicadores\"],[\"operations","Operações premium","Atividade da capacidade","Capacidade utilizada","Aprovações","Atividade recente","Produtos monitorados"]){
  if(dashboard.includes(unwanted))throw new Error(`Painel executivo ainda contém: ${unwanted}`);
}
for(const marker of ["dashboardPriorityBalances","semiFinishedIds","Produtos acabados","Produtos semiacabados","Saldo de estoque","Saldo a produzir","Saldo de capacidade","Quantidade planejada"]){
  if(!source.includes(marker))throw new Error(`Saldo prioritário incompleto: ${marker}`);
}
for(const marker of ["dashboardFinishedSelection","dashboard-product-select","gd-selected-product","Math.random()","Produtos semiacabados"]){
  if(!source.includes(marker))throw new Error(`Seleção de produto acabado incompleta: ${marker}`);
}
if(dashboard.includes('glassPanel("Produtos acabados"'))throw new Error("O card duplicado de Produtos acabados permanece no Painel Executivo.");
for(const marker of ["data-orientation=\"vertical\"","data-orientation=\"horizontal\"","As conexões acompanham cada movimento","network-layout is-flow-only","production-flow","structureModel"]){
  if(!structure.includes(marker))throw new Error(`Fluxo produtivo incompleto: ${marker}`);
}
for(const marker of ["window.EapFlow.mount","window.EapFlow.unmount"]){if(!source.includes(marker))throw new Error(`Interação do fluxo incompleta: ${marker}`);}
for(const unwanted of ["product-connections","Hub multiempresa","Impacto na capacidade","operator:"]){
  if(structure.includes(unwanted))throw new Error(`Fluxo produtivo simplificado ainda contém: ${unwanted}`);
}
for(const marker of ["DADOS DE TESTE / DEMONSTRAÇÃO","PLANNING_DEMO_VALUES","planning-demo-toggle","demoPlanningRecord","eap-planning-demo-v2","saved===null?true"]){
  if(!source.includes(marker))throw new Error(`Cenário isolado incompleto: ${marker}`);
}
if(!planning.includes("disabled aria-label=\"Valor fictício não editável\""))throw new Error("Valores fictícios ainda podem ser editados.");
if(!source.includes('if(planningDemoActive()){toast("Os valores de demonstração são isolados'))throw new Error("Proteção contra gravação da demonstração ausente.");
for(const marker of ["gd-command-clean-eap","gd-priority-balances","flow-orientation-toggle","planning-demo-banner"]){
  if(!css.includes(marker))throw new Error(`Estilo final ausente: ${marker}`);
}
for(const marker of ["dashboardPrintDocument","dashboard-print-area","Exportar PDF","Saldo de estoque","Saldo a produzir","Saldo de capacidade"]){
  if(!source.includes(marker))throw new Error(`Exportação do Painel Executivo incompleta: ${marker}`);
}
for(const marker of ["dashboard-print-header","dashboard-print-summary","dashboard-print-section","dashboard-print-chart"]){
  if(!css.includes(marker))throw new Error(`Layout de impressão do Painel Executivo incompleto: ${marker}`);
}

console.log("OK: simplificação do painel, fluxo orientável e demonstração isolada validados.");
