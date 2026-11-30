import { existsSync, readFileSync } from "node:fs";

const required = ["dist/server/index.js", "dist/.openai/hosting.json", "drizzle/0000_eap_core.sql"];
for (const file of required) {
  if (!existsSync(file)) throw new Error(`Arquivo obrigatório ausente: ${file}`);
}
const worker = readFileSync("dist/server/index.js", "utf8");
for (const marker of ["EAP | GESTÃO DE CAPACIDADE PRODUTIVA", "/api/bootstrap", "audit_log", "export default"]) {
  if (!worker.includes(marker)) throw new Error(`Artefato sem marcador obrigatório: ${marker}`);
}
console.log("OK: artefato Worker, manifesto e migração validados.");
