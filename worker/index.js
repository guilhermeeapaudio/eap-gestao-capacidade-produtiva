const RELEASE = __EAP_RELEASE__;
const HTML = __EAP_HTML__;
const CSS = __EAP_CSS__;
const FLOW_JS = __EAP_FLOW_JS__;
const REPORTS_JS = __EAP_REPORTS_JS__;
const EXCEL_JS = __EAP_EXCEL_JS__;
const TWIN_JS = __EAP_TWIN_JS__;
const CLIENT_JS = __EAP_JS__;
const MANIFEST = __EAP_MANIFEST__;
const SERVICE_WORKER = __EAP_SERVICE_WORKER__;
const APP_ICON_32 = Uint8Array.from(atob(__EAP_APP_ICON_32__), char => char.charCodeAt(0));
const APP_ICON_64 = Uint8Array.from(atob(__EAP_APP_ICON_64__), char => char.charCodeAt(0));
const APP_ICON_192 = Uint8Array.from(atob(__EAP_APP_ICON_192__), char => char.charCodeAt(0));
const APP_ICON_512 = Uint8Array.from(atob(__EAP_APP_ICON_512__), char => char.charCodeAt(0));
const SYSTEM_ICON = Uint8Array.from(atob(__EAP_SYSTEM_ICON__), char => char.charCodeAt(0));
const LOGIN_COSMIC_WAVES = Uint8Array.from(atob(__EAP_LOGIN_COSMIC_WAVES__), char => char.charCodeAt(0));
const OFFLINE_HTML = __EAP_OFFLINE_HTML__;
const INITIAL_STATE = __EAP_SEED__;
const NOMUS_IMPORT = __EAP_NOMUS_IMPORT__;
const NOMUS_CONSISTENCY_POLICY = __EAP_NOMUS_CONSISTENCY__;

const SESSION_COOKIE = "eap_session";
const SESSION_SECONDS = 60 * 60 * 8;
// Cloudflare Workers currently rejects PBKDF2 requests above 100,000
// iterations. Keep the stored work factor explicit so every credential is
// verified with the same compatible value used during creation.
const PASSWORD_ITERATIONS = 100000;
const OPERATOR_POLICY_ID = "operadores-es-vra-fam-operador-v1";
const PRODUCT_POLICY_ID = "produtos-fabricados-es-vra-fam-v3";
const ROUTE_POLICY_ID = "roteiros-ativos-completos-compativeis-v1";
const RESOURCE_POLICY_ID = "recursos-oficiais-descricoes-validadas-2026-12-11-v5";
const CANION_POLICY_ID = "escopo-recursos-rejeitados-eliminados-2026-12-11-v9";
const COMPONENT_PRODUCT_POLICY_ID = "cadastros-produtos-finais-semiacabados-2026-12-12-v3";
const TARGET_RESET_POLICY_ID = "metas-pendentes-2026-12-09-v1";
const ACCESS_POLICY_ID = "controle-acesso-historico-centralizado-v3";
const SKILL_SCALE_POLICY_ID = "matriz-habilidades-produto-operacao-operador-1a5-v2";
const TICKET_POLICY_ID = "chamados-retirados-integracao-externa-v1";
const TICKET_ADMIN_EMAIL = "guilhermeeap.audio@gmail.com";
const TICKET_ADMIN_NAME = "Guilherme Muniz";
const TICKET_MANAGER_EMAILS = new Set([TICKET_ADMIN_EMAIL, "jessica@estranhoaudioparts.com.br"]);
const TICKET_RESPONSIBLE_SECTOR = "PCP/Sistema";
const EAP_OPERATIONAL_COMPANIES = new Set(["es", "vra", "fam"]);
const LEGACY_SEED_OPERATOR_IDS = new Set(["op-joao","op-jonathan","op-jailton","op-assis","op-maria","op-leidiane","op-roberto","op-lucas","op-leonardo","op-emerson"]);
const LEGACY_SEED_RESOURCE_IDS = new Set(["res-bancada","res-ident","res-acab","res-prep","res-kit","res-montmag","res-magnet","res-teste"]);
const CANION_CONFIRMED_CODES = new Set(["BPNLPP15100", "RPA624R", "L5V-1038R"]);
const CANION_MODEL_MARKERS = ["PP1570", "PP18120", "PP1585", "PP15100", "PP15120", "CN15100", "CN1585", "CN1580"];
const EXPLICIT_REMOVED_RESOURCE_NAMES = new Set([
  "MONTADOR DO REPARO 03",
  "Inspetor 01",
  "Inspetor 02",
  "Inspetor 03",
  "Inspetor 04",
  "IMP3D-01",
  "IMP3D-02",
  "IMP3D-03",
  "IMP3D-04",
].map(normalizedKey));
// Descrições consolidadas a partir do cadastro Nomus e do layout fabril validado.
// O código permanece como a identificação oficial; este catálogo fornece o nome
// por extenso sem transformar operações do roteiro em uma descrição do recurso.
const RESOURCE_OFFICIAL_DESCRIPTION_CATALOG = new Map(Object.entries({
  "BCA-01":"Bancada de Apoio 01",
  "BCA-02":"Bancada de Apoio 02",
  "BAP-01":"Bancada de Apoio 01",
  "BAP-02":"Bancada de Apoio 02",
  "BCD-01":"Bancada de Limpeza",
  "BCL-01":"Bancada de Luz",
  "BMD-01":"Bancada de Montagem de Driver",
  "BEM-01":"Bancada de Embalagem",
  "QC-01":"Teste de Controle de Qualidade 01",
  "QC-02":"Teste de Controle de Qualidade 02",
  "QC-03":"Controle de Qualidade 03",
  "LGL-01":"Laser de Gravação de Lote",
  "MGT-01":"Magnetizadora",
  "GLI-01":"Aplicador de Cola — Ímã e Arruela",
  "GLD-01":"Aplicador de Cola — Plug e T-Yoke",
  "CBT-01":"Câmara de Teste Climático 01",
  "FAQ-01":"Máquina de Arquear",
  "SEL-01":"Seladora",
  "MUL-01":"Multímetro",
  "GLR-02":"Router glue dispenser (capa)",
  "LGR-01":"Laser de gravação",
  "APO-03":"Bancada de apoio - 03",
  "REV-02":"Bancada de revisão (membrana)",
  "SUV-01":"Estufa UV",
  "GLT-03":"Thermal paste dispenser (coroa)",
  "CAB-01":"Cabine de teste",
  "GLM-01":"Glue dispenser (membrana)",
  "RET-01":"Bancada de retrabalho (furos)",
  "PTE-01":"Prensa térmica (unir membrana + frame + alumínio)",
  "QCR-02":"QC - 02",
  "QCD-02":"QC - 02",
  "SOL-01":"Bancada de solda",
  "MON-01":"Bancada de montagem de driver",
  "GLR-01":"Router glue dispenser (alumínio + frame)",
  "MAG-01":"Magnetizadora",
  "APO-01":"Bancada de apoio - 01",
  "QCD-01":"QC - 01",
  "FLU-01":"Fluid iron dispenser",
  "GLT-01":"Glue dispenser (t-yoke + plug)",
  "ARQ-01":"Máquina de arquear LM-PKM",
  "GLT-02":"Glue dispenser (imã + t-yoke + arruela)",
  "LLI-01":"Laser desgaste da bobina",
  "EMB-01":"Bancada de embalagem",
  "FTG-01":"Dispensador de fita gomada Fx-800",
  "FTA-01":"Seladora semi-automática FXJ4030",
  "ILH-01":"Máquina de ilhos",
  "CLD-01":"Calandra",
  "PTM-01":"Prensa térmica (molde de membrana)",
  "LSC-01":"Laser de corte",
  "REV-01":"Bancada de revisão (membrana)",
  "APO-02":"Bancada de apoio - 02",
  "BCB-01":"Bancada de colagem do berilio",
  "EMB-02":"Bancada de embalagem",
  "LGR-02":"Laser de gravação",
  "EVA-01":"Maquina p/ corte de eva",
  "CLP-01":"Máquina de crimpagem",
  "SOL-02":"Bancada de solda",
  "BDI-01":"Bancada de inspeção",
  "BDI-02":"Bancada de inspeção",
  "BDI-05":"Bancada de inspeção",
  "DFG-01":"Dispensador de fita gomada Fx-800",
  "LSF-01":"Laser de furação",
  "BCM-02":"Bancada de membrana",
  "GDM-01":"Glue dispenser (membrana)",
  "BCM-01":"Bancada de membrana",
  "GDA-01":"Glue dispenser (membrana colada + alumínio)",
  "GDF-01":"Glue dispenser (frame)",
  "PRF-01":"Prensa de união (frame com membrana)",
  "SLD-01":"Bancada de solda",
  "QCR-01":"Teste de QC reparo",
  "LGV-01":"Laser de gravação",
  "GDP-01":"Glue dispenser (placa de solda)",
  "BCE-01":"Bancada de embalagem",
  "BCE-02":"Bancada de embalagem",
  "FGM-01":"Dispensador de fita gomada Fx-800",
  "GLD-02":"Glue dispenser",
  "LXD-01":"Máquina de lixar",
  "ACB-01":"Máquina de acabamento",
  "BVD-01":"Bancada de revisão de tampa",
  "BDI-03":"Bancada de inspeção",
  "BDI-04":"Bancada de inspeção"
}).map(([key, value]) => [normalizedKey(key), value]));
const ALL_PERMISSION_IDS = ["manage_users","manage_admins","manage_operations","edit_records","inactivate_records","delete_records","archive_records","restore_records","reactivate_records","approve_reallocation","manage_settings","view_own_history","view_audit_all","export_audit","backup_restore","view_all_companies"];
const ALL_MODULE_IDS = ["dashboard","structure","companies","products","resources","operators","trees","operations","skills","capacity","balance","planning","studies","simulator","digitalTwin","bottlenecks","reports","pop","settings"];
const ROLE_PERMISSIONS = {
  "Direção": ALL_PERMISSION_IDS,
  "Administrador geral": ALL_PERMISSION_IDS,
  "Gerente Geral": ["manage_operations","approve_reallocation","manage_settings","view_own_history","view_audit_all","backup_restore","view_all_companies"],
  "Gestor empresarial": ["manage_operations","approve_reallocation","manage_settings","view_own_history","view_audit_all","view_all_companies"],
  "Gestor de produção": ["manage_operations","approve_reallocation","view_own_history","view_audit_all","view_all_companies"],
  "Assistente administrativo": ["manage_operations","view_own_history","view_all_companies"],
  "T.I": ["manage_operations","manage_settings","view_own_history","view_audit_all","backup_restore","view_all_companies"],
  "Consulta": ["view_own_history","view_all_companies"],
};
function groupIdForRole(role){return "group-"+normalizedKey(role).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
function defaultAccessGroups(){return Object.entries(ROLE_PERMISSIONS).map(([name,permissionIds],index)=>({id:groupIdForRole(name),name,description:index<2?"Administração e governança completa do EAP.":`Modelo de acesso baseado nas responsabilidades de ${name}.`,permissionIds:[...permissionIds],moduleIds:[...ALL_MODULE_IDS],companyIds:["vra","fam","es"],status:"Ativo",system:true}));}
const MANAGED_PROFILES = [
  { id: "owner", email: "jessica@estranhoaudioparts.com.br", name: "Jessica Rodrigues", role: "Direção", companyIds: ["vra", "fam", "es"], status: "Ativo", isOwner: true, permissionIds: ALL_PERMISSION_IDS },
  { id: "user-guilherme", email: "guilhermeeap.audio@gmail.com", name: "Guilherme Muniz", role: "Administrador geral", companyIds: ["vra", "fam", "es"], status: "Ativo", isSystemAdmin: true, permissionIds: ALL_PERMISSION_IDS },
  { id: "user-carla", email: "carla@estranhoaudioparts.com.br", name: "Carla Santana", role: "Gerente Geral", companyIds: ["vra", "fam", "es"], status: "Ativo", permissionIds: ROLE_PERMISSIONS["Gerente Geral"] },
  { id: "user-luciano", email: "lucianoeapalmoxarifado@gmail.com", name: "Luciano Jefferson", role: "Assistente administrativo", companyIds: ["vra", "fam", "es"], status: "Ativo", permissionIds: ROLE_PERMISSIONS["Assistente administrativo"] },
  { id: "user-igor", email: "igor@chamactive.com", name: "Igor Pierre", role: "T.I", companyIds: ["vra", "fam", "es"], status: "Ativo", permissionIds: ROLE_PERMISSIONS["T.I"] },
];
const INVITE_HASHES = {
  "jessica@estranhoaudioparts.com.br": "a6cd5408dd6eb65bf299f55267cb67e80bee9a80310342e4c7263b508400e52a",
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

function permissionIdsFor(profile) {
  if (!profile) return [];
  if (profile.isOwner) return [...ALL_PERMISSION_IDS];
  const configured = Array.isArray(profile.permissionIds) ? profile.permissionIds : ROLE_PERMISSIONS[profile.role] || [];
  return [...new Set(configured)].filter(id => ALL_PERMISSION_IDS.includes(id));
}

function hasPermission(profile, permissionId) {
  return permissionIdsFor(profile).includes(permissionId);
}

function userComparable(profile, includeAppearance = true) {
  if (!profile || typeof profile !== "object") return profile;
  const copy = { ...profile };
  if (!includeAppearance) delete copy.appearance;
  return copy;
}

function sameUsers(first, second, includeAppearance = true) {
  const normalize = rows => (Array.isArray(rows) ? rows : []).map(row => userComparable(row, includeAppearance)).sort((a,b) => String(a.id || a.email).localeCompare(String(b.id || b.email)));
  return JSON.stringify(normalize(first)) === JSON.stringify(normalize(second));
}

function sameUsersExcept(first, second, excludedFields = []) {
  const normalize = rows => (Array.isArray(rows) ? rows : []).map(row => {
    const copy = { ...row };
    for (const field of excludedFields) delete copy[field];
    return copy;
  }).sort((a,b) => String(a.id || a.email).localeCompare(String(b.id || b.email)));
  return JSON.stringify(normalize(first)) === JSON.stringify(normalize(second));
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
    existing ||= state.products.find(row => row.source !== "Nomus" && normalizedKey(row.code) === normalizedKey(item.code));
    if (existing) {
      const preserved = { id: existing.id, companyId: item.companyId || existing.companyId, demandDaily: Number(existing.demandDaily || 0), demandWeekly: Number(existing.demandWeekly || 0), demandMonthly: Number(existing.demandMonthly || 0), semiFinishedIds: existing.semiFinishedIds || [] };
      Object.assign(existing, item, preserved);
      productIds.set(item.id, existing.id); counts.productsUpdated += 1;
    } else {
      state.products.push({ ...item }); productIds.set(item.id, item.id); counts.productsCreated += 1;
    }
  }

  for (const item of incoming.products || []) {
    const product = state.products.find(row => row.id === (productIds.get(item.id) || item.id));
    if (!product) continue;
    const linkedIds = (item.semiFinishedIds || []).map(id => productIds.get(id) || id);
    product.semiFinishedIds = [...new Set([...(product.semiFinishedIds || []), ...linkedIds])];
    const existingDependencies = product.manufacturingDependencies || [];
    const incomingDependencies = (item.manufacturingDependencies || []).map(dependency => ({ ...dependency, productId: productIds.get(dependency.productId) || dependency.productId }));
    product.manufacturingDependencies = [...new Map([...existingDependencies, ...incomingDependencies].map(dependency => [dependency.productId, dependency])).values()];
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

function sameJson(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function isInactiveStatus(value) {
  return ["inativo", "inativa"].includes(normalizedKey(value));
}

function applyConsistencyPolicy(state) {
  if (!NOMUS_CONSISTENCY_POLICY?.policyId) return { changed: false, initial: false, summary: null };
  state.integrations ||= {};
  const beforePolicy = state.integrations.consistencyPolicy;
  const inactive = NOMUS_CONSISTENCY_POLICY.inactiveSourceIds || {};
  const sets = Object.fromEntries(Object.entries(inactive).map(([key, values]) => [key, new Set((values || []).map(String))]));
  let changed = false;
  const retiredCounts = { products: 0, routes: 0, resources: 0, workCenters: 0, activities: 0, operators: 0 };

  const retire = (collection, setKey, status = "Inativo") => {
    const blocked = sets[setKey] || new Set();
    for (const item of state[collection] || []) {
      if (item.source !== "Nomus" || !blocked.has(String(item.sourceId))) continue;
      retiredCounts[setKey] += 1;
      if (item.status !== status) { item.status = status; changed = true; }
      if (item.sourceStatus !== "Inativo") { item.sourceStatus = "Inativo"; changed = true; }
      if (item.activeInAnalysis !== false) { item.activeInAnalysis = false; changed = true; }
      if (setKey === "routes") {
        if (item.isStandard !== false) { item.isStandard = false; changed = true; }
        if (item.isCapacityRoute !== false) { item.isCapacityRoute = false; changed = true; }
      }
      if (setKey === "operators") {
        if (item.isOperational !== false) { item.isOperational = false; changed = true; }
        if (item.operationalStatus !== "Inativo") { item.operationalStatus = "Inativo"; changed = true; }
        if (item.operationalReason !== "Funcionário inativo no Nomus; histórico preservado") { item.operationalReason = "Funcionário inativo no Nomus; histórico preservado"; changed = true; }
        for (const link of item.links || []) if (link.status !== "Inativo") { link.status = "Inativo"; changed = true; }
      }
    }
  };

  retire("products", "products");
  retire("routes", "routes");
  retire("resources", "resources");
  retire("workCenters", "workCenters");
  retire("activities", "activities");
  retire("operators", "operators");

  const activeSourceIds = {
    products: new Set((NOMUS_IMPORT.data?.products || []).filter(item => !isInactiveStatus(item.status)).map(item => String(item.sourceId))),
    routes: new Set((NOMUS_IMPORT.data?.routes || []).filter(item => !isInactiveStatus(item.status)).map(item => String(item.sourceId))),
    resources: new Set((NOMUS_IMPORT.data?.resources || []).filter(item => !isInactiveStatus(item.status)).map(item => String(item.sourceId))),
    workCenters: new Set((NOMUS_IMPORT.data?.workCenters || []).filter(item => !isInactiveStatus(item.status)).map(item => String(item.sourceId))),
  };
  const reactivate = (collection, setKey) => {
    for (const item of state[collection] || []) {
      if (item.source !== "Nomus" || !activeSourceIds[setKey]?.has(String(item.sourceId))) continue;
      if (sets[setKey]?.has(String(item.sourceId))) continue;
      if (item.eapExcluded === true) continue;
      if (item.sourceStatus === "Inativo") { item.sourceStatus = "Ativo"; changed = true; }
      if (item.activeInAnalysis === false) { item.activeInAnalysis = true; changed = true; }
    }
  };
  reactivate("products", "products");
  reactivate("routes", "routes");
  reactivate("resources", "resources");
  reactivate("workCenters", "workCenters");

  let retiredLegacyRoutes = 0;
  const officialProductIds = new Set((state.products || []).filter(item => item.source === "Nomus").map(item => item.id));
  const officialRoutesByProduct = new Set((state.routes || []).filter(item => item.source === "Nomus").map(item => item.productId));
  for (const route of state.routes || []) {
    if (route.source === "Nomus" || !officialProductIds.has(route.productId) || !officialRoutesByProduct.has(route.productId)) continue;
    retiredLegacyRoutes += 1;
    if (route.status !== "Inativo") { route.status = "Inativo"; changed = true; }
    if (route.activeInAnalysis !== false) { route.activeInAnalysis = false; changed = true; }
    if (route.isStandard !== false) { route.isStandard = false; changed = true; }
    if (route.isCapacityRoute !== false) { route.isCapacityRoute = false; changed = true; }
    if (route.sourceStatus !== "Substituído pelo DataHub") { route.sourceStatus = "Substituído pelo DataHub"; changed = true; }
  }

  const products = new Map((state.products || []).map(item => [item.id, item]));
  const routes = new Map((state.routes || []).map(item => [item.id, item]));
  const resources = new Map((state.resources || []).map(item => [item.id, item]));
  const workCenters = new Map((state.workCenters || []).map(item => [item.id, item]));
  let normalizedProductionRows = 0;
  for (const row of state.production || []) {
    const product = products.get(row.productId);
    if (!product || row.companyId === product.companyId) continue;
    row.companyId = product.companyId;
    normalizedProductionRows += 1;
    changed = true;
  }
  const operationIssues = { inactiveParent: 0, missingActiveResource: 0, missingActiveWorkCenter: 0, zeroCycle: 0, active: 0 };

  for (const operation of state.operations || []) {
    const product = products.get(operation.productId), route = routes.get(operation.routeId);
    const resource = operation.resourceId ? resources.get(operation.resourceId) : null;
    const workCenter = operation.workCenterId ? workCenters.get(operation.workCenterId) : null;
    const inactiveParent = !product || !route || isInactiveStatus(product.status) || isInactiveStatus(route.status) || product.activeInAnalysis === false || route.activeInAnalysis === false;
    const missingResource = !resource || isInactiveStatus(resource.status) || resource.activeInAnalysis === false;
    const missingWorkCenter = !workCenter || isInactiveStatus(workCenter.status) || workCenter.activeInAnalysis === false;
    const zeroCycle = !(Number(operation.seconds) > 0);
    let nextStatus = "Ativa", nextCapacity = true, reason = "";
    if (inactiveParent) {
      nextStatus = "Inativa"; nextCapacity = false; reason = "Auditoria EAP: produto ou roteiro inativo no Nomus"; operationIssues.inactiveParent += 1;
    } else if (missingResource || missingWorkCenter || zeroCycle) {
      nextStatus = "Tempo a validar"; nextCapacity = false;
      const reasons = [];
      if (missingResource) { reasons.push("recurso ativo ausente"); operationIssues.missingActiveResource += 1; }
      if (missingWorkCenter) { reasons.push("centro de trabalho ativo ausente"); operationIssues.missingActiveWorkCenter += 1; }
      if (zeroCycle) { reasons.push("tempo de ciclo ausente"); operationIssues.zeroCycle += 1; }
      reason = "Auditoria EAP: " + reasons.join(", ");
    } else {
      operationIssues.active += 1;
    }
    if (nextStatus !== "Ativa" || String(operation.operationalReason || "").startsWith("Auditoria EAP:")) {
      if (operation.status !== nextStatus) { operation.status = nextStatus; changed = true; }
      if (operation.isCapacityOperation !== nextCapacity) { operation.isCapacityOperation = nextCapacity; changed = true; }
      if (reason && operation.operationalReason !== reason) { operation.operationalReason = reason; changed = true; }
      if (!reason && operation.operationalReason) { delete operation.operationalReason; changed = true; }
    }
  }

  const summary = {
    policyId: NOMUS_CONSISTENCY_POLICY.policyId,
    generatedAt: NOMUS_CONSISTENCY_POLICY.generatedAt,
    rule: NOMUS_CONSISTENCY_POLICY.rule,
    retiredCounts,
    operationIssues,
    retiredLegacyRoutes,
    normalizedProductionRows,
    sourceFreshness: NOMUS_CONSISTENCY_POLICY.freshness,
  };
  if (!beforePolicy || !sameJson({ ...beforePolicy, appliedAt: undefined }, { ...summary, appliedAt: undefined })) {
    state.integrations.consistencyPolicy = { ...summary, appliedAt: new Date().toISOString() };
    changed = true;
  }
  return { changed, summary, initial: beforePolicy?.policyId !== NOMUS_CONSISTENCY_POLICY.policyId };
}

function applyOperatorPolicy(state) {
  state.integrations ||= {};
  const operators = Array.isArray(state.operators) ? state.operators : (state.operators = []);
  const beforePolicy = state.integrations.operatorPolicy;
  let changed = false, standardized = 0, deactivated = 0, outsideLinks = 0, duplicateCodes = 0;
  const seenCodes = new Map();

  for (const operator of operators) {
    if (operator.role !== "OPERADOR") { operator.role = "OPERADOR"; changed = true; standardized += 1; }
    const code = normalizedKey(operator.code);
    const duplicateCanonical = code ? seenCodes.get(code) : null;
    const links = Array.isArray(operator.links) ? operator.links : (operator.links = []);
    let hasOperationalLink = false;
    for (const link of links) {
      const companyId = normalizedKey(link.companyId);
      const allowed = EAP_OPERATIONAL_COMPANIES.has(companyId);
      const manuallyInactive = operator.manualOperationalStatus === "Inativo";
      const linkOperational = allowed && !manuallyInactive;
      if (link.operational !== linkOperational) { link.operational = linkOperational; changed = true; }
      if (linkOperational && link.status !== "Inativo") hasOperationalLink = true;
      if (!allowed) outsideLinks += 1;
    }
    const legacySeed = LEGACY_SEED_OPERATOR_IDS.has(operator.id) && operator.source !== "Nomus";
    const nextOperational = hasOperationalLink && !isInactiveStatus(operator.status) && operator.activeInAnalysis !== false && !duplicateCanonical && !legacySeed;
    if (operator.isOperational !== nextOperational) { operator.isOperational = nextOperational; changed = true; }
    const nextOperationalStatus = nextOperational ? "Ativo" : "Inativo";
    if (operator.operationalStatus !== nextOperationalStatus) { operator.operationalStatus = nextOperationalStatus; changed = true; }
    if (!nextOperational) {
      deactivated += 1;
      const reason = operator.manualOperationalStatus === "Inativo" ? "Inativado manualmente no EAP; histórico preservado" : legacySeed ? "Cadastro legado preservado somente para histórico" : "Sem vínculo ativo em ES, VRA ou FAM";
      if (operator.operationalReason !== reason) { operator.operationalReason = reason; changed = true; }
    } else if (operator.operationalReason) {
      delete operator.operationalReason; changed = true;
    }
    if (duplicateCanonical) {
      duplicateCodes += 1;
      const canonical = duplicateCanonical;
      if (operator.isOperational) { operator.isOperational = false; operator.operationalStatus = "Inativo"; changed = true; }
      if (operator.mergedInto !== canonical.id) { operator.mergedInto = canonical.id; changed = true; }
      if (operator.operationalReason !== "Cadastro duplicado preservado para rastreabilidade") { operator.operationalReason = "Cadastro duplicado preservado para rastreabilidade"; changed = true; }
      for (const operation of state.operations || []) {
        if (operation.allocatedOperatorId === operator.id) { operation.allocatedOperatorId = canonical.id; changed = true; }
        if (Array.isArray(operation.enabledOperatorIds) && operation.enabledOperatorIds.includes(operator.id)) {
          operation.enabledOperatorIds = [...new Set(operation.enabledOperatorIds.map(id => id === operator.id ? canonical.id : id))]; changed = true;
        }
      }
      for (const skill of state.skills || []) if (skill.operatorId === operator.id) { skill.operatorId = canonical.id; changed = true; }
      for (const scenario of state.scenarios || []) for (const assignment of scenario.assignments || []) if (assignment.operatorId === operator.id) { assignment.operatorId = canonical.id; changed = true; }
    } else if (code) {
      seenCodes.set(code, operator);
    }
  }

  if (Array.isArray(state.skills)) {
    const uniqueSkills = new Map();
    for (const skill of state.skills) {
      const key = skill.operatorId + ":" + skill.operationId;
      const current = uniqueSkills.get(key);
      if (!current || Number(skill.level || 0) > Number(current.level || 0)) uniqueSkills.set(key, skill);
    }
    if (uniqueSkills.size !== state.skills.length) { state.skills = [...uniqueSkills.values()]; changed = true; }
  }
  for (const scenario of state.scenarios || []) {
    const assignments = new Map();
    for (const assignment of scenario.assignments || []) {
      const current = assignments.get(assignment.operatorId) || { operatorId: assignment.operatorId, operationIds: [] };
      current.operationIds = [...new Set([...current.operationIds, ...(assignment.operationIds || [])])];
      assignments.set(assignment.operatorId, current);
    }
    const next = [...assignments.values()];
    if (!sameJson(next, scenario.assignments || [])) { scenario.assignments = next; changed = true; }
  }

  const summary = {
    policyId: OPERATOR_POLICY_ID,
    activeOperators: operators.filter(operator => operator.isOperational).length,
    preservedInactiveOperators: operators.filter(operator => !operator.isOperational).length,
    standardizedRoles: operators.filter(operator => operator.role === "OPERADOR").length,
    outsideCompanyLinks: outsideLinks,
    duplicateCodes,
  };
  if (!beforePolicy || !sameJson({ ...beforePolicy, appliedAt: undefined }, { ...summary, appliedAt: undefined })) {
    state.integrations.operatorPolicy = { ...summary, appliedAt: new Date().toISOString() }; changed = true;
  }
  return { changed, summary, initial: beforePolicy?.policyId !== OPERATOR_POLICY_ID, standardized, deactivated };
}

function applySkillScalePolicy(state) {
  state.integrations ||= {};
  state.skills ||= [];
  const beforePolicy=state.integrations.skillMatrixPolicy,initial=beforePolicy?.policyId!==SKILL_SCALE_POLICY_ID,operationById=new Map((state.operations||[]).map(operation=>[operation.id,operation]));
  let changed=false,migrated=0,linked=0;
  for(const skill of state.skills){
    const previous=Number(skill.level||0);let next=Math.max(1,Math.min(5,previous||1));
    if(initial&&Number(skill.scaleVersion||0)<2){next=previous>=4?5:previous===3?4:Math.max(1,Math.min(2,previous||1));migrated+=1;}
    if(skill.level!==next){skill.level=next;changed=true;}
    const productId=operationById.get(skill.operationId)?.productId;
    if(productId&&skill.productId!==productId){skill.productId=productId;linked+=1;changed=true;}
    if(skill.scaleVersion!==2){skill.scaleVersion=2;changed=true;}
  }
  const summary={policyId:SKILL_SCALE_POLICY_ID,scale:{1:"Inicial",2:"Básico",3:"Intermediário",4:"Avançado",5:"Especialista"},relationship:"Produto → Operação → Operador",records:state.skills.length,migrated,linked,qualificationThreshold:2,appliedAt:beforePolicy?.appliedAt||new Date().toISOString()};
  if(!beforePolicy||!sameJson(beforePolicy,summary)){state.integrations.skillMatrixPolicy=summary;changed=true;}
  return {changed,initial,summary};
}

function validateProductiveRoute(state, route) {
  const issues = [], products = new Map((state.products || []).map(item => [item.id, item]));
  const resources = new Map((state.resources || []).map(item => [item.id, item]));
  const workCenters = new Map((state.workCenters || []).map(item => [item.id, item]));
  const product = products.get(route?.productId);
  if (!route) return { valid:false, issues:["Roteiro inexistente"], operations:[] };
  if (!['ativo','ativa'].includes(normalizedKey(route.status)) || route.activeInAnalysis === false) issues.push("Roteiro inativo");
  if (!product || !['ativo','ativa'].includes(normalizedKey(product.status)) || product.activeInAnalysis === false) issues.push("Produto inexistente ou inativo");
  const operations = (state.operations || []).filter(operation => operation.routeId === route.id && ['ativo','ativa'].includes(normalizedKey(operation.status)) && operation.isCapacityOperation !== false).sort((a,b)=>Number(a.sequence||0)-Number(b.sequence||0));
  if (!operations.length) issues.push("Roteiro sem operações ativas");
  for (const operation of operations) {
    if (operation.productId !== route.productId) { issues.push("Operação incompatível com o produto"); continue; }
    if (!String(operation.name || "").trim() || !(Number(operation.sequence) > 0) || !(Number(operation.seconds) > 0)) { issues.push("Operação sem sequência, descrição ou tempo válido"); continue; }
    const resource = resources.get(operation.resourceId), workCenter = workCenters.get(operation.workCenterId);
    if (!resource || isInactiveStatus(resource.status) || resource.activeInAnalysis === false) issues.push("Operação sem recurso produtivo ativo");
    if (!workCenter || isInactiveStatus(workCenter.status) || workCenter.activeInAnalysis === false) issues.push("Operação sem centro de trabalho ativo");
  }
  return { valid:issues.length === 0, issues:[...new Set(issues)], operations };
}

function validProductiveRoutes(state, productId = null) {
  return (state.routes || []).filter(route => (productId == null || route.productId === productId) && validateProductiveRoute(state, route).valid);
}

function applyProductPolicy(state) {
  state.integrations ||= {};
  const beforePolicy = state.integrations.productPolicy;
  const beforeRoutePolicy = state.integrations.routePolicy;
  const routes = Array.isArray(state.routes) ? state.routes : [];
  const activeRoutesByProduct = new Map(), activeOperationsByRoute = new Map();
  for (const route of routes) {
    const validation = validateProductiveRoute(state, route);
    if (!validation.valid) continue;
    if (!activeRoutesByProduct.has(route.productId)) activeRoutesByProduct.set(route.productId, []);
    activeRoutesByProduct.get(route.productId).push(route);
    activeOperationsByRoute.set(route.id, validation.operations);
  }

  let changed = false, eligible = 0, review = 0, excluded = 0, outsideCompanyProducts = 0;
  for (const product of state.products || []) {
    const productRoutes = activeRoutesByProduct.get(product.id) || [];
    const operationCount = productRoutes.reduce((sum, route) => sum + (activeOperationsByRoute.get(route.id) || []).length, 0);
    const companyAllowed = EAP_OPERATIONAL_COMPANIES.has(normalizedKey(product.companyId));
    const classified = ["acabado", "semiacabado"].includes(normalizedKey(product.type));
    const active = !isInactiveStatus(product.status) && product.activeInAnalysis !== false;
    const isManufactured = companyAllowed && active && classified && productRoutes.length > 0 && operationCount > 0;
    const eligibility = isManufactured ? "Elegível" : companyAllowed && active && classified && productRoutes.length > 0 ? "Revisão" : "Não elegível";
    const reason = isManufactured ? "Produto fabricado com roteiro e operações ativas" :
      !companyAllowed ? "Empresa fora do escopo operacional ES, VRA e FAM" :
      !active ? "Produto inativo" :
      !classified ? "Classificação diferente de acabado ou semiacabado" :
      !productRoutes.length ? "Sem roteiro produtivo ativo, completo e compatível" : "Roteiro ativo sem operações válidas";
    if (product.isManufactured !== isManufactured) { product.isManufactured = isManufactured; changed = true; }
    if (product.manufacturingEligibility !== eligibility) { product.manufacturingEligibility = eligibility; changed = true; }
    if (product.manufacturingEligibilityReason !== reason) { product.manufacturingEligibilityReason = reason; changed = true; }
    if (product.manufacturingRouteCount !== productRoutes.length) { product.manufacturingRouteCount = productRoutes.length; changed = true; }
    if (product.manufacturingOperationCount !== operationCount) { product.manufacturingOperationCount = operationCount; changed = true; }
    if (!companyAllowed) outsideCompanyProducts += 1;
    if (isManufactured) eligible += 1; else if (eligibility === "Revisão") review += 1; else excluded += 1;
  }
  const summary = {
    policyId: PRODUCT_POLICY_ID,
    eligibleProducts: eligible,
    reviewProducts: review,
    excludedProducts: excluded,
    outsideCompanyProducts,
    operationalCompanies: [...EAP_OPERATIONAL_COMPANIES],
    criterion: "Produto de ES, VRA ou FAM, acabado ou semiacabado ativo, com roteiro e operação ativos",
  };
  if (!beforePolicy || !sameJson({ ...beforePolicy, appliedAt: undefined }, { ...summary, appliedAt: undefined })) {
    state.integrations.productPolicy = { ...summary, appliedAt: new Date().toISOString() }; changed = true;
  }
  const invalidRoutes=routes.map(route=>({route,validation:validateProductiveRoute(state,route)})).filter(item=>!item.validation.valid);
  const routeSummary={policyId:ROUTE_POLICY_ID,totalRoutes:routes.length,validRoutes:routes.length-invalidRoutes.length,invalidRoutes:invalidRoutes.length,reasons:invalidRoutes.reduce((acc,item)=>{for(const reason of item.validation.issues)acc[reason]=(acc[reason]||0)+1;return acc;},{}),criterion:"Roteiro ativo, vinculado ao produto correto e composto exclusivamente por operações ativas com sequência, tempo, recurso e centro de trabalho válidos"};
  if(!beforeRoutePolicy||!sameJson({...beforeRoutePolicy,appliedAt:undefined},{...routeSummary,appliedAt:undefined})){state.integrations.routePolicy={...routeSummary,appliedAt:new Date().toISOString()};changed=true;}
  return { changed, summary, initial: beforePolicy?.policyId !== PRODUCT_POLICY_ID };
}

function isConfirmedCanionProduct(product) {
  const code = String(product?.code || "").trim().toUpperCase();
  const searchable = normalizedKey([product?.code, product?.name, product?.description].filter(Boolean).join(" "));
  if (CANION_CONFIRMED_CODES.has(code)) return true;
  if (searchable.includes("canion")) return true;
  return CANION_MODEL_MARKERS.some(marker => searchable.includes(marker.toLowerCase()));
}

const RESOURCE_SCOPE_PREFIX = /^(?:CN|EC)(?:\s*[-:]|\s+)/i;
const NUMERIC_RESOURCE_NAME = /^(?=.*\d)[\d\s._/-]+$/;
function excludedResourceScope(resource, workCenters) {
  const center = workCenters.get(resource?.workCenterId);
  const prefixed = [resource?.name, resource?.sector, resource?.workCenter, center?.name]
    .some(value => RESOURCE_SCOPE_PREFIX.test(String(value || "").trim()));
  const resourceName = normalizedKey(resource?.name);
  return prefixed || NUMERIC_RESOURCE_NAME.test(String(resource?.name || "").trim()) || EXPLICIT_REMOVED_RESOURCE_NAMES.has(resourceName);
}

function applyCanionPolicy(state) {
  state.integrations ||= {};
  const beforePolicy = state.integrations.canionPolicy;
  let changed = false;
  const confirmedProducts = (state.products || []).filter(isConfirmedCanionProduct);
  const productIds = new Set(confirmedProducts.map(item => item.id));
  const routeIds = new Set((state.routes || []).filter(route => productIds.has(route.productId)).map(route => route.id));
  const workCenters = new Map((state.workCenters || []).map(center => [center.id, center]));
  const scopedCenters = (state.workCenters || []).filter(center => RESOURCE_SCOPE_PREFIX.test(String(center?.name || "").trim()));
  const scopedCenterIds = new Set(scopedCenters.map(center => center.id));
  const prefixedResources = (state.resources || []).filter(resource => scopedCenterIds.has(resource.workCenterId) || [resource?.name, resource?.sector, resource?.workCenter, workCenters.get(resource?.workCenterId)?.name].some(value => RESOURCE_SCOPE_PREFIX.test(String(value || "").trim())));
  const numericResources = (state.resources || []).filter(resource => NUMERIC_RESOURCE_NAME.test(String(resource?.name || "").trim()));
  const explicitlyRemovedResources = (state.resources || []).filter(resource => EXPLICIT_REMOVED_RESOURCE_NAMES.has(normalizedKey(resource?.name)));
  const scopedResources = [...new Map([...prefixedResources, ...numericResources, ...explicitlyRemovedResources].map(resource => [resource.id, resource])).values()];
  const scopedResourceIds = new Set(scopedResources.map(resource => resource.id));
  for (const resource of prefixedResources) if (resource.workCenterId) scopedCenterIds.add(resource.workCenterId);
  const scopedCenterNames = [...scopedCenterIds].map(id => workCenters.get(id)?.name).filter(Boolean);
  let productsExcluded = 0, routesExcluded = 0, operationsExcluded = 0;

  for (const product of confirmedProducts) {
    productsExcluded += 1;
    const reason = "Linha CANION removida do escopo operacional do EAP; histórico preservado";
    if (product.status !== "Inativo") { product.status = "Inativo"; changed = true; }
    if (product.activeInAnalysis !== false) { product.activeInAnalysis = false; changed = true; }
    if (product.isManufactured !== false) { product.isManufactured = false; changed = true; }
    if (product.eapExcluded !== true) { product.eapExcluded = true; changed = true; }
    if (product.exclusionReason !== reason) { product.exclusionReason = reason; changed = true; }
    if (Number(product.demandDaily || 0) !== 0) { product.demandDaily = 0; changed = true; }
    if (Number(product.demandWeekly || 0) !== 0) { product.demandWeekly = 0; changed = true; }
    if (Number(product.demandMonthly || 0) !== 0) { product.demandMonthly = 0; changed = true; }
  }
  for (const route of state.routes || []) {
    if (!routeIds.has(route.id)) continue;
    routesExcluded += 1;
    if (route.status !== "Inativo") { route.status = "Inativo"; changed = true; }
    if (route.activeInAnalysis !== false) { route.activeInAnalysis = false; changed = true; }
    if (route.isStandard !== false) { route.isStandard = false; changed = true; }
    if (route.isCapacityRoute !== false) { route.isCapacityRoute = false; changed = true; }
    if (route.eapExcluded !== true) { route.eapExcluded = true; changed = true; }
  }
  const removedOperations = (state.operations || []).filter(operation => scopedResourceIds.has(operation.resourceId) || scopedCenterIds.has(operation.workCenterId));
  const removedOperationIds = new Set(removedOperations.map(operation => operation.id));
  for (const operation of state.operations || []) {
    if (removedOperationIds.has(operation.id) || (!productIds.has(operation.productId) && !routeIds.has(operation.routeId))) continue;
    operationsExcluded += 1;
    if (operation.status !== "Inativa") { operation.status = "Inativa"; changed = true; }
    if (operation.isCapacityOperation !== false) { operation.isCapacityOperation = false; changed = true; }
    if (operation.eapExcluded !== true) { operation.eapExcluded = true; changed = true; }
  }

  if (removedOperations.length) {
    operationsExcluded += removedOperations.length;
    state.operations = (state.operations || []).filter(operation => !removedOperationIds.has(operation.id));
    state.skills = (state.skills || []).filter(skill => !removedOperationIds.has(skill.operationId));
    for (const route of state.routes || []) route.operationIds = (route.operationIds || []).filter(operationId => !removedOperationIds.has(operationId));
    for (const scenario of state.scenarios || []) {
      scenario.assignments = (scenario.assignments || []).map(assignment => ({ ...assignment, operationIds: (assignment.operationIds || []).filter(operationId => !removedOperationIds.has(operationId)) })).filter(assignment => assignment.operationIds.length);
    }
    changed = true;
  }
  if (scopedResources.length) {
    state.resources = (state.resources || []).filter(resource => !scopedResourceIds.has(resource.id));
    changed = true;
  }
  if (scopedCenterIds.size) {
    state.workCenters = (state.workCenters || []).filter(center => !scopedCenterIds.has(center.id));
    changed = true;
  }
  let sectorsRemoved = 0;
  for (const company of state.companies || []) {
    const sectors = Array.isArray(company.sectors) ? company.sectors : [];
    const retained = sectors.filter(sector => !RESOURCE_SCOPE_PREFIX.test(String(sector || "").trim()));
    sectorsRemoved += sectors.length - retained.length;
    if (retained.length !== sectors.length) { company.sectors = retained; changed = true; }
  }

  const summary = {
    policyId: CANION_POLICY_ID,
    productsExcluded,
    routesExcluded,
    operationsExcluded,
    resourcesExcluded: scopedResources.length,
    prefixedResourcesExcluded: prefixedResources.length,
    numericResourcesExcluded: numericResources.length,
    explicitlyRemovedResources: explicitlyRemovedResources.length,
    workCentersExcluded: scopedCenterIds.size,
    operationsRemoved: removedOperations.length,
    sectorsRemoved,
    resourceNames: scopedResources.map(item => item.name).sort((a,b) => String(a).localeCompare(String(b), "pt-BR", { numeric:true })),
    workCenterNames: scopedCenterNames.sort((a,b) => String(a).localeCompare(String(b), "pt-BR", { numeric:true })),
    confirmedCodes: confirmedProducts.map(item => item.code).sort((a,b) => String(a).localeCompare(String(b), "pt-BR", { numeric:true })),
    criterion: "Recursos cujo nome, setor ou centro de trabalho começa com CN ou EC, recursos com nome exclusivamente numérico e recursos rejeitados na validação administrativa são eliminados do cadastro operacional junto com operações, habilidades e alocações dependentes; gargalos, indicadores, capacidade, simulações e Gêmeo Digital não recebem esses dados",
    historyPreserved: "Somente resumo técnico da limpeza, sem conservar os registros CN/EC no estado operacional",
  };
  if (!beforePolicy || !sameJson({ ...beforePolicy, appliedAt: undefined }, { ...summary, appliedAt: undefined })) {
    state.integrations.canionPolicy = { ...summary, appliedAt: new Date().toISOString() };
    changed = true;
  }
  return { changed, initial: beforePolicy?.policyId !== CANION_POLICY_ID, summary };
}

function componentProductMatchReason(product) {
  const code = String(product?.code || "").trim().toUpperCase();
  const name = String(product?.name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().trim();
  const family = String(product?.family || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim();
  if (code === "TPA1030Q") return "codigo-confirmado";
  if (/(^|\b)(?:LATERAL|LATERAIS)(?:\b|$)/.test(name)) return "lateral";
  if (/(^|\b)BASES?(?:\b|$)/.test(name)) return "base";
  if (/(^|\b)TAMP[AO]S?(?:\b|$)/.test(name)) return "tampo-tampa";
  if (/(^|\b)REFORCOS?(?:\b|$)/.test(name)) return "reforco";
  if (/(^|\b)PLUGS?(?:\b|$)/.test(name) && name.includes("FASE")) return "plug-de-fase";
  if (/(^|\b)DISCOS?(?:\b|$)/.test(name)) return "disco";
  if (/(^|\b)RAMPAS?(?:\b|$)/.test(name)) return "rampa";
  if (/(^|\b)DIVISORI[AO]S?(?:\b|$)/.test(name)) return "divisoria";
  if (/(^|\b)TRAVAMENTOS?(?:\s+DE)?\s+BLOCOS?(?:\b|$)/.test(name)) return "travamento-de-bloco";
  if (/(^|\b)TRAVAMENTOS?(?:\b|$)/.test(name)) return "travamento";
  if (/(^|\b)BLOCOS?(?:\b|$)/.test(name)) return "bloco";
  if (/(^|\b)CAIXAS?(?:\b|$)/.test(name)) return "caixa";
  if (family.includes("COMPONENTES CAIXAS")) return "familia-componentes-caixas";
  return "";
}

function addExclusionPolicy(record, policyId) {
  const current = Array.isArray(record.exclusionPolicies) ? record.exclusionPolicies : [];
  if (current.includes(policyId)) return false;
  record.exclusionPolicies = [...current, policyId];
  return true;
}

function applyComponentProductPolicy(state) {
  state.integrations ||= {};
  const beforePolicy = state.integrations.componentProductPolicy;
  const routes = Array.isArray(state.routes) ? state.routes : [];
  const operations = Array.isArray(state.operations) ? state.operations : [];
  const routeIdsWithOperations = new Set(operations.map(operation => operation.routeId).filter(Boolean));
  const productiveProductIds = new Set(routes.filter(route => routeIdsWithOperations.has(route.id)).map(route => route.productId));
  const literalMatches = (state.products || []).filter(product => componentProductMatchReason(product));
  const confirmedProducts = literalMatches.filter(product => productiveProductIds.has(product.id));
  const productIds = new Set(confirmedProducts.map(product => product.id));
  const routeIds = new Set(routes.filter(route => productIds.has(route.productId)).map(route => route.id));
  const categories = {};
  let changed = false, productsNewlyExcluded = 0, routesExcluded = 0, operationsExcluded = 0;

  for (const product of confirmedProducts) {
    const category = componentProductMatchReason(product);
    categories[category] = (categories[category] || 0) + 1;
    const reason = "Item auxiliar ou componente avulso retirado do catálogo produtivo de acabados e semiacabados; histórico preservado";
    if (product.eapExcluded !== true) productsNewlyExcluded += 1;
    if (product.status !== "Inativo") { product.status = "Inativo"; changed = true; }
    if (product.activeInAnalysis !== false) { product.activeInAnalysis = false; changed = true; }
    if (product.isManufactured !== false) { product.isManufactured = false; changed = true; }
    if (product.eapExcluded !== true) { product.eapExcluded = true; changed = true; }
    if (!product.exclusionReason) { product.exclusionReason = reason; changed = true; }
    if (addExclusionPolicy(product, COMPONENT_PRODUCT_POLICY_ID)) changed = true;
    if (Number(product.demandDaily || 0) !== 0) { product.demandDaily = 0; changed = true; }
    if (Number(product.demandWeekly || 0) !== 0) { product.demandWeekly = 0; changed = true; }
    if (Number(product.demandMonthly || 0) !== 0) { product.demandMonthly = 0; changed = true; }
  }
  for (const route of routes) {
    if (!routeIds.has(route.id)) continue;
    routesExcluded += 1;
    if (route.status !== "Inativo") { route.status = "Inativo"; changed = true; }
    if (route.activeInAnalysis !== false) { route.activeInAnalysis = false; changed = true; }
    if (route.isStandard !== false) { route.isStandard = false; changed = true; }
    if (route.isCapacityRoute !== false) { route.isCapacityRoute = false; changed = true; }
    if (route.eapExcluded !== true) { route.eapExcluded = true; changed = true; }
    if (addExclusionPolicy(route, COMPONENT_PRODUCT_POLICY_ID)) changed = true;
  }
  for (const operation of operations) {
    if (!productIds.has(operation.productId) && !routeIds.has(operation.routeId)) continue;
    operationsExcluded += 1;
    if (operation.status !== "Inativa") { operation.status = "Inativa"; changed = true; }
    if (operation.isCapacityOperation !== false) { operation.isCapacityOperation = false; changed = true; }
    if (operation.eapExcluded !== true) { operation.eapExcluded = true; changed = true; }
    if (addExclusionPolicy(operation, COMPONENT_PRODUCT_POLICY_ID)) changed = true;
  }

  const summary = {
    policyId: COMPONENT_PRODUCT_POLICY_ID,
    productsExcluded: confirmedProducts.length,
    productsNewlyExcluded: beforePolicy?.policyId === COMPONENT_PRODUCT_POLICY_ID ? Number(beforePolicy.productsNewlyExcluded || 0) : productsNewlyExcluded,
    routesExcluded,
    operationsExcluded,
    categories,
    requestedCategories: ["lateral", "base", "tampo-tampa", "travamento-de-bloco", "bloco", "caixa"],
    confirmedCodes: confirmedProducts.map(product => product.code).sort((a,b) => String(a).localeCompare(String(b), "pt-BR", { numeric:true })),
    literalMatchesWithoutProductiveRoutePreserved: literalMatches.length - confirmedProducts.length,
    criterion: "Correspondência explícita no próprio código ou nome (incluindo lateral, base, tampo/tampa, travamento de bloco, bloco e caixa), ou classificação anteriormente confirmada de Componentes Caixas, sempre com roteiro e operação existentes; descrições e relações indiretas não classificam o produto",
    historyPreserved: true,
  };
  if (!beforePolicy || !sameJson({ ...beforePolicy, appliedAt: undefined }, { ...summary, appliedAt: undefined })) {
    state.integrations.componentProductPolicy = { ...summary, appliedAt: new Date().toISOString() };
    changed = true;
  }
  return { changed, initial: beforePolicy?.policyId !== COMPONENT_PRODUCT_POLICY_ID, summary };
}

function applyTargetResetPolicy(state) {
  state.integrations ||= {};
  const beforePolicy = state.integrations.targetResetPolicy;
  if (beforePolicy?.policyId === TARGET_RESET_POLICY_ID) return { changed: false, initial: false, summary: beforePolicy };
  let productsReset = 0, studiesReset = 0, scenarioItemsReset = 0;
  for (const product of state.products || []) {
    const hadTarget = Number(product.demandDaily || 0) !== 0 || Number(product.demandWeekly || 0) !== 0 || Number(product.demandMonthly || 0) !== 0;
    product.demandDaily = 0; product.demandWeekly = 0; product.demandMonthly = 0;
    if (hadTarget) productsReset += 1;
  }
  for (const study of state.studies || []) {
    if (Number(study.demand || 0) !== 0) studiesReset += 1;
    study.demand = 0;
  }
  for (const scenario of state.scenarios || []) {
    for (const item of scenario.planning?.items || []) {
      if (Number(item.targetQty || 0) !== 0 || Number(item.plannedQty || 0) !== 0) scenarioItemsReset += 1;
      item.targetQty = 0;
      item.plannedQty = 0;
    }
  }
  const summary = {
    policyId: TARGET_RESET_POLICY_ID,
    productsReset,
    studiesReset,
    scenarioItemsReset,
    criterion: "Metas e quantidades planejadas anteriores removidas uma única vez; novos valores poderão ser cadastrados posteriormente",
    appliedAt: new Date().toISOString(),
  };
  state.integrations.targetResetPolicy = summary;
  return { changed: true, initial: true, summary };
}

function applyResourcePolicy(state) {
  state.integrations ||= {};
  const beforePolicy = state.integrations.resourcePolicy;
  let changed = false, retiredLegacyResources = 0, officialResources = 0, describedByOperations = 0, pendingDescriptions = 0;
  const workCenters = new Map((state.workCenters || []).map(center => [center.id, center]));
  const operationsByResource = new Map();
  for (const operation of state.operations || []) {
    if (!operation.resourceId || operation.eapExcluded || operation.activeInAnalysis === false || ["Inativo","Inativa"].includes(operation.status)) continue;
    const name = String(operation.name || "").trim();
    if (!name) continue;
    if (!operationsByResource.has(operation.resourceId)) operationsByResource.set(operation.resourceId, []);
    const names = operationsByResource.get(operation.resourceId);
    if (!names.includes(name)) names.push(name);
  }

  for (const resource of state.resources || []) {
    if (resource.source === "Nomus") {
      officialResources += 1;
      const center = workCenters.get(resource.workCenterId);
      const centerName = String(center?.name || resource.workCenter || resource.sector || "").trim();
      const manualDescription = String(resource.description || "").trim();
      const operationNames = operationsByResource.get(resource.id) || [];
      const validManualDescription = manualDescription && normalizedKey(manualDescription) !== normalizedKey(centerName) && !/^Nomus\s*[·-]?\s*ID\s*\d+$/i.test(manualDescription) && !/^Descri[cç][aã]o (?:n[aã]o informada|pendente)/i.test(manualDescription);
      const catalogDescription = RESOURCE_OFFICIAL_DESCRIPTION_CATALOG.get(normalizedKey(resource.name)) || "";
      const officialDescription = catalogDescription || validManualDescription || "Descrição por extenso pendente de validação";
      const operationalDescription = validManualDescription
        ? manualDescription
        : operationNames.length
          ? `Utilizado nas operações: ${operationNames.slice(0, 4).join("; ")}${operationNames.length > 4 ? `; +${operationNames.length - 4} outra(s)` : ""}`
          : centerName
            ? `Recurso vinculado ao centro de trabalho ${centerName}; sem operação ativa vinculada no roteiro oficial`
            : "Descrição operacional pendente de validação";
      const descriptionStatus = catalogDescription ? "Consolidada do Nomus" : validManualDescription ? "Validada no EAP" : "Pendente de validação";
      if (operationNames.length) describedByOperations += 1; else if (!validManualDescription) pendingDescriptions += 1;
      if (resource.officialDescription !== officialDescription) { resource.officialDescription = officialDescription; changed = true; }
      if (resource.operationalDescription !== operationalDescription) { resource.operationalDescription = operationalDescription; changed = true; }
      if (resource.descriptionStatus !== descriptionStatus) { resource.descriptionStatus = descriptionStatus; changed = true; }
      continue;
    }
    if (!LEGACY_SEED_RESOURCE_IDS.has(resource.id)) continue;
    retiredLegacyResources += 1;
    if (resource.status !== "Inativo") { resource.status = "Inativo"; changed = true; }
    if (resource.activeInAnalysis !== false) { resource.activeInAnalysis = false; changed = true; }
    if (resource.sourceStatus !== "Substituído pelo cadastro oficial Nomus") { resource.sourceStatus = "Substituído pelo cadastro oficial Nomus"; changed = true; }
  }

  const summary = {
    policyId: RESOURCE_POLICY_ID,
    officialResources,
    retiredLegacyResources,
    describedByOperations,
    pendingDescriptions,
    criterion: "Sigla oficial e descrição por extenso consolidada no catálogo Nomus/EAP; operações dos roteiros permanecem em campo separado e nunca substituem o nome do recurso",
  };
  if (!beforePolicy || !sameJson({ ...beforePolicy, appliedAt: undefined }, { ...summary, appliedAt: undefined })) {
    state.integrations.resourcePolicy = { ...summary, appliedAt: new Date().toISOString() };
    changed = true;
  }
  return { changed, summary, initial: beforePolicy?.policyId !== RESOURCE_POLICY_ID };
}

const DEFAULT_TICKET_CATEGORIES = [
  { id: "problema", label: "Problema", color: "#C97878", active: true, system: true },
  { id: "solicitacao", label: "Solicitação", color: "#A1A1AA", active: true, system: true },
  { id: "melhoria", label: "Melhoria", color: "#86A995", active: true, system: true },
  { id: "acesso", label: "Acesso", color: "#D6A65D", active: true, system: true },
  { id: "duvida", label: "Dúvida", color: "#D4D4D8", active: true, system: true },
  { id: "manutencao", label: "Manutenção", color: "#8F949D", active: true, system: true },
];
const DEFAULT_TICKET_TAGS = [
  { id: "urgente", label: "Urgente", color: "#C97878", active: true, system: true },
  { id: "sistema", label: "Sistema", color: "#A1A1AA", active: true, system: true },
  { id: "producao", label: "Produção", color: "#86A995", active: true, system: true },
  { id: "seguranca", label: "Segurança", color: "#D6A65D", active: true, system: true },
];
const TICKET_STATUSES = new Set(["Aberto","Em análise","Em andamento","Aguardando informações","Resolvido","Concluído","Cancelado"]);
const TICKET_PRIORITIES = new Set(["Baixa","Normal","Alta","Crítica"]);

function applyTicketPolicy(state) {
  state.integrations ||= {};
  const initial = state.integrations.ticketPolicy?.policyId !== TICKET_POLICY_ID;
  let changed = false;
  if (!Array.isArray(state.tickets)) { state.tickets = []; changed = true; }
  if (!Array.isArray(state.ticketCategories)) { state.ticketCategories = DEFAULT_TICKET_CATEGORIES.map(item => ({ ...item })); changed = true; }
  if (!Array.isArray(state.ticketTags)) { state.ticketTags = DEFAULT_TICKET_TAGS.map(item => ({ ...item })); changed = true; }
  if (!Array.isArray(state.ticketNotifications)) { state.ticketNotifications = []; changed = true; }
  if (!Number.isFinite(Number(state.ticketCounter))) { state.ticketCounter = 0; changed = true; }
  if (initial) {
    for (const profile of state.users || []) {
      const permissions = new Set(profile.permissionIds || []);
      permissions.delete("manage_tickets");
      profile.permissionIds = [...permissions];
    }
    state.integrations.ticketPolicy = { policyId: TICKET_POLICY_ID, status:"retired", destination:"sistema externo", preservedRecords:state.tickets.length, storage:"D1 + R2 privado preservado", appliedAt: new Date().toISOString() };
    changed = true;
  }
  return { changed, initial, summary: { tickets: state.tickets.length, categories: state.ticketCategories.length, tags: state.ticketTags.length } };
}

function dailyLinks(operator) {
  return (operator.links || []).filter(link => link.operational !== false && link.status !== "Inativo");
}

function applyDailyMinutesPolicy(state) {
  const policyId = "daily-484-20261214";
  state.integrations ||= {};
  if (state.integrations.dailyMinutesPolicy?.policyId === policyId) return null;
  const minutes = 484;
  state.settings ||= {};
  const previousMinutes = state.settings.defaultMinutes;
  state.settings.defaultMinutes = minutes;
  let resources = 0, operators = 0;
  for (const resource of state.resources || []) {
    if (Number(resource.availableMinutes) !== 508) continue;
    resource.availableMinutes = minutes;
    resources++;
  }
  for (const operator of state.operators || []) {
    const links = dailyLinks(operator);
    if (!links.length) continue;
    const weights = links.map(link => Math.max(0, Number(link.minutes) || 0));
    const total = weights.reduce((sum, value) => sum + value, 0);
    // Arredondamento acumulado mantém o total exato mesmo com vários vínculos.
    let accumulated = 0, assigned = 0, percent = 0;
    links.forEach((link, i) => {
      accumulated += weights[i];
      const fraction = total ? accumulated / total : (i + 1) / links.length;
      const end = Math.round(minutes * fraction), share = Math.round(100 * fraction);
      link.minutes = end - assigned;
      link.allocation = share - percent;
      assigned = end;
      percent = share;
    });
    operators++;
  }
  return state.integrations.dailyMinutesPolicy = { policyId, previousMinutes, minutes, operators, resources, appliedAt: new Date().toISOString() };
}

async function loadState(env) {
  if (!env.DB) throw new Error("Banco D1 indisponível");
  const row = await env.DB.prepare("SELECT data, version, updated_at, updated_by FROM app_state WHERE id = ?").bind("main").first();
  if (row) {
    const state = JSON.parse(row.data), users = Array.isArray(state.users) ? state.users : (state.users = []);
    state.integrations ||= {};
    const accessPolicyInitial = state.integrations.accessPolicy?.policyId !== ACCESS_POLICY_ID;
    let changed = false, profilesChanged = false;
    for (const managed of MANAGED_PROFILES) {
      const existing = users.find(user => String(user.email || "").toLowerCase() === managed.email);
      if (!existing) { users.push({ ...managed }); changed = true; profilesChanged = true; continue; }
      if (existing.name !== managed.name) { existing.name = managed.name; changed = true; profilesChanged = true; }
      if (accessPolicyInitial) {
        for (const key of ["role", "status", "isOwner", "isSystemAdmin"]) {
          if (managed[key] === undefined) delete existing[key]; else existing[key] = managed[key];
        }
        existing.companyIds = [...managed.companyIds];
        existing.permissionIds = [...managed.permissionIds];
        changed = true; profilesChanged = true;
      }
      if (managed.isOwner && (!existing.isOwner || !sameJson(permissionIdsFor(existing), ALL_PERMISSION_IDS))) {
        existing.isOwner = true; existing.role = "Direção"; existing.status = "Ativo"; existing.permissionIds = [...ALL_PERMISSION_IDS];
        changed = true; profilesChanged = true;
      }
      if (managed.isSystemAdmin && (!existing.isSystemAdmin || !sameJson(permissionIdsFor(existing), ALL_PERMISSION_IDS))) {
        existing.isSystemAdmin = true; existing.role = "Administrador geral"; existing.status = "Ativo"; existing.permissionIds = [...ALL_PERMISSION_IDS];
        changed = true; profilesChanged = true;
      }
    }
    if (!Array.isArray(state.accessGroups) || !state.accessGroups.length) { state.accessGroups = defaultAccessGroups(); changed = true; }
    if(accessPolicyInitial)for(const group of state.accessGroups){const previous=new Set(group.permissionIds||[]),permissions=ROLE_PERMISSIONS[group.name];if(permissions)group.permissionIds=permissions.filter(id=>id!=="manage_tickets");else{if(previous.has("view_audit"))previous.add("view_audit_all");previous.delete("view_audit");previous.add("view_own_history");group.permissionIds=[...previous].filter(id=>ALL_PERMISSION_IDS.includes(id));}group.moduleIds=[...(group.moduleIds||ALL_MODULE_IDS)].filter(id=>id!=="history"&&ALL_MODULE_IDS.includes(id));if(!group.moduleIds.includes("settings"))group.moduleIds.push("settings");changed=true;}
    for (const profile of users) {
      if(accessPolicyInitial){const previous=new Set(profile.permissionIds||[]);if(previous.has("view_audit"))previous.add("view_audit_all");previous.delete("view_audit");previous.add("view_own_history");profile.permissionIds=[...previous].filter(id=>ALL_PERMISSION_IDS.includes(id));if(Array.isArray(profile.moduleIds))profile.moduleIds=profile.moduleIds.filter(id=>id!=="history"&&ALL_MODULE_IDS.includes(id));changed=true;profilesChanged=true;}
      if (!profile.accessGroupId) { const group=state.accessGroups.find(item=>item.name===profile.role); if(group){profile.accessGroupId=group.id;changed=true;profilesChanged=true;} }
      if (!Array.isArray(profile.moduleIds)) { const group=state.accessGroups.find(item=>item.id===profile.accessGroupId); profile.moduleIds=[...(group?.moduleIds||ALL_MODULE_IDS)]; changed=true;profilesChanged=true; }
      const sanitizedPermissions=(profile.permissionIds||[]).filter(id=>ALL_PERMISSION_IDS.includes(id)),sanitizedModules=(profile.moduleIds||[]).filter(id=>ALL_MODULE_IDS.includes(id));
      if(!sameJson(sanitizedPermissions,profile.permissionIds||[])){profile.permissionIds=sanitizedPermissions;changed=true;profilesChanged=true;}
      if(!sameJson(sanitizedModules,profile.moduleIds||[])){profile.moduleIds=sanitizedModules;changed=true;profilesChanged=true;}
    }
    for(const group of state.accessGroups){const permissions=(group.permissionIds||[]).filter(id=>ALL_PERMISSION_IDS.includes(id)),modules=(group.moduleIds||[]).filter(id=>ALL_MODULE_IDS.includes(id));if(!sameJson(permissions,group.permissionIds||[])){group.permissionIds=permissions;changed=true;}if(!sameJson(modules,group.moduleIds||[])){group.moduleIds=modules;changed=true;}}
    if (accessPolicyInitial) {
      state.integrations.accessPolicy = { policyId: ACCESS_POLICY_ID, administratorEmail: "guilhermeeap.audio@gmail.com", ownerEmail: "jessica@estranhoaudioparts.com.br", appliedAt: new Date().toISOString() };
      changed = true;
    }
    const importResult = mergeNomusImport(state);
    if (importResult.changed) changed = true;
    const targetResetResult = applyTargetResetPolicy(state);
    if (targetResetResult.changed) changed = true;
    const consistencyResult = applyConsistencyPolicy(state);
    if (consistencyResult.changed) changed = true;
    const canionPolicyResult = applyCanionPolicy(state);
    if (canionPolicyResult.changed) changed = true;
    const componentProductPolicyResult = applyComponentProductPolicy(state);
    if (componentProductPolicyResult.changed) changed = true;
    const operatorPolicyResult = applyOperatorPolicy(state);
    if (operatorPolicyResult.changed) changed = true;
    const skillScaleResult = applySkillScalePolicy(state);
    if (skillScaleResult.changed) changed = true;
    const productPolicyResult = applyProductPolicy(state);
    if (productPolicyResult.changed) changed = true;
    const resourcePolicyResult = applyResourcePolicy(state);
    if (resourcePolicyResult.changed) changed = true;
    const ticketPolicyResult = applyTicketPolicy(state);
    if (ticketPolicyResult.changed) changed = true;
    const dailyMinutesResult = applyDailyMinutesPolicy(state);
    if (dailyMinutesResult) changed = true;
    if (changed) {
      const nextVersion = Number(row.version) + 1, now = new Date().toISOString();
      const updated = await env.DB.prepare("UPDATE app_state SET version = ?, data = ?, updated_at = ?, updated_by = ? WHERE id = ? AND version = ?")
        .bind(nextVersion, JSON.stringify(state), now, "system-access", "main", row.version).run();
      if (updated.meta?.changes) {
        const audits = [];
        if (dailyMinutesResult) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "system@eap", "daily_minutes_policy", "settings", dailyMinutesResult.policyId, "Jornada produtiva atualizada para 484 minutos por dia.", JSON.stringify(dailyMinutesResult), now));
        if (profilesChanged) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "system@eap", "access_profile", "user", "managed-profiles", "Perfis de acesso gerenciados sincronizados para VRA, FAM e ES.", now));
        if (accessPolicyInitial) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "system@eap", "access_policy", "user", ACCESS_POLICY_ID, "Guilherme Muniz promovido a Administrador geral com gestão de usuários, perfis e permissões. A titularidade principal de Jessica Rodrigues foi preservada.", JSON.stringify(state.integrations.accessPolicy), now));
        if (consistencyResult.initial) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "datahub@eap", "consistency_policy", "database", NOMUS_CONSISTENCY_POLICY.policyId, "Auditoria de coerência aplicada: registros explicitamente inativos foram retirados das análises, preservando o histórico. Operações sem recurso, centro de trabalho ou tempo válido foram colocadas em conferência.", JSON.stringify(consistencyResult.summary).slice(0, 5000), now));
        if (importResult.changed) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "datahub@eap", "nomus_import", "integration", NOMUS_IMPORT.importId, `Estrutura ativa do Nomus aplicada: ${NOMUS_IMPORT.stats.productsSelected} produtos, ${NOMUS_IMPORT.stats.routesSelected} roteiros, ${NOMUS_IMPORT.stats.operationsSelected} operações, ${NOMUS_IMPORT.stats.resourcesSelected} recursos e ${NOMUS_IMPORT.stats.workCentersSelected} centros de trabalho.`, JSON.stringify(importResult.counts).slice(0, 5000), now));
        if (canionPolicyResult.initial) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "datahub@eap", "resource_scope_policy", "resource", CANION_POLICY_ID, `Escopo CN/EC retirado das análises: ${canionPolicyResult.summary.productsExcluded} produtos CANION, ${canionPolicyResult.summary.resourcesExcluded} recursos, ${canionPolicyResult.summary.workCentersExcluded} centros e ${canionPolicyResult.summary.operationsExcluded} operações preservados somente para histórico.`, JSON.stringify(canionPolicyResult.summary).slice(0, 5000), now));
        if (componentProductPolicyResult.initial) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "datahub@eap", "component_product_exclusion_policy", "product", COMPONENT_PRODUCT_POLICY_ID, `${componentProductPolicyResult.summary.productsExcluded} itens auxiliares/componentes retirados do catálogo produtivo ativo por nome confirmado, incluindo lateral, base, tampo/tampa, travamento de bloco, bloco e caixa (${componentProductPolicyResult.summary.productsNewlyExcluded} novas retiradas), com ${componentProductPolicyResult.summary.routesExcluded} roteiros e ${componentProductPolicyResult.summary.operationsExcluded} operações preservados somente para histórico.`, JSON.stringify(componentProductPolicyResult.summary).slice(0, 5000), now));
        if (targetResetResult.initial) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "system@eap", "target_reset_policy", "planning", TARGET_RESET_POLICY_ID, "Metas anteriores removidas. Produtos e cenários permanecem pendentes até novo preenchimento autorizado.", JSON.stringify(targetResetResult.summary).slice(0, 5000), now));
        if (operatorPolicyResult.initial) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "system@eap", "operator_policy", "operator", OPERATOR_POLICY_ID, "Cadastro operacional padronizado: " + operatorPolicyResult.summary.activeOperators + " operadores ativos de ES, VRA e FAM, todos classificados como OPERADOR. Registros inativos foram preservados.", JSON.stringify(operatorPolicyResult.summary), now));
        if (skillScaleResult.initial) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "system@eap", "skill_scale_policy", "skill", SKILL_SCALE_POLICY_ID, "Matriz de Habilidades migrada com preservação dos registros para a relação Produto → Operação → Operador e escala de 1 a 5.", JSON.stringify(skillScaleResult.summary), now));
        if (productPolicyResult.initial) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "system@eap", "product_policy", "product", PRODUCT_POLICY_ID, "Base produtiva filtrada: " + productPolicyResult.summary.eligibleProducts + " produtos fabricados elegíveis, " + productPolicyResult.summary.reviewProducts + " em revisão e " + productPolicyResult.summary.excludedProducts + " preservados fora das análises.", JSON.stringify(productPolicyResult.summary), now));
        if (resourcePolicyResult.initial) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "datahub@eap", "resource_policy", "resource", RESOURCE_POLICY_ID, "Descrições dos recursos revisadas com o nome oficial do Nomus, centro de trabalho e operações ativas dos roteiros. Casos sem evidência suficiente permanecem identificados para validação.", JSON.stringify(resourcePolicyResult.summary), now));
        if (ticketPolicyResult.initial) audits.push(env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind("system", "system@eap", "ticket_policy", "ticket", TICKET_POLICY_ID, "Chamados centralizados em Guilherme Muniz, com gestão de fila e Lixeira compartilhada com Jessica Rodrigues. Demais usuários consultam apenas solicitações próprias.", JSON.stringify(ticketPolicyResult.summary), now));
        if (audits.length) await env.DB.batch(audits);
        return { state, version: nextVersion, updatedAt: now, updatedBy: importResult.changed ? "datahub@eap" : "system-policy" };
      }
      return loadState(env);
    }
    return { state, version: row.version, updatedAt: row.updated_at, updatedBy: row.updated_by };
  }
  applyCanionPolicy(INITIAL_STATE);
  applyComponentProductPolicy(INITIAL_STATE);
  applyTargetResetPolicy(INITIAL_STATE);
  applyResourcePolicy(INITIAL_STATE);
  applySkillScalePolicy(INITIAL_STATE);
  applyTicketPolicy(INITIAL_STATE);
  applyDailyMinutesPolicy(INITIAL_STATE);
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
  const data = await loadState(env);
  const normalized = String(row.email || "").trim().toLowerCase();
  const profile = (data.state.users || []).find(item => String(item.email || "").toLowerCase() === normalized && item.status !== "Inativo") || null;
  if (!profile) { await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").bind(tokenHash).run(); return null; }
  return { ...row, tokenHash, profile, data };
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
  const result = await env.DB.prepare("SELECT id, actor_id, actor_email, action, entity_type, entity_id, summary, before_value, after_value, reason, created_at FROM audit_log ORDER BY id DESC LIMIT ?")
    .bind(Math.min(Math.max(Number(limit) || 100, 1), 300)).all();
  return result.results || [];
}

function auditForProfile(rows, state, profile) {
  const ticketSafe = safeTicketAudit(rows, state, profile);
  if (hasPermission(profile, "view_audit_all")) return ticketSafe;
  if (!hasPermission(profile, "view_own_history")) return [];
  const email = String(profile.email || "").toLowerCase();
  return ticketSafe.filter(row => String(row.actor_email || "").toLowerCase() === email);
}

function requiredMutationPermission(entityType, action) {
  if (entityType === "appearance" || entityType === "workspace") return null;
  if (entityType === "user") return "manage_users";
  if (entityType === "access_group") return "manage_users";
  if (entityType === "settings") return "manage_settings";
  if (entityType === "database") return "backup_restore";
  if (entityType === "reallocation" && action === "approve") return "approve_reallocation";
  if (["update","edit","evaluate","clear"].includes(action) && ["company","product","resource","operator","operation","skill"].includes(entityType)) return action==="evaluate"||action==="clear"?"manage_operations":"edit_records";
  if (["inactivate","deactivate"].includes(action)) return "inactivate_records";
  if (action === "delete") return "delete_records";
  if (action === "archive") return "archive_records";
  if (action === "restore") return "restore_records";
  if (action === "reactivate") return "reactivate_records";
  return "manage_operations";
}

function changedOwner(currentUsers, nextUsers) {
  const currentOwner = (currentUsers || []).find(user => user.isOwner);
  const nextOwner = (nextUsers || []).find(user => user.id === currentOwner?.id);
  return JSON.stringify(currentOwner || null) !== JSON.stringify(nextOwner || null);
}

function grantsAdministration(currentUsers, nextUsers) {
  return (nextUsers || []).some(next => {
    const current = (currentUsers || []).find(user => user.id === next.id || String(user.email || "").toLowerCase() === String(next.email || "").toLowerCase());
    const wasAdmin = current && (hasPermission(current,"manage_users") || hasPermission(current,"manage_admins"));
    const isAdmin = hasPermission(next,"manage_users") || hasPermission(next,"manage_admins") || ["Direção","Administrador geral"].includes(next.role);
    return isAdmin !== Boolean(wasAdmin);
  });
}

function changesGroupAdministration(currentGroups, nextGroups) {
  return (nextGroups || []).some(next => {
    const current=(currentGroups||[]).find(group=>group.id===next.id);
    const before=new Set(current?.permissionIds||[]),after=new Set(next.permissionIds||[]);
    return ["manage_users","manage_admins"].some(id=>before.has(id)!==after.has(id));
  });
}

const LIFECYCLE_COLLECTIONS = { products:"product", resources:"resource", operators:"operator", operations:"operation" };
function lifecycleState(record) {
  if (record?.archivedAt) return "archived";
  if (["INATIVO","INATIVA"].includes(normalizedKey(record?.status)) || record?.activeInAnalysis === false || record?.isOperational === false) return "inactive";
  return "active";
}
function lifecycleMutationAudit(currentState,nextState) {
  const permissions = new Set(), removed = [];
  for (const [collection,type] of Object.entries(LIFECYCLE_COLLECTIONS)) {
    const current = new Map((currentState[collection] || []).map(item=>[item.id,item])), next = new Map((nextState[collection] || []).map(item=>[item.id,item]));
    for (const [id,before] of current) {
      const after = next.get(id);
      if (!after) { permissions.add("delete_records"); removed.push({type,id,item:before}); continue; }
      const from = lifecycleState(before), to = lifecycleState(after);
      if (from !== to) {
        if (to === "archived") permissions.add("archive_records");
        else if (from === "archived") permissions.add("restore_records");
        else if (to === "inactive") permissions.add("inactivate_records");
        else if (to === "active") permissions.add("reactivate_records");
      }
    }
  }
  return {permissions,removed};
}
function deletionDependencies(state,removed) {
  const item=removed.item,id=removed.id;
  if(removed.type==="product")return [
    ...(state.routes||[]).filter(row=>row.productId===id),
    ...(state.operations||[]).filter(row=>row.productId===id),
    ...(state.products||[]).filter(row=>(row.semiFinishedIds||[]).includes(id)),
    ...(state.studies||[]).filter(row=>row.productId===id),
    ...(state.scenarios||[]).filter(row=>row.productId===id||(row.productIds||[]).includes(id))
  ];
  if(removed.type==="resource")return (state.operations||[]).filter(row=>row.resourceId===id);
  if(removed.type==="operator")return [...(state.operations||[]).filter(row=>row.allocatedOperatorId===id||(row.enabledOperatorIds||[]).includes(id)),...(state.skills||[]).filter(row=>row.operatorId===id)];
  if(removed.type==="operation")return [...(state.routes||[]).filter(row=>(row.operationIds||[]).includes(id)),...(state.skills||[]).filter(row=>row.operationId===id)];
  return item?[]:[];
}

function ticketManager(profile) { return TICKET_MANAGER_EMAILS.has(String(profile?.email || "").toLowerCase()) && profile?.status !== "Inativo"; }
function ticketVisibleTo(profile, ticket) {
  const email = String(profile?.email || "").toLowerCase();
  if (ticketManager(profile)) return true;
  if (ticket?.deletedAt) return false;
  return String(ticket?.requester?.email || "").toLowerCase() === email;
}
function safeTicketState(state, profile) {
  const copy = { ...state };
  for(const key of ["tickets","ticketCategories","ticketTags","ticketNotifications","ticketCounter"])delete copy[key];
  return copy;
}
function safeTicketAudit(rows, state, profile) {
  if (ticketManager(profile)) return rows;
  const visibleTicketIds = new Set((state.tickets || []).filter(ticket => ticketVisibleTo(profile,ticket)).map(ticket => ticket.id));
  return (rows || []).filter(row => row.entity_type !== "ticket" || visibleTicketIds.has(row.entity_id));
}
function ticketActor(profile) { return { id: profile.id, email: profile.email, name: profile.name }; }
function ticketId(prefix) { return `${prefix}-${Date.now().toString(36)}-${crypto.randomUUID().slice(0,8)}`; }
function activeTicketManagers(state) {
  return (state.users || []).filter(ticketManager);
}
function addTicketNotifications(state, recipients, ticket, type, message, actorEmail) {
  const now = new Date().toISOString(), seen = new Set();
  for (const recipient of recipients || []) {
    const email = String(recipient?.email || recipient || "").toLowerCase();
    if (!email || email === String(actorEmail || "").toLowerCase() || seen.has(email)) continue;
    seen.add(email);
    state.ticketNotifications.unshift({ id: ticketId("tn"), ticketId: ticket.id, ticketNumber: ticket.number, recipientEmail: email, type, message, createdAt: now, readAt: null });
  }
  state.ticketNotifications = state.ticketNotifications.slice(0, 2000);
}
async function saveTicketState(env, current, state, profile, action, ticket, summary, before = null) {
  const nextVersion = Number(current.version) + 1, now = new Date().toISOString();
  const updated = await env.DB.prepare("UPDATE app_state SET version = ?, data = ?, updated_at = ?, updated_by = ? WHERE id = ? AND version = ?")
    .bind(nextVersion, JSON.stringify(state), now, profile.email, "main", current.version).run();
  if (!updated.meta?.changes) throw new Error("TICKET_CONFLICT");
  await env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, before_value, after_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(profile.id, profile.email, action, "ticket", ticket?.id || "notifications", String(summary).slice(0,500), before ? JSON.stringify(before).slice(0,5000) : null, ticket ? JSON.stringify(ticket).slice(0,5000) : null, now).run();
  return { version: nextVersion, updatedAt: now };
}
function ticketResponse(state, profile, ticket, saved) {
  return { ok: true, ticket, ...saved, notifications: (state.ticketNotifications || []).filter(item => item.recipientEmail === profile.email) };
}
function cleanText(value, max) { return String(value || "").trim().slice(0,max); }
function safeFilename(value) { return String(value || "arquivo").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,120) || "arquivo"; }
function userByEmail(state, email) { return (state.users || []).find(user => String(user.email || "").toLowerCase() === String(email || "").toLowerCase() && user.status !== "Inativo"); }

function assistantProductAllowed(state, profile, product) {
  const companyIds = new Set(Array.isArray(profile.companyIds) && profile.companyIds.length ? profile.companyIds : (state.companies || []).map(item => item.id));
  return Boolean(product && EAP_OPERATIONAL_COMPANIES.has(normalizedKey(product.companyId)) && companyIds.has(product.companyId) && product.status !== "Inativo" && product.isManufactured !== false && product.manufacturingEligibility !== "Não elegível");
}
function assistantActiveRoute(state, productId) {
  const routes = validProductiveRoutes(state, productId);
  return routes.find(route => route.isCapacityRoute) || routes[0] || null;
}
function assistantRouteOperations(state, route) {
  return validateProductiveRoute(state, route).valid ? validateProductiveRoute(state, route).operations : [];
}
function assistantOperationalOperators(state, product, sector) {
  const sectorKey = normalizedKey(sector);
  return (state.operators || []).filter(operator => operator.status !== "Inativo" && operator.isOperational !== false && (operator.links || []).some(link => link.companyId === product.companyId && link.status !== "Inativo" && link.operational !== false && (!sectorKey || normalizedKey(link.sector).includes(sectorKey))));
}
async function saveAssistantState(env, current, state, profile, action, entityType, entityId, summary, after) {
  const nextVersion = Number(current.version) + 1, now = new Date().toISOString();
  const updated = await env.DB.prepare("UPDATE app_state SET version = ?, data = ?, updated_at = ?, updated_by = ? WHERE id = ? AND version = ?")
    .bind(nextVersion, JSON.stringify(state), now, profile.email, "main", current.version).run();
  if (!updated.meta?.changes) throw new Error("ASSISTANT_CONFLICT");
  await env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, after_value, reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(profile.id, profile.email, action, entityType, entityId, String(summary).slice(0,500), JSON.stringify(after).slice(0,5000), "Executado por Atlas Quantum após confirmação explícita do usuário.", now).run();
  return { version: nextVersion, updatedAt: now, updatedBy: profile.email };
}

async function handleApi(request, env, pathname) {
  if (pathname.startsWith("/api/auth/")) return handleAuth(request, env, pathname);
  if (pathname === "/api/system/status" && request.method === "GET") {
    const data = await loadState(env);
    const products = data.state.products || [], productById = new Map(products.map(product => [product.id, product]));
    const productionConsistent = (data.state.production || []).every(row => productById.get(row.productId)?.companyId === row.companyId);
    return json({
      stateVersion: data.version,
      defaultMinutes: data.state.settings.defaultMinutes,
      operatorMinutesConsistent: (data.state.operators || []).filter(op => op.isOperational).every(op =>
        dailyLinks(op).reduce((sum, link) => sum + Number(link.minutes), 0) === Number(data.state.settings.defaultMinutes)),
      updatedAt: data.updatedAt,
      importId: data.state.integrations?.nomus?.importId || null,
      consistencyPolicyId: data.state.integrations?.consistencyPolicy?.policyId || null,
      auditId: NOMUS_IMPORT.audit?.auditId || null,
      productsAudited: NOMUS_IMPORT.audit?.scope?.eapProductsAudited || products.length,
      companyCorrections: NOMUS_IMPORT.stats?.companyCorrections || 0,
      productionConsistent,
    });
  }
  const session = await currentSession(request, env);
  if (!session) return json({ error: "Sessão EAP ausente ou expirada.", code: "AUTH_REQUIRED" }, 401);
  const profile = session.profile, sessionData = session.data, user = { id: profile.id, email: profile.email, name: profile.name };
  if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method) && !sameOrigin(request)) return json({ error: "Origem da solicitação não autorizada." }, 403);
  if(/^\/api\/(?:tickets(?:\/|$)|ticket-(?:categories|tags|attachments)(?:\/|$))/.test(pathname))return json({error:"O módulo de chamados foi transferido para o sistema externo e não está mais disponível no EAP.",code:"MODULE_RETIRED"},410);

  if (pathname === "/api/bootstrap" && request.method === "GET") {
    const data = sessionData;
    const audit = hasPermission(profile,"view_audit_all") || hasPermission(profile,"view_own_history") ? auditForProfile(await recentAudit(env, 120),data.state,profile) : [];
    return json({ ...data, dashboardBom: __EAP_DASHBOARD_BOM__, state: safeTicketState(data.state, profile), audit, user: { ...user, role: profile.role, permissionIds: permissionIdsFor(profile), isOwner: Boolean(profile.isOwner) } });
  }
  if (pathname === "/api/audit" && request.method === "GET") {
    if (!hasPermission(profile,"view_audit_all") && !hasPermission(profile,"view_own_history")) return json({ error: "Seu perfil não possui permissão para consultar o histórico." }, 403);
    const data = sessionData;
    return json({ audit: auditForProfile(await recentAudit(env, 300),data.state,profile), user });
  }
  if (pathname === "/api/tickets" && request.method === "POST") {
    const body = await request.json(), current = sessionData, state = current.state;
    applyTicketPolicy(state);
    const title = cleanText(body.title,140), descriptionInput = cleanText(body.description,5000);
    const category = (state.ticketCategories || []).find(item => item.id === body.categoryId && item.active !== false);
    const priority = TICKET_PRIORITIES.has(body.priority) ? body.priority : "Normal";
    if (title.length < 5) return json({ error: "Informe um título com pelo menos 5 caracteres." },400);
    if (!category) return json({ error: "Selecione uma categoria válida." },400);
    const description = descriptionInput || `Solicitação aberta sem descrição adicional. Título informado: ${title}.`;
    const now = new Date().toISOString(), counter = Number(state.ticketCounter || 0) + 1;
    state.ticketCounter = counter;
    const ticket = {
      id: ticketId("ticket"), number: `EAP-${new Date().getFullYear()}-${String(counter).padStart(5,"0")}`,
      title, description, categoryId: category.id, sector: TICKET_RESPONSIBLE_SECTOR, priority, status: "Aberto", requester: ticketActor(profile),
      responsibleEmail: TICKET_ADMIN_EMAIL, responsibleName: TICKET_ADMIN_NAME, tags: [...new Set((Array.isArray(body.tags) ? body.tags : []).filter(id => (state.ticketTags || []).some(tag => tag.id === id && tag.active !== false)))],
      createdAt: now, updatedAt: now, concludedAt: null, solution: "", attachments: [], comments: [],
      history: [{ id: ticketId("th"), actor: ticketActor(profile), action: "Abertura", description: "Chamado aberto pelo solicitante.", createdAt: now }],
    };
    state.tickets.unshift(ticket);
    addTicketNotifications(state, activeTicketManagers(state), ticket, "Abertura", `${ticket.number} foi aberto por ${profile.name}.`, profile.email);
    const saved = await saveTicketState(env,current,state,profile,"create",ticket,`Chamado ${ticket.number} aberto: ${ticket.title}`);
    return json(ticketResponse(state,profile,ticket,saved),201);
  }
  const ticketMatch = pathname.match(/^\/api\/tickets\/([^/]+)$/);
  if (ticketMatch && request.method === "DELETE") {
    if (!ticketManager(profile)) return json({ error: "Somente Guilherme Muniz ou Jessica Rodrigues podem enviar chamados para a Lixeira." },403);
    const current = sessionData, state = current.state, ticket = (state.tickets || []).find(item => item.id === ticketMatch[1]);
    if (!ticket) return json({ error: "Chamado não encontrado." },404);
    if (ticket.deletedAt) return json({ error: "Este chamado já está na Lixeira." },409);
    const before = JSON.parse(JSON.stringify(ticket)), now = new Date().toISOString();
    ticket.deletedAt = now; ticket.deletedBy = profile.email; ticket.deletedByName = profile.name; ticket.updatedAt = now;
    ticket.history.unshift({ id: ticketId("th"), actor: ticketActor(profile), action: "Enviado à Lixeira", description: "Chamado removido da fila principal sem apagar o histórico.", createdAt: now });
    const saved = await saveTicketState(env,current,state,profile,"trash",ticket,`Chamado ${ticket.number} enviado à Lixeira.`,before);
    return json(ticketResponse(state,profile,ticket,saved));
  }
  const restoreTicketMatch = pathname.match(/^\/api\/tickets\/([^/]+)\/restore$/);
  if (restoreTicketMatch && request.method === "POST") {
    if (!ticketManager(profile)) return json({ error: "Somente Guilherme Muniz ou Jessica Rodrigues podem restaurar chamados." },403);
    const current = sessionData, state = current.state, ticket = (state.tickets || []).find(item => item.id === restoreTicketMatch[1]);
    if (!ticket || !ticket.deletedAt) return json({ error: "Chamado não encontrado na Lixeira." },404);
    const before = JSON.parse(JSON.stringify(ticket)), now = new Date().toISOString();
    delete ticket.deletedAt; delete ticket.deletedBy; delete ticket.deletedByName; ticket.updatedAt = now;
    ticket.history.unshift({ id: ticketId("th"), actor: ticketActor(profile), action: "Restauração", description: "Chamado restaurado para a fila principal.", createdAt: now });
    addTicketNotifications(state,[ticket.requester],ticket,"Restauração",`${ticket.number} foi restaurado para a fila de atendimento.`,profile.email);
    const saved = await saveTicketState(env,current,state,profile,"restore",ticket,`Chamado ${ticket.number} restaurado da Lixeira.`,before);
    return json(ticketResponse(state,profile,ticket,saved));
  }
  const purgeTicketMatch = pathname.match(/^\/api\/tickets\/([^/]+)\/permanent$/);
  if (purgeTicketMatch && request.method === "DELETE") {
    if (!ticketManager(profile)) return json({ error: "Somente Guilherme Muniz ou Jessica Rodrigues podem excluir chamados definitivamente." },403);
    const body = await request.json().catch(()=>({})), current = sessionData, state = current.state, index = (state.tickets || []).findIndex(item => item.id === purgeTicketMatch[1]), ticket = state.tickets[index];
    if (!ticket || !ticket.deletedAt) return json({ error: "O chamado precisa estar na Lixeira antes da exclusão definitiva." },409);
    if (String(body.confirmNumber || "").trim() !== ticket.number) return json({ error: `Digite ${ticket.number} para confirmar a exclusão definitiva.` },400);
    if (env.BUCKET) await Promise.all((ticket.attachments || []).map(item => env.BUCKET.delete(item.key).catch(()=>null)));
    state.tickets.splice(index,1); state.ticketNotifications = (state.ticketNotifications || []).filter(item => item.ticketId !== ticket.id);
    const saved = await saveTicketState(env,current,state,profile,"delete_permanent",ticket,`Chamado ${ticket.number} excluído definitivamente.`,ticket);
    return json({ok:true,deletedTicketId:ticket.id,...saved,notifications:(state.ticketNotifications||[]).filter(item=>item.recipientEmail===profile.email)});
  }
  if (ticketMatch && request.method === "PATCH") {
    if (!ticketManager(profile)) return json({ error: "Seu perfil não possui permissão para gerenciar chamados." },403);
    const body = await request.json(), current = sessionData, state = current.state, ticket = (state.tickets || []).find(item => item.id === ticketMatch[1]);
    if (!ticket) return json({ error: "Chamado não encontrado." },404);
    if (ticket.deletedAt) return json({ error: "Restaure o chamado antes de alterar o atendimento." },409);
    const before = JSON.parse(JSON.stringify(ticket)), changes = [], now = new Date().toISOString();
    if (body.status != null && TICKET_STATUSES.has(body.status) && body.status !== ticket.status) { changes.push(`Status: ${ticket.status} → ${body.status}`); ticket.status = body.status; }
    if (body.priority != null && TICKET_PRIORITIES.has(body.priority) && body.priority !== ticket.priority) { changes.push(`Prioridade: ${ticket.priority} → ${body.priority}`); ticket.priority = body.priority; }
    if (body.sector != null && ticket.sector !== TICKET_RESPONSIBLE_SECTOR) { changes.push(`Setor: ${ticket.sector} → ${TICKET_RESPONSIBLE_SECTOR}`); ticket.sector = TICKET_RESPONSIBLE_SECTOR; }
    if (body.categoryId != null && (state.ticketCategories || []).some(item => item.id === body.categoryId && item.active !== false) && body.categoryId !== ticket.categoryId) { changes.push("Categoria alterada"); ticket.categoryId = body.categoryId; }
    if (Array.isArray(body.tags)) ticket.tags = [...new Set(body.tags.filter(id => (state.ticketTags || []).some(tag => tag.id === id && tag.active !== false)))];
    if (ticket.responsibleEmail !== TICKET_ADMIN_EMAIL || ticket.responsibleName !== TICKET_ADMIN_NAME) { ticket.responsibleEmail = TICKET_ADMIN_EMAIL; ticket.responsibleName = TICKET_ADMIN_NAME; changes.push("Responsável centralizado em Guilherme Muniz"); }
    if (body.solution !== undefined) ticket.solution = cleanText(body.solution,5000);
    if (["Resolvido","Concluído"].includes(ticket.status) && ticket.solution.length < 10) return json({ error: "Registre a solução aplicada antes de resolver o chamado." },400);
    if (!changes.length && ticket.solution === before.solution && JSON.stringify(ticket.tags) === JSON.stringify(before.tags)) return json({ error: "Nenhuma alteração foi informada." },400);
    ticket.updatedAt = now; ticket.concludedAt = ["Resolvido","Concluído"].includes(ticket.status) ? (ticket.concludedAt || now) : null;
    ticket.history.unshift({ id: ticketId("th"), actor: ticketActor(profile), action: ["Resolvido","Concluído"].includes(ticket.status) ? "Resolução" : "Atualização", description: changes.join(" · ") || "Solução ou etiquetas atualizadas.", createdAt: now });
    const recipients = [ticket.requester, ticket.responsibleEmail && {email:ticket.responsibleEmail}, ...activeTicketManagers(state)];
    addTicketNotifications(state,recipients,ticket,["Resolvido","Concluído"].includes(ticket.status) ? "Resolução" : "Atualização",`${ticket.number}: ${changes.join(" · ") || "informações atualizadas"}.`,profile.email);
    const saved = await saveTicketState(env,current,state,profile,"update",ticket,`Chamado ${ticket.number} atualizado.`,before);
    return json(ticketResponse(state,profile,ticket,saved));
  }
  const commentMatch = pathname.match(/^\/api\/tickets\/([^/]+)\/comments$/);
  if (commentMatch && request.method === "POST") {
    const body = await request.json(), current = sessionData, state = current.state, ticket = (state.tickets || []).find(item => item.id === commentMatch[1]);
    if (!ticket || !ticketVisibleTo(profile,ticket) || ticket.deletedAt) return json({ error: "Chamado não encontrado, excluído ou sem acesso." },404);
    const text = cleanText(body.body,3000), type = ["Comentário","Solicitação de informação","Resposta"].includes(body.type) ? body.type : "Comentário";
    if (text.length < 2) return json({ error: "Escreva uma mensagem antes de enviar." },400);
    if (type === "Solicitação de informação" && !ticketManager(profile)) return json({ error: "Apenas a gestão pode solicitar informações adicionais." },403);
    const now = new Date().toISOString(), comment = { id: ticketId("tc"), author: ticketActor(profile), body: text, type, createdAt: now };
    ticket.comments.push(comment); ticket.updatedAt = now;
    if (type === "Solicitação de informação") { ticket.status = "Aguardando informações"; ticket.history.unshift({ id: ticketId("th"), actor: ticketActor(profile), action: type, description: text, createdAt: now }); }
    addTicketNotifications(state,[ticket.requester,ticket.responsibleEmail&&{email:ticket.responsibleEmail},...activeTicketManagers(state)],ticket,type,`${ticket.number}: ${type.toLowerCase()} de ${profile.name}.`,profile.email);
    const saved = await saveTicketState(env,current,state,profile,"comment",ticket,`${type} adicionada ao chamado ${ticket.number}.`);
    return json({...ticketResponse(state,profile,ticket,saved),comment},201);
  }
  const readTicketNotifications = pathname.match(/^\/api\/tickets\/([^/]+)\/notifications\/read$/);
  if (readTicketNotifications && request.method === "POST") {
    const current = sessionData, state = current.state; let changed = false;
    for (const item of state.ticketNotifications || []) if (item.ticketId === readTicketNotifications[1] && item.recipientEmail === profile.email && !item.readAt) { item.readAt = new Date().toISOString(); changed = true; }
    if (!changed) return json({ok:true,version:current.version});
    const ticket = (state.tickets || []).find(item=>item.id===readTicketNotifications[1]);
    const saved = await saveTicketState(env,current,state,profile,"read_notifications",ticket,"Notificações do chamado visualizadas.");
    return json({ok:true,...saved});
  }
  if ((pathname === "/api/ticket-categories" || pathname === "/api/ticket-tags") && request.method === "POST") {
    if (!ticketManager(profile)) return json({ error: "Seu perfil não possui permissão para criar classificações." },403);
    const body = await request.json(), current = sessionData, state = current.state, key = pathname.endsWith("categories") ? "ticketCategories" : "ticketTags";
    const label = cleanText(body.label,60), id = normalizedKey(label).replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
    if (label.length < 2 || !id) return json({ error: "Informe um nome válido." },400);
    if ((state[key] || []).some(item => normalizedKey(item.label) === normalizedKey(label))) return json({ error: "Esta classificação já existe." },409);
    const item = { id: `${id}-${crypto.randomUUID().slice(0,5)}`, label, color: /^#[0-9a-f]{6}$/i.test(body.color) ? body.color : "#A1A1AA", active: true, system: false };
    state[key].push(item);
    const saved = await saveTicketState(env,current,state,profile,"create_classification",null,`${key === "ticketCategories" ? "Categoria" : "Etiqueta"} de chamados criada: ${label}.`);
    return json({ok:true,item,...saved},201);
  }
  const ticketClassificationMatch = pathname.match(/^\/api\/ticket-(categories|tags)\/([^/]+)$/);
  if (ticketClassificationMatch && request.method === "PATCH") {
    if (!ticketManager(profile)) return json({ error: "Somente Guilherme Muniz ou Jessica Rodrigues podem gerenciar classificações." },403);
    const body = await request.json(), current = sessionData, state = current.state, key = ticketClassificationMatch[1] === "categories" ? "ticketCategories" : "ticketTags", item = (state[key] || []).find(entry => entry.id === ticketClassificationMatch[2]);
    if (!item) return json({ error: "Classificação não encontrada." },404);
    const before = JSON.parse(JSON.stringify(item)), label = body.label == null ? item.label : cleanText(body.label,60), color = body.color == null ? item.color : String(body.color), active = body.active == null ? item.active !== false : Boolean(body.active);
    if (label.length < 2) return json({ error: "Informe um nome com pelo menos 2 caracteres." },400);
    if ((state[key] || []).some(entry => entry.id !== item.id && normalizedKey(entry.label) === normalizedKey(label))) return json({ error: "Já existe outra classificação com este nome." },409);
    if (key === "ticketCategories" && !active && (state.ticketCategories || []).filter(entry => entry.active !== false && entry.id !== item.id).length === 0) return json({ error: "Mantenha pelo menos uma categoria ativa para permitir a abertura de chamados." },409);
    item.label = label; item.color = /^#[0-9a-f]{6}$/i.test(color) ? color : item.color; item.active = active; item.updatedAt = new Date().toISOString(); item.updatedBy = profile.email;
    const saved = await saveTicketState(env,current,state,profile,"update_classification",null,`${key === "ticketCategories" ? "Categoria" : "Etiqueta"} ${item.label} ${active ? "ativada/atualizada" : "inativada"}.`,before);
    return json({ok:true,item,...saved});
  }
  const attachmentMatch = pathname.match(/^\/api\/tickets\/([^/]+)\/attachments$/);
  if (attachmentMatch && request.method === "POST") {
    if (!env.BUCKET) return json({ error: "Armazenamento de anexos indisponível." },503);
    const current = sessionData, state = current.state, ticket = (state.tickets || []).find(item => item.id === attachmentMatch[1]);
    if (!ticket || !ticketVisibleTo(profile,ticket) || ticket.deletedAt) return json({ error: "Chamado não encontrado, excluído ou sem acesso." },404);
    const form = await request.formData(), files = form.getAll("files").filter(file => file && typeof file.arrayBuffer === "function");
    const allowed = new Set(["image/png","image/jpeg","image/webp","image/gif","application/pdf","text/plain","text/csv","application/zip","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.openxmlformats-officedocument.presentationml.presentation"]);
    if (!files.length || files.length > 5 || (ticket.attachments || []).length + files.length > 10) return json({ error: "Envie de 1 a 5 arquivos por vez, respeitando o limite de 10 anexos por chamado." },400);
    if (files.some(file => file.size > 10 * 1024 * 1024 || (!allowed.has(file.type) && file.type))) return json({ error: "Cada arquivo deve ter até 10 MB e usar um formato permitido." },400);
    const stored = [], now = new Date().toISOString();
    try {
      for (const file of files) {
        const name = safeFilename(file.name), key = `tickets/${ticket.id}/${crypto.randomUUID()}-${name}`;
        await env.BUCKET.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:file.type || "application/octet-stream"},customMetadata:{ticketId:ticket.id,uploadedBy:profile.email,originalName:name}});
        const attachment = { id: ticketId("ta"), name, key, size: file.size, type: file.type || "application/octet-stream", uploadedAt: now, uploadedBy: profile.email };
        ticket.attachments.push(attachment); stored.push(attachment);
      }
      ticket.updatedAt = now; ticket.history.unshift({ id: ticketId("th"), actor: ticketActor(profile), action: "Anexos", description: `${stored.length} arquivo(s) anexado(s).`, createdAt: now });
      addTicketNotifications(state,[ticket.requester,ticket.responsibleEmail&&{email:ticket.responsibleEmail},...activeTicketManagers(state)],ticket,"Anexos",`${ticket.number} recebeu ${stored.length} novo(s) anexo(s).`,profile.email);
      const saved = await saveTicketState(env,current,state,profile,"attachment",ticket,`${stored.length} anexo(s) incluído(s) no chamado ${ticket.number}.`);
      return json({...ticketResponse(state,profile,ticket,saved),attachments:stored},201);
    } catch (error) {
      await Promise.all(stored.map(item => env.BUCKET.delete(item.key).catch(()=>null)));
      throw error;
    }
  }
  const attachmentDownload = pathname.match(/^\/api\/ticket-attachments\/([^/]+)$/);
  if (attachmentDownload && request.method === "GET") {
    if (!env.BUCKET) return json({ error: "Armazenamento de anexos indisponível." },503);
    const current = sessionData; let ticket = null, attachment = null;
    for (const candidate of current.state.tickets || []) { const found = (candidate.attachments || []).find(item => item.id === attachmentDownload[1]); if (found) { ticket = candidate; attachment = found; break; } }
    if (!ticket || !attachment || !ticketVisibleTo(profile,ticket)) return json({ error: "Anexo não encontrado ou sem acesso." },404);
    const object = await env.BUCKET.get(attachment.key); if (!object) return json({ error: "Arquivo não encontrado no armazenamento." },404);
    const headers = new Headers({"content-type":attachment.type || "application/octet-stream","content-disposition":`attachment; filename*=UTF-8''${encodeURIComponent(attachment.name)}`,"cache-control":"private, no-store","x-content-type-options":"nosniff"});
    return new Response(object.body,{headers});
  }
  if (pathname === "/api/assistant/action" && request.method === "POST") {
    if (!hasPermission(profile,"manage_operations")) return json({ error: "Seu perfil pode consultar o Atlas, mas não possui permissão para criar estudos, cenários ou árvores." },403);
    const body = await request.json();
    if (body.confirmed !== true) return json({ error: "Esta ação exige confirmação explícita antes da execução." },400);
    const action = cleanText(body.action,60), allowedActions = new Set(["create_scenario","create_study","create_tree_snapshot"]);
    if (!allowedActions.has(action)) return json({ error: "Ação operacional não reconhecida ou não autorizada." },400);
    const current = sessionData;
    if (Number(body.version) !== Number(current.version)) return json({ error: "CONFLICT", currentVersion: current.version },409);
    const state = current.state, product = (state.products || []).find(item => item.id === body.productId);
    if (!assistantProductAllowed(state,profile,product)) return json({ error: "Produto inexistente, inativo ou fora do escopo de acesso deste usuário." },404);
    const route = assistantActiveRoute(state,product.id), operations = assistantRouteOperations(state,route);
    if (!route || !operations.length) return json({ error: "O produto não possui roteiro ativo com operações válidas." },400);
    const now = new Date().toISOString(), suffix = crypto.randomUUID().slice(0,8);
    if (action === "create_study") {
      state.studies ||= [];
      const study = { id:`study-atlas-${suffix}`, name:cleanText(body.name,140)||`Estudo ${product.code} · Atlas Quantum`, productId:product.id, routeId:route.id, status:"Rascunho", owner:profile.email, objective:cleanText(body.objective,500)||"Análise de capacidade solicitada ao Atlas Quantum", period:["Diário","Semanal","Mensal"].includes(body.period)?body.period:"Diário", demand:Math.max(0,Number(body.demand)||0), createdAt:now, updatedAt:now, scenarioIds:[], source:"Atlas Quantum" };
      state.studies.push(study);
      const saved = await saveAssistantState(env,current,state,profile,"create","study",study.id,`Atlas Quantum criou o estudo ${study.name}.`,study);
      return json({ok:true,result:{type:"study",id:study.id,name:study.name,productId:product.id},...saved},201);
    }
    if (action === "create_tree_snapshot") {
      state.assistantTrees ||= [];
      const resourceIds = [...new Set(operations.map(item=>item.resourceId).filter(Boolean))];
      const operatorIds = [...new Set(operations.map(item=>item.allocatedOperatorId).filter(Boolean))];
      const tree = { id:`tree-atlas-${suffix}`, name:cleanText(body.name,140)||`Árvore produtiva ${product.code}`, productId:product.id, routeId:route.id, operationIds:operations.map(item=>item.id), resourceIds, operatorIds, status:"Rascunho", createdBy:profile.email, createdAt:now, source:"Atlas Quantum", officialStructureChanged:false };
      state.assistantTrees.push(tree);
      const saved = await saveAssistantState(env,current,state,profile,"create","production_tree_snapshot",tree.id,`Atlas Quantum criou uma árvore produtiva derivada para ${product.code}.`,tree);
      return json({ok:true,result:{type:"tree",id:tree.id,name:tree.name,productId:product.id,operations:tree.operationIds.length,resources:resourceIds.length,operators:operatorIds.length},...saved},201);
    }
    const operatorCount = Math.max(1,Math.min(100,Number(body.operatorCount)||0)), sector = cleanText(body.sector,100);
    if (!sector || !Number(body.operatorCount)) return json({ error: "Informe o setor e a quantidade de operadores para criar a simulação." },400);
    const candidates = assistantOperationalOperators(state,product,sector), skills = state.skills || [];
    const qualified = candidates.map(operator=>({operator,operationIds:operations.filter(operation=>skills.some(skill=>skill.operatorId===operator.id&&skill.operationId===operation.id&&Number(skill.level||0)>=2)).map(operation=>operation.id)})).filter(item=>item.operationIds.length).sort((a,b)=>b.operationIds.length-a.operationIds.length);
    if (qualified.length < operatorCount) return json({ error:`Foram localizados apenas ${qualified.length} operadores ativos e habilitados no setor informado.`,available:qualified.length },400);
    const selected = qualified.slice(0,operatorCount), assignmentMap = new Map(selected.map(item=>[item.operator.id,[]]));
    for (const operation of operations) {
      const options = selected.filter(item=>item.operationIds.includes(operation.id)).sort((a,b)=>assignmentMap.get(a.operator.id).length-assignmentMap.get(b.operator.id).length);
      if (options[0]) assignmentMap.get(options[0].operator.id).push(operation.id);
    }
    const assignments = [...assignmentMap].filter(([,operationIds])=>operationIds.length).map(([operatorId,operationIds])=>({operatorId,operationIds}));
    const unassigned = operations.filter(operation=>!assignments.some(item=>item.operationIds.includes(operation.id)));
    state.scenarios ||= [];
    const scenario = { id:`scenario-atlas-${suffix}`, name:cleanText(body.name,140)||`Simulação ${product.code} · ${operatorCount} operadores`, productId:product.id, status:"Simulação", assignments, createdBy:profile.email, createdAt:now, source:"Atlas Quantum", assumptions:{operatorCount,sector}, warnings:unassigned.map(item=>`Sem operador habilitado: ${item.name}`) };
    state.scenarios.push(scenario);
    const saved = await saveAssistantState(env,current,state,profile,"create","scenario",scenario.id,`Atlas Quantum criou ${scenario.name}.`,scenario);
    return json({ok:true,result:{type:"scenario",id:scenario.id,name:scenario.name,productId:product.id,operators:assignments.length,assignedOperations:operations.length-unassigned.length,unassignedOperations:unassigned.length},...saved},201);
  }
  if (pathname === "/api/state" && request.method === "PUT") {
    const body = await request.json();
    if (!body || typeof body.state !== "object" || Array.isArray(body.state)) return json({ error: "Estado inválido" }, 400);
    const current = sessionData;
    if (Number(body.version) !== Number(current.version)) return json({ error: "CONFLICT", current: { ...current, state: safeTicketState(current.state, profile) } }, 409);
    const entityType = String(body.entityType || "system").slice(0, 80);
    const action = String(body.action || "update").slice(0, 40);
    const requiredPermission = requiredMutationPermission(entityType, action);
    if (requiredPermission && !hasPermission(profile,requiredPermission)) return json({ error: "Seu perfil não possui permissão para realizar esta alteração." }, 403);
    const lifecycleAudit=lifecycleMutationAudit(current.state,body.state);
    for(const permission of lifecycleAudit.permissions)if(!hasPermission(profile,permission))return json({error:"A alteração de ciclo de vida exige a permissão administrativa correspondente."},403);
    for(const removed of lifecycleAudit.removed)if(deletionDependencies(current.state,removed).length)return json({error:"Exclusão definitiva bloqueada: o registro possui vínculos ou histórico. Inative ou arquive o registro."},409);
    const currentUsers = current.state.users || [], nextUsers = body.state.users || [];
    const usersChanged = !sameUsers(currentUsers,nextUsers,true);
    const currentGroups=current.state.accessGroups||[],nextGroups=body.state.accessGroups||[];
    const accessGroupsChanged=!sameJson(currentGroups,nextGroups);
    if (entityType === "appearance") {
      const currentOthers = currentUsers.filter(item=>item.id!==profile.id), nextOthers = nextUsers.filter(item=>item.id!==profile.id);
      if (!sameUsers(currentUsers,nextUsers,false) || !sameUsers(currentOthers,nextOthers,true)) return json({ error: "A preferência visual só pode alterar o perfil da sessão atual." }, 403);
    } else if (entityType === "workspace") {
      const currentOthers = currentUsers.filter(item=>item.id!==profile.id), nextOthers = nextUsers.filter(item=>item.id!==profile.id);
      if (!sameUsersExcept(currentUsers,nextUsers,["workspace"]) || !sameUsers(currentOthers,nextOthers,true)) return json({ error: "As preferências de navegação só podem alterar o perfil da sessão atual." }, 403);
    } else if (usersChanged) {
      if (!["user","access_group"].includes(entityType) || !hasPermission(profile,"manage_users")) return json({ error: "Alterações de usuários exigem a permissão Gerenciar usuários." }, 403);
      if (changedOwner(currentUsers,nextUsers) && !profile.isOwner) return json({ error: "A proprietária principal não pode ser alterada por outro administrador." }, 403);
      if (grantsAdministration(currentUsers,nextUsers) && !hasPermission(profile,"manage_admins")) return json({ error: "Seu perfil não pode conceder ou revogar administração." }, 403);
      if (nextUsers.some(item=>!Array.isArray(item.permissionIds)||item.permissionIds.some(id=>!ALL_PERMISSION_IDS.includes(id)))) return json({ error: "A matriz de permissões contém valores inválidos." }, 400);
      if (nextUsers.some(item=>!TICKET_MANAGER_EMAILS.has(String(item.email||"").toLowerCase())&&(item.permissionIds||[]).includes("manage_tickets"))) return json({ error: "A gestão geral de chamados é exclusiva de Guilherme Muniz e Jessica Rodrigues." }, 400);
    }
    if(accessGroupsChanged){
      if(entityType!=="access_group"||!hasPermission(profile,"manage_users"))return json({error:"Alterações de grupos exigem a permissão Gerenciar usuários."},403);
      if(changesGroupAdministration(currentGroups,nextGroups)&&!hasPermission(profile,"manage_admins"))return json({error:"Seu perfil não pode conceder ou revogar administração por grupos."},403);
      if(nextGroups.some(group=>!group.id||!String(group.name||"").trim()||!Array.isArray(group.permissionIds)||group.permissionIds.some(id=>!ALL_PERMISSION_IDS.includes(id))||!Array.isArray(group.moduleIds)||group.moduleIds.some(id=>!ALL_MODULE_IDS.includes(id))||!Array.isArray(group.companyIds)||group.companyIds.some(id=>!EAP_OPERATIONAL_COMPANIES.has(String(id).toLowerCase()))))return json({error:"A configuração do grupo contém módulos, empresas ou permissões inválidas."},400);
      if(nextGroups.some(group=>(group.permissionIds||[]).includes("manage_tickets")))return json({error:"A gestão geral de chamados não pode ser atribuída por grupo."},400);
    }
    for (const key of ["tickets","ticketCategories","ticketTags","ticketNotifications","ticketCounter"]) body.state[key] = current.state[key];
    // Reaplique o escopo corporativo no servidor para impedir que clientes antigos
    // ou payloads manipulados reintroduzam produtos e operadores fora de ES/VRA/FAM.
    applyOperatorPolicy(body.state);
    applyCanionPolicy(body.state);
    applyComponentProductPolicy(body.state);
    applyTargetResetPolicy(body.state);
    applyProductPolicy(body.state);
    applyResourcePolicy(body.state);
    applySkillScalePolicy(body.state);
    const skillKeys=new Set(),operationById=new Map((body.state.operations||[]).map(operation=>[operation.id,operation])),operatorIds=new Set((body.state.operators||[]).map(operator=>operator.id));
    for(const skill of body.state.skills||[]){
      const key=String(skill.operatorId||"")+":"+String(skill.operationId||""),operation=operationById.get(skill.operationId),level=Number(skill.level);
      if(!operatorIds.has(skill.operatorId)||!operation||skill.productId!==operation.productId||!Number.isInteger(level)||level<1||level>5||skillKeys.has(key))return json({error:"A avaliação de habilidade deve vincular um operador existente a uma operação do mesmo produto, com nível de 1 a 5 e sem duplicidade."},400);
      skillKeys.add(key);
    }
    const nextVersion = current.version + 1;
    const now = new Date().toISOString();
    const summary = String(body.summary || "Dados produtivos atualizados").slice(0, 500);
    const entityId = String(body.entityId || "main").slice(0, 120);
    const reason = body.reason ? String(body.reason).slice(0, 500) : null;
    await env.DB.batch([
      env.DB.prepare("UPDATE app_state SET version = ?, data = ?, updated_at = ?, updated_by = ? WHERE id = ? AND version = ?")
        .bind(nextVersion, JSON.stringify(body.state), now, user.email, "main", current.version),
      env.DB.prepare("INSERT INTO audit_log (actor_id, actor_email, action, entity_type, entity_id, summary, before_value, after_value, reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(user.id, user.email, action, entityType, entityId, summary, body.before ? JSON.stringify(body.before).slice(0, 5000) : null, body.after ? JSON.stringify(body.after).slice(0, 5000) : null, reason, now),
    ]);
    return json({ ok: true, version: nextVersion, updatedAt: now, updatedBy: user.email });
  }
  if (pathname === "/api/backup" && request.method === "GET") {
    if (!hasPermission(profile,"backup_restore")) return json({ error: "Seu perfil não possui permissão para exportar backups." }, 403);
    const data = sessionData;
    return new Response(JSON.stringify({ exportedAt: new Date().toISOString(), ...data, state: safeTicketState(data.state,profile) }, null, 2), {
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
      const immutableAsset = url.searchParams.get("v") === RELEASE;
      const assetCache = immutableAsset ? "public, max-age=31536000, immutable" : "no-cache, must-revalidate";
      if (url.pathname === "/app.css") return new Response(CSS, { headers: { "content-type": "text/css; charset=utf-8", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/gemeo-digital.jpg") return new Response(Uint8Array.from(atob(__TWIN_LOGO__),c=>c.charCodeAt(0)),{headers:{"content-type":"image/jpeg","cache-control":"public, max-age=3600"}});
      if (url.pathname === "/app.js") return new Response(CLIENT_JS, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/twin.js") return new Response(TWIN_JS, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/flow.js") return new Response(FLOW_JS, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/reports.js") return new Response(REPORTS_JS, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/excel.js") return new Response(EXCEL_JS, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/manifest.webmanifest") return new Response(MANIFEST, { headers: { "content-type": "application/manifest+json; charset=utf-8", "cache-control": "no-cache, must-revalidate", "x-eap-release": RELEASE } });
      if (url.pathname === "/sw.js") return new Response(SERVICE_WORKER, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-cache, no-store, must-revalidate", "service-worker-allowed": "/", "x-eap-release": RELEASE } });
      if (url.pathname === "/eap-official-icon-v2-32.png") return new Response(APP_ICON_32, { headers: { "content-type": "image/png", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/eap-official-icon-v2-64.png") return new Response(APP_ICON_64, { headers: { "content-type": "image/png", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/eap-official-icon-v2-192.png") return new Response(APP_ICON_192, { headers: { "content-type": "image/png", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/eap-official-icon-v2-512.png") return new Response(APP_ICON_512, { headers: { "content-type": "image/png", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/eap-app-blue-v1-32.png") return new Response(APP_ICON_32, { headers: { "content-type": "image/png", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/eap-app-blue-v1-64.png") return new Response(APP_ICON_64, { headers: { "content-type": "image/png", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/eap-app-blue-v1-192.png") return new Response(APP_ICON_192, { headers: { "content-type": "image/png", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/eap-app-blue-v1-512.png") return new Response(APP_ICON_512, { headers: { "content-type": "image/png", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (url.pathname === "/eap-system-gray-v1.png") return new Response(SYSTEM_ICON, { headers: { "content-type": "image/png", "cache-control": assetCache, "x-eap-release": RELEASE } });
      if (["/eap-app-icon-32.png","/eap-rounded-icon-v4-32.png"].includes(url.pathname)) return new Response(APP_ICON_32, { headers: { "content-type": "image/png", "cache-control": "no-cache, must-revalidate", "x-eap-icon-release": RELEASE } });
      if (["/eap-app-icon-64.png","/eap-rounded-icon-v4-64.png"].includes(url.pathname)) return new Response(APP_ICON_64, { headers: { "content-type": "image/png", "cache-control": "no-cache, must-revalidate", "x-eap-icon-release": RELEASE } });
      if (["/eap-app-icon-192.png","/eap-rounded-icon-v4-192.png"].includes(url.pathname)) return new Response(APP_ICON_192, { headers: { "content-type": "image/png", "cache-control": "no-cache, must-revalidate", "x-eap-icon-release": RELEASE } });
      if (["/eap-app-icon-512.png","/eap-rounded-icon-v4-512.png"].includes(url.pathname)) return new Response(APP_ICON_512, { headers: { "content-type": "image/png", "cache-control": "no-cache, must-revalidate", "x-eap-icon-release": RELEASE } });
      if (url.pathname === "/eap-factory-2026-32.png") return new Response(APP_ICON_32, { headers: { "content-type": "image/png", "cache-control": "public, max-age=31536000, immutable" } });
      if (url.pathname === "/eap-factory-2026-64.png") return new Response(APP_ICON_64, { headers: { "content-type": "image/png", "cache-control": "public, max-age=31536000, immutable" } });
      if (url.pathname === "/eap-factory-2026-192.png") return new Response(APP_ICON_192, { headers: { "content-type": "image/png", "cache-control": "public, max-age=31536000, immutable" } });
      if (url.pathname === "/eap-factory-2026-512.png") return new Response(APP_ICON_512, { headers: { "content-type": "image/png", "cache-control": "public, max-age=31536000, immutable" } });
      if (url.pathname === "/eap-login-cosmic-waves.png") return new Response(LOGIN_COSMIC_WAVES, { headers: { "content-type": "image/png", "cache-control": assetCache } });
      if (url.pathname === "/offline.html") return new Response(OFFLINE_HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": assetCache } });
      if (url.pathname === "/" || url.pathname === "/index.html") return new Response(HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-eap-release": RELEASE } });
      return new Response("Não encontrado", { status: 404 });
    } catch (error) {
      if (error?.message === "TICKET_CONFLICT") return json({ error: "O chamado foi atualizado em outra sessão. Recarregue os dados e tente novamente." }, 409);
      return json({ error: "Falha interna", detail: String(error?.message || error) }, 500);
    }
  },
};
