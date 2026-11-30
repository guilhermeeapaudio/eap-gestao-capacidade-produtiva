const HTML = __EAP_HTML__;
const CSS = __EAP_CSS__;
const CLIENT_JS = __EAP_JS__;
const INITIAL_STATE = __EAP_SEED__;

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});

function identity(request) {
  const encoded = request.headers.get("oai-authenticated-user-full-name");
  let name = request.headers.get("oai-authenticated-user-email") || "Usuário EAP";
  if (encoded) {
    try { name = decodeURIComponent(encoded); } catch { name = encoded; }
  }
  return {
    id: request.headers.get("oai-authenticated-user-id") || "local-preview",
    email: request.headers.get("oai-authenticated-user-email") || "preview@eap.local",
    name,
  };
}

async function loadState(env) {
  if (!env.DB) throw new Error("Banco D1 indisponível");
  const row = await env.DB.prepare("SELECT data, version, updated_at, updated_by FROM app_state WHERE id = ?").bind("main").first();
  if (row) return { state: JSON.parse(row.data), version: row.version, updatedAt: row.updated_at, updatedBy: row.updated_by };
  const now = new Date().toISOString();
  await env.DB.prepare("INSERT INTO app_state (id, version, data, updated_at, updated_by) VALUES (?, ?, ?, ?, ?)")
    .bind("main", 1, JSON.stringify(INITIAL_STATE), now, "system").run();
  await env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind("system", "system@eap", "seed", "database", "main", "Base corporativa inicial criada para VRA, FAM e ES.", now).run();
  return { state: INITIAL_STATE, version: 1, updatedAt: now, updatedBy: "system" };
}

async function recentAudit(env, limit = 100) {
  const result = await env.DB.prepare("SELECT id, actor_id, actor_email, action, entity_type, entity_id, summary, reason, created_at FROM audit_log ORDER BY id DESC LIMIT ?")
    .bind(Math.min(Math.max(Number(limit) || 100, 1), 300)).all();
  return result.results || [];
}

async function handleApi(request, env, pathname) {
  const user = identity(request);
  if (pathname === "/api/bootstrap" && request.method === "GET") {
    const data = await loadState(env);
    const audit = await recentAudit(env, 120);
    return json({ ...data, audit, user });
  }
  if (pathname === "/api/audit" && request.method === "GET") return json({ audit: await recentAudit(env, 300), user });
  if (pathname === "/api/state" && request.method === "PUT") {
    const body = await request.json();
    if (!body || typeof body.state !== "object" || Array.isArray(body.state)) return json({ error: "Estado inválido" }, 400);
    const current = await loadState(env);
    if (Number(body.version) !== Number(current.version)) return json({ error: "CONFLICT", current }, 409);
    const nextVersion = current.version + 1;
    const now = new Date().toISOString();
    const summary = String(body.summary || "Dados produtivos atualizados").slice(0, 500);
    const entityType = String(body.entityType || "system").slice(0, 80);
    const entityId = String(body.entityId || "main").slice(0, 120);
    const reason = body.reason ? String(body.reason).slice(0, 500) : null;
    await env.DB.batch([
      env.DB.prepare("UPDATE app_state SET version = ?, data = ?, updated_at = ?, updated_by = ? WHERE id = ? AND version = ?")
        .bind(nextVersion, JSON.stringify(body.state), now, user.email, "main", current.version),
      env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, before_value, after_value, reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(user.id, user.email, String(body.action || "update").slice(0, 40), entityType, entityId, summary, body.before ? JSON.stringify(body.before).slice(0, 5000) : null, body.after ? JSON.stringify(body.after).slice(0, 5000) : null, reason, now),
    ]);
    return json({ ok: true, version: nextVersion, updatedAt: now, updatedBy: user.email });
  }
  if (pathname === "/api/backup" && request.method === "GET") {
    const data = await loadState(env);
    return new Response(JSON.stringify({ exportedAt: new Date().toISOString(), ...data }, null, 2), {
      headers: { "content-type": "application/json", "content-disposition": "attachment; filename=eap-capacidade-backup.json" },
    });
  }
  return json({ error: "Rota não encontrada" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/api/")) return await handleApi(request, env, url.pathname);
      if (url.pathname === "/app.css") return new Response(CSS, { headers: { "content-type": "text/css; charset=utf-8", "cache-control": "public, max-age=300" } });
      if (url.pathname === "/app.js") return new Response(CLIENT_JS, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=300" } });
      if (url.pathname === "/" || url.pathname === "/index.html") return new Response(HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
      return new Response("Não encontrado", { status: 404 });
    } catch (error) {
      return json({ error: "Falha interna", detail: String(error?.message || error) }, 500);
    }
  },
};
