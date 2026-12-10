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
assert.match(worker, /EXPLICIT_REMOVED_RESOURCE_NAMES/);
assert.match(worker, /\["MONTADOR DO REPARO 03"\]\.map\(normalizedKey\)/);
assert.match(worker, /MONTADOR DO REPARO 03/);
assert.match(worker, /scopedResourceIds\.has\(operation\.resourceId\)/);
assert.match(worker, /state\.resources = \(state\.resources \|\| \[\]\)\.filter\(resource => !scopedResourceIds\.has\(resource\.id\)\)/);
assert.match(worker, /state\.workCenters = \(state\.workCenters \|\| \[\]\)\.filter\(center => !scopedCenterIds\.has\(center\.id\)\)/);
assert.match(worker, /state\.skills = \(state\.skills \|\| \[\]\)\.filter\(skill => !removedOperationIds\.has\(skill\.operationId\)\)/);
assert.match(worker, /operationIds: \(assignment\.operationIds \|\| \[\]\)\.filter\(operationId => !removedOperationIds\.has\(operationId\)\)/);
assert.match(worker, /company\.sectors = retained/);

assert.match(app, /Descrição por extenso/);
assert.match(app, /resourceOfficialDescription/);
assert.match(worker, /Bancada de Apoio 01/);
assert.match(worker, /RESOURCE_OFFICIAL_DESCRIPTION_CATALOG/);
assert.match(app, /Identificador interno da integração/);
assert.match(app, /capacity-date-from/);
assert.match(app, /Intervalo personalizado/);
assert.match(app, /balance-scenario/);
assert.match(app, /Distribuição das operações/);
assert.match(app, /Procedimentos e ajuda/);
assert.match(app, /operator-registration/);
assert.match(app, /product-identity/);
assert.match(app, /product-code/);
assert.match(app, /product-description/);
assert.match(app, /Sem habilidade avaliada/);
assert.match(app, /candidates\.length.*disponíveis/);
assert.doesNotMatch(app, /resource-description-status[^<]*['"]>[^<]*resourceDescriptionStatus\(r\)/);
assert.match(app, /title="Número/);
assert.doesNotMatch(app, /<small>Matrícula /);
assert.doesNotMatch(app, /operatorName\.split\(\/\\s\+\/\).*map\(part=>part\[0\]\)/);
assert.match(app, /EXCLUDED_RESOURCE_NAMES/);

assert.match(app, /data-ticket-trash=/);
assert.match(app, /ticketClassificationRows/);
assert.match(app, /toggleTicketClassification/);
assert.match(worker, /ticketClassificationMatch/);
assert.match(worker, /Mantenha pelo menos uma categoria ativa/);

assert.match(app, /const LEVELS = \["Não avaliado", "Inicial", "Básico", "Intermediário", "Avançado", "Especialista"\]/);
assert.match(worker, /level<1\|\|level>5/);
assert.match(app, /record-lifecycle/);
assert.match(worker, /lifecycleMutationAudit/);

console.log(`OK: ${excludedResources.length} recursos CN/EC, ${numericResources.length} recursos numéricos e a remoção explícita confirmados; descrições, calendário, balanceamento e vínculos validados.`);
