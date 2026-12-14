import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const seed = JSON.parse(readFileSync(new URL("../src/seed.json", import.meta.url), "utf8"));
const source = readFileSync(new URL("../dist/server/index.js", import.meta.url), "utf8")
  .replace("export default {", "globalThis.__worker = {");

const row = { data: JSON.stringify(seed), version: 16, updated_at: new Date().toISOString(), updated_by: "test" };
const audits = [];

class Statement {
  constructor(sql) { this.sql = sql; this.args = []; }
  bind(...args) { this.args = args; return this; }
  async first() {
    if (this.sql.includes("FROM app_state")) return { ...row };
    return null;
  }
  async all() { return { results: [] }; }
  async run() {
    if (this.sql.startsWith("UPDATE app_state")) {
      const [version, data, updatedAt, updatedBy, id, expected] = this.args;
      if (id !== "main" || Number(expected) !== Number(row.version)) return { meta: { changes: 0 } };
      Object.assign(row, { version, data, updated_at: updatedAt, updated_by: updatedBy });
      return { meta: { changes: 1 } };
    }
    if (this.sql.startsWith("INSERT INTO audit_log")) audits.push(this.args);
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
vm.runInContext(source, context);
const legacy = { settings: { defaultMinutes: 508 }, resources: [{ availableMinutes: 508 }, { availableMinutes: 450 }],
  operators: [[508], [450], [480], [308, 200], [1, 1, 1]].map(values => ({ links: values.map(minutes => ({ minutes })) })) };
context.applyDailyMinutesPolicy(legacy);
assert.deepEqual(legacy.resources.map(r => r.availableMinutes), [484, 450]);
for (const op of legacy.operators) {
  assert.equal(op.links.reduce((sum, link) => sum + link.minutes, 0), 484);
  assert.equal(op.links.reduce((sum, link) => sum + link.allocation, 0), 100);
}
assert.deepEqual(legacy.operators[3].links.map(link => link.minutes), [293, 191]);
assert.equal(context.applyDailyMinutesPolicy(legacy), null);

const request = new Request("https://eap.example/api/auth/status");
const response = await context.__worker.fetch(request, { DB });
assert.equal(response.status, 200);
const systemStatus = await context.__worker.fetch(new Request("https://eap.example/api/system/status"), { DB });
assert.equal(systemStatus.status, 200);
const systemStatusBody = await systemStatus.json();
assert.equal(systemStatusBody.importId, "nomus-estrutura-auditada-2026-12-07-v4");
assert.equal(systemStatusBody.productsAudited, 4201);
assert.equal(systemStatusBody.companyCorrections, 25);
assert.equal(systemStatusBody.productionConsistent, true);
const imported = JSON.parse(row.data);
assert.equal(systemStatusBody.defaultMinutes, 484);
assert.equal(systemStatusBody.operatorMinutesConsistent, true);
assert.ok(audits.some(entry => entry.includes("daily_minutes_policy")));
assert.ok(imported.resources.every(r => r.availableMinutes !== 508));
assert.equal(imported.integrations.nomus.importId, "nomus-estrutura-auditada-2026-12-07-v4");
assert.equal(imported.integrations.nomus.sourceStats.productsSelected, 4201);
assert.equal(imported.integrations.nomus.sourceStats.routesSelected, 1407);
assert.equal(imported.integrations.nomus.sourceStats.operationsSelected, 4219);
assert.equal(imported.integrations.nomus.sourceStats.operatorsSelected, 92);
assert.equal(imported.integrations.nomus.appliedStats.productsCreated + imported.integrations.nomus.appliedStats.productsUpdated, 4201);
assert.equal(imported.integrations.nomus.appliedStats.routesCreated + imported.integrations.nomus.appliedStats.routesUpdated, 1407);
assert.equal(imported.integrations.nomus.appliedStats.operationsCreated + imported.integrations.nomus.appliedStats.operationsUpdated, 4219);
assert.equal(imported.integrations.nomus.appliedStats.workCentersCreated + imported.integrations.nomus.appliedStats.workCentersUpdated, 52);
assert.equal(imported.routes.filter(route => route.source === "Nomus").length, 1407);
assert.equal(imported.workCenters.filter(center => center.source === "Nomus").length, 31);
const excludedResourcePrefix = /^(?:CN|EC)(?:\s*[-:]|\s+)/i;
const retainedCenters = new Map(imported.workCenters.map(center => [center.id, center]));
assert.equal(imported.resources.filter(resource => [resource.name, resource.sector, resource.workCenter, retainedCenters.get(resource.workCenterId)?.name].some(value => excludedResourcePrefix.test(String(value || "").trim()))).length, 0);
assert.equal(imported.resources.filter(resource => /^(?=.*\d)[\d\s._/-]+$/.test(String(resource.name || "").trim())).length, 0);
assert.equal(imported.resources.filter(resource => String(resource.name || "").trim().toUpperCase() === "MONTADOR DO REPARO 03").length, 0);
assert.equal(imported.resources.find(resource => String(resource.name || "").trim().toUpperCase() === "BCA-01")?.officialDescription, "Bancada de Apoio 01");
const glr02 = imported.resources.find(resource => String(resource.name || "").trim().toUpperCase() === "GLR-02");
assert.ok(glr02);
assert.equal(glr02.officialDescription, "Router glue dispenser (capa)");
assert.notEqual(glr02.officialDescription, imported.workCenters.find(center => center.id === glr02.workCenterId)?.name);
assert.equal(glr02.descriptionStatus, "Consolidada do Nomus");
assert.equal(imported.workCenters.filter(center => excludedResourcePrefix.test(String(center.name || "").trim())).length, 0);
assert.equal(imported.companies.flatMap(company => company.sectors || []).filter(sector => excludedResourcePrefix.test(String(sector || "").trim())).length, 0);
assert.equal(imported.integrations.operatorPolicy.policyId, "operadores-es-vra-fam-operador-v1");
assert.equal(imported.integrations.operatorPolicy.activeOperators, 92);
assert.equal(imported.integrations.operatorPolicy.preservedInactiveOperators, 10);
assert.ok(imported.operators.every(operator => operator.role === "OPERADOR"));
assert.ok(imported.operators.filter(operator => operator.isOperational).every(operator =>
  operator.links.some(link => ["es", "vra", "fam"].includes(String(link.companyId).toLowerCase()) && link.status !== "Inativo")
));
assert.equal(imported.integrations.operatorPolicy.duplicateCodes, 0);
assert.equal(imported.integrations.productPolicy.policyId, "produtos-fabricados-es-vra-fam-v3");
assert.equal(imported.integrations.routePolicy.policyId, "roteiros-ativos-completos-compativeis-v1");
assert.ok(imported.integrations.routePolicy.validRoutes > 0);
assert.ok(imported.integrations.routePolicy.invalidRoutes > 0);
assert.equal(imported.integrations.productPolicy.outsideCompanyProducts, 0);
assert.ok(imported.products.filter(product => product.isManufactured).every(product =>
  ["es", "vra", "fam"].includes(String(product.companyId).toLowerCase()) &&
  ["Acabado", "Semiacabado"].includes(product.type) &&
  product.manufacturingRouteCount > 0 &&
  product.manufacturingOperationCount > 0
));
assert.equal(imported.integrations.consistencyPolicy.policyId, "nomus-consistency-active-only-2026-12-04-v2");
assert.deepEqual(imported.integrations.consistencyPolicy.retiredCounts, {
  products: 211, routes: 103, resources: 14, workCenters: 0, activities: 0, operators: 0,
});
assert.equal(imported.products.find(product => product.code === "P400-8")?.companyId, "es");
assert.ok(imported.products.find(product => product.code === "P400-8")?.semiFinishedIds.includes(
  imported.products.find(product => product.code === "1002019")?.id
));
assert.equal(imported.operations.find(operation => operation.code === "P400-8-02")?.sequence, 2);
assert.equal(imported.operations.find(operation => operation.code === "P400-8-02")?.name.trim(), "Configurar curva de resposta");
assert.equal(imported.products.find(product => product.code === "0802036")?.companyId, "es");
assert.equal(imported.products.find(product => product.code === "1902017")?.companyId, "es");
assert.ok(imported.production.every(row => imported.products.find(product => product.id === row.productId)?.companyId === row.companyId));
assert.equal(imported.operations.find(operation => operation.id === "o1")?.status, "Inativa");
assert.equal(imported.operators.filter(operator => operator.isOperational).length, 92);
assert.ok(imported.operations.some(operation => operation.status === "Tempo a validar" && operation.isCapacityOperation === false));
assert.ok(imported.operations.some(operation => operation.status === "Inativa" && operation.isCapacityOperation === false));
const activeProducts = imported.products.filter(product => product.isManufactured);
assert.ok(activeProducts.every(product => product.sourceId));
assert.equal(imported.integrations.nomus.sourceStats.companyCorrections, 25);
const productIds = new Set(imported.products.map(product => product.id));
const routeIds = new Set(imported.routes.map(route => route.id));
const resourceIds = new Set(imported.resources.filter(resource => resource.status !== "Inativo").map(resource => resource.id));
const workCenterIds = new Set(imported.workCenters.filter(center => center.status !== "Inativo").map(center => center.id));
assert.ok(imported.operations.filter(operation => operation.status === "Ativa").every(operation =>
  productIds.has(operation.productId) && routeIds.has(operation.routeId) && resourceIds.has(operation.resourceId) && workCenterIds.has(operation.workCenterId) && operation.seconds > 0
));
const jessica = imported.users.find(user => user.email === "jessica@estranhoaudioparts.com.br");
const guilherme = imported.users.find(user => user.email === "guilhermeeap.audio@gmail.com");
assert.equal(jessica.role, "Direção");
assert.equal(jessica.isOwner, true);
assert.ok(jessica.permissionIds.includes("manage_admins"));
assert.equal(guilherme.role, "Administrador geral");
assert.equal(guilherme.isSystemAdmin, true);
assert.ok(guilherme.permissionIds.includes("manage_users"));
assert.ok(guilherme.permissionIds.includes("manage_admins"));
assert.equal(imported.integrations.accessPolicy.ownerEmail, jessica.email);
assert.equal(imported.integrations.accessPolicy.administratorEmail, guilherme.email);
assert.ok(audits.some(entry => entry.includes("nomus_import")));
assert.ok(audits.some(entry => entry.includes("operator_policy")));
assert.ok(audits.some(entry => entry.includes("product_policy")));
assert.ok(audits.some(entry => entry.includes("access_policy")));
assert.ok(audits.some(entry => entry.includes("consistency_policy")));

const versionAfterImport = row.version;
await context.__worker.fetch(new Request("https://eap.example/api/auth/status"), { DB });
assert.equal(row.version, versionAfterImport, "o mesmo lote não pode ser aplicado duas vezes");

console.log(`OK: importação idempotente validada na versão ${row.version}.`);
