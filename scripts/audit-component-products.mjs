import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const source = JSON.parse(readFileSync("src/nomus-import-v2.json", "utf8"));
const products = source.data?.products || [];
const routes = source.data?.routes || [];
const operations = source.data?.operations || [];
const normalize = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().trim();
const matchReason = product => {
  const code = normalize(product.code), name = normalize(product.name), family = normalize(product.family).replace(/[^A-Z0-9]+/g, " ");
  if (code === "TPA1030Q") return "codigo-confirmado";
  if (/(^|\b)LATERAL(?:\b|$)/.test(name)) return "lateral";
  if (/(^|\b)BASES?(?:\b|$)/.test(name)) return "base";
  if (/(^|\b)TAMP[AO]S?(?:\b|$)/.test(name)) return "tampo-tampa";
  if (/(^|\b)REFORCOS?(?:\b|$)/.test(name)) return "reforco";
  if (/(^|\b)PLUGS?(?:\b|$)/.test(name) && name.includes("FASE")) return "plug-de-fase";
  if (/(^|\b)DISCOS?(?:\b|$)/.test(name)) return "disco";
  if (/(^|\b)RAMPAS?(?:\b|$)/.test(name)) return "rampa";
  if (/(^|\b)DIVISORI[AO]S?(?:\b|$)/.test(name)) return "divisoria";
  if (/(^|\b)TRAVAMENTOS?(?:\b|$)/.test(name)) return "travamento";
  if (/(^|\b)BLOCOS?(?:\b|$)/.test(name)) return "bloco";
  if (/(^|\b)CAIXAS?(?:\b|$)/.test(name)) return "caixa";
  if (family.includes("COMPONENTES CAIXAS")) return "familia-componentes-caixas";
  return "";
};
const routeIdsWithOperations = new Set(operations.map(operation => operation.routeId));
const productiveProductIds = new Set(routes.filter(route => routeIdsWithOperations.has(route.id)).map(route => route.productId));
const rows = products.filter(matchReason).map(product => ({
  action: productiveProductIds.has(product.id) ? "REMOVIDO_DO_ESCOPO_ATIVO" : "PRESERVADO_SEM_ROTEIRO_PRODUTIVO",
  code: product.code,
  name: product.name,
  category: matchReason(product),
  company: String(product.companyId || "").toUpperCase(),
})).sort((a,b) => a.action.localeCompare(b.action) || String(a.code).localeCompare(String(b.code), "pt-BR", { numeric:true }));
const quote = value => `"${String(value ?? "").replaceAll('"', '""')}"`;
const csv = ["acao;codigo;nome;categoria;empresa", ...rows.map(row => [row.action, row.code, row.name, row.category, row.company].map(quote).join(";"))].join("\n") + "\n";
mkdirSync("docs", { recursive:true });
writeFileSync("docs/auditoria-remocao-produtos-2026-12-10.csv", csv);
console.log(JSON.stringify({
  totalAuditado: rows.length,
  removidosDoEscopoAtivo: rows.filter(row => row.action === "REMOVIDO_DO_ESCOPO_ATIVO").length,
  preservadosSemRoteiroProdutivo: rows.filter(row => row.action === "PRESERVADO_SEM_ROTEIRO_PRODUTIVO").length,
}, null, 2));
