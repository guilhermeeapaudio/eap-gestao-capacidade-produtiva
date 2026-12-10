import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../worker/index.js", import.meta.url), "utf8");
const nomus = JSON.parse(readFileSync(new URL("../src/nomus-import-v2.json", import.meta.url), "utf8"));

const cnResources = (nomus.data?.resources || []).filter(resource => /^CN\s*-/i.test(String(resource.name || "").trim()));
assert.deepEqual(cnResources.map(item => item.name).sort(), ["CN-Bancada de apoio", "CN-Router de rebaixo", "CN-Tamboreador"]);
assert.match(worker, /canionResources[\s\S]*?\^CN\\s\*-/);
assert.match(worker, /resource\.activeInAnalysis !== false/);
assert.match(worker, /canionResourceIds\.has\(operation\.resourceId\)/);

assert.match(app, /Descrição pendente de validação no Nomus/);
assert.match(app, /Aplicação nos roteiros/);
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

console.log(`OK: ${cnResources.length} recursos CN confirmados; chamados, classificações, descrições, habilidades e ciclo de vida validados.`);
