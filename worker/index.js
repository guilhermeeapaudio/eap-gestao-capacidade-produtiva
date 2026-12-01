const HTML = __EAP_HTML__;
const CSS = __EAP_CSS__;
const CLIENT_JS = __EAP_JS__;
const INITIAL_STATE = __EAP_SEED__;
const NOMUS_IMPORT = __EAP_NOMUS_IMPORT__;

const SESSION_COOKIE = "eap_session";
const SESSION_SECONDS = 60 * 60 * 8;
// Cloudflare Workers currently rejects PBKDF2 requests above 100,000
// iterations. Keep the stored work factor explicit so every credential is
// verified with the same compatible value used during creation.
const PASSWORD_ITERATIONS = 100000;
const MANAGED_PROFILES = [
  { id: "owner", email: "jessica@estranhoaudioparts.com.br", name: "Jessica Rodrigues", role: "Direção", companyIds: ["vra", "fam", "es"], status: "Ativo" },
  { id: "user-guilherme", email: "guilhermeeap.audio@gmail.com", name: "Guilherme Muniz", role: "Assistente administrativo", companyIds: ["vra", "fam", "es"], status: "Ativo" },
  { id: "user-carla", email: "carla@estranhoaudioparts.com.br", name: "Carla Santana", role: "Gerente Geral", companyIds: ["vra", "fam", "es"], status: "Ativo" },
  { id: "user-luciano", email: "lucianoeapalmoxarifado@gmail.com", name: "Luciano Jefferson", role: "Assistente administrativo", companyIds: ["vra", "fam", "es"], status: "Ativo" },
  { id: "user-igor", email: "igor@chamactive.com", name: "Igor Pierre", role: "T.I", companyIds: ["vra", "fam", "es"], status: "Ativo" },
];
const INVITE_HASHES = {
  "jessica@estranhoaudioparts.com.br": "087ce9f907d3842ee6e35a301af206e539e5c2136d30fdadc967a475614d3821",
  "guilhermeeap.audio@gmail.com": "4b8095443ec3a2cdf0859bed6e33373a5923b0ab9c18e08b42bfac66cad705cf",
  "carla@estranhoaudioparts.com.br": "b7dbbaf541e026695498cc4d651cef63eccf132b32f1b2c5dec03aa337f63c31",
  "lucianoeapalmoxarifado@gmail.com": "6727b5d89cb0be36b078a92de4115552532a14ab2541c177e7137d3fe7a23620",
  "igor@chamactive.com": "d6284f0ce9f7e19ead3eae5a759d678153477a67df8a21157be3455e2b8313bf",
};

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

async function sha256Hex(value) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  return [...digest].map(byte => byte.toString(16).padStart(2, "0")).join("");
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

function normalizedKey(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}

function mergeNomusImport(state) {
  if (!NOMUS_IMPORT?.importId) return { changed: false };
  state.integrations ||= {};
  if (state.integrations.nomus?.importId === NOMUS_IMPORT.importId) return { changed: false };

  for (const key of ["products", "routes", "resources", "workCenters", "activities", "operators", "operations"]) if (!Array.isArray(state[key])) state[key] = [];
  const incoming = NOMUS_IMPORT.data || {};
  const productIds = new Map(), routeIds = new Map(), resourceIds = new Map(), workCenterIds = new Map(), operatorIds = new Map();
  const counts = { productsCreated: 0, productsUpdated: 0, routesCreated: 0, routesUpdated: 0, resourcesCreated: 0, resourcesUpdated: 0, workCentersCreated: 0, workCentersUpdated: 0, activitiesCreated: 0, activitiesUpdated: 0, operatorsCreated: 0, operatorsUpdated: 0, operationsCreated: 0, operationsUpdated: 0 };

  for (const item of incoming.products || []) {
    let existing = state.products.find(row => row.source === "Nomus" && String(row.sourceId) === String(item.sourceId));
    existing ||= state.products.find(row => normalizedKey(row.code) === normalizedKey(item.code));
    if (existing) {
      const preserved = { id: existing.id, companyId: existing.companyId || item.companyId, demandDaily: Number(existing.demandDaily || 0), demandWeekly: Number(existing.demandWeekly || 0), demandMonthly: Number(existing.demandMonthly || 0), semiFinishedIds: existing.semiFinishedIds || [] };
      Object.assign(existing, item, preserved);
      productIds.set(item.id, existing.id); counts.productsUpdated += 1;
    } else {
      state.products.push({ ...item }); productIds.set(item.id, item.id); counts.productsCreated += 1;
    }
  }

  for (const item of incoming.workCenters || []) {
    let existing = state.workCenters.find(row => row.source === "Nomus" && String(row.sourceId) === String(item.sourceId));
    existing ||= state.workCenters.find(row => normalizedKey(row.name) === normalizedKey(item.name));
    if (existing) {
      const preserved = { id: existing.id };
      Object.assign(existing, item, preserved);
      workCenterIds.set(item.id, existing.id); counts.workCentersUpdated += 1;
    } else {
      state.workCenters.push({ ...item }); workCenterIds.set(item.id, item.id); counts.workCentersCreated += 1;
    }
  }

  for (const item of incoming.resources || []) {
    let existing = state.resources.find(row => row.source === "Nomus" && String(row.sourceId) === String(item.sourceId));
    existing ||= state.resources.find(row => normalizedKey(row.name) === normalizedKey(item.name) && normalizedKey(row.sector) === normalizedKey(item.sector));
    if (existing) {
      const preserved = { id: existing.id, companyId: existing.companyId || item.companyId, sector: existing.sector || item.sector, line: existing.line || item.line, availableMinutes: Number(existing.availableMinutes || item.availableMinutes), efficiency: Number(existing.efficiency || item.efficiency) };
      Object.assign(existing, { ...item, workCenterId: workCenterIds.get(item.workCenterId) || item.workCenterId }, preserved);
      resourceIds.set(item.id, existing.id); counts.resourcesUpdated += 1;
    } else {
      state.resources.push({ ...item, workCenterId: workCenterIds.get(item.workCenterId) || item.workCenterId }); resourceIds.set(item.id, item.id); counts.resourcesCreated += 1;
    }
  }

  for (const item of incoming.routes || []) {
    const mapped = { ...item, productId: productIds.get(item.productId) || item.productId };
    let existing = state.routes.find(row => row.source === "Nomus" && String(row.sourceId) === String(item.sourceId));
    if (existing) {
      const preserved = { id: existing.id };
      Object.assign(existing, mapped, preserved);
      routeIds.set(item.id, existing.id); counts.routesUpdated += 1;
    } else {
      state.routes.push(mapped); routeIds.set(item.id, item.id); counts.routesCreated += 1;
    }
  }

  for (const item of incoming.activities || []) {
    let existing = state.activities.find(row => row.source === "Nomus" && String(row.sourceId) === String(item.sourceId));
    if (existing) { Object.assign(existing, item, { id: existing.id }); counts.activitiesUpdated += 1; }
    else { state.activities.push({ ...item }); counts.activitiesCreated += 1; }
  }

  for (const item of incoming.operators || []) {
    let existing = state.operators.find(row => row.source === "Nomus" && String(row.sourceId) === String(item.sourceId));
    existing ||= state.operators.find(row => normalizedKey(row.code) === normalizedKey(item.code) || normalizedKey(row.name) === normalizedKey(item.name));
    if (existing) {
      const preserved = { id: existing.id, role: existing.role || item.role, shift: existing.shift || item.shift, entryDate: existing.entryDate || item.entryDate, links: Array.isArray(existing.links) && existing.links.length ? existing.links : item.links };
      Object.assign(existing, item, preserved);
      operatorIds.set(item.id, existing.id); counts.operatorsUpdated += 1;
    } else {
      state.operators.push({ ...item }); operatorIds.set(item.id, item.id); counts.operatorsCreated += 1;
    }
  }

  for (const original of incoming.operations || []) {
    const item = { ...original, productId: productIds.get(original.productId) || original.productId, routeId: routeIds.get(original.routeId) || original.routeId, resourceId: resourceIds.get(original.resourceId) || original.resourceId, workCenterId: workCenterIds.get(original.workCenterId) || original.workCenterId };
    let existing = state.operations.find(row => row.source === "Nomus" && String(row.sourceId) === String(item.sourceId));
    existing ||= state.operations.find(row => row.productId === item.productId && Number(row.sequence) === Number(item.sequence) && normalizedKey(row.name) === normalizedKey(item.name));
    if (existing) {
      const preserved = { id: existing.id, enabledOperatorIds: existing.enabledOperatorIds || [], allocatedOperatorId: existing.allocatedOperatorId || null };
      Object.assign(existing, item, preserved); counts.operationsUpdated += 1;
    } else {
      state.operations.push({ ...item }); counts.operationsCreated += 1;
    }
  }

  for (const product of state.products) {
    if (product.source !== "Nomus") continue;
    product.routeIds = (product.routeIds || []).map(id => routeIds.get(id) || id);
    if (product.standardRouteId) product.standardRouteId = routeIds.get(product.standardRouteId) || product.standardRouteId;
  }
  for (const route of state.routes) if (route.source === "Nomus") route.operationIds = (route.operationIds || []).map(id => state.operations.find(op => op.source === "Nomus" && op.id === id)?.id || id);

  for (const company of state.companies || []) {
    const sectors = new Set(Array.isArray(company.sectors) ? company.sectors : []);
    for (const resource of state.resources) if (resource.companyId === company.id && resource.source === "Nomus" && resource.sector && resource.sector !== "Não definido") sectors.add(resource.sector);
    for (const operator of state.operators) for (const link of operator.links || []) if (link.companyId === company.id && link.sector && link.sector !== "Não definido") sectors.add(link.sector);
    company.sectors = [...sectors].sort((a, b) => a.localeCompare(b, "pt-BR"));
  }

  state.integrations.nomus = {
    importId: NOMUS_IMPORT.importId,
    source: NOMUS_IMPORT.source,
    generatedAt: NOMUS_IMPORT.generatedAt,
    importedAt: new Date().toISOString(),
    policy: NOMUS_IMPORT.policy,
    freshness: NOMUS_IMPORT.freshness,
    sourceStats: NOMUS_IMPORT.stats,
    appliedStats: counts,
  };
  return { changed: true, counts };
}

async function loadState(env) {
  if (!env.DB) throw new Error("Banco D1 indisponível");
  const row = await env.DB.prepare("SELECT data, version, updated_at, updated_by FROM app_state WHERE id = ?").bind("main").first();
  if (row) {
    const state = JSON.parse(row.data), users = Array.isArray(state.users) ? state.users : (state.users = []);
    let changed = false, profilesChanged = false;
    for (const managed of MANAGED_PROFILES) {
      const existing = users.find(user => String(user.email || "").toLowerCase() === managed.email);
      if (!existing) { users.push({ ...managed }); changed = true; profilesChanged = true; continue; }
      const next = { ...managed, id: existing.id || managed.id };
      for (const key of ["name", "role", "status"]) if (existing[key] !== next[key]) { existing[key] = next[key]; changed = true; profilesChanged = true; }
      if (JSON.stringify(existing.companyIds || []) !== JSON.stringify(next.companyIds)) { existing.companyIds = [...next.companyIds]; changed = true; profilesChanged = true; }
    }
    const importResult = mergeNomusImport(state);
    if (importResult.changed) changed = true;
    if (changed) {
      const nextVersion = Number(row.version) + 1, now = new Date().toISOString();
      const updated = await env.DB.prepare("UPDATE app_state SET version = ?, data = ?, updated_at = ?, updated_by = ? WHERE id = ? AND version = ?")
        .bind(nextVersion, JSON.stringify(state), now, "system-access", "main", row.version).run();
      if (updated.meta?.changes) {
        const audits = [];
        if (profilesChanged) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "system@eap", "access_profile", "user", "managed-profiles", "Perfis de acesso gerenciados sincronizados para VRA, FAM e ES.", now));
        if (importResult.changed) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "datahub@eap", "nomus_import", "integration", NOMUS_IMPORT.importId, `Estrutura ativa do Nomus aplicada: ${NOMUS_IMPORT.stats.productsSelected} produtos, ${NOMUS_IMPORT.stats.routesSelected} roteiros, ${NOMUS_IMPORT.stats.operationsSelected} operações, ${NOMUS_IMPORT.stats.resourcesSelected} recursos e ${NOMUS_IMPORT.stats.workCentersSelected} centros de trabalho.`, JSON.stringify(importResult.counts).slice(0, 5000), now));
        if (audits.length) await env.DB.batch(audits);
        return { state, version: nextVersion, updatedAt: now, updatedBy: importResult.changed ? "datahub@eap" : "system-access" };
      }
      return loadState(env);
    }
    return { state, version: row.version, updatedAt: row.updated_at, updatedBy: row.updated_by };
  }
  const now = new Date().toISOString();
  await env.DB.prepare("INSERT INTO app_state (id, version, data, updated_at, updated_by) VALUES (?, ?, ?, ?, ?)")
    .bind("main", 1, JSON.stringify(INITIAL_STATE), now, "system").run();
  await env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind("system", "system@eap", "seed", "database", "main", "Base corporativa inicial criada para VRA, FAM e ES.", now).run();
  return { state: INITIAL_STATE, version: 1, updatedAt: now, updatedBy: "system" };
}

async function authorizedProfile(env, email) {
  const { state } = await loadState(env);
  const normalized = String(email || "").trim().toLowerCase();
  return (state.users || []).find(profile => String(profile.email || "").toLowerCase() === normalized && profile.status !== "Inativo") || null;
}

async function credentialFor(env, userId) {
  return env.DB.prepare("SELECT user_id, email, password_hash, password_salt, password_iterations, failed_attempts, locked_until FROM auth_credentials WHERE user_id = ?").bind(userId).first();
}

async function currentSession(request, env) {
  const token = parseCookies(request)[SESSION_COOKIE];
  if (!token) return null;
  const tokenHash = await sha256(token);
  const row = await env.DB.prepare("SELECT token_hash, user_id, email, expires_at FROM auth_sessions WHERE token_hash = ?").bind(tokenHash).first();
  if (!row) return null;
  if (Date.parse(row.expires_at) <= Date.now()) {
    await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }
  const profile = await authorizedProfile(env, row.email);
  if (!profile) { await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").bind(tokenHash).run(); return null; }
  return { ...row, tokenHash, profile };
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
  if (pathname === "/api/auth/status" && request.method === "GET") {
    await loadState(env);
    const session = await currentSession(request, env);
    return json({ authenticated: Boolean(session), needsSetup: false, sessionExpiresAt: session?.expires_at || null, user: session ? { id: session.profile.id, email: session.profile.email, name: session.profile.name, role: session.profile.role } : null });
  }

  if (!sameOrigin(request)) return json({ error: "Origem da solicitação não autorizada." }, 403);

  if ((pathname === "/api/auth/setup" || pathname === "/api/auth/login") && request.method === "POST") {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase(), profile = await authorizedProfile(env, email);
    if (!profile) return json({ error: "Usuário ou senha inválidos." }, 401);
    const credential = await credentialFor(env, profile.id);
    if (!credential) {
      if (!validPassword(body.password)) return json({ error: "A senha deve ter entre 10 e 128 caracteres." }, 400);
      const expected = INVITE_HASHES[email], received = typeof body.invite === "string" ? await sha256Hex(body.invite) : "";
      if (!expected || received !== expected) return json({ error: "Convite de primeiro acesso inválido ou ausente." }, 403);
      const salt = new Uint8Array(18); crypto.getRandomValues(salt);
      const hash = await passwordHash(body.password, salt), now = new Date().toISOString();
      const inserted = await env.DB.prepare("INSERT OR IGNORE INTO auth_credentials (user_id, email, password_hash, password_salt, password_iterations, failed_attempts, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?)")
        .bind(profile.id, email, bytesToBase64(hash), bytesToBase64(salt), PASSWORD_ITERATIONS, now, now).run();
      if (!inserted.meta?.changes) return json({ error: "A credencial já foi configurada. Entre com sua senha." }, 409);
      const session = await createSession(request, env, profile);
      await auditAuth(env, profile, "auth_setup", "Credencial EAP ativada por convite e sessão iniciada.");
      return json({ ok: true, user: { name: profile.name, email, role: profile.role }, expiresAt: session.expiresAt }, 200, { "set-cookie": session.cookie });
    }
    if (credential.locked_until && Date.parse(credential.locked_until) > Date.now()) return json({ error: "Acesso temporariamente bloqueado. Tente novamente em alguns minutos." }, 429);
    const candidate = validPassword(body.password) ? await passwordHash(body.password, base64ToBytes(credential.password_salt), Number(credential.password_iterations)) : new Uint8Array(32);
    const accepted = safeEqual(candidate, base64ToBytes(credential.password_hash));
    if (!accepted) {
      const failures = Number(credential.failed_attempts || 0) + 1;
      const lockedUntil = failures >= 5 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null;
      await env.DB.prepare("UPDATE auth_credentials SET failed_attempts = ?, locked_until = ?, updated_at = ? WHERE user_id = ?")
        .bind(failures >= 5 ? 0 : failures, lockedUntil, new Date().toISOString(), profile.id).run();
      return json({ error: lockedUntil ? "Acesso bloqueado por 15 minutos após tentativas inválidas." : "Usuário ou senha inválidos." }, lockedUntil ? 429 : 401);
    }
    const now = new Date().toISOString();
    await env.DB.prepare("UPDATE auth_credentials SET failed_attempts = 0, locked_until = NULL, last_login_at = ?, updated_at = ? WHERE user_id = ?")
      .bind(now, now, profile.id).run();
    const session = await createSession(request, env, profile);
    await auditAuth(env, profile, "login", "Login realizado no EAP – Capacidade Produtiva.");
    return json({ ok: true, user: { name: profile.name, email, role: profile.role }, expiresAt: session.expiresAt }, 200, { "set-cookie": session.cookie });
  }

  if (pathname === "/api/auth/logout" && request.method === "POST") {
    const session = await currentSession(request, env);
    if (session) await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").bind(session.tokenHash).run();
    if (session) await auditAuth(env, session.profile, "logout", "Sessão EAP encerrada pelo usuário.");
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
  const session = await currentSession(request, env);
  if (!session) return json({ error: "Sessão EAP ausente ou expirada.", code: "AUTH_REQUIRED" }, 401);
  const profile = session.profile, user = { id: profile.id, email: profile.email, name: profile.name };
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
