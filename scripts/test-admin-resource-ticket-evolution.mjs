import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../worker/index.js", import.meta.url), "utf8");
const nomus = JSON.parse(readFileSync(new URL("../src/nomus-import-v2.json", import.meta.url), "utf8"));

const centers = new Map((nomus.data?.workCenters || []).map(center => [center.id, center]));
const excludedPrefix = /^(?:CN|EC)(?:\s*[-:]|\s+)/i;
const excludedResources = (nomus.data?.resources || []).filter(resource => [resource.name, resource.sector, resource.workCenter, centers.get(resource.workCenterId)?.name].some(value => excludedPrefix.test(String(value || "").trim())));
const numericResources = (nomus.data?.resources || []).filter(resource => /^(?=.*\d)[\d\s._/-]+$/.test(String(resource.name || "").trim()));
assert.equal(excludedResources.length, 35);
assert.equal(numericResources.length, 9);
assert.ok(numericResources.some(item => item.name === "53-4"));
assert.ok(excludedResources.some(item => item.name === "Router Corte 01"));
assert.ok(excludedResources.some(item => item.name === "TCK52-SC | 251590"));
assert.match(worker, /RESOURCE_SCOPE_PREFIX/);
assert.match(worker, /NUMERIC_RESOURCE_NAME/);
assert.match(worker, /scopedResourceIds\.has\(operation\.resourceId\)/);
assert.match(worker, /state\.resources = \(state\.resources \|\| \[\]\)\.filter\(resource => !scopedResourceIds\.has\(resource\.id\)\)/);
assert.match(worker, /state\.workCenters = \(state\.workCenters \|\| \[\]\)\.filter\(center => !scopedCenterIds\.has\(center\.id\)\)/);
assert.match(worker, /state\.skills = \(state\.skills \|\| \[\]\)\.filter\(skill => !removedOperationIds\.has\(skill\.operationId\)\)/);
assert.match(worker, /operationIds: \(assignment\.operationIds \|\| \[\]\)\.filter\(operationId => !removedOperationIds\.has\(operationId\)\)/);
assert.match(worker, /company\.sectors = retained/);

assert.match(app, /Descrição operacional/);
assert.match(app, /resource-description/);
assert.match(app, /Derivada dos roteiros ativos/);
assert.match(worker, /Utilizado nas operações:/);
assert.match(app, /Identificador interno da integração/);

assert.match(app, /data-ticket-trash=/);
assert.match(app, /ticketClassificationRows/);
assert.match(app, /toggleTicketClassification/);
assert.match(worker, /ticketClassificationMatch/);
assert.match(worker, /Mantenha pelo menos uma categoria ativa/);

assert.match(app, /const LEVELS = \["Não avaliado", "Inicial", "Básico", "Intermediário", "Avançado", "Especialista"\]/);
assert.match(worker, /level<1\|\|level>5/);
assert.match(app, /record-lifecycle/);
assert.match(worker, /lifecycleMutationAudit/);

console.log(`OK: ${excludedResources.length} recursos CN/EC e ${numericResources.length} recursos numéricos confirmados; descrições e vínculos validados.`);
