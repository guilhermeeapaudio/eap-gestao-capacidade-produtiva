import { existsSync, readFileSync } from "node:fs";

const required = ["dist/server/index.js", "dist/.openai/hosting.json", "src/nomus-consistency-policy.json", "drizzle/0000_eap_core.sql", "drizzle/0001_eap_auth.sql"];
for (const file of required) {
  if (!existsSync(file)) throw new Error(`Arquivo obrigatório ausente: ${file}`);
}
const worker = readFileSync("dist/server/index.js", "utf8");
for (const marker of ["EAP | GESTÃO DE CAPACIDADE PRODUTIVA", "/api/bootstrap", "/api/auth/login", "/api/system/status", "auth_sessions", "audit_log", "nomus-consistency-active-only-2026-12-04-v2", "nomus-estrutura-auditada-2026-12-04-v3", "export default"]) {
  if (!worker.includes(marker)) throw new Error(`Artefato sem marcador obrigatório: ${marker}`);
}
const release = worker.match(/const RELEASE = "([a-f0-9]{12})";/)?.[1];
if (!release) throw new Error("Artefato sem identificador automático de release.");
for (const asset of [`/app.css?v=${release}`, `/app.js?v=${release}`, `/manifest.webmanifest?v=${release}`]) {
  if (!worker.includes(asset)) throw new Error(`Artefato sem versão sincronizada: ${asset}`);
}
for (const marker of ["eap-shell-", "EAP_UPDATE_READY", "updateViaCache", "controllerchange", "x-eap-release"]) {
  if (!worker.includes(marker)) throw new Error(`Atualização automática do PWA incompleta: ${marker}`);
}
for (const obsolete of ["eap-shell-v37", "?v=12-0", "?v=12-1", "__EAP_ASSET_VERSION__", "__EAP_RELEASE__"]) {
  if (worker.includes(obsolete)) throw new Error(`Referência obsoleta encontrada no artefato: ${obsolete}`);
}
console.log(`OK: artefato Worker, PWA release ${release}, manifesto e migração validados.`);
