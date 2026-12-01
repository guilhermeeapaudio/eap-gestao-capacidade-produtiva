const HTML = __EAP_HTML__;
const CSS = __EAP_CSS__;
const CLIENT_JS = __EAP_JS__;
const INITIAL_STATE = __EAP_SEED__;

const SESSION_COOKIE = "eap_session";
const SESSION_SECONDS = 60 * 60 * 8;
const PASSWORD_ITERATIONS = 210000;

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
});

function identity(request) {
  const id = request.headers.get("oai-authenticated-user-id");
  const email = request.headers.get("oai-authenticated-user-email");
  if (!id || !email) return null;
  const encoded = request.headers.get("oai-authenticated-user-full-name");
  let name = email;
  if (encoded) {
    try { name = decodeURIComponent(encoded); } catch { name = encoded; }
  }
  return { id, email: email.toLowerCase(), name };
}

function parseCookies(request) {
  return Object.fromEntries((request.headers.get("cookie") || "").split(";").map(part => part.trim()).filter(Boolean).map(part => {
    const index = part.indexOf("=");
    return index < 0 ? [part, ""] : [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
  }));
}

function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64ToBytes(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4);
  const binary = atob(normalized);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

function randomToken(size = 32) {
  const bytes = new Uint8Array(size);
  crypto.getRandomValues(bytes);
  return bytesToBase64(bytes);
}

async function sha256(value) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  return bytesToBase64(digest);
}

async function passwordHash(password, salt, iterations = PASSWORD_ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return new Uint8Array(bits);
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) diff |= a[index] ^ b[index];
  return diff === 0;
}

function sessionCookie(request, token, maxAge = SESSION_SECONDS) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

function sameOrigin(request) {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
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

async function authorizedProfile(env, user) {
  const { state } = await loadState(env);
  return (state.users || []).find(profile => String(profile.email || "").toLowerCase() === user.email && profile.status !== "Inativo") || null;
}

async function credentialFor(env, userId) {
  return env.DB.prepare("SELECT user_id, email, password_hash, password_salt, password_iterations, failed_attempts, locked_until FROM auth_credentials WHERE user_id = ?").bind(userId).first();
}

async function currentSession(request, env, user) {
  const token = parseCookies(request)[SESSION_COOKIE];
  if (!token) return null;
  const tokenHash = await sha256(token);
  const row = await env.DB.prepare("SELECT token_hash, user_id, expires_at FROM auth_sessions WHERE token_hash = ? AND user_id = ?").bind(tokenHash, user.id).first();
  if (!row) return null;
  if (Date.parse(row.expires_at) <= Date.now()) {
    await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }
  return { ...row, tokenHash };
}

async function createSession(request, env, user) {
  const token = randomToken();
  const tokenHash = await sha256(token);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_SECONDS * 1000).toISOString();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM auth_sessions WHERE user_id = ? OR expires_at <= ?").bind(user.id, now.toISOString()),
    env.DB.prepare("INSERT INTO auth_sessions (token_hash, user_id, email, created_at, expires_at) VALUES (?, ?, ?, ?, ?)").bind(tokenHash, user.id, user.email, now.toISOString(), expires),
  ]);
  return { cookie: sessionCookie(request, token), expiresAt: expires };
}

async function auditAuth(env, user, action, summary) {
  await env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(user.id, user.email, action, "authentication", user.id, summary, new Date().toISOString()).run();
}

function validPassword(password) {
  return typeof password === "string" && password.length >= 10 && password.length <= 128;
}

async function handleAuth(request, env, pathname) {
  const user = identity(request);
  if (!user) return json({ error: "Identidade do GPT.sites não encontrada." }, 401);
  const profile = await authorizedProfile(env, user);
  if (!profile) return json({ error: "Seu usuário não possui um perfil EAP ativo." }, 403);
  const credential = await credentialFor(env, user.id);

  if (pathname === "/api/auth/status" && request.method === "GET") {
    const session = credential ? await currentSession(request, env, user) : null;
    return json({ authenticated: Boolean(session), needsSetup: !credential, sessionExpiresAt: session?.expires_at || null, user: { id: user.id, email: user.email, name: user.name, role: profile.role } });
  }

  if (!sameOrigin(request)) return json({ error: "Origem da solicitação não autorizada." }, 403);

  if (pathname === "/api/auth/setup" && request.method === "POST") {
    if (credential) return json({ error: "A credencial deste usuário já foi ativada." }, 409);
    const body = await request.json();
    if (String(body.email || "").toLowerCase() !== user.email) return json({ error: "O e-mail deve corresponder à identidade autorizada." }, 400);
    if (!validPassword(body.password)) return json({ error: "A senha deve ter entre 10 e 128 caracteres." }, 400);
    const salt = new Uint8Array(18); crypto.getRandomValues(salt);
    const hash = await passwordHash(body.password, salt);
    const now = new Date().toISOString();
    const inserted = await env.DB.prepare("INSERT OR IGNORE INTO auth_credentials (user_id, email, password_hash, password_salt, password_iterations, failed_attempts, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?)")
      .bind(user.id, user.email, bytesToBase64(hash), bytesToBase64(salt), PASSWORD_ITERATIONS, now, now).run();
    if (!inserted.meta?.changes) return json({ error: "A credencial já foi configurada em outra sessão." }, 409);
    const session = await createSession(request, env, user);
    await auditAuth(env, user, "auth_setup", "Credencial EAP ativada e sessão iniciada.");
    return json({ ok: true, user: { name: user.name, email: user.email, role: profile.role }, expiresAt: session.expiresAt }, 200, { "set-cookie": session.cookie });
  }

  if (pathname === "/api/auth/login" && request.method === "POST") {
    if (!credential) return json({ error: "Primeiro acesso: ative sua credencial EAP." }, 409);
    const body = await request.json();
    if (String(body.email || "").toLowerCase() !== user.email) return json({ error: "Usuário ou senha inválidos." }, 401);
    if (credential.locked_until && Date.parse(credential.locked_until) > Date.now()) return json({ error: "Acesso temporariamente bloqueado. Tente novamente em alguns minutos." }, 429);
    const candidate = validPassword(body.password) ? await passwordHash(body.password, base64ToBytes(credential.password_salt), Number(credential.password_iterations)) : new Uint8Array(32);
    const accepted = safeEqual(candidate, base64ToBytes(credential.password_hash));
    if (!accepted) {
      const failures = Number(credential.failed_attempts || 0) + 1;
      const lockedUntil = failures >= 5 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null;
      await env.DB.prepare("UPDATE auth_credentials SET failed_attempts = ?, locked_until = ?, updated_at = ? WHERE user_id = ?")
        .bind(failures >= 5 ? 0 : failures, lockedUntil, new Date().toISOString(), user.id).run();
      return json({ error: lockedUntil ? "Acesso bloqueado por 15 minutos após tentativas inválidas." : "Usuário ou senha inválidos." }, lockedUntil ? 429 : 401);
    }
    const now = new Date().toISOString();
    await env.DB.prepare("UPDATE auth_credentials SET failed_attempts = 0, locked_until = NULL, last_login_at = ?, updated_at = ? WHERE user_id = ?")
      .bind(now, now, user.id).run();
    const session = await createSession(request, env, user);
    await auditAuth(env, user, "login", "Login realizado no EAP – Capacidade Produtiva.");
    return json({ ok: true, user: { name: user.name, email: user.email, role: profile.role }, expiresAt: session.expiresAt }, 200, { "set-cookie": session.cookie });
  }

  if (pathname === "/api/auth/logout" && request.method === "POST") {
    const session = await currentSession(request, env, user);
    if (session) await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").bind(session.tokenHash).run();
    await auditAuth(env, user, "logout", "Sessão EAP encerrada pelo usuário.");
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(request, "", 0) });
  }

  return json({ error: "Rota de autenticação não encontrada." }, 404);
}

async function recentAudit(env, limit = 100) {
  const result = await env.DB.prepare("SELECT id, actor_id, actor_email, action, entity_type, entity_id, summary, reason, created_at FROM audit_log ORDER BY id DESC LIMIT ?")
    .bind(Math.min(Math.max(Number(limit) || 100, 1), 300)).all();
  return result.results || [];
}

async function handleApi(request, env, pathname) {
  if (pathname.startsWith("/api/auth/")) return handleAuth(request, env, pathname);
  const user = identity(request);
  if (!user) return json({ error: "Autenticação do GPT.sites necessária." }, 401);
  const profile = await authorizedProfile(env, user);
  if (!profile) return json({ error: "Perfil EAP inativo ou inexistente." }, 403);
  const session = await currentSession(request, env, user);
  if (!session) return json({ error: "Sessão EAP ausente ou expirada.", code: "AUTH_REQUIRED" }, 401);
  if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method) && !sameOrigin(request)) return json({ error: "Origem da solicitação não autorizada." }, 403);

  if (pathname === "/api/bootstrap" && request.method === "GET") {
    const data = await loadState(env);
    const audit = await recentAudit(env, 120);
    return json({ ...data, audit, user: { ...user, role: profile.role } });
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
      headers: { "content-type": "application/json", "content-disposition": "attachment; filename=eap-capacidade-backup.json", "cache-control": "no-store" },
    });
  }
  return json({ error: "Rota não encontrada" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/api/")) return await handleApi(request, env, url.pathname);
      if (url.pathname === "/app.css") return new Response(CSS, { headers: { "content-type": "text/css; charset=utf-8", "cache-control": "no-store" } });
      if (url.pathname === "/app.js") return new Response(CLIENT_JS, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-store" } });
      if (url.pathname === "/" || url.pathname === "/index.html") return new Response(HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
      return new Response("Não encontrado", { status: 404 });
    } catch (error) {
      return json({ error: "Falha interna", detail: String(error?.message || error) }, 500);
    }
  },
};
