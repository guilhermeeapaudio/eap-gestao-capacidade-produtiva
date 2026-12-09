import { existsSync, readFileSync } from "node:fs";

const required = ["dist/server/index.js", "dist/.openai/hosting.json", "src/nomus-consistency-policy.json", "drizzle/0000_eap_core.sql", "drizzle/0001_eap_auth.sql"];
for (const file of required) {
  if (!existsSync(file)) throw new Error(`Arquivo obrigatório ausente: ${file}`);
}
const worker = readFileSync("dist/server/index.js", "utf8");
const client = readFileSync("src/app.js", "utf8");
const nomus = JSON.parse(readFileSync("src/nomus-import-v2.json", "utf8"));
for (const marker of ["EAP | GESTÃO DE CAPACIDADE PRODUTIVA", "/api/bootstrap", "/api/auth/login", "/api/system/status", "auth_sessions", "audit_log", "nomus-consistency-active-only-2026-12-04-v2", "nomus-estrutura-auditada-2026-12-07-v4", "export default"]) {
  if (!worker.includes(marker)) throw new Error(`Artefato sem marcador obrigatório: ${marker}`);
}
const release = worker.match(/const RELEASE = "([a-f0-9]{12})";/)?.[1];
if (!release) throw new Error("Artefato sem identificador automático de release.");
for (const asset of [`/app.css?v=${release}`, `/app.js?v=${release}`, `/manifest.webmanifest`]) {
  if (!worker.includes(asset)) throw new Error(`Artefato sem versão sincronizada: ${asset}`);
}
for (const marker of ["eap-shell-", "updateViaCache", "x-eap-release", "Aplicadas ao reabrir"]) {
  if (!worker.includes(marker)) throw new Error(`Atualização segura do PWA incompleta: ${marker}`);
}
for (const obsolete of ["eap-shell-v37", "?v=12-0", "?v=12-1", "__EAP_ASSET_VERSION__", "__EAP_RELEASE__", "EAP_UPDATE_READY", "SKIP_WAITING", "controllerchange"]) {
  if (worker.includes(obsolete)) throw new Error(`Referência obsoleta encontrada no artefato: ${obsolete}`);
}
for (const marker of ["filteredTrashTickets", "delete_permanent", "manualOperationalStatus", "walkBlocked", "Passeio livre ativado", "products.map(item=>", "produtos-fabricados-es-vra-fam-v3", "roteiros-ativos-completos-compativeis-v1", "outsideCompanyProducts", "isOperationalCompany(product.companyId)"]) {
  if (!worker.includes(marker)) throw new Error(`Recurso funcional ausente no artefato: ${marker}`);
}
for (const marker of ["renderAccessGroups", "accessGroupModal", "CURATED_THEME_IDS", "theme-dot-option", "Grupos e usuários", "Funções por grupos de usuários"]) {
  if (!client.includes(marker)) throw new Error(`Organização e personalização incompletas: ${marker}`);
}
for (const marker of ["eap-official-icon-v2-32.png", "eap-official-icon-v2-512.png", "eap-capacidade-produtiva-v3", "chamados-gestao-guilherme-jessica-v3", "skillMatrixArchived", "routeValidation"]) {
  if (!worker.includes(marker)) throw new Error(`Identidade ou validação produtiva ausente: ${marker}`);
}
for (const obsolete of ["Ajustes avançados", "Meu espaço de trabalho", "Categorias e subcategorias", "renderWorkspaceSettings", "workspaceNameModal"]) {
  if (client.includes(obsolete)) throw new Error(`Configuração redundante ainda presente: ${obsolete}`);
}
for (const marker of ["ALL_MODULE_IDS", "defaultAccessGroups", "changesGroupAdministration", "entityType === \"access_group\""]) {
  if (!worker.includes(marker)) throw new Error(`Validação de grupos ausente no servidor: ${marker}`);
}
if (client.includes("products.slice(0,120).map(item=>")) throw new Error("O catálogo de Estudos ainda limita silenciosamente os produtos.");
const p900 = nomus.data?.products?.find(product => product.code === "P900-8");
const p900Routes = (nomus.data?.routes || []).filter(route => route.productId === p900?.id && route.status === "Ativo");
const p900Operations = (nomus.data?.operations || []).filter(operation => operation.productId === p900?.id && ["Ativo","Ativa"].includes(operation.status));
if (!p900 || p900.type !== "Acabado" || !p900Routes.length || !p900Operations.length) throw new Error("P900-8 não está completo na fonte produtiva para Estudos.");
const allowedCompanies = new Set(["es", "vra", "fam"]);
const invalidProducts = (nomus.data?.products || []).filter(product => !allowedCompanies.has(String(product.companyId || "").toLowerCase()));
const invalidOperators = (nomus.data?.operators || []).filter(operator => !(operator.links || []).some(link => allowedCompanies.has(String(link.companyId || "").toLowerCase())));
if (invalidProducts.length) throw new Error(`DataHub contém ${invalidProducts.length} produto(s) fora de ES, VRA e FAM.`);
if (invalidOperators.length) throw new Error(`DataHub contém ${invalidOperators.length} operador(es) sem vínculo com ES, VRA ou FAM.`);
console.log(`OK: artefato Worker, PWA release ${release}, manifesto e migração validados.`);
