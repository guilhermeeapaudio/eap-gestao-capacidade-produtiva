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

const request = new Request("https://eap.example/api/auth/status");
const response = await context.__worker.fetch(request, { DB });
assert.equal(response.status, 200);
const imported = JSON.parse(row.data);
assert.equal(imported.integrations.nomus.importId, "nomus-estrutura-ativa-2026-12-01-v2");
assert.equal(imported.integrations.nomus.sourceStats.productsSelected, 4201);
assert.equal(imported.integrations.nomus.sourceStats.routesSelected, 1403);
assert.equal(imported.integrations.nomus.sourceStats.operationsSelected, 4206);
assert.equal(imported.integrations.nomus.sourceStats.operatorsSelected, 92);
assert.equal(imported.integrations.nomus.appliedStats.productsCreated + imported.integrations.nomus.appliedStats.productsUpdated, 4201);
assert.equal(imported.integrations.nomus.appliedStats.routesCreated + imported.integrations.nomus.appliedStats.routesUpdated, 1403);
assert.equal(imported.integrations.nomus.appliedStats.operationsCreated + imported.integrations.nomus.appliedStats.operationsUpdated, 4206);
assert.equal(imported.integrations.nomus.appliedStats.workCentersCreated + imported.integrations.nomus.appliedStats.workCentersUpdated, 52);
assert.equal(imported.routes.filter(route => route.source === "Nomus").length, 1403);
assert.equal(imported.workCenters.filter(center => center.source === "Nomus").length, 52);
assert.equal(imported.integrations.operatorPolicy.policyId, "operadores-es-vra-fam-operador-v1");
assert.equal(imported.integrations.operatorPolicy.activeOperators, 92);
assert.equal(imported.integrations.operatorPolicy.preservedInactiveOperators, 10);
assert.ok(imported.operators.every(operator => operator.role === "OPERADOR"));
assert.ok(imported.operators.filter(operator => operator.isOperational).every(operator =>
  operator.links.some(link => ["es", "vra", "fam"].includes(String(link.companyId).toLowerCase()) && link.status !== "Inativo")
));
assert.equal(imported.integrations.operatorPolicy.duplicateCodes, 0);
assert.equal(imported.integrations.productPolicy.policyId, "produtos-fabricados-roteiro-operacoes-v1");
assert.equal(imported.integrations.productPolicy.eligibleProducts, 601);
assert.equal(imported.integrations.productPolicy.reviewProducts, 2);
assert.ok(imported.products.filter(product => product.isManufactured).every(product =>
  ["Acabado", "Semiacabado"].includes(product.type) &&
  product.manufacturingRouteCount > 0 &&
  product.manufacturingOperationCount > 0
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

const versionAfterImport = row.version;
await context.__worker.fetch(new Request("https://eap.example/api/auth/status"), { DB });
assert.equal(row.version, versionAfterImport, "o mesmo lote não pode ser aplicado duas vezes");

console.log(`OK: importação idempotente validada na versão ${row.version}.`);
