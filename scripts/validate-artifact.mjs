import { existsSync, readFileSync } from "node:fs";

const required = ["dist/server/index.js", "dist/.openai/hosting.json", "src/nomus-consistency-policy.json", "drizzle/0000_eap_core.sql", "drizzle/0001_eap_auth.sql"];
for (const file of required) {
  if (!existsSync(file)) throw new Error(`Arquivo obrigatório ausente: ${file}`);
}
const worker = readFileSync("dist/server/index.js", "utf8");
for (const marker of ["EAP | GESTÃO DE CAPACIDADE PRODUTIVA", "/api/bootstrap", "/api/auth/login", "/api/system/status", "auth_sessions", "audit_log", "nomus-consistency-active-only-2026-12-04-v2", "nomus-estrutura-auditada-2026-12-04-v3", "export default"]) {
  if (!worker.includes(marker)) throw new Error(`Artefato sem marcador obrigatório: ${marker}`);
}
console.log("OK: artefato Worker, manifesto e migração validados.");
