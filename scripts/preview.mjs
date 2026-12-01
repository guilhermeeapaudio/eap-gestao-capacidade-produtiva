import http from "node:http";
import { readFileSync } from "node:fs";

const files = {
  "/": ["text/html; charset=utf-8", readFileSync("src/index.html")],
  "/app.css": ["text/css; charset=utf-8", Buffer.concat([readFileSync("src/app.css"), Buffer.from("\n"), readFileSync("src/premium.css"), Buffer.from("\n"), readFileSync("src/auth.css"), Buffer.from("\n"), readFileSync("src/appearance.css")])],
  "/app.js": ["text/javascript; charset=utf-8", readFileSync("src/app.js")],
};
let state = JSON.parse(readFileSync("src/seed.json", "utf8"));
let version = 1;
let previewPassword = null;
const sessions = new Set();
const audit = [{ id: 1, actor_email: "preview@eap.local", action: "seed", entity_type: "database", summary: "Base inicial carregada no preview.", created_at: new Date().toISOString() }];
const previewUser = { id: "preview", email: "jessica@estranhoaudioparts.com.br", name: "Jessica Rodrigues", role: "Administrador do grupo" };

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
  if (pathname === "/api/bootstrap") return sendJson(response, { state, version, audit, user: previewUser });
  if (pathname === "/api/audit") return sendJson(response, { audit });
  if (pathname === "/api/state" && request.method === "PUT") {
    const data = await readBody(request); state = data.state; version += 1;
    audit.unshift({ id: audit.length + 1, actor_email: previewUser.email, action: data.action || "update", entity_type: data.entityType || "system", summary: data.summary, created_at: new Date().toISOString() });
    return sendJson(response,{ok:true,version,updatedAt:new Date().toISOString(),updatedBy:"preview"});
  }
  if (pathname === "/api/backup") return sendJson(response,{exportedAt:new Date().toISOString(),state,version});
  if (files[pathname]) { response.setHeader("content-type", files[pathname][0]); return response.end(files[pathname][1]); }
  response.statusCode = 404; response.end("Not found");
}).listen(Number(process.env.EAP_PREVIEW_PORT || 4174), "127.0.0.1", () => console.log("http://127.0.0.1:" + Number(process.env.EAP_PREVIEW_PORT || 4174)));
