import http from "node:http";
import { readFileSync } from "node:fs";

const files = {
  "/": ["text/html; charset=utf-8", readFileSync("src/index.html")],
  "/app.css": ["text/css; charset=utf-8", Buffer.concat([readFileSync("src/app.css"), Buffer.from("\n"), readFileSync("src/premium.css"), Buffer.from("\n"), readFileSync("src/auth.css"), Buffer.from("\n"), readFileSync("src/appearance.css"), Buffer.from("\n"), readFileSync("src/modules.css"), Buffer.from("\n"), readFileSync("src/navigation.css"), Buffer.from("\n"), readFileSync("src/ux-pro.css")])],
  "/app.js": ["text/javascript; charset=utf-8", readFileSync("src/app.js")],
  "/manifest.webmanifest": ["application/manifest+json; charset=utf-8", readFileSync("src/manifest.webmanifest")],
  "/sw.js": ["text/javascript; charset=utf-8", readFileSync("src/sw.js")],
  "/eap-icon.svg": ["image/svg+xml; charset=utf-8", readFileSync("src/eap-icon.svg")],
  "/eap-app-icon-192.png": ["image/png", readFileSync("src/eap-app-icon-192.png")],
  "/eap-app-icon-512.png": ["image/png", readFileSync("src/eap-app-icon-512.png")],
  "/offline.html": ["text/html; charset=utf-8", readFileSync("src/offline.html")],
};
let state = JSON.parse(readFileSync("src/seed.json", "utf8"));
const previewImport = JSON.parse(readFileSync("src/nomus-import-v2.json", "utf8"));
const previewConsistency = JSON.parse(readFileSync("src/nomus-consistency-policy.json", "utf8"));
const previewData = previewImport.data;
const routeIdsWithOperations = new Set(previewData.operations.map(operation => operation.routeId));
const activeRouteProductIds = new Set(previewData.routes.filter(route => routeIdsWithOperations.has(route.id)).map(route => route.productId));
const productiveType = product => ["Acabado","Semiacabado"].includes(product.type);
const eligibleProduct = product => productiveType(product) && activeRouteProductIds.has(product.id);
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
    productPolicy:{policyId:"produtos-fabricados-roteiro-operacoes-v1",eligibleProducts:previewData.products.filter(eligibleProduct).length,reviewProducts:previewData.products.filter(product=>productiveType(product)&&!activeRouteProductIds.has(product.id)&&(product.routeIds||[]).length).length},
    consistencyPolicy:{policyId:previewConsistency.policyId,generatedAt:previewConsistency.generatedAt,retiredCounts:previewConsistency.audit.retiredCounts,operationIssues:{...previewConsistency.audit.operationIssues,active:previewData.operations.filter(operation=>operation.seconds>0&&operation.resourceId&&operation.workCenterId).length}}
  }
};
let version = 1;
let previewPassword = null;
const sessions = new Set();
const audit = [{ id: 1, actor_email: "preview@eap.local", action: "seed", entity_type: "database", summary: "Base inicial carregada no preview.", created_at: new Date().toISOString() }];
const previewEmail = String(process.env.EAP_PREVIEW_USER_EMAIL || "guilhermeeap.audio@gmail.com").toLowerCase();
const previewProfile = state.users.find(user => String(user.email || "").toLowerCase() === previewEmail) || state.users[0];
const previewUser = { id: previewProfile.id, email: previewProfile.email, name: previewProfile.name, role: previewProfile.role, permissionIds: previewProfile.permissionIds || [], isOwner: Boolean(previewProfile.isOwner) };
const ticketManager = () => String(previewUser.email || "").toLowerCase() === "guilhermeeap.audio@gmail.com";
const ticketVisible = ticket => ticketManager() || String(ticket?.requester?.email || "").toLowerCase() === String(previewUser.email || "").toLowerCase();
const visibleState = () => {
  const copy = JSON.parse(JSON.stringify(state));
  if (!ticketManager()) copy.tickets = (copy.tickets || []).filter(ticketVisible);
  copy.ticketNotifications = (copy.ticketNotifications || []).filter(notification => String(notification.recipientEmail || "").toLowerCase() === String(previewUser.email || "").toLowerCase());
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
  if (pathname === "/api/bootstrap") return sendJson(response, { state: visibleState(), version, audit, user: previewUser });
  if (pathname === "/api/audit") return sendJson(response, { audit });
  if (pathname === "/api/tickets" && request.method === "POST") {
    const body=await readBody(request),now=new Date().toISOString(),counter=Number(state.ticketCounter||0)+1;state.ticketCounter=counter;
    const ticket={id:"ticket-preview-"+counter,number:`EAP-${new Date().getFullYear()}-${String(counter).padStart(5,"0")}`,title:body.title,description:body.description,categoryId:body.categoryId,sector:body.sector,priority:body.priority||"Normal",status:"Aberto",requester:{id:previewUser.id,email:previewUser.email,name:previewUser.name},responsibleEmail:"guilhermeeap.audio@gmail.com",responsibleName:"Guilherme Muniz",tags:body.tags||[],createdAt:now,updatedAt:now,concludedAt:null,solution:"",attachments:[],comments:[],history:[{id:"th-"+Date.now(),actor:previewUser,action:"Abertura",description:"Chamado aberto pelo solicitante e direcionado para Guilherme Muniz.",createdAt:now}]};
    state.tickets.unshift(ticket);version+=1;return sendJson(response,{ok:true,ticket,version,notifications:state.ticketNotifications||[]},201);
  }
  const ticketUpdate=pathname.match(/^\/api\/tickets\/([^/]+)$/);
  if(ticketUpdate&&request.method==="PATCH"){if(!ticketManager())return sendJson(response,{error:"Somente Guilherme Muniz pode gerenciar chamados."},403);const body=await readBody(request),ticket=state.tickets.find(item=>item.id===ticketUpdate[1]);if(!ticket)return sendJson(response,{error:"Chamado não encontrado."},404);Object.assign(ticket,{status:body.status,priority:body.priority,sector:body.sector,responsibleEmail:"guilhermeeap.audio@gmail.com",responsibleName:"Guilherme Muniz",solution:body.solution||"",updatedAt:new Date().toISOString()});if(["Resolvido","Concluído"].includes(ticket.status)&&ticket.solution.length<10)return sendJson(response,{error:"Registre a solução aplicada antes de resolver o chamado."},400);version+=1;return sendJson(response,{ok:true,ticket,version,notifications:state.ticketNotifications||[]});}
  const ticketComments=pathname.match(/^\/api\/tickets\/([^/]+)\/comments$/);
  if(ticketComments&&request.method==="POST"){const body=await readBody(request),ticket=state.tickets.find(item=>item.id===ticketComments[1]);if(!ticket||!ticketVisible(ticket))return sendJson(response,{error:"Chamado não encontrado."},404);const comment={id:"tc-"+Date.now(),author:previewUser,body:body.body,type:body.type||"Comentário",createdAt:new Date().toISOString()};ticket.comments.push(comment);ticket.updatedAt=comment.createdAt;if(comment.type==="Solicitação de informação"&&ticketManager())ticket.status="Aguardando informações";version+=1;return sendJson(response,{ok:true,ticket,comment,version,notifications:state.ticketNotifications||[]},201);}
  if(/^\/api\/tickets\/[^/]+\/notifications\/read$/.test(pathname)&&request.method==="POST")return sendJson(response,{ok:true,version});
  if((pathname==="/api/ticket-categories"||pathname==="/api/ticket-tags")&&request.method==="POST"){const body=await readBody(request),item={id:"custom-"+Date.now(),label:body.label,color:body.color,active:true,system:false};state[pathname.endsWith("categories")?"ticketCategories":"ticketTags"].push(item);version+=1;return sendJson(response,{ok:true,item,version},201);}
  if(/^\/api\/tickets\/[^/]+\/attachments$/.test(pathname)&&request.method==="POST")return sendJson(response,{error:"Anexos são validados no ambiente publicado."},503);
  if (pathname === "/api/state" && request.method === "PUT") {
    const data = await readBody(request); state = data.state; version += 1;
    audit.unshift({ id: audit.length + 1, actor_email: previewUser.email, action: data.action || "update", entity_type: data.entityType || "system", summary: data.summary, created_at: new Date().toISOString() });
    return sendJson(response,{ok:true,version,updatedAt:new Date().toISOString(),updatedBy:"preview"});
  }
  if (pathname === "/api/backup") return sendJson(response,{exportedAt:new Date().toISOString(),state:visibleState(),version});
  if (files[pathname]) { response.setHeader("content-type", files[pathname][0]); return response.end(files[pathname][1]); }
  response.statusCode = 404; response.end("Not found");
}).listen(Number(process.env.EAP_PREVIEW_PORT || 4175), "127.0.0.1", () => console.log("http://127.0.0.1:" + Number(process.env.EAP_PREVIEW_PORT || 4175)));
