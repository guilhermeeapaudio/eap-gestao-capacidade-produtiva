import { existsSync, readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";

const required = ["dist/server/index.js", "dist/.openai/hosting.json", "src/nomus-consistency-policy.json", "src/information-density.css", "src/eap-app-icon-master.png", "src/eap-system-icon.png", "src/identity-icons.css", "drizzle/0000_eap_core.sql", "drizzle/0001_eap_auth.sql"];
for (const file of required) {
  if (!existsSync(file)) throw new Error(`Arquivo obrigatório ausente: ${file}`);
}
const worker = readFileSync("dist/server/index.js", "utf8");
const client = readFileSync("src/app.js", "utf8");
const nomus = JSON.parse(readFileSync("src/nomus-import-v2.json", "utf8"));
for (const marker of ["react-flow__edge-path", "smoothstep", "EAP | GESTÃO DE CAPACIDADE PRODUTIVA", "/api/bootstrap", "/api/auth/login", "/api/system/status", "auth_sessions", "audit_log", "nomus-consistency-active-only-2026-12-04-v2", "nomus-estrutura-auditada-2026-12-07-v4", "export default"]) {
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
for (const marker of ["MODULE_RETIRED", "chamados-retirados-integracao-externa-v1", "manualOperationalStatus", "walkBlocked", "walkSpawns", "scene.walkStep", "Passeio livre ativado", "products.map(item=>", "produtos-fabricados-es-vra-fam-v3", "roteiros-ativos-completos-compativeis-v1", "escopo-recursos-rejeitados-eliminados-2026-12-11-v9", "recursos-oficiais-descricoes-validadas-2026-12-11-v5", "cadastros-produtos-finais-semiacabados-2026-12-12-v3", "metas-pendentes-2026-12-09-v1", "applyCanionPolicy", "applyComponentProductPolicy", "applyTargetResetPolicy", "outsideCompanyProducts", "isOperationalCompany(product.companyId)"]) {
  if (!worker.includes(marker)) throw new Error(`Recurso funcional ausente no artefato: ${marker}`);
}
for (const marker of ["renderAccessGroups", "accessGroupModal", "CURATED_THEME_IDS", "theme-dot-option", "Grupos e usuários", "Funções por grupos de usuários"]) {
  if (!client.includes(marker)) throw new Error(`Organização e personalização incompletas: ${marker}`);
}
for (const marker of ["capacity-date-from", "capacity-date-to", "Intervalo personalizado", "businessDaysBetween", "balance-scenario", "Distribuição das operações", "Carga por operador", "POP_MODULES", "Procedimentos", "CONSOLIDATED_WORKSPACES", "Quantidade planejada", "production-flow", "window.EapFlow.mount", "dashboard-chart-search", "structure-orientation", "DADOS DE TESTE / DEMONSTRAÇÃO", "planning-demo-toggle"]) {
  if (!client.includes(marker)) throw new Error(`Evolução operacional ou documental incompleta: ${marker}`);
}
for (const marker of ["globalSearchItems", "showGlobalSearchSuggestions", "data-global-view", "global-search-results", "allowedNavigationIds"]) {
  if (!worker.includes(marker)) throw new Error(`Pesquisa global inteligente incompleta: ${marker}`);
}
for (const marker of [".bot-mini .bot-head{left:18%;top:16%;width:64%;height:41%}", "cadastros-produtos-finais-semiacabados-2026-12-12-v3", "plug-de-fase", "travamento-de-bloco", "familia-componentes-caixas"]) {
  if (!worker.includes(marker)) throw new Error(`Revisão visual ou produtiva incompleta: ${marker}`);
}
for (const marker of ["eap-app-blue-v1-32.png", "eap-app-blue-v1-512.png", "eap-system-gray-v1.png", "eap-capacidade-produtiva-v3", "chamados-retirados-integracao-externa-v1", "skillMatrixArchived", "routeValidation", "initTwinProductSearch", "startStateSync"]) {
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
const normalizedProductText=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().trim();
const componentReason=product=>{const code=normalizedProductText(product.code),name=normalizedProductText(product.name),family=normalizedProductText(product.family).replace(/[^A-Z0-9]+/g," ");if(code==="TPA1030Q")return"codigo-confirmado";if(/(^|\b)(?:LATERAL|LATERAIS)(?:\b|$)/.test(name))return"lateral";if(/(^|\b)BASES?(?:\b|$)/.test(name))return"base";if(/(^|\b)TAMP[AO]S?(?:\b|$)/.test(name))return"tampo-tampa";if(/(^|\b)REFORCOS?(?:\b|$)/.test(name))return"reforco";if(/(^|\b)PLUGS?(?:\b|$)/.test(name)&&name.includes("FASE"))return"plug-de-fase";if(/(^|\b)DISCOS?(?:\b|$)/.test(name))return"disco";if(/(^|\b)RAMPAS?(?:\b|$)/.test(name))return"rampa";if(/(^|\b)DIVISORI[AO]S?(?:\b|$)/.test(name))return"divisoria";if(/(^|\b)TRAVAMENTOS?(?:\s+DE)?\s+BLOCOS?(?:\b|$)/.test(name))return"travamento-de-bloco";if(/(^|\b)TRAVAMENTOS?(?:\b|$)/.test(name))return"travamento";if(/(^|\b)BLOCOS?(?:\b|$)/.test(name))return"bloco";if(/(^|\b)CAIXAS?(?:\b|$)/.test(name))return"caixa";if(family.includes("COMPONENTES CAIXAS"))return"familia-componentes-caixas";return"";};
const importedOperations=nomus.data?.operations||[], importedRoutes=nomus.data?.routes||[];
const routesWithOperations=new Set(importedOperations.map(operation=>operation.routeId));
const productiveProductIds=new Set(importedRoutes.filter(route=>routesWithOperations.has(route.id)).map(route=>route.productId));
const componentCandidates=(nomus.data?.products||[]).filter(product=>componentReason(product)&&productiveProductIds.has(product.id));
if(componentCandidates.length!==397)throw new Error(`Auditoria de componentes divergente: esperados 397, encontrados ${componentCandidates.length}.`);
if(!componentCandidates.some(product=>product.code==="TPA1030Q"))throw new Error("TPA1030Q não foi incluído na política confirmada de remoção.");
if(componentReason({code:"P400-8",name:"Driver P400-8"}))throw new Error("Produto final não relacionado foi incluído indevidamente na política de componentes.");

function pngCornerAlphas(file) {
  const bytes=readFileSync(file), signature=bytes.subarray(0,8).toString("hex");
  if(signature!=="89504e470d0a1a0a")throw new Error(`PNG inválido: ${file}`);
  let offset=8,width=0,height=0,colorType=0,bitDepth=0;const idat=[];
  while(offset<bytes.length){const length=bytes.readUInt32BE(offset),type=bytes.subarray(offset+4,offset+8).toString("ascii"),data=bytes.subarray(offset+8,offset+8+length);offset+=12+length;if(type==="IHDR"){width=data.readUInt32BE(0);height=data.readUInt32BE(4);bitDepth=data[8];colorType=data[9];}if(type==="IDAT")idat.push(data);if(type==="IEND")break;}
  if(bitDepth!==8||colorType!==6)throw new Error(`Ícone deve ser RGBA 8 bits: ${file}`);
  const raw=inflateSync(Buffer.concat(idat)),bpp=4,stride=width*bpp,rows=[];let cursor=0,previous=Buffer.alloc(stride);
  for(let y=0;y<height;y++){const filter=raw[cursor++],source=raw.subarray(cursor,cursor+stride),row=Buffer.alloc(stride);cursor+=stride;for(let x=0;x<stride;x++){const left=x>=bpp?row[x-bpp]:0,up=previous[x],upLeft=x>=bpp?previous[x-bpp]:0;let value=source[x];if(filter===1)value=(value+left)&255;else if(filter===2)value=(value+up)&255;else if(filter===3)value=(value+Math.floor((left+up)/2))&255;else if(filter===4){const p=left+up-upLeft,pa=Math.abs(p-left),pb=Math.abs(p-up),pc=Math.abs(p-upLeft);value=(value+(pa<=pb&&pa<=pc?left:pb<=pc?up:upLeft))&255;}row[x]=value;}rows.push(row);previous=row;}
  return [rows[0][3],rows[0][(width-1)*4+3],rows[height-1][3],rows[height-1][(width-1)*4+3]];
}
for(const size of [32,64,192,512])pngCornerAlphas(`src/eap-app-icon-${size}.png`);
const systemAlphas=pngCornerAlphas("src/eap-system-icon.png");
if(systemAlphas.some(value=>value!==0))throw new Error(`Ícone interno cinza perdeu a transparência: ${systemAlphas.join(",")}`);
if(!readFileSync("src/eap-app-icon-master.png").equals(readFileSync("src/eap-app-icon-512.png")))throw new Error("O ícone principal 512px diverge da imagem oficial anexada.");
if(!worker.includes('<div class=\\"entry-mark\\"><img src=\\"/eap-system-gray-v1.png'))throw new Error("A tela de entrada não utiliza o ícone cinza oficial.");
if(!worker.includes('<div class=\\"brand-symbol\\"><img src=\\"/eap-system-gray-v1.png'))throw new Error("O cabeçalho interno não utiliza o ícone cinza oficial.");
const manifest=readFileSync("src/manifest.webmanifest","utf8");
if(manifest.includes("eap-system-gray-v1.png")||!manifest.includes("eap-app-blue-v1-512.png"))throw new Error("Manifesto PWA não está isolando corretamente o ícone azul principal.");
console.log(`OK: artefato Worker, PWA release ${release}, manifesto e migração validados.`);
