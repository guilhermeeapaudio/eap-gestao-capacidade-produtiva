(() => {
  "use strict";
  const L = window.CapacityLogic;
  const STORAGE_KEY = "planejamento-capacidade-v1";
  const nowLabel = () => new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date());
  const uid = (prefix = "id") => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const esc = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
  const fmt = (value, digits = 0) => Number(value || 0).toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const pct = (value) => `${fmt(value, Number(value) % 1 ? 1 : 0)}%`;

  function initialState() {
    return {
      settings: { productiveMinutes: 508 },
      products: [
        {
          id: "p400", code: "P400-8", name: "Driver", demand: 400, selectedScenarioId: "p400-c",
          operations: [
            { id: "p400-1", number: 1, description: "Montar o driver: conjunto, reparo e tampa", seconds: 25, responsibles: ["João Paulo"] },
            { id: "p400-2", number: 2, description: "Configurar curva de resposta", seconds: 0, responsibles: ["Sebastião"] },
            { id: "p400-3", number: 3, description: "Realizar teste de exaustão", seconds: 0, responsibles: ["Leonardo", "Rafael"] },
            { id: "p400-4", number: 4, description: "Verificar conformidade eletroacústica", seconds: 0, responsibles: ["Emerson"] },
            { id: "p400-5", number: 5, description: "Identificar e etiquetar o driver", seconds: 19, responsibles: ["Francisco Jonathan"] },
            { id: "p400-6", number: 6, description: "Limpar e proteger o driver", seconds: 23, responsibles: ["Francisco Jailton", "Francisco Jonathan", "Francisco de Assis"] },
            { id: "p400-7", number: 7, description: "Embalar individualmente o driver", seconds: 14, responsibles: ["Francisco Jailton", "Francisco Jonathan", "Francisco de Assis"] },
            { id: "p400-8", number: 8, description: "Fechar com filme poliolefínico", seconds: 26, responsibles: ["Francisco Jailton", "Francisco Jonathan", "Francisco de Assis"] },
            { id: "p400-9", number: 9, description: "Embalar em caixa master", seconds: 78, responsibles: ["Francisco Jailton", "Francisco Jonathan", "Francisco de Assis"] },
            { id: "p400-10", number: 10, description: "Arquear a caixa master", seconds: 54, responsibles: ["Francisco Jailton", "Francisco Jonathan", "Francisco de Assis"] },
          ],
          scenarios: [
            { id: "p400-a", name: "A · Fluxo concentrado", validated: false, notes: "Uma pessoa executa as cinco operações finais.", assignments: [{ id: "a1", label: "Posto único", person: "Francisco Jailton", operationIds: ["p400-6", "p400-7", "p400-8", "p400-9", "p400-10"] }] },
            { id: "p400-b", name: "B · Duas pessoas", validated: false, notes: "Caixa master separada; as quatro operações restantes limitam o fluxo.", assignments: [
              { id: "b1", label: "Caixa master", person: "Francisco de Assis", operationIds: ["p400-9"] },
              { id: "b2", label: "Demais operações", person: "Francisco Jailton", operationIds: ["p400-6", "p400-7", "p400-8", "p400-10"] },
            ] },
            { id: "p400-c", name: "C · Três pessoas", validated: false, notes: "Caixa master limita o fluxo. Jonathan também etiqueta, acrescentando 19 s à carga integrada.", assignments: [
              { id: "c1", label: "Caixa master", person: "Francisco de Assis", operationIds: ["p400-9"] },
              { id: "c2", label: "Arqueação + limpeza", person: "Francisco Jailton", operationIds: ["p400-10", "p400-6"] },
              { id: "c3", label: "Filme + embalagem + etiqueta", person: "Francisco Jonathan", operationIds: ["p400-8", "p400-7", "p400-5"] },
            ] },
            { id: "p400-proposta", name: "Proposta · Meta 400", validated: false, notes: "Proposta a validar em campo. O tempo atual da caixa master permanece em 78 s na base.", assignments: [
              { id: "pr1", label: "Caixa master proposta", person: "Francisco de Assis", operationIds: ["p400-9"], loadOverride: 76.2 },
              { id: "pr2", label: "Arqueação + embalagem individual", person: "Francisco Jailton", operationIds: ["p400-10", "p400-7"] },
              { id: "pr3", label: "Limpeza + filme + etiqueta", person: "Francisco Jonathan", operationIds: ["p400-6", "p400-8", "p400-5"] },
            ] },
          ],
          fieldConditions: "Validar sequência, paralelismo, abastecimento, qualidade, pausas e perdas.",
        },
        {
          id: "tampa", code: "0802036", name: "Tampa Driver P400", demand: 800, selectedScenarioId: "tampa-2",
          operations: [
            { id: "tampa-1", number: 1, description: "Inspecionar, posicionar e aplicar adesivo", seconds: 19, responsibles: ["Maria", "Leidiane"] },
            { id: "tampa-2", number: 2, description: "Injetar cola e instalar o oring", seconds: 23, responsibles: ["Maria", "Leidiane"] },
          ],
          scenarios: [
            { id: "tampa-1p", name: "Uma pessoa", validated: false, notes: "As duas etapas são sequenciais no mesmo posto.", assignments: [{ id: "t1", label: "Posto único", person: "Leidiane", operationIds: ["tampa-1", "tampa-2"] }] },
            { id: "tampa-2", name: "Duas pessoas", validated: false, notes: "Uma pessoa por etapa; a etapa de 23 s limita o fluxo.", assignments: [
              { id: "t2a", label: "Adesivo", person: "Maria", operationIds: ["tampa-1"] },
              { id: "t2b", label: "Cola + oring", person: "Leidiane", operationIds: ["tampa-2"] },
            ] },
          ], fieldConditions: "Validar duas pessoas no turno e compartilhamento de Leidiane com o conjunto magnético.",
        },
        {
          id: "kit", code: "1902017", name: "Kit parafusos", demand: 1500, selectedScenarioId: "kit-1",
          operations: [{ id: "kit-1op", number: 1, description: "Montar kit de parafuso", seconds: 21, responsibles: ["Roberto"] }],
          scenarios: [
            { id: "kit-1", name: "Um posto", validated: false, notes: "Roberto no posto dedicado.", assignments: [{ id: "k1", label: "Montagem", person: "Roberto", operationIds: ["kit-1op"] }] },
            { id: "kit-2", name: "Dois postos paralelos", validated: false, parallel: true, notes: "Capacidades somadas porque os postos executam a mesma etapa de forma independente.", assignments: [
              { id: "k2a", label: "Posto paralelo 1", person: "Roberto", operationIds: ["kit-1op"] },
              { id: "k2b", label: "Posto paralelo 2", person: "A definir", operationIds: ["kit-1op"] },
            ] },
          ], fieldConditions: "Avaliar ciclo de até 20,32 s/un., apoio ou revisão da meta; confirmar Roberto no conjunto magnético.",
        },
        {
          id: "magnetico", code: "1002019", name: "Conjunto magnético", demand: 384, selectedScenarioId: "mag-balanceado",
          operations: [
            { id: "mag-1", number: 1, description: "Montar o plug no t-yoke", seconds: 31, responsibles: ["Leidiane"] },
            { id: "mag-2", number: 2, description: "Montar o ímã no t-yoke", seconds: 16, responsibles: ["Lucas"] },
            { id: "mag-3", number: 3, description: "Montar a arruela no conjunto", seconds: 33, responsibles: ["Lucas"] },
            { id: "mag-4", number: 4, description: "Magnetizar o conjunto", seconds: 10, responsibles: ["Roberto", "Leonardo"] },
            { id: "mag-5", number: 5, description: "Aplicar e fixar a tela e o EVA", seconds: 15, responsibles: ["Roberto", "Leonardo"] },
          ],
          scenarios: [{ id: "mag-balanceado", name: "Grupo balanceado", validated: false, notes: "Lucas limita o fluxo com 49 s por unidade.", assignments: [
            { id: "m1", label: "Plug", person: "Leidiane", operationIds: ["mag-1"] },
            { id: "m2", label: "Ímã + arruela", person: "Lucas", operationIds: ["mag-2", "mag-3"] },
            { id: "m3", label: "Magnetização + tela/EVA", person: "Roberto", operationIds: ["mag-4", "mag-5"] },
          ] }], fieldConditions: "Confirmar escala e conflitos de Leidiane, Roberto e Leonardo nos demais produtos.",
        },
      ],
      actions: [
        { id: "act-1", productId: "p400", bottleneck: "Caixa master (78 s)", action: "Validar redução do ciclo para até 76,2 s e nova distribuição dos postos", owner: "Planejamento + Produção", deadline: "2026-12-05", status: "Em análise", result: "" },
        { id: "act-2", productId: "tampa", bottleneck: "Disponibilidade simultânea", action: "Validar duas pessoas no turno e compartilhamento de Leidiane", owner: "Liderança do turno", deadline: "2026-12-06", status: "Pendente", result: "" },
        { id: "act-3", productId: "kit", bottleneck: "Ciclo de 21 s", action: "Testar ciclo de 20,32 s ou disponibilizar segundo posto", owner: "Engenharia de processo", deadline: "2026-12-08", status: "Pendente", result: "" },
        { id: "act-4", productId: "magnetico", bottleneck: "Lucas: 49 s/un.", action: "Confirmar escala e conflitos de alocação do grupo", owner: "Planejamento", deadline: "2026-12-09", status: "Pendente", result: "" },
      ],
      history: [{ id: "h0", at: nowLabel(), message: "Base inicial carregada com quatro produtos e cenários de referência." }],
    };
  }

  function loadState() {
    try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); if (saved?.products?.length) return saved; } catch (_) {}
    return initialState();
  }
  let state = loadState();
  let ui = { view: "dashboard", productId: state.products[0]?.id, simulatorProductId: "p400", simulatorScenarioId: "p400-c", peoplePerson: "", peopleProduct: "" };
  const availableSeconds = () => Number(state.settings.productiveMinutes || 508) * 60;
  const save = (message) => {
    if (message) state.history.unshift({ id: uid("h"), at: nowLabel(), message });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    toast("Alterações salvas no navegador");
  };
  const selectedScenario = (product) => product.scenarios.find((s) => s.id === product.selectedScenarioId) || product.scenarios[0];
  const resultFor = (product, scenario = selectedScenario(product)) => L.calculateScenario(product, scenario, availableSeconds());
  const statusBadge = (result) => result.difference >= 0 ? '<span class="badge good">Atende à meta</span>' : '<span class="badge bad">Abaixo da meta</span>';
  const productLabel = (p) => `${p.code} — ${p.name}`;

  function toast(message) {
    const el = document.querySelector("#toast"); el.textContent = message; el.classList.add("show");
    clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("show"), 2200);
  }
  function openModal(html) { document.querySelector("#modal-content").innerHTML = html; document.querySelector("#modal").hidden = false; }
  function closeModal() { document.querySelector("#modal").hidden = true; }

  function renderDashboard() {
    const rows = state.products.map((product) => ({ product, scenario: selectedScenario(product), result: resultFor(product) }));
    const meets = rows.filter((row) => row.result.difference >= 0).length;
    const pendingTimes = state.products.reduce((n, p) => n + p.operations.filter((op) => !Number(op.seconds)).length, 0);
    const overloads = aggregatePeople().filter((p) => p.total > availableSeconds()).length;
    document.querySelector("#dashboard").innerHTML = `
      <div class="summary-grid">
        <div class="stat-card"><span class="label">Produtos monitorados</span><strong>${state.products.length}</strong><small>cenários ativos no turno</small></div>
        <div class="stat-card"><span class="label">Atendem à meta</span><strong>${meets} de ${rows.length}</strong><small>pela capacidade teórica</small></div>
        <div class="stat-card"><span class="label">Sobrecargas nominais</span><strong>${overloads}</strong><small>colaboradores acima da jornada</small></div>
        <div class="stat-card"><span class="label">Tempos a validar</span><strong>${pendingTimes}</strong><small>operações mantidas com 0 s</small></div>
      </div>
      <div class="callout warning"><div>⚠</div><div><strong>Capacidade teórica não substitui validação em produção</strong><span>Confirme pessoas, máquinas, sequência, paralelismo, abastecimento, qualidade, pausas e perdas antes de assumir o resultado como capacidade validada.</span></div></div>
      <div class="card">
        <div class="card-header"><div><h2>Visão do turno</h2><p>Menor capacidade entre postos sequenciais; soma apenas em paralelismo explícito.</p></div><button class="button secondary" data-view-link="simulator">Comparar cenários</button></div>
        <div class="table-wrap"><table><thead><tr><th>Produto</th><th>Meta</th><th>Cenário selecionado</th><th>Capacidade</th><th>Atendimento</th><th>Diferença</th><th>Gargalo</th><th>Situação</th></tr></thead><tbody>
          ${rows.map(({ product, scenario, result }) => `<tr>
            <td class="product-name"><strong>${esc(product.code)}</strong><span>${esc(product.name)}</span></td>
            <td><span class="number-main">${fmt(product.demand)}</span> un./dia</td>
            <td><select data-select-scenario="${product.id}">${product.scenarios.map((s) => `<option value="${s.id}" ${s.id === scenario.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></td>
            <td><span class="number-main">${fmt(result.capacity)}</span> un./dia</td>
            <td><strong>${pct(result.attendance)}</strong><div class="progress ${result.attendance < 100 ? "bad" : ""}"><span style="width:${Math.min(result.attendance, 100)}%"></span></div></td>
            <td class="number-main" style="color:${result.difference >= 0 ? "var(--green)" : "var(--red)"}">${result.difference >= 0 ? "+" : ""}${fmt(result.difference)} un.</td>
            <td>${scenario.parallel ? "Postos paralelos" : esc(result.bottleneck?.label || "—")}<br><small class="muted">${result.bottleneck?.loadSeconds ? `${fmt(result.bottleneck.loadSeconds, 1)} s/un.` : ""}</small></td>
            <td>${statusBadge(result)}</td>
          </tr>`).join("")}
        </tbody></table></div>
      </div>
      <div class="two-columns">
        <div class="card"><div class="card-header"><div><h2>Memória rápida</h2><p>Como o resultado selecionado foi calculado.</p></div></div><div class="table-wrap"><table><thead><tr><th>Produto</th><th>Cargas por posto</th><th>Regra aplicada</th></tr></thead><tbody>
          ${rows.map(({ product, scenario, result }) => `<tr><td><strong>${esc(product.code)}</strong></td><td>${result.posts.map((p) => `${esc(p.label)}: ${fmt(p.loadSeconds, 1)} s → ${fmt(p.capacity)} un.`).join("<br>")}</td><td>${scenario.parallel ? "Soma dos postos independentes" : `Mínimo = ${fmt(result.capacity)} un./dia`}</td></tr>`).join("")}
        </tbody></table></div></div>
        <div class="card"><div class="card-header"><div><h2>Premissas</h2><p>Base editável do turno.</p></div></div><div style="padding:20px">
          <div class="formula-box"><strong>Tempo por pessoa</strong><div class="formula">${fmt(state.settings.productiveMinutes)} min × 60 = ${fmt(availableSeconds())} s/dia</div></div>
          <div class="formula-box"><strong>Atendimento</strong><div class="formula">capacidade ÷ demanda × 100</div></div>
          <div class="formula-box"><strong>Tempo máximo para a meta</strong><div class="formula">tempo disponível ÷ demanda</div></div>
        </div></div>
      </div>`;
  }

  function renderProducts() {
    const product = state.products.find((p) => p.id === ui.productId) || state.products[0];
    if (!product) return;
    ui.productId = product.id;
    document.querySelector("#products").innerHTML = `
      <div class="card">
        <div class="card-header"><div><h2>Produtos cadastrados</h2><p>Edite demanda, roteiro, tempos e responsáveis possíveis.</p></div><button class="button" data-add-product>+ Novo produto</button></div>
        <div style="padding:18px 20px 0"><div class="product-tabs">${state.products.map((p) => `<button class="product-tab ${p.id === product.id ? "active" : ""}" data-product-tab="${p.id}">${esc(p.code)} · ${esc(p.name)}</button>`).join("")}</div></div>
        <div class="card-header" style="border-top:1px solid var(--line)"><div><h2>${esc(productLabel(product))}</h2><p>${product.operations.length} operações · ${product.scenarios.length} cenários</p></div><div class="toolbar"><label>Demanda <input id="product-demand" type="number" min="0" value="${product.demand}" style="width:105px"> un./dia</label><button class="button secondary" data-edit-product>Editar produto</button><button class="button" data-save-route>Salvar roteiro</button></div></div>
        <div class="operation-list">
          ${product.operations.map((op) => `<div class="operation-row" data-operation-row="${op.id}">
            <div class="op-number">${op.number}</div>
            <input data-op-description value="${esc(op.description)}" aria-label="Descrição da operação ${op.number}">
            <div><input data-op-seconds type="number" min="0" step="0.1" value="${op.seconds}" aria-label="Tempo em segundos"><small class="helper">segundos/un.</small></div>
            <div><input data-op-responsibles value="${esc(op.responsibles.join(", "))}" aria-label="Responsáveis possíveis"><small class="helper">separe alternativas por vírgula</small></div>
            <div>${Number(op.seconds) === 0 ? '<span class="zero-time">Tempo a validar</span>' : `<small class="muted">${Math.floor(op.seconds / 60)} min ${fmt(op.seconds % 60, Number(op.seconds) % 1 ? 1 : 0)} s<br><strong>${fmt(L.floorCapacity(availableSeconds(), op.seconds))} un./dia isolada</strong></small>`}<br><button class="small-button" data-delete-op="${op.id}">Excluir</button></div>
          </div>`).join("")}
          <button class="button secondary" data-add-operation>+ Adicionar operação</button>
        </div>
      </div>
      <div class="card"><div class="card-header"><div><h2>Histórico de alterações</h2><p>Valores anteriores e novos ficam registrados ao salvar.</p></div></div><div class="timeline">${state.history.slice(0, 12).map((h) => `<div class="timeline-item"><time>${esc(h.at)}</time><div>${esc(h.message)}</div></div>`).join("")}</div></div>`;
  }

  function renderSimulator() {
    const product = state.products.find((p) => p.id === ui.simulatorProductId) || state.products[0];
    let scenario = product.scenarios.find((s) => s.id === ui.simulatorScenarioId) || product.scenarios[0];
    ui.simulatorProductId = product.id; ui.simulatorScenarioId = scenario.id;
    const result = resultFor(product, scenario);
    const people = [...new Set(product.operations.flatMap((op) => op.responsibles))];
    document.querySelector("#simulator").innerHTML = `
      <div class="card"><div class="card-header"><div><h2>Configuração da simulação</h2><p>Distribua operações por pessoa ou posto e acompanhe o recálculo.</p></div><div class="toolbar"><select data-sim-product>${state.products.map((p) => `<option value="${p.id}" ${p.id === product.id ? "selected" : ""}>${esc(productLabel(p))}</option>`).join("")}</select><select data-sim-scenario>${product.scenarios.map((s) => `<option value="${s.id}" ${s.id === scenario.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select><button class="button secondary" data-duplicate-scenario>Duplicar cenário</button></div></div></div>
      <div class="scenario-grid">
        <div class="card">
          <div class="card-header"><div><h2>${esc(scenario.name)}</h2><p>${esc(scenario.notes || "Sem observações")}</p></div><label><input type="checkbox" data-parallel ${scenario.parallel ? "checked" : ""}> Postos paralelos independentes</label></div>
          <div><div class="assignment" style="background:#faf9f5;color:var(--muted);font-size:11px;font-weight:800;text-transform:uppercase"><span>Posto</span><span>Responsável</span><span>Disponível</span><span>Carga</span><span></span></div>
          ${scenario.assignments.map((a) => {
            const post = result.posts.find((p) => p.id === a.id); const alternatives = [...new Set([...people, a.person])];
            return `<div class="assignment" data-assignment="${a.id}">
              <div><strong>${esc(a.label)}</strong><small class="muted" style="display:block">${post.operations.map((op) => `Op. ${op.number}`).join(" + ") || "Sem operação"}</small></div>
              <select data-assign-person>${alternatives.map((name) => `<option ${name === a.person ? "selected" : ""}>${esc(name)}</option>`).join("")}</select>
              <div><input data-assign-minutes type="number" min="1" value="${fmt(post.availableSeconds / 60, 0)}"><small class="helper">min/dia</small></div>
              <div><strong>${fmt(post.loadSeconds, 1)} s</strong><small class="muted" style="display:block">${fmt(post.capacity)} un.</small></div>
              <div><button class="small-button" data-edit-assignment="${a.id}">Editar</button> <button class="small-button" data-remove-assignment="${a.id}">×</button></div>
            </div>`;
          }).join("")}</div>
          <div style="padding:16px 20px"><button class="button secondary" data-add-assignment>+ Adicionar pessoa ou posto</button></div>
        </div>
        <aside>
          <div class="capacity-hero"><span>Capacidade do cenário</span><strong>${fmt(result.capacity)}</strong><p>unidades/dia · ${pct(result.attendance)} da meta</p></div>
          <div class="formula-box"><strong>${result.difference >= 0 ? "Excedente" : "Falta diária"}</strong><h2 style="color:${result.difference >= 0 ? "var(--green)" : "var(--red)"}">${result.difference >= 0 ? "+" : ""}${fmt(result.difference)} un.</h2><div class="formula">${fmt(result.capacity)} ÷ ${fmt(product.demand)} × 100 = ${pct(result.attendance)}</div></div>
          <div class="formula-box"><strong>Gargalo</strong><p>${scenario.parallel ? "Soma de postos paralelos" : esc(result.bottleneck?.label || "Não calculado")}</p><div class="formula">${scenario.parallel ? result.posts.map((p) => fmt(p.capacity)).join(" + ") : `${fmt(result.bottleneck?.availableSeconds || 0)} ÷ ${fmt(result.bottleneck?.loadSeconds || 0, 1)}`} = ${fmt(result.capacity)} un.</div></div>
          <div class="formula-box"><strong>Tempo máximo para a meta</strong><div class="formula">${fmt(availableSeconds())} ÷ ${fmt(product.demand)} = ${fmt(L.maxTimeForTarget(availableSeconds(), product.demand), 2)} s/un.</div></div>
          <button class="button" style="width:100%;margin-top:14px" data-save-scenario>Salvar cenário</button>
        </aside>
      </div>`;
  }

  function aggregatePeople() {
    const map = new Map();
    state.products.forEach((product) => {
      const scenario = selectedScenario(product); const result = resultFor(product, scenario);
      result.posts.forEach((post) => {
        if (!post.person || post.person === "A definir") return;
        if (!map.has(post.person)) map.set(post.person, { name: post.person, total: 0, allocations: [] });
        const load = L.dailyLoad(post.loadSeconds, product.demand);
        map.get(post.person).total += load;
        map.get(post.person).allocations.push({ product, scenario, post, load });
      });
    });
    return [...map.values()].sort((a, b) => b.total - a.total);
  }

  function renderPeople() {
    const all = aggregatePeople();
    const filtered = all.filter((person) => (!ui.peoplePerson || person.name === ui.peoplePerson) && (!ui.peopleProduct || person.allocations.some((a) => a.product.id === ui.peopleProduct)));
    document.querySelector("#people").innerHTML = `
      <div class="callout"><div>i</div><div><strong>Uma ficha por pessoa</strong><span>A carga diária usa a quantidade planejada (demanda) × carga por unidade de cada alocação. Assim, a jornada não é duplicada entre produtos.</span></div></div>
      <div class="card"><div class="card-header"><div><h2>Carga nominal consolidada</h2><p>Disponível: ${L.formatDuration(availableSeconds())} por pessoa/dia.</p></div><div class="filters"><select data-filter-person><option value="">Todos os colaboradores</option>${all.map((p) => `<option ${ui.peoplePerson === p.name ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select><select data-filter-product><option value="">Todos os produtos</option>${state.products.map((p) => `<option value="${p.id}" ${ui.peopleProduct === p.id ? "selected" : ""}>${esc(p.code)}</option>`).join("")}</select></div></div>
      <div class="table-wrap"><table><thead><tr><th>Colaborador</th><th>Alocações no turno</th><th>Tempo comprometido</th><th>Utilização</th><th>Saldo</th><th>Situação</th></tr></thead><tbody>
        ${filtered.map((person) => { const ratio = person.total / availableSeconds() * 100; const balance = availableSeconds() - person.total; return `<tr>
          <td><strong>${esc(person.name)}</strong></td><td>${person.allocations.map((a) => `<strong>${esc(a.product.code)}</strong> · ${esc(a.post.label)}<br><small class="muted">${fmt(a.post.loadSeconds, 1)} s × ${fmt(a.product.demand)} un. = ${L.formatDuration(a.load)}</small>`).join("<br>")}</td>
          <td class="number-main">${L.formatDuration(person.total)}</td><td><strong>${pct(ratio)}</strong><div class="load-bar ${ratio > 100 ? "over" : ""}"><span style="width:${Math.min(ratio, 100)}%"></span></div></td>
          <td class="number-main" style="color:${balance >= 0 ? "var(--green)" : "var(--red)"}">${balance >= 0 ? "+" : "−"}${L.formatDuration(Math.abs(balance))}</td><td>${ratio > 100 ? '<span class="badge bad">Sobrecarga</span>' : '<span class="badge good">Dentro da jornada</span>'}</td>
        </tr>`; }).join("") || '<tr><td colspan="6" class="empty">Nenhuma alocação encontrada para os filtros.</td></tr>'}
      </tbody></table></div></div>`;
  }

  function renderActions() {
    document.querySelector("#actions").innerHTML = `<div class="card"><div class="card-header"><div><h2>Prioridades de validação</h2><p>Ordem inicial: P400-8, Tampa Driver, kit parafusos e conjunto magnético.</p></div><button class="button" data-add-action>+ Nova ação</button></div><div class="table-wrap"><table><thead><tr><th>Prioridade</th><th>Produto</th><th>Gargalo</th><th>Ação</th><th>Responsável</th><th>Prazo</th><th>Status</th><th>Resultado</th><th></th></tr></thead><tbody>
      ${state.actions.map((a, index) => { const p = state.products.find((x) => x.id === a.productId); return `<tr data-action-row="${a.id}"><td><div class="toolbar"><span class="drag-hint">⋮⋮</span><span class="action-priority">${index + 1}</span><button class="small-button" data-move-action="up" ${index === 0 ? "disabled" : ""}>↑</button><button class="small-button" data-move-action="down" ${index === state.actions.length - 1 ? "disabled" : ""}>↓</button></div></td><td><strong>${esc(p?.code || "—")}</strong><br><small>${esc(p?.name || "")}</small></td><td>${esc(a.bottleneck)}</td><td>${esc(a.action)}</td><td>${esc(a.owner)}</td><td>${a.deadline ? new Date(`${a.deadline}T12:00:00`).toLocaleDateString("pt-BR") : "—"}</td><td><span class="badge ${a.status === "Concluída" ? "good" : a.status === "Em análise" ? "warning" : "bad"}">${esc(a.status)}</span></td><td>${esc(a.result || "Aguardando validação")}</td><td><button class="small-button" data-edit-action="${a.id}">Editar</button></td></tr>`; }).join("")}
      </tbody></table></div></div>`;
  }

  function renderReport() {
    const rows = state.products.map((product) => ({ product, scenario: selectedScenario(product), result: resultFor(product) }));
    document.querySelector("#report").innerHTML = `
      <div class="print-only"><p class="eyebrow">RELATÓRIO OPERACIONAL</p><h1>Planejamento de Capacidade Produtiva</h1><p>Gerado em ${new Date().toLocaleString("pt-BR")}</p></div>
      <div class="card"><div class="card-header"><div><h2>Relatório consolidado</h2><p>Premissas, cenários, memória de cálculo e prioridades.</p></div><div class="toolbar"><button class="button secondary no-print" data-export-excel>Exportar para Excel</button><button class="button no-print" data-print-report>Gerar PDF / Imprimir</button></div></div>
        <div style="padding:18px 22px"><div class="callout"><div>∑</div><div><strong>Premissa principal</strong><span>${fmt(state.settings.productiveMinutes)} minutos produtivos = ${fmt(availableSeconds())} segundos por pessoa/dia. Capacidade = ⌊tempo disponível ÷ carga por unidade⌋. Atendimento = capacidade ÷ demanda × 100.</span></div></div></div>
        <div class="table-wrap"><table id="report-table"><thead><tr><th>Produto</th><th>Demanda</th><th>Cenário</th><th>Capacidade</th><th>Atendimento</th><th>Diferença</th><th>Gargalo</th><th>Situação</th></tr></thead><tbody>${rows.map(({ product, scenario, result }) => `<tr><td>${esc(productLabel(product))}</td><td>${fmt(product.demand)}</td><td>${esc(scenario.name)}</td><td>${fmt(result.capacity)}</td><td>${pct(result.attendance)}</td><td>${result.difference >= 0 ? "+" : ""}${fmt(result.difference)}</td><td>${esc(scenario.parallel ? "Postos paralelos" : result.bottleneck?.label || "—")}</td><td>${result.difference >= 0 ? "Atende à meta" : "Abaixo da meta"}</td></tr>`).join("")}</tbody></table></div>
      </div>
      <div class="card"><div class="card-header"><div><h2>Memória de cálculo</h2><p>Etapas incluídas em cada posto do cenário selecionado.</p></div></div><div style="padding:20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px">${rows.map(({ product, scenario, result }) => `<div class="formula-box"><h3>${esc(product.code)} · ${esc(scenario.name)}</h3><p>${result.posts.map((post) => `<strong>${esc(post.label)}</strong>: ${post.operations.map((op) => `${esc(op.description)} (${fmt(op.seconds, 1)} s)`).join(" + ")} = ${fmt(post.loadSeconds, 1)} s/un. → ${fmt(post.capacity)} un./dia`).join("<br><br>")}</p><div class="formula">Resultado: ${scenario.parallel ? "soma" : "menor capacidade"} = ${fmt(result.capacity)} un./dia</div><p class="muted">${esc(product.fieldConditions || "")}</p></div>`).join("")}</div></div>
      <div class="card"><div class="card-header"><div><h2>Plano de ação priorizado</h2></div></div><div class="table-wrap"><table><thead><tr><th>#</th><th>Produto</th><th>Gargalo</th><th>Ação</th><th>Responsável</th><th>Prazo</th><th>Status</th></tr></thead><tbody>${state.actions.map((a, i) => `<tr><td>${i + 1}</td><td>${esc(state.products.find((p) => p.id === a.productId)?.code || "—")}</td><td>${esc(a.bottleneck)}</td><td>${esc(a.action)}</td><td>${esc(a.owner)}</td><td>${esc(a.deadline)}</td><td>${esc(a.status)}</td></tr>`).join("")}</tbody></table></div></div>`;
  }

  function renderAll() { renderDashboard(); renderProducts(); renderSimulator(); renderPeople(); renderActions(); renderReport(); document.querySelector("#productive-minutes").value = state.settings.productiveMinutes; }

  function showView(view) {
    ui.view = view;
    document.querySelectorAll(".view").forEach((el) => el.classList.toggle("active", el.id === view));
    document.querySelectorAll(".nav-item").forEach((el) => el.classList.toggle("active", el.dataset.view === view));
    const labels = { dashboard: "Painel consolidado", products: "Produtos e roteiros", simulator: "Simulador de cenários", people: "Carga por colaborador", actions: "Plano de ação", report: "Relatório" };
    document.querySelector("#page-title").textContent = labels[view];
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function productModal(product) {
    openModal(`<h2 id="modal-title">${product ? "Editar produto" : "Novo produto"}</h2><form id="product-form"><div class="field-row"><div class="field"><label>Código</label><input name="code" required value="${esc(product?.code || "")}"></div><div class="field"><label>Nome</label><input name="name" required value="${esc(product?.name || "")}"></div></div><div class="field"><label>Demanda diária (unidades)</label><input name="demand" type="number" min="0" required value="${product?.demand || ""}"></div><div class="field"><label>Condições de validação em campo</label><textarea name="conditions" rows="3">${esc(product?.fieldConditions || "")}</textarea></div><input type="hidden" name="id" value="${product?.id || ""}"><div class="modal-actions"><button type="button" class="button ghost" data-close-modal>Cancelar</button><button class="button" type="submit">Salvar produto</button></div></form>`);
  }

  function operationModal(product) {
    openModal(`<h2 id="modal-title">Adicionar operação</h2><form id="operation-form"><input type="hidden" name="productId" value="${product.id}"><div class="field"><label>Descrição</label><input name="description" required></div><div class="field-row"><div class="field"><label>Minutos</label><input name="minutes" type="number" min="0" value="0"></div><div class="field"><label>Segundos</label><input name="seconds" type="number" min="0" max="59.99" step="0.01" value="0"></div></div><div class="callout"><div>↔</div><div><strong>Conversão antes de salvar</strong><span id="time-conversion">0 min 0 s = 0 s por unidade</span></div></div><div class="field"><label>Responsáveis possíveis</label><input name="responsibles" placeholder="Maria, Leidiane"><small class="helper">Nomes separados por vírgula serão tratados como alternativas.</small></div><div class="modal-actions"><button type="button" class="button ghost" data-close-modal>Cancelar</button><button class="button" type="submit">Adicionar ao roteiro</button></div></form>`);
  }

  function assignmentModal(product, scenario, assignment) {
    const allPeople = [...new Set(product.operations.flatMap((op) => op.responsibles))];
    openModal(`<h2 id="modal-title">${assignment ? "Editar posto" : "Adicionar posto"}</h2><form id="assignment-form"><input type="hidden" name="assignmentId" value="${assignment?.id || ""}"><div class="field"><label>Nome do posto</label><input name="label" required value="${esc(assignment?.label || "Novo posto")}"></div><div class="field"><label>Responsável nominal</label><select name="person">${allPeople.map((p) => `<option ${assignment?.person === p ? "selected" : ""}>${esc(p)}</option>`).join("")}<option ${assignment?.person === "A definir" ? "selected" : ""}>A definir</option></select><small class="helper">Quando há nomes alternativos, a escala nominal exige uma escolha.</small></div><div class="field"><label>Operações incluídas na carga</label>${product.operations.map((op) => `<label style="display:flex;gap:9px;align-items:center;padding:7px;border-bottom:1px solid var(--line)"><input type="checkbox" name="operationIds" value="${op.id}" ${assignment?.operationIds.includes(op.id) ? "checked" : ""}> Op. ${op.number} · ${esc(op.description)} <span class="muted">(${fmt(op.seconds, 1)} s)</span></label>`).join("")}</div><div class="modal-actions"><button type="button" class="button ghost" data-close-modal>Cancelar</button><button class="button" type="submit">Aplicar</button></div></form>`);
  }

  function actionModal(action) {
    openModal(`<h2 id="modal-title">${action ? "Editar ação" : "Nova ação"}</h2><form id="action-form"><input type="hidden" name="id" value="${action?.id || ""}"><div class="field"><label>Produto</label><select name="productId">${state.products.map((p) => `<option value="${p.id}" ${action?.productId === p.id ? "selected" : ""}>${esc(productLabel(p))}</option>`).join("")}</select></div><div class="field"><label>Gargalo</label><input name="bottleneck" required value="${esc(action?.bottleneck || "")}"></div><div class="field"><label>Ação</label><textarea name="action" rows="3" required>${esc(action?.action || "")}</textarea></div><div class="field-row"><div class="field"><label>Responsável</label><input name="owner" value="${esc(action?.owner || "")}"></div><div class="field"><label>Prazo</label><input name="deadline" type="date" value="${action?.deadline || ""}"></div></div><div class="field-row"><div class="field"><label>Status</label><select name="status">${["Pendente", "Em análise", "Em validação", "Concluída"].map((s) => `<option ${action?.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></div><div class="field"><label>Resultado da validação</label><input name="result" value="${esc(action?.result || "")}"></div></div><div class="modal-actions"><button type="button" class="button ghost" data-close-modal>Cancelar</button><button class="button" type="submit">Salvar ação</button></div></form>`);
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("button, [data-view-link]"); if (!target) return;
    if (target.matches("[data-close-modal]")) return closeModal();
    if (target.dataset.view) return showView(target.dataset.view);
    if (target.dataset.viewLink) return showView(target.dataset.viewLink);
    if (target.dataset.productTab) { ui.productId = target.dataset.productTab; return renderProducts(); }
    if (target.matches("[data-add-product]")) return productModal(null);
    if (target.matches("[data-edit-product]")) return productModal(state.products.find((p) => p.id === ui.productId));
    if (target.matches("[data-add-operation]")) return operationModal(state.products.find((p) => p.id === ui.productId));
    if (target.dataset.deleteOp) {
      const product = state.products.find((p) => p.id === ui.productId); const op = product.operations.find((o) => o.id === target.dataset.deleteOp);
      if (!confirm(`Excluir a operação “${op.description}”?`)) return;
      product.operations = product.operations.filter((o) => o.id !== op.id); product.scenarios.forEach((s) => s.assignments.forEach((a) => a.operationIds = a.operationIds.filter((id) => id !== op.id)));
      save(`Operação excluída de ${product.code}: “${op.description}”.`); renderAll(); return;
    }
    if (target.matches("[data-save-route]")) {
      const product = state.products.find((p) => p.id === ui.productId); const oldDemand = product.demand; product.demand = Number(document.querySelector("#product-demand").value);
      document.querySelectorAll("[data-operation-row]").forEach((row) => { const op = product.operations.find((o) => o.id === row.dataset.operationRow); const before = `${op.description} · ${op.seconds} s · ${op.responsibles.join(", ")}`; op.description = row.querySelector("[data-op-description]").value; op.seconds = Number(row.querySelector("[data-op-seconds]").value); op.responsibles = row.querySelector("[data-op-responsibles]").value.split(",").map((x) => x.trim()).filter(Boolean); const after = `${op.description} · ${op.seconds} s · ${op.responsibles.join(", ")}`; if (before !== after) state.history.unshift({ id: uid("h"), at: nowLabel(), message: `${product.code}, op. ${op.number}: “${before}” → “${after}”.` }); });
      if (oldDemand !== product.demand) state.history.unshift({ id: uid("h"), at: nowLabel(), message: `${product.code}, demanda: ${oldDemand} → ${product.demand} un./dia.` });
      save(); renderAll(); return;
    }
    if (target.matches("[data-duplicate-scenario]")) {
      const product = state.products.find((p) => p.id === ui.simulatorProductId); const source = product.scenarios.find((s) => s.id === ui.simulatorScenarioId); const copy = structuredClone(source); copy.id = uid("scenario"); copy.name = `${source.name} · cópia`; copy.validated = false; copy.assignments.forEach((a) => a.id = uid("post")); product.scenarios.push(copy); ui.simulatorScenarioId = copy.id; save(`Cenário “${source.name}” duplicado em ${product.code}.`); renderAll(); return;
    }
    if (target.matches("[data-add-assignment]")) { const product = state.products.find((p) => p.id === ui.simulatorProductId); const scenario = product.scenarios.find((s) => s.id === ui.simulatorScenarioId); return assignmentModal(product, scenario, null); }
    if (target.dataset.editAssignment) { const product = state.products.find((p) => p.id === ui.simulatorProductId); const scenario = product.scenarios.find((s) => s.id === ui.simulatorScenarioId); return assignmentModal(product, scenario, scenario.assignments.find((a) => a.id === target.dataset.editAssignment)); }
    if (target.dataset.removeAssignment) { const product = state.products.find((p) => p.id === ui.simulatorProductId); const scenario = product.scenarios.find((s) => s.id === ui.simulatorScenarioId); scenario.assignments = scenario.assignments.filter((a) => a.id !== target.dataset.removeAssignment); save("Posto removido da simulação."); renderAll(); return; }
    if (target.matches("[data-save-scenario]")) { save(`Cenário “${state.products.find((p) => p.id === ui.simulatorProductId).scenarios.find((s) => s.id === ui.simulatorScenarioId).name}” salvo.`); renderAll(); return; }
    if (target.matches("[data-add-action]")) return actionModal(null);
    if (target.dataset.editAction) return actionModal(state.actions.find((a) => a.id === target.dataset.editAction));
    if (target.dataset.moveAction) { const row = target.closest("[data-action-row]"); const index = state.actions.findIndex((a) => a.id === row.dataset.actionRow); const next = target.dataset.moveAction === "up" ? index - 1 : index + 1; [state.actions[index], state.actions[next]] = [state.actions[next], state.actions[index]]; save("Prioridade do plano de ação alterada."); renderAll(); return; }
    if (target.matches("[data-print-report]")) return window.print();
    if (target.matches("[data-export-excel]")) return exportExcel();
  });

  document.addEventListener("change", (event) => {
    const el = event.target;
    if (el.id === "productive-minutes") { const before = state.settings.productiveMinutes; state.settings.productiveMinutes = Number(el.value || 508); save(`Premissa de disponibilidade: ${before} → ${state.settings.productiveMinutes} min/dia.`); renderAll(); return; }
    if (el.dataset.selectScenario) { const product = state.products.find((p) => p.id === el.dataset.selectScenario); product.selectedScenarioId = el.value; save(`Cenário ativo de ${product.code}: ${selectedScenario(product).name}.`); renderAll(); return; }
    if (el.matches("[data-sim-product]")) { ui.simulatorProductId = el.value; ui.simulatorScenarioId = state.products.find((p) => p.id === el.value).scenarios[0].id; return renderSimulator(); }
    if (el.matches("[data-sim-scenario]")) { ui.simulatorScenarioId = el.value; return renderSimulator(); }
    if (el.matches("[data-parallel]")) { const p = state.products.find((x) => x.id === ui.simulatorProductId); p.scenarios.find((s) => s.id === ui.simulatorScenarioId).parallel = el.checked; save("Condição de paralelismo atualizada."); renderAll(); return; }
    if (el.matches("[data-assign-person], [data-assign-minutes]")) { const row = el.closest("[data-assignment]"); const p = state.products.find((x) => x.id === ui.simulatorProductId); const s = p.scenarios.find((x) => x.id === ui.simulatorScenarioId); const a = s.assignments.find((x) => x.id === row.dataset.assignment); if (el.matches("[data-assign-person]")) a.person = el.value; else a.availableSeconds = Number(el.value) * 60; save("Alocação do cenário atualizada."); renderAll(); return; }
    if (el.matches("[data-filter-person]")) { ui.peoplePerson = el.value; return renderPeople(); }
    if (el.matches("[data-filter-product]")) { ui.peopleProduct = el.value; return renderPeople(); }
    if (el.closest("#operation-form") && (el.name === "minutes" || el.name === "seconds")) { const form = el.form; const total = Number(form.minutes.value || 0) * 60 + Number(form.seconds.value || 0); document.querySelector("#time-conversion").textContent = `${form.minutes.value || 0} min ${form.seconds.value || 0} s = ${fmt(total, total % 1 ? 2 : 0)} s por unidade`; }
  });

  document.addEventListener("submit", (event) => {
    event.preventDefault(); const form = event.target; const data = new FormData(form);
    if (form.id === "product-form") { const existing = state.products.find((p) => p.id === data.get("id")); if (existing) { const before = productLabel(existing); existing.code = data.get("code"); existing.name = data.get("name"); existing.demand = Number(data.get("demand")); existing.fieldConditions = data.get("conditions"); save(`Produto “${before}” atualizado para “${productLabel(existing)}”.`); } else { const id = uid("product"); state.products.push({ id, code: data.get("code"), name: data.get("name"), demand: Number(data.get("demand")), fieldConditions: data.get("conditions"), operations: [], scenarios: [{ id: uid("scenario"), name: "Cenário inicial", validated: false, notes: "Distribuição inicial a configurar.", assignments: [] }], selectedScenarioId: "" }); const p = state.products.at(-1); p.selectedScenarioId = p.scenarios[0].id; ui.productId = id; save(`Produto ${productLabel(p)} cadastrado.`); } closeModal(); renderAll(); return; }
    if (form.id === "operation-form") { const product = state.products.find((p) => p.id === data.get("productId")); const total = Number(data.get("minutes") || 0) * 60 + Number(data.get("seconds") || 0); const op = { id: uid("op"), number: product.operations.length ? Math.max(...product.operations.map((o) => o.number)) + 1 : 1, description: data.get("description"), seconds: total, responsibles: String(data.get("responsibles") || "").split(",").map((x) => x.trim()).filter(Boolean) }; product.operations.push(op); save(`${product.code}, operação ${op.number} cadastrada: ${total} s/un.`); closeModal(); renderAll(); return; }
    if (form.id === "assignment-form") { const product = state.products.find((p) => p.id === ui.simulatorProductId); const scenario = product.scenarios.find((s) => s.id === ui.simulatorScenarioId); let a = scenario.assignments.find((x) => x.id === data.get("assignmentId")); const opIds = data.getAll("operationIds"); if (a) { a.label = data.get("label"); a.person = data.get("person"); a.operationIds = opIds; delete a.loadOverride; } else scenario.assignments.push({ id: uid("post"), label: data.get("label"), person: data.get("person"), operationIds: opIds }); save(`Posto “${data.get("label")}” configurado no cenário ${scenario.name}.`); closeModal(); renderAll(); return; }
    if (form.id === "action-form") { let action = state.actions.find((a) => a.id === data.get("id")); const values = { productId: data.get("productId"), bottleneck: data.get("bottleneck"), action: data.get("action"), owner: data.get("owner"), deadline: data.get("deadline"), status: data.get("status"), result: data.get("result") }; if (action) Object.assign(action, values); else state.actions.push({ id: uid("act"), ...values }); save(`Plano de ação atualizado: ${values.action}.`); closeModal(); renderAll(); }
  });

  document.querySelector("#reset-data").addEventListener("click", () => { if (!confirm("Restaurar todos os dados iniciais? As alterações locais serão substituídas.")) return; state = initialState(); save("Base restaurada para os dados iniciais."); renderAll(); });
  document.querySelector("#modal").addEventListener("click", (event) => { if (event.target.id === "modal") closeModal(); });

  function exportExcel() {
    const rows = state.products.map((p) => { const s = selectedScenario(p), r = resultFor(p, s); return [productLabel(p), p.demand, s.name, r.capacity, pct(r.attendance), r.difference, s.parallel ? "Postos paralelos" : r.bottleneck?.label || "", r.difference >= 0 ? "Atende à meta" : "Abaixo da meta"]; });
    const table = [["Produto", "Demanda", "Cenário", "Capacidade", "Atendimento", "Diferença", "Gargalo", "Situação"], ...rows];
    const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"></head><body><table>${table.map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("")}</table></body></html>`;
    const blob = new Blob(["\ufeff", html], { type: "application/vnd.ms-excel" }); const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "capacidade-produtiva.xls"; link.click(); URL.revokeObjectURL(link.href); toast("Tabela exportada para Excel");
  }

  renderAll(); showView("dashboard");
})();
