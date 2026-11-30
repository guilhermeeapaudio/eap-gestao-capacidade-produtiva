import http from "node:http";
import { readFileSync } from "node:fs";

const files = {
  "/": ["text/html; charset=utf-8", readFileSync("src/index.html")],
  "/app.css": ["text/css; charset=utf-8", readFileSync("src/app.css")],
  "/app.js": ["text/javascript; charset=utf-8", readFileSync("src/app.js")],
};
let state = JSON.parse(readFileSync("src/seed.json", "utf8"));
let version = 1;
const audit = [{ id: 1, actor_email: "preview@eap.local", action: "seed", entity_type: "database", summary: "Base inicial carregada no preview.", created_at: new Date().toISOString() }];

http.createServer((request, response) => {
  if (request.url === "/api/bootstrap") {
    response.setHeader("content-type", "application/json");
    return response.end(JSON.stringify({ state, version, audit, user: { id: "preview", email: "jessica@estranhoaudioparts.com.br", name: "Jessica Rodrigues" } }));
  }
  if (request.url === "/api/audit") {
    response.setHeader("content-type", "application/json"); return response.end(JSON.stringify({ audit }));
  }
  if (request.url === "/api/state" && request.method === "PUT") {
    let body = ""; request.on("data", c => body += c); request.on("end", () => {
      const data = JSON.parse(body); state = data.state; version += 1;
      audit.unshift({ id: audit.length + 1, actor_email: "jessica@estranhoaudioparts.com.br", action: data.action || "update", entity_type: data.entityType || "system", summary: data.summary, created_at: new Date().toISOString() });
      response.setHeader("content-type", "application/json"); response.end(JSON.stringify({ ok: true, version, updatedAt: new Date().toISOString(), updatedBy: "preview" }));
    }); return;
  }
  if (files[request.url]) { response.setHeader("content-type", files[request.url][0]); return response.end(files[request.url][1]); }
  response.statusCode = 404; response.end("Not found");
}).listen(4174, "127.0.0.1", () => console.log("http://127.0.0.1:4174"));
