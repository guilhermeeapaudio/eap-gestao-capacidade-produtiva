import {flowJs,flowCss} from './flow-bundle.mjs';
import http from "node:http";
import { readFileSync } from "node:fs";

const files = {
  "/": ["text/html; charset=utf-8", Buffer.from(readFileSync("src/index.html", "utf8").replaceAll("__EAP_ASSET_VERSION__", "preview-theme-audit-v3"))],
  "/app.css": ["text/css; charset=utf-8", Buffer.concat([readFileSync("src/app.css"), Buffer.from("\n"), readFileSync("src/premium.css"), Buffer.from("\n"), readFileSync("src/auth.css"), Buffer.from("\n"), readFileSync("src/appearance.css"), Buffer.from("\n"), readFileSync("src/modules.css"), Buffer.from("\n"), readFileSync("src/navigation.css"), Buffer.from("\n"), readFileSync("src/ux-pro.css"), Buffer.from("\n"), readFileSync("src/atlas-layout.css"), Buffer.from("\n"), readFileSync("src/digital-twin.css"), Buffer.from("\n"), readFileSync("src/responsive-fixes.css"), Buffer.from("\n"), readFileSync("src/information-density.css"), Buffer.from("\n"), readFileSync("src/audit-print.css"), Buffer.from("\n"), readFileSync("src/theme-white.css"), Buffer.from("\n"), readFileSync("src/identity-icons.css"), Buffer.from("\n"), readFileSync("src/dashboard-structure-enhancements.css"), Buffer.from(flowCss)])],
  "/app.js": ["text/javascript; charset=utf-8", Buffer.concat([Buffer.from(flowJs), readFileSync("src/digital-twin-layout.js"), Buffer.from("\n"), readFileSync("src/app.js")])],
  "/manifest.webmanifest": ["application/manifest+json; charset=utf-8", readFileSync("src/manifest.webmanifest")],
  "/sw.js": ["text/javascript; charset=utf-8", readFileSync("src/sw.js")],
  "/eap-app-icon-32.png": ["image/png", readFileSync("src/eap-app-icon-32.png")],
  "/eap-app-icon-64.png": ["image/png", readFileSync("src/eap-app-icon-64.png")],
  "/eap-app-icon-192.png": ["image/png", readFileSync("src/eap-app-icon-192.png")],
  "/eap-app-icon-512.png": ["image/png", readFileSync("src/eap-app-icon-512.png")],
  "/eap-app-blue-v1-32.png": ["image/png", readFileSync("src/eap-app-icon-32.png")],
  "/eap-app-blue-v1-64.png": ["image/png", readFileSync("src/eap-app-icon-64.png")],
  "/eap-app-blue-v1-192.png": ["image/png", readFileSync("src/eap-app-icon-192.png")],
  "/eap-app-blue-v1-512.png": ["image/png", readFileSync("src/eap-app-icon-512.png")],
  "/eap-system-gray-v1.png": ["image/png", readFileSync("src/eap-system-icon.png")],
  "/eap-official-icon-v2-32.png": ["image/png", readFileSync("src/eap-app-icon-32.png")],
  "/eap-official-icon-v2-64.png": ["image/png", readFileSync("src/eap-app-icon-64.png")],
  "/eap-official-icon-v2-192.png": ["image/png", readFileSync("src/eap-app-icon-192.png")],
  "/eap-official-icon-v2-512.png": ["image/png", readFileSync("src/eap-app-icon-512.png")],
  "/eap-rounded-icon-v4-32.png": ["image/png", readFileSync("src/eap-app-icon-32.png")],
  "/eap-rounded-icon-v4-64.png": ["image/png", readFileSync("src/eap-app-icon-64.png")],
  "/eap-rounded-icon-v4-192.png": ["image/png", readFileSync("src/eap-app-icon-192.png")],
  "/eap-rounded-icon-v4-512.png": ["image/png", readFileSync("src/eap-app-icon-512.png")],
  "/eap-factory-2026-32.png": ["image/png", readFileSync("src/eap-app-icon-32.png")],
  "/eap-factory-2026-64.png": ["image/png", readFileSync("src/eap-app-icon-64.png")],
  "/eap-factory-2026-192.png": ["image/png", readFileSync("src/eap-app-icon-192.png")],
  "/eap-factory-2026-512.png": ["image/png", readFileSync("src/eap-app-icon-512.png")],
  "/eap-login-cosmic-waves.png": ["image/png", readFileSync("src/eap-login-cosmic-waves.png")],
  "/offline.html": ["text/html; charset=utf-8", readFileSync("src/offline.html")],
};
let state = JSON.parse(readFileSync("src/seed.json", "utf8"));
const previewImport = JSON.parse(readFileSync("src/nomus-import-v2.json", "utf8"));
const dashboardBom=JSON.parse(readFileSync("src/dashboard-bom.json","utf8"));
const previewConsistency = JSON.parse(readFileSync("src/nomus-consistency-policy.json", "utf8"));
const previewData = previewImport.data;
const previewNormalized=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
const previewActive=item=>item&&!["inativo","inativa","obsoleto","obsoleta","excluido","excluida"].includes(previewNormalized(item.status))&&item.activeInAnalysis!==false;
const previewProducts=new Map(previewData.products.map(item=>[item.id,item])),previewResources=new Map(previewData.resources.map(item=>[item.id,item])),previewCenters=new Map(previewData.workCenters.map(item=>[item.id,item]));
const previewValidOperation=operation=>["ativo","ativa"].includes(previewNormalized(operation.status))&&operation.isCapacityOperation!==false&&Number(operation.sequence)>0&&Number(operation.seconds)>0&&previewActive(previewResources.get(operation.resourceId))&&previewActive(previewCenters.get(operation.workCenterId));
const previewValidOperationsByRoute=new Map();
for(const operation of previewData.operations.filter(previewValidOperation)){if(!previewValidOperationsByRoute.has(operation.routeId))previewValidOperationsByRoute.set(operation.routeId,[]);previewValidOperationsByRoute.get(operation.routeId).push(operation);}
const previewValidRoute=route=>["ativo","ativa"].includes(previewNormalized(route.status))&&route.activeInAnalysis!==false&&previewActive(previewProducts.get(route.productId))&&(previewValidOperationsByRoute.get(route.id)||[]).length>0&&(previewValidOperationsByRoute.get(route.id)||[]).every(operation=>operation.productId===route.productId);
const activeRouteProductIds = new Set(previewData.routes.filter(previewValidRoute).map(route => route.productId));
const productiveType = product => ["Acabado","Semiacabado"].includes(product.type);
const eligibleProduct = product => productiveType(product) && previewActive(product) && activeRouteProductIds.has(product.id);
state = {
  ...state,
  products: previewData.products.map(product => ({...product,isManufactured:eligibleProduct(product),manufacturingEligibility:eligibleProduct(product)?"Elegível":productiveType(product)&&(product.routeIds||[]).length?"Revisão":"Não elegível",manufacturingEligibilityReason:eligibleProduct(product)?"Produto fabricado com roteiro e operações ativas":!productiveType(product)?"Classificação diferente de acabado ou semiacabado":(product.routeIds||[]).length?"Roteiro ativo sem operações ativas":"Sem roteiro de fabricação ativo"})),
  routes: previewData.routes,
  operations: previewData.operations,
  resources: previewData.resources,
  workCenters: previewData.workCenters,
  activities: previewData.activities,
  operators: previewData.operators.map(operator => ({...operator,role:"OPERADOR",isOperational:true,operationalStatus:"Ativo",links:(operator.links||[]).map(link=>({...link,operational:["es","vra","fam"].includes(link.companyId)}))})),
  integrations: {
    nomus:{importId:previewImport.importId,generatedAt:previewImport.generatedAt},
    operatorPolicy:{policyId:"operadores-es-vra-fam-operador-v1",activeOperators:previewData.operators.length},
    productPolicy:{policyId:"produtos-fabricados-es-vra-fam-v3",eligibleProducts:previewData.products.filter(eligibleProduct).length,reviewProducts:previewData.products.filter(product=>productiveType(product)&&!activeRouteProductIds.has(product.id)&&(product.routeIds||[]).length).length},
    routePolicy:{policyId:"roteiros-ativos-completos-compativeis-v1",totalRoutes:previewData.routes.length,validRoutes:previewData.routes.filter(previewValidRoute).length,invalidRoutes:previewData.routes.filter(route=>!previewValidRoute(route)).length},
    consistencyPolicy:{policyId:previewConsistency.policyId,generatedAt:previewConsistency.generatedAt,retiredCounts:previewConsistency.audit.retiredCounts,operationIssues:{...previewConsistency.audit.operationIssues,active:previewData.operations.filter(previewValidOperation).length}}
  }
};
const previewProductiveProductIds = new Set((state.routes || []).filter(route => (state.operations || []).some(operation => operation.routeId === route.id)).map(route => route.productId));
const previewComponentReason = product => {
  const code=String(product?.code||"").trim().toUpperCase(),name=String(product?.name||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase(),family=String(product?.family||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ");
  if(code==="TPA1030Q")return true;
  return /(^|\b)LATERAL(?:\b|$)/.test(name)||/(^|\b)BASES?(?:\b|$)/.test(name)||/(^|\b)TAMP[AO]S?(?:\b|$)/.test(name)||/(^|\b)REFORCOS?(?:\b|$)/.test(name)||(/(^|\b)PLUGS?(?:\b|$)/.test(name)&&name.includes("FASE"))||/(^|\b)DISCOS?(?:\b|$)/.test(name)||/(^|\b)RAMPAS?(?:\b|$)/.test(name)||/(^|\b)DIVISORI[AO]S?(?:\b|$)/.test(name)||/(^|\b)TRAVAMENTOS?(?:\b|$)/.test(name)||/(^|\b)BLOCOS?(?:\b|$)/.test(name)||/(^|\b)CAIXAS?(?:\b|$)/.test(name)||family.includes("COMPONENTES CAIXAS");
};
const previewCanionCodes=new Set(["BPNLPP15100","RPA624R","L5V-1038R"]),previewCanionMarkers=["PP1570","PP18120","PP1585","PP15100","PP15120","CN15100","CN1585","CN1580"];
const previewCanionProduct=product=>{const code=String(product?.code||"").trim().toUpperCase(),text=previewNormalized([product?.code,product?.name,product?.description].filter(Boolean).join(" "));return previewCanionCodes.has(code)||text.includes("canion")||previewCanionMarkers.some(marker=>text.includes(marker.toLowerCase()));};
const previewExcludedProductIds=new Set((state.products||[]).filter(product=>previewCanionProduct(product)||(previewComponentReason(product)&&previewProductiveProductIds.has(product.id))).map(product=>product.id));
const previewExcludedRouteIds=new Set((state.routes||[]).filter(route=>previewExcludedProductIds.has(route.productId)).map(route=>route.id));
for(const product of state.products||[])if(previewExcludedProductIds.has(product.id))Object.assign(product,{status:"Inativo",activeInAnalysis:false,isManufactured:false,eapExcluded:true,demandDaily:0,demandWeekly:0,demandMonthly:0});
for(const route of state.routes||[])if(previewExcludedRouteIds.has(route.id))Object.assign(route,{status:"Inativo",activeInAnalysis:false,isCapacityRoute:false,isStandard:false,eapExcluded:true});
for(const operation of state.operations||[])if(previewExcludedProductIds.has(operation.productId)||previewExcludedRouteIds.has(operation.routeId))Object.assign(operation,{status:"Inativa",isCapacityOperation:false,eapExcluded:true});
const previewResourcePrefix=/^(?:CN|EC)(?:\s*[-:]|\s+)/i;
const previewNumericResourceName=/^(?=.*\d)[\d\s._/-]+$/;
const previewExplicitRemovedResourceNames=new Set(["MONTADOR DO REPARO 03"]);
const previewCenterMap=new Map((state.workCenters||[]).map(center=>[center.id,center]));
const previewExcludedCenterIds=new Set((state.workCenters||[]).filter(center=>previewResourcePrefix.test(String(center.name||"").trim())).map(center=>center.id));
const previewExcludedResourceIds = new Set((state.resources || []).filter(resource => previewExplicitRemovedResourceNames.has(String(resource.name||"").trim().toUpperCase())||previewNumericResourceName.test(String(resource.name||"").trim())||previewExcludedCenterIds.has(resource.workCenterId)||[resource.name,resource.sector,resource.workCenter,previewCenterMap.get(resource.workCenterId)?.name].some(value=>previewResourcePrefix.test(String(value||"").trim()))).map(resource => resource.id));
for(const resource of state.resources||[])if(previewExcludedResourceIds.has(resource.id)){if(resource.workCenterId)previewExcludedCenterIds.add(resource.workCenterId);Object.assign(resource,{status:"Inativo",activeInAnalysis:false,eapExcluded:true,exclusionReason:"Recurso ou centro CN/EC removido do escopo operacional; histórico preservado"});}
for(const center of state.workCenters||[])if(previewExcludedCenterIds.has(center.id))Object.assign(center,{status:"Inativo",activeInAnalysis:false,eapExcluded:true});
for (const operation of state.operations || []) if (previewExcludedResourceIds.has(operation.resourceId)||previewExcludedCenterIds.has(operation.workCenterId)) Object.assign(operation,{status:"Inativa",isCapacityOperation:false,eapExcluded:true,exclusionReason:"Recurso ou centro CN/EC removido do escopo operacional"});
const previewOfficialResourceDescriptions=new Map(Object.entries({"BCA-01":"Bancada de Apoio 01","BCA-02":"Bancada de Apoio 02","BAP-01":"Bancada de Apoio 01","BAP-02":"Bancada de Apoio 02","BCD-01":"Bancada de Limpeza","BCL-01":"Bancada de Luz","BMD-01":"Bancada de Montagem de Driver","BEM-01":"Bancada de Embalagem","QC-01":"Teste de Controle de Qualidade 01","QC-02":"Teste de Controle de Qualidade 02","QC-03":"Controle de Qualidade 03","LGL-01":"Laser de Gravação de Lote","MGT-01":"Magnetizadora","GLI-01":"Aplicador de Cola — Ímã e Arruela","GLD-01":"Aplicador de Cola — Plug e T-Yoke","CBT-01":"Câmara de Teste Climático 01","FAQ-01":"Máquina de Arquear","SEL-01":"Seladora"}).map(([key,value])=>[key.toLowerCase(),value]));
for(const resource of state.resources||[]){const catalog=previewOfficialResourceDescriptions.get(String(resource.name||"").trim().toLowerCase()),center=previewCenterMap.get(resource.workCenterId),centerName=String(center?.name||resource.workCenter||resource.sector||"").trim(),manual=String(resource.description||"").trim(),validated=manual&&manual.toLowerCase()!==centerName.toLowerCase()&&!/^Nomus\s*[·-]?\s*ID\s*\d+$/i.test(manual)&&!/^Descri[cç][aã]o (?:n[aã]o informada|pendente)/i.test(manual)?manual:"";resource.officialDescription=catalog||validated||"Descrição por extenso pendente de validação";resource.descriptionStatus=catalog?"Consolidada do Nomus":validated?"Validada no EAP":"Pendente de validação";}
let version = 1;
let previewPassword = process.env.EAP_PREVIEW_PASSWORD || null;
const sessions = new Set();
const audit = [{ id: 1, actor_email: "preview@eap.local", action: "seed", entity_type: "database", summary: "Base inicial carregada no preview.", created_at: new Date().toISOString() }];
const previewEmail = String(process.env.EAP_PREVIEW_USER_EMAIL || "guilhermeeap.audio@gmail.com").toLowerCase();
const previewProfile = state.users.find(user => String(user.email || "").toLowerCase() === previewEmail) || state.users[0];
const previewUser = { id: previewProfile.id, email: previewProfile.email, name: previewProfile.name, role: previewProfile.role, permissionIds: previewProfile.permissionIds || [], isOwner: Boolean(previewProfile.isOwner) };
const ticketManagerEmails = new Set(["guilhermeeap.audio@gmail.com", "jessica@estranhoaudioparts.com.br"]);
const ticketManager = () => ticketManagerEmails.has(String(previewUser.email || "").toLowerCase());
const ticketVisible = ticket => ticketManager() || String(ticket?.requester?.email || "").toLowerCase() === String(previewUser.email || "").toLowerCase();
const visibleState = () => {
  const copy = JSON.parse(JSON.stringify(state));
  for(const key of ["tickets","ticketCategories","ticketTags","ticketNotifications","ticketCounter"])delete copy[key];
  return copy;
};

const sendJson = (response, data, status = 200, headers = {}) => {
  response.writeHead(status, {"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers});
  response.end(JSON.stringify(data));
};
const cookie = request => Object.fromEntries((request.headers.cookie || "").split(";").map(item => item.trim()).filter(Boolean).map(item => item.split("=")));
const readBody = request => new Promise((resolve, reject) => { let body=""; request.on("data", chunk => body += chunk); request.on("end", () => { try { resolve(JSON.parse(body || "{}")); } catch (error) { reject(error); } }); request.on("error", reject); });
const hasSession = request => sessions.has(cookie(request).eap_session);

http.createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://127.0.0.1").pathname;
  if (pathname === "/api/auth/status") return sendJson(response, { authenticated: hasSession(request), needsSetup: previewPassword === null, user: previewUser });
  if (pathname === "/api/auth/setup" && request.method === "POST") {
    const body = await readBody(request);
    if (previewPassword !== null) return sendJson(response,{error:"A credencial já foi ativada."},409);
    if (body.email !== previewUser.email || typeof body.password !== "string" || body.password.length < 10) return sendJson(response,{error:"Use o e-mail autorizado e uma senha com pelo menos 10 caracteres."},400);
    previewPassword = body.password; sessions.add("preview-session");
    return sendJson(response,{ok:true,user:previewUser},200,{"set-cookie":"eap_session=preview-session; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800"});
  }
  if (pathname === "/api/auth/login" && request.method === "POST") {
    const body = await readBody(request);
    if (body.email !== previewUser.email || body.password !== previewPassword) return sendJson(response,{error:"Usuário ou senha inválidos."},401);
    sessions.add("preview-session"); return sendJson(response,{ok:true,user:previewUser},200,{"set-cookie":"eap_session=preview-session; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800"});
  }
  if (pathname === "/api/auth/logout" && request.method === "POST") { sessions.clear(); return sendJson(response,{ok:true},200,{"set-cookie":"eap_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0"}); }
  if (pathname.startsWith("/api/") && !hasSession(request)) return sendJson(response,{error:"Sessão EAP ausente ou expirada.",code:"AUTH_REQUIRED"},401);
  if(/^\/api\/(?:tickets(?:\/|$)|ticket-(?:categories|tags|attachments)(?:\/|$))/.test(pathname))return sendJson(response,{error:"O módulo de chamados foi transferido para o sistema externo e não está mais disponível no EAP.",code:"MODULE_RETIRED"},410);
  if (pathname === "/api/bootstrap") return sendJson(response, { dashboardBom, state: visibleState(), version, audit, user: previewUser });
  if (pathname === "/api/audit") return sendJson(response, { audit });
  if (pathname === "/api/tickets" && request.method === "POST") {
    const body=await readBody(request),now=new Date().toISOString(),counter=Number(state.ticketCounter||0)+1;state.ticketCounter=counter;
    const title=String(body.title||"").trim(),category=(state.ticketCategories||[]).find(item=>item.id===String(body.categoryId||"")&&item.active!==false);
    if(title.length<5)return sendJson(response,{error:"Informe um título com pelo menos 5 caracteres."},400);
    if(!category)return sendJson(response,{error:"Selecione uma categoria válida."},400);
    const description=String(body.description||"").trim()||`Solicitação aberta sem descrição adicional. Título informado: ${title}.`;
    const ticket={id:"ticket-preview-"+counter,number:`EAP-${new Date().getFullYear()}-${String(counter).padStart(5,"0")}`,title,description,categoryId:category.id,sector:"PCP/Sistema",priority:body.priority||"Normal",status:"Aberto",requester:{id:previewUser.id,email:previewUser.email,name:previewUser.name},responsibleEmail:"guilhermeeap.audio@gmail.com",responsibleName:"Guilherme Muniz",tags:body.tags||[],createdAt:now,updatedAt:now,concludedAt:null,solution:"",attachments:[],comments:[],history:[{id:"th-"+Date.now(),actor:previewUser,action:"Abertura",description:"Chamado aberto pelo solicitante e direcionado para Guilherme Muniz.",createdAt:now}]};
    state.tickets.unshift(ticket);version+=1;return sendJson(response,{ok:true,ticket,version,notifications:state.ticketNotifications||[]},201);
  }
  const ticketUpdate=pathname.match(/^\/api\/tickets\/([^/]+)$/);
  if(ticketUpdate&&request.method==="DELETE"){if(!ticketManager())return sendJson(response,{error:"Somente Guilherme Muniz ou Jessica Rodrigues podem enviar chamados para a Lixeira."},403);const ticket=state.tickets.find(item=>item.id===ticketUpdate[1]);if(!ticket)return sendJson(response,{error:"Chamado não encontrado."},404);ticket.deletedAt=new Date().toISOString();ticket.deletedBy=previewUser.email;ticket.deletedByName=previewUser.name;ticket.updatedAt=ticket.deletedAt;ticket.history.unshift({id:"th-trash-"+Date.now(),actor:previewUser,action:"Enviado à Lixeira",description:"Chamado removido da fila principal sem apagar o histórico.",createdAt:ticket.deletedAt});version+=1;return sendJson(response,{ok:true,ticket,version,notifications:state.ticketNotifications||[]});}
  if(ticketUpdate&&request.method==="PATCH"){if(!ticketManager())return sendJson(response,{error:"Somente Guilherme Muniz ou Jessica Rodrigues podem gerenciar chamados."},403);const body=await readBody(request),ticket=state.tickets.find(item=>item.id===ticketUpdate[1]);if(!ticket)return sendJson(response,{error:"Chamado não encontrado."},404);Object.assign(ticket,{status:body.status,priority:body.priority,categoryId:body.categoryId||ticket.categoryId,tags:Array.isArray(body.tags)?body.tags:ticket.tags,sector:body.sector,responsibleEmail:"guilhermeeap.audio@gmail.com",responsibleName:"Guilherme Muniz",solution:body.solution||"",updatedAt:new Date().toISOString()});if(["Resolvido","Concluído"].includes(ticket.status)&&ticket.solution.length<10)return sendJson(response,{error:"Registre a solução aplicada antes de resolver o chamado."},400);version+=1;return sendJson(response,{ok:true,ticket,version,notifications:state.ticketNotifications||[]});}
  const ticketRestore=pathname.match(/^\/api\/tickets\/([^/]+)\/restore$/);if(ticketRestore&&request.method==="POST"){if(!ticketManager())return sendJson(response,{error:"Somente Guilherme Muniz ou Jessica Rodrigues podem restaurar chamados."},403);const ticket=state.tickets.find(item=>item.id===ticketRestore[1]);if(!ticket?.deletedAt)return sendJson(response,{error:"Chamado não encontrado na Lixeira."},404);delete ticket.deletedAt;delete ticket.deletedBy;delete ticket.deletedByName;ticket.updatedAt=new Date().toISOString();version+=1;return sendJson(response,{ok:true,ticket,version,notifications:state.ticketNotifications||[]});}
  const ticketPurge=pathname.match(/^\/api\/tickets\/([^/]+)\/permanent$/);if(ticketPurge&&request.method==="DELETE"){if(!ticketManager())return sendJson(response,{error:"Somente Guilherme Muniz ou Jessica Rodrigues podem excluir chamados definitivamente."},403);const body=await readBody(request),index=state.tickets.findIndex(item=>item.id===ticketPurge[1]),ticket=state.tickets[index];if(!ticket?.deletedAt)return sendJson(response,{error:"O chamado precisa estar na Lixeira."},409);if(body.confirmNumber!==ticket.number)return sendJson(response,{error:`Digite ${ticket.number} para confirmar a exclusão definitiva.`},400);state.tickets.splice(index,1);version+=1;return sendJson(response,{ok:true,deletedTicketId:ticket.id,version,notifications:state.ticketNotifications||[]});}
  const ticketComments=pathname.match(/^\/api\/tickets\/([^/]+)\/comments$/);
  if(ticketComments&&request.method==="POST"){const body=await readBody(request),ticket=state.tickets.find(item=>item.id===ticketComments[1]);if(!ticket||!ticketVisible(ticket))return sendJson(response,{error:"Chamado não encontrado."},404);const comment={id:"tc-"+Date.now(),author:previewUser,body:body.body,type:body.type||"Comentário",createdAt:new Date().toISOString()};ticket.comments.push(comment);ticket.updatedAt=comment.createdAt;if(comment.type==="Solicitação de informação"&&ticketManager())ticket.status="Aguardando informações";version+=1;return sendJson(response,{ok:true,ticket,comment,version,notifications:state.ticketNotifications||[]},201);}
  if(/^\/api\/tickets\/[^/]+\/notifications\/read$/.test(pathname)&&request.method==="POST")return sendJson(response,{ok:true,version});
  if((pathname==="/api/ticket-categories"||pathname==="/api/ticket-tags")&&request.method==="POST"){const body=await readBody(request),item={id:"custom-"+Date.now(),label:body.label,color:body.color,active:true,system:false};state[pathname.endsWith("categories")?"ticketCategories":"ticketTags"].push(item);version+=1;return sendJson(response,{ok:true,item,version},201);}
  const classificationUpdate=pathname.match(/^\/api\/ticket-(categories|tags)\/([^/]+)$/);if(classificationUpdate&&request.method==="PATCH"){if(!ticketManager())return sendJson(response,{error:"Somente Guilherme Muniz ou Jessica Rodrigues podem gerenciar classificações."},403);const body=await readBody(request),key=classificationUpdate[1]==="categories"?"ticketCategories":"ticketTags",item=(state[key]||[]).find(entry=>entry.id===classificationUpdate[2]);if(!item)return sendJson(response,{error:"Classificação não encontrada."},404);if(body.label!=null)item.label=body.label;if(body.color!=null)item.color=body.color;if(body.active!=null)item.active=Boolean(body.active);version+=1;return sendJson(response,{ok:true,item,version});}
  if(/^\/api\/tickets\/[^/]+\/attachments$/.test(pathname)&&request.method==="POST")return sendJson(response,{error:"Anexos são validados no ambiente publicado."},503);
  if(pathname==="/api/assistant/action"&&request.method==="POST"){
    const allowed=previewUser.isOwner||(previewUser.permissionIds||[]).includes("manage_operations");if(!allowed)return sendJson(response,{error:"Seu perfil pode consultar o Atlas, mas não possui permissão para criar registros."},403);
    const body=await readBody(request);if(body.confirmed!==true)return sendJson(response,{error:"Esta ação exige confirmação explícita."},400);if(Number(body.version)!==version)return sendJson(response,{error:"CONFLICT",currentVersion:version},409);
    const product=state.products.find(item=>item.id===body.productId),validRoutes=state.routes.filter(item=>item.productId===product?.id&&previewValidRoute(item)),route=validRoutes.find(item=>item.isCapacityRoute)||validRoutes[0],operations=route?(previewValidOperationsByRoute.get(route.id)||[]).slice().sort((a,b)=>Number(a.sequence||0)-Number(b.sequence||0)):[];
    if(!product||!route||!operations.length)return sendJson(response,{error:"Produto ou roteiro ativo não encontrado."},400);const now=new Date().toISOString(),id=Date.now().toString(36);
    let result;
    if(body.action==="create_study"){state.studies||=[];const item={id:"study-atlas-"+id,name:body.name||`Estudo ${product.code} · Atlas Quantum`,productId:product.id,routeId:route.id,status:"Rascunho",owner:previewUser.email,objective:body.objective||"Análise de capacidade solicitada ao Atlas Quantum",period:body.period||"Diário",demand:Number(body.demand||0),createdAt:now,updatedAt:now,scenarioIds:[],source:"Atlas Quantum"};state.studies.push(item);result={type:"study",id:item.id,name:item.name,productId:product.id};}
    else if(body.action==="create_tree_snapshot"){state.assistantTrees||=[];const item={id:"tree-atlas-"+id,name:body.name||`Árvore produtiva ${product.code}`,productId:product.id,routeId:route.id,operationIds:operations.map(item=>item.id),resourceIds:[...new Set(operations.map(item=>item.resourceId).filter(Boolean))],operatorIds:[...new Set(operations.map(item=>item.allocatedOperatorId).filter(Boolean))],status:"Rascunho",createdBy:previewUser.email,createdAt:now,source:"Atlas Quantum",officialStructureChanged:false};state.assistantTrees.push(item);result={type:"tree",id:item.id,name:item.name,productId:product.id,operations:item.operationIds.length,resources:item.resourceIds.length,operators:item.operatorIds.length};}
    else if(body.action==="create_scenario"){const count=Number(body.operatorCount||0),sector=String(body.sector||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase(),candidates=state.operators.filter(operator=>operator.status!=="Inativo"&&(operator.links||[]).some(link=>link.companyId===product.companyId&&link.status!=="Inativo"&&String(link.sector||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().includes(sector))).slice(0,count);if(!count||!sector||candidates.length<count)return sendJson(response,{error:`Foram localizados apenas ${candidates.length} operadores ativos no setor informado.`},400);const assignments=candidates.map(operator=>({operatorId:operator.id,operationIds:[]}));operations.forEach((operation,index)=>assignments[index%assignments.length].operationIds.push(operation.id));const item={id:"scenario-atlas-"+id,name:body.name||`Simulação ${product.code} · ${count} operadores`,productId:product.id,status:"Simulação",assignments,createdBy:previewUser.email,createdAt:now,source:"Atlas Quantum",assumptions:{operatorCount:count,sector:body.sector},warnings:[]};state.scenarios.push(item);result={type:"scenario",id:item.id,name:item.name,productId:product.id,operators:assignments.length,assignedOperations:operations.length,unassignedOperations:0};}
    else return sendJson(response,{error:"Ação operacional não reconhecida."},400);
    version+=1;audit.unshift({id:audit.length+1,actor_email:previewUser.email,action:"create",entity_type:result.type,summary:`Atlas Quantum criou ${result.name}.`,created_at:now});return sendJson(response,{ok:true,result,version,updatedAt:now,updatedBy:previewUser.email},201);
  }
  if (pathname === "/api/state" && request.method === "PUT") {
    const data = await readBody(request); state = data.state; version += 1;
    audit.unshift({ id: audit.length + 1, actor_email: previewUser.email, action: data.action || "update", entity_type: data.entityType || "system", entity_id:data.entityId||"main", summary: data.summary, before_value:data.before?JSON.stringify(data.before):null, after_value:data.after?JSON.stringify(data.after):null, reason:data.reason||null, created_at: new Date().toISOString() });
    return sendJson(response,{ok:true,version,updatedAt:new Date().toISOString(),updatedBy:"preview"});
  }
  if (pathname === "/api/backup") return sendJson(response,{exportedAt:new Date().toISOString(),state:visibleState(),version});
  if (files[pathname]) { response.setHeader("content-type", files[pathname][0]); return response.end(files[pathname][1]); }
  response.statusCode = 404; response.end("Not found");
}).listen(Number(process.env.EAP_PREVIEW_PORT || 4175), "127.0.0.1", () => console.log("http://127.0.0.1:" + Number(process.env.EAP_PREVIEW_PORT || 4175)));
