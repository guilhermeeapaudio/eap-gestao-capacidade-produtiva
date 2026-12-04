import { readFileSync, writeFileSync } from "node:fs";

const importFile = new URL("../src/nomus-import-v2.json", import.meta.url);
const auditFile = new URL("../src/product-audit-2026-12-04.json", import.meta.url);
const consistencyFile = new URL("../src/nomus-consistency-policy.json", import.meta.url);
const bundle = JSON.parse(readFileSync(importFile, "utf8"));
const audit = JSON.parse(readFileSync(auditFile, "utf8"));
const consistency = JSON.parse(readFileSync(consistencyFile, "utf8"));

const productsBySource = new Map(bundle.data.products.map(product => [String(product.sourceId), product]));
const routesBySource = new Map(bundle.data.routes.map(route => [String(route.sourceId), route]));
const resourcesBySource = new Map(bundle.data.resources.map(resource => [String(resource.sourceId), resource]));
const centersBySource = new Map(bundle.data.workCenters.map(center => [String(center.sourceId), center]));

for (const update of audit.productUpdates || []) {
  const product = productsBySource.get(String(update.sourceId));
  if (!product) throw new Error(`Produto do DataHub ausente no pacote EAP: ${update.sourceId}`);
  Object.assign(product, Object.fromEntries(Object.entries(update).filter(([key]) => key !== "sourceId")));
}

for (const rawRoute of audit.newActiveRoutes || []) {
  const sourceId = String(rawRoute.id);
  const productSourceId = String(rawRoute.produto?.id || "");
  const product = productsBySource.get(productSourceId);
  if (!product) continue;
  const routeId = `nomus-route-${sourceId}`;
  let route = routesBySource.get(sourceId);
  if (!route) {
    route = {
      id: routeId,
      code: `R-${sourceId}`,
      name: rawRoute.descricao || `Roteiro ${sourceId}`,
      productId: product.id,
      status: "Ativo",
      isStandard: product.standardRouteId === routeId,
      isCapacityRoute: product.standardRouteId === routeId,
      operationIds: [],
      source: "Nomus",
      sourceId,
    };
    bundle.data.routes.push(route);
    routesBySource.set(sourceId, route);
  }
  route.status = "Ativo";
  route.name = rawRoute.descricao || route.name;
  product.routeIds = [...new Set([...(product.routeIds || []), route.id])];

  const operationIds = [];
  for (const [index, rawOperation] of (rawRoute.operacoes || []).entries()) {
    const operationSourceId = String(rawOperation.id || `${sourceId}:${rawOperation.operacao || index + 1}`);
    const operationId = `nomus-operation-${operationSourceId}`;
    const plannedResources = rawOperation.recursosPlanejados || [];
    const resource = plannedResources.map(item => resourcesBySource.get(String(item.id))).find(Boolean);
    const center = centersBySource.get(String(rawOperation.idCentroTrabalhoPlanejado));
    const seconds = Number(rawOperation.tempoOperacao || plannedResources[0]?.tempoOperacao || 0);
    const setupSeconds = Number(rawOperation.tempoSetup || plannedResources[0]?.tempoSetup || 0);
    const next = {
      id: operationId,
      code: `${product.code}-${rawOperation.operacao || index + 1}`,
      name: rawOperation.descricao || `Operação ${rawOperation.operacao || index + 1}`,
      productId: product.id,
      routeId: route.id,
      resourceId: resource?.id || null,
      workCenterId: center?.id || null,
      sequence: Number(rawOperation.operacao || index + 1),
      seconds,
      setupSeconds,
      requiredOperators: 1,
      enabledOperatorIds: [],
      allocatedOperatorId: null,
      status: "Ativa",
      isCapacityOperation: route.isCapacityRoute && seconds > 0,
      specialty: rawOperation.especialidade || "",
      source: "Nomus",
      sourceId: operationSourceId,
    };
    const existing = bundle.data.operations.find(item => item.source === "Nomus" && String(item.sourceId) === operationSourceId);
    if (existing) Object.assign(existing, next, { id: existing.id });
    else bundle.data.operations.push(next);
    operationIds.push(existing?.id || operationId);
  }
  route.operationIds = operationIds;
}

for (const product of bundle.data.products) {
  if (!product.standardRouteId) continue;
  const standard = bundle.data.routes.find(route => route.id === product.standardRouteId && route.productId === product.id);
  if (!standard) continue;
  for (const route of bundle.data.routes.filter(item => item.productId === product.id)) {
    route.isStandard = route.id === standard.id;
    route.isCapacityRoute = route.id === standard.id;
  }
  for (const operation of bundle.data.operations.filter(item => item.productId === product.id)) {
    operation.isCapacityOperation = operation.routeId === standard.id && Number(operation.seconds) > 0;
  }
}

bundle.importId = "nomus-estrutura-auditada-2026-12-04-v3";
bundle.generatedAt = audit.generatedAt;
bundle.source = audit.source;
bundle.policy.products = "todos os 4.201 produtos cadastrados no EAP foram confrontados com o DataHub; inativos permanecem apenas para histórico";
bundle.policy.companyAssignment = "roteiro padrão/operacional com centro de custo único; na ausência, vínculo empresarial operacional exclusivo";
bundle.stats.productsSelected = bundle.data.products.length;
bundle.stats.routesSelected = bundle.data.routes.length;
bundle.stats.operationsSelected = bundle.data.operations.length;
bundle.stats.companyCorrections = (audit.companyCorrections || []).length + (audit.legacyMergeCorrections || []).length;
bundle.stats.productMasterUpdates = (audit.productUpdates || []).length;
bundle.audit = {
  auditId: audit.auditId,
  generatedAt: audit.generatedAt,
  scope: audit.scope,
  companyCorrections: audit.companyCorrections,
  legacyMergeCorrections: audit.legacyMergeCorrections,
  duplicateCodes: audit.duplicateCodes,
  unresolved: audit.unresolved,
  freshness: audit.freshness,
};

consistency.policyId = "nomus-consistency-active-only-2026-12-04-v2";
consistency.generatedAt = audit.generatedAt;
consistency.source = audit.source;
consistency.inactiveSourceIds.products = audit.inactiveSourceIds.products;
consistency.inactiveSourceIds.routes = audit.inactiveSourceIds.routes;
consistency.inactiveSourceIds.resources = audit.inactiveSourceIds.resources;
consistency.freshness = audit.freshness;

writeFileSync(importFile, JSON.stringify(bundle, null, 2) + "\n");
writeFileSync(consistencyFile, JSON.stringify(consistency, null, 2) + "\n");
console.log(JSON.stringify({
  importId: bundle.importId,
  products: bundle.data.products.length,
  routes: bundle.data.routes.length,
  operations: bundle.data.operations.length,
  companyCorrections: bundle.stats.companyCorrections,
  productMasterUpdates: bundle.stats.productMasterUpdates,
  inactiveProducts: consistency.inactiveSourceIds.products.length,
  inactiveRoutes: consistency.inactiveSourceIds.routes.length,
  inactiveResources: consistency.inactiveSourceIds.resources.length,
}, null, 2));
