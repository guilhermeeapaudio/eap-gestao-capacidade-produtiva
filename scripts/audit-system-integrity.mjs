import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const seed = JSON.parse(readFileSync(new URL("../src/seed.json", import.meta.url), "utf8"));
const workerSource = readFileSync(new URL("../dist/server/index.js", import.meta.url), "utf8");
const appSource = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");
const executableWorker = workerSource.replace("export default {", "globalThis.__worker = {");
const row = { data: JSON.stringify(seed), version: 100, updated_at: new Date().toISOString(), updated_by: "audit" };

class Statement {
  constructor(sql) { this.sql = sql; this.args = []; }
  bind(...args) { this.args = args; return this; }
  async first() { return this.sql.includes("FROM app_state") ? { ...row } : null; }
  async all() { return { results: [] }; }
  async run() {
    if (this.sql.startsWith("UPDATE app_state")) {
      const [version, data, updatedAt, updatedBy, id, expected] = this.args;
      if (id !== "main" || Number(expected) !== Number(row.version)) return { meta: { changes: 0 } };
      Object.assign(row, { version, data, updated_at: updatedAt, updated_by: updatedBy });
    }
    return { meta: { changes: 1 } };
  }
}

const DB = {
  prepare(sql) { return new Statement(sql); },
  async batch(statements) { return Promise.all(statements.map(statement => statement.run())); },
};
const context = vm.createContext({
  console, URL, Request, Response, Headers, TextEncoder, TextDecoder,
  crypto: globalThis.crypto, atob: globalThis.atob, btoa: globalThis.btoa,
});
vm.runInContext(executableWorker, context);
const response = await context.__worker.fetch(new Request("https://eap.example/api/auth/status"), { DB });
assert.equal(response.status, 200, "A inicialização e aplicação das políticas deve concluir sem erro");
const systemStatus = await context.__worker.fetch(new Request("https://eap.example/api/system/status"), { DB });
assert.equal(systemStatus.status, 200, "A consolidação do DataHub deve concluir sem erro");
const state = JSON.parse(row.data);

const collections = ["companies", "products", "routes", "operations", "resources", "workCenters", "activities", "operators"];
const duplicateCounts = {};
for (const name of collections) {
  const items = state[name] || [];
  const ids = items.map(item => item.id).filter(Boolean);
  duplicateCounts[name] = ids.length - new Set(ids).size;
  assert.equal(duplicateCounts[name], 0, `${name}: identificadores duplicados`);
  assert.equal(ids.length, items.length, `${name}: registros sem identificador`);
}

const byId = name => new Map((state[name] || []).map(item => [item.id, item]));
const products = byId("products");
const routes = byId("routes");
const resources = byId("resources");
const workCenters = byId("workCenters");
const operators = byId("operators");
const active = item => item.activeInAnalysis !== false && !["Inativo", "Inativa", "Excluído", "Excluída", "Arquivado", "Arquivada"].includes(item.status);
const operationalCompanies = new Set(["es", "vra", "fam"]);
const excludedResourcePrefix = /^(?:CN|EC)(?:\s*[-:]|\s+)/i;
const numericResource = /^(?=.*\d)[\d\s._/-]+$/;

const candidateOperations = (state.operations || []).filter(operation =>
  ["Ativo", "Ativa"].includes(operation.status) && operation.isCapacityOperation !== false && operation.routeId
);
const routeOperations = route => candidateOperations.filter(operation => operation.routeId === route.id);
const routeIsValid = route => {
  const product = products.get(route.productId);
  const operations = routeOperations(route);
  return ["Ativo", "Ativa"].includes(route.status) && active(route) && product && active(product) && operations.length > 0 && operations.every(operation =>
    operation.productId === route.productId && String(operation.name || "").trim() && Number(operation.sequence) > 0 && Number(operation.seconds) > 0 &&
    resources.has(operation.resourceId) && active(resources.get(operation.resourceId)) && workCenters.has(operation.workCenterId) && active(workCenters.get(operation.workCenterId))
  );
};
const activeRoutes = (state.routes || []).filter(routeIsValid);
const activeRouteIds = new Set(activeRoutes.map(route => route.id));
// Operações legadas sem roteiro são mantidas apenas como histórico. O domínio
// operacional contém somente operações de roteiros aprovados pela política.
const activeOperations = candidateOperations.filter(operation => activeRouteIds.has(operation.routeId));
for (const route of activeRoutes) {
  assert.ok(products.has(route.productId), `Roteiro ${route.id} referencia produto inexistente`);
  const operations = activeOperations.filter(operation => operation.routeId === route.id);
  assert.ok(operations.length > 0, `Roteiro ativo ${route.id} não possui operações válidas`);
  assert.ok(operations.every(operation => operation.productId === route.productId), `Roteiro ${route.id} mistura operações de outro produto`);
}
for (const operation of activeOperations) {
  assert.ok(routes.has(operation.routeId), `Operação ${operation.id} referencia roteiro inexistente`);
  assert.ok(products.has(operation.productId), `Operação ${operation.id} referencia produto inexistente`);
  assert.ok(!operation.resourceId || resources.has(operation.resourceId), `Operação ${operation.id} referencia recurso inexistente`);
  assert.ok(!operation.workCenterId || workCenters.has(operation.workCenterId), `Operação ${operation.id} referencia centro de trabalho inexistente`);
  assert.ok((operation.enabledOperatorIds || []).every(id => operators.has(id)), `Operação ${operation.id} referencia operador habilitado inexistente`);
  assert.ok(!operation.allocatedOperatorId || operators.has(operation.allocatedOperatorId), `Operação ${operation.id} referencia operador alocado inexistente`);
}

const manufacturedProducts = (state.products || []).filter(product => active(product) && product.isManufactured);
assert.ok(manufacturedProducts.every(product => operationalCompanies.has(String(product.companyId).toLowerCase())), "Produto fabricado fora de ES/VRA/FAM");
assert.ok(manufacturedProducts.every(product => product.code && (product.name || product.description)), "Produto fabricado sem código ou descrição");
assert.ok(manufacturedProducts.every(product => ["Acabado", "Semiacabado"].includes(product.type)), "Classificação produtiva inválida");

const activeResources = (state.resources || []).filter(active);
for (const resource of activeResources) {
  const center = workCenters.get(resource.workCenterId);
  const compared = [resource.name, resource.sector, resource.workCenter, center?.name].map(value => String(value || "").trim());
  assert.ok(!compared.some(value => excludedResourcePrefix.test(value)), `Recurso proibido CN/EC ainda ativo: ${resource.name}`);
  assert.ok(!numericResource.test(String(resource.name || "").trim()), `Recurso apenas numérico ainda ativo: ${resource.name}`);
  assert.notEqual(String(resource.name || "").trim().toUpperCase(), "MONTADOR DO REPARO 03", "Recurso explicitamente removido ainda ativo");
}
const officialResources = activeResources.filter(resource => resource.source === "Nomus");
const pendingDescriptions = officialResources.filter(resource => !String(resource.officialDescription || "").trim() || /pendente de validação/i.test(resource.officialDescription));
assert.equal(pendingDescriptions.length, 0, `Há ${pendingDescriptions.length} recurso(s) oficial(is) sem descrição consolidada`);

const activeOperators = (state.operators || []).filter(operator => active(operator) && operator.isOperational);
assert.ok(activeOperators.every(operator => operator.code && operator.name), "Operador ativo sem matrícula ou nome");
assert.ok(activeOperators.every(operator => (operator.links || []).some(link => operationalCompanies.has(String(link.companyId).toLowerCase()) && link.status !== "Inativo")), "Operador operacional sem vínculo ativo com ES/VRA/FAM");

const navigationSource = appSource.slice(appSource.indexOf("const NAV_GROUPS"), appSource.indexOf("const NAV ="));
const navViews = [...navigationSource.matchAll(/\["([a-zA-Z]+)",\s*"[^"]*",\s*"[^"]+"/g)].map(match => match[1]);
const rendererBlock = appSource.match(/const RENDERERS=\{([^}]+)\}/)?.[1] || "";
const missingRenderers = [...new Set(navViews)].filter(view => !new RegExp(`(?:^|,)${view}:`).test(rendererBlock));
assert.deepEqual(missingRenderers, [], `Telas sem renderizador: ${missingRenderers.join(", ")}`);

for (const marker of [
  "sameOrigin(request)",
  "requiredMutationPermission(entityType, action)",
  "Number(body.version) !== Number(current.version)",
  "A alteração de ciclo de vida exige a permissão administrativa correspondente.",
]) assert.ok(workerSource.includes(marker), `Proteção ausente no servidor: ${marker}`);
assert.ok(appSource.includes("Number(data.version || 0) <= Number(version || 0)"), "Sincronização não protege contra versões antigas");
const syncSource = appSource.slice(appSource.indexOf("async function refreshStateFromServer"), appSource.indexOf("function startStateSync"));
assert.ok(!syncSource.includes("location.reload"), "Sincronização automática não deve recarregar a página");

const summary = {
  collections: Object.fromEntries(collections.map(name => [name, (state[name] || []).length])),
  activeRoutes: activeRoutes.length,
  activeOperations: activeOperations.length,
  manufacturedProducts: manufacturedProducts.length,
  activeResources: activeResources.length,
  officialResources: officialResources.length,
  activeOperators: activeOperators.length,
  pendingDescriptions: pendingDescriptions.length,
  duplicateCounts,
  navigationViews: [...new Set(navViews)].length,
  stateVersionAfterPolicies: row.version,
};
console.log("OK: auditoria estrutural, referencial, operacional e de segurança aprovada.");
console.log(JSON.stringify(summary, null, 2));

// Exercita as mesmas funções de seleção, renderização e impressão sobre o estado importado.
const dashboardBom = JSON.parse(readFileSync("src/dashboard-bom.json","utf8"));
const dashboard = vm.createContext({
  dashboardBom, state, ui:{}, currentUser:{}, normalizedKey:s=>s.toUpperCase(),
  recordArchived:p=>p.archivedAt, isOperationalCompany:id=>operationalCompanies.has(id),
  planningQuantity:()=>({planned:20,remaining:12}), planningDemoActive:()=>false,
  capacityOperations:id=>candidateOperations.filter(o=>routes.get(o.routeId)?.productId===id),
  productCapacity:()=>({theoretical:30}), fmt:String, pct:String, esc:String,
  glassPanel:(_title,_subtitle,body)=>body
});
vm.runInContext(appSource.match(/function twinDependencyIds.*$/m)[0]+"\n"+
  appSource.slice(appSource.indexOf("function dashboardKind"),appSource.indexOf("function renderDashboard")),dashboard);
const data={period:{label:"Hoje",factor:1},operators:[],results:manufacturedProducts.map(p=>({p,r:{theoretical:30}}))};
const options=dashboard.dashboardFinishedSelection(data).options;
assert.equal(options.length,28);
for(const {p} of [...options,...["P900-8","P400-8","P400-8-AE","RPL220-16"].map(code=>options.find(x=>x.p.code===code))]){
  dashboard.ui.dashboardProductId=p.id;
  const groups=dashboard.dashboardPriorityBalances(data);
  const rows=Array.from(groups.semifinished);
  const codes=rows.map(x=>x.p.code);
  assert.equal(groups.id,p.id);
  assert.equal(new Set(codes).size,codes.length);
  const html=dashboard.dashboardBalancePanel(data), print=dashboard.dashboardPrintDocument(data,"EAP");
  assert.equal((html.match(/data-detail="capacity"/g)||[]).length,rows.length);
  assert.equal((print.match(/<tr><td><strong>/g)||[]).length,rows.length);
  for(const item of rows){
    assert.ok(html.includes(item.p.code)&&print.includes(item.p.code));
    assert.equal(item.remaining,"12");
    assert.equal(item.balanceLabel,dashboard.capacityOperations(item.p.id).some(o=>o.seconds>0)?"+10":"N/I");
  }
  if(["P400-8","P400-8-AE"].includes(p.code)){
    assert.equal(codes.length,14);
    assert.ok(codes.includes("1002019")&&codes.includes("1502030")&&!codes.includes("4103019"));
  }
  if(p.code==="P900-8"){
    assert.equal(codes.length,16);
    assert.ok(codes.includes("4103019")&&!codes.includes("1002019"));
  }
  if(p.code==="RPL220-16")assert.ok(!codes.length&&html.includes(groups.message)&&print.includes(groups.message));
}
console.log("Composição e PDF conferidos para",options.length,"produtos acabados.");
