(function () {
  "use strict";

  // A navegação é declarativa: novas categorias ou itens entram apenas nesta árvore,
  // sem alterar o mecanismo de expansão, persistência ou seleção do menu.
  const NAV_GROUPS = [
    {id:"overview",icon:"▦",label:"Visão geral",items:[
      ["dashboard", "▦", "Painel executivo"], ["structure", "⌘", "Estrutura produtiva"]
    ]},
    {id:"registrations",icon:"◇",label:"Cadastros",items:[
      ["companies", "◆", "Empresas do grupo"], ["products", "◈", "Produtos e semiacabados"],
      ["resources", "▣", "Recursos produtivos"], ["operators", "◎", "Operadores"]
    ]},
    {id:"production",icon:"↬",label:"Produção",items:[
      ["trees", "⌁", "Produção e roteiros"]
    ]},
    {id:"planning",icon:"∑",label:"Planejamento e análise",items:[
      ["capacity", "∑", "Planejamento e capacidade"], ["balance", "≋", "Simulações produtivas"],
      ["digitalTwin", "◩", "Gêmeo Digital 3D"], ["bottlenecks", "△", "Desempenho e relatórios", "alerts"]
    ]},
    {id:"procedures",icon:"?",label:"Procedimentos",items:[
      ["pop", "?", "Central de procedimentos"]
    ]}
  ];
  // Configurações permanece acessível exclusivamente pela engrenagem superior.
  const AUXILIARY_VIEWS = [
    ["operations", "↬", "Operações"], ["skills", "▥", "Matriz de habilidades"],
    ["planning", "▤", "Planejamento e demanda"], ["studies", "◫", "Estudos de capacidade"],
    ["simulator", "⌁", "Simulador de cenários"], ["reports", "▧", "Relatórios"],
    ["settings", "⚙", "Configurações"]
  ];
  const NAV = [...NAV_GROUPS.flatMap(group => group.items), ...AUXILIARY_VIEWS];
  const CONSOLIDATED_WORKSPACES = [
    {id:"production",label:"Produção e roteiros",description:"Estrutura, execução e competência reunidas em um único fluxo.",primary:"trees",views:[["trees","Árvores produtivas"],["operations","Operações"],["skills","Habilidades"]]},
    {id:"capacity",label:"Planejamento e capacidade",description:"Metas, capacidade e estudos compartilham os mesmos produtos e cálculos.",primary:"capacity",views:[["capacity","Capacidade"],["planning","Planejamento"],["studies","Estudos"]]},
    {id:"simulation",label:"Simulações produtivas",description:"Balanceamento e cenários permanecem isolados dos dados oficiais até confirmação.",primary:"balance",views:[["balance","Balanceamento"],["simulator","Cenários"]]},
    {id:"performance",label:"Desempenho e relatórios",description:"Exceções operacionais e documentação dos resultados no mesmo ambiente.",primary:"bottlenecks",views:[["bottlenecks","Gargalos e indicadores"],["reports","Relatórios"]]}
  ];
  const REQUIRED_NAV_ITEMS = new Set(["dashboard","settings"]);
  const TITLES = Object.fromEntries(NAV.map(n => [n[0], n[2]]));
  const LEVELS = ["Não avaliado", "Inicial", "Básico", "Intermediário", "Avançado", "Especialista"];
  const SKILL_LEVEL_DETAILS = [
    "Sem avaliação registrada",
    "Em aprendizagem inicial e acompanhamento direto",
    "Executa atividades básicas com orientação",
    "Executa a operação com autonomia",
    "Domina variações e apoia a solução de problemas",
    "Referência técnica, capaz de orientar e desenvolver outros operadores"
  ];
  const ICONS = { company: "◆", product: "◈", resource: "▣", operator: "◎", operation: "↬" };
  const TYPE_LABELS = { company: "EMPRESA", product: "PRODUTO", resource: "RECURSO", operator: "PESSOA", operation: "OPERAÇÃO" };
  const EAP_OPERATIONAL_COMPANIES = new Set(["es", "vra", "fam"]);
  const EXCLUDED_RESOURCE_NAMES = new Set([
    "MONTADOR DO REPARO 03",
    "INSPETOR 01",
    "INSPETOR 02",
    "INSPETOR 03",
    "INSPETOR 04",
    "IMP3D-01",
    "IMP3D-02",
    "IMP3D-03",
    "IMP3D-04",
  ]);
  const PERMISSION_CATALOG = [
    ["manage_users","Gerenciar usuários","Criar usuários, alterar perfis, empresas e status."],
    ["manage_admins","Conceder administração","Tornar outro usuário administrador ou revogar esse nível."],
    ["manage_operations","Editar dados produtivos","Alterar cadastros, demandas, operações, habilidades e cenários."],
    ["edit_records","Editar registros","Alterar dados cadastrais nos módulos autorizados."],
    ["inactivate_records","Inativar registros","Retirar registros do uso operacional preservando histórico e vínculos."],
    ["delete_records","Excluir registros","Excluir definitivamente apenas registros sem dependências ou histórico."],
    ["archive_records","Arquivar registros","Retirar registros da visualização operacional mantendo consulta e rastreabilidade."],
    ["restore_records","Restaurar registros","Retornar registros arquivados ao estado operacional anterior."],
    ["reactivate_records","Reativar registros","Reativar cadastros inativos após validação administrativa."],
    ["approve_reallocation","Aprovar remanejamentos","Confirmar redistribuições de operadores nas árvores produtivas."],
    ["manage_settings","Alterar configurações","Modificar parâmetros globais de capacidade e funcionamento."],
    ["view_own_history","Consultar próprio histórico","Visualizar as ações realizadas pela própria conta."],
    ["view_audit_all","Consultar auditoria geral","Visualizar alterações de todos os usuários e módulos."],
    ["export_audit","Exportar auditoria","Gerar arquivo da auditoria geral conforme os filtros aplicados."],
    ["backup_restore","Backup e restauração","Exportar ou restaurar a base corporativa."],
    ["view_all_companies","Todas as empresas","Consultar VRA, FAM e ES em visão consolidada."],
  ];
  const ALL_PERMISSION_IDS = PERMISSION_CATALOG.map(item=>item[0]);
  const ROLE_TEMPLATES = {
    "Direção":ALL_PERMISSION_IDS,
    "Administrador geral":ALL_PERMISSION_IDS,
    "Gerente Geral":["manage_operations","approve_reallocation","manage_settings","view_own_history","view_audit_all","backup_restore","view_all_companies"],
    "Gestor empresarial":["manage_operations","approve_reallocation","manage_settings","view_own_history","view_audit_all","view_all_companies"],
    "Gestor de produção":["manage_operations","approve_reallocation","view_own_history","view_audit_all","view_all_companies"],
    "Assistente administrativo":["manage_operations","view_own_history","view_all_companies"],
    "T.I":["manage_operations","manage_settings","view_own_history","view_audit_all","backup_restore","view_all_companies"],
    "Consulta":["view_own_history","view_all_companies"],
  };
  function normalizedGroupId(value){return String(value||"grupo").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
  const DEFAULT_ACCESS_GROUPS = Object.entries(ROLE_TEMPLATES).map(([name,permissionIds],index)=>({
    id:"group-"+normalizedGroupId(name),name,description:index<2?"Administração e governança completa do EAP.":"Modelo de acesso baseado nas responsabilidades de "+name+".",
    permissionIds:[...permissionIds],moduleIds:NAV.map(item=>item[0]),companyIds:["vra","fam","es"],status:"Ativo",system:true
  }));
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = v => String(v == null ? "" : v).replace(/[&<>'"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]));
  const fmt = (v, d = 0) => Number(v || 0).toLocaleString("pt-BR", {minimumFractionDigits:d, maximumFractionDigits:d});
  const pct = v => fmt(v, Number(v) % 1 ? 1 : 0) + "%";
  const uid = p => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clone = o => JSON.parse(JSON.stringify(o));
  const normalizedKey = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toUpperCase();
  const displayPersonName = value => {
    const particles=new Set(["da","das","de","do","dos","e"]),words=String(value||"").trim().toLocaleLowerCase("pt-BR").split(/\s+/).filter(Boolean);
    return words.map((word,index)=>index>0&&particles.has(word)?word:word.split("-").map(part=>part?part[0].toLocaleUpperCase("pt-BR")+part.slice(1):part).join("-")).join(" ");
  };
  const isOperationalCompany = companyId => EAP_OPERATIONAL_COMPANIES.has(String(companyId || "").trim().toLowerCase());
  const nameOf = (collection, id) => (collection.find(x => x.id === id) || {}).name || "Não definido";
  const companyOf = id => state.companies.find(c => c.id === id);
  const scoped = item => ui.company === "all" || item.companyId === ui.company;
  const statusBadge = status => {
    const good = ["Ativo","Ativa","Alocado","Oficial","Concluído","Dentro do esperado","Apto"].includes(status);
    const warn = ["Em treinamento","Disponível","Manutenção","Atenção","Oportunidade","Pendente","Em validação","Simulação","Tempo a validar","Não informado","Com ressalvas","Rascunho"].includes(status);
    return '<span class="badge ' + (good ? "good" : warn ? "warn" : "bad") + '">' + esc(status) + '</span>';
  };
  const duration = seconds => {
    const s = Math.max(0, Math.round(Number(seconds || 0))), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    return String(h).padStart(2,"0") + ":" + String(m).padStart(2,"0") + ":" + String(s % 60).padStart(2,"0");
  };

  const THEME_OPTIONS = [
    {id:"black-premium",name:"Preto Premium",group:"Escuros",description:"Preto profundo e acabamento executivo.",mode:"dark",colors:{bg:"#08090a",surface:"#111214",panel:"#18191c",menu:"#070809",text:"#f4f4f5",muted:"#b8b8c0",line:"#34363a",primary:"#f4f4f5",accent:"#a1a1aa",button:"#f4f4f5",success:"#86a995",warning:"#d6a65d",danger:"#c97878"}},
    {id:"dark-graphite",name:"Grafite Escuro",group:"Escuros",description:"Grafite EAP, chumbo e prata.",mode:"dark",colors:{bg:"#111214",surface:"#18191c",panel:"#202124",menu:"#111214",text:"#f4f4f5",muted:"#b8b8c0",line:"#3f4146",primary:"#d4d4d8",accent:"#a1a1aa",button:"#f4f4f5",success:"#86a995",warning:"#d6a65d",danger:"#c97878"}},
    {id:"midnight-blue",name:"Azul Meia-Noite",group:"Escuros",description:"Azul-marinho sóbrio e técnico.",mode:"dark",colors:{bg:"#07111f",surface:"#0d1b2a",panel:"#14243a",menu:"#07101d",text:"#f1f6fc",muted:"#b7c5d6",line:"#33475f",primary:"#7aa7dc",accent:"#abc8ea",button:"#7aa7dc",success:"#88b59f",warning:"#deb369",danger:"#d18080"}},
    {id:"dark-silver",name:"Prata Escura",group:"Escuros",description:"Preto, prata e metal escovado.",mode:"dark",colors:{bg:"#0d0e10",surface:"#17191d",panel:"#24272d",menu:"#101114",text:"#f7f7f8",muted:"#c2c4ca",line:"#494c53",primary:"#d9dbe0",accent:"#9297a1",button:"#d9dbe0",success:"#91b3a0",warning:"#d9ad68",danger:"#cf8383"}},
    {id:"carbon-dark",name:"Carbono Escuro",group:"Escuros",description:"Textura de carbono e precisão industrial.",mode:"dark",colors:{bg:"#0b0c0d",surface:"#151719",panel:"#1f2225",menu:"#0c0d0f",text:"#f2f3f4",muted:"#b4b7bb",line:"#3d4246",primary:"#c9cdd0",accent:"#858c91",button:"#c9cdd0",success:"#83a892",warning:"#d2a258",danger:"#c87575"}},
    {id:"dark-minimal",name:"Escuro Minimalista",group:"Escuros",description:"Escuro limpo, direto e silencioso.",mode:"dark",colors:{bg:"#141516",surface:"#191a1c",panel:"#1e2022",menu:"#151617",text:"#fafafa",muted:"#bcbec2",line:"#35383b",primary:"#ededee",accent:"#9b9da2",button:"#ededee",success:"#8aaa98",warning:"#d4a761",danger:"#cb7d7d"}},
    {id:"pure-white",name:"Branco Puro",group:"Claros",description:"Branco preciso e contraste executivo.",mode:"light",colors:{bg:"#f4f5f6",surface:"#ffffff",panel:"#ffffff",menu:"#eceff1",text:"#17191c",muted:"#59616b",line:"#d3d8dd",primary:"#202124",accent:"#71717a",button:"#202124",success:"#356448",warning:"#805315",danger:"#8a3e3e"}},
    {id:"silver-light",name:"Prata Clara",group:"Claros",description:"Prata clara com presença metálica.",mode:"light",colors:{bg:"#e9ebee",surface:"#f7f8f9",panel:"#f1f3f5",menu:"#dfe3e7",text:"#1b1e22",muted:"#5d6670",line:"#c4cbd2",primary:"#3f444b",accent:"#747b84",button:"#3f444b",success:"#507d65",warning:"#94641f",danger:"#974e4e"}},
    {id:"soft-gray",name:"Cinza Suave",group:"Claros",description:"Cinzas suaves para longas jornadas.",mode:"light",colors:{bg:"#eef0f2",surface:"#f8f9fa",panel:"#f4f5f6",menu:"#e5e8eb",text:"#202328",muted:"#606973",line:"#cfd4d9",primary:"#4a5057",accent:"#7a8189",button:"#34383d",success:"#507c64",warning:"#96661f",danger:"#995050"}},
    {id:"cloud-light",name:"Nuvem Clara",group:"Claros",description:"Fundo leve e painéis de alta definição.",mode:"light",colors:{bg:"#f1f4f6",surface:"#fbfcfd",panel:"#ffffff",menu:"#e8edf1",text:"#17202a",muted:"#586776",line:"#ccd5dd",primary:"#445667",accent:"#778999",button:"#324557",success:"#4d8064",warning:"#93651f",danger:"#984f52"}},
    {id:"ocean-blue",name:"Azul Oceano",group:"Modernos",description:"Azul profundo com leitura cristalina.",mode:"dark",colors:{bg:"#071624",surface:"#0c2234",panel:"#123047",menu:"#081a29",text:"#f0f8ff",muted:"#b8d0df",line:"#31516a",primary:"#4f9dcc",accent:"#91cbe9",button:"#4f9dcc",success:"#79b59a",warning:"#deb36a",danger:"#d27f83"}},
    {id:"emerald",name:"Esmeralda",group:"Modernos",description:"Esmeralda controlada e tons neutros.",mode:"dark",colors:{bg:"#081712",surface:"#10241d",panel:"#173129",menu:"#0a1b15",text:"#f0f8f4",muted:"#b9d0c5",line:"#345548",primary:"#55a77f",accent:"#91c8ad",button:"#55a77f",success:"#83c4a2",warning:"#d8ae63",danger:"#cc7c7c"}},
    {id:"royal-purple",name:"Roxo Real",group:"Modernos",description:"Roxo sofisticado com base grafite.",mode:"dark",colors:{bg:"#130f1c",surface:"#20182b",panel:"#2b2138",menu:"#160f20",text:"#f8f3fc",muted:"#cfbfda",line:"#564463",primary:"#9b75bd",accent:"#c2a7d8",button:"#9b75bd",success:"#8cb39d",warning:"#d9ae66",danger:"#ce7f84"}},
    {id:"burgundy",name:"Vinho",group:"Modernos",description:"Vinho discreto e grafite corporativo.",mode:"dark",colors:{bg:"#190d11",surface:"#28161c",panel:"#351e25",menu:"#1b0e13",text:"#fbf3f5",muted:"#d4bcc3",line:"#62424b",primary:"#984f66",accent:"#c594a2",button:"#984f66",success:"#8daf9a",warning:"#d6aa65",danger:"#d18489"}},
    {id:"titanium",name:"Titânio",group:"Modernos",description:"Metal industrial e alto contraste.",mode:"dark",colors:{bg:"#101316",surface:"#1a1f23",panel:"#252c31",menu:"#11161a",text:"#f4f6f7",muted:"#bdc5ca",line:"#465158",primary:"#aab7bf",accent:"#7e8e98",button:"#aab7bf",success:"#83aa95",warning:"#d3a861",danger:"#c97b7b"}}
  ];
  const INTERFACE_STYLES = [
    {id:"premium",name:"Premium",description:"Acabamento sofisticado, sombras profundas e detalhes refinados."},
    {id:"minimal",name:"Minimalista",description:"Menos ornamentos, superfícies limpas e foco absoluto no conteúdo."},
    {id:"industrial",name:"Industrial",description:"Módulos técnicos, cantos precisos e linguagem de painel de controle."},
    {id:"modern-glass",name:"Vidro Moderno",description:"Transparência, desfoque e profundidade de vidro controlada."},
    {id:"dashboard-pro",name:"Painel Profissional",description:"Alta densidade informacional e painéis executivos organizados."},
    {id:"futuristic",name:"Futurista",description:"Linhas técnicas, brilho sutil e presença tecnológica."}
  ];
  const CURATED_THEME_IDS = ["black-premium","dark-graphite","midnight-blue","pure-white","emerald","royal-purple","burgundy","titanium"];
  const CURATED_STYLE_IDS = ["premium","modern-glass","dashboard-pro"];
  const DEFAULT_APPEARANCE = {theme:"dark-graphite",style:"modern-glass",custom:{primary:"",accent:"",button:"",menu:"",panel:""},border:48,transparency:28,radius:16,shadow:54,density:"balanced",fontScale:100};

  const DEVICE_PROFILE = (()=>{
    const memory=Number(navigator.deviceMemory||8),cores=Number(navigator.hardwareConcurrency||8),saveData=Boolean(navigator.connection?.saveData);
    const lowPower=saveData||memory<=4||cores<=4;
    return {lowPower,canvasRatio:lowPower?1.15:1.5,motionFrameMs:lowPower?50:33,particleCount:lowPower?150:300};
  })();
  let state, lastSyncedSnapshot = "", version = 0, audit = [], currentUser = {}, saveTimer, appearanceSaveTimer, filterTimer, particleStop, entryBeamStop, dashboardVisualStop, twinAnimationStop, twinScene, modalReturnFocus, deferredInstallPrompt, appearance = clone(DEFAULT_APPEARANCE), shellBound=false, renderCache=null, stateSyncTimer=null, stateSyncInFlight=false, persistInFlight=false, globalSearchActiveIndex=-1;
  const launchView = new URLSearchParams(location.search).get("view");
  const ui = { view: "dashboard", company: "all", productId: "prod-p400", scenarioId: "sc-p400-oficial", reportType: "capacity", skillMode: "operations", skillOperationId:null, mapZoom: 1, structureOrientation:null, dashboardTab: "command", dashboardPeriod: "daily", dashboardProductId:null, dashboardChartProductIds:[], dashboardChartQuery:"", glassTheme: "light", settingsTab:"personal", auditQuery:"", auditAction:"all", auditModule:"all", auditUser:"all", auditDateFrom:"", auditDateTo:"", treeQuery: "", treeDemand: null, treeRoute: "all", treeResource: "all", treeOperator: "all", treeMode: "detail", operationQuery: "", operationPage: 1, productQuery: "", productLifecycle:"active", productView:"list", operatorStatus:"active", operatorSelectedIds:[], capacityQuery: "", capacityPage: 1, capacityPeriod:"today", capacityDateFrom:"", capacityDateTo:"", planningQuery:"", planningPage:1, planningDemo:null, studyQuery:"", studyTab:"overview", studyId:null, popQuery:"", twinOperationId:null, twinOperatorId:null, twinLastMove:null, twinExplicitProductIds:null, twinProductIds:null, twinPendingProductId:null, twinEditMode:false, twinSelectedItemId:null, twinPlanningVisible:false };
  const assistantContext = { productId: null, operationId: null };
  let assistantHistory = [], assistantPending = null;

  function updateConnectionState(){
    const offline=!navigator.onLine,banner=$("#offline-banner");if(banner)banner.hidden=!offline;
    document.documentElement.classList.toggle("is-offline",offline);
    if(offline&&state)toast("Conexão perdida: o EAP permanece em modo consulta e bloqueia gravações.","error");
  }
  async function installEapApp(){
    if(deferredInstallPrompt){deferredInstallPrompt.prompt();const choice=await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;if(choice.outcome==="accepted"){$$('[data-install-app]').forEach(button=>button.hidden=true);toast("Instalação do EAP iniciada.","success");}return;}
    const agent=navigator.userAgent,ios=/iphone|ipad|ipod/i.test(agent),android=/android/i.test(agent);
    const instruction=ios?'No Safari, toque no botão Compartilhar e escolha “Adicionar à Tela de Início”.':android?'No Chrome, abra o menu ⋮, toque em “Adicionar à tela inicial” e confirme em “Instalar”.':'No Chrome ou Edge, abra o menu ⋮, entre em “Apps” e escolha “Instalar EAP – Capacidade Produtiva”. Você também pode usar o ícone de instalação na barra de endereço.';
    openModal('<h2>Instalar o aplicativo EAP</h2><div class="callout"><span>▣</span><div><strong>Instalação neste dispositivo</strong><p>'+instruction+'</p></div></div><div class="detail-section"><h3>O que permanece integrado</h3><div class="mini-stat"><span>Dados e usuários</span><strong>D1 central</strong></div><div class="mini-stat"><span>Atualizações</span><strong>Aplicadas ao reabrir</strong></div><div class="mini-stat"><span>Segurança</span><strong>Mesma sessão EAP</strong></div></div><div class="modal-actions"><button class="btn secondary" data-close-modal>Entendido</button></div>');
  }
  async function registerPwaUpdates(){
    if(!("serviceWorker" in navigator))return;
    try{
      await navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"});
    }catch{}
  }
  function setupPwa(){
    updateConnectionState();addEventListener("online",()=>{updateConnectionState();toast("Conexão restabelecida. Seu trabalho foi preservado; os dados serão sincronizados nas próximas ações.","success");});addEventListener("offline",updateConnectionState);
    addEventListener("load",registerPwaUpdates);
    const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true,installButtons=()=>$$('[data-install-app]');
    installButtons().forEach(button=>button.hidden=standalone);
    addEventListener("beforeinstallprompt",event=>{event.preventDefault();deferredInstallPrompt=event;installButtons().forEach(button=>button.hidden=false);});
    addEventListener("appinstalled",()=>{installButtons().forEach(button=>button.hidden=true);toast("EAP instalado. Novas versões serão aplicadas com segurança ao reabrir o aplicativo.","success");});
    document.addEventListener("click",event=>{if(event.target.closest("[data-install-app]"))installEapApp();});
  }

  async function startEntry() {
    try {
      const response = await fetch("/api/auth/status", {cache:"no-store"});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível validar sua identidade.");
      $("#boot")?.remove();
      showEntry(data);
      const hasInvite = Boolean(new URLSearchParams(location.search).get("convite"));
      if (data.authenticated && !hasInvite) await welcomeAndEnter(data.user);
    } catch (error) {
      $("#boot").classList.add("error"); $("#boot p").textContent = error.message + " Recarregue a página.";
    }
  }

  function setAssistantAvailability(available){
    const button=$("#ai-assistant-button"),assistant=$("#ai-assistant");
    if(button)button.hidden=!available;
    if(assistant){assistant.hidden=!available;if(!available)assistant.classList.remove("open");}
  }

  function showEntry(auth) {
    const entry = $("#entry");
    const params = new URLSearchParams(location.search), invite = params.get("convite") || "", invitedEmail = params.get("usuario") || "", setup = Boolean(invite);
    setAssistantAvailability(false);
    entry.hidden = false;
    $("#login-email").value = setup ? invitedEmail : (auth.user?.email || invitedEmail);
    $("#login-email").readOnly = setup && Boolean(invitedEmail);
    $("#login-form").dataset.mode = setup ? "setup" : "login";
    $("#login-mode").textContent = setup ? "PRIMEIRO ACESSO" : "ACESSO RESTRITO";
    $("#password-label").textContent = setup ? "Crie sua senha EAP" : "Senha";
    $("#login-description").textContent = setup ? "Ative sua credencial exclusiva para proteger o ambiente produtivo." : "Entre diretamente pelo navegador com sua credencial EAP.";
    $("#login-hint").textContent = setup ? "Use de 10 a 128 caracteres. A senha é armazenada somente como hash seguro." : "Sessão protegida por oito horas, sem necessidade de conta ChatGPT.";
    $("#login-submit span").textContent = setup ? "ATIVAR E ENTRAR" : "ENTRAR";
    $("#login-password").autocomplete = setup ? "new-password" : "current-password";
    bindEntry(auth);
    particleStop?.();
    entryBeamStop?.();
    entryBeamStop = startBeams($("#entry-beams"), {count:14,intensity:.85});
    particleStop = startEntryParticles();
    setTimeout(() => $("#login-password")?.focus(), 1100);
  }

  function bindEntry(auth) {
    const form = $("#login-form");
    if (form.dataset.bound) return;
    form.dataset.bound = "true";
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const submit = $("#login-submit"), error = $("#login-error"), mode = form.dataset.mode;
      submit.disabled = true; submit.classList.add("is-loading"); error.hidden = true;
      try {
        const invite = new URLSearchParams(location.search).get("convite") || "";
        const response = await fetch(mode === "setup" ? "/api/auth/setup" : "/api/auth/login", {method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({email:$("#login-email").value.trim(), password:$("#login-password").value, invite})});
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Não foi possível entrar.");
        await welcomeAndEnter(data.user || auth.user);
      } catch (failure) {
        error.textContent = failure.message; error.hidden = false; $("#login-password").select();
      } finally { submit.disabled = false; submit.classList.remove("is-loading"); }
    });
    $("#toggle-password").addEventListener("click", () => {
      const input = $("#login-password"), visible = input.type === "text";
      input.type = visible ? "password" : "text";
      $("#toggle-password").textContent = visible ? "VISUALIZAR" : "OCULTAR";
      $("#toggle-password").setAttribute("aria-label", visible ? "Mostrar senha" : "Ocultar senha");
    });
  }

  async function welcomeAndEnter(user) {
    if (location.search) history.replaceState(null, "", location.pathname);
    $("#welcome-name").textContent = user?.name || user?.email || "Usuário EAP";
    $("#entry-welcome").hidden = false;
    await new Promise(resolve => setTimeout(resolve, 1450));
    await bootstrapApplication();
  }

  async function bootstrapApplication() {
    try {
      const response = await fetch("/api/bootstrap", {cache:"no-store"});
      if (response.status === 401) throw new Error("Sua sessão expirou. Entre novamente.");
      if (!response.ok) throw new Error("A base corporativa não pôde ser carregada.");
      const data = await response.json();
      state = data.state; lastSyncedSnapshot=JSON.stringify(state); version = data.version; audit = data.audit || []; currentUser = data.user || {};
      state.studies ||= [];
      state.tickets ||= []; state.ticketCategories ||= []; state.ticketTags ||= []; state.ticketNotifications ||= [];
      loadAppearance();
      const preferred=launchView||workspacePreferences().startView;
      if (preferred && NAV.some(item=>item[0]===preferred)&&(allowedNavigationIds().includes(preferred)||REQUIRED_NAV_ITEMS.has(preferred))) ui.view=preferred;
      particleStop?.(); entryBeamStop?.(); $("#entry").hidden = true; $("#app").hidden = false; setAssistantAvailability(true);
      setupShell(); initAssistant(); render(); startStateSync();
    } catch (error) {
      $("#entry-welcome").hidden = true; $("#login-error").textContent = error.message; $("#login-error").hidden = false;
    }
  }

  function startBeams(canvas, options={}) {
    if (!canvas) return () => {};
    const context=canvas.getContext("2d",{alpha:true}), beams=[];
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count=options.count||10, intensity=options.intensity||.5;
    let frame,width=0,height=0,ratio=1,lastPaint=0;
    function createBeam(){return {x:Math.random()*width*1.4-width*.2,y:Math.random()*(height*2.3)-height*1.3,width:34+Math.random()*74,length:height*(1.25+Math.random()*.85),angle:(-42+Math.random()*15)*Math.PI/180,speed:.15+Math.random()*.34,opacity:(.018+Math.random()*.038)*intensity,pulse:Math.random()*Math.PI*2,pulseSpeed:.006+Math.random()*.012,drift:(Math.random()-.5)*.025};}
    function resize(){
      const parent=canvas.parentElement,rect=parent?.getBoundingClientRect(); width=Math.max(1,rect?.width||innerWidth); height=Math.max(1,rect?.height||innerHeight); ratio=Math.min(devicePixelRatio||1,DEVICE_PROFILE.canvasRatio);
      canvas.width=Math.round(width*ratio); canvas.height=Math.round(height*ratio); canvas.style.width=width+"px"; canvas.style.height=height+"px"; context.setTransform(ratio,0,0,ratio,0,0);
      beams.length=0; for(let index=0;index<count;index++) beams.push(createBeam());
      if(reduced) draw(performance.now(),false);
    }
    function reset(beam){Object.assign(beam,createBeam(),{y:height+Math.random()*height*.45});}
    function drawBeam(beam,time){
      const alpha=beam.opacity*(.82+Math.sin(time*beam.pulseSpeed+beam.pulse)*.18),gradient=context.createLinearGradient(0,0,0,beam.length);
      gradient.addColorStop(0,"rgba(212,212,216,0)"); gradient.addColorStop(.16,"rgba(212,212,216,"+(alpha*.42)+")"); gradient.addColorStop(.48,"rgba(161,161,170,"+alpha+")"); gradient.addColorStop(.78,"rgba(113,113,122,"+(alpha*.45)+")"); gradient.addColorStop(1,"rgba(113,113,122,0)");
      context.save(); context.translate(beam.x,beam.y); context.rotate(beam.angle); context.fillStyle=gradient; context.fillRect(-beam.width/2,0,beam.width,beam.length); context.restore();
    }
    function draw(time,move=true){
      if(!move||document.visibilityState==="visible"&&time-lastPaint>=DEVICE_PROFILE.motionFrameMs){
        const elapsed=lastPaint?Math.min(2.2,(time-lastPaint)/16.67):1;lastPaint=time;
        context.clearRect(0,0,width,height); context.save(); context.globalCompositeOperation="screen"; context.filter="blur(28px)";
        beams.forEach(beam=>{if(move){beam.y-=beam.speed*elapsed;beam.x+=beam.drift*elapsed;if(beam.y+beam.length<-90)reset(beam);}drawBeam(beam,time);}); context.restore();
      }
      if(move)frame=requestAnimationFrame(draw);
    }
    addEventListener("resize",resize,{passive:true}); resize(); if(!reduced)frame=requestAnimationFrame(draw);
    return ()=>{cancelAnimationFrame(frame);removeEventListener("resize",resize);context.clearRect(0,0,width,height);};
  }

  function startDashboardVisuals(){
    const cleanupBeams=startBeams($("#gd-beams-eap"),{count:11,intensity:.62}),frames=new Set(),reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(!reduced) $$('[data-count]',$('#workspace')).forEach((element,index)=>{
      const final=element.dataset.count||element.textContent,match=final.match(/\d[\d.]*(?:,\d+)?/); if(!match)return;
      const decimals=(match[0].split(",")[1]||"").length,target=Number(match[0].replace(/\./g,"").replace(",",".")); if(!Number.isFinite(target))return;
      const start=performance.now()+index*42,duration=720+Math.min(index,5)*55; element.textContent=final.replace(match[0],"0");
      const tick=now=>{const progress=Math.max(0,Math.min(1,(now-start)/duration)),eased=1-Math.pow(1-progress,3),value=target*eased,formatted=value.toLocaleString("pt-BR",{minimumFractionDigits:decimals,maximumFractionDigits:decimals});element.textContent=final.replace(match[0],formatted);if(progress<1){const id=requestAnimationFrame(tick);frames.add(id);}else element.textContent=final;};
      const id=requestAnimationFrame(tick);frames.add(id);
    });
    return ()=>{cleanupBeams();frames.forEach(cancelAnimationFrame);};
  }

  function startEntryParticles() {
    const canvas = $("#entry-particles");
    if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
    const context = canvas.getContext("2d", {alpha:true}), particles = [];
    let frame, width = 0, height = 0, ratio = 1, lastPaint = 0;
    const randomNormal = () => {
      let first = 0, second = 0;
      while (!first) first = Math.random();
      while (!second) second = Math.random();
      return Math.sqrt(-2 * Math.log(first)) * Math.cos(2 * Math.PI * second);
    };
    function resize() {
      ratio = Math.min(devicePixelRatio || 1, DEVICE_PROFILE.canvasRatio); width = innerWidth; height = innerHeight;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio); canvas.style.width = width + "px"; canvas.style.height = height + "px"; context.setTransform(ratio,0,0,ratio,0,0);
      createParticles();
    }
    function createParticles() {
      particles.length = 0;
      const mobile = width < 900, total = Math.min(mobile ? 180 : DEVICE_PROFILE.particleCount, DEVICE_PROFILE.particleCount);
      for(let index=0;index<total;index++){
        const depth=Math.pow(Math.random(),.82), band=index%2, direction=band ? -1 : 1;
        const spread=(mobile?.075:.07)*height, offset=Math.max(-2.15,Math.min(2.15,randomNormal()))*spread;
        particles.push({
          x:Math.random()*(width+80)-40,
          band,
          direction,
          offset,
          depth,
          phase:Math.random()*Math.PI*2,
          drift:.035+depth*.12+Math.random()*.035,
          wave:3+depth*14+Math.random()*7,
          size:.22+depth*1.42,
          alpha:.035+depth*.245,
          kind:index%19===0?"flake":index%23===0?"star":"grain"
        });
      }
    }
    function drawParticle(particle,x,y,alpha,rotation=0){
      const shade=Math.round(112+particle.depth*104), finalAlpha=Math.max(0,alpha);
      context.fillStyle="rgba("+shade+","+shade+","+(shade+Math.round(particle.depth*5))+","+finalAlpha+")";
      if(particle.kind==="flake"){
        context.save(); context.translate(x,y); context.rotate(rotation); context.beginPath();
        const radius=particle.size*1.85; context.moveTo(-radius*.85,-radius*.25); context.lineTo(radius*.7,-radius*.55); context.lineTo(radius*.42,radius*.68); context.lineTo(-radius*.55,radius*.38); context.closePath(); context.fill(); context.restore();
      }else{
        context.beginPath();context.arc(x,y,particle.size,0,Math.PI*2);context.fill();
        if(particle.kind==="star" && finalAlpha>.08){
          context.fillStyle="rgba(212,212,216,"+(finalAlpha*.12)+")";context.beginPath();context.arc(x,y,particle.size*3.4,0,Math.PI*2);context.fill();
        }
      }
    }
    function draw(now) {
      if(document.visibilityState==="visible"&&now-lastPaint>=DEVICE_PROFILE.motionFrameMs){
      const elapsed=lastPaint?Math.min(2.2,(now-lastPaint)/16.67):1,time=now*.001;lastPaint=now; context.clearRect(0,0,width,height);
      particles.forEach(particle=>{
        particle.x+=particle.drift*particle.direction*(.72+particle.depth)*elapsed;
        if(particle.direction>0 && particle.x>width+28) particle.x=-28;
        if(particle.direction<0 && particle.x<-28) particle.x=width+28;
        const baseY=height*(particle.band ? (width<900?.79:.82) : (width<900?.17:.15));
        const longWave=Math.sin((particle.x/Math.max(width,1))*Math.PI*2.1+particle.phase+time*(particle.band?-.09:.075))*particle.wave;
        const crossWave=Math.cos((particle.x/Math.max(width,1))*Math.PI*4.2-particle.phase+time*.055)*particle.wave*.38;
        const floatY=Math.sin(time*(.12+particle.depth*.08)+particle.phase)*(.7+particle.depth*2.8);
        const floatX=Math.cos(time*.1+particle.phase)*(.25+particle.depth*.7);
        const y=baseY+particle.offset+longWave+crossWave+floatY;
        const edge=Math.min(1,Math.max(0,(particle.x+30)/75),Math.max(0,(width+30-particle.x)/75));
        const twinkle=.68+.2*Math.sin(time*(.28+particle.depth*.22)+particle.phase)+.12*Math.sin(time*.67+particle.phase*1.7);
        drawParticle(particle,particle.x+floatX,y,particle.alpha*twinkle*edge,time*.075+particle.phase);
      });
      }
      frame=requestAnimationFrame(draw);
    }
    addEventListener("resize",resize,{passive:true}); resize(); frame=requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); removeEventListener("resize",resize); context.clearRect(0,0,width,height); };
  }

  function themeById(id) { return THEME_OPTIONS.find(theme => theme.id === id) || THEME_OPTIONS.find(theme => theme.id === DEFAULT_APPEARANCE.theme); }
  function styleById(id) { return INTERFACE_STYLES.find(style => style.id === id) || INTERFACE_STYLES.find(style => style.id === DEFAULT_APPEARANCE.style); }
  function validHex(value) { return /^#[0-9a-f]{6}$/i.test(String(value || "")); }
  function hexRgb(value) { const hex=String(value).replace("#",""); return [parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16)]; }
  function luminance(value) { const channels=hexRgb(value).map(channel=>{const n=channel/255;return n<=.03928?n/12.92:Math.pow((n+.055)/1.055,2.4);});return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722; }
  function contrastRatio(foreground,background){const light=Math.max(luminance(foreground),luminance(background)),dark=Math.min(luminance(foreground),luminance(background));return (light+.05)/(dark+.05);}
  function readableText(background) { const dark="#111214",light="#f4f4f5";return contrastRatio(dark,background)>=contrastRatio(light,background)?dark:light; }
  function mixHex(first,second,weight=.7){const a=hexRgb(first),b=hexRgb(second),channel=index=>Math.round(a[index]*weight+b[index]*(1-weight)).toString(16).padStart(2,"0");return "#"+channel(0)+channel(1)+channel(2);}
  function clamp(value,min,max,fallback){const number=Number(value);return Number.isFinite(number)?Math.min(max,Math.max(min,number)):fallback;}
  function normalizeAppearance(value={}) {
    const custom=value.custom&&typeof value.custom==="object"?value.custom:{};
    return {
      theme:CURATED_THEME_IDS.includes(value.theme)?value.theme:DEFAULT_APPEARANCE.theme,
      style:CURATED_STYLE_IDS.includes(value.style)?value.style:DEFAULT_APPEARANCE.style,
      custom:Object.fromEntries(["primary","accent","button","menu","panel"].map(key=>[key,validHex(custom[key])?custom[key]:""])),
      border:clamp(value.border,0,100,DEFAULT_APPEARANCE.border),
      transparency:clamp(value.transparency,0,70,DEFAULT_APPEARANCE.transparency),
      radius:clamp(value.radius,0,28,DEFAULT_APPEARANCE.radius),
      shadow:clamp(value.shadow,0,100,DEFAULT_APPEARANCE.shadow),
      density:["compact","balanced","comfortable"].includes(value.density)?value.density:DEFAULT_APPEARANCE.density,
      fontScale:clamp(value.fontScale,90,120,DEFAULT_APPEARANCE.fontScale)
    };
  }
  function appearanceProfile() {
    const email=String(currentUser.email||"").toLowerCase();
    return (state?.users||[]).find(user=>String(user.email||"").toLowerCase()===email);
  }
  function appearanceStorageKey() { return "eap-appearance:"+String(currentUser.email||"guest").toLowerCase(); }
  function readLocalAppearance() { try { return JSON.parse(localStorage.getItem(appearanceStorageKey())||"null"); } catch { return null; } }
  function storeLocalAppearance() { try { localStorage.setItem(appearanceStorageKey(),JSON.stringify(appearance)); } catch {} }
  function applyAppearance(next=appearance) {
    appearance=normalizeAppearance(next);
    const theme=themeById(appearance.theme),colors=theme.colors,custom=appearance.custom,root=document.documentElement;
    const panel=custom.panel||colors.panel,menu=custom.menu||colors.menu,button=custom.button||colors.button,primary=custom.primary||colors.primary;
    const panelText=custom.panel?readableText(panel):colors.text,menuText=custom.menu?readableText(menu):colors.text,buttonText=readableText(button),primaryText=readableText(primary);
    const variables={
      "--ap-bg":colors.bg,"--ap-surface":colors.surface,"--ap-panel":panel,"--ap-menu":menu,"--ap-text":colors.text,"--ap-muted":colors.muted,"--ap-line":colors.line,
      "--ap-primary":primary,"--ap-primary-text":primaryText,"--ap-accent":custom.accent||colors.accent,"--ap-button":button,"--ap-button-text":buttonText,
      "--ap-panel-text":panelText,"--ap-panel-muted":mixHex(panelText,panel,.72),"--ap-menu-text":menuText,"--ap-menu-muted":mixHex(menuText,menu,.7),
      "--ap-success":colors.success,"--ap-warning":colors.warning,"--ap-danger":colors.danger,"--ap-radius":appearance.radius+"px","--ap-radius-sm":Math.round(appearance.radius*.65)+"px","--ap-radius-xs":Math.round(appearance.radius*.45)+"px","--ap-radius-md":Math.round(appearance.radius*.78)+"px","--ap-font-size":(14*appearance.fontScale/100).toFixed(2)+"px","--ap-font-xs":(8*appearance.fontScale/100).toFixed(2)+"px","--ap-font-sm":(10*appearance.fontScale/100).toFixed(2)+"px","--ap-font-md":(11*appearance.fontScale/100).toFixed(2)+"px",
      "--ap-panel-weight":(100-appearance.transparency)+"%","--ap-border-weight":Math.max(18,appearance.border)+"%","--ap-blur":Math.round(8+appearance.transparency*.28)+"px",
      "--ap-shadow":"0 "+Math.round(8+appearance.shadow*.2)+"px "+Math.round(18+appearance.shadow*.55)+"px rgba(0,0,0,"+(.08+appearance.shadow*.0038).toFixed(2)+")"
    };
    Object.assign(variables,{
      "--paper":colors.bg,"--card":panel,"--panel":panel,"--surface":colors.surface,"--text":colors.text,"--ink":colors.text,"--muted":colors.muted,"--line":colors.line,
      "--primary":primary,"--accent":custom.accent||colors.accent,"--green":colors.success,"--amber":colors.warning,"--red":colors.danger,
      "--green-bg":mixHex(colors.success,panel,.13),"--amber-bg":mixHex(colors.warning,panel,.13),"--red-bg":mixHex(colors.danger,panel,.13),"--border":colors.line,"--silver":colors.muted,
      "--shadow":variables["--ap-shadow"],"--radius":appearance.radius+"px"
    });
    Object.entries(variables).forEach(([key,value])=>root.style.setProperty(key,value));
    root.dataset.eapTheme=theme.id;root.dataset.eapMode=theme.mode;root.dataset.eapStyle=appearance.style;root.dataset.eapDensity=appearance.density;root.dataset.eapAppearance="ready";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content",colors.bg);
    storeLocalAppearance();
  }
  function loadAppearance() {
    const profile=appearanceProfile(),saved=profile?.appearance||readLocalAppearance()||DEFAULT_APPEARANCE;
    applyAppearance(saved);
  }
  function markAppearanceStatus(text,stateName="draft") {
    const status=$("#appearance-status");if(!status)return;status.textContent=text;status.dataset.state=stateName;
  }
  async function saveAppearance(manual=false) {
    clearTimeout(appearanceSaveTimer);storeLocalAppearance();
    const profile=appearanceProfile();if(!profile)return;
    profile.appearance=clone(appearance);markAppearanceStatus("Salvando preferência…","saving");
    await persist("Preferência visual de "+(currentUser.name||currentUser.email)+" atualizada.",{entityType:"appearance",entityId:profile.id,action:"update",after:appearance,silent:!manual});
    markAppearanceStatus("Preferência salva para este usuário","saved");
  }
  function scheduleAppearanceSave() {
    clearTimeout(appearanceSaveTimer);storeLocalAppearance();markAppearanceStatus("Alteração aplicada · salvamento automático pendente");
    appearanceSaveTimer=setTimeout(()=>saveAppearance(false),750);
  }
  function chooseTheme(id) {
    if(!CURATED_THEME_IDS.includes(id))return;
    appearance.theme=id;appearance.custom={primary:"",accent:"",button:"",menu:"",panel:""};applyAppearance();syncAppearanceControls();scheduleAppearanceSave();
  }
  function chooseInterfaceStyle(id) {
    if(!CURATED_STYLE_IDS.includes(id))return;
    appearance.style=id;applyAppearance();syncAppearanceControls();scheduleAppearanceSave();
  }
  function updateAppearanceControl(control) {
    const key=control.dataset.appearanceKey;if(!key)return;
    if(["primary","accent","button","menu","panel"].includes(key))appearance.custom[key]=control.value;
    else if(key==="density")appearance.density=control.value;
    else appearance[key]=Number(control.value);
    applyAppearance();syncAppearanceControls();scheduleAppearanceSave();
  }
  function syncAppearanceControls() {
    $$('[data-theme-choice]').forEach(card=>{const active=card.dataset.themeChoice===appearance.theme;card.classList.toggle("active",active);card.setAttribute("aria-pressed",String(active));});
    $$('[data-style-choice]').forEach(card=>{const active=card.dataset.styleChoice===appearance.style;card.classList.toggle("active",active);card.setAttribute("aria-pressed",String(active));});
    const theme=themeById(appearance.theme),effective={primary:appearance.custom.primary||theme.colors.primary,accent:appearance.custom.accent||theme.colors.accent,button:appearance.custom.button||theme.colors.button,menu:appearance.custom.menu||theme.colors.menu,panel:appearance.custom.panel||theme.colors.panel};
    $$('[data-appearance-key]').forEach(control=>{const key=control.dataset.appearanceKey,value=key in effective?effective[key]:appearance[key];if(document.activeElement!==control)control.value=value;if(key in effective){const code=control.closest('.color-input')?.querySelector('em');if(code)code.textContent=String(value).toUpperCase();}const output=$("[data-output='"+key+"']");if(output)output.textContent=key==="fontScale"?value+"%":key==="radius"?value+" px":value+"%";});
    const summary=$("#appearance-current");if(summary)summary.textContent=theme.name;
    const menuTheme=$("#settings-theme-current");if(menuTheme)menuTheme.textContent=theme.name;
    const modeToggle=$("#settings-mode-toggle"),dark=theme.mode==="dark";if(modeToggle)modeToggle.setAttribute("aria-checked",String(dark));
    const modeLabel=$("#settings-mode-label");if(modeLabel)modeLabel.textContent=dark?"Modo escuro ativo":"Modo claro ativo";
  }

  function renderSettingsMenuThemes(){
    const list=$("#settings-theme-list");if(!list)return;
    list.innerHTML=THEME_OPTIONS.filter(item=>CURATED_THEME_IDS.includes(item.id)).map(themeDotOption).join("");
    syncAppearanceControls();
  }
  function closeSettingsMenu(){
    const menu=$("#settings-menu"),button=$("#settings-shortcut"),panel=$("#settings-theme-panel"),trigger=$("#settings-theme-trigger");
    if(menu)menu.hidden=true;if(button)button.setAttribute("aria-expanded","false");if(panel)panel.hidden=true;if(trigger)trigger.setAttribute("aria-expanded","false");
  }
  function toggleSettingsMenu(){
    const menu=$("#settings-menu"),button=$("#settings-shortcut");if(!menu||!button)return;
    const opening=menu.hidden;if(opening){renderSettingsMenuThemes();menu.hidden=false;}else closeSettingsMenu();
    button.setAttribute("aria-expanded",String(opening));
  }
  function toggleSettingsThemePanel(){
    const panel=$("#settings-theme-panel"),trigger=$("#settings-theme-trigger");if(!panel||!trigger)return;
    const opening=panel.hidden;panel.hidden=!opening;trigger.setAttribute("aria-expanded",String(opening));
  }
  function toggleAppearanceMode(){
    const current=themeById(appearance.theme),key="eap-last-dark-theme:"+String(currentUser.email||"guest").toLowerCase();
    if(current.mode==="dark"){
      try{localStorage.setItem(key,current.id);}catch{}
      chooseTheme("pure-white");
    }else{
      let target="dark-graphite";try{const saved=localStorage.getItem(key);if(saved&&CURATED_THEME_IDS.includes(saved)&&themeById(saved).mode==="dark")target=saved;}catch{}
      chooseTheme(target);
    }
    syncAppearanceControls();
  }

  function navigationStorageKey() { return "eap-navigation:" + String(currentUser.email || "guest").toLowerCase(); }
  function navigationPreferences() { return {hiddenGroups:[],hiddenItems:[]}; }
  function accessGroups(){return Array.isArray(state?.accessGroups)&&state.accessGroups.length?state.accessGroups:DEFAULT_ACCESS_GROUPS;}
  function accessGroupFor(profile=currentProfile()){
    if(!profile)return null;
    return accessGroups().find(group=>group.id===profile.accessGroupId)||accessGroups().find(group=>group.name===profile.role)||null;
  }
  function consolidatedWorkspaceForView(view=ui.view){return CONSOLIDATED_WORKSPACES.find(workspace=>workspace.views.some(item=>item[0]===view))||null;}
  function primaryNavigationView(view=ui.view){return consolidatedWorkspaceForView(view)?.primary||view;}
  function expandWorkspaceModuleIds(moduleIds){
    const expanded=new Set(moduleIds||[]);
    CONSOLIDATED_WORKSPACES.forEach(workspace=>{if(expanded.has(workspace.primary)||workspace.views.some(item=>expanded.has(item[0]))){expanded.add(workspace.primary);workspace.views.forEach(item=>expanded.add(item[0]));}});
    return [...expanded];
  }
  function allowedNavigationIds(profile=currentProfile()){
    if(!profile||profile.isOwner)return NAV.map(item=>item[0]);
    const group=accessGroupFor(profile),configured=Array.isArray(profile.moduleIds)?profile.moduleIds:group?.moduleIds;
    return Array.isArray(configured)&&configured.length?expandWorkspaceModuleIds([...new Set(configured)]).filter(id=>NAV.some(item=>item[0]===id)):NAV.map(item=>item[0]);
  }
  function renderWorkspaceNavigation(view=ui.view){
    const workspace=consolidatedWorkspaceForView(view);if(!workspace)return "";
    const allowed=new Set([...allowedNavigationIds(),...REQUIRED_NAV_ITEMS]),tabs=workspace.views.filter(item=>allowed.has(item[0]));
    if(tabs.length<2)return "";
    return '<section class="workspace-switcher" aria-label="'+esc(workspace.label)+'"><div class="workspace-switcher-copy"><span>AMBIENTE INTEGRADO</span><strong>'+esc(workspace.label)+'</strong><small>'+esc(workspace.description)+'</small></div><nav>'+tabs.map(item=>'<button type="button" data-view="'+item[0]+'" class="'+(item[0]===view?'active':'')+'" '+(item[0]===view?'aria-current="page"':'')+'>'+esc(item[1])+'</button>').join('')+'</nav></section>';
  }
  function globalSearchItems(query) {
    const q=normalizedKey(query);if(!q)return [];
    const allowed=new Set([...allowedNavigationIds(),...REQUIRED_NAV_ITEMS]),items=[];
    for(const item of NAV){if(allowed.has(item[0])&&normalizedKey(item[2]).includes(q))items.push({category:"Telas",kind:"screen",view:item[0],icon:item[1],title:item[2],subtitle:activeNavigationGroup(item[0])?.label||"Acesso direto"});}
    for(const group of NAV_GROUPS){const available=group.items.filter(item=>allowed.has(item[0]));if(available.length&&normalizedKey(group.label).includes(q))items.push({category:"Módulos",kind:"module",view:available[0][0],icon:group.icon,title:group.label,subtitle:available.length+" tela(s) disponível(is)"});}
    const entitySources=[
      ["products","product","Produtos",visibleProducts()],
      ["resources","resource","Recursos",visibleResources()],
      ["operators","operator","Operadores",visibleOperators()],
      ["operations","operation","Operações",visibleOperations()],
      ["companies","company","Empresas",operationalCompanies()],
    ];
    for(const [view,type,category,rows] of entitySources){if(!allowed.has(view))continue;for(const row of rows){const searchable=normalizedKey([row.code,row.name,row.description,row.family].filter(Boolean).join(" "));if(searchable.includes(q))items.push({category,kind:"entity",view,type,id:row.id,icon:ICONS[type],title:row.code||row.name,subtitle:row.name||row.description||TYPE_LABELS[type]});}}
    const order={Telas:0,Módulos:1,Produtos:2,Operações:3,Recursos:4,Operadores:5,Empresas:6};
    return items.sort((a,b)=>(order[a.category]??9)-(order[b.category]??9)||Number(!normalizedKey(a.title).startsWith(q))-Number(!normalizedKey(b.title).startsWith(q))||a.title.localeCompare(b.title,"pt-BR")).slice(0,28);
  }
  function hideGlobalSearchSuggestions(){const panel=$("#global-search-results"),input=$("#global-search");if(panel)panel.hidden=true;if(input)input.setAttribute("aria-expanded","false");globalSearchActiveIndex=-1;}
  function markGlobalSearchSuggestion(index){const buttons=$$(".global-search-option",$("#global-search-results"));if(!buttons.length)return;globalSearchActiveIndex=Math.max(0,Math.min(index,buttons.length-1));buttons.forEach((button,i)=>button.classList.toggle("is-active",i===globalSearchActiveIndex));buttons[globalSearchActiveIndex]?.scrollIntoView({block:"nearest"});}
  function showGlobalSearchSuggestions(query){
    const panel=$("#global-search-results"),input=$("#global-search");if(!panel||!input)return;
    const items=globalSearchItems(query);globalSearchActiveIndex=-1;
    if(!String(query||"").trim()){hideGlobalSearchSuggestions();return;}
    if(!items.length){panel.innerHTML='<div class="global-search-empty"><strong>Nenhuma tela ou registro encontrado</strong><small>Tente outra palavra, código ou nome.</small></div>';}
    else{const groups=new Map();for(const item of items){if(!groups.has(item.category))groups.set(item.category,[]);groups.get(item.category).push(item);}panel.innerHTML=[...groups].map(([category,rows])=>'<section class="global-search-group"><span>'+esc(category)+'</span>'+rows.map(item=>'<button class="global-search-option" type="button" role="option" '+(item.kind==="entity"?'data-global-detail="'+item.type+'" data-id="'+item.id+'" data-global-view="'+item.view+'"':'data-global-view="'+item.view+'"')+'><i>'+item.icon+'</i><span><strong>'+esc(item.title)+'</strong><small>'+esc(item.subtitle)+'</small></span><em>'+esc(item.kind==="module"?"Módulo":item.kind==="screen"?"Tela":TYPE_LABELS[item.type])+'</em></button>').join("")+'</section>').join("");}
    panel.hidden=false;input.setAttribute("aria-expanded","true");
  }
  function navigationGroupItems(group,preferences=navigationPreferences()) {
    const hidden=new Set(preferences.hiddenItems),groupHidden=preferences.hiddenGroups.includes(group.id),allowed=new Set(allowedNavigationIds());
    return group.items.filter(item=>(allowed.has(item[0])||REQUIRED_NAV_ITEMS.has(item[0]))&&(REQUIRED_NAV_ITEMS.has(item[0])||(!groupHidden&&!hidden.has(item[0]))));
  }
  function storedNavigationGroups() {
    try {
      const saved=JSON.parse(localStorage.getItem(navigationStorageKey())||"null");
      return Array.isArray(saved)?saved.filter(id=>NAV_GROUPS.some(group=>group.id===id)):[];
    } catch { return []; }
  }
  function activeNavigationGroup(view=ui.view) { const primary=primaryNavigationView(view);return NAV_GROUPS.find(group=>group.items.some(item=>item[0]===primary)); }
  function renderNavigation() {
    const saved=storedNavigationGroups(),preferences=navigationPreferences(),active=activeNavigationGroup(),open=new Set(saved.length?saved:["overview",active?.id].filter(Boolean));
    if(active)open.add(active.id);
    $("#nav").innerHTML=NAV_GROUPS.map(group=>{
      const items=navigationGroupItems(group,preferences);if(!items.length)return "";
      const expanded=open.has(group.id),panelId="nav-group-"+group.id;
      return '<section class="nav-group '+(expanded?'is-open':'')+' '+(active?.id===group.id?'has-active':'')+'" data-nav-section="'+group.id+'">'+
        '<button class="nav-group-toggle" type="button" data-nav-group="'+group.id+'" data-hover-label="'+esc(group.label)+'" aria-label="'+esc(group.label)+'" aria-expanded="'+expanded+'" aria-controls="'+panelId+'">'+
          '<span class="nav-group-icon" aria-hidden="true">'+group.icon+'</span><span class="nav-group-label">'+esc(group.label)+'</span><span class="nav-group-count">'+items.length+'</span><span class="nav-chevron" aria-hidden="true">⌄</span></button>'+
        '<div class="nav-group-items" id="'+panelId+'" '+(expanded?'':'hidden')+'>'+items.map(item=>
          '<button class="nav-item" type="button" data-view="'+item[0]+'" data-hover-label="'+esc(item[2])+'" aria-label="'+esc(item[2])+'"><span class="nav-icon">'+item[1]+'</span><span class="nav-label">'+esc(item[2])+'</span>'+(item[3]?'<span class="count" id="nav-'+item[3]+'">0</span>':'')+'</button>'
        ).join("")+'</div></section>';
    }).join("");
  }
  function toggleNavigationGroup(id) {
    const section=$("[data-nav-section='"+id+"']",$("#nav"));if(!section)return;
    const wasCollapsed=$("#sidebar").classList.contains("collapsed");
    if(wasCollapsed){$("#sidebar").classList.remove("collapsed");$("#collapse-sidebar").setAttribute("aria-label","Recolher menu");}
    const toggle=$("[data-nav-group='"+id+"']",section),panel=$(".nav-group-items",section),expanded=wasCollapsed||toggle.getAttribute("aria-expanded")!=="true";
    section.classList.toggle("is-open",expanded);toggle.setAttribute("aria-expanded",String(expanded));panel.hidden=!expanded;
    const open=$$(".nav-group.is-open",$("#nav")).map(item=>item.dataset.navSection);
    try { localStorage.setItem(navigationStorageKey(),JSON.stringify(open)); } catch {}
  }

  function bindFloatingLabels(){
    if(document.documentElement.dataset.floatingLabelsBound)return;
    document.documentElement.dataset.floatingLabelsBound="true";
    const label=document.createElement("div");label.className="eap-floating-label";label.hidden=true;label.setAttribute("role","tooltip");document.body.appendChild(label);
    const show=target=>{if(!target)return;if(target.closest("#sidebar")&&!$("#sidebar")?.classList.contains("collapsed")&&innerWidth>1020)return;label.textContent=target.dataset.hoverLabel||target.getAttribute("aria-label")||"";if(!label.textContent)return;label.hidden=false;label.style.left="0px";label.style.top="0px";requestAnimationFrame(()=>{const rect=target.getBoundingClientRect(),box=label.getBoundingClientRect(),gap=10,right=rect.right+gap,left=rect.left-box.width-gap,useLeft=right+box.width>innerWidth-8&&left>=8;label.style.left=Math.max(8,Math.min(useLeft?left:right,innerWidth-box.width-8))+"px";label.style.top=Math.max(8,Math.min(rect.top+(rect.height-box.height)/2,innerHeight-box.height-8))+"px";});};
    const hide=()=>{label.hidden=true;};
    document.addEventListener("pointerover",event=>{const target=event.target.closest?.("[data-hover-label]");if(target)show(target);});
    document.addEventListener("pointerout",event=>{const target=event.target.closest?.("[data-hover-label]");if(target&&!target.contains(event.relatedTarget))hide();});
    document.addEventListener("focusin",event=>show(event.target.closest?.("[data-hover-label]")));
    document.addEventListener("focusout",hide);addEventListener("resize",hide);document.addEventListener("scroll",hide,true);
  }

  function setupShell() {
    renderNavigation();
    $("#company-filter").innerHTML = '<option value="all">Visão geral do Grupo EAP</option>' + operationalCompanies().map(c => '<option value="' + c.id + '">' + esc(c.code) + '</option>').join("");
    $("#user-name").textContent = currentUser.name || currentUser.email || "Usuário EAP";
    $("#user-avatar").textContent = (currentUser.name || "EAP").split(/\s+/).slice(0,2).map(x => x[0]).join("").toUpperCase();
    const configured = state.users.find(u => u.email === currentUser.email) || state.users[0];
    if (configured) $(".user-copy small").textContent = configured.role;
    if(shellBound){renderSettingsMenuThemes();return;}
    shellBound=true;
    $("#collapse-sidebar").addEventListener("click", () => {
      $("#sidebar").classList.toggle("collapsed");
      $("#collapse-sidebar").setAttribute("aria-label",$("#sidebar").classList.contains("collapsed")?"Expandir menu":"Recolher menu");
    });
    $("#mobile-menu").addEventListener("click", () => $("#sidebar").classList.toggle("mobile-open"));
    $("#logout-button").addEventListener("click", logout);
    $("#user-chip").addEventListener("click", () => { closeSettingsMenu(); openUserProfile(); });
    $("#settings-shortcut")?.addEventListener("click",event=>{event.stopPropagation();toggleSettingsMenu();});
    $("#notifications").addEventListener("click", () => { setAssistantOpen(false); openNotificationCenter(); });
    $("#company-filter").addEventListener("change", e => { ui.company = e.target.value; ui.dashboardProductId=null; ui.operatorSelectedIds=[]; render(); });
    $("#global-search").addEventListener("input",e=>showGlobalSearchSuggestions(e.target.value));
    $("#global-search").addEventListener("focus",e=>{if(e.target.value.trim())showGlobalSearchSuggestions(e.target.value);});
    $("#global-search").addEventListener("keydown",e=>{const buttons=$$(".global-search-option",$("#global-search-results"));if(e.key==="ArrowDown"&&buttons.length){e.preventDefault();markGlobalSearchSuggestion(globalSearchActiveIndex+1);}else if(e.key==="ArrowUp"&&buttons.length){e.preventDefault();markGlobalSearchSuggestion(globalSearchActiveIndex<0?buttons.length-1:globalSearchActiveIndex-1);}else if(e.key==="Enter"&&e.target.value.trim()){e.preventDefault();const target=buttons[globalSearchActiveIndex<0?0:globalSearchActiveIndex];if(target)target.click();else searchAll(e.target.value.trim());}else if(e.key==="Escape")hideGlobalSearchSuggestions();});
    document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#global-search").focus(); } if(e.key==="Escape"){if(!$("#modal").hidden)closeModal();else if(!$("#drawer").hidden)closeDrawer();else if(!$("#settings-menu")?.hidden)closeSettingsMenu();else setAssistantOpen(false);} });
    document.addEventListener("click",event=>{if(!event.target.closest(".settings-menu-wrap"))closeSettingsMenu();if(!event.target.closest(".global-search-wrap"))hideGlobalSearchSuggestions();});
    renderSettingsMenuThemes();
    bindFloatingLabels();
    bindGlobalEvents();
  }

  function setSaveState(mode, text) {
    const el = $("#save-state"); el.className = "save-state " + (mode || ""); el.innerHTML = "<i></i>" + text;
  }

  async function persist(summary, meta = {}) {
    if(!navigator.onLine){if(lastSyncedSnapshot)state=JSON.parse(lastSyncedSnapshot);setSaveState("error","Sem conexão · alterações bloqueadas");toast("A alteração não foi aplicada. Reconecte-se para gravar no D1.","error");render();return;}
    clearTimeout(saveTimer); persistInFlight=true; setSaveState("saving", "Salvando no D1…");
    try {
      const response = await fetch("/api/state", {method:"PUT", headers:{"content-type":"application/json"}, body:JSON.stringify({state, version, summary, ...meta})});
      const data = await response.json();
      if (response.status === 401) return sessionExpired();
      if (response.status === 409) { state = data.current.state; lastSyncedSnapshot=JSON.stringify(state); version = data.current.version; toast("Os dados foram atualizados por outra sessão. A versão mais recente foi carregada.", "error"); render(); return; }
      if (!response.ok) throw new Error(data.error || "Falha ao salvar");
      version = data.version; lastSyncedSnapshot=JSON.stringify(state); setSaveState("", "Sincronizado · versão " + version); if(!meta.silent)toast(summary, "success");
      if(ui.view==="settings"&&["history","general"].includes(ui.settingsTab))refreshAudit(true);
      saveTimer = setTimeout(() => setSaveState("", "Sincronizado"), 3500);
    } catch (error) { if(lastSyncedSnapshot)state=JSON.parse(lastSyncedSnapshot);setSaveState("error", "Falha na sincronização"); toast(error.message, "error");render(); }
    finally { persistInFlight=false; }
  }

  async function refreshStateFromServer() {
    if (!state || !navigator.onLine || document.visibilityState !== "visible" || persistInFlight || stateSyncInFlight) return;
    stateSyncInFlight = true;
    try {
      const response = await fetch("/api/bootstrap", { cache:"no-store" });
      if (response.status === 401) return sessionExpired();
      if (!response.ok) return;
      const data = await response.json();
      if (Number(data.version || 0) <= Number(version || 0)) return;
      state = data.state; state.studies ||= []; state.tickets ||= []; state.ticketCategories ||= []; state.ticketTags ||= []; state.ticketNotifications ||= [];
      lastSyncedSnapshot = JSON.stringify(state); version = data.version; audit = data.audit || audit; currentUser = data.user || currentUser;
      setupShell(); render(); setSaveState("", "Sincronizado · versão " + version);
    } catch {}
    finally { stateSyncInFlight = false; }
  }

  function startStateSync() {
    if (stateSyncTimer) return;
    stateSyncTimer = setInterval(()=>{refreshStateFromServer();if(ui.view==="settings"&&["history","general"].includes(ui.settingsTab))refreshAudit(true);}, 30000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refreshStateFromServer(); });
    addEventListener("online", refreshStateFromServer);
  }

  async function logout() {
    const button = $("#logout-button"); button.disabled = true;
    try { await fetch("/api/auth/logout", {method:"POST", headers:{"content-type":"application/json"}}); }
    finally { location.reload(); }
  }

  function sessionExpired() {
    toast("Sua sessão expirou. Faça login novamente.", "error");
    setTimeout(() => location.reload(), 900);
  }

  function operatorMinutes(operatorId, companyId) {
    const op = renderIndexes()?.operatorById.get(operatorId)||state.operators.find(o => o.id === operatorId); if (!op) return 0;
    const link = (op.links || []).find(l => l.companyId === companyId && l.status !== "Inativo"); return Number(link ? link.minutes : 0);
  }

  function renderIndexes(){
    if(!renderCache)return null;
    if(!renderCache.indexes){
      const operationsByRoute=new Map();
      for(const operation of state.operations||[]){const rows=operationsByRoute.get(operation.routeId)||[];rows.push(operation);operationsByRoute.set(operation.routeId,rows);}
      renderCache.indexes={
        productById:new Map((state.products||[]).map(item=>[item.id,item])),
        routeById:new Map((state.routes||[]).map(item=>[item.id,item])),
        resourceById:new Map((state.resources||[]).map(item=>[item.id,item])),
        centerById:new Map((state.workCenters||[]).map(item=>[item.id,item])),
        operatorById:new Map((state.operators||[]).map(item=>[item.id,item])),
        operationsByRoute
      };
    }
    return renderCache.indexes;
  }

  function capacityOperations(productId) {
    const routes=activeRoutesFor(productId),route=routes.find(item=>item.isCapacityRoute)||routes[0];
    return route?orderedRouteOperations(route.id):[];
  }

  const PLANNING_DEMO_VALUES={
    "P400-8":{daily:400,produced:212},
    "P900-8":{daily:180,produced:96},
    "1002019":{daily:540,produced:310},
    "2703129":{daily:6100,produced:3480},
    "RPL220-8 GARANTIA":{daily:120,produced:74}
  };
  function planningDemoActive(){
    if(ui.planningDemo===null){try{const saved=localStorage.getItem("eap-planning-demo-v2:"+(currentUser.email||"user"));ui.planningDemo=saved===null?true:saved==="1";}catch(_error){ui.planningDemo=true;}}
    return ui.planningDemo===true;
  }
  function demoPlanningRecord(product){
    if(!planningDemoActive()||!product)return null;
    const value=PLANNING_DEMO_VALUES[normalizedKey(product.code)];
    if(value)return {daily:value.daily,weekly:value.daily*5,monthly:value.daily*22,produced:value.produced};
    const seed=String(product.code||product.id||"").split("").reduce((sum,char,index)=>sum+char.charCodeAt(0)*(index+11),0),daily=product.type==="Semiacabado"?500+(seed%7500):70+(seed%930),produced=Math.floor(daily*(.42+(seed%43)/100));
    return {daily,weekly:daily*5,monthly:daily*22,produced};
  }
  function planningDemoProducts(){return visibleProducts().filter(product=>demoPlanningRecord(product)&&activeRoutesFor(product.id).length);}
  function planningDemoBanner(){
    if(!planningDemoActive())return '<section class="planning-demo-entry card"><div><span class="eyebrow">AMBIENTE SEGURO</span><strong>Cenário de teste isolado disponível</strong><p>Valide planejamento, capacidade, filtros e saldos sem alterar produtos, estoques, ordens ou integrações oficiais.</p></div><button class="btn secondary" data-action="planning-demo-toggle">Ativar demonstração</button></section>';
    return '<section class="planning-demo-banner"><div><span>DADOS DE TESTE / DEMONSTRAÇÃO</span><strong>Cenário isolado — nenhuma informação desta visualização é salva no Nomus ou no D1.</strong><p>Produtos, roteiros e recursos são reais; quantidades e apontamentos abaixo são fictícios e descartáveis.</p></div><button class="btn" data-action="planning-demo-toggle">Sair e limpar demonstração</button></section>';
  }

  function planningQuantity(product) {
    if(!product)return {planned:0,produced:0,remaining:0,projected:0,demanded:0,source:"Pendente de definição",sourceLabel:"Quantidade planejada não informada",updatedAt:""};
    const demonstration=demoPlanningRecord(product);
    if(demonstration)return {planned:demonstration.daily,produced:demonstration.produced,remaining:Math.max(0,demonstration.daily-demonstration.produced),projected:demonstration.daily,demanded:demonstration.daily,source:"DADOS DE TESTE / DEMONSTRAÇÃO",sourceLabel:"Quantidade fictícia isolada",updatedAt:""};
    const today=new Date().toISOString().slice(0,10),orders=(state.production||[]).filter(item=>item.productId===product.id&&String(item.date||"")>=today&&Number(item.planned||0)>0),plannedFromOrders=orders.reduce((sum,item)=>sum+Number(item.planned||0),0),producedFromOrders=orders.reduce((sum,item)=>sum+Number(item.realized||0),0),daily=Math.max(0,Number(product.demandDaily||0));
    const planned=plannedFromOrders||daily,produced=plannedFromOrders?producedFromOrders:0,source=plannedFromOrders?"Ordens de produção ativas":"Planejamento e demanda",updatedAt=plannedFromOrders?orders.map(item=>item.updatedAt||item.date||"").sort().at(-1)||"":product.planningUpdatedAt||product.updatedAt||"";
    return {planned,produced,remaining:Math.max(0,planned-produced),projected:planned,demanded:daily,source,sourceLabel:planned?source:"Quantidade planejada não informada",updatedAt};
  }

  function productCapacity(product, assignments) {
    if(!assignments&&renderCache?.capacity?.has(product.id))return renderCache.capacity.get(product.id);
    const ops = capacityOperations(product.id).filter(o => Number(o.seconds) > 0);
    const assignmentMap = new Map();
    if (assignments) assignments.forEach(a => (a.operationIds || []).forEach(id => assignmentMap.set(id, a.operatorId)));
    const byOperator = new Map(), byResource = new Map(), incomplete = [];
    ops.forEach(op => {
      const operatorId = assignments ? assignmentMap.get(op.id) : op.allocatedOperatorId;
      if (op.resourceId) {
        if (!byResource.has(op.resourceId)) byResource.set(op.resourceId, {resourceId:op.resourceId, seconds:0, operations:[]});
        byResource.get(op.resourceId).seconds += Number(op.seconds); byResource.get(op.resourceId).operations.push(op);
      }
      if (!operatorId) { incomplete.push(op); return; }
      if (!byOperator.has(operatorId)) byOperator.set(operatorId, {operatorId, seconds:0, operations:[]});
      const group = byOperator.get(operatorId); group.seconds += Number(op.seconds); group.operations.push(op);
    });
    const operatorPosts = [...byOperator.values()].map(g => {
      const available = operatorMinutes(g.operatorId, product.companyId) * 60;
      return {...g, available, capacity:g.seconds > 0 ? Math.floor(available / g.seconds) : 0, name:nameOf(state.operators,g.operatorId)};
    });
    const resourcePosts = [...byResource.values()].map(g => {
      const resource = renderIndexes()?.resourceById.get(g.resourceId)||state.resources.find(r => r.id === g.resourceId), available = Number(resource?.availableMinutes || 0) * 60 * Number(resource?.quantity || 1);
      return {...g, available, capacity:g.seconds > 0 ? Math.floor(available / g.seconds) : 0, name:resource?.name || "Recurso"};
    });
    const posts = [...operatorPosts, ...resourcePosts].filter(p => Number.isFinite(p.capacity) && p.capacity > 0);
    const bottleneck = posts.length ? posts.reduce((a,b) => b.capacity < a.capacity ? b : a) : null;
    const theoretical = bottleneck ? bottleneck.capacity : 0;
    const efficiencies = [...new Set(ops.map(o => o.resourceId))].map(id => state.resources.find(r => r.id === id)?.efficiency || 100);
    const efficiency = efficiencies.length ? efficiencies.reduce((a,b) => a+b,0)/efficiencies.length : 100;
    const real = Math.floor(theoretical * efficiency / 100), demand = planningQuantity(product).planned;
    const result={theoretical, real, demand, attendance:demand ? theoretical/demand*100 : 0, realAttendance:demand ? real/demand*100 : 0, difference:theoretical-demand, bottleneck, operatorPosts, resourcePosts, incomplete, efficiency};
    if(!assignments&&renderCache)renderCache.capacity.set(product.id,result);
    return result;
  }

  function scenarioResult(scenario) {
    const product = state.products.find(p => p.id === scenario.productId); return productCapacity(product, scenario.assignments);
  }

  function operationalCompanies() { return state.companies.filter(company => isOperationalCompany(company.id)); }
  function recordArchived(record){return Boolean(record?.archivedAt);}
  function productCatalogRecords(){if(renderCache?.productCatalogRecords)return renderCache.productCatalogRecords;const rows=state.products.filter(product=>isOperationalCompany(product.companyId)&&!product.eapExcluded&&!product.deletedAt&&((product.isManufactured===true&&product.manufacturingEligibility==="Elegível")||product.lifecycleManagedByEap===true));if(renderCache)renderCache.productCatalogRecords=rows;return rows;}
  function manufacturingProducts() { if(renderCache?.manufacturingProducts)return renderCache.manufacturingProducts;const rows=productCatalogRecords().filter(product=>!recordArchived(product)&&!["INATIVO","INATIVA"].includes(normalizedKey(product.status))&&product.activeInAnalysis!==false);if(renderCache)renderCache.manufacturingProducts=rows;return rows; }
  function operationalOperators() { if(renderCache?.operationalOperators)return renderCache.operationalOperators;const rows=state.operators.filter(operator => operator.isOperational === true && operator.role === "OPERADOR" && (operator.links || []).some(link => isOperationalCompany(link.companyId) && link.status !== "Inativo"));if(renderCache)renderCache.operationalOperators=rows;return rows; }
  function activeResource(resource) { return resource && !EXCLUDED_RESOURCE_NAMES.has(normalizedKey(resource.name)) && resource.status !== "Inativo" && resource.status !== "Inativa" && resource.activeInAnalysis !== false; }
  function activeOperation(operation) { return operation && ["Ativa","Ativo"].includes(operation.status) && operation.isCapacityOperation !== false; }
  function activeWorkCenter(center) { return center && !["Inativo","Inativa","Obsoleto","Obsoleta"].includes(center.status) && center.activeInAnalysis !== false; }
  function operationSequenceValue(operation) {
    const sequence=Number(operation?.sequence);
    if(Number.isFinite(sequence))return sequence;
    const suffix=String(operation?.code||"").match(/(?:-|\.)0*(\d+)\s*$/);
    return suffix?Number(suffix[1]):Number.MAX_SAFE_INTEGER;
  }
  function compareOperations(first,second) {
    return operationSequenceValue(first)-operationSequenceValue(second)||String(first.name||"").localeCompare(String(second.name||""),"pt-BR",{numeric:true,sensitivity:"base"})||String(first.id||"").localeCompare(String(second.id||""));
  }
  function routeValidation(route) {
    if(route&&renderCache?.routeValidation.has(route.id))return renderCache.routeValidation.get(route.id);
    const indexes=renderIndexes(),issues=[],product=indexes?.productById.get(route?.productId)||state.products.find(item=>item.id===route?.productId);
    if(!route)return {valid:false,issues:["Roteiro inexistente"],operations:[]};
    if(!["ATIVO","ATIVA"].includes(normalizedKey(route.status))||route.activeInAnalysis===false)issues.push("Roteiro inativo");
    if(!product||!["ATIVO","ATIVA"].includes(normalizedKey(product.status))||product.activeInAnalysis===false)issues.push("Produto inexistente ou inativo");
    const operations=(indexes?.operationsByRoute.get(route.id)||state.operations||[]).filter(operation=>operation.routeId===route.id&&activeOperation(operation)).sort(compareOperations);
    if(!operations.length)issues.push("Roteiro sem operações ativas");
    for(const operation of operations){
      if(operation.productId!==route.productId){issues.push("Operação incompatível com o produto");continue;}
      if(!String(operation.name||"").trim()||!(operationSequenceValue(operation)<Number.MAX_SAFE_INTEGER)||!(Number(operation.seconds)>0)){issues.push("Operação sem sequência, descrição ou tempo válido");continue;}
      const resource=indexes?.resourceById.get(operation.resourceId)||state.resources.find(item=>item.id===operation.resourceId),center=indexes?.centerById.get(operation.workCenterId)||(state.workCenters||[]).find(item=>item.id===operation.workCenterId);
      if(!activeResource(resource))issues.push("Operação sem recurso produtivo ativo");
      if(!activeWorkCenter(center))issues.push("Operação sem centro de trabalho ativo");
    }
    const result={valid:issues.length===0,issues:[...new Set(issues)],operations};if(route&&renderCache)renderCache.routeValidation.set(route.id,result);return result;
  }
  function activeRoutesFor(productId=null) { const key=productId||"*";if(renderCache?.activeRoutes.has(key))return renderCache.activeRoutes.get(key);const rows=(state.routes||[]).filter(route=>(productId==null||route.productId===productId)&&routeValidation(route).valid);if(renderCache)renderCache.activeRoutes.set(key,rows);return rows; }
  function orderedRouteOperations(routeId) { const route=renderIndexes()?.routeById.get(routeId)||(state.routes||[]).find(item=>item.id===routeId),validation=routeValidation(route);return validation.valid?validation.operations:[]; }
  function routeAuditSummary(){const routes=state.routes||[],valid=routes.filter(route=>routeValidation(route).valid),invalidRoutes=routes.filter(route=>!routeValidation(route).valid);return {total:routes.length,valid:valid.length,invalidCount:invalidRoutes.length,invalidRoutes};}
  function visibleProducts() { const key=ui.company||"all";if(renderCache?.visibleProducts.has(key))return renderCache.visibleProducts.get(key);const rows=manufacturingProducts().filter(scoped);if(renderCache)renderCache.visibleProducts.set(key,rows);return rows; }
  function visibleResources() { return state.resources.filter(resource=>activeResource(resource)&&scoped(resource)); }
  function resourceWorkCenter(resource) { return (state.workCenters||[]).find(center=>center.id===resource?.workCenterId); }
  function resourceLinkedOperations(resource){return (state.operations||[]).filter(operation=>operation.resourceId===resource?.id&&activeOperation(operation));}
  function resourceOperationNames(resource){return [...new Set(resourceLinkedOperations(resource).map(operation=>String(operation.name||"").trim()).filter(Boolean))];}
  function resourceOperationalUse(resource){const names=resourceOperationNames(resource);return names.length?names.slice(0,4).join(" · ")+(names.length>4?" · +"+(names.length-4)+" outra(s)":""):"Sem operação ativa vinculada ao roteiro oficial";}
  function meaningfulResourceDescription(value){const text=String(value||"").trim();return text&&!/^Nomus\s*[·-]?\s*ID\s*\d+$/i.test(text)&&!/^Descri[cç][aã]o (?:n[aã]o informada|pendente)/i.test(text)?text:"";}
  function resourceCenterName(resource){const center=resourceWorkCenter(resource);return String(center?.name||resource?.workCenter||resource?.sector||"").trim()||"Centro de trabalho não informado";}
  function resourceOfficialDescription(resource) {
    const centerKey=normalizedKey(resourceCenterName(resource));
    const candidates=[resource?.officialDescription,resource?.description].map(meaningfulResourceDescription).filter(Boolean);
    return candidates.find(value=>normalizedKey(value)!==centerKey)||"Descrição por extenso pendente de validação";
  }
  function resourceDescriptionStatus(resource){return resourceOfficialDescription(resource)==="Descrição por extenso pendente de validação"?"Pendente de validação":String(resource?.descriptionStatus||"").trim()||"Descrição validada";}
  function resourceReference(resource) { return resource?.source==="Nomus"?("Nomus · ID "+resource.sourceId):(resource?.code||"Cadastro EAP"); }
  function visibleOperators() { return operationalOperators().filter(o => ui.company === "all" || (o.links || []).some(l => l.companyId === ui.company && l.status !== "Inativo")); }
  function managedOperators() { return state.operators.filter(operator => operator.role === "OPERADOR" && (operator.links || []).some(link => isOperationalCompany(link.companyId) && (ui.company === "all" || link.companyId === ui.company))); }
  function visibleOperations() { const key=ui.company||"all";if(renderCache?.visibleOperations.has(key))return renderCache.visibleOperations.get(key);const productIds=new Set(visibleProducts().map(p=>p.id)),routeIds=new Set(activeRoutesFor().filter(route=>productIds.has(route.productId)).map(route=>route.id)),rows=state.operations.filter(operation=>routeIds.has(operation.routeId)&&activeOperation(operation));if(renderCache)renderCache.visibleOperations.set(key,rows);return rows; }

  function capacityScopeOperations() {
    const key=ui.company||"all";
    if(renderCache?.capacityOperations.has(key))return renderCache.capacityOperations.get(key);
    const rows=visibleProducts().flatMap(product=>capacityOperations(product.id));
    if(renderCache)renderCache.capacityOperations.set(key,rows);
    return rows;
  }

  function resourceCapacitySnapshot(resource) {
    const operations=capacityScopeOperations().filter(operation=>operation.resourceId===resource.id);
    const products=new Map(visibleProducts().map(product=>[product.id,product]));
    const availableSeconds=Number(resource.availableMinutes||0)*60*Math.max(1,Number(resource.quantity||1));
    const efficiency=Math.max(0,Math.min(100,Number(resource.efficiency??100)))/100;
    const effectiveAvailableSeconds=Math.floor(availableSeconds*efficiency);
    let requiredSeconds=0;
    const missingTargets=new Set();
    const informedProducts=new Set();
    for(const operation of operations){
      const product=products.get(operation.productId),demand=Number(product?.demandDaily||0),cycle=Number(operation.seconds||0);
      if(demand>0&&cycle>0){requiredSeconds+=demand*cycle;informedProducts.add(operation.productId);}
      else if(product&&!(demand>0))missingTargets.add(operation.productId);
    }
    const hasCalculatedLoad=operations.length>0&&informedProducts.size>0&&effectiveAvailableSeconds>0;
    const utilization=hasCalculatedLoad?requiredSeconds/effectiveAvailableSeconds*100:null;
    const warning=Number(state.settings.warningUtilization||85),critical=Number(state.settings.criticalUtilization||100);
    let status="Equilibrado",tone="good";
    if(resource.status==="Manutenção"||!effectiveAvailableSeconds){status="Crítico";tone="bad";}
    else if(utilization==null){status="Pendente";tone="pending";}
    else if(utilization>critical){status="Crítico";tone="bad";}
    else if(utilization>warning){status="Atenção";tone="warn";}
    else if(utilization<35){status="Oportunidade";tone="good";}
    return {resource,operations,availableSeconds,effectiveAvailableSeconds,requiredSeconds,utilization,status,tone,missingTargets:[...missingTargets],informedProducts:[...informedProducts],completeDemand:missingTargets.size===0,gapSeconds:Math.max(0,requiredSeconds-effectiveAvailableSeconds),idleSeconds:utilization==null?null:Math.max(0,effectiveAvailableSeconds-requiredSeconds)};
  }

  function capacityDiagnostics() {
    const key=ui.company||"all";
    if(renderCache?.resourceDiagnostics.has(key))return renderCache.resourceDiagnostics.get(key);
    const resources=visibleResources().map(resourceCapacitySnapshot),result={resources,overloaded:resources.filter(item=>item.status==="Crítico"&&item.utilization!=null),attention:resources.filter(item=>item.status==="Atenção"),idle:resources.filter(item=>item.status==="Oportunidade"&&item.operations.length),pending:resources.filter(item=>item.status==="Pendente")};
    if(renderCache)renderCache.resourceDiagnostics.set(key,result);
    return result;
  }

  function allAlerts() {
    const cacheKey=ui.company||"all";if(renderCache?.alerts.has(cacheKey))return renderCache.alerts.get(cacheKey);
    const alerts = [];
    visibleProducts().forEach(p => { const r = productCapacity(p); if (r.demand>0&&r.theoretical < r.demand) alerts.push({level:"Crítico", title:p.code + " abaixo da demanda", cause:"Capacidade teórica de " + fmt(r.theoretical) + " para demanda de " + fmt(r.demand) + ".", impact:"Déficit de " + fmt(r.demand-r.theoretical) + " unidades/dia.", action:"Rebalancear operações ou ampliar disponibilidade.", companyId:p.companyId, entity:p.id}); });
    visibleOperations().filter(o => !Number(o.seconds)).forEach(o => alerts.push({level:"Atenção",title:o.code + " sem tempo validado",cause:"Operação mantida com ciclo igual a zero.",impact:"Excluída do cálculo de capacidade.",action:"Realizar cronoanálise e validar o ciclo.",companyId:state.products.find(p=>p.id===o.productId)?.companyId,entity:o.id}));
    visibleResources().filter(r => r.status === "Manutenção").forEach(r => alerts.push({level:"Crítico",title:r.name + " em manutenção",cause:"Recurso indisponível para operação normal.",impact:"Risco de interrupção no fluxo.",action:"Definir recurso alternativo ou prazo de liberação.",companyId:r.companyId,entity:r.id}));
    capacityDiagnostics().overloaded.forEach(item=>alerts.push({level:"Crítico",title:item.resource.name+" acima da capacidade efetiva",cause:"Carga calculada de "+pct(item.utilization)+" com base na demanda e nos tempos do roteiro oficial.",impact:"Faltam "+fmt(Math.ceil(item.gapSeconds/60))+" minutos produtivos por dia para atender a carga informada.",action:"Redistribuir operações, ampliar disponibilidade ou simular reforço habilitado.",companyId:item.resource.companyId,entity:item.resource.id}));
    capacityDiagnostics().idle.forEach(item=>alerts.push({level:"Oportunidade",title:item.resource.name+" com capacidade disponível",cause:"Carga calculada de "+pct(item.utilization)+" sobre a disponibilidade efetiva.",impact:"Há cerca de "+fmt(Math.floor(item.idleSeconds/60))+" minutos/dia disponíveis para absorver trabalho.",action:"Avaliar redistribuição de operações compatíveis antes de ampliar recursos.",companyId:item.resource.companyId,entity:item.resource.id}));
    visibleProducts().forEach(product=>{
      const operations=capacityOperations(product.id),withoutQualified=operations.filter(operation=>qualifiedOperators(operation).length===0),withoutAllocation=operations.filter(operation=>!operation.allocatedOperatorId),single=operations.filter(operation=>qualifiedOperators(operation).length===1);
      if(withoutQualified.length)alerts.push({level:"Crítico",title:product.code+" sem cobertura de habilidade",cause:fmt(withoutQualified.length)+" operação(ões) não possuem operador ativo habilitado.",impact:"O roteiro não pode ser executado integralmente com a equipe atual.",action:"Atualizar a Matriz de Habilidades ou capacitar um substituto.",companyId:product.companyId,entity:product.id});
      else if(withoutAllocation.length)alerts.push({level:"Atenção",title:product.code+" com alocação incompleta",cause:fmt(withoutAllocation.length)+" operação(ões) do roteiro oficial estão sem operador alocado.",impact:"A capacidade calculada pode não representar a execução planejada.",action:"Concluir a alocação no Gêmeo Digital ou no Simulador.",companyId:product.companyId,entity:product.id});
      if(single.length)alerts.push({level:"Atenção",title:product.code+" depende de operador único",cause:fmt(single.length)+" operação(ões) possuem apenas um profissional habilitado.",impact:"Uma ausência pode interromper etapas do roteiro.",action:"Priorizar treinamento de substitutos na Matriz de Habilidades.",companyId:product.companyId,entity:product.id});
    });
    const result=alerts.filter(a => ui.company === "all" || a.companyId === ui.company);if(renderCache)renderCache.alerts.set(cacheKey,result);return result;
  }

  function workspacePreferences(){return {startView:"dashboard",favorites:["dashboard","planning","studies"],tableDensity:"balanced",navigation:{hiddenGroups:[],hiddenItems:[]}};}
  function dataTrustPanel() {
    const integration=state.integrations?.nomus||{};
    const stamp=integration.generatedAt||integration.importedAt,age=stamp?Math.floor((Date.now()-new Date(stamp).getTime())/86400000):null,stale=age==null||age>7;
    return '<section class="data-trust" aria-label="Origem e confiabilidade dos dados"><div class="trust-source '+(stale?'trust-warning':'')+'"><i></i><div><strong>DataHub / Nomus</strong><small>'+(stamp?'Snapshot de '+esc(new Date(stamp).toLocaleString("pt-BR")):'Data de sincronização não informada')+'</small></div></div><div><span>'+fmt(manufacturingProducts().length)+'</span><small>produtos elegíveis</small></div><div><span>'+fmt(visibleOperations().length)+'</span><small>operações válidas</small></div><div><span>'+(stale?'Revisar':'Confiável')+'</span><small>'+(age==null?'origem sem data':age===0?'atualizado hoje':age+' dia(s) desde o snapshot')+'</small></div></section>';
  }

  function explanationSourceMeta(){
    const integration=state.integrations?.nomus||{},stamp=integration.generatedAt||integration.importedAt;
    return {source:"DataHub EAP / Nomus e cadastros operacionais do EAP",stamp,updated:stamp?new Date(stamp).toLocaleString("pt-BR"):"Data de sincronização não informada",scope:companyOf(ui.company)?.code||"Grupo EAP consolidado"};
  }
  function explanationTrigger(label,key="metric",id=""){
    return '<button type="button" class="explain-trigger" data-explain="'+esc(key)+'" data-explain-label="'+esc(label)+'" '+(id?'data-explain-id="'+esc(id)+'"':'')+' aria-label="Entender '+esc(label)+'" title="Entender este dado"><svg class="explain-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.25"></circle><path d="M12 10.75v5.5"></path><circle class="explain-icon-dot" cx="12" cy="7.65" r="1"></circle></svg></button>';
  }
  function explanationSection(title,body,cls=""){
    return '<section class="explanation-section '+cls+'"><h3>'+esc(title)+'</h3>'+body+'</section>';
  }
  function explanationFormula(lines){return '<div class="explanation-formula">'+lines.map(line=>'<span>'+esc(line)+'</span>').join('')+'</div>';}
  function explanationRows(rows){
    if(!rows?.length)return '<p class="muted">Não há registros para compor este resultado no escopo atual.</p>';
    return '<div class="explanation-composition">'+rows.map(row=>'<article><div><strong>'+esc(row.title)+'</strong>'+(row.detail?'<small>'+esc(row.detail)+'</small>':'')+'</div><b>'+esc(row.value)+'</b></article>').join('')+'</div>';
  }
  function explanationBase({title,meaning,purpose,formula=[],values=[],origin="",conditions=[],changes=[],composition=[]}){
    const meta=explanationSourceMeta(),originCopy=origin||meta.source;
    return '<div class="explanation-hero"><span class="eyebrow">TRANSPARÊNCIA DO DADO</span><h2>'+esc(title)+'</h2><p>'+esc(meaning)+'</p></div>'+
      explanationSection("Finalidade",'<p>'+esc(purpose)+'</p>')+
      (formula.length?explanationSection("Regra e cálculo efetivamente usados",explanationFormula(formula),"calculation"):"")+
      (values.length?explanationSection("Valores considerados",explanationRows(values)):"")+
      explanationSection("Origem, escopo e atualização",'<dl class="explanation-meta"><div><dt>Origem</dt><dd>'+esc(originCopy)+'</dd></div><div><dt>Escopo</dt><dd>'+esc(meta.scope)+'</dd></div><div><dt>Período / filtro</dt><dd>'+esc(ui.view==="dashboard"?dashboardData().period.label:ui.view==="capacity"?capacityPeriodConfig().label:"Conforme os filtros ativos da tela")+'</dd></div><div><dt>Última atualização</dt><dd>'+esc(meta.updated)+'</dd></div><div><dt>Versão da base</dt><dd>'+esc(String(version||"—"))+'</dd></div></dl>')+
      (conditions.length?explanationSection("Condições e critérios",'<ul>'+conditions.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul>'):"")+
      (changes.length?explanationSection("O que pode alterar este dado",'<ul>'+changes.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul>'):"")+
      (composition.length?'<details class="explanation-details"><summary>Ver composição completa ('+fmt(composition.length)+')</summary>'+explanationRows(composition)+'</details>':"");
  }
  function productCapacityExplanation(productId){
    const product=state.products.find(item=>item.id===productId);if(!product)return null;
    const daily=productCapacity(product),period=ui.view==="capacity"?capacityPeriodConfig():{factor:1,label:"Diário"},factor=Number(period.factor||1),theoretical=daily.theoretical*factor,real=daily.real*factor,demand=daily.demand*factor,difference=theoretical-demand,bottleneck=daily.bottleneck;
    const posts=[...daily.operatorPosts.map(post=>({...post,kind:"Operador"})),...daily.resourcePosts.map(post=>({...post,kind:"Recurso"}))];
    return explanationBase({title:product.code+" — cálculo de capacidade",meaning:"Memória auditável da capacidade, demanda, atendimento e saldo deste produto.",purpose:"Conferir quais operações, recursos e operadores limitam a quantidade possível no período selecionado.",formula:[
      "Capacidade de cada posto = piso(segundos disponíveis ÷ segundos necessários por unidade)",
      "Capacidade teórica = menor capacidade entre os postos válidos = "+fmt(daily.theoretical)+" un./dia",
      "Capacidade no período = "+fmt(daily.theoretical)+" × "+fmt(factor)+" dia(s) útil(eis) = "+fmt(theoretical)+" un.",
      "Capacidade real = piso("+fmt(theoretical)+" × "+fmt(daily.efficiency,2)+"%) = "+fmt(real)+" un.",
      demand>0?"Atendimento = "+fmt(theoretical)+" ÷ "+fmt(demand)+" × 100 = "+pct(theoretical/demand*100):"Atendimento não calculado: a demanda não foi informada.",
      demand>0?"Saldo = "+fmt(theoretical)+" − "+fmt(demand)+" = "+(difference>=0?"+":"")+fmt(difference)+" un.":"Saldo não calculado: a demanda não foi informada."
    ],values:[
      {title:"Produto",detail:product.name,value:product.code},
      {title:"Roteiro considerado",detail:(activeRoutesFor(product.id).find(item=>item.isCapacityRoute)||activeRoutesFor(product.id)[0])?.name||"Sem roteiro válido",value:fmt(capacityOperations(product.id).length)+" operação(ões)"},
      {title:"Posto limitante",detail:bottleneck?.kind||"Operador ou recurso",value:bottleneck?.name||"Dados insuficientes"},
      {title:"Eficiência média dos recursos",value:pct(daily.efficiency)},
      {title:"Demanda no período",value:demand>0?fmt(demand)+" un.":"Não informada"}
    ],conditions:["Somente roteiros ativos, compatíveis e com operações válidas participam.","Operações sem tempo positivo ficam fora da divisão de capacidade.","O resultado é arredondado para baixo em cada posto.","O menor posto válido define a capacidade teórica."],changes:["Alteração da demanda/meta do produto.","Mudança nos tempos das operações do roteiro.","Disponibilidade, quantidade ou eficiência dos recursos.","Alocação, jornada ou redistribuição dos operadores."],composition:posts.map(post=>({title:post.name,detail:post.kind+" · "+post.operations.map(operation=>operation.name).join(" · "),value:fmt(post.capacity)+" un./dia · "+fmt(post.available)+" s ÷ "+fmt(post.seconds,1)+" s/un."}))});
  }
  function dashboardMetricExplanation(label){
    const d=dashboardData(),key=normalizedKey(label),factor=d.period.factor,rows=d.results.map(item=>({title:item.p.code,detail:item.p.name,value:fmt(item.r.theoretical)+" capacidade · "+(item.r.demand?fmt(item.r.demand)+" demanda":"demanda N/I")}));
    const base={purpose:"Apoiar a leitura executiva do escopo e período selecionados.",conditions:["Considera somente produtos elegíveis e roteiros válidos do escopo.","O período multiplica a capacidade diária pelos dias úteis configurados.","Produtos sem demanda informada não contribuem para atendimento, utilização ou saldo."],changes:["Filtros de empresa e período.","Metas/demandas dos produtos.","Roteiros, tempos, recursos, operadores e eficiências válidos."],composition:rows};
    if(key.includes("SALDO"))return explanationBase({...base,title:"Saldo consolidado",meaning:"Diferença entre a capacidade teórica consolidada e a demanda planejada no período.",formula:["Saldo = capacidade consolidada − demanda consolidada",fmt(d.cap)+" − "+fmt(d.demand)+" = "+(d.cap-d.demand>=0?"+":"")+fmt(d.cap-d.demand)+" un."],values:[{title:"Capacidade consolidada",value:fmt(d.cap)+" un."},{title:"Demanda consolidada",value:d.demand?fmt(d.demand)+" un.":"Não informada"},{title:"Período",value:d.period.label+" · "+fmt(factor)+" dia(s)"}]});
    if(key.includes("ATENDIMENTO"))return explanationBase({...base,title:"Atendimento da demanda",meaning:"Percentual da demanda planejada que a capacidade teórica consegue atender.",formula:[d.demand?"Atendimento = "+fmt(d.cap)+" ÷ "+fmt(d.demand)+" × 100 = "+pct(d.attendance):"Não calculado: nenhuma demanda foi informada."],values:[{title:"Capacidade consolidada",value:fmt(d.cap)+" un."},{title:"Demanda consolidada",value:d.demand?fmt(d.demand)+" un.":"Não informada"}]});
    if(key.includes("UTILIZA"))return explanationBase({...base,title:"Utilização planejada",meaning:"Parcela da capacidade teórica que será consumida pela demanda planejada.",formula:[d.cap&&d.demand?"Utilização = "+fmt(d.demand)+" ÷ "+fmt(d.cap)+" × 100 = "+pct(d.demand/d.cap*100):"Não calculada: capacidade ou demanda sem valor."],values:[{title:"Demanda",value:d.demand?fmt(d.demand)+" un.":"Não informada"},{title:"Capacidade",value:fmt(d.cap)+" un."}]});
    if(key.includes("DEMANDA"))return explanationBase({...base,title:"Demanda planejada consolidada",meaning:"Soma das metas dos produtos no período selecionado.",formula:["Demanda consolidada = soma das demandas válidas de cada produto","Resultado = "+(d.demand?fmt(d.demand)+" un.":"nenhuma demanda informada")],values:[{title:"Produtos no escopo",value:fmt(d.results.length)},{title:"Período",value:d.period.label}]});
    if(key.includes("CAPACIDADE"))return explanationBase({...base,title:"Capacidade produtiva consolidada",meaning:"Soma da capacidade teórica de todos os produtos elegíveis no período; não é estoque nem produção realizada.",formula:["Capacidade consolidada = soma da capacidade limitante de cada produto × dias úteis",rows.slice(0,8).map(item=>item.value.split(" capacidade")[0]).join(" + ")+(rows.length>8?" + …":"")+" = "+fmt(d.cap)+" un."],values:[{title:"Produtos considerados",value:fmt(d.results.length)},{title:"Dias do período",value:fmt(factor)},{title:"Resultado",value:fmt(d.cap)+" un."}]});
    if(key.includes("FUNCION"))return explanationBase({...base,title:"Funcionários no escopo",meaning:"Quantidade de operadores únicos e ativos vinculados às empresas selecionadas.",formula:["Contagem distinta de operadores operacionais ativos = "+fmt(d.operators.length)],values:d.operators.slice(0,60).map(operator=>({title:operator.name,detail:operator.code||"Sem matrícula",value:(operator.links||[]).filter(link=>link.status!=="Inativo").map(link=>companyOf(link.companyId)?.code).filter(Boolean).join(" + ")})),composition:[]});
    if(key.includes("RECURSO"))return explanationBase({...base,title:"Recursos produtivos no escopo",meaning:"Quantidade de recursos ativos considerados nos roteiros e análises.",formula:["Contagem de recursos ativos após as regras de exclusão = "+fmt(d.resources.length)],values:d.resources.slice(0,60).map(resource=>({title:resource.name,detail:resourceOfficialDescription(resource),value:resource.status||"Ativo"})),composition:[]});
    if(key.includes("OPERA"))return explanationBase({...base,title:"Operações válidas",meaning:"Operações ativas pertencentes a roteiros aprovados no escopo.",formula:["Contagem de operações válidas = "+fmt(d.operations.length),"Tempos pendentes = "+fmt(d.operations.filter(operation=>!Number(operation.seconds)).length)],values:[{title:"Operações válidas",value:fmt(d.operations.length)},{title:"Sem tempo positivo",value:fmt(d.operations.filter(operation=>!Number(operation.seconds)).length)}]});
    if(key.includes("PRODUTO"))return explanationBase({...base,title:"Produtos ativos",meaning:"Produtos acabados e semiacabados elegíveis para análise produtiva.",formula:["Contagem após empresa, ciclo de vida e elegibilidade = "+fmt(d.products.filter(product=>product.status==="Ativo").length)],values:d.products.slice(0,60).map(product=>({title:product.code,detail:product.name,value:product.type})),composition:[]});
    return null;
  }
  function operationalMetricExplanation(label){
    const key=normalizedKey(label),product=visibleProducts().find(item=>item.id===ui.productId)||visibleProducts()[0],scenario=state.scenarios.find(item=>item.id===ui.scenarioId)||(product&&state.scenarios.find(item=>item.productId===product.id)),result=product?(scenario?scenarioResult(scenario):productCapacity(product)):null,diagnostics=capacityDiagnostics(),alerts=allAlerts();
    const common={purpose:"Permitir uma decisão operacional com base nas mesmas regras usadas pelo módulo.",conditions:["Respeita a empresa selecionada e apenas registros ativos e válidos.","Dados pendentes permanecem sinalizados e não são inventados."],changes:["Filtros ativos da tela.","Cadastros, roteiros, operações, recursos, metas e alocações vinculados."]};
    if(key.includes("META DIARIA")||key==="DEMANDA")return explanationBase({...common,title:"Meta diária",meaning:"Quantidade desejada para o produto selecionado; é independente do tempo padrão do roteiro.",formula:[product&&Number(product.demandDaily)>0?"Meta cadastrada = "+fmt(product.demandDaily)+" un./dia":"Meta pendente: nenhum valor foi definido para o produto selecionado."],values:product?[{title:product.code,detail:product.name,value:Number(product.demandDaily)>0?fmt(product.demandDaily)+" un./dia":"Pendente"}]:[]});
    if(key.includes("CAPACIDADE SIMULADA")||key==="CAPACIDADE")return product?productCapacityExplanation(product.id):null;
    if(key.includes("TAKT")){
      const demand=Number(product?.demandDaily||0),seconds=Number(state.settings.defaultMinutes||480)*60,takt=demand?seconds/demand:0;
      return explanationBase({...common,title:"Tempo takt necessário",meaning:"Ritmo máximo por unidade para atender a meta diária dentro da jornada configurada.",formula:[demand?"Takt = "+fmt(seconds)+" s disponíveis ÷ "+fmt(demand)+" un. = "+fmt(takt,2)+" s/un.":"Não calculado: a meta diária está pendente."],values:[{title:"Jornada padrão",value:fmt(state.settings.defaultMinutes||480)+" min/dia"},{title:"Meta diária",value:demand?fmt(demand)+" un.":"Pendente"}]});
    }
    if(key.includes("GARGALO"))return explanationBase({...common,title:"Gargalo produtivo",meaning:"Posto de operador ou recurso com a menor capacidade calculada; ele limita a produção possível.",formula:[result?.bottleneck?"Menor capacidade entre os postos = "+fmt(result.bottleneck.capacity)+" un./dia":"Nenhum posto válido disponível para identificar o gargalo."],values:result?[...result.operatorPosts,...result.resourcePosts].map(post=>({title:post.name,detail:post.operations.map(operation=>operation.name).join(" · "),value:fmt(post.capacity)+" un./dia"})):[]});
    if(key.includes("EFICIENCIA")){
      const resources=visibleResources(),average=resources.reduce((sum,resource)=>sum+Number(resource.efficiency||0),0)/(resources.length||1);
      return explanationBase({...common,title:"Eficiência média",meaning:"Média aritmética dos percentuais de eficiência dos recursos ativos no escopo.",formula:["Eficiência média = soma das eficiências ÷ quantidade de recursos",fmt(resources.reduce((sum,resource)=>sum+Number(resource.efficiency||0),0),2)+" ÷ "+fmt(resources.length)+" = "+pct(average)],values:resources.map(resource=>({title:resource.name,detail:resourceOfficialDescription(resource),value:pct(resource.efficiency)}))});
    }
    const alertMetric=key.includes("CRITIC")?["Crítico",alerts.filter(item=>item.level==="Crítico")]:key.includes("ATENCAO")?["Atenção",alerts.filter(item=>item.level==="Atenção")]:null;
    if(alertMetric)return explanationBase({...common,title:"Alertas "+alertMetric[0].toLowerCase(),meaning:"Quantidade de sinalizações automáticas classificadas neste nível no escopo atual.",formula:["Contagem de alertas com nível “"+alertMetric[0]+"” = "+fmt(alertMetric[1].length)],values:alertMetric[1].map(alert=>({title:alert.title,detail:alert.cause,value:alert.level}))});
    if(key.includes("SOBRECARREG"))return explanationBase({...common,title:"Recursos sobrecarregados",meaning:"Recursos cuja carga calculada ultrapassa o limite crítico configurado.",formula:["Carga = segundos exigidos pela demanda ÷ segundos efetivamente disponíveis × 100","Crítico quando carga > "+pct(state.settings.criticalUtilization||100)+" · resultado: "+fmt(diagnostics.overloaded.length)+" recurso(s)"],values:diagnostics.overloaded.map(item=>({title:item.resource.name,detail:resourceOfficialDescription(item.resource),value:pct(item.utilization)}))});
    if(key.includes("CAPACIDADE LIVRE"))return explanationBase({...common,title:"Capacidade livre",meaning:"Recursos com operações vinculadas e carga calculada abaixo de 35%.",formula:["Oportunidade quando utilização < 35%",fmt(diagnostics.idle.length)+" recurso(s) no escopo"],values:diagnostics.idle.map(item=>({title:item.resource.name,detail:resourceOfficialDescription(item.resource),value:pct(item.utilization)}))});
    if(key.includes("META")&&key.includes("PENDENTE"))return explanationBase({...common,title:"Metas pendentes",meaning:"Recursos com operações, mas sem demanda suficiente para calcular a carga.",formula:["Pendente quando não existe produto com demanda positiva nas operações vinculadas","Resultado = "+fmt(diagnostics.pending.length)+" recurso(s)"],values:diagnostics.pending.map(item=>({title:item.resource.name,detail:resourceOfficialDescription(item.resource),value:fmt(item.missingTargets.length)+" produto(s) sem meta"}))});
    if(key.includes("DEPENDENCIA UNICA")){
      const operations=capacityScopeOperations().filter(operation=>qualifiedOperators(operation).length===1);
      return explanationBase({...common,title:"Dependência de operador único",meaning:"Operações com apenas uma pessoa ativa e habilitada na Matriz de Habilidades.",formula:["Contagem de operações com exatamente 1 operador habilitado = "+fmt(operations.length)],values:operations.map(operation=>({title:operation.name,detail:state.products.find(product=>product.id===operation.productId)?.code||"Produto",value:qualifiedOperators(operation)[0]?.name||"Operador"}))});
    }
    if(key.includes("RECURSOS ATIVOS")||key==="EQUIPAMENTOS"){
      const resources=visibleResources();return explanationBase({...common,title:key==="EQUIPAMENTOS"?"Equipamentos cadastrados":"Recursos ativos",meaning:key==="EQUIPAMENTOS"?"Soma das quantidades físicas dos recursos ativos.":"Quantidade de recursos produtivos ativos no escopo.",formula:[key==="EQUIPAMENTOS"?"Soma das quantidades = "+fmt(resources.reduce((sum,resource)=>sum+Number(resource.quantity||0),0)):"Contagem de recursos ativos = "+fmt(resources.filter(resource=>resource.status==="Ativo").length)],values:resources.map(resource=>({title:resource.name,detail:resourceOfficialDescription(resource),value:key==="EQUIPAMENTOS"?fmt(resource.quantity||0)+" un.":resource.status||"Ativo"}))});
    }
    if(key.includes("A VALIDAR")){
      const resources=visibleResources().filter(resource=>!resourceLinkedOperations(resource).length||resourceDescriptionStatus(resource)==="Pendente de validação");return explanationBase({...common,title:"Recursos a validar",meaning:"Recursos sem operação ativa ou sem descrição oficial confirmada.",formula:["Contagem das pendências cadastrais = "+fmt(resources.length)],values:resources.map(resource=>({title:resource.name,detail:resourceOfficialDescription(resource),value:resourceDescriptionStatus(resource)}))});
    }
    return dashboardMetricExplanation(label);
  }
  function tableColumnExplanation(label){
    const key=normalizedKey(label),view=TITLES[ui.view]||ui.view,definitions={
      "DEMANDA":"Quantidade planejada/meta do produto no período ativo.","DEMANDA DIARIA":"Meta diária informada para o produto.","SEMANAL":"Meta semanal informada para o produto.","MENSAL":"Meta mensal informada para o produto.","CAP TEORICA":"Menor capacidade calculada entre operadores e recursos válidos, antes da eficiência.","CAP REAL":"Capacidade teórica multiplicada pela eficiência média dos recursos e arredondada para baixo.","ATENDIMENTO":"Capacidade teórica dividida pela demanda e multiplicada por 100.","SALDO":"Capacidade teórica menos demanda; positivo indica sobra e negativo indica déficit.","GARGALO":"Posto com a menor capacidade, que limita o resultado do produto.","EFICIENCIA":"Percentual cadastrado do recurso aplicado separadamente à capacidade teórica.","DISPONIVEL":"Minutos produtivos disponíveis por dia no recurso.","CAPACIDADE INDIVIDUAL":"Piso dos segundos disponíveis do operador dividido pelo tempo da operação.","HABILIDADE":"Nível avaliado na relação Produto → Operação → Operador.","STATUS":"Situação determinada pelas regras de ciclo de vida ou pelos limites do módulo.","ALERTA":"Classificação automática derivada do saldo e das pendências do registro.","REALIZADO RECENTE":"Último apontamento de produção encontrado para o produto.","OPERADOR DO CENARIO":"Pessoa escolhida para executar a operação na simulação; não altera a alocação oficial sem confirmação.","CENTRO DE TRABALHO":"Agrupamento produtivo ao qual o recurso está vinculado; não substitui a descrição do recurso.","OPERACOES VINCULADAS":"Operações ativas dos roteiros válidos que utilizam o recurso."};
    const definition=definitions[key];if(!definition)return null;
    return explanationBase({title:label+" · "+view,meaning:definition,purpose:"Explicar o critério da coluna sem sair da tela atual.",formula:key==="ATENDIMENTO"?["Atendimento = capacidade teórica ÷ demanda × 100"]:key==="SALDO"?["Saldo = capacidade teórica − demanda"]:key==="CAP REAL"?["Capacidade real = piso(capacidade teórica × eficiência ÷ 100)"]:key==="CAPACIDADE INDIVIDUAL"?["Capacidade individual = piso(segundos disponíveis ÷ segundos da operação)"]:[],conditions:["Cada linha mantém seu próprio produto, operação, recurso ou operador como contexto.","Filtros e período da tela são aplicados antes da exibição."],changes:["Alterações no registro de origem ou nos filtros da tela.","Sincronização do DataHub/Nomus e atualizações autorizadas no EAP."]});
  }
  function alertExplanation(title){
    const alert=allAlerts().find(item=>item.title===title);if(!alert)return null;
    return explanationBase({title:alert.title,meaning:"Sinalização automática do nível "+alert.level+".",purpose:"Explicar por que o alerta foi acionado, seu impacto e a ação recomendada.",values:[{title:"Condição detectada",value:alert.cause},{title:"Impacto estimado",value:alert.impact},{title:"Ação recomendada",value:alert.action},{title:"Classificação",value:alert.level}],conditions:["O alerta é recalculado a partir do estado atual da base.","A classificação não altera registros automaticamente."],changes:["Correção da causa informada.","Mudança da demanda, roteiro, recurso, habilidade ou alocação relacionada."]});
  }
  function sourceExplanation(){
    const integration=state.integrations?.nomus||{},stamp=integration.generatedAt||integration.importedAt;
    return explanationBase({title:"Origem e confiabilidade dos dados",meaning:"Resumo da integração que alimenta produtos, roteiros, operações, recursos e cálculos do EAP.",purpose:"Permitir conferir a fonte, a atualidade e as regras de elegibilidade antes de interpretar os resultados.",values:[{title:"Fonte",value:"DataHub EAP / Nomus"},{title:"Snapshot",value:stamp?new Date(stamp).toLocaleString("pt-BR"):"Não informado"},{title:"Produtos elegíveis",value:fmt(manufacturingProducts().length)},{title:"Operações válidas",value:fmt(visibleOperations().length)},{title:"Versão operacional",value:String(version||"—")}],conditions:["Roteiros inativos, vazios ou incompatíveis não participam dos cálculos.","Produtos e recursos excluídos da política EAP permanecem fora das análises.","Alterações autorizadas no EAP são persistidas e entram no próximo recálculo."],changes:["Nova sincronização do DataHub/Nomus.","Mudanças de elegibilidade, status ou vínculos produtivos.","Atualizações de cadastros oficiais no EAP."]});
  }
  function openContextExplanation(key,label,id=""){
    const content=key==="capacity-product"?productCapacityExplanation(id):key==="source"?sourceExplanation():key==="column"?tableColumnExplanation(label):key==="alert"?alertExplanation(label):ui.view==="dashboard"?dashboardMetricExplanation(label):operationalMetricExplanation(label);
    if(!content){toast("A regra deste dado ainda não possui contexto suficiente para detalhamento.","error");return;}
    $("#drawer-content").innerHTML='<div class="explanation-panel">'+content+'</div>';$("#drawer").hidden=false;setTimeout(()=>$("#drawer-content h2")?.focus(),0);
  }
  function enhanceContextualExplanations(){
    const workspace=$("#workspace");if(!workspace)return;
    const attach=(host,label,key="metric",id="")=>{if(!host||host.querySelector(":scope > .explain-trigger")||host.closest(".explanation-panel"))return;const wrapper=document.createElement("span");wrapper.innerHTML=explanationTrigger(label,key,id);const button=wrapper.firstElementChild;button.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();openContextExplanation(key,label,id);});host.append(button);};
    const recognized=/capacidade|demanda|atendimento|saldo|utiliza|funcion|recursos?|produtos?|opera|efici|takt|gargalo|cr[ií]tic|aten[cç][aã]o|sobrecarreg|livre|meta|depend[eê]ncia|equipamentos?|validar/i;
    $$(".gd-metric-eap",workspace).forEach(card=>{const label=card.querySelector(":scope > div > span")?.textContent.trim();if(label&&recognized.test(label))attach(card,label);});
    $$(".kpi",workspace).forEach(card=>{const label=card.querySelector(".label")?.textContent.trim();if(label&&recognized.test(label))attach(card,label);});
    $$(".study-card",workspace).forEach(card=>{const label=card.querySelector("span")?.textContent.trim();if(label&&recognized.test(label))attach(card,label);});
    $$(".data-trust",workspace).forEach(panel=>attach(panel,"Origem e confiabilidade dos dados","source"));
    $$(".gd-panel-eap>header",workspace).forEach(header=>{const label=header.querySelector("h3")?.textContent.trim();if(label&&/(capacidade|demanda|atividade|for[cç]a produtiva|cobertura)/i.test(label))attach(header,label);});
    $$("thead th",workspace).forEach(header=>{const label=header.textContent.trim();if(tableColumnExplanation(label))attach(header,label,"column");});
    $$(".alert-list > .alert",workspace).forEach(row=>{if(row.tagName==="BUTTON")return;const label=row.querySelector("strong")?.textContent.trim();if(label&&allAlerts().some(alert=>alert.title===label))attach(row,label,"alert");});
  }
  function roleWorkspace() {
    const profile=currentProfile()||{},role=profile.role||currentUser.role||"Consulta",alerts=allAlerts(),critical=alerts.filter(item=>item.level==="Crítico").length;
    const copy=role==="Direção"||role==="Administrador geral"?"Visão executiva consolidada, riscos e decisões entre empresas.":role.includes("Gerente")||role.includes("Gestor")?"Prioridades operacionais, cobertura e equilíbrio de capacidade.":role==="T.I"?"Integridade da base, sincronização e continuidade do ambiente.":"Planejamento, cadastros e acompanhamento das rotinas produtivas.";
    const favorites=(workspacePreferences().favorites||[]).filter(view=>NAV.some(item=>item[0]===view)).slice(0,4);
    return '<section class="role-workspace"><div class="role-summary"><span>ESPAÇO DE TRABALHO · '+esc(role)+'</span><h3>Olá, '+esc((currentUser.name||"Usuário").split(" ")[0])+'</h3><p>'+esc(copy)+' '+(critical?critical+' alerta(s) crítico(s) exigem atenção.':'Nenhum alerta crítico confirmado no escopo atual.')+'</p></div><div class="role-actions">'+favorites.map(view=>'<button class="btn secondary small" data-view="'+view+'">'+esc(TITLES[view])+'</button>').join("")+'<button class="btn ghost small" data-view="settings">Personalizar</button></div></section>';
  }
  function productReadiness(product) {
    const routes=activeRoutesFor(product.id),route=routes.find(item=>item.isCapacityRoute)||routes[0],ops=route?orderedRouteOperations(route.id):[],validOps=ops.filter(item=>Number(item.seconds)>0&&item.resourceId&&item.workCenterId),allocations=ops.filter(item=>operationOperatorIds(item).length),qualified=ops.filter(item=>qualifiedOperators(item).length),checks=[
      ["Roteiro ativo",Boolean(route),route?route.name:"Nenhum roteiro ativo","Cadastre ou ative um roteiro compatível em Cadastros › Operações."],
      ["Operações válidas",ops.length>0&&validOps.length===ops.length,ops.length?validOps.length+" de "+ops.length+" completas":"Sem operações","Complete sequência, descrição e vínculos das operações do roteiro."],
      ["Tempos de ciclo",ops.length>0&&ops.every(item=>Number(item.seconds)>0),ops.filter(item=>Number(item.seconds)>0).length+" de "+ops.length+" validados","Informe o tempo padrão de cada operação no cadastro de Operações."],
      ["Recursos e centros",ops.length>0&&ops.every(item=>item.resourceId&&item.workCenterId),ops.filter(item=>item.resourceId&&item.workCenterId).length+" de "+ops.length+" vinculados","Vincule recurso ativo e centro de trabalho a cada operação."],
      ["Meta de produção",Number(product.demandDaily)>0,Number(product.demandDaily)>0?fmt(product.demandDaily)+" un./dia":"Pendente de definição","Abra Planejamento e demanda, pesquise o produto e informe a meta diária, semanal ou mensal."],
      ["Operadores alocados",ops.length>0&&allocations.length===ops.length,allocations.length+" de "+ops.length+" operações","Alocar operadores no Gêmeo Digital ou no Simulador de Cenários."],
      ["Cobertura de habilidade",ops.length>0&&qualified.length===ops.length,qualified.length+" de "+ops.length+" operações","Atualize as habilitações na Matriz de Habilidades."]
    ];
    const passed=checks.filter(item=>item[1]).length,score=Math.round(passed/checks.length*100),blocking=!route||!ops.length||!validOps.length;
    return {routes,route,ops,checks,score,status:blocking?"Bloqueado":score>=85?"Apto":"Com ressalvas",tone:blocking?"bad":score>=85?"":"warn"};
  }
  function unknownValue(label="Não informado") { return '<span class="unknown-value">'+esc(label)+'</span>'; }
  function missingDemandNotice(products, context="esta análise") {
    const rows=(products||[]).filter(product=>!(Number(product.demandDaily)>0||Number(product.demandWeekly)>0||Number(product.demandMonthly)>0));
    if(!rows.length)return "";
    return '<div class="callout warn dependency-guidance"><span>!</span><div><strong>Metas pendentes em '+fmt(rows.length)+' produto(s)</strong><p>Os cálculos de '+esc(context)+' ficam sem comparação de atendimento até o preenchimento. Para habilitar: 1) abra Planejamento e demanda; 2) pesquise o produto; 3) informe a meta desejada; 4) aguarde o indicador “Sincronizado”.</p><button class="btn secondary small" data-view="planning">Abrir Planejamento e demanda</button></div></div>';
  }

  function render() {
    renderCache={capacity:new Map(),routeValidation:new Map(),activeRoutes:new Map(),visibleProducts:new Map(),visibleOperations:new Map(),capacityOperations:new Map(),resourceDiagnostics:new Map(),alerts:new Map(),indexes:null,productCatalogRecords:null,manufacturingProducts:null,operationalOperators:null};
    dashboardVisualStop?.(); dashboardVisualStop = null;
    twinAnimationStop?.(); twinAnimationStop = null;
    const activeGroup=activeNavigationGroup();
    if(activeGroup){const section=$("[data-nav-section='"+activeGroup.id+"']",$("#nav")),toggle=section&&$(".nav-group-toggle",section),panel=section&&$(".nav-group-items",section);if(section&&!section.classList.contains("is-open")){section.classList.add("is-open");toggle.setAttribute("aria-expanded","true");panel.hidden=false;}$$('.nav-group',$("#nav")).forEach(group=>group.classList.toggle("has-active",group.dataset.navSection===activeGroup.id));}
    const primaryView=primaryNavigationView();
    $$(".nav-item").forEach(b => {const active=b.dataset.view===primaryView;b.classList.toggle("active",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
    $("#page-title").textContent = TITLES[ui.view];
    const consolidatedWorkspace=consolidatedWorkspaceForView();
    $("#breadcrumb").textContent = "GRUPO EAP / " + (consolidatedWorkspace?(consolidatedWorkspace.label+" / "+TITLES[ui.view]).toUpperCase():TITLES[ui.view].toUpperCase());
    const company = companyOf(ui.company); const context = $("#context-bar");
    context.querySelector("strong").textContent = company ? company.code : "Visão consolidada";
    context.querySelector(".context-company>span:last-child").textContent = planningDemoActive() ? "DADOS DE DEMONSTRAÇÃO · quantidades fictícias isoladas" : company ? "Indicadores e estrutura desta empresa" : "VRA + FAM + ES, sem duplicidade de mão de obra";
    context.querySelector(".company-dot").style.background = company?.color || "var(--teal-500)";
    const alertCount = allAlerts().filter(a => a.level === "Crítico").length;
    const count = $("#nav-alerts"); if (count) count.textContent = alertCount;
    const topCount=$("#notifications span");if(topCount)topCount.textContent=alertCount;
    if("setAppBadge" in navigator){alertCount?navigator.setAppBadge(alertCount).catch(()=>{}):navigator.clearAppBadge?.().catch(()=>{});}
    const renderer = RENDERERS[ui.view] || renderDashboard; $("#workspace").innerHTML = renderWorkspaceNavigation()+renderer();
    enhanceTables();
    applyInformationDensity();
    enhanceContextualExplanations();
    if(ui.view==="operators")syncOperatorSelectionUi();
    if (ui.view === "dashboard") dashboardVisualStop = startDashboardVisuals();
    if (ui.view === "settings") syncAppearanceControls();
    if (ui.view === "digitalTwin") { initDigitalTwin(); initTwinProductSearch(); }
    $("#sidebar").classList.remove("mobile-open");
    if (ui.view === "structure") setTimeout(enableMapDragging);
    renderCache=null;
  }

  function applyInformationDensity(){
    const workspace=$("#workspace");if(!workspace)return;
    workspace.dataset.layout="focused";
    $$(".card-body",workspace).forEach(body=>{
      if(body.querySelector(":scope > .progressive-details"))return;
      const stats=[...body.children].filter(item=>item.classList?.contains("mini-stat"));
      if(stats.length<=4)return;
      const details=document.createElement("details"),summary=document.createElement("summary");
      details.className="progressive-details";
      summary.textContent="Ver "+(stats.length-4)+" informação(ões) técnica(s)";
      details.append(summary);
      stats.slice(4).forEach(item=>details.append(item));
      const actions=[...body.children].find(item=>item.classList?.contains("actions"));
      body.insertBefore(details,actions||null);
    });
    $$(".callout p",workspace).forEach(paragraph=>{
      if(paragraph.closest(".dependency-guidance,.progressive-details")||paragraph.textContent.trim().length<180)return;
      const details=document.createElement("details"),summary=document.createElement("summary");
      details.className="inline-details";summary.textContent="Ver orientação completa";
      paragraph.replaceWith(details);details.append(summary,paragraph);
    });
    $$(".card-head p,.page-intro p",workspace).forEach(copy=>{copy.title=copy.textContent.trim();copy.classList.add("supporting-copy");});
  }

  function initTwinProductSearch() {
    const normalize=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    const setups=[
      {select:$("#twin-product-add"),compact:false,label:"Pesquisar produto ou componente",placeholder:"Digite o código ou a descrição"},
      {select:$("#twin-layout-product-add"),compact:true,label:"Pesquisar produto",placeholder:"Código ou descrição"}
    ];
    for(const setup of setups){
      const select=setup.select;if(!select||select.dataset.searchReady)continue;
      select.dataset.searchReady="true";
      const field=document.createElement(setup.compact?"label":"div");
      field.className=setup.compact?"twin-live-product-search":"twin-product-search";
      if(setup.compact)field.append(document.createTextNode(setup.label));
      else field.innerHTML='<label>'+esc(setup.label)+'</label>';
      const input=document.createElement("input");
      input.type="search";input.placeholder=setup.placeholder;input.autocomplete="off";input.setAttribute("aria-label",setup.label);
      field.append(input);
      const host=setup.compact?select.closest(".twin-live-fields"):select.closest(".twin-add-product");
      host?.parentNode?.insertBefore(field,host);
      input.addEventListener("input",()=>{
        const query=normalize(input.value).trim();let matches=0;
        [...select.options].forEach((option,index)=>{if(!index)return;const visible=!query||normalize(option.textContent).includes(query);option.hidden=!visible;option.disabled=!visible;if(visible)matches+=1;});
        select.value="";ui.twinPendingProductId=null;
        select.options[0].textContent=query?(matches?"Selecione entre "+matches+" resultado(s)":"Nenhum produto encontrado"):(setup.compact?"Selecione":"Selecione um item");
      });
    }
  }

  const intro = (title, description, actions = "") => '<div class="page-intro"><div><h2>' + esc(title) + '</h2>' + (description ? '<p>' + esc(description) + '</p>' : '') + '</div><div class="actions">' + actions + '</div></div>';
  const localIsoDate = date => {const d=new Date(date),y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,"0"),day=String(d.getDate()).padStart(2,"0");return y+"-"+m+"-"+day;};
  function businessDaysBetween(from,to){const start=new Date(from+"T12:00:00"),end=new Date(to+"T12:00:00");if(!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime())||start>end)return 0;let count=0,cursor=new Date(start);while(cursor<=end){const day=cursor.getDay();if(day!==0&&day!==6)count+=1;cursor.setDate(cursor.getDate()+1);}return count;}
  function capacityPeriodConfig(){
    const now=new Date(),today=localIsoDate(now);let from=today,to=today,label="Hoje";
    if(ui.capacityPeriod==="last7"){const start=new Date(now);start.setDate(start.getDate()-6);from=localIsoDate(start);label="Últimos 7 dias";}
    else if(ui.capacityPeriod==="month"){from=localIsoDate(new Date(now.getFullYear(),now.getMonth(),1));to=localIsoDate(new Date(now.getFullYear(),now.getMonth()+1,0));label="Mês atual";}
    else if(ui.capacityPeriod==="custom"){from=ui.capacityDateFrom||today;to=ui.capacityDateTo||from;label=new Date(from+"T12:00:00").toLocaleDateString("pt-BR")+" a "+new Date(to+"T12:00:00").toLocaleDateString("pt-BR");}
    return {from,to,label,factor:businessDaysBetween(from,to)};
  }
  function companyFilters(){
    if(ui.view!=="capacity")return "";
    const period=capacityPeriodConfig(),custom=ui.capacityPeriod==="custom";
    return '<div class="filters capacity-date-filters"><label><span>Empresa</span><select disabled><option>'+esc(companyOf(ui.company)?.code||"Grupo EAP consolidado")+'</option></select></label><label><span>Período</span><select id="capacity-period"><option value="today" '+(ui.capacityPeriod==="today"?'selected':'')+'>Hoje</option><option value="last7" '+(ui.capacityPeriod==="last7"?'selected':'')+'>Últimos 7 dias</option><option value="month" '+(ui.capacityPeriod==="month"?'selected':'')+'>Mês atual</option><option value="custom" '+(custom?'selected':'')+'>Intervalo personalizado</option></select></label>'+(custom?'<label><span>Data inicial</span><input id="capacity-date-from" type="date" value="'+esc(period.from)+'" max="'+esc(period.to)+'"></label><label><span>Data final</span><input id="capacity-date-to" type="date" value="'+esc(period.to)+'" min="'+esc(period.from)+'"></label>':'')+'<div class="capacity-period-summary"><span>Intervalo aplicado</span><strong>'+esc(period.label)+'</strong><small>'+fmt(period.factor)+' dia(s) útil(eis)</small></div></div>';
  }

  function dashboardData(period=ui.dashboardPeriod) {
    const cfg={daily:{factor:1,key:"demandDaily",label:"Hoje"},weekly:{factor:Number(state.settings.workingDaysWeek||5),key:"demandWeekly",label:"Semana"},monthly:{factor:Number(state.settings.workingDaysMonth||22),key:"demandMonthly",label:"Mês"}}[period]||{factor:1,key:"demandDaily",label:"Hoje"};
    const products = visibleProducts(), results = products.map(p => {const base=productCapacity(p),central=planningQuantity(p),periodValue=period==="daily"?central.planned:Number(p[cfg.key]||central.planned*cfg.factor),demand=Number(periodValue||0);return {p,r:{...base,theoretical:base.theoretical*cfg.factor,real:base.real*cfg.factor,demand,attendance:demand?base.theoretical*cfg.factor/demand*100:0,difference:base.theoretical*cfg.factor-demand}};});
    const cap = results.reduce((s,x)=>s+x.r.theoretical,0), real = results.reduce((s,x)=>s+x.r.real,0), demand = results.reduce((s,x)=>s+x.r.demand,0);
    return {products,results,cap,real,demand,attendance:demand?cap/demand*100:0,operators:visibleOperators(),resources:visibleResources(),operations:visibleOperations(),period:cfg};
  }

  function dashboardPriorityBalances(d){
    const preferred=["P900-8","P400-8"],finished=[];
    preferred.forEach(code=>{const row=d.results.find(item=>normalizedKey(item.p.code)===normalizedKey(code)&&item.p.type==="Acabado");if(row)finished.push(row);});
    d.results.filter(item=>item.p.type==="Acabado"&&!finished.some(row=>row.p.id===item.p.id)).slice(0,Math.max(0,2-finished.length)).forEach(row=>finished.push(row));
    const linkedParentById=new Map();finished.forEach(parent=>(parent.p.semiFinishedIds||[]).forEach(id=>linkedParentById.set(id,parent.p)));
    const semifinished=d.results.filter(item=>item.p.type==="Semiacabado"&&(linkedParentById.has(item.p.id)||/RPL|REPARO/i.test(item.p.code+" "+item.p.name))).sort((a,b)=>Number(linkedParentById.has(b.p.id))-Number(linkedParentById.has(a.p.id))||b.r.theoretical-a.r.theoretical).slice(0,4).map(row=>({row,parent:linkedParentById.get(row.p.id)||null}));
    return {finished:finished.map(row=>({row,parent:null})),semifinished};
  }

  function dashboardFinishedSelection(d){
    const options=d.results.filter(item=>item.p.type==="Acabado").sort((a,b)=>String(a.p.code).localeCompare(String(b.p.code),"pt-BR",{numeric:true}));
    if(!options.length)return {options,selected:null};
    const storageKey="eap-dashboard-product:"+(currentUser.email||"user")+":"+(ui.company||"all");
    let selected=options.find(item=>item.p.id===ui.dashboardProductId);
    if(!selected){let saved="";try{saved=localStorage.getItem(storageKey)||"";}catch(_error){}selected=options.find(item=>item.p.id===saved)||options[Math.floor(Math.random()*options.length)];ui.dashboardProductId=selected.p.id;try{localStorage.setItem(storageKey,selected.p.id);}catch(_error){}}
    return {options,selected};
  }

  function dashboardCapacityProductCard(d){
    const {options,selected}=dashboardFinishedSelection(d);
    if(!selected)return glassPanel("Capacidade produtiva",d.period.label+' · '+(companyOf(ui.company)?.code||"Grupo EAP"),'<div class="gd-chart-empty"><strong>Nenhum produto acabado disponível</strong><span>Selecione outra empresa ou valide os roteiros produtivos.</span></div>',"gd-balance-eap");
    const selector='<label class="gd-product-selector"><span>Produto acabado</span><select id="dashboard-product-select">'+options.map(item=>'<option value="'+item.p.id+'" '+(item.p.id===selected.p.id?'selected':'')+'>'+esc(item.p.code+' — '+item.p.name)+'</option>').join('')+'</select></label>';
    const planned=planningQuantity(selected.p),attendance=planned.planned?selected.r.theoretical/planned.planned*100:0;
    return glassPanel("Capacidade produtiva",d.period.label+' · '+(companyOf(ui.company)?.code||"Grupo EAP"),'<div class="gd-selected-product"><strong>'+esc(selected.p.code)+'</strong><span>'+esc(selected.p.name)+'</span></div><div class="gd-balance-number-eap"><span data-count="'+esc(fmt(selected.r.theoretical))+'">'+fmt(selected.r.theoretical)+'</span> <small>un.</small></div><div class="gd-balance-change-eap"><span class="'+(attendance>=100?"good":"bad")+'">'+pct(attendance)+'</span><span>atendimento da quantidade fictícia demonstrativa</span></div><div class="gd-balance-actions-eap"><button class="gd-primary-eap" data-dashboard-tab="trends">Comparar produtos</button><button class="gd-secondary-eap" data-view="capacity">Abrir capacidade</button></div>',"gd-balance-eap",selector);
  }

  function dashboardBalancePanel(d){
    const groups=dashboardPriorityBalances(d),renderRows=rows=>rows.length?'<div class="gd-priority-balances">'+rows.map(({row,parent})=>{const planned=planningQuantity(row.p),informed=planned.planned>0,capacityBalance=row.r.theoretical-planned.planned,remaining=informed?planned.remaining:null;return '<button data-detail="capacity" data-id="'+row.p.id+'"><span class="gd-balance-kind">'+esc(row.p.type)+(parent?' · vínculo real com '+esc(parent.code):'')+'</span><span class="gd-balance-product"><strong>'+esc(row.p.code)+'</strong><small>'+esc(row.p.name)+'</small></span><span class="gd-balance-values"><span><small>Saldo de estoque</small><strong>N/I</strong><em>estoque não integrado</em></span><span class="'+(informed?'':'pending')+'"><small>Saldo a produzir</small><strong>'+(informed?fmt(remaining):'N/I')+'</strong><em>planejado − realizado</em></span><span class="'+(informed?(capacityBalance>=0?'good':'bad'):'pending')+'"><small>Saldo de capacidade</small><strong>'+(informed?(capacityBalance>=0?'+':'')+fmt(capacityBalance):'N/I')+'</strong><em>capacidade − planejado</em></span></span></button>';}).join('')+'</div>':'<div class="gd-chart-empty"><strong>Nenhum cadastro elegível neste grupo</strong><span>Não há produto classificado e calculável para o escopo atual.</span></div>';
    return '<div class="gd-priority-stack">'+glassPanel("Produtos semiacabados","Reparos, RPLs e demais semiacabados relacionados ao escopo",renderRows(groups.semifinished),"gd-priority-panel gd-semi-panel")+'</div>';
  }

  function dashboardPrintDocument(d,scope){
    const groups=dashboardPriorityBalances(d),finished=dashboardFinishedSelection(d).selected,generated=new Date().toLocaleString("pt-BR"),renderRows=rows=>rows.length?rows.map(({row,parent})=>{const planned=planningQuantity(row.p),informed=planned.planned>0,capacityBalance=row.r.theoretical-planned.planned;return '<tr><td><strong>'+esc(row.p.code)+'</strong></td><td>'+esc(row.p.name)+'</td><td>'+esc(row.p.type)+(parent?'<small>Vínculo real: '+esc(parent.code)+'</small>':'')+'</td><td><strong>N/I</strong><small>Estoque não integrado</small></td><td>'+(informed?fmt(planned.remaining):'N/I')+'<small>Planejado − realizado</small></td><td>'+(informed?(capacityBalance>=0?'+':'')+fmt(capacityBalance):'N/I')+'<small>Capacidade − planejado</small></td></tr>';}).join(""):'<tr><td colspan="6">Nenhum produto elegível neste agrupamento.</td></tr>';
    const selected=(ui.dashboardChartProductIds||[]).map(id=>d.results.find(item=>item.p.id===id)).filter(Boolean),chart=selected.length?'<section class="dashboard-print-section"><header><h2>Capacidade versus quantidade planejada</h2><p>Produtos selecionados no Painel Executivo.</p></header><div class="dashboard-print-chart">'+selected.map(item=>{const max=Math.max(item.r.theoretical,item.r.demand,1);return '<article><div><i style="height:'+Math.max(3,item.r.theoretical/max*100)+'%"></i><i style="height:'+(item.r.demand?Math.max(3,item.r.demand/max*100):0)+'%"></i></div><strong>'+esc(item.p.code)+'</strong><small>'+fmt(item.r.theoretical)+' / '+(item.r.demand?fmt(item.r.demand):'N/I')+'</small></article>';}).join("")+'</div><p class="dashboard-print-source">Barras: capacidade / quantidade planejada. N/I = quantidade não informada.</p></section>':'';
    const finishedPlanned=finished?planningQuantity(finished.p):null;
    return '<section id="dashboard-print-area" class="dashboard-print-report" aria-hidden="true"><header class="dashboard-print-header"><div><span>EAP — ESTRANHO AUDIO PARTS</span><h1>Painel Executivo · Capacidade Produtiva</h1><p>Gerado em '+esc(generated)+' · '+esc(scope)+' · '+esc(d.period.label)+'</p></div><strong>'+(planningDemoActive()?'DADOS DE TESTE / DEMONSTRAÇÃO':'DADOS OFICIAIS · D1')+'</strong></header><section class="dashboard-print-summary"><article><span>Produto acabado selecionado</span><strong>'+(finished?esc(finished.p.code):'N/I')+'</strong><small>'+(finished?esc(finished.p.name):'Nenhum produto disponível')+'</small></article><article><span>Capacidade produtiva</span><strong>'+(finished?fmt(finished.r.theoretical)+' un.':'N/I')+'</strong><small>'+esc(d.period.label)+'</small></article><article><span>Quantidade planejada</span><strong>'+(finishedPlanned&&finishedPlanned.planned?fmt(finishedPlanned.planned)+' un.':'N/I')+'</strong><small>'+(finishedPlanned&&finishedPlanned.planned?'Produto selecionado':'Não informada')+'</small></article><article><span>Funcionários</span><strong>'+fmt(d.operators.length)+'</strong><small>Únicos no escopo</small></article></section><section class="dashboard-print-section dashboard-print-semi"><header><h2>Produtos semiacabados</h2><p>Reparos, RPLs e demais semiacabados relacionados ao escopo.</p></header><table><thead><tr><th>Código</th><th>Descrição completa</th><th>Classificação</th><th>Saldo de estoque</th><th>Saldo a produzir</th><th>Saldo de capacidade</th></tr></thead><tbody>'+renderRows(groups.semifinished)+'</tbody></table></section>'+chart+'<footer><span>Fonte: dados e filtros exibidos no Painel Executivo no momento da geração.</span><span>Estoque, saldo a produzir e saldo de capacidade são indicadores distintos.</span></footer></section>';
  }

  function renderDashboard() {
    const d=dashboardData(),alerts=allAlerts(),scope=companyOf(ui.company)?.code||"Grupo EAP";
    const views=[["command","▦","Centro de comando"],["trends","⌁","Tendências"]];if(!views.some(view=>view[0]===ui.dashboardTab))ui.dashboardTab="command";const current=views.find(v=>v[0]===ui.dashboardTab)||views[0];
    return dataTrustPanel()+'<div class="gd-app-eap" data-theme="'+ui.glassTheme+'"><canvas id="gd-beams-eap" class="gd-beams-eap" aria-hidden="true"></canvas><div class="gd-surround-eap">'+
      '<header class="gd-top-eap"><div class="gd-brand-eap"><span class="gd-logo-eap"><img src="/eap-system-gray-v1.png?v=__EAP_ASSET_VERSION__" alt="EAP"></span><div><strong>EAP CAPACIDADE</strong><small>Ambiente industrial</small></div></div><button class="gd-ask-eap" data-action="dashboard-search"><span class="gd-orb-eap"></span><span>Mostre o que precisa de atenção na produção.</span><b>⌕</b></button><div class="gd-top-actions-eap"><button class="gd-export-pdf-eap" data-action="export-dashboard">Exportar PDF</button><button class="gd-icon-eap" data-action="toggle-glass-theme" title="Alternar tema">'+(ui.glassTheme==="light"?"◐":"☀")+'</button><button class="gd-icon-eap" data-view="bottlenecks" title="Alertas">◌<i>'+alerts.filter(a=>a.level==="Crítico").length+'</i></button></div></header>'+
      '<div class="gd-stage-wrap-eap"><nav class="gd-dock-eap gd-dock-side-eap">'+views.map(v=>'<button class="'+(v[0]===ui.dashboardTab?'active':'')+'" data-dashboard-tab="'+v[0]+'" data-hover-label="'+esc(v[2])+'" aria-label="'+esc(v[2])+'"><span>'+v[1]+'</span></button>').join("")+'</nav><main class="gd-stage-eap"><div class="gd-stage-scroll-eap"><header class="gd-view-head-eap"><div><h2>'+current[2]+'</h2><p>'+glassViewDescription(ui.dashboardTab,scope)+'</p></div><div class="gd-period-eap">'+[["daily","Hoje"],["weekly","Semana"],["monthly","Mês"]].map(p=>'<button class="'+(p[0]===ui.dashboardPeriod?'active':'')+'" data-dashboard-period="'+p[0]+'">'+p[1]+'</button>').join("")+'</div></header><div class="gd-content-eap">'+renderGlassTab(d)+'</div></div></main><nav class="gd-dock-eap gd-dock-bottom-eap">'+views.map(v=>'<button class="'+(v[0]===ui.dashboardTab?'active':'')+'" data-dashboard-tab="'+v[0]+'" aria-label="'+esc(v[2])+'"><span>'+v[1]+'</span><em>'+v[2]+'</em></button>').join("")+'</nav></div><footer class="gd-footer-eap"><span>'+(planningDemoActive()?'DADOS DE TESTE / DEMONSTRAÇÃO · sem persistência':'Dados oficiais · D1 sincronizado')+'</span><span>'+esc(scope)+' · '+d.period.label+'</span></footer></div></div>'+dashboardPrintDocument(d,scope);
  }

  function glassViewDescription(tab,scope){return ({command:"Capacidade e saldos prioritários para decisão rápida.",trends:"Compare somente os produtos escolhidos no período selecionado."}[tab]||"")+" · "+scope;}
  function glassMetric(title,icon,value,detail,tone=""){return '<article class="gd-metric-eap '+tone+'"><div><span>'+title+'</span><b>'+icon+'</b></div><strong data-count="'+esc(value)+'">'+value+'</strong><small>'+detail+'</small></article>';}
  function glassPanel(title,subtitle,body,cls="",action=""){return '<section class="gd-panel-eap '+cls+'"><header><div><h3>'+title+'</h3>'+(subtitle?'<p>'+subtitle+'</p>':'')+'</div>'+action+'</header>'+body+'</section>';}
  function glassBars(d){
    const limit=8,selectedIds=(ui.dashboardChartProductIds||[]).filter(id=>d.results.some(item=>item.p.id===id)).slice(0,limit),selected=selectedIds.map(id=>d.results.find(item=>item.p.id===id)).filter(Boolean),query=normalizedKey(ui.dashboardChartQuery),available=d.results.filter(item=>!selectedIds.includes(item.p.id)&&query&&normalizedKey(item.p.code+" "+item.p.name).includes(query)).slice(0,8),max=Math.max(1,...selected.flatMap(x=>[x.r.theoretical,x.r.demand]));
    const controls='<div class="gd-chart-selector"><label><span>Selecionar produtos</span><input id="dashboard-chart-search" value="'+esc(ui.dashboardChartQuery)+'" placeholder="Pesquisar código ou descrição" autocomplete="off"></label><span class="gd-chart-limit">'+selected.length+' de '+limit+'</span>'+(selected.length?'<button data-action="dashboard-chart-clear">Limpar seleção</button>':'')+(available.length?'<div class="gd-chart-results">'+available.map(item=>'<button data-action="dashboard-chart-add" data-product-id="'+item.p.id+'"><strong>'+esc(item.p.code)+'</strong><small>'+esc(item.p.name)+'</small><b>＋</b></button>').join("")+'</div>':'')+'<div class="gd-chart-chips">'+selected.map(item=>'<button data-action="dashboard-chart-remove" data-product-id="'+item.p.id+'"><span><strong>'+esc(item.p.code)+'</strong><small>'+esc(item.p.name)+'</small></span><b aria-label="Remover">×</b></button>').join("")+'</div></div>';
    if(!selected.length)return controls+'<div class="gd-chart-empty"><strong>Escolha os produtos que deseja comparar</strong><span>Pesquise pelo código ou pela descrição. É possível selecionar até '+limit+' produtos.</span></div>';
    return controls+'<div class="gd-glass-chart">'+selected.map(x=>'<div class="gd-stack-group"><div class="gd-stack-bars"><i style="height:'+Math.max(5,x.r.theoretical/max*100)+'%"></i><i style="height:'+(x.r.demand?Math.max(5,x.r.demand/max*100):0)+'%"></i></div><strong>'+esc(x.p.code)+'</strong><small>'+fmt(x.r.theoretical)+' / '+(x.r.demand?fmt(x.r.demand):'N/I')+'</small></div>').join("")+'</div><p class="gd-chart-note">Produtos escolhidos pelo usuário. N/I = demanda não informada.</p>';
  }
  function renderGlassTab(d){
    if(ui.dashboardTab==="trends")return '<div class="gd-analytics-eap">'+glassPanel("Capacidade versus demanda","Comparação apenas dos produtos escolhidos · "+d.period.label,glassBars(d),"gd-trend-wide",'<span class="gd-legend-eap"><i></i>Capacidade <i></i>Demanda</span>')+'</div>';
    return '<div class="gd-command-clean-eap">'+dashboardCapacityProductCard(d)+dashboardBalancePanel(d)+'<div class="gd-summary-eap">'+glassMetric("Quantidade planejada","▤",d.demand?fmt(d.demand):"—",d.demand?d.period.label:"não informada",d.demand?"coral":"")+glassMetric("Funcionários","◎",d.operators.length,"únicos no escopo")+'</div></div>';
  }

  function utilization(value) { const cls = value < 80 ? "bad" : value < 100 ? "warn" : ""; return '<strong>'+pct(value)+'</strong><div class="progress '+cls+'"><span style="width:'+Math.min(value,100)+'%"></span></div>'; }
  function alertHtml(a) { return '<div class="alert '+(a.level==="Crítico"?"":a.level==="Atenção"?"warn":"good")+'"><span class="alert-icon">'+(a.level==="Crítico"?"!":"△")+'</span><div><strong>'+esc(a.title)+'</strong><p>'+esc(a.cause)+'</p></div>'+statusBadge(a.level)+'</div>'; }

  function renderStructure() {
    const product = visibleProducts().find(p=>p.id===ui.productId) || visibleProducts()[0];
    if(!product)return '<div class="empty card"><strong>Nenhum produto fabricado elegível.</strong><p>Complete o roteiro e as operações para liberar o mapa produtivo.</p></div>';
    ui.productId = product.id;
    const ops = capacityOperations(product.id).sort((a,b)=>a.sequence-b.sequence);
    const dependencies = (product.semiFinishedIds||[]).map(id=>manufacturingProducts().find(p=>p.id===id)).filter(Boolean);
    const assignedIds = [...new Set(ops.map(o=>o.allocatedOperatorId).filter(Boolean))], assigned = assignedIds.map(id=>state.operators.find(o=>o.id===id)).filter(Boolean);
    const shared = assigned.filter(o=>(o.links||[]).filter(l=>l.status!=="Inativo").length>1);
    const multi = assigned.filter(o=>state.operations.filter(op=>op.allocatedOperatorId===o.id).length>1);
    const relations = mapRelations(product);
    const canvasHeight = Math.max(700,210+Math.max(ops.length,dependencies.length)*116);
    const nodes = [{key:"company:"+product.companyId,id:product.companyId,type:"company",label:companyOf(product.companyId)?.code||"Empresa",meta:"",x:40,y:40},{key:"product:"+product.id,id:product.id,type:"product",label:product.name,meta:product.code+" · "+product.type,x:285,y:40}];
    dependencies.forEach((semi,i)=>nodes.push({key:"semi:"+semi.id,id:semi.id,type:"product",visualType:"semi",label:semi.name,meta:semi.code+" · Semiacabado",x:550,y:35+i*96}));
    ops.forEach((op,i)=>{const y=190+i*116,r=state.resources.find(x=>x.id===op.resourceId),person=state.operators.find(x=>x.id===op.allocatedOperatorId);nodes.push({key:"operation:"+op.id,id:op.id,type:"operation",label:op.name,meta:op.code+" · "+fmt(op.seconds,1)+" s/un.",x:550,y});nodes.push({key:"resource:"+op.id,id:r?.id,type:"resource",label:r?.name||"Sem recurso",meta:r?resourceOfficialDescription(r):"Vínculo pendente",x:805,y});nodes.push({key:"operator:"+op.id,id:person?.id,type:"operator",label:person?.name||"Sem responsável",meta:person?((person.links||[]).map(l=>companyOf(l.companyId)?.code).filter(Boolean).join(" + ")||person.status):"Vínculo pendente",x:1060,y});});
    const pos = Object.fromEntries(nodes.map(n=>[n.key,n]));
    const path = (from,to,id,kind="")=>{const a=pos[from],b=pos[to];if(!a||!b)return"";const x1=a.x+184,y1=a.y+39,x2=b.x,y2=b.y+39,m=(x1+x2)/2,d='M'+x1+' '+y1+' C '+m+' '+y1+', '+m+' '+y2+', '+x2+' '+y2;return '<path class="'+kind+'" '+(id?'data-relation-id="'+esc(id)+'"':'')+' d="'+d+'"/>'+(id?'<circle r="2.8" class="ink-packet"><animateMotion dur="'+(2.2+(Math.abs(y2-y1)%4)/2)+'s" repeatCount="indefinite" path="'+d+'"/></circle>':'');};
    let paths=path("company:"+product.companyId,"product:"+product.id,"","ownership");
    dependencies.forEach(semi=>paths+=path("product:"+product.id,"semi:"+semi.id,connectionId("product-semi",product.id,semi.id),"dependency"));
    ops.forEach(op=>{paths+=path("product:"+product.id,"operation:"+op.id,"","route");if(op.resourceId)paths+=path("operation:"+op.id,"resource:"+op.id,connectionId("operation-resource",op.id,op.resourceId),"resource");if(op.allocatedOperatorId)paths+=path("operation:"+op.id,"operator:"+op.id,connectionId("operation-operator",op.id,op.allocatedOperatorId),"operator");});
    const dependencyRows=dependencies.map(semi=>'<article class="product-connection-item dependency"><span class="product-connection-step">◇</span><div><strong>'+esc(semi.code+' — '+semi.name)+'</strong><small>Semielaborado necessário para '+esc(product.code)+'</small></div><div class="product-connection-actions"><button data-edit-connection="'+esc(connectionId("product-semi",product.id,semi.id))+'" aria-label="Editar dependência">✎</button><button data-remove-connection="'+esc(connectionId("product-semi",product.id,semi.id))+'" aria-label="Remover dependência">×</button></div></article>').join("");
    const operationRows=ops.map((op,index)=>{const resource=state.resources.find(item=>item.id===op.resourceId),operator=state.operators.find(item=>item.id===op.allocatedOperatorId),resourceId=resource?connectionId("operation-resource",op.id,resource.id):"",operatorId=operator?connectionId("operation-operator",op.id,operator.id):"";return '<article class="product-connection-item operation"><span class="product-connection-step">'+String(op.sequence||index+1).padStart(2,"0")+'</span><div><strong>'+esc(simulatorOperationName(op))+'</strong><small>'+esc(resource?resource.name+' — '+resourceOfficialDescription(resource):"Recurso produtivo não vinculado")+'</small>'+(operator?'<em>Responsável: '+esc(displayPersonName(operator.name))+'</em>':'<em>Responsável não definido</em>')+'</div><div class="product-connection-actions">'+(resourceId?'<button data-edit-connection="'+esc(resourceId)+'" aria-label="Editar recurso">✎</button>':'')+(operatorId?'<button data-edit-connection="'+esc(operatorId)+'" aria-label="Editar responsável">◎</button>':'')+'</div></article>';}).join("");
    const connectionPanel='<div class="product-connection-summary"><span>PRODUTO ANALISADO</span><strong>'+esc(product.code+' — '+product.name)+'</strong><small>'+esc((activeRoutesFor(product.id).find(item=>item.isCapacityRoute)||activeRoutesFor(product.id)[0])?.name||"Roteiro oficial não definido")+'</small></div>'+(dependencies.length?'<section class="product-connection-group"><header><strong>Dependências produtivas</strong><span>'+fmt(dependencies.length)+'</span></header>'+dependencyRows+'</section>':'')+'<section class="product-connection-group"><header><strong>Operações e recursos reais</strong><span>'+fmt(ops.length)+'</span></header>'+(operationRows||'<div class="empty"><strong>Nenhuma operação válida no roteiro ativo.</strong></div>')+'</section>';
    const brackets='<span class="ib-corner tl"></span><span class="ib-corner tr"></span><span class="ib-corner bl"></span><span class="ib-corner br"></span>';
    return '<div class="ib-root-eap" data-theme="dark"><div class="ib-shell-eap"><section class="ib-sec-eap"><header class="ib-head-eap"><span class="ib-tag-eap">Mapa de interligações</span><h2>Estrutura <span>produtiva</span><br>conectada</h2><p>Relações reais entre empresas, produtos, operações, recursos e pessoas.</p><div class="ib-head-actions"><select id="map-product">'+visibleProducts().map(p=>'<option value="'+p.id+'" '+(p.id===product.id?'selected':'')+'>'+esc(p.code+' — '+p.name)+'</option>').join("")+'</select><button data-action="new-connection">＋ Criar conexão</button></div></header>'+
      '<div class="network-stats">'+[["⌘",relations.length,"conexões reais"],["◇",dependencies.length,"dependências"],["◎",shared.length,"compartilhados"],["↬",multi.length,"multioperação"]].map(x=>'<article class="ib-frame-eap">'+brackets+'<span>'+x[0]+'</span><div><strong>'+x[1]+'</strong><small>'+x[2]+'</small></div></article>').join("")+'</div>'+
      '<div class="network-layout"><section class="network-map-card ib-frame-eap">'+brackets+'<div class="network-map-head"><div><span class="ib-kicker-eap">FLUXO PRODUTIVO AO VIVO</span><h3>'+esc(product.code+' · '+product.name)+'</h3><p>Selecione um nó para abrir detalhes ou uma linha para editar o vínculo.</p></div><div class="network-legend"><span><i class="company"></i>Empresa</span><span><i class="product"></i>Produto</span><span><i class="operation"></i>Operação</span><span><i class="resource"></i>Recurso</span><span><i class="operator"></i>Pessoa</span></div></div><div class="map-shell premium-map"><div class="map-toolbar"><button data-map-zoom="in" title="Aproximar">＋</button><button data-map-zoom="out" title="Afastar">−</button><button data-map-zoom="reset" title="Restaurar">⌂</button></div><div class="map-stage"><div class="map-canvas" id="map-canvas" style="height:'+canvasHeight+'px;width:1280px"><svg class="map-lines" viewBox="0 0 1280 '+canvasHeight+'" preserveAspectRatio="none">'+paths+'</svg>'+nodes.map(n=>'<button class="map-node '+(n.visualType||n.type)+' '+(!n.id?'pending':'')+'" data-node '+(n.id?'data-detail="'+n.type+'" data-id="'+n.id+'"':'')+' style="left:'+n.x+'px;top:'+n.y+'px"><span class="node-kind">'+(n.visualType==="semi"?"SEMIACABADO":TYPE_LABELS[n.type]||n.type.toUpperCase())+'</span><strong>'+esc(n.label)+'</strong><small>'+esc(n.meta)+'</small></button>').join("")+'</div></div></div></section>'+
      '<aside class="network-relations product-connections ib-frame-eap">'+brackets+'<div class="network-relations-head"><span class="ib-kicker-eap">CONTEXTO PRODUTIVO</span><h3>Conexões do produto</h3><p>Somente relações do produto atualmente analisado.</p></div><div class="relation-list product-connection-list">'+connectionPanel+'</div><button class="relation-add" data-action="new-connection">＋ Nova conexão produtiva</button><div class="network-note"><span>i</span><p>As etapas vêm do roteiro ativo e os recursos exibem a descrição oficial do cadastro.</p></div></aside></div>'+
      '<div class="ib-mini-bento"><article class="ib-frame-eap ib-live-card">'+brackets+'<div class="ib-orbit-diagram"><span class="hub">EAP</span><i class="o1">VRA</i><i class="o2">FAM</i><i class="o3">ES</i><b></b></div><div><h3>Hub multiempresa</h3><p>Funcionários compartilhados e vínculos corporativos convergem para uma única estrutura.</p></div></article><article class="ib-frame-eap ib-insight-card">'+brackets+'<svg viewBox="0 0 320 110" aria-hidden="true"><defs><linearGradient id="ibarea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="M10 88 C55 82 62 42 105 50 S170 72 205 34 S270 58 310 18 L310 100 L10 100Z" fill="url(#ibarea)"/><path d="M10 88 C55 82 62 42 105 50 S170 72 205 34 S270 58 310 18" fill="none" stroke="currentColor" stroke-width="2"/><line x1="220" y1="10" x2="220" y2="100" stroke="currentColor" stroke-dasharray="3 5" opacity=".4"/><circle cx="310" cy="18" r="4" fill="var(--ib-paper)" stroke="currentColor" stroke-width="2"/></svg><div><h3>Impacto na capacidade</h3><p>'+fmt(productCapacity(product).theoretical)+' un./dia de capacidade para '+fmt(product.demandDaily)+' un./dia de demanda planejada.</p></div></article></div></section></div></div>';
  }

  function structureOrientationPreference(){
    if(!["vertical","horizontal"].includes(ui.structureOrientation)){
      try{ui.structureOrientation=localStorage.getItem("eap-structure-orientation:"+(currentUser.email||"user"))||"vertical";}catch(_error){ui.structureOrientation="vertical";}
    }
    return ui.structureOrientation;
  }

  function structurePositionStorageKey(productId,orientation){return "eap-structure-positions:"+(currentUser.email||"user")+":"+productId+":"+orientation;}
  function structureSavedPositions(productId,orientation){try{return JSON.parse(localStorage.getItem(structurePositionStorageKey(productId,orientation))||"{}");}catch(_error){return {};}}

  function renderStructureFlow(){
    const product=visibleProducts().find(item=>item.id===ui.productId)||visibleProducts()[0];
    if(!product)return '<div class="empty card"><strong>Nenhum produto fabricado elegível.</strong><p>Complete o roteiro e as operações para liberar o mapa produtivo.</p></div>';
    ui.productId=product.id;
    const orientation=structureOrientationPreference(),ops=capacityOperations(product.id).sort((a,b)=>a.sequence-b.sequence),dependencies=(product.semiFinishedIds||[]).map(id=>manufacturingProducts().find(item=>item.id===id)).filter(Boolean),resources=[...new Set(ops.map(item=>item.resourceId).filter(Boolean))],route=activeRoutesFor(product.id).find(item=>item.isCapacityRoute)||activeRoutesFor(product.id)[0];
    const nodes=[{key:"company:"+product.companyId,id:product.companyId,type:"company",label:companyOf(product.companyId)?.code||"Empresa",meta:"Empresa proprietária",x:40,y:40},{key:"product:"+product.id,id:product.id,type:"product",label:product.name,meta:product.code+" · "+product.type,x:orientation==="vertical"?300:270,y:40}];
    dependencies.forEach((semi,index)=>nodes.push({key:"semi:"+semi.id,id:semi.id,type:"product",visualType:"semi",label:semi.name,meta:semi.code+" · Semiacabado",x:orientation==="vertical"?40:270,y:orientation==="vertical"?175+index*92:150+index*88}));
    ops.forEach((operation,index)=>{const resource=state.resources.find(item=>item.id===operation.resourceId);if(orientation==="vertical"){const y=175+index*118;nodes.push({key:"operation:"+operation.id,id:operation.id,type:"operation",label:simulatorOperationName(operation),meta:String(operationSequenceValue(operation)).padStart(2,"0")+" · "+fmt(operation.seconds,1)+" s/un.",x:360,y});nodes.push({key:"resource:"+operation.id,id:resource?.id,type:"resource",label:resource?.name||"Sem recurso",meta:resource?resourceOfficialDescription(resource):"Vínculo pendente",x:630,y});}else{const x=500+index*235;nodes.push({key:"operation:"+operation.id,id:operation.id,type:"operation",label:simulatorOperationName(operation),meta:String(operationSequenceValue(operation)).padStart(2,"0")+" · "+fmt(operation.seconds,1)+" s/un.",x,y:190});nodes.push({key:"resource:"+operation.id,id:resource?.id,type:"resource",label:resource?.name||"Sem recurso",meta:resource?resourceOfficialDescription(resource):"Vínculo pendente",x,y:330});}});
    const savedPositions=structureSavedPositions(product.id,orientation);nodes.forEach(node=>{const saved=savedPositions[node.key];if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)){node.x=saved.x;node.y=saved.y;}});
    const canvasWidth=orientation==="vertical"?900:Math.max(1040,660+ops.length*235),canvasHeight=orientation==="vertical"?Math.max(640,300+ops.length*118):Math.max(560,260+dependencies.length*88),positions=Object.fromEntries(nodes.map(node=>[node.key,node]));
    const path=(from,to,id,kind="")=>{const a=positions[from],b=positions[to];if(!a||!b)return"";const ac={x:a.x+92,y:a.y+39},bc={x:b.x+92,y:b.y+39},horizontal=Math.abs(bc.x-ac.x)>=Math.abs(bc.y-ac.y),d=horizontal?'M'+(ac.x+(bc.x>=ac.x?92:-92))+' '+ac.y+' C '+((ac.x+bc.x)/2)+' '+ac.y+', '+((ac.x+bc.x)/2)+' '+bc.y+', '+(bc.x+(bc.x>=ac.x?-92:92))+' '+bc.y:'M'+ac.x+' '+(ac.y+(bc.y>=ac.y?39:-39))+' C '+ac.x+' '+((ac.y+bc.y)/2)+', '+bc.x+' '+((ac.y+bc.y)/2)+', '+bc.x+' '+(bc.y+(bc.y>=ac.y?-39:39));const edge=' data-edge-from="'+esc(from)+'" data-edge-to="'+esc(to)+'"';return '<path class="'+kind+'"'+edge+' '+(id?'data-relation-id="'+esc(id)+'"':'')+' d="'+d+'"/>'+(id?'<circle r="2.8" class="ink-packet"><animateMotion'+edge+' dur="2.8s" repeatCount="indefinite" path="'+d+'"/></circle>':'');};
    let paths=path("company:"+product.companyId,"product:"+product.id,"","ownership");
    dependencies.forEach(semi=>paths+=path("product:"+product.id,"semi:"+semi.id,connectionId("product-semi",product.id,semi.id),"dependency"));
    ops.forEach((operation,index)=>{paths+=path(index?"operation:"+ops[index-1].id:"product:"+product.id,"operation:"+operation.id,"","route");if(operation.resourceId)paths+=path("operation:"+operation.id,"resource:"+operation.id,connectionId("operation-resource",operation.id,operation.resourceId),"resource");});
    const brackets='<span class="ib-corner tl"></span><span class="ib-corner tr"></span><span class="ib-corner bl"></span><span class="ib-corner br"></span>';
    return '<div class="ib-root-eap" data-theme="dark"><div class="ib-shell-eap"><section class="ib-sec-eap"><header class="ib-head-eap"><span class="ib-tag-eap">Mapa de interligações</span><h2>Estrutura <span>produtiva</span><br>conectada</h2><p>Relações reais entre empresas, produtos, operações e recursos.</p><div class="ib-head-actions"><select id="map-product">'+visibleProducts().map(item=>'<option value="'+item.id+'" '+(item.id===product.id?'selected':'')+'>'+esc(item.code+' — '+item.name)+'</option>').join("")+'</select><button data-action="new-connection">＋ Criar conexão</button></div></header>'+
      '<div class="network-stats">'+[["↬",ops.length,"operações no roteiro"],["▣",resources.length,"recursos produtivos"],["◇",dependencies.length,"dependências reais"]].map(item=>'<article class="ib-frame-eap">'+brackets+'<span>'+item[0]+'</span><div><strong>'+item[1]+'</strong><small>'+item[2]+'</small></div></article>').join("")+'</div>'+
      '<div class="network-layout is-flow-only"><section class="network-map-card ib-frame-eap">'+brackets+'<div class="network-map-head"><div><span class="ib-kicker-eap">FLUXO PRODUTIVO AO VIVO</span><h3>'+esc(product.code+' · '+product.name)+'</h3><p>'+esc(route?.name||"Roteiro operacional não definido")+'</p></div><div class="network-map-context"><div class="flow-orientation-toggle" role="group" aria-label="Orientação do fluxo"><button data-action="structure-orientation" data-orientation="vertical" class="'+(orientation==="vertical"?'active':'')+'">↕ Vertical</button><button data-action="structure-orientation" data-orientation="horizontal" class="'+(orientation==="horizontal"?'active':'')+'">↔ Horizontal</button></div><p>Arraste os elementos livremente. As conexões acompanham cada movimento e a posição fica salva neste navegador.</p><div class="network-legend"><span><i class="company"></i>Empresa</span><span><i class="product"></i>Produto</span><span><i class="operation"></i>Operação</span><span><i class="resource"></i>Recurso</span></div></div></div><div class="map-shell premium-map"><div class="map-toolbar"><button data-map-zoom="in" title="Aproximar">＋</button><button data-map-zoom="out" title="Afastar">−</button><button data-map-zoom="reset" title="Restaurar zoom">⌂</button></div><div class="map-stage"><div class="map-canvas" id="map-canvas" data-product-id="'+product.id+'" data-orientation="'+orientation+'" style="height:'+canvasHeight+'px;width:'+canvasWidth+'px;transform:scale('+ui.mapZoom+');transform-origin:0 0"><svg class="map-lines" viewBox="0 0 '+canvasWidth+' '+canvasHeight+'" preserveAspectRatio="none">'+paths+'</svg>'+nodes.map(node=>'<button class="map-node '+(node.visualType||node.type)+' '+(!node.id?'pending':'')+'" data-node data-node-key="'+esc(node.key)+'" '+(node.id?'data-detail="'+node.type+'" data-id="'+node.id+'"':'')+' style="left:'+node.x+'px;top:'+node.y+'px"><span class="node-kind">'+(node.visualType==="semi"?"SEMIACABADO":TYPE_LABELS[node.type]||node.type.toUpperCase())+'</span><strong>'+esc(node.label)+'</strong><small>'+esc(node.meta)+'</small></button>').join("")+'</div></div></div></section></div></section></div></div>';
  }

  function connectionId(type,source,target){return [type,source,target].join("|");}
  function parseConnectionId(id){const [type,source,target]=String(id||"").split("|");return {type,source,target};}
  function mapRelations(product){
    const rows=[],seen=new Set(),add=r=>{if(!seen.has(r.id)){seen.add(r.id);rows.push(r);}};
    const company=companyOf(product.companyId);
    add({id:connectionId("company-product",product.companyId,product.id),type:"company-product",icon:"◆",label:"Empresa proprietária",sourceLabel:company?.code||"Empresa",targetLabel:product.code,editable:false});
    (product.semiFinishedIds||[]).forEach(id=>{const semi=state.products.find(p=>p.id===id);if(semi)add({id:connectionId("product-semi",product.id,semi.id),type:"product-semi",icon:"◇",label:"Dependência de semiacabado",sourceLabel:product.code,targetLabel:semi.code,editable:true});});
    capacityOperations(product.id).sort((a,b)=>a.sequence-b.sequence).forEach(op=>{
      const resource=state.resources.find(r=>r.id===op.resourceId),operator=state.operators.find(o=>o.id===op.allocatedOperatorId);
      if(resource)add({id:connectionId("operation-resource",op.id,resource.id),type:"operation-resource",icon:"▣",label:"Recurso produtivo",sourceLabel:op.code,targetLabel:resource.code,editable:true});
      if(operator)add({id:connectionId("operation-operator",op.id,operator.id),type:"operation-operator",icon:"◎",label:"Responsável pela operação",sourceLabel:op.code,targetLabel:operator.name,editable:true});
    });
    return rows;
  }

  function connectionModal(relationId="",forcedType="operation-resource"){
    const current=relationId?parseConnectionId(relationId):{type:forcedType,source:"",target:""},type=current.type||forcedType;
    const product=visibleProducts().find(p=>p.id===ui.productId)||visibleProducts()[0],ops=capacityOperations(product.id).sort((a,b)=>a.sequence-b.sequence);
    const typeOptions=[["operation-resource","Operação → recurso produtivo"],["operation-operator","Operação → responsável"],["product-semi","Produto → semiacabado"]];
    let sourceLabel="Origem",targetLabel="Destino",sources=[],targets=[],extra="";
    if(type==="operation-resource"){sourceLabel="Operação";targetLabel="Recurso produtivo";sources=ops.map(o=>[o.id,o.code+" — "+o.name]);targets=visibleResources().map(r=>[r.id,r.code+" — "+r.name]);}
    if(type==="operation-operator"){sourceLabel="Operação";targetLabel="Responsável";sources=ops.map(o=>[o.id,o.code+" — "+o.name]);targets=visibleOperators().map(o=>[o.id,o.name+" — "+o.role]);}
    if(type==="product-semi"){sourceLabel="Produto principal";targetLabel="Semiacabado dependente";sources=[[product.id,product.code+" — "+product.name]];targets=manufacturingProducts().filter(p=>p.id!==product.id&&p.type==="Semiacabado"&&(ui.company==="all"||p.companyId===ui.company)).map(p=>[p.id,p.code+" — "+p.name]);}
    if(type==="operator-company"){
      sourceLabel="Funcionário";targetLabel="Empresa vinculada";sources=visibleOperators().map(o=>[o.id,o.name+" — "+o.role]);targets=operationalCompanies().map(c=>[c.id,c.code]);
      const operator=state.operators.find(o=>o.id===(current.source||sources[0]?.[0])),link=(operator?.links||[]).find(l=>l.companyId===(current.target||targets[0]?.[0]));
      extra='<div class="field-grid"><div class="field"><label>Setor do vínculo</label><input name="sector" value="'+esc(link?.sector||"A definir")+'" required></div><div class="field"><label>Minutos disponíveis</label><input name="minutes" type="number" min="0" value="'+Number(link?.minutes||state.settings.defaultMinutes)+'" required></div></div>';
    }
    const sourceValue=current.source||sources[0]?.[0]||"",targetValue=current.target||targets[0]?.[0]||"";
    openModal('<div class="connection-modal-head"><span class="exec-section-tag">MAPA DE INTERLIGAÇÕES</span><h2>'+(relationId?'Editar conexão':'Criar nova conexão')+'</h2><p>O vínculo será aplicado diretamente à estrutura produtiva oficial e registrado no histórico.</p></div><form data-connection-form><input type="hidden" name="oldId" value="'+esc(relationId)+'"><div class="field"><label>Tipo de relacionamento</label><select id="connection-type" name="type" '+(relationId?'disabled':'')+'>'+typeOptions.map(o=>'<option value="'+o[0]+'" '+(o[0]===type?'selected':'')+'>'+o[1]+'</option>').join("")+'</select>'+(relationId?'<input type="hidden" name="type" value="'+type+'">':'')+'</div><div class="connection-flow"><div class="field"><label>'+sourceLabel+'</label><select name="source" required>'+sources.map(o=>'<option value="'+o[0]+'" '+(o[0]===sourceValue?'selected':'')+'>'+esc(o[1])+'</option>').join("")+'</select></div><span>→</span><div class="field"><label>'+targetLabel+'</label><select name="target" required>'+targets.map(o=>'<option value="'+o[0]+'" '+(o[0]===targetValue?'selected':'')+'>'+esc(o[1])+'</option>').join("")+'</select></div></div>'+extra+'<div class="field"><label>Motivo da alteração</label><textarea name="reason" rows="2" placeholder="Descreva o motivo para manter a rastreabilidade"></textarea></div><div class="modal-actions"><button type="button" class="btn ghost" data-close-modal>Cancelar</button><button class="btn teal" type="submit">'+(relationId?'Salvar conexão':'Criar conexão')+'</button></div></form>');
  }

  function detachConnection(id){
    const rel=parseConnectionId(id);let before=null,summary="";
    if(rel.type==="product-semi"){const p=state.products.find(x=>x.id===rel.source);if(!p)return null;before=clone(p);p.semiFinishedIds=(p.semiFinishedIds||[]).filter(x=>x!==rel.target);summary="Dependência de semiacabado removida";}
    else if(rel.type==="operation-resource"){const op=state.operations.find(x=>x.id===rel.source);if(!op)return null;before=clone(op);if(op.resourceId===rel.target)op.resourceId="";summary="Vínculo entre operação e recurso removido";}
    else if(rel.type==="operation-operator"){const op=state.operations.find(x=>x.id===rel.source);if(!op)return null;before=clone(op);if(op.allocatedOperatorId===rel.target)op.allocatedOperatorId="";summary="Responsável da operação removido";}
    else if(rel.type==="operator-company"){const op=state.operators.find(x=>x.id===rel.source);if(!op)return null;before=clone(op);op.links=(op.links||[]).filter(l=>l.companyId!==rel.target);summary="Vínculo empresarial removido";}
    else return null;
    return {rel,before,summary};
  }

  function saveConnectionForm(form){
    const data=new FormData(form),type=data.get("type"),source=data.get("source"),target=data.get("target"),oldId=data.get("oldId"),before=[];
    if(!source||!target){toast("Selecione a origem e o destino da conexão.","error");return;}
    if(oldId){const detached=detachConnection(oldId);if(detached)before.push(detached.before);}
    let entity,summary="Conexão produtiva atualizada";
    if(type==="product-semi"){entity=state.products.find(p=>p.id===source);entity.semiFinishedIds=[...new Set([...(entity.semiFinishedIds||[]),target])];summary="Dependência de semiacabado atualizada";}
    if(type==="operation-resource"){entity=state.operations.find(o=>o.id===source);entity.resourceId=target;summary="Recurso produtivo vinculado à operação";}
    if(type==="operation-operator"){entity=state.operations.find(o=>o.id===source);entity.allocatedOperatorId=target;entity.enabledOperatorIds=[...new Set([...(entity.enabledOperatorIds||[]),target])];summary="Responsável vinculado à operação";}
    if(type==="operator-company"){entity=state.operators.find(o=>o.id===source);entity.links=entity.links||[];let link=entity.links.find(l=>l.companyId===target);if(!link){link={companyId:target};entity.links.push(link);}link.sector=data.get("sector")||"A definir";link.minutes=Number(data.get("minutes")||0);link.allocation=Math.round(link.minutes/Math.max(state.settings.defaultMinutes,1)*100);link.status="Ativo";summary="Vínculo empresarial do funcionário atualizado";}
    if(!entity){toast("A conexão não pôde ser aplicada.","error");return;}
    closeModal();persist(summary,{entityType:"connection",entityId:connectionId(type,source,target),action:oldId?"update":"create",before,after:clone(entity),reason:data.get("reason")});render();
  }

  function removeConnection(id){
    const rel=parseConnectionId(id),labels={"product-semi":"a dependência do semiacabado","operation-resource":"o vínculo com o recurso","operation-operator":"o responsável alocado","operator-company":"o vínculo empresarial"};
    if(!labels[rel.type]||!confirm("Remover "+labels[rel.type]+"? Esta alteração será registrada no histórico."))return;
    const detached=detachConnection(id);if(!detached)return;persist(detached.summary,{entityType:"connection",entityId:id,action:"delete",before:detached.before});render();
  }

  function renderCompanies() {
    const rows = operationalCompanies().map(c => { const products=manufacturingProducts().filter(p=>p.companyId===c.id),resources=state.resources.filter(r=>r.companyId===c.id&&activeResource(r)),ops=operationalOperators().filter(o=>(o.links||[]).some(l=>l.companyId===c.id&&l.status!=="Inativo")),mins=ops.reduce((s,o)=>s+(o.links.find(l=>l.companyId===c.id&&l.status!=="Inativo")?.minutes||0),0); return '<tr><td><div class="entity"><span class="entity-icon" style="background:'+c.color+'22;color:'+c.color+'">'+c.code[0]+'</span><span><strong>'+esc(c.code)+'</strong></span></div></td><td>'+statusBadge(c.status)+'</td><td>'+c.sectors.length+'</td><td>'+products.length+'</td><td>'+resources.length+'</td><td>'+ops.length+' <small class="muted">('+fmt(mins)+' min)</small></td><td><button class="btn ghost small" data-detail="company" data-id="'+c.id+'">Detalhes</button> <button class="btn secondary small" data-edit="company" data-id="'+c.id+'">Editar</button></td></tr>'; }).join("");
    return intro("Empresas do Grupo EAP", "VRA, FAM e ES operam sob uma identidade única, com dados e vínculos produtivos próprios.", '<button class="btn teal" data-add="company">＋ Adicionar empresa</button>') + '<div class="card"><div class="card-head"><div><h3>Estrutura multiempresa</h3><p>A EAP é o grupo corporativo e não aparece como empresa selecionável</p></div></div><div class="table-wrap"><table><thead><tr><th>Empresa</th><th>Status</th><th>Setores</th><th>Produtos</th><th>Recursos</th><th>Pessoas vinculadas</th><th>Ações</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
  }

  function entityHeader(type, label) { return '<div class="entity"><span class="entity-icon">'+ICONS[type]+'</span><span><strong>'+esc(label.split("|...")[0])+'</strong></span></div>'; }

  function lifecycleStatus(record){if(recordArchived(record))return "archived";if(["INATIVO","INATIVA"].includes(normalizedKey(record?.status))||record?.activeInAnalysis===false||record?.isOperational===false)return "inactive";return "active";}
  function lifecycleLabel(record){const status=lifecycleStatus(record);return status==="archived"?"Arquivado":status==="inactive"?"Inativo":"Ativo";}
  function recordManageButton(type,id,label="Gerenciar"){return '<button class="record-menu-button" data-action="record-menu" data-record-type="'+type+'" data-record-id="'+id+'" aria-label="Gerenciar registro" title="'+esc(label)+'">•••</button>';}
  const RECORD_LIFECYCLE={product:{collection:"products",label:"produto",active:"Ativo",inactive:"Inativo"},resource:{collection:"resources",label:"recurso",active:"Ativo",inactive:"Inativo"},operator:{collection:"operators",label:"operador",active:"Disponível",inactive:"Inativo"},operation:{collection:"operations",label:"operação",active:"Ativa",inactive:"Inativa"}};
  function recordByType(type,id){const config=RECORD_LIFECYCLE[type];return config&&(state[config.collection]||[]).find(item=>item.id===id);}
  function recordDependencyLabels(type,item){
    const rows=[];
    if(type==="product"){
      const routes=(state.routes||[]).filter(route=>route.productId===item.id),operations=(state.operations||[]).filter(operation=>operation.productId===item.id),children=(state.products||[]).filter(product=>(product.semiFinishedIds||[]).includes(item.id)),studies=(state.studies||[]).filter(study=>study.productId===item.id),scenarios=(state.scenarios||[]).filter(scenario=>scenario.productId===item.id||(scenario.productIds||[]).includes(item.id));
      if(routes.length)rows.push(routes.length+" roteiro(s)");if(operations.length)rows.push(operations.length+" operação(ões)");if(children.length)rows.push(children.length+" estrutura(s) dependente(s)");if(studies.length)rows.push(studies.length+" estudo(s)");if(scenarios.length)rows.push(scenarios.length+" cenário(s)");
    }else if(type==="resource"){
      const operations=(state.operations||[]).filter(operation=>operation.resourceId===item.id);if(operations.length)rows.push(operations.length+" operação(ões)");
    }else if(type==="operator"){
      const operations=(state.operations||[]).filter(operation=>operation.allocatedOperatorId===item.id||(operation.enabledOperatorIds||[]).includes(item.id)),skills=(state.skills||[]).filter(skill=>skill.operatorId===item.id);if(operations.length)rows.push(operations.length+" operação(ões)");if(skills.length)rows.push(skills.length+" avaliação(ões) de habilidade");
    }else if(type==="operation"){
      const skills=(state.skills||[]).filter(skill=>skill.operationId===item.id),routes=(state.routes||[]).filter(route=>(route.operationIds||[]).includes(item.id));if(routes.length)rows.push(routes.length+" roteiro(s)");if(skills.length)rows.push(skills.length+" avaliação(ões) de habilidade");
    }
    return rows;
  }
  function recordMenu(type,id){
    const config=RECORD_LIFECYCLE[type],item=recordByType(type,id);if(!config||!item)return;
    const status=lifecycleStatus(item),dependencies=recordDependencyLabels(type,item),actions=[];
    if(can("edit_records"))actions.push('<button class="record-action-item" data-edit="'+type+'" data-id="'+id+'"><span>✎</span><div><strong>Editar</strong><small>Alterar dados cadastrais</small></div></button>');
    if(status==="active"&&can("inactivate_records"))actions.push('<button class="record-action-item" data-action="record-lifecycle" data-record-action="inactivate" data-record-type="'+type+'" data-record-id="'+id+'"><span>◌</span><div><strong>Inativar</strong><small>Retirar do uso operacional</small></div></button>');
    if(status!=="archived"&&can("archive_records"))actions.push('<button class="record-action-item" data-action="record-lifecycle" data-record-action="archive" data-record-type="'+type+'" data-record-id="'+id+'"><span>▣</span><div><strong>Arquivar</strong><small>Ocultar preservando histórico</small></div></button>');
    if(status==="archived"&&can("restore_records"))actions.push('<button class="record-action-item" data-action="record-lifecycle" data-record-action="restore" data-record-type="'+type+'" data-record-id="'+id+'"><span>↶</span><div><strong>Restaurar</strong><small>Retornar ao estado anterior</small></div></button>');
    if(status==="inactive"&&can("reactivate_records"))actions.push('<button class="record-action-item" data-action="record-lifecycle" data-record-action="reactivate" data-record-type="'+type+'" data-record-id="'+id+'"><span>✓</span><div><strong>Reativar</strong><small>Voltar ao uso operacional</small></div></button>');
    if(can("delete_records"))actions.push('<button class="record-action-item danger" data-action="record-lifecycle" data-record-action="delete" data-record-type="'+type+'" data-record-id="'+id+'" '+(dependencies.length?'disabled':'')+'><span>⌫</span><div><strong>Excluir definitivamente</strong><small>'+(dependencies.length?'Bloqueado: possui vínculos':'Somente sem dependências')+'</small></div></button>');
    openModal('<div class="record-management"><span class="eyebrow">GESTÃO DO REGISTRO</span><h2>'+esc(item.code||item.name||config.label)+'</h2><p>'+esc(item.name||item.description||"")+'</p><div class="record-state-row"><span>Situação atual</span>'+statusBadge(lifecycleLabel(item))+'</div>'+(dependencies.length?'<div class="callout warn"><span>i</span><div><strong>Histórico e vínculos protegidos</strong><p>'+esc(dependencies.join(" · "))+'. A exclusão definitiva permanece bloqueada; use inativar ou arquivar.</p></div></div>':'')+'<div class="record-action-list">'+(actions.join('')||'<p class="muted">Seu perfil não possui ações administrativas liberadas para este registro.</p>')+'</div></div>');
  }
  function applyRecordLifecycle(type,id,action){
    const config=RECORD_LIFECYCLE[type],item=recordByType(type,id);if(!config||!item)return;const permissions={inactivate:"inactivate_records",archive:"archive_records",restore:"restore_records",reactivate:"reactivate_records",delete:"delete_records"},permission=permissions[action];if(!permission||!can(permission))return toast("Seu perfil não possui permissão para esta ação.","error");
    const before=clone(item),dependencies=recordDependencyLabels(type,item);
    if(action==="delete"){
      if(dependencies.length)return toast("Exclusão bloqueada porque o registro possui vínculos ou histórico.","error");
      if(!confirm("Excluir definitivamente este "+config.label+"? Esta ação não pode ser desfeita."))return;
      state[config.collection]=state[config.collection].filter(record=>record.id!==id);closeModal();persist(config.label+" excluído definitivamente.",{entityType:type,entityId:id,action:"delete",before});render();return;
    }
    if(action==="archive"){item.archivedPreviousStatus=item.status;item.archivedAt=new Date().toISOString();item.archivedBy=currentUser.email;item.activeInAnalysis=false;}
    if(action==="restore"){item.status=item.archivedPreviousStatus||config.active;delete item.archivedAt;delete item.archivedBy;delete item.archivedPreviousStatus;item.activeInAnalysis=!['Inativo','Inativa'].includes(item.status);}
    if(action==="inactivate"){item.status=config.inactive;item.activeInAnalysis=false;if(type==="operator")item.isOperational=false;}
    if(action==="reactivate"){item.status=config.active;item.activeInAnalysis=true;if(type==="operator")item.isOperational=true;}
    item.lifecycleManagedByEap=true;item.lifecycleUpdatedAt=new Date().toISOString();item.lifecycleUpdatedBy=currentUser.email;closeModal();persist(config.label+" "+({archive:"arquivado",restore:"restaurado",inactivate:"inativado",reactivate:"reativado"}[action])+".",{entityType:type,entityId:id,action,before,after:clone(item)});render();
  }

  function renderProducts() {
    const query=normalizedKey(ui.productQuery),catalog=productCatalogRecords().filter(scoped),counts={active:catalog.filter(item=>lifecycleStatus(item)==="active").length,inactive:catalog.filter(item=>lifecycleStatus(item)==="inactive").length,archived:catalog.filter(item=>lifecycleStatus(item)==="archived").length},all=ui.productLifecycle==="all"?catalog:catalog.filter(item=>lifecycleStatus(item)===ui.productLifecycle),products=all.filter(product=>!query||normalizedKey(product.code+" "+product.name+" "+product.family).includes(query)),page=products.slice(0,100),selected=manufacturingProducts().find(product=>product.id===ui.productId)||manufacturingProducts()[0];
    const review=state.products.filter(product=>product.manufacturingEligibility==="Revisão").length,lifecycleFilters='<div class="operator-status-filter" role="group" aria-label="Situação dos produtos"><button class="btn '+(ui.productLifecycle==="active"?'teal':'ghost')+' small" data-product-lifecycle="active">Ativos · '+fmt(counts.active)+'</button><button class="btn '+(ui.productLifecycle==="inactive"?'teal':'ghost')+' small" data-product-lifecycle="inactive">Inativos · '+fmt(counts.inactive)+'</button><button class="btn '+(ui.productLifecycle==="archived"?'teal':'ghost')+' small" data-product-lifecycle="archived">Arquivados · '+fmt(counts.archived)+'</button><button class="btn '+(ui.productLifecycle==="all"?'teal':'ghost')+' small" data-product-lifecycle="all">Todos · '+fmt(catalog.length)+'</button></div>';
    const viewTabs='<nav class="product-view-tabs" aria-label="Visualização de produtos"><button class="'+(ui.productView==="list"?'active':'')+'" data-product-view="list">Todos os produtos</button><button class="'+(ui.productView==="tree"?'active':'')+'" data-product-view="tree" '+(selected?'':'disabled')+'>Árvore resumida</button></nav>';
    const toolbar=lifecycleFilters+'<div class="filters operation-filters"><label><span>Pesquisar produto</span><input id="product-search" value="'+esc(ui.productQuery)+'" placeholder="Código, descrição ou família"></label><span>'+fmt(products.length)+' de '+fmt(all.length)+' produtos nesta situação</span></div>';
    const list='<section class="card product-catalog-card"><div class="card-head"><div><h3>Portfólio produtivo</h3><p>Consulte e administre os dados essenciais sem abrir cada cadastro.</p></div></div><div class="table-wrap"><table><thead><tr><th>Produto</th><th>Classificação</th><th>Empresa</th><th>Família</th><th>Quantidade planejada</th><th>Roteiro relacionado</th><th>Situação</th><th>Ações</th></tr></thead><tbody>'+page.map(p=>{const routes=(state.routes||[]).filter(route=>route.productId===p.id),activeRoutes=routes.filter(route=>route.status!=="Inativo"),isSelected=p.id===selected?.id,planned=planningQuantity(p);return '<tr class="lifecycle-'+lifecycleStatus(p)+' '+(isSelected?'is-selected':'')+'"><td><button class="product-row-select" data-product-select="'+p.id+'" aria-label="Selecionar '+esc(p.code)+'"><span class="entity-icon">◈</span><span><strong class="product-code">'+esc(p.code)+'</strong><small class="product-description">'+esc(p.name)+'</small></span></button></td><td>'+statusBadge(p.type)+'</td><td>'+esc(companyOf(p.companyId)?.code||"—")+'</td><td>'+esc(p.family||"Não informada")+'</td><td><div class="product-plan-summary"><strong>'+(planned.planned?fmt(planned.planned)+' '+esc(p.unit||'un.'):'Não informada')+'</strong><small>'+esc(planned.sourceLabel)+'</small></div></td><td><div class="product-route-summary"><strong>'+fmt(activeRoutes.length)+' ativo(s)</strong><small>'+esc(activeRoutes[0]?.name||"Sem roteiro ativo")+'</small></div></td><td>'+statusBadge(lifecycleLabel(p))+'</td><td><div class="record-actions"><button class="btn ghost small" data-detail="product" data-id="'+p.id+'">Detalhes</button><button class="btn secondary small" data-product-tree="'+p.id+'">Árvore resumida</button>'+recordManageButton("product",p.id)+'</div></td></tr>';}).join("")+'</tbody></table></div>'+(page.length?'':'<div class="empty"><strong>Nenhum produto nesta situação.</strong></div>')+'</section>';
    const tree='<section class="card product-tree-view"><div class="product-tree-head"><button class="btn ghost" data-product-view="list">← Voltar à listagem</button><div><span>ÁRVORE RESUMIDA INDIVIDUAL</span><h3>'+esc(selected?selected.code+' — '+selected.name:'Nenhum produto selecionado')+'</h3><p>Produto, dependências, roteiro oficial, operações e recursos correspondentes.</p></div><button class="btn secondary" data-detail="product" data-id="'+esc(selected?.id||'')+'" '+(selected?'':'disabled')+'>Abrir cadastro</button></div><div class="tree product-tree-complete">'+productTree(selected)+'</div></section>';
    return intro("Produtos acabados e semiacabados", "Consulte o portfólio completo e abra a árvore apenas do produto selecionado.", '<button class="btn secondary" data-action="review-products">Revisar '+fmt(review)+' pendência(s)</button><button class="btn teal" data-add="product">＋ Novo produto</button>')+companyFilters()+'<div class="callout"><span>✓</span><div><strong>Critério produtivo aplicado em todo o EAP</strong><p>'+fmt(manufacturingProducts().length)+' produtos elegíveis. Matérias-primas, insumos e itens sem processo próprio permanecem preservados no banco, mas fora das análises.</p></div></div>'+viewTabs+toolbar+(ui.productView==="tree"?tree:list);
  }

  function productTree(product) {
    if(!product)return '<div class="empty"><strong>Selecione um produto para visualizar sua árvore.</strong></div>';
    const route=activeRoutesFor(product.id).find(item=>item.isCapacityRoute)||activeRoutesFor(product.id)[0],operations=capacityOperations(product.id).sort((a,b)=>a.sequence-b.sequence),planned=planningQuantity(product);
    let html='<div class="tree-row level-0"><span class="entity-icon">◈</span><span><strong>'+esc(product.code+' — '+product.name)+'</strong><small>'+esc(product.type)+' · '+esc(route?.name||"Sem roteiro ativo")+' · planejado: '+(planned.planned?fmt(planned.planned)+' '+esc(product.unit||'un.'):'não informado')+'</small></span></div>';
    (product.semiFinishedIds||[]).forEach(id=>{const semi=manufacturingProducts().find(p=>p.id===id);if(!semi)return;html+='<div class="tree-row level-1 tree-dependency"><span class="branch"></span><span><strong>'+esc(semi.code+' — '+semi.name)+'</strong><small>Componente / semiacabado relacionado</small></span></div>';capacityOperations(semi.id).sort((a,b)=>a.sequence-b.sequence).forEach(o=>{const r=state.resources.find(x=>x.id===o.resourceId);html+='<div class="tree-row level-2"><span class="branch"></span><span><strong>'+esc(simulatorOperationName(o))+'</strong><small>Etapa '+fmt(o.sequence)+' · '+fmt(o.seconds,1)+' s/un. · '+esc(r?r.name+' — '+resourceOfficialDescription(r):"Recurso pendente")+'</small></span></div>';});});
    operations.forEach(o=>{const r=state.resources.find(x=>x.id===o.resourceId);html+='<div class="tree-row level-1"><span class="branch"></span><span><strong>'+esc(simulatorOperationName(o))+'</strong><small>Etapa '+fmt(o.sequence)+' · '+fmt(o.seconds,1)+' s/un. · '+esc(r?r.name+' — '+resourceOfficialDescription(r):"Recurso pendente")+'</small></span></div>';});
    return html+(operations.length?'':'<div class="empty"><strong>Nenhuma operação válida no roteiro ativo.</strong></div>');
  }

  function renderResources() {
    const resources=visibleResources(),pending=resources.filter(resource=>resourceDescriptionStatus(resource)==="Pendente de validação").length;
    return intro("Recursos produtivos", "Nomes, descrições e vínculos produtivos consolidados para consulta operacional.", '<button class="btn teal" data-add="resource">＋ Novo recurso</button>')+companyFilters()+'<div class="kpi-grid">'+[['Recursos ativos',resources.filter(r=>r.status==='Ativo').length,'operacionais',''],['A validar',pending,'sem operação ou descrição confirmada',pending?'warning':''],['Eficiência média',pct(resources.reduce((s,r)=>s+r.efficiency,0)/(resources.length||1)),'capacidade real','blue'],['Equipamentos',resources.reduce((s,r)=>s+Number(r.quantity),0),'unidades cadastradas','']].map(k=>'<div class="kpi '+k[3]+'"><span class="label">'+k[0]+'</span><strong>'+k[1]+'</strong><small>'+k[2]+'</small></div>').join('')+'</div><div class="card"><div class="table-wrap"><table><thead><tr><th>Recurso oficial e descrição</th><th>Empresa</th><th>Centro de trabalho</th><th>Operações vinculadas</th><th>Tipo</th><th>Disponível</th><th>Eficiência</th><th>Status</th><th>Ações</th></tr></thead><tbody>'+resources.map(r=>'<tr><td><div class="entity resource-identity"><span class="entity-icon">▣</span><span><strong>'+esc(r.name||"Recurso sem nome")+'</strong><small class="resource-description">'+esc(resourceOfficialDescription(r))+'</small></span></div></td><td>'+esc(companyOf(r.companyId)?.code)+'</td><td><strong>'+esc(resourceCenterName(r))+'</strong><br><small>'+esc(r.line||"Produção")+'</small></td><td><span class="resource-use">'+esc(resourceOperationalUse(r))+'</span></td><td>'+esc(r.type)+'</td><td>'+r.availableMinutes+' min/dia</td><td>'+utilization(r.efficiency)+'</td><td>'+statusBadge(r.status)+'</td><td><div class="record-actions"><button class="btn ghost small" data-detail="resource" data-id="'+r.id+'">Abrir</button>'+recordManageButton("resource",r.id)+'</div></td></tr>').join('')+'</tbody></table></div></div>';
  }

  function renderOperators() {
    const all=managedOperators(),active=all.filter(operator=>operator.isOperational===true),inactive=all.filter(operator=>operator.isOperational!==true),operators=(ui.operatorStatus==="inactive"?inactive:ui.operatorStatus==="all"?all:active).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
    const policy=state.integrations?.operatorPolicy||{};
    const validIds=new Set((state.operators||[]).map(operator=>operator.id)),selected=new Set((ui.operatorSelectedIds||[]).filter(id=>validIds.has(id))),selectedVisible=operators.filter(operator=>selected.has(operator.id)),allVisibleSelected=operators.length>0&&selectedVisible.length===operators.length;
    ui.operatorSelectedIds=[...selected];
    const statusFilters='<div class="operator-status-filter" role="group" aria-label="Situação dos operadores"><button class="btn '+(ui.operatorStatus==="active"?'teal':'ghost')+' small" data-operator-filter="active">Ativos · '+fmt(active.length)+'</button><button class="btn '+(ui.operatorStatus==="inactive"?'teal':'ghost')+' small" data-operator-filter="inactive">Inativos · '+fmt(inactive.length)+'</button><button class="btn '+(ui.operatorStatus==="all"?'teal':'ghost')+' small" data-operator-filter="all">Todos · '+fmt(all.length)+'</button></div>';
    const permissionButton=(action,permission,label,tone='secondary')=>'<button class="btn '+tone+' small" data-action="operator-bulk-'+action+'" '+(can(permission)?'':'disabled title="Permissão não liberada para este usuário"')+'>'+label+'</button>';
    const bulkToolbar='<div class="operator-bulk-toolbar '+(selected.size?'has-selection':'')+'" id="operator-bulk-toolbar"><div><strong><span class="operator-bulk-count">'+fmt(selected.size)+'</span> operador(es) selecionado(s)</strong><small>As ações respeitam permissões, vínculos e histórico.</small></div><div class="actions">'+permissionButton('inactivate','inactivate_records','Inativar')+permissionButton('reactivate','reactivate_records','Reativar','teal')+permissionButton('delete','delete_records','Excluir','danger')+'<button class="btn ghost small" data-action="operator-bulk-clear" '+(selected.size?'':'disabled')+'>Limpar seleção</button></div></div>';
    return intro("Operadores", "Base operacional padronizada exclusivamente para ES, VRA e FAM.", '<button class="btn teal" data-add="operator">＋ Novo operador</button>')+companyFilters()+'<div class="callout"><span>◎</span><div><strong>Inativação reversível e histórico preservado</strong><p>'+fmt(policy.activeOperators||active.length)+' operadores ativos. Inativar retira o colaborador de alocações futuras, sem apagar habilidades, registros ou vínculos históricos.</p></div></div>'+statusFilters+bulkToolbar+'<div class="card operator-list-card"><div class="table-wrap"><table><thead><tr><th class="operator-select-column"><label class="operator-select-all"><input id="operator-select-all" type="checkbox" '+(allVisibleSelected?'checked':'')+' aria-label="Selecionar todos os operadores exibidos"><span>Todos</span></label></th><th>Operador</th><th>Classificação</th><th>Empresas vinculadas</th><th>Distribuição diária</th><th>Habilidades</th><th>Status</th><th>Ações</th></tr></thead><tbody>'+operators.map(o=>{const isActive=o.isOperational===true,operatorName=String(o.name||"Operador sem nome").trim(),registration=String(o.code||"—").trim(),links=(o.links||[]).filter(l=>["es","vra","fam"].includes(String(l.companyId||"").toLowerCase())),activeLinks=links.filter(l=>l.operational!==false&&l.status!=="Inativo"),total=activeLinks.reduce((s,l)=>s+Number(l.minutes||0),0),over=total>state.settings.defaultMinutes,isSelected=selected.has(o.id);return '<tr class="'+(isActive?'':'is-inactive')+' '+(isSelected?'is-selected':'')+'"><td class="operator-select-cell"><input type="checkbox" data-operator-select="'+o.id+'" '+(isSelected?'checked':'')+' aria-label="Selecionar '+esc(operatorName)+'"></td><td><div class="entity operator-identity"><span class="entity-icon operator-registration" title="Número '+esc(registration)+'">'+esc(registration)+'</span><span><strong class="operator-name">'+esc(operatorName)+'</strong></span></div></td><td><strong>OPERADOR</strong><br><small>'+esc(o.shift)+'</small></td><td>'+links.map(l=>'<span class="badge info">'+esc(companyOf(l.companyId)?.code)+'</span>').join(' ')+'</td><td><strong class="'+(over?'text-red':'')+'">'+(isActive?total+' / '+state.settings.defaultMinutes+' min':'Fora da escala ativa')+'</strong>'+(isActive?'<div class="progress '+(over?'bad':'')+'"><span style="width:'+Math.min(total/state.settings.defaultMinutes*100,100)+'%"></span></div>':'')+'</td><td>'+state.skills.filter(s=>s.operatorId===o.id&&s.level>=2).length+' operações</td><td>'+statusBadge(isActive?(o.status||"Ativo"):"Inativo")+'</td><td><button class="btn ghost small" data-detail="operator" data-id="'+o.id+'">Perfil</button> <button class="btn secondary small" data-edit="operator" data-id="'+o.id+'">Editar</button> <button class="btn '+(isActive?'danger':'teal')+' small" data-operator-toggle="'+o.id+'">'+(isActive?'Inativar':'Reativar')+'</button></td></tr>';}).join('')+'</tbody></table></div>'+(operators.length?'':'<div class="empty"><strong>Nenhum operador nesta situação.</strong></div>')+'</div>';
  }

  function syncOperatorSelectionUi(){
    const selected=new Set(ui.operatorSelectedIds||[]),checkboxes=$$('[data-operator-select]',$('#workspace'));
    checkboxes.forEach(input=>{input.checked=selected.has(input.dataset.operatorSelect);input.closest('tr')?.classList.toggle('is-selected',input.checked);});
    const visible=checkboxes.filter(input=>input.closest('tr')?.style.display!=="none"),selectedVisible=visible.filter(input=>input.checked),selectAll=$("#operator-select-all"),toolbar=$("#operator-bulk-toolbar");
    if(selectAll){selectAll.checked=visible.length>0&&selectedVisible.length===visible.length;selectAll.indeterminate=selectedVisible.length>0&&selectedVisible.length<visible.length;}
    toolbar?.classList.toggle("has-selection",selected.size>0);const count=toolbar&&$(".operator-bulk-count",toolbar);if(count)count.textContent=fmt(selected.size);const clear=toolbar&&$('[data-action="operator-bulk-clear"]',toolbar);if(clear)clear.disabled=!selected.size;
  }

  function renderOperations() {
    const ops=visibleOperations().sort((a,b)=>nameOf(state.products,a.productId).localeCompare(nameOf(state.products,b.productId))||a.sequence-b.sequence);
    return intro("Operações", "Tempos, sequências, recursos e alocações que alimentam o motor de capacidade.", '<button class="btn teal" data-add="operation">＋ Nova operação</button>')+companyFilters()+'<div class="card"><div class="table-wrap"><table><thead><tr><th>Seq.</th><th>Operação</th><th>Produto</th><th>Recurso</th><th>Ciclo</th><th>Capacidade isolada</th><th>Habilitados</th><th>Alocado</th><th>Status</th><th>Ações</th></tr></thead><tbody>'+ops.map(o=>{const p=state.products.find(x=>x.id===o.productId),r=state.resources.find(x=>x.id===o.resourceId),avail=(r?.availableMinutes||0)*60,cap=o.seconds?Math.floor(avail/o.seconds):0;return '<tr><td><button class="btn ghost small" data-move-operation="up" data-id="'+o.id+'">↑</button> <strong>'+o.sequence+'</strong> <button class="btn ghost small" data-move-operation="down" data-id="'+o.id+'">↓</button></td><td><strong>'+esc(o.code)+'</strong><br><small>'+esc(o.name)+'</small></td><td>'+esc(p?.code)+'</td><td>'+esc(r?.name||'Sem recurso')+'</td><td><strong>'+fmt(o.seconds,1)+' s</strong></td><td>'+(o.seconds?fmt(cap)+' un./dia':'—')+'</td><td>'+o.enabledOperatorIds.length+'</td><td>'+esc(nameOf(state.operators,o.allocatedOperatorId))+'</td><td>'+statusBadge(o.status)+'</td><td><button class="btn secondary small" data-edit="operation" data-id="'+o.id+'">Editar</button> <button class="btn danger small" data-delete="operation" data-id="'+o.id+'">Excluir</button></td></tr>';}).join('')+'</tbody></table></div></div>';
  }

  function renderSkills() {
    const matrixArchived=managedOperators().filter(operator=>operator.skillMatrixArchived===true).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
    const products=visibleProducts().filter(product=>capacityOperations(product.id).length),product=products.find(item=>item.id===ui.productId)||products[0];
    if(!product)return intro("Matriz de habilidades","Avaliações individualizadas por produto, operação e operador.")+'<div class="empty card"><strong>Nenhum produto com roteiro operacional válido no escopo.</strong></div>';
    ui.productId=product.id;
    const operations=capacityOperations(product.id),operation=operations.find(item=>item.id===ui.skillOperationId)||operations[0];
    ui.skillOperationId=operation?.id||null;
    const operators=visibleOperators().filter(operator=>operator.skillMatrixArchived!==true),operationSkills=(state.skills||[]).filter(skill=>skill.operationId===operation?.id),skillByOperator=new Map(operationSkills.map(skill=>[skill.operatorId,skill]));
    const evaluated=operators.filter(operator=>skillByOperator.has(operator.id)).length,qualified=operators.filter(operator=>Number(skillByOperator.get(operator.id)?.level||0)>=2).length,advanced=operators.filter(operator=>Number(skillByOperator.get(operator.id)?.level||0)>=4).length,pending=Math.max(0,operators.length-evaluated);
    const resource=state.resources.find(item=>item.id===operation?.resourceId),center=(state.workCenters||[]).find(item=>item.id===operation?.workCenterId),editable=can("manage_operations");
    const sortedOperators=[...operators].sort((first,second)=>Number(skillByOperator.get(second.id)?.level||0)-Number(skillByOperator.get(first.id)?.level||0)||first.name.localeCompare(second.name,"pt-BR"));
    const operationNavigator=operations.map(item=>{const skills=(state.skills||[]).filter(skill=>skill.operationId===item.id),coverage=skills.filter(skill=>Number(skill.level||0)>=2).length;return '<button class="skill-operation-card '+(item.id===operation.id?'active':'')+'" data-skill-operation-select="'+item.id+'" aria-pressed="'+(item.id===operation.id)+'"><span>ETAPA '+String(operationSequenceValue(item)).padStart(2,"0")+'</span><strong>'+esc(simulatorOperationName(item))+'</strong><small>'+fmt(coverage)+' operador(es) habilitado(s)</small></button>';}).join('');
    const levelLegend=LEVELS.slice(1).map((label,index)=>'<span class="skill-level-legend l'+(index+1)+'"><b>'+(index+1)+'</b><span><strong>'+esc(label)+'</strong><small>'+esc(SKILL_LEVEL_DETAILS[index+1])+'</small></span></span>').join('');
    const rows=sortedOperators.map(operator=>{const skill=skillByOperator.get(operator.id),level=Number(skill?.level||0),operatorName=String(operator.name||"Operador sem nome").trim(),registration=String(operator.code||"—").trim(),links=(operator.links||[]).filter(link=>isOperationalCompany(link.companyId)&&link.status!=="Inativo"),updated=skill?.evaluatedAt||skill?.updatedAt;return '<tr><td><div class="matrix-operator-cell"><span class="skill-operator-avatar operator-registration" title="Número '+esc(registration)+'">'+esc(registration)+'</span><span class="matrix-operator-identity"><strong>'+esc(operatorName)+'</strong><small><b>'+esc(links.map(link=>companyOf(link.companyId)?.code).filter(Boolean).join(" / ")||"Empresa não definida")+'</b></small></span><button class="skill-archive-button" data-action="skill-operator-menu" data-operator-id="'+operator.id+'" title="Opções do operador" aria-label="Opções de '+esc(operatorName)+'">⚙</button></div></td><td><div class="skill-level-picker" role="group" aria-label="Avaliar '+esc(operatorName)+' em '+esc(operation.name)+'">'+LEVELS.slice(1).map((label,index)=>{const value=index+1;return '<button class="skill-level-button l'+value+' '+(level===value?'active':'')+'" data-skill-level="'+value+'" data-skill-operator="'+operator.id+'" data-skill-operation="'+operation.id+'" aria-pressed="'+(level===value)+'" title="'+value+' · '+esc(label)+' — '+esc(SKILL_LEVEL_DETAILS[value])+'" '+(editable?'':'disabled')+'><b>'+value+'</b><span>'+esc(label)+'</span></button>';}).join('')+'<button class="skill-clear-button" data-skill-level="0" data-skill-operator="'+operator.id+'" data-skill-operation="'+operation.id+'" title="Remover avaliação" '+(editable||!skill?'':'disabled')+'>Limpar</button></div></td><td><span class="skill-current l'+level+'"><b>'+(level||'—')+'</b><span><strong>'+esc(LEVELS[level])+'</strong><small>'+esc(SKILL_LEVEL_DETAILS[level])+'</small></span></span></td><td>'+(updated?'<span class="skill-updated"><strong>'+new Date(updated).toLocaleDateString("pt-BR")+'</strong><small>'+esc(skill.evaluatedBy||"Registro existente")+'</small></span>':'<span class="unknown-value">Pendente de avaliação</span>')+'</td></tr>';}).join('');
    return intro("Matriz de habilidades", "Avaliação confiável na relação Produto → Operação → Operador, integrada ao planejamento e às simulações.", '<select class="btn secondary" id="skill-product">'+products.slice(0,1000).map(item=>'<option value="'+item.id+'" '+(item.id===product.id?'selected':'')+'>'+esc(item.code+" — "+item.name)+'</option>').join('')+'</select><button class="btn ghost" data-action="skill-archived">Arquivados · '+fmt(matrixArchived.length)+'</button><button class="btn secondary" data-action="training-simulator">Simular treinamento</button><button class="btn teal" data-action="export-skills">Exportar matriz</button>')+'<section class="skill-product-context card"><div><span>PRODUTO SELECIONADO</span><h3>'+esc(product.code+' · '+product.name)+'</h3><p>'+fmt(operations.length)+' operações do roteiro oficial disponíveis para avaliação individual.</p></div>'+statusBadge(product.status)+'</section><section class="skill-operation-strip" aria-label="Operações do produto">'+operationNavigator+'</section><div class="kpi-grid skill-kpis"><div class="kpi blue"><span class="label">Avaliados</span><strong>'+evaluated+'</strong><small>de '+fmt(operators.length)+' operadores</small></div><div class="kpi"><span class="label">Habilitados</span><strong>'+qualified+'</strong><small>nível Básico ou superior</small></div><div class="kpi"><span class="label">Avançados</span><strong>'+advanced+'</strong><small>níveis 4 e 5</small></div><div class="kpi warning"><span class="label">Pendentes</span><strong>'+pending+'</strong><small>sem preenchimento automático</small></div></div><section class="skill-operation-focus card"><div class="skill-operation-head"><div><span>OPERAÇÃO EM AVALIAÇÃO · ETAPA '+String(operationSequenceValue(operation)).padStart(2,"0")+'</span><h2>'+esc(simulatorOperationName(operation))+'</h2><p>'+esc(resource?.name||"Recurso não vinculado")+' · '+esc(center?.name||"Centro de trabalho não vinculado")+' · '+duration(operation.seconds)+'</p></div><div class="skill-focus-status"><strong>'+advanced+'</strong><small>operador(es) com domínio avançado</small></div></div><div class="skill-scale-legend">'+levelLegend+'</div></section><section class="card skill-assessment-card"><div class="card-head"><div><h3>Avaliação dos operadores</h3><p>Selecione diretamente o nível desejado. A alteração é salva no D1 e refletida nos demais módulos.</p></div>'+(editable?'<span class="badge good">Edição autorizada</span>':'<span class="badge warn">Somente consulta</span>')+'</div><div class="table-wrap skill-assessment-table"><table><thead><tr><th>Operador</th><th>Avaliação 1–5</th><th>Nível atual</th><th>Última avaliação</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>';
  }

  function renderStudies() {
    const query=normalizedKey(ui.studyQuery),products=visibleProducts().filter(product=>!query||normalizedKey(product.code+" "+product.name).includes(query));
    const product=products.find(item=>item.id===ui.productId)||products[0]||visibleProducts()[0];
    if(!product)return intro("Estudos de capacidade","Casos separados, cenários e evidências por produto.")+'<div class="empty card"><strong>Nenhum produto elegível no escopo.</strong></div>';
    ui.productId=product.id;
    const readiness=productReadiness(product),capacity=productCapacity(product),studies=(state.studies||[]).filter(item=>item.productId===product.id),selected=studies.find(item=>item.id===ui.studyId)||studies[0];
    if(selected)ui.studyId=selected.id;
    const tabs=[["overview","Visão geral"],["route","Roteiro"],["capacity","Capacidade"],["scenarios","Cenários"],["history","Histórico"]];
    let body="";
    if(ui.studyTab==="route") {const routes=[...readiness.routes].sort((a,b)=>Number(Boolean(b.isCapacityRoute))-Number(Boolean(a.isCapacityRoute))||String(a.name||"").localeCompare(String(b.name||""),"pt-BR",{numeric:true,sensitivity:"base"}));body='<section class="study-route-intro card"><div><span class="eyebrow">ORDEM OFICIAL DO SISTEMA</span><h3>Roteiros e sequência produtiva</h3><p>O roteiro operacional aparece primeiro e aberto. As etapas seguem rigorosamente a sequência cadastrada no sistema; roteiros alternativos ficam disponíveis para conferência.</p></div><div><strong>'+fmt(routes.length)+'</strong><span>roteiro(s) ativo(s)</span></div></section><div class="study-route-stack">'+(routes.map(route=>{const operations=orderedRouteOperations(route.id);return '<details class="study-route-card card '+(route.isCapacityRoute?'official':'alternative')+'" '+(route.isCapacityRoute?'open':'')+'><summary><div><span>'+(route.isCapacityRoute?'ROTEIRO OPERACIONAL OFICIAL':'ROTEIRO ALTERNATIVO')+'</span><strong>'+esc(route.name)+'</strong><small>'+fmt(operations.length)+' etapa(s) em ordem de execução</small></div><div>'+statusBadge(route.status)+'<b aria-hidden="true">⌄</b></div></summary><div class="table-wrap study-route-table" data-no-tools><table><thead><tr><th>Etapa</th><th>Operação do roteiro</th><th>Ciclo</th><th>Recurso</th><th>Centro de trabalho</th><th>Operadores</th><th>Situação</th></tr></thead><tbody>'+operations.map(operation=>{const resource=state.resources.find(item=>item.id===operation.resourceId),center=(state.workCenters||[]).find(item=>item.id===operation.workCenterId),valid=Number(operation.seconds)>0&&resource&&center;return '<tr><td><span class="study-step">'+String(operationSequenceValue(operation)).padStart(2,"0")+'</span></td><td><strong class="operation-primary">'+esc(String(operation.name||"Operação sem nome").trim())+'</strong></td><td>'+(operation.seconds?duration(operation.seconds):unknownValue())+'</td><td>'+esc(resource?.name||"Não vinculado")+'</td><td>'+esc(center?.name||"Não vinculado")+'</td><td>'+operationOperatorIds(operation).length+'</td><td>'+statusBadge(valid?"Ativo":"Tempo a validar")+'</td></tr>';}).join("")+'</tbody></table></div></details>';}).join("")||'<div class="empty card"><strong>Nenhum roteiro ativo encontrado.</strong></div>')+'</div>';}
    else if(ui.studyTab==="capacity") body='<div class="study-cards"><article class="card study-card"><span>CAPACIDADE TEÓRICA</span><strong>'+fmt(capacity.theoretical)+'</strong><small>unidades por dia</small></article><article class="card study-card"><span>DEMANDA DIÁRIA</span><strong>'+(capacity.demand?fmt(capacity.demand):"—")+'</strong><small>'+(capacity.demand?"unidades planejadas":"não informada")+'</small></article><article class="card study-card"><span>ATENDIMENTO</span><strong>'+(capacity.demand?pct(capacity.attendance):"—")+'</strong><small>'+(capacity.demand?"capacidade ÷ demanda":"não calculado")+'</small></article></div><section class="card" style="margin-top:12px"><div class="card-head"><div><h3>Memória técnica</h3><p>Resultado calculado somente com operações, recursos e vínculos válidos.</p></div><button class="btn secondary small" data-detail="capacity" data-id="'+product.id+'">Abrir fórmula</button></div><div class="card-body"><div class="mini-stat"><span>Restrição principal</span><strong>'+esc(capacity.bottleneck?.name||"Dados insuficientes")+'</strong></div><div class="mini-stat"><span>Eficiência aplicada</span><strong>'+pct(capacity.efficiency)+'</strong></div><div class="mini-stat"><span>Operações incompletas</span><strong>'+fmt(capacity.incomplete.length)+'</strong></div><div class="mini-stat"><span>Saldo</span><strong>'+(capacity.demand?(capacity.difference>=0?"+":"")+fmt(capacity.difference)+" un.":"Não calculado")+'</strong></div></div></section>';
    else if(ui.studyTab==="scenarios") {const scenarios=state.scenarios.filter(item=>item.productId===product.id);body='<section class="card"><div class="card-head"><div><h3>Cenários vinculados ao produto</h3><p>Hipóteses isoladas, sem alteração do roteiro oficial.</p></div><button class="btn teal small" data-action="new-scenario">Novo cenário</button></div><div class="scenario-board">'+(scenarios.map(scenario=>{const result=scenarioResult(scenario);return '<button class="scenario" data-select-scenario="'+scenario.id+'" data-view="simulator"><div class="scenario-head"><strong>'+esc(scenario.name)+'</strong>'+statusBadge(scenario.status)+'</div><div class="scenario-body"><div class="mini-stat"><span>Capacidade</span><strong>'+fmt(result.theoretical)+'</strong></div><div class="mini-stat"><span>Atendimento</span><strong>'+(result.demand?pct(result.attendance):"N/I")+'</strong></div></div></button>';}).join("")||'<div class="empty">Nenhum cenário criado.</div>')+'</div></section>';}
    else if(ui.studyTab==="history") {const rows=(audit||[]).filter(item=>item.entity_id===product.id||studies.some(study=>study.id===item.entity_id)).slice(0,30);body='<section class="card"><div class="card-head"><div><h3>Rastreabilidade do estudo</h3><p>Alterações relacionadas ao produto e aos casos salvos.</p></div></div><div class="timeline">'+(rows.map(item=>'<div class="timeline-item"><time>'+new Date(item.created_at).toLocaleString("pt-BR")+'</time><span class="timeline-dot"></span><div class="timeline-content"><strong>'+esc(item.summary)+'</strong><p>'+esc(item.actor_email||"Sistema")+'</p></div></div>').join("")||'<div class="empty">Nenhum evento específico registrado.</div>')+'</div></section>';}
    else body='<div class="readiness-grid">'+readiness.checks.map(check=>'<article class="readiness-check '+(check[1]?"":"warn")+'"><i>'+(check[1]?"✓":"!")+'</i><div><strong>'+esc(check[0])+'</strong><small>'+esc(check[2])+'</small>'+(!check[1]&&check[3]?'<em>'+esc(check[3])+'</em>':'')+'</div></article>').join("")+'</div><section class="card" style="margin-top:14px"><div class="card-head"><div><h3>Casos salvos</h3><p>Separe objetivos, demandas e decisões sem misturar análises.</p></div><button class="btn teal small" data-action="new-study">＋ Novo estudo</button></div><div class="table-wrap"><table><thead><tr><th>Estudo</th><th>Objetivo</th><th>Período</th><th>Demanda</th><th>Status</th><th>Atualização</th></tr></thead><tbody>'+(studies.map(study=>'<tr><td><button class="btn ghost small" data-study-select="'+study.id+'"><strong>'+esc(study.name)+'</strong></button></td><td>'+esc(study.objective||"Não informado")+'</td><td>'+esc(study.period||"Diário")+'</td><td>'+(Number(study.demand)>0?fmt(study.demand):unknownValue("Pendente"))+'</td><td>'+statusBadge(study.status||"Rascunho")+'</td><td>'+new Date(study.updatedAt||study.createdAt).toLocaleString("pt-BR")+'</td></tr>').join("")||'<tr><td colspan="6"><div class="empty">Nenhum caso salvo para este produto.</div></td></tr>')+'</tbody></table></div></section>';
    return intro("Estudos de capacidade","Workspace para preparar, comparar e documentar análises por produto.",'<button class="btn secondary" data-view="simulator">Abrir simulador</button><button class="btn teal" data-action="new-study">＋ Novo estudo</button>')+dataTrustPanel()+'<div class="study-layout"><aside class="card study-catalog"><div class="study-catalog-head"><h3>Produtos fabricados</h3><span>'+fmt(products.length)+' disponível(is)</span><input id="study-search" value="'+esc(ui.studyQuery)+'" placeholder="Código ou nome"></div><div class="study-product-list">'+products.map(item=>{const r=productReadiness(item);return '<button class="study-product '+(item.id===product.id?"active":"")+'" data-study-product="'+item.id+'"><strong>'+esc(item.code)+'</strong><span class="readiness-dot '+r.tone+'"></span><small>'+esc(item.name)+'</small></button>';}).join("")+'</div></aside><main class="study-main"><section class="card study-hero"><div><span class="eyebrow">'+esc(companyOf(product.companyId)?.code||"EAP")+' · '+esc(product.type)+'</span><h2>'+esc(product.code+' · '+product.name)+'</h2><p>'+(selected?'Estudo ativo: '+esc(selected.name):'Selecione ou crie um caso para registrar premissas e decisões.')+'</p></div><div class="readiness-score"><strong>'+readiness.score+'%</strong><span>'+esc(readiness.status)+'</span></div></section><nav class="study-tabs" aria-label="Seções do estudo">'+tabs.map(tab=>'<button class="'+(ui.studyTab===tab[0]?"active":"")+'" data-study-tab="'+tab[0]+'">'+tab[1]+'</button>').join("")+'</nav>'+body+'</main></div>';
  }

  function renderCapacityLegacy() {
    const query=normalizedKey(ui.capacityQuery),all=visibleProducts().filter(product=>activeRoutesFor(product.id).length),filtered=all.filter(product=>!query||normalizedKey(product.code+" "+product.name).includes(query)),pageSize=40,pages=Math.max(1,Math.ceil(filtered.length/pageSize));ui.capacityPage=Math.min(Math.max(1,ui.capacityPage),pages);
    const period=capacityPeriodConfig(),factor=period.factor,results=filtered.slice((ui.capacityPage-1)*pageSize,ui.capacityPage*pageSize).map(p=>{const daily=productCapacity(p),r={...daily,theoretical:daily.theoretical*factor,real:daily.real*factor,demand:daily.demand*factor,difference:daily.difference*factor};return{p,r};});
    return intro("Capacidade produtiva", "Motor de cálculo transparente: roteiro operacional, restrições de recurso e arredondamento para baixo.", '<button class="btn secondary" data-view="studies">Abrir estudos</button><button class="btn teal" data-action="export-capacity">↓ Exportar análise</button>')+dataTrustPanel()+companyFilters()+'<div class="filters operation-filters"><label><span>Pesquisar produto com roteiro</span><input id="capacity-search" value="'+esc(ui.capacityQuery)+'" placeholder="Código ou nome"></label><div class="operation-pagination"><button class="btn ghost small" data-capacity-page="'+(ui.capacityPage-1)+'" '+(ui.capacityPage===1?'disabled':'')+'>Anterior</button><span>Página '+ui.capacityPage+' de '+pages+' · '+fmt(filtered.length)+' produtos</span><button class="btn ghost small" data-capacity-page="'+(ui.capacityPage+1)+'" '+(ui.capacityPage===pages?'disabled':'')+'>Próxima</button></div></div><div class="card"><div class="table-wrap"><table><thead><tr><th>Produto</th><th>Demanda</th><th>Cap. teórica</th><th>Cap. real</th><th>Atendimento</th><th>Saldo</th><th>Gargalo</th><th>Memória</th></tr></thead><tbody>'+results.map(x=>{const informed=x.r.demand>0;return '<tr><td><strong>'+esc(x.p.code)+'</strong><br><small>'+esc(x.p.name)+'</small></td><td>'+(informed?fmt(x.r.demand):unknownValue())+'</td><td><strong>'+fmt(x.r.theoretical)+'</strong></td><td>'+fmt(x.r.real)+' <small>('+pct(x.r.efficiency)+')</small></td><td>'+(informed?utilization(x.r.attendance):unknownValue("Não calculado"))+'</td><td>'+(informed?'<strong style="color:'+(x.r.difference>=0?'var(--green)':'var(--red)')+'">'+(x.r.difference>=0?'+':'')+fmt(x.r.difference)+'</strong>':unknownValue("Não calculado"))+'</td><td>'+esc(x.r.bottleneck?.name||'Dados incompletos')+'<br><small>'+fmt(x.r.bottleneck?.seconds||0,1)+' s/un.</small></td><td><button class="btn ghost small" data-explain="capacity-product" data-explain-label="Cálculo de capacidade" data-explain-id="'+x.p.id+'">ⓘ Entender cálculo</button></td></tr>';}).join('')+'</tbody></table></div></div>';
  }

  function renderCapacity() {
    const demo=planningDemoActive(),query=normalizedKey(ui.capacityQuery),all=(demo?planningDemoProducts():visibleProducts().filter(product=>activeRoutesFor(product.id).length)),filtered=all.filter(product=>!query||normalizedKey(product.code+" "+product.name).includes(query)),pageSize=40,pages=Math.max(1,Math.ceil(filtered.length/pageSize));ui.capacityPage=Math.min(Math.max(1,ui.capacityPage),pages);
    const period=capacityPeriodConfig(),factor=period.factor,results=filtered.slice((ui.capacityPage-1)*pageSize,ui.capacityPage*pageSize).map(p=>{const daily=productCapacity(p),r={...daily,theoretical:daily.theoretical*factor,real:daily.real*factor,demand:daily.demand*factor,difference:daily.difference*factor};return{p,r};});
    const search='<div class="filters operation-filters"><label><span>Pesquisar produto com roteiro</span><input id="capacity-search" value="'+esc(ui.capacityQuery)+'" placeholder="Código ou nome"></label><div class="operation-pagination"><button class="btn ghost small" data-capacity-page="'+(ui.capacityPage-1)+'" '+(ui.capacityPage===1?'disabled':'')+'>Anterior</button><span>Página '+ui.capacityPage+' de '+pages+' · '+fmt(filtered.length)+' produtos · '+fmt(factor)+' dia(s) útil(eis)</span><button class="btn ghost small" data-capacity-page="'+(ui.capacityPage+1)+'" '+(ui.capacityPage===pages?'disabled':'')+'>Próxima</button></div></div>';
    const table=factor?'<div class="card"><div class="table-wrap"><table><thead><tr><th>Produto</th><th>Demanda</th><th>Cap. teórica</th><th>Cap. real</th><th>Atendimento</th><th>Saldo</th><th>Gargalo</th><th>Memória</th></tr></thead><tbody>'+results.map(x=>{const informed=x.r.demand>0;return '<tr><td><strong>'+esc(x.p.code)+'</strong><br><small>'+esc(x.p.name)+'</small></td><td>'+(informed?fmt(x.r.demand):unknownValue())+'</td><td><strong>'+fmt(x.r.theoretical)+'</strong></td><td>'+fmt(x.r.real)+' <small>('+pct(x.r.efficiency)+')</small></td><td>'+(informed?utilization(x.r.attendance):unknownValue("Não calculado"))+'</td><td>'+(informed?'<strong style="color:'+(x.r.difference>=0?'var(--green)':'var(--red)')+'">'+(x.r.difference>=0?'+':'')+fmt(x.r.difference)+'</strong>':unknownValue("Não calculado"))+'</td><td>'+esc(x.r.bottleneck?.name||'Dados incompletos')+'<br><small>'+fmt(x.r.bottleneck?.seconds||0,1)+' s/un.</small></td><td><button class="btn ghost small" data-explain="capacity-product" data-explain-label="Cálculo de capacidade" data-explain-id="'+x.p.id+'">ⓘ Entender cálculo</button></td></tr>';}).join('')+'</tbody></table></div></div>':'<div class="callout warn"><span>!</span><div><strong>O intervalo selecionado não possui dias úteis.</strong><p>Escolha datas que incluam ao menos um dia de segunda a sexta-feira.</p></div></div>';
    return intro("Capacidade produtiva","Motor de cálculo transparente por intervalo: roteiro operacional, dias úteis, restrições de recurso e arredondamento para baixo.",'<button class="btn secondary" data-action="planning-demo-toggle">'+(demo?'Sair da demonstração':'Testar cenário isolado')+'</button><button class="btn secondary" data-view="studies">Abrir estudos</button><button class="btn teal" data-action="export-capacity">↓ Exportar análise</button>')+(demo?planningDemoBanner():dataTrustPanel()+planningDemoBanner())+companyFilters()+search+table;
  }

  function renderBalanceLegacy() {
    const product=state.products.find(p=>p.id===ui.productId)||visibleProducts()[0], scenario=state.scenarios.find(s=>s.productId===product.id&&s.status==='Oficial')||state.scenarios.find(s=>s.productId===product.id), result=scenario?scenarioResult(scenario):productCapacity(product);
    const loads=result.operatorPosts, max=Math.max(...loads.map(x=>x.seconds),1), min=Math.min(...loads.map(x=>x.seconds),0), takt=product.demandDaily?state.settings.defaultMinutes*60/product.demandDaily:0;
    return intro("Balanceamento de linha", "Compare cargas individuais, takt e gargalo. Sugestões são simuladas e nunca aplicadas automaticamente.", '<select class="btn secondary" id="balance-product">'+visibleProducts().map(p=>'<option value="'+p.id+'" '+(p.id===product.id?'selected':'')+'>'+esc(p.code+' — '+p.name)+'</option>').join('')+'</select><button class="btn teal" data-action="suggest-balance">✦ Sugerir redistribuição</button>')+'<div class="kpi-grid"><div class="kpi blue"><span class="label">Tempo takt</span><strong>'+fmt(takt,2)+' s</strong><small>30.480 s ÷ '+fmt(product.demandDaily)+'</small></div><div class="kpi danger"><span class="label">Maior carga</span><strong>'+fmt(max,1)+' s</strong><small>gargalo individual</small></div><div class="kpi"><span class="label">Menor carga</span><strong>'+fmt(min,1)+' s</strong><small>posto mais leve</small></div><div class="kpi warning"><span class="label">Amplitude</span><strong>'+fmt(max-min,1)+' s</strong><small>diferença entre cargas</small></div><div class="kpi"><span class="label">Capacidade</span><strong>'+fmt(result.theoretical)+'</strong><small>unidades/dia</small></div></div><div class="card"><div class="card-head"><div><h3>Carga por operador</h3><p>Soma dos tempos das operações sequenciais atribuídas à mesma pessoa</p></div></div><div class="card-body"><div class="balance-grid">'+loads.map(x=>{const util=x.available?x.seconds*product.demandDaily/x.available*100:0;return '<div class="workload '+(util>100?'over':'')+'"><strong>'+esc(x.name)+'</strong><p>'+x.operations.map(o=>o.name).join(' + ')+'</p><div class="meter"><span style="height:'+Math.min(x.seconds/max*100,100)+'%"></span></div><div class="mini-stat"><span>Carga/un.</span><strong>'+fmt(x.seconds,1)+' s</strong></div><div class="mini-stat"><span>Utilização</span><strong>'+pct(util)+'</strong></div></div>';}).join('')+'</div></div></div>';
  }

  function renderBalance() {
    const balanceProducts=visibleProducts().filter(item=>capacityOperations(item.id).length>0),product=balanceProducts.find(item=>item.id===ui.productId)||balanceProducts[0];
    if(!product)return intro("Balanceamento de linha","Simulação de distribuição de operações entre operadores.")+'<div class="empty card"><strong>Nenhum produto com roteiro válido.</strong></div>';
    ui.productId=product.id;
    const scenarios=state.scenarios.filter(item=>item.productId===product.id),scenario=scenarios.find(item=>item.id===ui.scenarioId)||scenarios.find(item=>item.status==="Oficial")||scenarios[0],editable=Boolean(scenario&&scenario.status!=="Oficial"),operations=capacityOperations(product.id),assignmentMap=new Map();
    if(scenario)(scenario.assignments||[]).forEach(assignment=>(assignment.operationIds||[]).forEach(operationId=>assignmentMap.set(operationId,assignment.operatorId)));
    const plannedQuantity=planningQuantity(product).planned,result=scenario?scenarioResult(scenario):productCapacity(product),takt=plannedQuantity>0?Number(state.settings.defaultMinutes||480)*60/plannedQuantity:0;
    const operationsWithoutQualified=operations.filter(operation=>qualifiedOperators(operation).length===0),coverageNotice=operationsWithoutQualified.length?'<div class="callout warn balance-readiness"><span>!</span><div><strong>'+fmt(operationsWithoutQualified.length)+' operação(ões) ainda sem operador habilitado</strong><p>A simulação não inventa aptidões. Avalie Produto → Operação → Operador na Matriz de Habilidades para liberar alocações reais.</p></div><button class="btn secondary small" data-view="skills">Abrir Matriz de Habilidades</button></div>':'';
    const operationRows=operations.map(operation=>{const assignedId=assignmentMap.get(operation.id)||operation.allocatedOperatorId||"",assigned=state.operators.find(item=>item.id===assignedId),qualified=qualifiedOperators(operation),qualifiedNames=qualified.map(operator=>displayPersonName(operator.name)),resource=state.resources.find(item=>item.id===operation.resourceId),individualCapacity=assignedId&&Number(operation.seconds)>0?Math.floor(operatorMinutes(assignedId,product.companyId)*60/Number(operation.seconds)):0,candidateCopy=qualifiedNames.length?(qualifiedNames.length===1?"Habilitado: ":"Habilitados: ")+qualifiedNames.join(" · "):"Nenhum operador habilitado";return '<tr><td><span class="operation-sequence">'+String(operationSequenceValue(operation)).padStart(2,"0")+'</span></td><td><strong>'+esc(simulatorOperationName(operation))+'</strong><small>'+esc(resource?.name||"Sem recurso")+' · '+fmt(operation.seconds,1)+' s/un.</small></td><td><select class="balance-assign" data-operation="'+operation.id+'" '+(editable?'':'disabled')+' aria-label="Operador do cenário para '+esc(simulatorOperationName(operation))+'"><option value="">Sem operador alocado</option>'+qualified.map(operator=>'<option value="'+operator.id+'" '+(operator.id===assignedId?'selected':'')+'>'+esc(displayPersonName(operator.name))+'</option>').join('')+'</select><small class="balance-qualified-names" title="'+esc(candidateCopy)+'">'+esc(candidateCopy)+'</small></td><td><strong>'+fmt(individualCapacity)+' un./dia</strong><small>'+(assigned?esc(displayPersonName(assigned.name)):"Alocação pendente")+'</small></td></tr>';}).join('');
    const loadCards=result.operatorPosts.map(post=>{const use=post.available?post.seconds*plannedQuantity/post.available*100:0,operator=state.operators.find(item=>item.id===post.operatorId),registration=String(operator?.code||"—").trim();return '<article class="balance-operator-card '+(use>100?'danger':use>85?'warning':'')+'"><header><span class="operator-registration" title="Número '+esc(registration)+'">'+esc(registration)+'</span><div><strong>'+esc(displayPersonName(post.name))+'</strong><small>'+fmt(post.operations.length)+' operação(ões)</small></div></header><div class="balance-load-track"><i style="width:'+Math.min(100,use)+'%"></i></div><div><span>Carga por unidade<b>'+fmt(post.seconds,1)+' s</b></span><span>Capacidade<b>'+fmt(post.capacity)+' un./dia</b></span><span>Utilização<b>'+(plannedQuantity?pct(use):"Quantidade planejada pendente")+'</b></span></div></article>';}).join('');
    const scenarioOptions=scenarios.map(item=>'<option value="'+item.id+'" '+(item.id===scenario?.id?'selected':'')+'>'+esc(item.name)+' · '+esc(item.status)+'</option>').join('');
    return intro("Balanceamento de linha","Simule quem executa cada operação e veja o impacto real sobre carga, capacidade e gargalo.",'<select class="btn secondary" id="balance-product">'+balanceProducts.map(item=>'<option value="'+item.id+'" '+(item.id===product.id?'selected':'')+'>'+esc(item.code+' — '+item.name)+'</option>').join('')+'</select><button class="btn secondary" data-action="new-scenario">＋ Nova simulação</button>'+(editable?'<button class="btn teal" data-action="save-scenario">Salvar cenário</button>':''))+'<section class="balance-guide card"><div><span>1</span><strong>Escolha o produto</strong><small>O roteiro oficial define as operações.</small></div><div><span>2</span><strong>Distribua os operadores</strong><small>Somente pessoas habilitadas aparecem.</small></div><div><span>3</span><strong>Compare o resultado</strong><small>O gargalo limita a produção possível.</small></div></section>'+coverageNotice+'<section class="balance-scenario-bar card"><label><span>Cenário analisado</span><select id="balance-scenario">'+scenarioOptions+'</select></label><div><span>'+esc(scenario?.status||"Sem cenário")+'</span><strong>'+esc(scenario?.name||"Crie uma simulação")+'</strong><small>'+(editable?'Alterações ficam neste cenário até salvar.':scenario?'O cenário oficial é somente leitura; crie uma simulação para testar mudanças.':'A capacidade oficial aparece abaixo. Crie uma simulação para redistribuir os operadores.')+'</small></div></section><div class="kpi-grid balance-kpis"><div class="kpi blue"><span class="label">Quantidade planejada</span><strong>'+(plannedQuantity?fmt(plannedQuantity):"—")+'</strong><small>'+(plannedQuantity?"unidades planejadas":"pendente de definição")+'</small></div><div class="kpi"><span class="label">Capacidade simulada</span><strong>'+fmt(result.theoretical)+'</strong><small>unidades por dia</small></div><div class="kpi"><span class="label">Takt necessário</span><strong>'+(takt?fmt(takt,1)+" s":"—")+'</strong><small>ritmo para atender a quantidade planejada</small></div><div class="kpi warning"><span class="label">Gargalo</span><strong>'+esc(result.bottleneck?.name||"Pendente")+'</strong><small>'+fmt(result.bottleneck?.capacity||0)+' un./dia</small></div></div><section class="card balance-operations"><div class="card-head"><div><h3>Distribuição das operações</h3><p>Operação, recurso, operador habilitado e capacidade individual.</p></div>'+statusBadge(scenario?.status||"Pendente")+'</div><div class="table-wrap"><table><thead><tr><th>Etapa</th><th>Operação / recurso</th><th>Operador do cenário</th><th>Capacidade individual</th></tr></thead><tbody>'+operationRows+'</tbody></table></div></section><section class="balance-team-section"><header><div><h3>Carga por operador</h3><p>Leitura direta da distribuição selecionada.</p></div><span>'+fmt(result.operatorPosts.length)+' operador(es)</span></header><div class="balance-operator-grid">'+(loadCards||'<div class="empty card"><strong>Nenhum operador alocado neste cenário.</strong></div>')+'</div></section>';
  }

  function renderPlanning() {
    const demo=planningDemoActive(),query=normalizedKey(ui.planningQuery),base=demo?planningDemoProducts():visibleProducts(),filtered=base.filter(product=>!query||normalizedKey(product.code+" "+product.name).includes(query)),pageSize=40,pages=Math.max(1,Math.ceil(filtered.length/pageSize));ui.planningPage=Math.min(Math.max(1,ui.planningPage),pages);const products=filtered.slice((ui.planningPage-1)*pageSize,ui.planningPage*pageSize);
    return intro("Planejamento e demanda", "Demandas diária, semanal e mensal comparadas à capacidade disponível e à produção realizada.", '<button class="btn secondary" data-action="planning-demo-toggle">'+(demo?'Sair da demonstração':'Testar cenário isolado')+'</button>'+(!demo?'<button class="btn secondary" data-action="add-production">＋ Registrar produção</button>':'')+'<button class="btn teal" data-action="export-planning">↓ Exportar plano</button>')+(demo?planningDemoBanner():dataTrustPanel()+planningDemoBanner())+companyFilters()+'<div class="filters operation-filters"><label><span>Pesquisar produto</span><input id="planning-search" value="'+esc(ui.planningQuery)+'" placeholder="Código ou nome"></label><div class="operation-pagination"><button class="btn ghost small" data-planning-page="'+(ui.planningPage-1)+'" '+(ui.planningPage===1?'disabled':'')+'>Anterior</button><span>Página '+ui.planningPage+' de '+pages+' · '+fmt(filtered.length)+' produtos</span><button class="btn ghost small" data-planning-page="'+(ui.planningPage+1)+'" '+(ui.planningPage===pages?'disabled':'')+'>Próxima</button></div></div><div class="card"><div class="table-wrap"><table><thead><tr><th>Produto</th><th>Quantidade diária</th><th>Semanal</th><th>Mensal</th><th>Capacidade</th><th>Realizado recente</th><th>Saldo</th><th>Alerta</th></tr></thead><tbody>'+products.map(product=>{const r=productCapacity(product),sample=demoPlanningRecord(product),last=sample||state.production.filter(item=>item.productId===product.id).at(-1),daily=sample?.daily||Number(product.demandDaily||0),weekly=sample?.weekly||Number(product.demandWeekly||0),monthly=sample?.monthly||Number(product.demandMonthly||0),informed=daily>0,readonly=demo?' disabled aria-label="Valor fictício não editável"':'';return '<tr><td><strong>'+esc(product.code)+'</strong><br><small>'+esc(product.name)+'</small></td><td><input class="demand-input" type="number" min="0" data-demand="daily" data-id="'+product.id+'" value="'+(daily||"")+'" placeholder="N/I"'+readonly+'></td><td><input class="demand-input" type="number" min="0" data-demand="weekly" data-id="'+product.id+'" value="'+(weekly||"")+'" placeholder="N/I"'+readonly+'></td><td><input class="demand-input" type="number" min="0" data-demand="monthly" data-id="'+product.id+'" value="'+(monthly||"")+'" placeholder="N/I"'+readonly+'></td><td><strong>'+fmt(r.theoretical)+'</strong></td><td>'+(last?fmt(sample?sample.produced:last.realized):unknownValue("Sem apontamento"))+'</td><td>'+(informed?'<strong style="color:'+(r.difference>=0?'var(--green)':'var(--red)')+'">'+(r.difference>=0?'+':'')+fmt(r.difference)+'</strong>':unknownValue("Não calculado"))+'</td><td>'+statusBadge(informed?(r.difference>=0?'Dentro do esperado':'Crítico'):'Não informado')+'</td></tr>';}).join('')+'</tbody></table></div></div>';
  }

  function simulatorOperationName(operation) {
    const raw=String(operation?.name||"").trim(),code=String(operation?.code||"").trim();
    const descriptive=code&&raw.toLocaleUpperCase("pt-BR").startsWith(code.toLocaleUpperCase("pt-BR"))?raw.slice(code.length).replace(/^[\s\-–—:|·]+/,"").trim():raw;
    return descriptive||("Operação "+String(operation?.sequence||"").padStart(2,"0"));
  }

  function renderSimulator() {
    const product=visibleProducts().find(p=>p.id===ui.productId)||visibleProducts()[0];if(!product)return '<div class="empty card"><strong>Nenhum produto fabricado elegível para simulação.</strong></div>'; const scenarios=state.scenarios.filter(s=>s.productId===product.id); let selected=scenarios.find(s=>s.id===ui.scenarioId)||scenarios[0]; if(selected)ui.scenarioId=selected.id;
    return intro("Simulador de cenários", "Teste distribuições, contratações e treinamentos sem alterar a estrutura produtiva oficial.", '<select class="btn secondary" id="sim-product">'+visibleProducts().map(p=>'<option value="'+p.id+'" '+(p.id===product.id?'selected':'')+'>'+esc(p.code+' — '+p.name)+'</option>').join('')+'</select><button class="btn secondary" data-action="simulate-hire">＋ Simular contratação</button><button class="btn teal" data-action="new-scenario">⌁ Novo cenário</button>')+'<div class="callout"><span>⌁</span><div><strong>Ambiente seguro de simulação</strong><p>Cenários salvos não alteram operações, recursos nem alocações oficiais até uma confirmação explícita.</p></div></div><div class="scenario-board">'+scenarios.map(s=>{const r=scenarioResult(s);return '<button class="scenario '+(s.id===ui.scenarioId?'selected':'')+'" data-select-scenario="'+s.id+'"><div class="scenario-head"><strong>'+esc(s.name)+'</strong>'+statusBadge(s.status)+'</div><div class="scenario-body"><div class="mini-stat"><span>Capacidade</span><strong>'+fmt(r.theoretical)+' un./dia</strong></div><div class="mini-stat"><span>Atendimento</span><strong>'+pct(r.attendance)+'</strong></div><div class="mini-stat"><span>Gargalo</span><strong>'+esc(r.bottleneck?.name||'—')+'</strong></div></div></button>';}).join('')+'</div>'+(selected?'<div class="card" style="margin-top:16px"><div class="card-head"><div><h3>'+esc(selected.name)+'</h3><p>Escolha qualquer operador ativo disponível; a habilidade permanece identificada para apoiar a decisão.</p></div><div class="actions"><button class="btn secondary small" data-action="duplicate-scenario">Duplicar</button><button class="btn teal small" data-action="save-scenario">Salvar versão</button></div></div><div class="table-wrap"><table><thead><tr><th>Operação</th><th>Tempo</th><th>Operador do cenário</th><th>Habilidade</th></tr></thead><tbody>'+state.operations.filter(o=>o.productId===product.id&&o.seconds>0&&activeOperation(o)).map(o=>{const assignment=selected.assignments.find(a=>a.operationIds.includes(o.id)),operatorId=assignment?.operatorId||'',candidates=operationalOperators(),operationSkills=state.skills.filter(s=>s.operationId===o.id),qualified=operationSkills.filter(s=>s.level>=2).map(s=>s.operatorId);return '<tr><td><strong>'+esc(simulatorOperationName(o))+'</strong></td><td>'+fmt(o.seconds,1)+' s</td><td><select class="scenario-assign" data-operation="'+o.id+'"><option value="">Sem alocação</option>'+candidates.map(op=>{const skill=operationSkills.find(item=>item.operatorId===op.id),skillLabel=skill?.level?'Nível '+skill.level+' · '+LEVELS[skill.level]:'Sem habilidade avaliada';return '<option value="'+op.id+'" '+(op.id===operatorId?'selected':'')+'>'+esc(op.name+' · '+skillLabel)+'</option>';}).join('')+'</select></td><td>'+qualified.length+' habilitados · '+candidates.length+' disponíveis</td></tr>';}).join('')+'</tbody></table></div></div>':'<div class="empty">Nenhum cenário para este produto.</div>');
  }

  function twinProductLabel(product){
    return [String(product?.code||"").trim(),String(product?.name||product?.description||"").trim()].filter(Boolean).join(" — ");
  }
  function twinDependencyIds(product){return [...new Set([...(product?.semiFinishedIds||[]),...(product?.manufacturingDependencies||[]).map(item=>item.productId)].filter(Boolean))];}
  function twinSelectedProducts(primary){
    const eligible=visibleProducts().filter(item=>["Acabado","Semiacabado"].includes(item.type)),eligibleIds=new Set(eligible.map(item=>item.id));
    if(!Array.isArray(ui.twinExplicitProductIds)||!ui.twinExplicitProductIds.length)ui.twinExplicitProductIds=[primary.id];
    if(!ui.twinExplicitProductIds.includes(primary.id))ui.twinExplicitProductIds.unshift(primary.id);
    ui.twinExplicitProductIds=ui.twinExplicitProductIds.filter(id=>eligibleIds.has(id));
    const ordered=[],seen=new Set(),visit=id=>{if(seen.has(id)||!eligibleIds.has(id))return;seen.add(id);ordered.push(id);const product=state.products.find(item=>item.id===id);twinDependencyIds(product).forEach(visit);};
    ui.twinExplicitProductIds.forEach(visit);ui.twinProductIds=ordered;
    return ordered.map(id=>state.products.find(item=>item.id===id)).filter(Boolean);
  }
  function twinRouteOperations(product){
    const route=activeRoutesFor(product.id).find(item=>item.isCapacityRoute)||activeRoutesFor(product.id)[0];
    if(!route)return [];
    return orderedRouteOperations(route.id);
  }
  function twinOfficialAssignments(subject){
    const products=Array.isArray(subject)?subject:[state.products.find(item=>item.id===subject)].filter(Boolean),grouped=new Map();
    products.flatMap(twinRouteOperations).forEach(operation=>{const operatorId=operationOperatorIds(operation)[0];if(!operatorId)return;if(!grouped.has(operatorId))grouped.set(operatorId,{operatorId,operationIds:[]});grouped.get(operatorId).operationIds.push(operation.id);});return [...grouped.values()];
  }
  function twinEnsureScenario(product,forceNew=false,products=twinSelectedProducts(product)){
    state.scenarios ||= [];const productIds=products.map(item=>item.id),signature=productIds.join('|');
    let scenario=!forceNew&&state.scenarios.find(item=>item.id===ui.scenarioId&&item.productId===product.id);
    scenario ||= !forceNew&&state.scenarios.find(item=>item.productId===product.id&&((item.productIds||[item.productId]).join('|')===signature));
    if(!scenario){scenario={id:uid("scenario"),name:"Simulação integrada · "+products.map(twinProductLabel).join(" + "),productId:product.id,productIds,status:"Rascunho 3D",assignments:clone(twinOfficialAssignments(products)),createdBy:currentUser.email,createdAt:new Date().toISOString(),source:"Gêmeo Digital EAP",spatialEngine:"EAP Native Twin"};state.scenarios.push(scenario);}
    scenario.productIds=productIds;scenario.name=scenario.name?.startsWith("Simulação integrada")?"Simulação integrada · "+products.map(twinProductLabel).join(" + "):scenario.name;
    const covered=new Set((scenario.assignments||[]).flatMap(item=>item.operationIds||[])),official=twinOfficialAssignments(products);scenario.assignments ||= [];
    official.forEach(item=>{const missing=item.operationIds.filter(id=>!covered.has(id));if(!missing.length)return;let target=scenario.assignments.find(existing=>existing.operatorId===item.operatorId);if(!target){target={operatorId:item.operatorId,operationIds:[]};scenario.assignments.push(target);}target.operationIds.push(...missing);});
    scenario.resourceAssignments ||= [];twinNormalizePlanning(scenario,products);ui.scenarioId=scenario.id;return scenario;
  }
  function twinAssignmentMap(scenario){const map=new Map();for(const assignment of scenario?.assignments||[])for(const operationId of assignment.operationIds||[])map.set(operationId,assignment.operatorId);return map;}
  function twinMetrics(subject,scenario){
    const products=Array.isArray(subject)?subject:[subject],assignmentMap=twinAssignmentMap(scenario),resourceAssignmentMap=new Map((scenario?.resourceAssignments||[]).map(item=>[item.operationId,item.resourceId])),scenarioDemandMap=new Map((scenario?.planning?.items||[]).map(item=>[item.productId,Math.max(0,Number(item.plannedQty)||Number(item.targetQty)||0)])),operations=products.flatMap(twinRouteOperations),productMap=new Map(products.map(item=>[item.id,item]));
    const unavailableResources=new Set(scenario?.planning?.conditions?.unavailableResourceIds||[]);
    const rows=operations.map(sourceOperation=>{const assignedResourceId=resourceAssignmentMap.get(sourceOperation.id)||sourceOperation.resourceId,operation=assignedResourceId===sourceOperation.resourceId?sourceOperation:{...sourceOperation,resourceId:assignedResourceId,scenarioResourceOverride:true},product=productMap.get(operation.productId),scenarioDemand=scenarioDemandMap.get(product?.id),demand=scenarioDemand>0?scenarioDemand:Number(product?.demandDaily||0),operatorId=assignmentMap.get(operation.id),operator=state.operators.find(item=>item.id===operatorId),resource=state.resources.find(item=>item.id===operation.resourceId),workCenter=resourceWorkCenter(resource)||state.workCenters?.find(item=>item.id===operation.workCenterId),resourceUnavailable=Boolean(resource&&unavailableResources.has(resource.id)),resourceSeconds=resourceUnavailable?0:Number(resource?.availableMinutes||0)*60*Math.max(1,Number(resource?.quantity||1)),pending=!(Number(operation.seconds)>0)&&!["Inativo","Inativa"].includes(operation.status),resourceCapacity=Number(operation.seconds)>0?Math.floor(resourceSeconds/Number(operation.seconds)):0,operatorCapacity=operator&&Number(operation.seconds)>0?operatorUnitsForOperation(operation,operator.id):0,qualified=operator?qualifiedOperators(operation).some(item=>item.id===operator.id):false,capacity=!resourceUnavailable&&!pending&&operator&&qualified?Math.min(resourceCapacity||operatorCapacity,operatorCapacity):0,balance=capacity-demand,status=resourceUnavailable?"Recurso indisponível":pending?"Tempo pendente":!operator?"Sem operador":!qualified?"Habilidade pendente":capacity<demand?"Gargalo":capacity<demand*1.15?"Atenção":"Disponível";return {operation,sourceOperation,product,demand,operator,resource,workCenter,resourceCapacity,operatorCapacity,capacity,balance,qualified,pending,resourceUnavailable,status};});
    const productResults=products.map(product=>{const productRows=rows.filter(row=>row.product.id===product.id),calculable=productRows.filter(row=>!row.pending),blocking=calculable.filter(row=>!row.operator||!row.qualified||row.capacity<=0),valid=calculable.filter(row=>row.capacity>0),theoretical=blocking.length||!valid.length||valid.length!==calculable.length?0:Math.min(...valid.map(row=>row.capacity)),efficiencies=[...new Set(valid.map(row=>Number(row.resource?.efficiency||100)))],efficiency=efficiencies.length?efficiencies.reduce((sum,value)=>sum+value,0)/efficiencies.length:100,real=Math.floor(theoretical*efficiency/100),demand=productRows[0]?.demand??Number(product.demandDaily||0);return {product,rows:productRows,theoretical,real,demand,difference:theoretical-demand,attendance:demand?theoretical/demand*100:0,pending:productRows.filter(row=>row.pending)};});
    const resourceGroups=[...rows.filter(row=>row.resource&&Number(row.operation.seconds)>0).reduce((map,row)=>{const id=row.resource.id;if(!map.has(id))map.set(id,{resource:row.resource,secondsRequired:0,rows:[]});const group=map.get(id);group.secondsRequired+=Number(row.operation.seconds)*Number(row.demand||0);group.rows.push(row);return map;},new Map()).values()].map(group=>{const availableSeconds=Number(group.resource.availableMinutes||0)*60*Math.max(1,Number(group.resource.quantity||1)),occupation=availableSeconds?group.secondsRequired/availableSeconds*100:0;return {...group,availableSeconds,occupation,remainingSeconds:availableSeconds-group.secondsRequired};}).sort((a,b)=>b.occupation-a.occupation);
    const theoretical=productResults.reduce((sum,item)=>sum+item.theoretical,0),real=productResults.reduce((sum,item)=>sum+item.real,0),demand=productResults.reduce((sum,item)=>sum+item.demand,0),difference=theoretical-demand,blocking=rows.filter(row=>!row.pending&&(!row.operator||!row.qualified||row.capacity<=0)),bottleneck=rows.filter(row=>!row.pending&&row.capacity>0).sort((a,b)=>a.capacity-b.capacity)[0]||null;
    return {products,productResults,operations,rows,resourceGroups,theoretical,real,demand,difference,attendance:demand?theoretical/demand*100:0,bottleneck,blocking,unassigned:rows.filter(row=>!row.pending&&!row.operator),unqualified:rows.filter(row=>!row.pending&&row.operator&&!row.qualified),pending:rows.filter(row=>row.pending),operators:[...new Set(rows.map(row=>row.operator?.id).filter(Boolean))]};
  }
  function twinMinutesFromClock(value){const match=String(value||"").match(/^(\d{1,2}):(\d{2})$/);return match?Number(match[1])*60+Number(match[2]):0;}
  function twinClockFromMinutes(value){const minutes=((Math.round(Number(value)||0)%1440)+1440)%1440;return String(Math.floor(minutes/60)).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0");}
  function twinProductStock(product){
    const keys=["stockBalance","availableStock","inventoryBalance","stock","saldoEstoque"],key=keys.find(name=>Object.prototype.hasOwnProperty.call(product||{},name)&&Number.isFinite(Number(product[name])));
    return key?{quantity:Math.max(0,Number(product[key])||0),source:"DataHub EAP · "+key}:{quantity:0,source:"Pendente de integração com estoque"};
  }
  function twinLatestProduction(productId){const rows=(state.production||[]).filter(item=>item.productId===productId).sort((a,b)=>String(a.date||"").localeCompare(String(b.date||"")));return rows.length?Math.max(0,Number(rows.at(-1).realized)||0):0;}
  function twinNormalizePlanning(scenario,products){
    const defaultMinutes=Math.max(60,Number(state.settings?.defaultMinutes)||480),start="07:00",end=twinClockFromMinutes(twinMinutesFromClock(start)+defaultMinutes),previous=new Map((scenario.planning?.items||[]).map(item=>[item.productId,item]));
    scenario.planning={shiftStart:scenario.planning?.shiftStart||start,shiftEnd:scenario.planning?.shiftEnd||end,intervalMinutes:Math.max(15,Number(scenario.planning?.intervalMinutes)||60),items:products.map((product,index)=>{const old=previous.get(product.id),stock=twinProductStock(product),official=planningQuantity(product),quantity=Math.max(0,Number(old?.plannedQty)||Number(old?.targetQty)||official.planned||0);return {productId:product.id,targetQty:quantity,stockQty:Math.max(0,Number(old?.stockQty??stock.quantity)||0),stockSource:old?.stockSource||stock.source,plannedQty:quantity,plannedSource:old?.plannedSource||official.source,producedQty:Math.max(0,Number(old?.producedQty??official.produced??twinLatestProduction(product.id))||0),priority:Math.max(1,Math.min(9,Number(old?.priority)||index+1))};}),conditions:{unavailableResourceIds:[...new Set(scenario.planning?.conditions?.unavailableResourceIds||[])],additionalOperators:Math.max(0,Number(scenario.planning?.conditions?.additionalOperators)||0)}};
    return scenario.planning;
  }
  function twinPlanningResult(products,scenario,metrics){
    const planning=twinNormalizePlanning(scenario,products),itemMap=new Map(planning.items.map(item=>[item.productId,item])),defaultMinutes=Math.max(60,Number(state.settings?.defaultMinutes)||480),start=twinMinutesFromClock(planning.shiftStart),rawEnd=twinMinutesFromClock(planning.shiftEnd),end=rawEnd<=start?rawEnd+1440:rawEnd,shiftMinutes=Math.max(15,end-start),interval=Math.max(15,Number(planning.intervalMinutes)||60),productMetricMap=new Map(metrics.productResults.map(result=>[result.product.id,result]));
    const dependencyTargets=new Map();for(const parent of products){const parentItem=itemMap.get(parent.id),parentTarget=Math.max(0,Number(parentItem?.targetQty)||0);for(const dependency of parent.manufacturingDependencies||[]){const quantity=Math.max(0,Number(dependency.quantity)||0);if(quantity>0)dependencyTargets.set(dependency.productId,Math.max(dependencyTargets.get(dependency.productId)||0,parentTarget*quantity));}}
    const items=products.map(product=>{const item=itemMap.get(product.id),derived=dependencyTargets.get(product.id)||0,requested=Math.max(Number(item.targetQty)||0,derived),stock=Math.max(0,Number(item.stockQty)||0),need=Math.max(0,requested-stock),planned=Math.max(0,Number(item.plannedQty)||need),produced=Math.max(0,Number(item.producedQty)||0),remaining=Math.max(0,planned-produced),metric=productMetricMap.get(product.id),capacity=Math.floor(Number(metric?.theoretical||0)*shiftMinutes/defaultMinutes),forecast=Math.min(remaining,capacity),completionMinutes=capacity>0&&remaining>0?Math.ceil(remaining/capacity*shiftMinutes):remaining?Infinity:0;return {product,item,requested,derived,stock,need,planned,produced,remaining,capacity,forecast,completionMinutes,atRisk:remaining>capacity,metric};});
    const slots=[];for(let cursor=start,index=0;cursor<end&&index<48;cursor+=interval,index++)slots.push({start:cursor,end:Math.min(end,cursor+interval),label:twinClockFromMinutes(cursor)+"–"+twinClockFromMinutes(Math.min(end,cursor+interval))});
    const itemResultMap=new Map(items.map(item=>[item.product.id,item])),timeline=[...metrics.rows].sort((a,b)=>(Number(itemMap.get(a.product.id)?.priority)||9)-(Number(itemMap.get(b.product.id)?.priority)||9)||(Number(a.operation.sequence)||0)-(Number(b.operation.sequence)||0)).map(row=>{const item=itemResultMap.get(row.product.id),rate=defaultMinutes?Number(row.capacity||0)/defaultMinutes:0;let delivered=0;const cells=slots.map(slot=>{const available=Math.max(0,item.planned-delivered),units=row.pending||row.resourceUnavailable||!row.operator||!row.qualified?0:Math.min(available,Math.floor(rate*(slot.end-slot.start)));delivered+=units;return units;});const candidates=qualifiedOperators(row.operation).filter(operator=>!metrics.rows.some(other=>other.operation.id!==row.operation.id&&other.operator?.id===operator.id)).slice(0,3);return {row,item,cells,delivered,candidates};});
    const totals=items.reduce((acc,item)=>{for(const key of ["requested","stock","need","planned","produced","remaining","capacity","forecast"])acc[key]+=item[key];return acc;},{requested:0,stock:0,need:0,planned:0,produced:0,remaining:0,capacity:0,forecast:0});
    const critical=timeline.filter(item=>item.row.pending||item.row.resourceUnavailable||!item.row.operator||!item.row.qualified||item.item.atRisk),completion=Math.max(0,...items.map(item=>Number.isFinite(item.completionMinutes)?item.completionMinutes:0)),additional=Math.max(0,Number(planning.conditions.additionalOperators)||0),supportPotential=timeline.filter(item=>!item.row.pending&&!item.row.resourceUnavailable&&(!item.row.operator||!item.row.qualified)&&item.candidates.length).sort((a,b)=>Number(b.row.resourceCapacity||0)-Number(a.row.resourceCapacity||0)).slice(0,additional);
    return {planning,items,slots,timeline,totals,critical,shiftMinutes,completion,additional,supportPotential};
  }
  function renderTwinPlanning(products,scenario,metrics,baseline){
    const plan=twinPlanningResult(products,scenario,metrics),baselinePlan=twinPlanningResult(products,{planning:clone(plan.planning),assignments:twinOfficialAssignments(products)},baseline),riskCount=plan.critical.length,completionLabel=plan.totals.remaining?(plan.items.some(item=>!Number.isFinite(item.completionMinutes))?"Bloqueado":twinClockFromMinutes(twinMinutesFromClock(plan.planning.shiftStart)+plan.completion)):"Sem saldo";
    const itemRows=plan.items.map(item=>'<tr><td><strong>'+esc(item.product.code)+'</strong><small>'+esc(item.product.name)+'</small></td><td>'+fmt(item.requested)+(item.derived>Number(item.item.targetQty||0)?'<small>Estrutura: '+fmt(item.derived)+'</small>':'')+'</td><td>'+fmt(item.stock)+'<small>'+esc(item.item.stockSource)+'</small></td><td><strong>'+fmt(item.need)+'</strong></td><td>'+fmt(item.planned)+'</td><td>'+fmt(item.produced)+'</td><td><strong class="'+(item.atRisk?'bad':'good')+'">'+fmt(item.remaining)+'</strong></td><td>'+fmt(item.forecast)+'<small>'+fmt(item.capacity)+' capacidade/turno</small></td></tr>').join('');
    const timelineRows=plan.timeline.map(entry=>'<tr class="'+(entry.row.resourceUnavailable||entry.row.pending||!entry.row.operator||!entry.row.qualified?'is-blocked':'')+'"><th><span>'+esc(twinProductLabel(entry.row.product))+'</span><strong>'+esc(entry.row.operation.name||entry.row.operation.code)+'</strong><small>'+esc(entry.row.resource?.name||"Recurso não vinculado")+' · '+esc(entry.row.operator?.name||"Sem operador")+'</small></th>'+entry.cells.map(units=>'<td><b>'+fmt(units)+'</b><small>un.</small></td>').join('')+'<td><strong>'+fmt(entry.delivered)+'</strong><small>previsto</small></td></tr>').join('');
    const diagnosis=plan.critical.slice(0,8).map(entry=>'<article><i>'+((entry.row.resourceUnavailable||entry.row.pending||!entry.row.operator||!entry.row.qualified)?'!':'△')+'</i><div><strong>'+esc(twinProductLabel(entry.row.product)+' · '+entry.row.operation.name)+'</strong><small>'+esc(entry.row.status)+(entry.candidates.length?' · apoio possível: '+entry.candidates.map(item=>item.name).join(', '):'')+'</small></div></article>').join('');
    const comparison=[['Quantidade planejada',baselinePlan.totals.requested,plan.totals.requested,'un.'],['Previsão no turno',baselinePlan.totals.forecast,plan.totals.forecast,'un.'],['Saldo pendente',baselinePlan.totals.remaining,plan.totals.remaining,'un.'],['Capacidade disponível',baselinePlan.totals.capacity,plan.totals.capacity,'un.'],['Operações em risco',baselinePlan.critical.length,plan.critical.length,'']].map(row=>'<div><span>'+row[0]+'</span><b>'+fmt(row[1])+(row[3]?' '+row[3]:'')+'</b><strong class="'+(row[2]>=row[1]?'good':'bad')+'">'+fmt(row[2])+(row[3]?' '+row[3]:'')+'</strong></div>').join('');
    return '<section class="twin-planning card"><div class="twin-planning-head"><div><span class="twin-kicker">PLANEJAMENTO, DEMANDA E CAPACIDADE</span><h2>'+esc(scenario.name)+'</h2><p>Quantidades planejadas por cenário, saldo de estoque, produção necessária e cronograma operacional calculados sobre os roteiros e vínculos reais.</p></div><button class="btn teal" data-action="twin-plan">Configurar planejamento</button></div><div class="twin-plan-kpis"><article><span>Quantidade planejada</span><strong>'+fmt(plan.totals.requested)+'</strong><small>unidades</small></article><article><span>Saldo em estoque</span><strong>'+fmt(plan.totals.stock)+'</strong><small>informado / integrado</small></article><article><span>Necessidade real</span><strong>'+fmt(plan.totals.need)+'</strong><small>planejado − estoque</small></article><article><span>Previsão no turno</span><strong>'+fmt(plan.totals.forecast)+'</strong><small>'+esc(plan.planning.shiftStart)+'–'+esc(plan.planning.shiftEnd)+'</small></article><article class="'+(riskCount?'danger':'positive')+'"><span>Conclusão projetada</span><strong>'+esc(completionLabel)+'</strong><small>'+fmt(riskCount)+' risco(s)</small></article></div><div class="twin-plan-table"><table><thead><tr><th>Produto</th><th>Quantidade planejada</th><th>Estoque</th><th>Necessidade</th><th>Previsão</th><th>Produzido</th><th>Saldo</th><th>Capacidade</th></tr></thead><tbody>'+itemRows+'</tbody></table></div><div class="twin-plan-grid"><section><div class="twin-section-head"><div><h3>Linha do tempo operacional</h3><small>Operadores, recursos e produção esperada por faixa horária</small></div><span>'+fmt(plan.slots.length)+' intervalos</span></div><div class="twin-timeline"><table><thead><tr><th>Roteiro / responsável</th>'+plan.slots.map(slot=>'<th>'+esc(slot.label)+'</th>').join('')+'<th>Total</th></tr></thead><tbody>'+timelineRows+'</tbody></table></div></section><aside><div class="twin-section-head"><div><h3>Diagnóstico do cenário</h3><small>Restrições e apoios habilitados</small></div><span>'+fmt(riskCount)+'</span></div><div class="twin-plan-alerts">'+(diagnosis||'<article class="is-good"><i>✓</i><div><strong>Fluxo calculável</strong><small>Nenhuma restrição crítica identificada.</small></div></article>')+'</div>'+(plan.additional?'<p class="twin-plan-assumption">+'+fmt(plan.additional)+' operador(es) adicional(is): '+fmt(plan.supportPotential.length)+' posto(s) têm potencial condicionado à habilitação e à alocação.</p>':'')+'<div class="twin-comparison"><header><span>INDICADOR</span><b>OFICIAL</b><strong>SIMULADO</strong></header>'+comparison+'</div></aside></div></section>';
  }
  const TWIN_VISIBILITY_DEFAULT={equipment:true,resources:true,benches:true,operators:true,labels:true,sectors:true,corridors:true,indicators:true,structure:true};
  const TWIN_VISIBILITY_LABELS={equipment:"Máquinas e equipamentos",resources:"Recursos produtivos",benches:"Bancadas",operators:"Operadores",labels:"Identificações e etiquetas",sectors:"Setores e divisões",corridors:"Corredores e piso",indicators:"Indicadores de produção",structure:"Elementos estruturais"};
  function twinVisualLayout(scenario){scenario.visualLayout||={version:1,visibility:{...TWIN_VISIBILITY_DEFAULT},items:{}};scenario.visualLayout.visibility={...TWIN_VISIBILITY_DEFAULT,...scenario.visualLayout.visibility};scenario.visualLayout.items||={};return scenario.visualLayout;}
  function twinItemCategory(item){if(String(item.type||"").includes("bancada")||["qc","bench"].includes(item.model))return "benches";if(item.resource)return "resources";if(["machine","chamber","oven","packer","arch","sealer","conveyor","forklift"].includes(item.model))return "equipment";return "structure";}
  function twinVisualControls(scenario){const visual=twinVisualLayout(scenario),hidden=Object.values(visual.visibility).filter(value=>value===false).length;return '<div class="twin-visual-controls"><div class="twin-mode-switch"><button type="button" data-action="twin-navigation-mode" class="'+(!ui.twinEditMode?'active':'')+'">Navegação</button><button type="button" data-action="twin-edit-mode" class="'+(ui.twinEditMode?'active':'')+'">Edição visual</button></div><details><summary>Visibilidade <b>'+hidden+' oculto(s)</b></summary><div class="twin-visibility-list">'+Object.entries(TWIN_VISIBILITY_LABELS).map(([key,label])=>'<label><input type="checkbox" data-twin-visibility="'+key+'" '+(visual.visibility[key]!==false?'checked':'')+'><span>'+esc(label)+'</span></label>').join('')+'</div><div class="twin-visibility-actions"><button type="button" data-action="twin-visual-show-all">Exibir tudo</button><button type="button" data-action="twin-visual-hide-all">Ocultar tudo</button><button type="button" data-action="twin-visual-reset">Restaurar padrão</button></div></details></div>';}
  function twinHiddenItemsControls(scenario){const visual=twinVisualLayout(scenario),hidden=EAP_TWIN_LAYOUT.items.filter(item=>visual.items[item.id]?.hidden);return hidden.length?'<div class="twin-hidden-items"><strong>Elementos ocultos · '+hidden.length+'</strong>'+hidden.map(item=>'<button type="button" data-action="twin-visual-item-show" data-item-id="'+item.id+'">Exibir '+esc(item.name)+'</button>').join('')+'</div>':'';}
  function twinVisualChange(action,trigger){
    if(!can("manage_operations"))return toast("Seu perfil pode visualizar, mas não editar o layout 3D.","error");
    const scenario=state.scenarios.find(item=>item.id===ui.scenarioId);if(!scenario)return;
    const visual=twinVisualLayout(scenario);
    if(action==="twin-edit-mode"){ui.twinEditMode=true;toast("Modo de edição visual ativado. Selecione ou arraste um elemento.","success");render();return;}
    if(action==="twin-navigation-mode"){ui.twinEditMode=false;ui.twinSelectedItemId=null;render();return;}
    if(action==="twin-visual-show-all")Object.keys(visual.visibility).forEach(key=>visual.visibility[key]=true);
    if(action==="twin-visual-hide-all")Object.keys(visual.visibility).forEach(key=>visual.visibility[key]=false);
    if(action==="twin-visual-reset"){if(!confirm("Restaurar posições, dimensões e visibilidade originais deste cenário?"))return;scenario.visualLayout={version:1,visibility:{...TWIN_VISIBILITY_DEFAULT},items:{}};ui.twinSelectedItemId=null;}
    if(action==="twin-visual-item-step"){
      const id=trigger?.dataset.itemId,item=EAP_TWIN_LAYOUT.items.find(entry=>entry.id===id);if(!item)return;const current=visual.items[id]||{},field=trigger.dataset.field,delta=Number(trigger.dataset.delta||0);current[field]=Number(current[field]??item[field]??(field==="scale"?1:0))+delta;if(field==="x")current.x=Math.max(-4.7,Math.min(4.7,current.x));if(field==="z")current.z=Math.max(-9.7,Math.min(9.7,current.z));if(field==="y")current.y=Math.max(0,Math.min(3,current.y));if(field==="scale")current.scale=Math.max(.5,Math.min(2,current.scale));visual.items[id]=current;
    }
    if(action==="twin-visual-item-hide"){const id=trigger?.dataset.itemId;visual.items[id]={...(visual.items[id]||{}),hidden:true};ui.twinSelectedItemId=null;}
    if(action==="twin-visual-item-show"){const id=trigger?.dataset.itemId;visual.items[id]={...(visual.items[id]||{}),hidden:false};}
    if(action==="twin-visual-item-lock"){const id=trigger?.dataset.itemId;visual.items[id]={...(visual.items[id]||{}),locked:!visual.items[id]?.locked};}
    if(action==="twin-visual-item-restore"){const id=trigger?.dataset.itemId;delete visual.items[id];}
    scenario.updatedAt=new Date().toISOString();setSaveState("saving","Layout visual alterado · salve o cenário");render();
  }
  function renderDigitalTwin() {
    const products=visibleProducts().filter(item=>["Acabado","Semiacabado"].includes(item.type)),product=products.find(item=>item.id===ui.productId)||products[0];
    if(!product)return intro("Gêmeo Digital 3D","Simulação espacial inteligente integrada à capacidade produtiva.")+'<div class="empty card"><strong>Nenhum produto elegível no escopo atual.</strong></div>';
    ui.productId=product.id;const selectedProducts=twinSelectedProducts(product),scenario=twinEnsureScenario(product,false,selectedProducts),scenarios=(state.scenarios||[]).filter(item=>item.productId===product.id),metrics=twinMetrics(selectedProducts,scenario),baseline=twinMetrics(selectedProducts,{assignments:twinOfficialAssignments(selectedProducts)}),selectedRow=metrics.rows.find(row=>row.operation.id===ui.twinOperationId)||metrics.rows[0],route=activeRoutesFor(product.id).find(item=>item.isCapacityRoute)||activeRoutesFor(product.id)[0];if(selectedRow)ui.twinOperationId=selectedRow.operation.id;
    const selectedIds=new Set(selectedProducts.map(item=>item.id)),explicitIds=new Set(ui.twinExplicitProductIds||[]),productOptions=["Acabado","Semiacabado"].map(type=>'<optgroup label="'+type+'s">'+products.filter(item=>item.type===type).map(item=>'<option value="'+item.id+'" '+(item.id===product.id?'selected':'')+'>'+esc(item.code+' — '+item.name)+'</option>').join('')+'</optgroup>').join(''),addProductOptions=products.filter(item=>!selectedIds.has(item.id)).map(item=>'<option value="'+item.id+'">'+esc(item.code+' — '+item.name)+'</option>').join(''),scenarioOptions=scenarios.map(item=>'<option value="'+item.id+'" '+(item.id===scenario.id?'selected':'')+'>'+esc(item.name)+'</option>').join(''),delta=metrics.theoretical-baseline.theoretical,remaining=Math.max(0,metrics.difference),lost=Math.max(0,-metrics.difference),qualifiedIds=new Set(selectedRow?qualifiedOperators(selectedRow.operation).map(item=>item.id):[]),companyIds=new Set(selectedProducts.map(item=>item.companyId)),companyOperators=operationalOperators().filter(operator=>(operator.links||[]).some(link=>companyIds.has(link.companyId)&&link.status!=="Inativo"));
    const productChips=selectedProducts.map((item,index)=>{const dependency=!explicitIds.has(item.id),parent=selectedProducts.find(candidate=>twinDependencyIds(candidate).includes(item.id));return '<span class="twin-product-chip" style="--product-color:var(--twin-product-'+(index%5)+')"><i></i><strong>'+esc(twinProductLabel(item))+'</strong><small>'+(dependency?'Componente '+(parent?'de '+twinProductLabel(parent):'obrigatório'):'Produto selecionado')+'</small>'+(item.id!==product.id&&!dependency?'<button type="button" data-twin-remove-product="'+item.id+'" title="Remover da simulação">×</button>':'')+'</span>';}).join('');
    const operationRows=metrics.productResults.map((result,productIndex)=>'<section class="twin-route-product" style="--product-color:var(--twin-product-'+(productIndex%5)+')"><header><i></i><div><strong>'+esc(twinProductLabel(result.product))+'</strong><small>'+fmt(result.rows.length)+' operações do roteiro oficial</small></div><b>'+fmt(result.theoretical)+' un./dia</b></header>'+result.rows.map((row,index)=>'<button type="button" class="twin-route-row '+(row.operation.id===selectedRow?.operation.id?'active':'')+' '+(row.status==="Gargalo"||row.status==="Sem operador"||row.status==="Habilidade pendente"||row.pending?'risk':'')+'" data-twin-operation="'+row.operation.id+'"><span>'+esc(String(row.operation.sequence||index+1))+'</span><div><strong>'+esc(row.operation.name||row.operation.code)+'</strong><small>'+esc(row.resource?.name||"Recurso não vinculado")+'</small></div><em>'+(row.pending?'Tempo pendente':fmt(row.capacity)+' un.')+'</em></button>').join('')+'</section>').join('');
    const quickOperators=selectedRow?companyOperators.filter(item=>qualifiedIds.has(item.id)).map(item=>'<option value="'+item.id+'" '+(ui.twinOperatorId===item.id?'selected':'')+'>'+esc(item.name)+' · habilitado</option>').join('')+companyOperators.filter(item=>!qualifiedIds.has(item.id)).map(item=>'<option value="'+item.id+'" '+(ui.twinOperatorId===item.id?'selected':'')+'>'+esc(item.name)+' · sem habilitação confirmada</option>').join(''):'';
    const occupation=selectedRow?.resourceCapacity?Math.min(100,selectedRow.capacity/selectedRow.resourceCapacity*100):0,availableCapacity=Math.max(0,(selectedRow?.resourceCapacity||0)-(selectedRow?.capacity||0)),move=ui.twinLastMove;
    const moveImpact=move?'<section class="twin-move-impact '+(move.totalDelta<0?'negative':'positive')+'"><span>ÚLTIMA MOVIMENTAÇÃO</span><strong>'+esc(move.operatorName)+'</strong><p>'+esc(move.fromName||"Disponível")+' → '+esc(move.toName)+'</p><div><b>'+(move.fromDelta>=0?'+':'')+fmt(move.fromDelta)+' origem</b><b>'+(move.toDelta>=0?'+':'')+fmt(move.toDelta)+' destino</b><b>'+(move.totalDelta>=0?'+':'')+fmt(move.totalDelta)+' capacidade da linha</b></div></section>':'';
    const selectedDetail=selectedRow?'<section class="twin-focus"><div class="twin-section-head"><div><span class="twin-kicker">RECURSO SELECIONADO</span><h3>'+esc(selectedRow.resource?.name||selectedRow.operation.name||"Recurso não vinculado")+'</h3><small>'+esc(twinProductLabel(selectedRow.product)+' · '+(selectedRow.workCenter?.name||"Centro não vinculado"))+'</small></div>'+statusBadge(selectedRow.status)+'</div><label class="twin-resource-select">Produto, operação e recurso do roteiro<select id="twin-operation-resource">'+metrics.rows.map((row,index)=>'<option value="'+row.operation.id+'" '+(row.operation.id===selectedRow.operation.id?'selected':'')+'>'+esc(twinProductLabel(row.product))+' · '+String(row.operation.sequence||index+1).padStart(2,"0")+' · '+esc(row.operation.name)+' — '+esc(row.resource?.name||"sem recurso")+'</option>').join('')+'</select></label><div class="twin-focus-grid six"><div><span>Produção possível</span><strong>'+(selectedRow.pending?'Aguardando tempo':fmt(selectedRow.capacity)+' un./dia')+'</strong></div><div><span>Saldo a produzir</span><strong class="'+(selectedRow.balance<0?'text-red':'')+'">'+(selectedRow.pending?'Não calculado':(selectedRow.balance>=0?'+':'')+fmt(selectedRow.balance)+' un.')+'</strong></div><div><span>Capacidade disponível</span><strong>'+(selectedRow.pending?'Não calculada':fmt(availableCapacity)+' un./dia')+'</strong></div><div><span>Ocupação</span><strong>'+(selectedRow.pending?'Pendente':pct(occupation))+'</strong></div><div><span>Tempo padrão</span><strong>'+(selectedRow.pending?'Pendente no DataHub':fmt(selectedRow.operation.seconds,1)+' s/un.')+'</strong></div><div><span>Capacidade do recurso</span><strong>'+(selectedRow.pending?'Não calculada':fmt(selectedRow.resourceCapacity)+' un./dia')+'</strong></div></div>'+(selectedRow.pending?'<div class="twin-pending-note"><strong>Etapa preservada no roteiro</strong><span>Esta operação não é removida da simulação, mas fica fora do cálculo até que o tempo padrão seja validado.</span></div>':'')+'<div class="twin-direct-assign"><label>Vincular operador diretamente<select id="twin-quick-operator"><option value="">Selecione um operador</option>'+quickOperators+'</select></label><button type="button" data-action="twin-assign-selected">Alocar neste recurso</button></div><div class="twin-assignee"><span>Operador atualmente alocado</span><strong>'+esc(selectedRow.operator?.name||"Nenhum operador alocado")+'</strong>'+(selectedRow.operator?'<button type="button" data-twin-unassign="'+selectedRow.operation.id+'">Remover deste recurso</button>':'')+'</div></section>':'';
    const productResults='<section class="twin-result-products"><div class="twin-section-head"><h3>Resultado por produto</h3><span>'+fmt(metrics.productResults.length)+'</span></div>'+metrics.productResults.map((result,index)=>'<article style="--product-color:var(--twin-product-'+(index%5)+')"><i></i><div><strong>'+esc(twinProductLabel(result.product))+'</strong><small>'+fmt(result.rows.length)+' operações · '+fmt(result.pending.length)+' pendência(s)</small></div><span><b>'+fmt(result.theoretical)+'</b><small>un./dia</small></span><span class="'+(result.difference<0?'bad':'good')+'"><b>'+(result.difference>=0?'+':'')+fmt(result.difference)+'</b><small>saldo</small></span></article>').join('')+'</section>';
    const sharedResources='<section class="twin-shared-resources"><div class="twin-section-head"><div><h3>Recursos compartilhados</h3><small>Carga consolidada de todos os produtos</small></div><span>'+fmt(metrics.resourceGroups.length)+'</span></div>'+(metrics.resourceGroups.slice(0,8).map(group=>'<article><div><strong>'+esc(group.resource.name)+'</strong><small>'+[...new Set(group.rows.map(row=>twinProductLabel(row.product)))].map(esc).join(' + ')+'</small></div><b class="'+(group.occupation>100?'bad':group.occupation>85?'warn':'good')+'">'+pct(group.occupation)+'</b></article>').join('')||'<p class="twin-empty-note">Informe metas de produção para calcular a ocupação compartilhada.</p>')+'</section>',planningPanel=renderTwinPlanning(selectedProducts,scenario,metrics,baseline),livePlan=twinPlanningResult(selectedProducts,scenario,metrics);
    const liveTargets=livePlan.items.map((item,index)=>'<article style="--product-color:var(--twin-product-'+(index%5)+')"><i></i><div><strong>'+esc(twinProductLabel(item.product))+'</strong><small>'+fmt(item.forecast)+' previstas · '+fmt(item.remaining)+' saldo · '+esc(item.item.plannedSource||"Planejamento")+'</small></div><label>Quantidade planejada<input type="number" min="0" step="1" value="'+Number(item.item.plannedQty||0)+'" data-twin-planned="'+item.product.id+'"></label><label>Prioridade<input type="number" min="1" max="9" step="1" value="'+Number(item.item.priority||1)+'" data-twin-priority="'+item.product.id+'"></label></article>').join('');
    const liveDock='<details class="twin-live-dock" open><summary><span><b>PLANEJAR NO LAYOUT</b><small>'+fmt(livePlan.critical.length)+' alerta(s) · '+pct(metrics.attendance)+' atendimento</small></span><em>⌄</em></summary><div class="twin-live-body"><div class="twin-live-fields"><label>Cenário<select id="twin-layout-scenario">'+scenarioOptions+'</select></label><label>Adicionar produto<select id="twin-layout-product-add"><option value="">Selecione</option>'+addProductOptions+'</select></label><button type="button" data-action="twin-layout-add-product" '+(!addProductOptions?'disabled':'')+'>＋</button></div><div class="twin-live-shift"><label>Início<input id="twin-layout-shift-start" type="time" value="'+esc(livePlan.planning.shiftStart)+'"></label><label>Fim<input id="twin-layout-shift-end" type="time" value="'+esc(livePlan.planning.shiftEnd)+'"></label><small>Previsões usam o turno deste cenário.</small></div><div class="twin-live-targets">'+liveTargets+'</div><div class="twin-live-kpis"><span><b>'+fmt(livePlan.totals.forecast)+'</b> produção prevista</span><span><b>'+fmt(livePlan.totals.capacity)+'</b> capacidade/turno</span><span><b>'+fmt(livePlan.totals.remaining)+'</b> saldo</span></div><div class="twin-live-actions"><button type="button" data-action="twin-new">Novo cenário</button><button type="button" data-action="twin-toggle-panel">'+(ui.twinPanelHidden?'Mostrar painel':'Ampliar layout')+'</button><button type="button" data-action="twin-save">Salvar</button></div></div></details>';
    return intro("Gêmeo Digital 3D","",'<button class="btn secondary" data-action="twin-new">＋ Novo cenário 3D</button><button class="btn secondary" data-view="simulator">Comparar cenários</button><button class="btn ghost" data-action="twin-reset">Restaurar distribuição oficial</button><button class="btn teal" data-action="twin-save">Salvar cenário</button>')+
      '<div class="twin-impact-strip"><article><span>Capacidade oficial</span><strong>'+fmt(baseline.theoretical)+'</strong><small>un./dia</small></article><article class="'+(delta<0?'danger':delta>0?'positive':'')+'"><span>Capacidade simulada</span><strong>'+fmt(metrics.theoretical)+'</strong><small>'+(delta>=0?'+':'')+fmt(delta)+' vs. atual</small></article><article><span>Ainda poderá produzir</span><strong>'+fmt(remaining)+'</strong><small>acima do planejado</small></article><article class="'+(lost>0?'danger':'')+'"><span>Deixará de produzir</span><strong>'+fmt(lost)+'</strong><small>déficit para o planejado</small></article><article><span>Atendimento</span><strong>'+pct(metrics.attendance)+'</strong><small>'+fmt(metrics.demand)+' un./dia</small></article></div>'+ 
      '<div class="twin-layout '+(ui.twinPanelHidden?'is-focus-mode':'')+'"><section class="twin-view-card"><header><div><span>FÁBRICA DE MONTAGEM ELETRÔNICA · '+esc(selectedProducts.map(twinProductLabel).join(' + '))+'</span><h3>Visualizador 3D · Galpão de 20 × 10 m</h3></div><div class="twin-view-actions"><button type="button" data-action="twin-toggle-planning" class="twin-planning-toggle '+(ui.twinPlanningVisible?'active':'')+'" aria-pressed="'+(ui.twinPlanningVisible?'true':'false')+'">Planejar no layout</button><button data-twin-camera="mezzanine">Mezanino</button><button data-twin-camera="aerial" class="active">Vista aérea</button><button data-twin-camera="walk">Passeio pela linha</button><button data-twin-camera="warehouse">Almoxarifado</button><button data-twin-camera="selected">Recurso selecionado</button><button data-twin-fullscreen>Expandir</button></div></header><div class="twin-area-actions" aria-label="Foco por setor"><button data-twin-area="qualidade">Qualidade</button><button data-twin-area="montagem">Montagem</button><button data-twin-area="linha-parede">Linha da parede</button><button data-twin-area="testes">Testes e CBT</button><button data-twin-area="expedicao">Expedição</button></div><div class="twin-stage '+(ui.twinPlanningVisible?'has-planning-dock':'')+'" id="digital-twin-wrap"><canvas id="digital-twin-canvas" tabindex="0" aria-label="Ambiente tridimensional interativo do chão de fábrica EAP"></canvas>'+(ui.twinPlanningVisible?liveDock:'')+'<div class="twin-camera-tools" aria-label="Controles da câmera"><button data-twin-camera="zoom-in" title="Aproximar" aria-label="Aproximar">＋</button><button data-twin-camera="zoom-out" title="Afastar" aria-label="Afastar">−</button><button data-twin-camera="rotate-left" title="Girar para a esquerda" aria-label="Girar para a esquerda">↶</button><button data-twin-camera="rotate-right" title="Girar para a direita" aria-label="Girar para a direita">↷</button><button data-twin-camera="pan-left" title="Mover para a esquerda" aria-label="Mover para a esquerda">←</button><button data-twin-camera="pan-right" title="Mover para a direita" aria-label="Mover para a direita">→</button><button data-twin-camera="reset" title="Visão geral" aria-label="Restaurar visão geral">⌂</button></div><div class="twin-compass" id="twin-compass" aria-hidden="true"><i></i><span>N</span></div><div class="twin-stage-hud"><span><i class="good"></i> Disponível</span><span><i class="warn"></i> Atenção</span><span><i class="bad"></i> Gargalo / bloqueio</span><span class="twin-structure-count">38 elementos · 6 setores</span></div><div class="twin-scene-inspector" id="twin-scene-inspector" hidden></div><div class="twin-navigation-hint">Arraste para orbitar · Shift + arraste para deslocar · dois dedos para zoom e movimento</div><div class="twin-drop-hint" id="twin-drop-hint">Solte o operador sobre o recurso desejado</div></div><footer><span>Use os indicadores compactos para consultar recursos · duplo clique aproxima</span><span>'+fmt(selectedProducts.length)+' produtos · '+fmt(metrics.operations.length)+' operações</span></footer></section>'+
      '<aside class="twin-data-panel"><section><span class="twin-kicker">PRODUTOS E CENÁRIO INTEGRADO</span><label>Produto principal<select id="twin-product">'+productOptions+'</select></label><div class="twin-product-context"><span>'+esc(product.type)+'</span><strong>'+esc(twinProductLabel(product))+'</strong><small>'+esc(route?.name||"Roteiro ativo")+' · dependências adicionadas automaticamente</small></div><div class="twin-product-chips">'+productChips+'</div><div class="twin-add-product"><label>Adicionar outro produto ou componente<select id="twin-product-add"><option value="">Selecione um item</option>'+addProductOptions+'</select></label><button type="button" data-action="twin-add-product" '+(!addProductOptions?'disabled':'')+'>Adicionar</button></div><label>Cenário de operadores<select id="twin-scenario">'+scenarioOptions+'</select></label></section><div class="twin-metrics"><article><span>Produtos</span><strong>'+fmt(selectedProducts.length)+'</strong></article><article><span>Operações pendentes</span><strong>'+fmt(metrics.pending.length)+'</strong></article><article><span>Recursos sobrecarregados</span><strong>'+fmt(metrics.resourceGroups.filter(group=>group.occupation>100).length)+'</strong></article><article><span>Capacidade consolidada</span><strong>'+fmt(metrics.real)+'</strong><small>un./dia</small></article></div>'+productResults+sharedResources+moveImpact+selectedDetail+'<section><div class="twin-section-head"><div><h3>Roteiros por produto</h3><small>Sequências independentes, resultado consolidado</small></div><span>'+fmt(metrics.rows.length)+'</span></div><div class="twin-route-list">'+operationRows+'</div></section></aside></div>'+
      planningPanel;
  }

  const TWIN_CAMERA_DEFAULT={yaw:0,tilt:1.34,zoom:1.02,panX:0,panY:0,centerX:0,centerZ:0};
  function twinCameraStorageKey(){return "eap:twin-camera:v2:"+String(currentUser?.email||"device").toLowerCase();}
  function twinLoadCamera(){try{const saved=JSON.parse(localStorage.getItem(twinCameraStorageKey())||"null");return saved&&Object.keys(TWIN_CAMERA_DEFAULT).every(key=>Number.isFinite(Number(saved[key])))?{...TWIN_CAMERA_DEFAULT,...saved}:{...TWIN_CAMERA_DEFAULT};}catch{return {...TWIN_CAMERA_DEFAULT};}}
  function twinRememberCamera(scene=twinScene){if(!scene)return;const source=scene.target||scene,value={};for(const key of Object.keys(TWIN_CAMERA_DEFAULT))value[key]=Number(source[key]);try{localStorage.setItem(twinCameraStorageKey(),JSON.stringify(value));}catch{}}
  function twinSetCamera(values,preset=""){if(!twinScene)return;const scene=twinScene;scene.target={...(scene.target||TWIN_CAMERA_DEFAULT),...values};scene.target.zoom=Math.max(.5,Math.min(2.35,scene.target.zoom));scene.target.tilt=Math.max(.26,Math.min(1.46,scene.target.tilt));if(preset)$$('[data-twin-camera]').forEach(button=>button.classList.toggle('active',button.dataset.twinCamera===preset));twinRememberCamera(scene);scene.requestDraw?.(520);}
  function twinCamera(command){
    if(!twinScene)return;
    const scene=twinScene,target={...(scene.target||scene)},leavingWalk=["aerial","top","reset","mezzanine","iso","warehouse","selected","walk-exit"].includes(command);
    if(leavingWalk&&command!=="walk"){
      scene.mode="orbit";scene.walk?.keys?.clear();scene.wrap.classList.remove("is-walk-mode","walk-collision");
      if(document.pointerLockElement===scene.canvas)document.exitPointerLock?.();
    }
    if(command==="zoom-in")target.zoom*=1.16;
    if(command==="zoom-out")target.zoom*=.86;
    if(command==="rotate-left"||command==="left")target.yaw-=.28;
    if(command==="rotate-right"||command==="right")target.yaw+=.28;
    if(command==="pan-left")target.panX-=70;
    if(command==="pan-right")target.panX+=70;
    if(command==="aerial"||command==="top"||command==="reset"||command==="walk-exit")Object.assign(target,TWIN_CAMERA_DEFAULT);
    if(command==="mezzanine"||command==="iso")Object.assign(target,{tilt:.82,yaw:-.48,zoom:.92,panX:0,panY:35,centerX:0,centerZ:0});
    if(command==="walk"){
      scene.mode="walk";
      scene.walk||={x:0,z:-9.35,height:1.65,heading:0,look:0,keys:new Set()};
      scene.ensureWalkSpawn?.();
      scene.wrap.classList.add("is-walk-mode");
      Object.assign(target,{tilt:.31,yaw:scene.walk.heading,zoom:2.28,panX:0,panY:118+(scene.walk.height-1.65)*42,centerX:scene.walk.x,centerZ:scene.walk.z});
      scene.canvas.focus({preventScroll:true});
      scene.updateWalkHud?.();
      toast("Passeio livre ativado · caminhe com WASD, setas ou os controles na tela.","success");
    }
    if(command==="warehouse")Object.assign(target,{tilt:1.18,yaw:0,zoom:1.48,panX:50,panY:0,centerX:-3.55,centerZ:-2});
    if(command==="selected"){
      const station=scene.stations.find(item=>item.operationId===ui.twinOperationId);
      if(!station)return toast("Selecione primeiro um recurso no ambiente ou no roteiro.","error");
      Object.assign(target,{tilt:.58,zoom:1.88,panX:0,panY:42,centerX:station.item.x,centerZ:station.item.z});
    }
    twinSetCamera(target,["aerial","mezzanine","walk","warehouse","selected"].includes(command)?command:command==="walk-exit"?"aerial":"");
  }
  function twinFocusArea(areaId){if(!twinScene)return;const area=EAP_TWIN_LAYOUT.zones.find(item=>item.id===areaId);if(!area)return;twinSetCamera({centerX:area.x,centerZ:area.z,zoom:1.48,tilt:.68,panX:0,panY:30});$$('[data-twin-area]').forEach(button=>button.classList.toggle('active',button.dataset.twinArea===areaId));}
  function twinAssignOperator(operationId,operatorId){
    if(!can("manage_operations"))return toast("Seu perfil pode consultar o Gêmeo Digital, mas não alterar cenários.","error");
    const product=state.products.find(item=>item.id===ui.productId),products=twinSelectedProducts(product),scenario=twinEnsureScenario(product,false,products),operator=state.operators.find(item=>item.id===operatorId),operation=state.operations.find(item=>item.id===operationId);if(!operator||!operation)return;
    scenario.assignments ||= [];const before=twinMetrics(products,scenario),previousIds=(scenario.assignments.find(item=>item.operatorId===operatorId)?.operationIds||[]).filter(id=>id!==operationId),previousRow=before.rows.find(row=>previousIds.includes(row.operation.id));scenario.assignments.forEach(item=>item.operationIds=(item.operationIds||[]).filter(id=>id!==operationId&&!(item.operatorId===operatorId&&id!==operationId)));scenario.assignments=scenario.assignments.filter(item=>item.operationIds.length);let assignment=scenario.assignments.find(item=>item.operatorId===operatorId);if(!assignment){assignment={operatorId,operationIds:[]};scenario.assignments.push(assignment);}assignment.operationIds=[operationId];scenario.updatedAt=new Date().toISOString();ui.twinOperationId=operationId;const after=twinMetrics(products,scenario),targetBefore=before.rows.find(row=>row.operation.id===operationId),targetAfter=after.rows.find(row=>row.operation.id===operationId),originAfter=previousRow?after.rows.find(row=>row.operation.id===previousRow.operation.id):null;ui.twinLastMove={operatorName:operator.name,fromName:previousRow?.resource?.name||previousRow?.operation?.name||"Disponível",toName:targetAfter?.resource?.name||operation.name,fromDelta:(originAfter?.capacity||0)-(previousRow?.capacity||0),toDelta:(targetAfter?.capacity||0)-(targetBefore?.capacity||0),totalDelta:after.theoretical-before.theoretical};const qualified=qualifiedOperators(operation).some(item=>item.id===operatorId);ui.twinOperatorId=null;render();setSaveState("saving","Cenário integrado alterado · salve para sincronizar");toast(operator.name+" realocado para "+operation.name+(qualified?".":" · habilidade pendente."),qualified?"success":"error");
  }
  function twinAssignSelected(){const operatorId=$("#twin-quick-operator")?.value;if(!operatorId)return toast("Selecione um operador para o recurso.","error");if(!ui.twinOperationId)return toast("Selecione uma operação e um recurso.","error");twinAssignOperator(ui.twinOperationId,operatorId);}
  function twinSetTarget(productId,value){
    twinSetPlanned(productId,value);
  }
  function twinSetPriority(productId,value){
    if(!can("manage_operations"))return toast("Seu perfil pode consultar o planejamento, mas não alterar prioridades.","error");
    const product=state.products.find(item=>item.id===ui.productId),products=twinSelectedProducts(product),scenario=twinEnsureScenario(product,false,products),planning=twinNormalizePlanning(scenario,products),item=planning.items.find(entry=>entry.productId===productId);if(!item)return;
    item.priority=Math.max(1,Math.min(9,Number(value)||1));scenario.updatedAt=new Date().toISOString();render();setSaveState("saving","Prioridade do cenário alterada · salve para sincronizar");
  }
  function twinSetPlanned(productId,value){
    if(!can("manage_operations"))return toast("Seu perfil pode consultar o planejamento, mas não alterar quantidades.","error");
    const product=state.products.find(item=>item.id===ui.productId),products=twinSelectedProducts(product),scenario=twinEnsureScenario(product,false,products),planning=twinNormalizePlanning(scenario,products),item=planning.items.find(entry=>entry.productId===productId);if(!item)return;
    const next=Math.max(0,Number(value)||0),plannedProduct=state.products.find(entry=>entry.id===productId),before=plannedProduct?clone(plannedProduct):null;item.plannedQty=next;item.targetQty=next;item.plannedSource="Gêmeo Digital · cenário "+scenario.name;if(plannedProduct){plannedProduct.demandDaily=next;plannedProduct.planningUpdatedAt=new Date().toISOString();}scenario.updatedAt=new Date().toISOString();render();setSaveState("saving","Quantidade planejada alterada · salve para sincronizar");if(plannedProduct)persist("Quantidade planejada de "+plannedProduct.code+" atualizada para "+fmt(next)+" unidade(s).",{entityType:"product",entityId:plannedProduct.id,action:"update_planned_quantity",before,after:clone(plannedProduct),sourceModule:"digitalTwin"});toast("Quantidade planejada atualizada em todos os módulos.","success");
  }
  function twinSetShift(key,value){
    if(!can("manage_operations"))return toast("Seu perfil pode consultar o planejamento, mas não alterar o turno.","error");
    if(!/^\d{2}:\d{2}$/.test(String(value||"")))return;const product=state.products.find(item=>item.id===ui.productId),products=twinSelectedProducts(product),scenario=twinEnsureScenario(product,false,products),planning=twinNormalizePlanning(scenario,products);planning[key]=value;scenario.updatedAt=new Date().toISOString();render();setSaveState("saving","Turno do cenário alterado · salve para sincronizar");
  }
  function twinAssignResource(operationId,resourceId){
    if(!can("manage_operations"))return toast("Seu perfil pode consultar o Gêmeo Digital, mas não redistribuir operações.","error");
    const product=state.products.find(item=>item.id===ui.productId),products=twinSelectedProducts(product),scenario=twinEnsureScenario(product,false,products),operation=state.operations.find(item=>item.id===operationId),resource=state.resources.find(item=>item.id===resourceId);if(!operation||!resource)return toast("Operação ou recurso não encontrado.","error");
    const before=twinMetrics(products,scenario),originalResourceId=operation.resourceId;scenario.resourceAssignments=(scenario.resourceAssignments||[]).filter(item=>item.operationId!==operationId);if(resourceId!==originalResourceId)scenario.resourceAssignments.push({operationId,resourceId});scenario.updatedAt=new Date().toISOString();ui.twinOperationId=operationId;const after=twinMetrics(products,scenario),beforeRow=before.rows.find(row=>row.operation.id===operationId),afterRow=after.rows.find(row=>row.operation.id===operationId);ui.twinLastMove={operatorName:operation.name,fromName:beforeRow?.resource?.name||"Sem recurso",toName:afterRow?.resource?.name||resource.name,fromDelta:0,toDelta:(afterRow?.capacity||0)-(beforeRow?.capacity||0),totalDelta:after.theoretical-before.theoretical};render();setSaveState("saving","Distribuição operacional alterada · salve para sincronizar");toast(operation.name+" vinculada a "+resource.name+"; cenário recalculado.","success");
  }
  function twinAddProduct(){const id=ui.twinPendingProductId||$("#twin-layout-product-add")?.value||$("#twin-product-add")?.value;if(!id)return toast("Selecione o produto ou componente que deseja adicionar.","error");ui.twinExplicitProductIds ||= [ui.productId];if(!ui.twinExplicitProductIds.includes(id))ui.twinExplicitProductIds.push(id);ui.twinPendingProductId=null;ui.twinOperationId=null;ui.twinOperatorId=null;ui.twinLastMove=null;const product=state.products.find(item=>item.id===ui.productId),products=twinSelectedProducts(product);twinEnsureScenario(product,false,products);render();toast("Produto adicionado e previsões recalculadas.","success");}
  function twinRemoveProduct(id){if(id===ui.productId)return toast("Altere o produto principal para removê-lo.","error");ui.twinExplicitProductIds=(ui.twinExplicitProductIds||[]).filter(item=>item!==id);ui.twinOperationId=null;ui.twinOperatorId=null;ui.twinLastMove=null;const product=state.products.find(item=>item.id===ui.productId),products=twinSelectedProducts(product);twinEnsureScenario(product,false,products);render();}
  function twinUnassign(operationId){const product=state.products.find(item=>item.id===ui.productId),products=twinSelectedProducts(product),scenario=twinEnsureScenario(product,false,products),before=twinMetrics(products,scenario),row=before.rows.find(item=>item.operation.id===operationId);scenario.assignments.forEach(item=>item.operationIds=(item.operationIds||[]).filter(id=>id!==operationId));scenario.assignments=scenario.assignments.filter(item=>item.operationIds.length);const after=twinMetrics(products,scenario);ui.twinLastMove={operatorName:row?.operator?.name||"Operador",fromName:row?.resource?.name||row?.operation?.name||"Recurso",toName:"Disponível",fromDelta:-(row?.capacity||0),toDelta:0,totalDelta:after.theoretical-before.theoretical};render();setSaveState("saving","Cenário integrado alterado · salve para sincronizar");}
  function twinReset(){const product=state.products.find(item=>item.id===ui.productId),products=twinSelectedProducts(product),scenario=twinEnsureScenario(product,false,products);scenario.assignments=clone(twinOfficialAssignments(products));scenario.resourceAssignments=[];scenario.updatedAt=new Date().toISOString();ui.twinLastMove=null;render();setSaveState("saving","Distribuição oficial restaurada no cenário · salve para sincronizar");}
  function twinPlanningModal(){
    const product=state.products.find(item=>item.id===ui.productId),products=twinSelectedProducts(product),scenario=twinEnsureScenario(product,false,products),planning=twinNormalizePlanning(scenario,products),items=new Map(planning.items.map(item=>[item.productId,item])),resources=[...new Map(products.flatMap(twinRouteOperations).map(operation=>state.resources.find(item=>item.id===operation.resourceId)).filter(Boolean).map(resource=>[resource.id,resource])).values()],unavailable=new Set(planning.conditions.unavailableResourceIds||[]);
    const rows=products.map(product=>{const item=items.get(product.id),dependency=products.find(parent=>(parent.manufacturingDependencies||[]).some(entry=>entry.productId===product.id)),composition=dependency?(dependency.manufacturingDependencies||[]).find(entry=>entry.productId===product.id):null;return '<tr data-twin-plan-product="'+product.id+'"><td><strong>'+esc(product.code)+'</strong><small>'+esc(product.name)+'</small>'+(composition?'<em>Componente de '+esc(dependency.code)+' · fator '+fmt(composition.quantity,2)+'</em>':'')+'</td><td><input name="plannedQty" type="number" min="0" step="1" value="'+Number(item.plannedQty||0)+'"><small>'+esc(item.plannedSource||"Planejamento e demanda")+'</small></td><td><input name="stockQty" type="number" min="0" step="1" value="'+Number(item.stockQty||0)+'"><small>'+esc(item.stockSource)+'</small></td><td><input name="producedQty" type="number" min="0" step="1" value="'+Number(item.producedQty||0)+'"></td><td><input name="priority" type="number" min="1" max="9" step="1" value="'+Number(item.priority||1)+'"></td></tr>';}).join('');
    const resourceOptions=resources.map(resource=>'<label class="twin-resource-condition"><input type="checkbox" name="unavailableResource" value="'+resource.id+'" '+(unavailable.has(resource.id)?'checked':'')+'><span><strong>'+esc(resource.name)+'</strong><small>'+esc(resource.code||resource.sector||'Recurso produtivo')+'</small></span></label>').join('');
    openModal('<div class="twin-plan-modal-head"><span class="twin-kicker">CENÁRIO PRODUTIVO</span><h2>Planejamento integrado do Gêmeo Digital</h2><p>Uma única Quantidade Planejada alimenta produção, capacidade, árvores e simulações.</p></div><form data-twin-planning-form><div class="field-grid"><div class="field"><label>Nome do cenário</label><input name="scenarioName" required maxlength="100" value="'+esc(scenario.name)+'"></div><div class="field"><label>Início do turno</label><input name="shiftStart" type="time" required value="'+esc(planning.shiftStart)+'"></div><div class="field"><label>Fim do turno</label><input name="shiftEnd" type="time" required value="'+esc(planning.shiftEnd)+'"></div><div class="field"><label>Intervalo da linha do tempo</label><select name="intervalMinutes"><option value="30" '+(planning.intervalMinutes===30?'selected':'')+'>30 minutos</option><option value="60" '+(planning.intervalMinutes===60?'selected':'')+'>1 hora</option><option value="120" '+(planning.intervalMinutes===120?'selected':'')+'>2 horas</option></select></div><div class="field"><label>Operadores adicionais para estudo</label><input name="additionalOperators" type="number" min="0" max="50" value="'+Number(planning.conditions.additionalOperators||0)+'"><small>O potencial só é indicado quando existe habilitação compatível; não cria operadores fictícios.</small></div></div><div class="twin-plan-editor"><table><thead><tr><th>Produto / vínculo</th><th>Quantidade planejada</th><th>Saldo em estoque</th><th>Já produzido</th><th>Prioridade</th></tr></thead><tbody>'+rows+'</tbody></table></div><section class="twin-plan-resources"><header><strong>Condições de disponibilidade</strong><small>Marque somente recursos indisponíveis neste cenário.</small></header><div>'+(resourceOptions||'<p>Nenhum recurso real vinculado aos roteiros selecionados.</p>')+'</div></section><div class="callout"><span>i</span><div><strong>Origem e rastreabilidade preservadas</strong><p>A quantidade salva aqui atualiza a fonte central do produto e é recalculada nos módulos dependentes.</p></div></div><div class="modal-actions"><button type="button" class="btn ghost" data-close-modal>Cancelar</button><button class="btn teal" type="submit">Salvar e recalcular cenário</button></div></form>');
  }
  function saveTwinPlanning(form){
    if(!can("manage_operations"))return toast("Seu perfil pode consultar, mas não alterar cenários.","error");const scenario=state.scenarios.find(item=>item.id===ui.scenarioId);if(!scenario)return toast("Cenário não encontrado.","error");const data=new FormData(form),start=String(data.get("shiftStart")||""),end=String(data.get("shiftEnd")||"");if(!start||!end||start===end)return toast("Informe um turno com horários inicial e final diferentes.","error");
    const changed=[];scenario.name=String(data.get("scenarioName")||scenario.name).trim();scenario.planning={shiftStart:start,shiftEnd:end,intervalMinutes:Math.max(15,Number(data.get("intervalMinutes"))||60),items:$$('[data-twin-plan-product]',form).map(row=>{const product=state.products.find(item=>item.id===row.dataset.twinPlanProduct),plannedQty=Math.max(0,Number($('[name="plannedQty"]',row).value)||0);if(product){changed.push({id:product.id,before:clone(product)});product.demandDaily=plannedQty;product.planningUpdatedAt=new Date().toISOString();}return {productId:row.dataset.twinPlanProduct,targetQty:plannedQty,stockQty:Math.max(0,Number($('[name="stockQty"]',row).value)||0),stockSource:"Saldo informado manualmente no cenário",plannedQty,plannedSource:"Gêmeo Digital · cenário "+scenario.name,producedQty:Math.max(0,Number($('[name="producedQty"]',row).value)||0),priority:Math.max(1,Math.min(9,Number($('[name="priority"]',row).value)||1))};}),conditions:{additionalOperators:Math.max(0,Number(data.get("additionalOperators"))||0),unavailableResourceIds:data.getAll("unavailableResource")}};scenario.updatedAt=new Date().toISOString();scenario.status=scenario.status==="Rascunho 3D"?"Simulação":scenario.status;closeModal();render();persist("Planejamento integrado atualizado: "+scenario.name,{entityType:"scenario",entityId:scenario.id,action:"update_planned_quantity",before:changed,after:scenario});toast("Quantidade planejada sincronizada e cenário recalculado.","success");
  }
  function initDigitalTwin(){
    const canvas=$("#digital-twin-canvas"),wrap=$("#digital-twin-wrap");if(!canvas||!wrap)return;
    const product=state.products.find(item=>item.id===ui.productId),products=twinSelectedProducts(product),scenario=twinEnsureScenario(product,false,products),metrics=twinMetrics(products,scenario),ctx=canvas.getContext("2d"),inspector=$("#twin-scene-inspector"),compass=$("#twin-compass"),layout=EAP_TWIN_LAYOUT,camera=twinLoadCamera();
    wrap.querySelector(".twin-visual-controls")?.remove();wrap.querySelector(".twin-hidden-items")?.remove();canvas.insertAdjacentHTML("afterend",twinVisualControls(scenario)+twinHiddenItemsControls(scenario));
    const scene=twinScene={canvas,ctx,wrap,metrics,...camera,target:{...camera},stations:[],hits:[],pointers:new Map(),dragging:false,gesture:null,mode:"orbit",dragMode:"orbit",lastX:0,lastY:0,moved:false,inspectorPinned:false,walk:{x:0,z:-9.35,height:1.65,heading:0,look:0,keys:new Set()}};
    const walkHud=document.createElement("div");walkHud.className="twin-walk-hud";walkHud.setAttribute("aria-label","Controles do passeio em primeira pessoa");walkHud.innerHTML='<div><span>PASSEIO LIVRE · CAMINHADA ATIVA</span><strong>WASD / setas para caminhar · arraste para olhar</strong><small><b id="twin-walk-position">Entrada da fábrica</b> · Shift acelera · R/F ajusta altura · Esc sai</small></div><div class="twin-walk-pad" aria-label="Controles direcionais"><button type="button" data-twin-walk-key="w" aria-label="Caminhar para frente">W</button><button type="button" data-twin-walk-key="a" aria-label="Mover para a esquerda">A</button><button type="button" data-twin-walk-key="s" aria-label="Caminhar para trás">S</button><button type="button" data-twin-walk-key="d" aria-label="Mover para a direita">D</button></div><button class="twin-pointer-lock" type="button" data-twin-walk-pointer>Olhar com o mouse</button><button class="twin-walk-exit" type="button" data-twin-camera="walk-exit">Voltar à visão geral</button>';wrap.appendChild(walkHud);
    const visual=twinVisualLayout(scenario),stationModels=new Set(["qc","bench","machine","chamber","oven","packer","arch","sealer"]),unusedRows=[...metrics.rows],usedItems=new Set(),norm=value=>normalizedKey(String(value||"")).replace(/[^a-z0-9]/g,"");
    const findRow=item=>{let index=unusedRows.findIndex(row=>{const targets=[row.resource?.code,row.resource?.name].map(norm).filter(Boolean);return item.resource&&targets.some(value=>value===norm(item.resource)||value.includes(norm(item.resource))||norm(item.resource).includes(value));});if(index<0&&item.center)index=unusedRows.findIndex(row=>{const center=norm(row.workCenter?.name);return center&&(center.includes(norm(item.center))||norm(item.center).includes(center));});if(index<0&&stationModels.has(item.model))index=unusedRows.findIndex(()=>true);return index<0?null:unusedRows.splice(index,1)[0];};
    const physicalItems=layout.items.map(item=>{const row=stationModels.has(item.model)?findRow(item):null,override=visual.items[item.id]||{};if(row)usedItems.add(item.id);return {...item,...override,row,scale:Math.max(.5,Math.min(2,Number(override.scale)||1)),y:Math.max(0,Math.min(3,Number(override.y)||0))};});
    const profiles={rack:[1.9,.82,3.25],pallet:[.9,.72,.62],forklift:[.7,1.18,1.15],cone:[.28,.28,.58],conveyor:[.76,4.6,.82],qc:[1.58,.94,1.62],bench:[1.55,.92,1.5],machine:[1.05,.88,1.58],shelf:[1.08,.68,1.85],chamber:[1.3,1.2,2.25],cart:[.9,.62,1.02],oven:[.98,2.35,1.5],packer:[1.18,1.42,1.05],arch:[1.05,.92,1.28],sealer:[.92,1.35,1.58]};
    const itemVisible=item=>item.hidden!==true&&visual.visibility[twinItemCategory(item)]!==false;
    const walkBlocked=(x,z)=>{const radius=.18;if(x<-4.72||x>4.72||z<-9.72||z>9.72)return true;return physicalItems.some(item=>{const [baseW,baseD]=profiles[item.model]||[1,1],w=baseW*item.scale,d=baseD*item.scale,c=Math.cos(-(item.r||0)),s=Math.sin(-(item.r||0)),dx=x-item.x,dz=z-item.z,lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<w/2+radius&&Math.abs(lz)<d/2+radius;});};
    const walkSpawns=[
      {x:0,z:-9.35,heading:0,label:"Entrada da fábrica"},
      {x:.82,z:-8.9,heading:0,label:"Corredor da expedição"},
      {x:1.15,z:-6.35,heading:0,label:"Corredor central"},
      {x:1.25,z:-3.3,heading:0,label:"Linha de montagem"},
      {x:1.15,z:3.2,heading:0,label:"Corredor de qualidade"}
    ];
    scene.ensureWalkSpawn=()=>{
      if(!Number.isFinite(scene.walk.x)||!Number.isFinite(scene.walk.z)||walkBlocked(scene.walk.x,scene.walk.z)){
        const spawn=walkSpawns.find(point=>!walkBlocked(point.x,point.z))||{x:0,z:-9.45,heading:0,label:"Entrada da fábrica"};
        Object.assign(scene.walk,spawn,{look:0,height:1.65});scene.walk.keys.clear();
      }
    };
    const walkMove=(forward,side,distance)=>{
      const length=Math.hypot(forward,side)||1,fx=Math.sin(scene.walk.heading),fz=Math.cos(scene.walk.heading),rx=Math.cos(scene.walk.heading),rz=-Math.sin(scene.walk.heading),dx=(fx*forward+rx*side)/length*distance,dz=(fz*forward+rz*side)/length*distance,nextX=scene.walk.x+dx,nextZ=scene.walk.z+dz;
      let collided=false,moved=false;
      if(!walkBlocked(nextX,scene.walk.z)){scene.walk.x=nextX;moved=true;}else collided=true;
      if(!walkBlocked(scene.walk.x,nextZ)){scene.walk.z=nextZ;moved=true;}else collided=true;
      wrap.classList.toggle("walk-collision",collided);
      if(collided)setTimeout(()=>wrap.classList.remove("walk-collision"),360);
      return moved;
    };
    scene.updateWalkHud=()=>{const label=walkHud.querySelector("#twin-walk-position"),zone=layout.zones.find(area=>Math.abs(scene.walk.x-area.x)<=area.w/2&&Math.abs(scene.walk.z-area.z)<=area.d/2);if(label)label.textContent=(zone?.name||"Corredor da fábrica")+" · X "+scene.walk.x.toFixed(1)+" · Z "+scene.walk.z.toFixed(1);};
    scene.walkStep=(key,distance=.52)=>{const moves={w:[1,0],s:[-1,0],a:[0,-1],d:[0,1]},move=moves[key];if(!move)return;scene.ensureWalkSpawn();walkMove(move[0],move[1],distance);scene.target.centerX=scene.walk.x;scene.target.centerZ=scene.walk.z;scene.target.yaw=scene.walk.heading;scene.updateWalkHud();scene.requestDraw?.(240);};
    scene.ensureWalkSpawn();
    let lastWalkFrame=performance.now();
    const updateWalk=time=>{if(scene.mode!=="walk")return;const dt=Math.min(.04,Math.max(0,(time-lastWalkFrame)/1000));lastWalkFrame=time;const keys=scene.walk.keys,speed=(keys.has("shift")?3.1:1.75)*dt,forward=(keys.has("w")||keys.has("arrowup")?1:0)-(keys.has("s")||keys.has("arrowdown")?1:0),side=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0);if(forward||side)walkMove(forward,side,speed);scene.target.centerX=scene.walk.x;scene.target.centerZ=scene.walk.z;scene.target.yaw=scene.walk.heading;scene.target.tilt=Math.max(.26,Math.min(.62,.31+scene.walk.look));scene.target.panY=118+(scene.walk.height-1.65)*42;scene.updateWalkHud();};
    const resize=()=>{const rect=wrap.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.floor(rect.width*ratio));canvas.height=Math.max(1,Math.floor(rect.height*ratio));canvas.style.width=rect.width+"px";canvas.style.height=rect.height+"px";ctx.setTransform(ratio,0,0,ratio,0,0);scene.width=rect.width;scene.height=rect.height;scene.draw?.();};
    const project=(x,z,y=0)=>{x-=scene.centerX;z-=scene.centerZ;const c=Math.cos(scene.yaw),s=Math.sin(scene.yaw),rx=x*c-z*s,rz=x*s+z*c,unit=Math.min(scene.width/14,scene.height/23)*scene.zoom;return {x:scene.width/2+scene.panX+rx*unit,y:scene.height*.5+scene.panY+(rz*Math.sin(scene.tilt)-y*Math.cos(scene.tilt)*1.62)*unit};};
    const polygon=(points,fill,stroke)=>{ctx.beginPath();points.forEach((point,index)=>index?ctx.lineTo(point.x,point.y):ctx.moveTo(point.x,point.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}};
    const world=(item,lx,lz)=>({x:item.x+lx*Math.cos(item.r||0)-lz*Math.sin(item.r||0),z:item.z+lx*Math.sin(item.r||0)+lz*Math.cos(item.r||0)});
    const box=(item,w,d,h,y=0,palette={front:"#34363a",side:"#202124",top:"#71717a"})=>{y+=Number(item.y||0);const corners=[world(item,-w/2,-d/2),world(item,w/2,-d/2),world(item,w/2,d/2),world(item,-w/2,d/2)],b=corners.map(p=>project(p.x,p.z,y)),t=corners.map(p=>project(p.x,p.z,y+h));polygon([b[0],b[1],t[1],t[0]],palette.front,"rgba(255,255,255,.16)");polygon([b[1],b[2],t[2],t[1]],palette.side,"rgba(255,255,255,.12)");polygon(t,palette.top,"rgba(255,255,255,.28)");};
    const statusPalette=item=>{const risk=item.row&&(item.row.status==="Gargalo"||item.row.status==="Sem operador"||item.row.status==="Habilidade pendente"),attention=item.row?.status==="Atenção";return risk?{front:"#6e383c",side:"#492629",top:"#c97878"}:attention?{front:"#72582f",side:"#49391f",top:"#d6a65d"}:item.row?{front:"#3c5549",side:"#283b32",top:"#86a995"}:{front:"#34363a",side:"#202124",top:"#8c8f96"};};
    const drawItem=(item,time)=>{const scale=Number(item.scale)||1,[baseW,baseD,baseH]=profiles[item.model]||[1,1,1],w=baseW*scale,d=baseD*scale,h=baseH*scale,palette=statusPalette(item),selected=item.id===ui.twinSelectedItemId||item.row?.operation.id===ui.twinOperationId;ctx.save();if(selected){ctx.shadowColor="#f4f4f5";ctx.shadowBlur=18+Math.sin(time/320)*4;}
      if(item.model==="rack"){box(item,w,d,.12,0,palette);for(let level=.1;level<h;level+=.72)box(item,w,d,.08,level,{front:"#55585e",side:"#2f3135",top:"#9a9ca2"});for(const sx of [-w/2+.08,w/2-.08]){const leg={...item,...world(item,sx,0)};leg.x=world(item,sx,0).x;leg.z=world(item,sx,0).z;box(leg,.12,d,h,0,{front:"#404349",side:"#27292d",top:"#a1a1aa"});}}
      else if(item.model==="pallet"){box(item,w,d,.14,0,{front:"#5b4b38",side:"#3e3327",top:"#8e795e"});for(let i=0;i<3;i++){const p=world(item,(i-1)*.26,0);box({...item,x:p.x,z:p.z},.23,.48,.42,.14,palette);}}
      else if(item.model==="cone"){box(item,.3,.3,.08,0,{front:"#815d27",side:"#5a401b",top:"#d6a65d"});const p={...item};box(p,.13,.13,.45,.08,{front:"#b8792f",side:"#734a1d",top:"#f0c477"});}
      else if(item.model==="conveyor"){box(item,w,d,.62,.15,palette);for(let z=-d/2+.25;z<d/2;z+=.38){const p=world(item,0,z);box({...item,x:p.x,z:p.z,r:item.r},w*.9,.07,.07,.79,{front:"#9ca0a7",side:"#64676d",top:"#d4d4d8"});}}
      else if(item.model==="forklift"){box(item,w,d*.6,.62,.08,{front:"#8a6b32",side:"#56431f",top:"#d6a65d"});box(item,w*.62,d*.4,.5,.7,palette);const fork=world(item,0,d*.55);box({...item,x:fork.x,z:fork.z},w*.78,d*.48,.08,.06,{front:"#777a81",side:"#3e4045",top:"#c8c9cd"});}
      else if(item.model==="qc"||item.model==="bench"){box(item,w,d,.16,.72,palette);for(const lx of [-w*.4,w*.4]){const p=world(item,lx,0);box({...item,x:p.x,z:p.z},.12,d*.72,.72,0,{front:"#4d5056",side:"#2c2e32",top:"#85888e"});}box(item,w*.48,.12,.48,1.0,{front:"#111214",side:"#222429",top:item.row?palette.top:"#71717a"});}
      else if(item.model==="cart"){box(item,w,d,.12,.72,palette);for(const lx of [-w*.42,w*.42]){const p=world(item,lx,0);box({...item,x:p.x,z:p.z},.08,d*.85,.82,0,{front:"#55585e",side:"#303238",top:"#a1a1aa"});}}
      else if(item.model==="shelf"){box(item,w,d,.08,0,palette);for(let level=.12;level<h;level+=.48)box(item,w,d,.06,level,{front:"#4b4e54",side:"#292b2f",top:"#8e9198"});}
      else if(item.model==="arch"){box(item,w,d,.35,.05,palette);box(item,.14,d,1,.38,{front:"#55585e",side:"#303238",top:"#b4b5ba"});}
      else{box(item,w,d,h,0,palette);box(item,w*.58,.08,h*.26,h*.48,{front:"#0d0e10",side:"#18191c",top:item.row?palette.top:"#a1a1aa"});}
      ctx.restore();const center=project(item.x,item.z,h+item.y+.08),hasInfo=Boolean(item.row||item.resource||["chamber","oven","packer","forklift"].includes(item.model));if(hasInfo&&visual.visibility.indicators!==false){const risk=item.row&&(item.row.pending||["Gargalo","Sem operador","Habilidade pendente"].includes(item.row.status)),attention=item.row?.status==="Atenção",marker=project(item.x,item.z,h+item.y+.42),radius=selected?10:8,color=risk?"#c97878":attention?"#d6a65d":"#86a995";ctx.save();ctx.shadowColor=color;ctx.shadowBlur=selected?18:9;ctx.fillStyle="rgba(17,18,20,.94)";ctx.strokeStyle=color;ctx.lineWidth=selected?2.5:1.5;ctx.beginPath();ctx.arc(marker.x,marker.y,radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle="#f4f4f5";ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="900 "+(selected?"10":"8")+"px Inter,system-ui,sans-serif";ctx.fillText(risk||attention?"!":"i",marker.x,marker.y+.5);ctx.restore();scene.hits.push({item,x:marker.x,y:marker.y,radius:radius+9});}else{scene.hits.push({item,x:center.x,y:center.y,radius:24});}if(item.row)scene.stations.push({operationId:item.row.operation.id,x:center.x,y:center.y,item});
      if(item.row?.operator&&visual.visibility.operators!==false){const person=project(item.x,item.z,h+item.y+.75);ctx.save();ctx.shadowColor="rgba(244,244,245,.75)";ctx.shadowBlur=10;ctx.fillStyle="#f4f4f5";ctx.beginPath();ctx.arc(person.x,person.y-6,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#a1a1aa";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(person.x,person.y);ctx.lineTo(person.x,person.y+14);ctx.stroke();ctx.restore();}};
    scene.draw=(time=0)=>{if(!document.body.contains(canvas))return;ctx.clearRect(0,0,scene.width,scene.height);scene.stations=[];scene.hits=[];const gradient=ctx.createRadialGradient(scene.width*.55,scene.height*.32,10,scene.width*.5,scene.height*.55,scene.width*.72);gradient.addColorStop(0,"#2c2e33");gradient.addColorStop(.5,"#17191c");gradient.addColorStop(1,"#090a0c");ctx.fillStyle=gradient;ctx.fillRect(0,0,scene.width,scene.height);
      for(let i=0;i<52;i++){const x=i*97%scene.width,y=i*53%Math.max(1,scene.height),a=.06+.07*Math.sin(time/900+i);ctx.fillStyle="rgba(244,244,245,"+a+")";ctx.fillRect(x,y,1,1);}const floor=[project(-5,-10,0),project(5,-10,0),project(5,10,0),project(-5,10,0)];polygon(floor,"#17191c","rgba(212,212,216,.35)");if(visual.visibility.corridors!==false){ctx.lineWidth=1;ctx.strokeStyle="rgba(161,161,170,.075)";for(let x=-5;x<=5;x++){const a=project(x,-10,0),b=project(x,10,0);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}for(let z=-10;z<=10;z++){const a=project(-5,z,0),b=project(5,z,0);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}
      if(visual.visibility.sectors!==false)for(const zone of layout.zones){const q=[project(zone.x-zone.w/2,zone.z-zone.d/2,.01),project(zone.x+zone.w/2,zone.z-zone.d/2,.01),project(zone.x+zone.w/2,zone.z+zone.d/2,.01),project(zone.x-zone.w/2,zone.z+zone.d/2,.01)];ctx.save();ctx.globalAlpha=.16;polygon(q,zone.color,zone.color);ctx.restore();if(visual.visibility.labels!==false){const label=project(zone.x,zone.z-zone.d/2+.38,.03);ctx.save();ctx.textAlign="center";ctx.font="800 9px Inter,system-ui,sans-serif";ctx.fillStyle="#d4d4d8";ctx.fillText(zone.name.toUpperCase(),label.x,label.y);ctx.restore();}}
      if(visual.visibility.structure!==false){const wallBack=[project(-5,10,0),project(5,10,0),project(5,10,3.8),project(-5,10,3.8)],wallSide=[project(-5,-10,0),project(-5,10,0),project(-5,10,3.8),project(-5,-10,3.8)];ctx.save();ctx.globalAlpha=.22;polygon(wallBack,"#34363a","rgba(244,244,245,.24)");polygon(wallSide,"#202124","rgba(244,244,245,.18)");ctx.restore();for(let z=-7;z<=7;z+=7){const a=project(-4.7,z,3.55),b=project(4.7,z,3.55);ctx.strokeStyle="rgba(244,244,245,.32)";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}
      const visibleItems=physicalItems.filter(itemVisible),routed=visibleItems.filter(item=>item.row).sort((a,b)=>Number(a.row.operation.sequence||0)-Number(b.row.operation.sequence||0));ctx.setLineDash([5,7]);ctx.lineWidth=2;ctx.strokeStyle="rgba(212,212,216,.4)";ctx.beginPath();routed.forEach((item,index)=>{const p=project(item.x,item.z,.18);index?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);});ctx.stroke();ctx.setLineDash([]);
      const ordered=[...visibleItems].sort((a,b)=>{const s=Math.sin(scene.yaw),c=Math.cos(scene.yaw);return (a.x*s+a.z*c)-(b.x*s+b.z*c);});ordered.forEach(item=>drawItem(item,time));if(visual.visibility.labels!==false){const title=project(-4.7,-9.55,.05);ctx.fillStyle="#d4d4d8";ctx.font="800 10px Inter,system-ui,sans-serif";ctx.fillText("EAP · MODELO.ATT.1 · GALPÃO 10 × 20 M",title.x,title.y);}};
    const closeInspector=()=>{if(!inspector)return;inspector.hidden=true;scene.inspectorPinned=false;};
    const describe=hit=>{
      if(!inspector||!hit)return;const item=hit.item,zone=layout.zones.find(area=>area.id===item.zone),row=item.row,resource=row?.resource,status=row?.status||resource?.status||"Disponível",utilization=row?.resourceCapacity?Math.min(999,row.capacity/row.resourceCapacity*100):0,available=row?.pending?null:Math.max(0,(row?.resourceCapacity||0)-(row?.capacity||0));
      const operationOptions=metrics.rows.map(candidate=>'<option value="'+candidate.operation.id+'" '+(candidate.operation.id===row?.operation?.id?'selected':'')+'>'+esc(twinProductLabel(candidate.product)+' · '+candidate.operation.name)+'</option>').join(''),companyIds=new Set(products.map(product=>product.companyId)),operatorOptions=operationalOperators().filter(operator=>(operator.links||[]).some(link=>companyIds.has(link.companyId)&&link.status!=="Inativo")).map(operator=>'<option value="'+operator.id+'" '+(operator.id===row?.operator?.id?'selected':'')+'>'+esc(operator.name)+'</option>').join(''),planItem=scenario.planning?.items?.find(entry=>entry.productId===row?.product?.id);
      document.querySelector(".twin-live-dock")?.removeAttribute("open");inspector.hidden=false;inspector.innerHTML='<button type="button" class="twin-inspector-close" aria-label="Fechar informações">×</button><span>'+esc(zone?.name||"CHÃO DE FÁBRICA")+'</span><strong>'+esc(resource?.name||item.name)+'</strong><small>'+esc(item.resource?"Recurso "+item.resource+(item.center?" · "+item.center:""):item.name)+'</small><div class="twin-inspector-grid"><div><span>Produto</span><b>'+esc(row?.product?twinProductLabel(row.product):"Não vinculado")+'</b></div><div><span>Operação</span><b>'+esc(row?.operation?.name||"Sem operação vinculada")+'</b></div><div><span>Capacidade</span><b>'+(row?.pending?'Tempo pendente':row?fmt(row.capacity)+' un./dia':'Não calculada')+'</b></div><div><span>Operador</span><b>'+esc(row?.operator?.name||"Nenhum operador")+'</b></div><div><span>Disponibilidade</span><b>'+esc(status)+'</b></div><div><span>Utilização</span><b>'+(row?.pending?'Pendente':row?pct(utilization):'—')+'</b></div><div><span>Capacidade livre</span><b>'+(available==null?'Não calculada':fmt(available)+' un./dia')+'</b></div><div><span>Centro de trabalho</span><b>'+esc(row?.workCenter?.name||item.center||"Não definido")+'</b></div></div>'+(row?'<div class="twin-context-actions"><strong>AJUSTES RÁPIDOS NESTE POSTO</strong><label>Operação<select data-twin-inspector-operation>'+operationOptions+'</select></label><button type="button" data-twin-inspector-resource '+(!resource?'disabled':'')+'>Vincular operação a este recurso</button><label>Operador<select data-twin-inspector-operator><option value="">Selecione</option>'+operatorOptions+'</select></label><button type="button" data-twin-inspector-assign>Vincular operador</button><label>Meta de '+esc(twinProductLabel(row.product))+'<input data-twin-inspector-target type="number" min="0" step="1" value="'+Number(planItem?.targetQty||0)+'"></label></div>':'');
      if(ui.twinEditMode){ui.twinSelectedItemId=item.id;const locked=Boolean(visual.items[item.id]?.locked);inspector.insertAdjacentHTML("beforeend",'<div class="twin-object-editor"><strong>EDIÇÃO VISUAL DO ELEMENTO</strong><small>Altera somente a representação deste cenário.</small><div class="twin-transform-grid"><span>Posição X <b>'+Number(item.x).toFixed(2)+'</b><button data-action="twin-visual-item-step" data-item-id="'+item.id+'" data-field="x" data-delta="-.25">−</button><button data-action="twin-visual-item-step" data-item-id="'+item.id+'" data-field="x" data-delta=".25">＋</button></span><span>Posição Z <b>'+Number(item.z).toFixed(2)+'</b><button data-action="twin-visual-item-step" data-item-id="'+item.id+'" data-field="z" data-delta="-.25">−</button><button data-action="twin-visual-item-step" data-item-id="'+item.id+'" data-field="z" data-delta=".25">＋</button></span><span>Altura <b>'+Number(item.y||0).toFixed(2)+'</b><button data-action="twin-visual-item-step" data-item-id="'+item.id+'" data-field="y" data-delta="-.1">−</button><button data-action="twin-visual-item-step" data-item-id="'+item.id+'" data-field="y" data-delta=".1">＋</button></span><span>Rotação <b>'+Math.round(Number(item.r||0)*180/Math.PI)+'°</b><button data-action="twin-visual-item-step" data-item-id="'+item.id+'" data-field="r" data-delta="-.261799">↶</button><button data-action="twin-visual-item-step" data-item-id="'+item.id+'" data-field="r" data-delta=".261799">↷</button></span><span>Escala <b>'+Number(item.scale||1).toFixed(2)+'×</b><button data-action="twin-visual-item-step" data-item-id="'+item.id+'" data-field="scale" data-delta="-.1">−</button><button data-action="twin-visual-item-step" data-item-id="'+item.id+'" data-field="scale" data-delta=".1">＋</button></span></div><div class="twin-object-actions"><button data-action="twin-visual-item-lock" data-item-id="'+item.id+'">'+(locked?'Desbloquear posição':'Bloquear posição')+'</button><button data-action="twin-visual-item-restore" data-item-id="'+item.id+'">Restaurar original</button><button data-action="twin-visual-item-hide" data-item-id="'+item.id+'">Ocultar elemento</button></div></div>');}
      const plannedInput=inspector.querySelector("[data-twin-inspector-target]");if(plannedInput){plannedInput.value=Number(planItem?.plannedQty||0);const plannedLabel=plannedInput.closest("label");if(plannedLabel?.firstChild)plannedLabel.firstChild.textContent="Quantidade planejada · "+twinProductLabel(row.product);}
      inspector.querySelector(".twin-inspector-close")?.addEventListener("click",closeInspector);inspector.querySelector("[data-twin-inspector-resource]")?.addEventListener("click",()=>{const operationId=inspector.querySelector("[data-twin-inspector-operation]")?.value;if(operationId&&resource)twinAssignResource(operationId,resource.id);});inspector.querySelector("[data-twin-inspector-assign]")?.addEventListener("click",()=>{const operationId=inspector.querySelector("[data-twin-inspector-operation]")?.value,operatorId=inspector.querySelector("[data-twin-inspector-operator]")?.value;if(!operatorId)return toast("Selecione um operador.","error");twinAssignOperator(operationId,operatorId);});plannedInput?.addEventListener("change",event=>twinSetPlanned(row.product.id,event.target.value));scene.inspectorPinned=true;
    };
    let raf=0,lastFrame=0,running=false,animateUntil=0;const cameraKeys=Object.keys(TWIN_CAMERA_DEFAULT);
    const animate=time=>{updateWalk(time);let moving=false;for(const key of cameraKeys){const delta=scene.target[key]-scene[key];if(Math.abs(delta)>=.0005)moving=true;scene[key]+=Math.abs(delta)<.0005?delta:delta*.16;}const walking=scene.mode==="walk"&&scene.walk.keys.size>0,shouldPaint=scene.needsDraw||moving||walking||time<animateUntil;if(document.visibilityState==="visible"&&shouldPaint&&time-lastFrame>=DEVICE_PROFILE.motionFrameMs){scene.draw(time);scene.needsDraw=false;lastFrame=time;if(compass)compass.style.setProperty("--twin-yaw",(-scene.yaw)+"rad");}if(moving||walking||time<animateUntil){raf=requestAnimationFrame(animate);}else{running=false;raf=0;}};
    scene.requestDraw=(duration=0)=>{scene.needsDraw=true;animateUntil=Math.max(animateUntil,performance.now()+duration);if(!running){running=true;raf=requestAnimationFrame(animate);}};
    const resumeTwin=()=>{if(document.visibilityState==="visible")scene.requestDraw(160);};
    scene.requestDraw(420);const resizeObserver=new ResizeObserver(resize);twinAnimationStop=()=>{cancelAnimationFrame(raf);running=false;resizeObserver.disconnect();document.removeEventListener("keydown",walkKeyDown);document.removeEventListener("keyup",walkKeyUp);document.removeEventListener("mousemove",walkMouseMove);document.removeEventListener("pointerlockchange",walkPointerLockChange);document.removeEventListener("visibilitychange",resumeTwin);twinRememberCamera(scene);if(twinScene===scene)twinScene=null;};document.addEventListener("visibilitychange",resumeTwin);resizeObserver.observe(wrap);resize();
    const nearest=event=>{const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top,hit=[...scene.hits].sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0],distance=hit?Math.hypot(hit.x-x,hit.y-y):Infinity;return hit&&distance<(hit.radius||24)?hit:null;};
    const setImmediateCamera=values=>{Object.assign(scene,values);Object.assign(scene.target,values);scene.requestDraw?.(120);};
    const gestureFromPointers=()=>{const points=[...scene.pointers.values()];if(points.length<2)return null;return {distance:Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y),x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2};};
    canvas.addEventListener("contextmenu",event=>event.preventDefault());
    canvas.addEventListener("pointerdown",event=>{canvas.focus({preventScroll:true});const editHit=ui.twinEditMode?nearest(event):null;scene.editItem=editHit?.item&&!editHit.item.locked?editHit.item:null;if(editHit){ui.twinSelectedItemId=editHit.item.id;describe(editHit);}scene.pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});scene.dragging=true;scene.moved=false;scene.dragMode=scene.mode==="walk"?"look":scene.editItem?"item":event.shiftKey||event.button===1||event.button===2?"pan":"orbit";scene.lastX=event.clientX;scene.lastY=event.clientY;if(scene.pointers.size>1)scene.gesture=gestureFromPointers();canvas.setPointerCapture(event.pointerId);});
    canvas.addEventListener("pointermove",event=>{if(!scene.dragging){const hit=nearest(event);canvas.style.cursor=ui.twinEditMode&&hit&&!hit.item.locked?"move":hit?"pointer":scene.mode==="walk"?"crosshair":"grab";return;}scene.pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});if(scene.pointers.size>1&&scene.mode!=="walk"){const next=gestureFromPointers(),previous=scene.gesture;if(previous&&next){const ratio=previous.distance?next.distance/previous.distance:1;setImmediateCamera({zoom:Math.max(.5,Math.min(2.35,scene.zoom*ratio)),panX:scene.panX+(next.x-previous.x),panY:scene.panY+(next.y-previous.y)});if(Math.abs(next.distance-previous.distance)+Math.abs(next.x-previous.x)+Math.abs(next.y-previous.y)>2)scene.moved=true;}scene.gesture=next;return;}const dx=event.clientX-scene.lastX,dy=event.clientY-scene.lastY;if(Math.abs(dx)+Math.abs(dy)>3)scene.moved=true;if(scene.dragMode==="look"){scene.walk.heading+=dx*.006;scene.walk.look=Math.max(-.08,Math.min(.26,scene.walk.look-dy*.003));scene.target.yaw=scene.walk.heading;scene.requestDraw?.(160);}else if(scene.dragMode==="item"&&scene.editItem){const unit=Math.min(scene.width/14,scene.height/23)*scene.zoom,rx=dx/unit,rz=dy/(Math.max(.2,Math.sin(scene.tilt))*unit),c=Math.cos(scene.yaw),s=Math.sin(scene.yaw),worldDx=rx*c+rz*s,worldDz=-rx*s+rz*c;scene.editItem.x=Math.max(-4.7,Math.min(4.7,scene.editItem.x+worldDx));scene.editItem.z=Math.max(-9.7,Math.min(9.7,scene.editItem.z+worldDz));visual.items[scene.editItem.id]={...(visual.items[scene.editItem.id]||{}),x:scene.editItem.x,z:scene.editItem.z};scenario.updatedAt=new Date().toISOString();scene.requestDraw?.(120);}else if(scene.dragMode==="pan")setImmediateCamera({panX:scene.panX+dx,panY:scene.panY+dy});else setImmediateCamera({yaw:scene.yaw+dx*.006,tilt:Math.max(.26,Math.min(1.46,scene.tilt-dy*.004))});scene.lastX=event.clientX;scene.lastY=event.clientY;});
    const endPointer=event=>{const wasMoved=scene.moved,movedItem=scene.dragMode==="item"&&scene.editItem;scene.pointers.delete(event.pointerId);scene.gesture=gestureFromPointers();if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);if(scene.pointers.size){const point=[...scene.pointers.values()][0];scene.lastX=point.x;scene.lastY=point.y;return;}scene.dragging=false;twinRememberCamera(scene);if(movedItem){setSaveState("saving","Posição visual alterada · salve o cenário");toast("Elemento reposicionado apenas no layout visual.","success");scene.editItem=null;}if(wasMoved)return;const hit=nearest(event);if(!hit){closeInspector();return;}describe(hit);if(hit.item.row){if(ui.twinOperatorId){const operatorId=ui.twinOperatorId;ui.twinOperatorId=null;twinAssignOperator(hit.item.row.operation.id,operatorId);}else{ui.twinOperationId=hit.item.row.operation.id;scene.draw(performance.now());}}};
    canvas.addEventListener("pointerup",endPointer);canvas.addEventListener("pointercancel",endPointer);
    canvas.addEventListener("wheel",event=>{event.preventDefault();twinSetCamera({zoom:(scene.target?.zoom||scene.zoom)*(event.deltaY>0?.9:1.11)});},{passive:false});
    canvas.addEventListener("dblclick",event=>{if(scene.mode==="walk"){canvas.requestPointerLock?.();return;}const hit=nearest(event);if(!hit)return;ui.twinOperationId=hit.item.row?.operation.id||ui.twinOperationId;twinSetCamera({centerX:hit.item.x,centerZ:hit.item.z,zoom:1.92,tilt:.56,panX:0,panY:42},"selected");describe(hit);});
    const walkKeyDown=event=>{if(scene.mode!=="walk")return;const key=String(event.key||"").toLowerCase();if(key==="escape"){event.preventDefault();twinCamera("walk-exit");return;}const allowed=["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift","r","f"];if(!allowed.includes(key))return;event.preventDefault();scene.walk.keys.add(key);if(key==="r"||key==="f")scene.walk.height=Math.max(1.2,Math.min(2.25,scene.walk.height+(key==="r"?.08:-.08)));scene.requestDraw?.(140);};
    const walkKeyUp=event=>{scene.walk.keys.delete(String(event.key||"").toLowerCase());scene.requestDraw?.(220);};
    const walkMouseMove=event=>{if(scene.mode!=="walk"||document.pointerLockElement!==canvas)return;scene.walk.heading+=event.movementX*.003;scene.walk.look=Math.max(-.08,Math.min(.26,scene.walk.look-event.movementY*.0025));scene.requestDraw?.(180);};
    document.addEventListener("keydown",walkKeyDown);document.addEventListener("keyup",walkKeyUp);document.addEventListener("mousemove",walkMouseMove);
    const pointerButton=walkHud.querySelector("[data-twin-walk-pointer]");
    const walkPointerLockChange=()=>{if(pointerButton)pointerButton.textContent=document.pointerLockElement===canvas?"Mouse capturado · Esc libera":"Olhar com o mouse";};
    document.addEventListener("pointerlockchange",walkPointerLockChange);
    pointerButton?.addEventListener("click",()=>{canvas.focus({preventScroll:true});canvas.requestPointerLock?.();});
    walkHud.querySelectorAll("[data-twin-walk-key]").forEach(button=>{const key=button.dataset.twinWalkKey;let pressedAt=0;const start=event=>{event.preventDefault();pressedAt=performance.now();scene.walk.keys.add(key);scene.requestDraw?.(180);canvas.focus({preventScroll:true});};const stop=event=>{event?.preventDefault?.();const quick=performance.now()-pressedAt<260;scene.walk.keys.delete(key);if(quick)scene.walkStep?.(key);else scene.requestDraw?.(180);};button.addEventListener("pointerdown",start);button.addEventListener("pointerup",stop);button.addEventListener("pointercancel",stop);button.addEventListener("pointerleave",event=>{if(event.buttons)stop(event);});});
    canvas.addEventListener("keydown",event=>{if(scene.mode==="walk")return;const commands={"+":"zoom-in","=":"zoom-in","-":"zoom-out","ArrowLeft":"pan-left","ArrowRight":"pan-right","q":"rotate-left","e":"rotate-right","0":"reset"},command=commands[event.key];if(!command)return;event.preventDefault();twinCamera(command);});
  }

  function renderBottlenecks() {
    const alerts=allAlerts(),operations=capacityScopeOperations(),diagnostics=capacityDiagnostics();
    const map=diagnostics.resources.map(item=>{
      const load=item.utilization==null?'Meta pendente':pct(item.utilization)+' de carga';
      const detail=item.operations.length?fmt(item.operations.length)+' operação(ões) do roteiro oficial':'Sem operação no roteiro oficial';
      return '<button class="heat-cell '+item.tone+'" data-detail="resource" data-id="'+item.resource.id+'"><strong>'+esc(item.resource.name||item.resource.code)+'</strong><span>'+esc(resourceOfficialDescription(item.resource))+'</span><small>'+esc(load)+' · '+esc(detail)+'</small></button>';
    }).join('');
    const alertRows=alerts.map(a=>'<div class="alert '+(a.level==='Atenção'?'warn':a.level==='Oportunidade'?'good':'')+'"><span class="alert-icon">'+(a.level==='Oportunidade'?'△':'!')+'</span><div><strong>'+esc(a.title)+'</strong><p><b>Causa:</b> '+esc(a.cause)+'</p><p><b>Impacto:</b> '+esc(a.impact)+'</p><p><b>Ação:</b> '+esc(a.action)+'</p></div>'+statusBadge(a.level)+'</div>').join('');
    return intro("Gargalos e indicadores", "Diagnóstico calculado a partir do roteiro oficial, demanda informada, tempos, recursos e habilidades.", '<button class="btn teal" data-action="improvement-assistant">✦ Assistente de melhoria</button>')+missingDemandNotice(visibleProducts(),"carga e utilização por recurso")+'<div class="kpi-grid"><div class="kpi danger"><span class="label">Críticos</span><strong>'+alerts.filter(a=>a.level==='Crítico').length+'</strong><small>ação imediata</small></div><div class="kpi warning"><span class="label">Atenção</span><strong>'+alerts.filter(a=>a.level==='Atenção').length+'</strong><small>monitoramento</small></div><div class="kpi danger"><span class="label">Sobrecarregados</span><strong>'+diagnostics.overloaded.length+'</strong><small>acima do limite</small></div><div class="kpi blue"><span class="label">Capacidade livre</span><strong>'+diagnostics.idle.length+'</strong><small>oportunidades</small></div><div class="kpi warning"><span class="label">Metas pendentes</span><strong>'+diagnostics.pending.length+'</strong><small>recurso sem carga calculável</small></div><div class="kpi"><span class="label">Dependência única</span><strong>'+operations.filter(o=>qualifiedOperators(o).length===1).length+'</strong><small>risco de cobertura</small></div></div><div class="grid two"><div class="card"><div class="card-head"><div><h3>Mapa de capacidade por recurso</h3><p>Carga real sobre a disponibilidade efetiva; eficiência permanece um fator separado</p></div></div><div class="card-body"><div class="heat-grid">'+map+'</div></div></div><div class="card"><div class="card-head"><div><h3>Alertas classificados</h3><p>'+alerts.length+' ocorrências no escopo</p></div></div><div class="alert-list">'+(alertRows||'<div class="empty"><strong>Nenhuma ocorrência confirmada.</strong></div>')+'</div></div></div>';
  }

  function renderReports() {
    const reports=[['capacity','Capacidade por produto','Capacidade teórica, real, demanda e memória de cálculo'],['resources','Capacidade por recurso','Utilização, operações, produtos e gargalos'],['operators','Capacidade por operador','Carga, disponibilidade e distribuição multiempresa'],['skills','Matriz de habilidades','Cobertura, especialistas e riscos de dependência'],['scenarios','Comparativo de cenários','Distribuições, capacidades e ganhos estimados'],['group','Visão consolidada EAP','Comparação entre VRA, FAM e ES']];
    const results=visibleProducts().map(p=>({p,r:productCapacity(p)}));
    return intro("Relatórios", "Documentos profissionais com identidade EAP, filtros, parâmetros e memória de cálculo.", '<button class="btn secondary" data-action="export-report">↓ Exportar Excel</button><button class="btn teal" data-action="print-report">▧ Gerar PDF</button>')+'<div class="grid three">'+reports.map(r=>'<button class="card" data-report="'+r[0]+'" style="text-align:left"><div class="card-body"><span class="entity-icon">▧</span><h3 style="margin-top:12px">'+r[1]+'</h3><p class="muted">'+r[2]+'</p></div></button>').join('')+'</div><div class="card" style="margin-top:16px" id="report-area"><div class="print-header"><strong>EAP — ESTRANHO AUDIO PARTS</strong><h1>Relatório de Capacidade Produtiva</h1><p>Gerado em '+new Date().toLocaleString('pt-BR')+' · '+esc(companyOf(ui.company)?.code||'Grupo EAP')+'</p></div><div class="card-head"><div><h3>Prévia · Capacidade por produto</h3><p>Parâmetro: '+state.settings.defaultMinutes+' minutos produtivos por operador/dia</p></div></div><div class="table-wrap"><table><thead><tr><th>Empresa</th><th>Produto</th><th>Demanda</th><th>Teórica</th><th>Real</th><th>Atendimento</th><th>Saldo</th><th>Gargalo</th></tr></thead><tbody>'+results.map(x=>'<tr><td>'+esc(companyOf(x.p.companyId)?.code)+'</td><td><strong>'+esc(x.p.code)+'</strong> · '+esc(x.p.name)+'</td><td>'+fmt(x.r.demand)+'</td><td>'+fmt(x.r.theoretical)+'</td><td>'+fmt(x.r.real)+'</td><td>'+pct(x.r.attendance)+'</td><td>'+fmt(x.r.difference)+'</td><td>'+esc(x.r.bottleneck?.name||'—')+'</td></tr>').join('')+'</tbody></table></div></div>';
  }

  function auditJson(value){if(value==null||value==="")return null;try{return typeof value==="string"?JSON.parse(value):value;}catch{return value;}}
  function auditDate(value){return new Date(value).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo",dateStyle:"short",timeStyle:"medium"});}
  function auditDay(value){return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(value));}
  function auditValue(value){if(value==null||value==="")return "Não registrado";return typeof value==="string"?value:JSON.stringify(value,null,2);}
  function auditActionLabel(value){return ({create:"Criação",update:"Alteração",delete:"Exclusão",archive:"Arquivamento",restore:"Restauração",inactivate:"Inativação",reactivate:"Reativação",login:"Entrada no sistema",logout:"Saída do sistema",version:"Nova versão",clear_target:"Meta removida",update_target:"Meta atualizada"})[value]||String(value||"Ação").replaceAll("_"," ");}
  function auditDiffRows(entry){
    const before=auditJson(entry.before_value),after=auditJson(entry.after_value);
    if(before&&after&&typeof before==="object"&&typeof after==="object"&&!Array.isArray(before)&&!Array.isArray(after)){
      const keys=[...new Set([...Object.keys(before),...Object.keys(after)])].filter(key=>JSON.stringify(before[key])!==JSON.stringify(after[key]));
      if(keys.length)return keys.map(key=>'<article class="audit-diff-row"><strong>'+esc(key)+'</strong><div><span>ANTES</span><pre>'+esc(auditValue(before[key]))+'</pre></div><div><span>DEPOIS</span><pre>'+esc(auditValue(after[key]))+'</pre></div></article>').join('');
    }
    if(before!=null||after!=null)return '<article class="audit-diff-row full"><strong>Registro completo</strong><div><span>ANTES</span><pre>'+esc(auditValue(before))+'</pre></div><div><span>DEPOIS</span><pre>'+esc(auditValue(after))+'</pre></div></article>';
    return '<p class="muted audit-no-snapshot">Esta ocorrência preserva a identificação, o responsável e o horário, mas não possui fotografia anterior/posterior.</p>';
  }
  function auditEntries(scope){
    const ownEmail=String(currentUser.email||"").toLowerCase(),base=(audit||[]).filter(entry=>scope==="all"||String(entry.actor_email||"").toLowerCase()===ownEmail);
    const query=normalizedKey(ui.auditQuery),from=ui.auditDateFrom,to=ui.auditDateTo;
    return base.filter(entry=>{
      const day=auditDay(entry.created_at),haystack=normalizedKey([entry.summary,entry.actor_email,entry.entity_type,entry.entity_id,entry.action,entry.reason].join(" "));
      return (!query||haystack.includes(query))&&(ui.auditAction==="all"||entry.action===ui.auditAction)&&(ui.auditModule==="all"||entry.entity_type===ui.auditModule)&&(scope!=="all"||ui.auditUser==="all"||entry.actor_email===ui.auditUser)&&(!from||day>=from)&&(!to||day<=to);
    });
  }
  function renderAuditPanel(scope){
    const general=scope==="all";
    if(general&&!can("view_audit_all"))return "";
    if(!general&&!can("view_own_history"))return '<div class="permission-wall card"><span>◷</span><h3>Histórico individual restrito</h3><p>Solicite a permissão de consulta do próprio histórico a um administrador.</p></div>';
    const scoped=(audit||[]).filter(entry=>general||String(entry.actor_email||"").toLowerCase()===String(currentUser.email||"").toLowerCase()),entries=auditEntries(scope);
    const actions=[...new Set(scoped.map(entry=>entry.action).filter(Boolean))].sort(),modules=[...new Set(scoped.map(entry=>entry.entity_type).filter(Boolean))].sort(),users=[...new Set(scoped.map(entry=>entry.actor_email).filter(Boolean))].sort();
    const rows=entries.map(entry=>'<details class="audit-entry"><summary><time>'+esc(auditDate(entry.created_at))+'</time><span><strong>'+esc(entry.summary||auditActionLabel(entry.action))+'</strong><small>'+esc(entry.actor_email||"Sistema")+' · '+esc(entry.entity_type||"sistema")+(entry.entity_id?' · '+esc(entry.entity_id):'')+'</small></span><b>'+esc(auditActionLabel(entry.action))+'</b></summary><div class="audit-entry-body">'+(entry.reason?'<p><strong>Motivo:</strong> '+esc(entry.reason)+'</p>':'')+'<div class="audit-diff-list">'+auditDiffRows(entry)+'</div></div></details>').join('');
    return '<section class="audit-center" data-audit-scope="'+scope+'"><div class="audit-center-head"><div><span>'+esc(general?'AUDITORIA GERAL':'HISTÓRICO INDIVIDUAL')+'</span><h2>'+esc(general?'Registro de auditoria do sistema':'Meu histórico')+'</h2><p>'+esc(general?'Alterações de usuários e módulos, disponíveis somente a perfis autorizados.':'Ações realizadas pela conta atualmente conectada, sem exposição do histórico de terceiros.')+'</p></div><div class="actions"><button class="btn secondary" id="refresh-audit">↻ Atualizar</button>'+(general&&can("export_audit")?'<button class="btn teal" data-action="audit-export">↓ Exportar auditoria</button>':'')+'</div></div><div class="filters audit-filters"><label><span>Pesquisar</span><input id="audit-search" value="'+esc(ui.auditQuery)+'" placeholder="Registro, módulo ou ação"></label><label><span>De</span><input id="audit-date-from" type="date" value="'+esc(ui.auditDateFrom)+'"></label><label><span>Até</span><input id="audit-date-to" type="date" value="'+esc(ui.auditDateTo)+'"></label><label><span>Módulo</span><select id="audit-module"><option value="all">Todos</option>'+modules.map(value=>'<option value="'+esc(value)+'" '+(ui.auditModule===value?'selected':'')+'>'+esc(value)+'</option>').join('')+'</select></label><label><span>Ação</span><select id="audit-action"><option value="all">Todas</option>'+actions.map(value=>'<option value="'+esc(value)+'" '+(ui.auditAction===value?'selected':'')+'>'+esc(auditActionLabel(value))+'</option>').join('')+'</select></label>'+(general?'<label><span>Usuário</span><select id="audit-user"><option value="all">Todos</option>'+users.map(value=>'<option value="'+esc(value)+'" '+(ui.auditUser===value?'selected':'')+'>'+esc(value)+'</option>').join('')+'</select></label>':'')+'</div><div class="audit-result-count">'+fmt(entries.length)+' registro(s) encontrado(s)</div><div class="audit-entry-list">'+(rows||'<div class="empty"><div class="empty-icon">◷</div><strong>Nenhum registro neste filtro</strong><p>Altere o período ou os critérios de pesquisa.</p></div>')+'</div></section>';
  }

  function themeDotOption(theme) {
    const colors=theme.colors,active=theme.id===appearance.theme;
    return `<button type="button" class="theme-dot-option ${active?"active":""}" data-theme-choice="${theme.id}" aria-pressed="${active}" title="Aplicar tema ${esc(theme.name)}" style="--theme-dot-bg:${colors.bg};--theme-dot-panel:${colors.panel};--theme-dot-primary:${colors.primary};--theme-dot-accent:${colors.accent}"><span class="theme-dot" aria-hidden="true"><i>✓</i></span><strong>${esc(theme.name)}</strong></button>`;
  }
  function renderAppearanceSettings() {
    const theme=themeById(appearance.theme),curatedThemes=THEME_OPTIONS.filter(item=>CURATED_THEME_IDS.includes(item.id));
    return `<section id="appearance-settings" class="card theme-compact-settings">
      <div class="card-head"><div><span class="access-pane-kicker">TEMA</span><h3>Tema</h3><p>Escolha uma cor para o ambiente. A aplicação é imediata e fica salva no seu usuário.</p></div><div class="theme-current-compact"><span>Em uso</span><strong id="appearance-current">${esc(theme.name)}</strong><small id="appearance-status" data-state="saved">Preferência sincronizada</small></div></div>
      <div class="card-body"><div class="theme-dot-list" aria-label="Temas disponíveis">${curatedThemes.map(themeDotOption).join("")}</div><div class="theme-compact-footer"><span>Seleção pessoal · não altera a visualização dos demais usuários.</span><button class="btn ghost small" data-action="reset-appearance">Restaurar padrão EAP</button></div></div>
    </section>`;
  }
  function renderSettings() {
    return intro("Configurações", "Preferências pessoais, parâmetros globais, segurança e continuidade da plataforma.", '<button class="btn secondary" data-action="reset-appearance">Restaurar tema EAP</button><button class="btn teal" data-action="save-appearance">Salvar aparência</button>')+renderAppearanceSettings()+'<div class="settings-divider"><span>CONFIGURAÇÕES OPERACIONAIS</span></div><div class="grid two"><div class="card"><div class="card-head"><div><h3>Parâmetros produtivos</h3><p>Valores padrão herdados por empresa, turno e operador</p></div></div><div class="card-body"><div class="field-grid"><div class="field"><label>Minutos produtivos por dia</label><input id="setting-minutes" type="number" value="'+state.settings.defaultMinutes+'"></div><div class="field"><label>Dias úteis por semana</label><input id="setting-week" type="number" value="'+state.settings.workingDaysWeek+'"></div><div class="field"><label>Dias úteis por mês</label><input id="setting-month" type="number" value="'+state.settings.workingDaysMonth+'"></div><div class="field"><label>Alerta de utilização (%)</label><input id="setting-warning" type="number" value="'+state.settings.warningUtilization+'"></div><div class="field"><label>Utilização crítica (%)</label><input id="setting-critical" type="number" value="'+state.settings.criticalUtilization+'"></div><div class="field"><label>Arredondamento</label><select disabled><option>Para baixo (floor)</option></select></div></div><div class="formula">Tempo padrão = '+state.settings.defaultMinutes+' min × 60 = '+fmt(state.settings.defaultMinutes*60)+' segundos/dia</div><div class="actions" style="margin-top:16px"><button class="btn teal" data-action="save-settings">Salvar parâmetros produtivos</button></div></div></div><div class="card"><div class="card-head"><div><h3>Segurança e continuidade</h3><p>Convite individual + D1 gerenciado</p></div></div><div class="card-body"><div class="mini-stat"><span>Acesso web</span><strong>Direto por qualquer navegador</strong></div><div class="mini-stat"><span>Credencial interna</span><strong>Senha EAP com hash PBKDF2</strong></div><div class="mini-stat"><span>Sessão</span><strong>Cookie seguro · 8 horas</strong></div><div class="mini-stat"><span>Banco de dados</span><strong>Cloudflare D1</strong></div><div class="mini-stat"><span>Versão atual</span><strong>'+version+'</strong></div><div class="actions" style="margin-top:16px"><a href="/api/backup" class="btn secondary">↓ Fazer backup</a><button class="btn ghost" data-action="restore-backup">↑ Restaurar backup</button></div></div></div></div><div class="card" style="margin-top:16px"><div class="card-head"><div><h3>Usuários e perfis</h3><p>Permissões por função, empresas autorizadas e preferência visual individual</p></div><button class="btn secondary small" data-action="add-user">＋ Novo usuário</button></div><div class="table-wrap"><table><thead><tr><th>Usuário</th><th>Perfil</th><th>Tema pessoal</th><th>Empresas autorizadas</th><th>Status</th></tr></thead><tbody>'+state.users.map(u=>'<tr><td><strong>'+esc(u.name)+'</strong><br><small>'+esc(u.email)+'</small></td><td>'+esc(u.role)+'</td><td>'+esc(themeById(u.appearance?.theme).name)+'</td><td>'+u.companyIds.map(id=>'<span class="badge info">'+esc(companyOf(id)?.code)+'</span>').join(' ')+'</td><td>'+statusBadge(u.status)+'</td></tr>').join('')+'</tbody></table></div></div>';
  }

  function renderAccessAdministration() {
    const administrator=can("manage_users"),canGrant=can("manage_admins"),profile=currentProfile();
    const rows=(state.users||[]).map(user=>{
      const permissions=permissionIdsFor(user),protectedOwner=Boolean(user.isOwner),companies=(user.companyIds||[]).map(id=>companyOf(id)?.code).filter(Boolean),group=accessGroupFor(user);
      return '<tr><td><div class="entity"><span class="entity-icon">'+esc(user.name.split(/\s+/).slice(0,2).map(part=>part[0]).join(""))+'</span><span><strong>'+esc(user.name)+'</strong><small>'+esc(user.email)+'</small></span></div></td><td><strong>'+esc(user.role)+'</strong><br><small>'+(protectedOwner?'Proprietária principal':user.isSystemAdmin?'Administrador delegado':fmt(permissions.length)+' permissões')+'</small></td><td>'+(group?'<span class="badge info">'+esc(group.name)+'</span>':'<span class="badge warn">Individual</span>')+'</td><td>'+permissions.slice(0,3).map(id=>'<span class="badge info">'+esc(permissionLabel(id))+'</span>').join(' ')+(permissions.length>3?' <span class="badge">+'+(permissions.length-3)+'</span>':'')+'</td><td>'+companies.map(code=>'<span class="badge info">'+esc(code)+'</span>').join(' ')+'</td><td>'+statusBadge(user.status)+(protectedOwner?' <span class="badge good">Protegida</span>':'')+'</td><td>'+(administrator&&!protectedOwner?'<button class="btn secondary small" data-action="edit-user-access" data-user-id="'+user.id+'">Gerenciar acesso</button>':protectedOwner?'<small class="muted">Titular do sistema</small>':'<small class="muted">Somente administradores</small>')+'</td></tr>';
    }).join('');
    return '<section class="access-admin card access-management-pane users-pane"><div class="card-head"><div><span class="access-pane-kicker">USUÁRIOS</span><h3>Usuários</h3><p>Pessoas cadastradas, grupos, perfis e acessos individuais.</p></div>'+(administrator?'<button class="btn secondary small" data-action="add-user">＋ Novo usuário</button>':'')+'</div>'+
      '<div class="card-body"><div class="callout '+(administrator?'':'warn')+'"><span>♜</span><div><strong>'+(profile?.isOwner?'Você é a proprietária principal':profile?.isSystemAdmin?'Você possui administração geral':administrator?'Você pode gerenciar usuários':'Gestão de acesso restrita')+'</strong><p>'+(administrator?(canGrant?'Você pode redistribuir permissões e conceder ou revogar o perfil de Administrador geral.':'Você pode editar acessos, mas não conceder administração.'):'Consulte a Direção ou um Administrador geral para alterar acessos.')+'</p></div></div></div>'+
      '<div class="table-wrap"><table><thead><tr><th>Usuário</th><th>Perfil</th><th>Grupo</th><th>Permissões</th><th>Empresas</th><th>Status</th><th>Ações</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>';
  }

  function renderAccessGroups(){
    const administrator=can("manage_users"),groups=accessGroups();
    const values=(items,labels,limit)=>{const visible=items.slice(0,limit);return '<div class="access-group-values">'+visible.map(id=>'<span class="badge info">'+esc(labels(id))+'</span>').join('')+(items.length>limit?'<span class="badge">+'+(items.length-limit)+'</span>':'')+'</div>';};
    const sidebarIds=new Set(NAV_GROUPS.flatMap(section=>section.items.map(item=>item[0]))),rows=groups.map(group=>{const members=(state.users||[]).filter(user=>user.accessGroupId===group.id||(!user.accessGroupId&&user.role===group.name)).length,modules=(group.moduleIds||[]).filter(id=>sidebarIds.has(id)),actions=(group.permissionIds||[]).filter(id=>id!=="manage_tickets"),companies=(group.companyIds||[]).map(id=>String(companyOf(id)?.code||id).toUpperCase());return '<article class="access-group-row"><div class="access-group-edit">'+(administrator?'<button class="group-edit-button" data-action="edit-access-group" data-group-id="'+group.id+'" aria-label="Editar grupo '+esc(group.name)+'" title="Editar grupo">⚙</button>':'<span>—</span>')+'</div><div class="access-group-name"><span class="group-status '+(group.status==="Ativo"?'active':'')+'"></span><span><strong>'+esc(group.name)+'</strong><small>'+fmt(members)+' usuário(s)</small></span></div>'+values(modules,id=>TITLES[id],4)+values(actions,permissionLabel,3)+'<div class="access-group-values companies">'+companies.map(code=>'<span class="badge info">'+esc(code)+'</span>').join('')+'</div></article>';}).join('');
    return '<section class="card access-groups access-management-pane groups-pane"><div class="card-head"><div><span class="access-pane-kicker">GRUPOS DE USUÁRIOS</span><h3>Grupo de usuário</h3><p>Módulos, ações, empresas e permissões organizados por grupo.</p></div>'+(administrator?'<button class="btn teal small" data-action="add-access-group">＋ Novo grupo</button>':'')+'</div><div class="card-body"><div class="access-group-table"><div class="access-group-columns"><span>⚙</span><strong>Grupo de usuário</strong><strong>Módulos</strong><strong>Ações</strong><strong>Empresas</strong></div>'+rows+'</div></div></section>';
  }

  function renderConsistencyAudit() {
    const audit=state.integrations?.consistencyPolicy;
    if(!audit)return '';
    const retired=audit.retiredCounts||{},currentValidOperations=visibleOperations().length;
    const totalRetired=Object.values(retired).reduce((sum,value)=>sum+Number(value||0),0);
    const generated=audit.generatedAt?new Date(audit.generatedAt).toLocaleString('pt-BR'):'data não informada';
    return '<section class="card consistency-audit"><div class="card-head"><div><h3>Auditoria de coerência operacional</h3><p>Conferência DataHub/Nomus · '+esc(generated)+'</p></div><span class="badge good">Política aplicada</span></div><div class="card-body"><div class="callout"><span>✓</span><div><strong>Históricos preservados; análises corrigidas</strong><p>Itens explicitamente inativos permanecem rastreáveis, mas não participam de capacidades, árvores, indicadores ou simulações.</p></div></div><div class="audit-kpi-grid"><span><small>Produtos retirados</small><strong>'+fmt(retired.products||0)+'</strong></span><span><small>Roteiros retirados</small><strong>'+fmt(retired.routes||0)+'</strong></span><span><small>Recursos retirados</small><strong>'+fmt(retired.resources||0)+'</strong></span><span><small>Operadores retirados</small><strong>'+fmt(retired.operators||0)+'</strong></span><span><small>Operações válidas atuais</small><strong>'+fmt(currentValidOperations)+'</strong></span><span><small>Registros preservados</small><strong>'+fmt(totalRetired)+'</strong></span></div><p class="muted">As operações válidas são recalculadas após todas as políticas de escopo. Operações sem recurso, centro de trabalho ou tempo válido permanecem fora dos cálculos até a correção do cadastro de origem.</p></div></section>';
  }

  function renderEvolutionAudit() {
    const stages=[
      [1,"Auditoria e diagnóstico","Estrutura, dados, regras, desempenho, segurança e experiência revisados."],
      [2,"Integridade e motor central","Capacidade, carga e disponibilidade usam critérios compartilhados e memória de cálculo."],
      [3,"Estrutura produtiva integrada","Produto, roteiro, operação, recurso, centro e operador permanecem vinculados."],
      [4,"Árvores produtivas","Sequência, tempos, recursos, operadores, gargalos e impactos estão disponíveis."],
      [5,"Diagnóstico inteligente","Sobrecarga, ociosidade, cobertura e ações corretivas são calculadas com dados reais."],
      [6,"Planejamento automático","Metas, capacidade e saldos alimentam o planejamento sem valores fictícios."],
      [7,"Linha do tempo","Operações, dependências e impactos seguem a sequência oficial do roteiro."],
      [8,"Gêmeo Digital","Layout, cenários, produtos, operadores e recursos compartilham a lógica produtiva."],
      [9,"Cenários e histórico","Simulações permanecem isoladas até confirmação e podem ser comparadas."],
      [10,"Indicadores e mapa","O mapa exibe carga real, capacidade livre e pendências, sem confundir eficiência."],
      [11,"Atlas Quantum","Consultas e ações autorizadas usam dados produtivos e respeitam permissões."],
      [12,"Interface e experiência","Navegação, pesquisa, hierarquia, responsividade e orientação foram preservadas."],
      [13,"Desempenho e segurança","Cache de renderização, D1, sessão, permissões e auditoria permanecem ativos."],
      [14,"Validação final","Testes automatizados, rotas, cálculos e publicação foram validados na versão atual."]
    ];
    return '<section class="card evolution-audit"><div class="card-head"><div><h3>Evolução e integridade do EAP</h3><p>Controle das 14 etapas da implementação evolutiva · revisão de 10/12/2026</p></div><span class="badge good">14 de 14 concluídas</span></div><div class="card-body"><div class="evolution-summary"><span><small>Já existia e foi preservado</small><strong>Integrações, árvores, planejamento, Gêmeo Digital, cenários e Atlas</strong></span><span><small>Inconsistência corrigida</small><strong>Eficiência não é mais exibida como utilização do recurso</strong></span><span><small>Dependência transparente</small><strong>Sem meta, o resultado fica pendente e orienta o cadastro</strong></span></div><details class="progressive-details evolution-details"><summary>Consultar as 14 etapas da validação</summary><div class="evolution-stage-list">'+stages.map(stage=>'<article><b>'+String(stage[0]).padStart(2,"0")+'</b><div><strong>'+esc(stage[1])+'</strong><small>'+esc(stage[2])+'</small></div>'+statusBadge("Concluído")+'</article>').join('')+'</div></details></div></section>';
  }

  function renderGeneralSettings(){
    const settingsAllowed=can("manage_settings"),backupAllowed=can("backup_restore"),disabled=settingsAllowed?'':' disabled';
    if(!settingsAllowed&&!backupAllowed)return can("view_audit_all")?renderAuditPanel("all"):'<div class="permission-wall card"><span>⌁</span><h3>Funções gerais restritas</h3><p>Parâmetros estruturais, segurança e continuidade ficam disponíveis somente para perfis autorizados.</p></div>';
    return '<div class="settings-divider"><span>CONFIGURAÇÕES ESTRUTURAIS</span></div><div class="grid two"><div class="card"><div class="card-head"><div><h3>Parâmetros produtivos</h3><p>Critérios globais herdados por empresa, turno e operador.</p></div><span class="badge warn">Acesso restrito</span></div><div class="card-body"><div class="field-grid"><div class="field"><label>Minutos produtivos por dia</label><input id="setting-minutes" type="number" value="'+state.settings.defaultMinutes+'"'+disabled+'></div><div class="field"><label>Dias úteis por semana</label><input id="setting-week" type="number" value="'+state.settings.workingDaysWeek+'"'+disabled+'></div><div class="field"><label>Dias úteis por mês</label><input id="setting-month" type="number" value="'+state.settings.workingDaysMonth+'"'+disabled+'></div><div class="field"><label>Alerta de utilização (%)</label><input id="setting-warning" type="number" value="'+state.settings.warningUtilization+'"'+disabled+'></div><div class="field"><label>Utilização crítica (%)</label><input id="setting-critical" type="number" value="'+state.settings.criticalUtilization+'"'+disabled+'></div></div><div class="formula">Tempo padrão = '+state.settings.defaultMinutes+' min × 60 = '+fmt(state.settings.defaultMinutes*60)+' segundos/dia</div><div class="actions" style="margin-top:16px">'+(settingsAllowed?'<button class="btn teal" data-action="save-settings">Salvar parâmetros produtivos</button>':'<span class="badge warn">Somente consulta</span>')+'</div></div></div><div class="card"><div class="card-head"><div><h3>Segurança e continuidade</h3><p>Sessão, banco central, auditoria e proteção da base.</p></div></div><div class="card-body"><div class="mini-stat"><span>Acesso web</span><strong>Direto por qualquer navegador</strong></div><div class="mini-stat"><span>Credencial interna</span><strong>Senha EAP com hash PBKDF2</strong></div><div class="mini-stat"><span>Sessão</span><strong>Cookie seguro · 8 horas</strong></div><div class="mini-stat"><span>Banco de dados</span><strong>Cloudflare D1</strong></div><div class="mini-stat"><span>Versão atual</span><strong>'+version+'</strong></div><div class="actions" style="margin-top:16px">'+(backupAllowed?'<a href="/api/backup" class="btn secondary">Fazer backup</a><button class="btn ghost" data-action="restore-backup">Restaurar backup</button>':'<span class="badge warn">Backup restrito</span>')+'</div></div></div></div>'+renderEvolutionAudit()+renderConsistencyAudit()+renderAuditPanel("all");
  }

  function renderSettingsSecure() {
    const content=ui.settingsTab==='general'?renderGeneralSettings():ui.settingsTab==='groups'?(can('manage_users')?'<section class="access-management"><div class="access-management-head"><div><span>GESTÃO CENTRALIZADA DE ACESSOS</span><h2>Grupos e usuários</h2><p>Administre grupos e pessoas em áreas independentes, mantendo os vínculos e permissões sincronizados.</p></div></div><div class="access-management-columns">'+renderAccessGroups()+renderAccessAdministration()+'</div></section>':'<div class="permission-wall card"><span>♜</span><h3>Gestão de grupos restrita</h3><p>Seu perfil não possui permissão para criar grupos ou redistribuir acessos.</p></div>'):ui.settingsTab==='history'?renderAuditPanel("mine"):renderAppearanceSettings();
    const label=ui.settingsTab==='general'?'Funções gerais':ui.settingsTab==='groups'?'Funções por grupos de usuários':ui.settingsTab==='history'?'Meu histórico':'Temas';
    return intro("Configurações", label+" · utilize a engrenagem no canto superior direito para alternar de área.",'')+'<div class="settings-tab-content">'+content+'</div>';
  }

  function routeMetrics(route, demandOverride = null) {
    const product = state.products.find(item => item.id === route.productId);
    const demand = demandOverride == null ? Number(product?.demandDaily || 0) : Number(demandOverride || 0);
    const operations = orderedRouteOperations(route.id);
    const rows = operations.map(operation => {
      const resource = state.resources.find(item => item.id === operation.resourceId);
      const workCenter = (state.workCenters || []).find(item => item.id === operation.workCenterId);
      const availableSeconds = Number(resource?.availableMinutes || 0) * 60 * Number(resource?.quantity || 1);
      const capacity = operation.seconds > 0 && resource ? Math.floor(availableSeconds / Number(operation.seconds)) : 0;
      const balance = capacity - demand;
      const classification = !operation.seconds || !resource ? "Dados pendentes" : !demand ? "Sem demanda" : capacity < demand ? "Gargalo" : balance > 0 ? "Capacidade excedente" : "Capacidade equilibrada";
      return { operation, resource, workCenter, availableSeconds, capacity, balance, classification };
    });
    const valid = rows.filter(row => row.capacity > 0);
    const bottleneck = valid.length ? valid.reduce((a,b) => b.capacity < a.capacity ? b : a) : null;
    const capacity = bottleneck?.capacity || 0;
    return { product, route, demand, rows, bottleneck, capacity, balance: capacity - demand, attendance: demand ? capacity / demand * 100 : 0 };
  }

  function operationOperatorIds(operation) {
    const ids = Array.isArray(operation.allocatedOperatorIds) ? [...operation.allocatedOperatorIds] : [];
    if (operation.allocatedOperatorId) ids.push(operation.allocatedOperatorId);
    return [...new Set(ids)].filter(id => operationalOperators().some(operator => operator.id === id));
  }

  function qualifiedOperators(operation) {
    const enabled = new Set(operation.enabledOperatorIds || []);
    for (const skill of state.skills || []) if (skill.operationId === operation.id && Number(skill.level || 0) >= 2) enabled.add(skill.operatorId);
    return operationalOperators().filter(operator => enabled.has(operator.id));
  }

  function operatorUnitsForOperation(operation, operatorId) {
    const product = state.products.find(item => item.id === operation.productId);
    const available = operatorMinutes(operatorId, product?.companyId) * 60;
    const laborSeconds = Number(operation.seconds || 0) * Math.max(1, Number(operation.requiredOperators || 1));
    return laborSeconds > 0 ? Math.floor(available / laborSeconds) : 0;
  }

  function routeLaborScenario(route, demandOverride = null, includeSimulation = true) {
    const metrics = routeMetrics(route, demandOverride), demand = metrics.demand;
    const routeOperationIds = new Set(metrics.rows.map(row => row.operation.id));
    const globalOrigin = new Map();
    const originOperations = includeSimulation ? (state.operations || []) : metrics.rows.map(row => row.operation);
    for (const operation of originOperations) {
      for (const operatorId of operationOperatorIds(operation)) if (!globalOrigin.has(operatorId)) globalOrigin.set(operatorId, operation.id);
    }
    const assignments = new Map(metrics.rows.map(row => [row.operation.id, new Set(operationOperatorIds(row.operation).filter(operatorId => globalOrigin.get(operatorId) === row.operation.id))]));
    const capacityFor = (row, operatorIds) => {
      const humanCapacity = [...operatorIds].reduce((sum, operatorId) => sum + operatorUnitsForOperation(row.operation, operatorId), 0);
      const resourceCapacity = row.capacity;
      const achievable = resourceCapacity > 0 && humanCapacity > 0 ? Math.min(resourceCapacity, humanCapacity) : 0;
      const limitingFactor = !row.operation.seconds ? "Dados pendentes" : !row.resource ? "Recurso não vinculado" : !operatorIds.size ? "Mão de obra não alocada" : humanCapacity < resourceCapacity ? "Mão de obra" : "Recurso";
      return { humanCapacity, resourceCapacity, achievable, balance: achievable - demand, limitingFactor };
    };
    const currentRows = metrics.rows.map(row => ({ ...row, ...capacityFor(row, assignments.get(row.operation.id) || new Set()), operatorIds:[...(assignments.get(row.operation.id) || [])] }));
    const simulatedAssignments = new Map([...assignments].map(([id, ids]) => [id, new Set(ids)]));
    const simulatedById = new Map(currentRows.map(row => [row.operation.id, { ...row }]));
    const movedOperators = new Set(), suggestions = [];
    const recalculate = row => ({ ...row, ...capacityFor(row, simulatedAssignments.get(row.operation.id) || new Set()), operatorIds:[...(simulatedAssignments.get(row.operation.id) || [])] });
    const targets = includeSimulation ? currentRows.filter(row => demand > 0 && row.achievable < demand).sort((a,b) => (a.achievable-a.resourceCapacity) - (b.achievable-b.resourceCapacity)) : [];
    for (const target of targets) {
      let targetNow = recalculate(simulatedById.get(target.operation.id));
      const candidates = qualifiedOperators(target.operation).filter(operator => !targetNow.operatorIds.includes(operator.id) && !movedOperators.has(operator.id)).sort((a,b) => {
        const aOrigin=globalOrigin.get(a.id),bOrigin=globalOrigin.get(b.id);
        return Number(Boolean(aOrigin))-Number(Boolean(bOrigin));
      });
      for (const operator of candidates) {
        if (targetNow.achievable >= demand) break;
        const originId = globalOrigin.get(operator.id);
        if (originId && !routeOperationIds.has(originId)) continue;
        const targetSet = simulatedAssignments.get(target.operation.id) || new Set();
        const beforeTarget = targetNow.achievable;
        let originBefore = null, originAfter = null, originRow = null;
        if (originId && originId !== target.operation.id) {
          originRow = recalculate(simulatedById.get(originId));
          const originSet = simulatedAssignments.get(originId) || new Set();
          originBefore = originRow.achievable;
          const trialOrigin = new Set(originSet); trialOrigin.delete(operator.id);
          originAfter = capacityFor(originRow, trialOrigin).achievable;
          if (demand > 0 && originAfter < demand) continue;
        }
        const trialTarget = new Set(targetSet); trialTarget.add(operator.id);
        const targetAfter = capacityFor(targetNow, trialTarget).achievable;
        if (targetAfter <= beforeTarget) continue;
        if (originId && originId !== target.operation.id) {
          simulatedAssignments.get(originId).delete(operator.id);
          const updatedOrigin = recalculate(simulatedById.get(originId)); simulatedById.set(originId, updatedOrigin);
        }
        simulatedAssignments.set(target.operation.id, trialTarget);
        targetNow = recalculate(targetNow); simulatedById.set(target.operation.id, targetNow);
        movedOperators.add(operator.id); globalOrigin.set(operator.id, target.operation.id);
        suggestions.push({
          operatorId: operator.id,
          operatorName: operator.name,
          sourceOperationId: originId || null,
          sourceOperationName: originId ? state.operations.find(item => item.id === originId)?.name || "Operação de origem" : "Disponível, sem alocação atual",
          targetOperationId: target.operation.id,
          targetOperationName: target.operation.name,
          targetGain: targetAfter - beforeTarget,
          sourceLoss: originBefore == null ? 0 : originBefore - originAfter,
        });
      }
    }
    const simulatedRows = metrics.rows.map(row => recalculate(simulatedById.get(row.operation.id) || row));
    const currentCapacity = currentRows.length ? Math.min(...currentRows.map(row => row.achievable)) : 0;
    const simulatedCapacity = simulatedRows.length ? Math.min(...simulatedRows.map(row => row.achievable)) : 0;
    return {
      ...metrics,
      currentRows,
      simulatedRows,
      suggestions,
      currentCapacity,
      simulatedCapacity,
      currentBalance: currentCapacity - demand,
      simulatedBalance: simulatedCapacity - demand,
      currentBottlenecks: currentRows.filter(row => demand > 0 && row.achievable < demand).length,
      simulatedBottlenecks: simulatedRows.filter(row => demand > 0 && row.achievable < demand).length,
      assignedOperators: new Set(currentRows.flatMap(row => row.operatorIds)).size,
    };
  }

  function operationProduction(operation) {
    const rows = (state.production || []).filter(item => item.operationId === operation.id);
    if (!rows.length) return null;
    const latest = rows.slice().sort((a,b) => String(a.date || "").localeCompare(String(b.date || ""))).at(-1);
    return { realized:Number(latest?.realized || 0), date:latest?.date || "" };
  }

  function operatorTreeCard(operatorId, row, metrics) {
    const operator = state.operators.find(item => item.id === operatorId);
    if (!operator) return "";
    const link = (operator.links || []).find(item => item.operational !== false && item.status !== "Inativo");
    const skills = (state.skills || []).filter(item => item.operatorId === operator.id && Number(item.level || 0) >= 2);
    const suggestions = metrics.suggestions.filter(item => item.operatorId === operator.id);
    const spare = Math.max(0, row.achievable - metrics.demand);
    const available = suggestions.length > 0;
    const registration = String(operator.code || "—").trim();
    const enabledNames = skills.slice(0,4).map(skill => nameOf(state.operations, skill.operationId)).join(", ") || "Nenhuma habilidade validada";
    return '<button class="tree-operator '+(available?'available':'allocated')+'" data-detail="operator" data-id="'+operator.id+'" aria-label="Abrir perfil de '+esc(operator.name)+'"><span class="operator-figure operator-registration" aria-hidden="true"><i></i><b>'+esc(registration)+'</b></span><span class="operator-name">'+esc(operator.name.split(" ")[0])+'</span>'+(available?'<em>DISPONÍVEL</em>':'')+'<span class="operator-tooltip"><strong>'+esc(operator.name)+'</strong><small>'+esc(companyOf(link?.companyId)?.code || "Empresa não definida")+' · '+esc(operator.role || "OPERADOR")+'</small><span><b>Alocação atual</b>'+esc(row.operation.name)+'</span><span><b>Capacidade individual</b>'+fmt(operatorUnitsForOperation(row.operation, operator.id))+' un./dia</span><span><b>Reserva da operação</b>'+fmt(spare)+' un./dia</span><span><b>Habilidades</b>'+esc(enabledNames)+(skills.length>4?' +'+(skills.length-4):'')+'</span><span><b>Disponibilidade</b>'+(available?'Pode auxiliar '+suggestions.map(item=>item.targetOperationName).join(", "):spare>0?'Reserva existente, sem destino habilitado seguro':'Mantido nesta operação')+'</span></span></button>';
  }

  function renderOperationTreeNode(row, simulated, metrics, index) {
    const production = operationProduction(row.operation);
    const pending = production ? Math.max(0, metrics.demand - production.realized) : null;
    const surplus = Math.max(0, row.achievable - metrics.demand);
    const attendance = metrics.demand ? Math.min(999, row.achievable / metrics.demand * 100) : 0;
    const cls = !row.operation.seconds || !row.resource ? "pending" : row.achievable < metrics.demand ? "bottleneck" : row.achievable > metrics.demand ? "surplus" : "balanced";
    const matchesResource = ui.treeResource === "all" || row.operation.resourceId === ui.treeResource;
    const matchesOperator = ui.treeOperator === "all" || row.operatorIds.includes(ui.treeOperator) || qualifiedOperators(row.operation).some(item => item.id === ui.treeOperator);
    const avatars = row.operatorIds.length ? row.operatorIds.map(id => operatorTreeCard(id,row,metrics)).join("") : '<span class="tree-no-operator">Nenhum operador alocado</span>';
    return '<div class="tree-stage '+(!matchesResource||!matchesOperator?'filtered-out':'')+'">'+(index?'<div class="tree-connector"><span></span></div>':'')+'<details class="tree-node '+cls+'" '+(ui.treeMode==="detail"?'open':'')+'><summary><span class="tree-sequence">'+String(index+1).padStart(2,"0")+'</span><span class="tree-node-title"><small>'+esc(row.operation.code || "OPERAÇÃO")+'</small><strong>'+esc(row.operation.name)+'</strong><em>'+esc(row.workCenter?.name || "Centro de trabalho não definido")+'</em></span><span class="tree-node-balance '+(row.balance<0?'negative':row.balance>0?'positive':'neutral')+'"><small>Saldo atual</small><b>'+(row.balance>0?'+':'')+fmt(row.balance)+' un.</b></span><span class="tree-expand">Detalhar</span></summary><div class="tree-node-body"><section class="tree-resource-block"><span class="tree-block-icon">▣</span><div><small>RECURSO / CENTRO</small><strong>'+esc(row.resource?.name || "Recurso não vinculado")+'</strong><p>'+esc(row.workCenter?.name || "Centro não definido")+' · '+duration(row.operation.seconds)+'/un.</p></div><span class="route-state">'+esc(row.limitingFactor)+'</span></section><section class="tree-metric-grid"><span><small>Necessidade</small><b>'+fmt(metrics.demand)+'</b></span><span><small>Capacidade atual</small><b>'+fmt(row.achievable)+'</b></span><span><small>Já produzido</small><b>'+(production?fmt(production.realized):'—')+'</b></span><span><small>Pendente</small><b>'+(pending==null?'—':fmt(pending))+'</b></span><span class="'+(surplus?'positive':'')+'"><small>Excedente</small><b>'+fmt(surplus)+'</b></span><span><small>Atendimento</small><b>'+pct(attendance)+'</b></span></section><div class="tree-attendance"><span style="width:'+Math.min(100,attendance)+'%"></span></div><section class="tree-people"><header><div><small>EQUIPE ATUAL</small><strong>'+fmt(row.operatorIds.length)+' operador(es)</strong></div><span>'+fmt(qualifiedOperators(row.operation).length)+' habilitado(s)</span></header><div class="tree-avatars">'+avatars+'</div></section><section class="tree-projection"><div><small>CAPACIDADE COM REFORÇO</small><strong>'+fmt(simulated.achievable)+' un./dia</strong></div><div><small>SALDO PROJETADO</small><strong class="'+(simulated.balance<0?'text-red':'')+'">'+(simulated.balance>0?'+':'')+fmt(simulated.balance)+' un.</strong></div></section></div></details></div>';
  }

  function reallocationList(metrics) {
    if (!metrics.suggestions.length) return '<div class="reallocation-empty"><strong>Nenhum remanejamento seguro identificado.</strong><span>O sistema não desloca operadores quando a origem ficaria abaixo da demanda, quando o recurso limita o ganho ou quando faltam habilidades cadastradas.</span></div>';
    return '<div class="reallocation-list"><header><div><strong>Operadores disponíveis para ajudar</strong><small>Simulações calculadas com capacidade excedente real</small></div><span>'+metrics.suggestions.length+' oportunidade(s)</span></header>'+metrics.suggestions.map(suggestion=>{const operator=state.operators.find(item=>item.id===suggestion.operatorId),registration=String(operator?.code||"—").trim();return '<article><div class="reallocation-person"><span class="operator-figure operator-registration" title="Número '+esc(registration)+'"><i></i><b>'+esc(registration)+'</b></span><div><strong>'+esc(suggestion.operatorName)+'</strong><p>'+esc(suggestion.sourceOperationName)+' → '+esc(suggestion.targetOperationName)+'</p><small>Ganho no destino: +'+fmt(suggestion.targetGain)+' un./dia · perda na origem: '+fmt(suggestion.sourceLoss)+' un./dia</small></div></div><div class="actions"><button class="btn secondary small" data-action="simulate-reallocation" data-operator="'+suggestion.operatorId+'" data-source-operation="'+(suggestion.sourceOperationId||'')+'" data-target-operation="'+suggestion.targetOperationId+'">Simular impacto</button><button class="btn ghost small" data-action="reject-reallocation" data-operator="'+suggestion.operatorId+'" data-source-operation="'+(suggestion.sourceOperationId||'')+'" data-target-operation="'+suggestion.targetOperationId+'">Rejeitar</button></div></article>';}).join('')+'</div>';
  }

  function saveTreeDemand(rawValue) {
    if(!can("manage_operations")){toast("Seu perfil não pode alterar metas e demandas.","error");ui.treeDemand=null;render();return;}
    const product=state.products.find(item=>item.id===ui.productId);
    if(!product)return;
    const before=clone(product),value=rawValue===""?0:Math.max(0,Number(rawValue)||0);
    if(Number(product.demandDaily||0)===value){ui.treeDemand=null;render();return;}
    product.demandDaily=value;
    ui.treeDemand=null;
    renderCache=null;
    persist(value?"Meta diária de "+product.code+" atualizada para "+fmt(value)+" unidade(s).":"Meta diária de "+product.code+" removida.",{entityType:"product",entityId:product.id,action:value?"update_target":"clear_target",before,after:product,sourceModule:"trees"});
    render();
  }

  function renderTrees() {
    const query = normalizedKey(ui.treeQuery);
    const products = visibleProducts().filter(product => !query || normalizedKey(product.code + " " + product.name + " " + product.family).includes(query));
    let product = products.find(item => item.id === ui.productId) || products[0] || visibleProducts()[0];
    if (!product) return '<div class="empty"><strong>Nenhum produto disponível.</strong></div>';
    ui.productId = product.id;
    const routes = activeRoutesFor(product.id);
    const standard = routes.find(route => route.isCapacityRoute) || routes[0] || null;
    const demand = ui.treeDemand == null ? Number(product.demandDaily || 0) : Number(ui.treeDemand || 0);
    const main = standard ? routeLaborScenario(standard, demand) : null;
    const bottleneck = main?.currentRows?.slice().sort((a,b)=>a.achievable-b.achievable)[0] || null;
    const list = products.slice(0, 80);
    const routeOperations=routes.flatMap(route=>orderedRouteOperations(route.id));
    const relevantResources = [...new Set(routeOperations.map(operation=>operation.resourceId).filter(Boolean))].map(id=>state.resources.find(item=>item.id===id)).filter(activeResource);
    const relevantOperators = [...new Set(routeOperations.flatMap(operation=>[...operationOperatorIds(operation),...qualifiedOperators(operation).map(item=>item.id)]))].map(id=>state.operators.find(item=>item.id===id)).filter(Boolean).sort((a,b)=>a.name.localeCompare(b.name));
    const displayedRoutes = routes.filter(route => ui.treeRoute === "all" || route.id === ui.treeRoute);
    const routeCards = displayedRoutes.map(route => {
      const metrics = routeLaborScenario(route, demand);
      const visibleCount = metrics.currentRows.filter(row=>(ui.treeResource==="all"||row.operation.resourceId===ui.treeResource)&&(ui.treeOperator==="all"||row.operatorIds.includes(ui.treeOperator)||qualifiedOperators(row.operation).some(item=>item.id===ui.treeOperator))).length;
      return '<section class="production-route tree-canvas '+(route.isCapacityRoute?'primary':'alternative')+'"><header><div><span>'+esc(route.isCapacityRoute?'ROTEIRO OPERACIONAL':'ROTEIRO ALTERNATIVO')+'</span><h3>'+esc(route.name)+'</h3><small>'+fmt(metrics.rows.length)+' etapas conectadas · '+fmt(visibleCount)+' compatíveis com os filtros</small></div>'+statusBadge(route.status)+'</header><div class="tree-root"><span class="tree-root-symbol">◈</span><div><small>PRODUTO PRINCIPAL</small><strong>'+esc(product.code+' · '+product.name)+'</strong><p>Necessidade diária: '+fmt(demand)+' unidades</p></div></div><div class="tree-trunk">'+metrics.currentRows.map((row,index)=>renderOperationTreeNode(row,metrics.simulatedRows[index],metrics,index)).join('')+'</div>'+reallocationList(metrics)+'<footer><span>Sem reforço: <strong>'+fmt(metrics.currentCapacity)+' un./dia</strong></span><span>Com reforço: <strong>'+fmt(metrics.simulatedCapacity)+' un./dia</strong></span><span>Saldo projetado: <strong>'+(metrics.simulatedBalance>0?'+':'')+fmt(metrics.simulatedBalance)+' un./dia</strong></span></footer></section>';
    }).join('');
    return intro("Árvores produtivas", "Visualize produto, roteiros, operações, centros de trabalho, recursos, capacidades, gargalos e reservas.")+
      '<div class="tree-toolbar card"><label><span>Localizar produto ativo</span><input id="tree-search" value="'+esc(ui.treeQuery)+'" placeholder="Código, nome ou família"></label><label><span>Quantidade planejada integrada</span><input id="tree-demand" type="number" min="0" value="'+(demand||"")+'" placeholder="Não informada"></label><button class="btn secondary" data-action="clear-tree-demand">Limpar quantidade</button></div>'+
      '<div class="production-tree-layout"><aside class="product-browser card"><header><strong>Produtos ativos</strong><small>'+fmt(products.length)+' encontrados</small></header><div>'+list.map(item=>'<button class="'+(item.id===product.id?'active':'')+'" data-tree-product="'+item.id+'"><strong>'+esc(item.code)+'</strong><span>'+esc(item.name)+'</span><small>'+fmt(activeRoutesFor(item.id).length)+' roteiros</small></button>').join('')+'</div>'+(products.length>80?'<p>Exibindo os primeiros 80 resultados. Refine a pesquisa.</p>':'')+'</aside>'+
      '<main class="production-tree-main"><section class="tree-product-hero card"><div><span>PRODUTO FABRICADO ELEGÍVEL</span><h2>'+esc(product.code+' · '+product.name)+'</h2><p>'+esc(product.family)+' · '+esc(companyOf(product.companyId)?.code||"EAP")+'</p></div><div class="tree-summary"><span><small>Roteiros ativos</small><strong>'+fmt(routes.length)+'</strong></span><span><small>Sem reforço</small><strong>'+fmt(main?.currentCapacity||0)+'</strong></span><span><small>Com reforço</small><strong>'+fmt(main?.simulatedCapacity||0)+'</strong></span><span class="'+((main?.simulatedBalance||0)<0?'bad':'good')+'"><small>Saldo projetado</small><strong>'+((main?.simulatedBalance||0)>0?'+':'')+fmt(main?.simulatedBalance||0)+'</strong></span></div></section>'+
      '<section class="tree-filterbar card"><label><span>Roteiro</span><select id="tree-route-filter"><option value="all">Todos os roteiros</option>'+routes.map(route=>'<option value="'+route.id+'" '+(ui.treeRoute===route.id?'selected':'')+'>'+esc(route.name)+'</option>').join('')+'</select></label><label><span>Recurso</span><select id="tree-resource-filter"><option value="all">Todos os recursos</option>'+relevantResources.map(resource=>'<option value="'+resource.id+'" '+(ui.treeResource===resource.id?'selected':'')+'>'+esc(resource.name)+'</option>').join('')+'</select></label><label><span>Operador</span><select id="tree-operator-filter"><option value="all">Todos os operadores</option>'+relevantOperators.map(operator=>'<option value="'+operator.id+'" '+(ui.treeOperator===operator.id?'selected':'')+'>'+esc(operator.name)+'</option>').join('')+'</select></label><button class="btn secondary" data-action="toggle-tree-mode">'+(ui.treeMode==="detail"?'Recolher detalhes':'Expandir detalhes')+'</button></section>'+
      (main?'<section class="scenario-comparison card"><header><div><span>COMPARATIVO AUTOMÁTICO</span><h3>Capacidade humana + recursos</h3></div><small>Atualizado com roteiro, tempos, habilidades, disponibilidade e alocações atuais</small></header><div class="table-wrap"><table><thead><tr><th>Indicador</th><th>Sem reforço</th><th>Com reforço</th></tr></thead><tbody><tr><td>Capacidade produtiva</td><td>'+fmt(main.currentCapacity)+' un./dia</td><td><strong>'+fmt(main.simulatedCapacity)+' un./dia</strong></td></tr><tr><td>Necessidade de produção</td><td>'+fmt(demand)+' un./dia</td><td>'+fmt(demand)+' un./dia</td></tr><tr><td>Saldo de capacidade</td><td>'+fmt(main.currentBalance)+'</td><td><strong>'+fmt(main.simulatedBalance)+'</strong></td></tr><tr><td>Gargalos</td><td>'+fmt(main.currentBottlenecks)+'</td><td>'+fmt(main.simulatedBottlenecks)+'</td></tr><tr><td>Operadores atuais / redistribuídos</td><td>'+fmt(main.assignedOperators)+'</td><td>'+fmt(main.suggestions.length)+' redistribuído(s)</td></tr></tbody></table></div></section>':'')+
      (bottleneck?'<div class="callout '+((main?.currentBalance||0)<0?'bad':'')+'"><span>△</span><div><strong>Operação limitante: '+esc(bottleneck.operation.name)+'</strong><p>Capacidade alcançável de '+fmt(bottleneck.achievable)+' unidades/dia. Fator limitante: '+esc(bottleneck.limitingFactor)+'.</p></div></div>':'<div class="callout warn"><span>i</span><div><strong>Capacidade ainda não calculável</strong><p>Faltam tempos, recursos, operadores alocados ou habilidades validadas para calcular o fluxo.</p></div></div>')+
      (routeCards||'<div class="empty card"><strong>Produto sem roteiro ativo vinculado.</strong><p>O cadastro foi preservado e sinalizado para tratamento do PCP.</p></div>')+'</main></div>';
  }

  function renderOperationsGrouped() {
    const query = normalizedKey(ui.operationQuery);
    const routes = activeRoutesFor();
    const productIds = new Set(routes.map(route=>route.productId));
    let products = visibleProducts().filter(product => productIds.has(product.id));
    if (query) products = products.filter(product => {
      if (normalizedKey(product.code+" "+product.name).includes(query)) return true;
      return routes.filter(route=>route.productId===product.id).flatMap(route=>orderedRouteOperations(route.id)).some(operation => normalizedKey(operation.code+" "+operation.name).includes(query));
    });
    const pageSize = 12, pages = Math.max(1,Math.ceil(products.length/pageSize));
    ui.operationPage = Math.min(Math.max(1,ui.operationPage),pages);
    const pageProducts = products.slice((ui.operationPage-1)*pageSize,ui.operationPage*pageSize);
    const groups = pageProducts.map(product => {
      const productRoutes = routes.filter(route => route.productId===product.id);
      return '<section class="operation-product card"><header><div><span>'+esc(product.code)+'</span><h3>'+esc(product.name)+'</h3></div><button class="btn ghost small" data-detail="product" data-id="'+product.id+'">Abrir produto</button></header>'+productRoutes.map(route => {
        const ops=orderedRouteOperations(route.id);
        return '<details '+(route.isCapacityRoute?'open':'')+'><summary><strong>'+esc(route.name)+'</strong><span>'+fmt(ops.length)+' operações · '+(route.isCapacityRoute?'roteiro operacional':'alternativo')+'</span></summary><div class="table-wrap operation-route-table"><table><thead><tr><th>Etapa</th><th>Nome da operação</th><th>Centro de trabalho</th><th>Recurso</th><th>Tempo</th><th>Capacidade</th><th>Situação</th></tr></thead><tbody>'+ops.map(operation=>{const resource=state.resources.find(item=>item.id===operation.resourceId),center=(state.workCenters||[]).find(item=>item.id===operation.workCenterId),available=Number(resource?.availableMinutes||0)*60*Number(resource?.quantity||1),capacity=operation.seconds&&resource?Math.floor(available/operation.seconds):0;return '<tr><td><span class="operation-sequence">'+String(operationSequenceValue(operation)).padStart(2,"0")+'</span></td><td class="operation-name-cell"><strong class="operation-name-primary">'+esc(String(operation.name||"Operação sem nome").trim())+'</strong></td><td>'+esc(center?.name||"Não definido")+'</td><td>'+esc(resource?.name||"Sem recurso ativo")+'</td><td>'+duration(operation.seconds)+'</td><td>'+fmt(capacity)+' un./dia</td><td>'+statusBadge(operation.status)+'</td></tr>';}).join('')+'</tbody></table></div></details>';
      }).join('')+'</section>';
    }).join('');
    const audit=routeAuditSummary();
    return intro("Operações por produto e roteiro", "Consulta organizada dos fluxos ativos, respeitando produto, roteiro, sequência, centro de trabalho e recurso.")+
      '<div class="callout"><span>✓</span><div><strong>Validação única de roteiros aplicada</strong><p>'+fmt(audit.valid)+' roteiros ativos, completos e compatíveis em uso. '+fmt(audit.invalidCount)+' registros históricos ou inconsistentes foram preservados para auditoria e excluídos das análises.</p></div></div>'+
      '<div class="filters operation-filters"><label><span>Pesquisar</span><input id="operation-search" value="'+esc(ui.operationQuery)+'" placeholder="Produto, código ou operação"></label><div class="operation-pagination"><button class="btn ghost small" data-operation-page="'+(ui.operationPage-1)+'" '+(ui.operationPage===1?'disabled':'')+'>Anterior</button><span>Página '+ui.operationPage+' de '+pages+' · '+fmt(products.length)+' produtos</span><button class="btn ghost small" data-operation-page="'+(ui.operationPage+1)+'" '+(ui.operationPage===pages?'disabled':'')+'>Próxima</button></div></div>'+
      (groups||'<div class="empty card"><strong>Nenhuma operação encontrada.</strong></div>');
  }

  const POP_MODULES = [
    ["dashboard","Painel executivo","Visão geral","Consolidar capacidade, demanda, alertas e atividade recente.","Use empresa e período; abra cartões e alertas para aprofundar.","Resultados dependem de tempos, metas e vínculos válidos."],
    ["structure","Estrutura produtiva","Visão geral","Visualizar relações entre produto, operação, recurso e operador.","Selecione o produto, navegue no mapa e abra nós ou conexões.","Códigos internos permanecem somente na rastreabilidade."],
    ["companies","Empresas do grupo","Cadastros","Consultar ES, VRA e FAM e seus setores produtivos.","Abra a empresa para conferir escopo e vínculos.","A identificação operacional utiliza somente as siglas oficiais."],
    ["products","Produtos e semiacabados","Cadastros","Gerenciar produtos fabricados elegíveis para capacidade.","Pesquise, filtre por situação e abra o cadastro desejado.","Itens auxiliares ou sem roteiro produtivo não participam das análises."],
    ["resources","Recursos produtivos","Cadastros","Consultar sigla, descrição por extenso, centro, disponibilidade e eficiência.","Abra o recurso para ver aplicação, indicadores e rastreabilidade.","Não confunda descrição do recurso com nomes das operações atendidas."],
    ["operators","Operadores","Cadastros","Gerenciar operadores ativos de ES, VRA e FAM.","Consulte perfil, vínculos, carga e habilidades; inative sem excluir o histórico.","A inativação impede novas alocações, mas preserva registros anteriores."],
    ["trees","Árvores produtivas","Produção","Analisar produto, roteiro, sequência, capacidade e dependências.","Pesquise o produto e expanda as etapas do roteiro oficial.","Operações sem tempo ou recurso válido permanecem fora do cálculo."],
    ["operations","Operações","Produção","Consultar operações válidas agrupadas por produto e roteiro.","Pesquise e expanda o roteiro para conferir sequência, recurso e ciclo.","Somente roteiros ativos, completos e compatíveis são utilizados."],
    ["skills","Matriz de habilidades","Produção","Avaliar cada operador por produto e operação na escala de 1 a 5.","Escolha produto e operação; selecione o nível individual de cada operador.","Não atribua nível sem avaliação real; arquivamento é reversível."],
    ["capacity","Capacidade produtiva","Capacidade e PCP","Calcular capacidade teórica e real no intervalo selecionado.","Escolha período ou datas personalizadas, pesquise o produto e abra a fórmula.","O intervalo usa dias úteis e não cria metas ausentes."],
    ["balance","Balanceamento de linha","Capacidade e PCP","Simular distribuição de operações entre operadores habilitados.","Escolha o produto, compare carga atual, capacidade e cenário proposto.","Cenários não alteram alocações oficiais sem confirmação."],
    ["planning","Planejamento e demanda","Capacidade e PCP","Registrar metas e comparar demanda, capacidade e produção realizada.","Informe demandas e acompanhe saldo e alertas.","Campos não informados permanecem pendentes, sem valores fictícios."],
    ["studies","Estudos de capacidade","Capacidade e PCP","Manter análises separadas por produto, objetivo e período.","Crie o estudo e navegue por prontidão, roteiro, capacidade e histórico.","Pendências continuam visíveis dentro do estudo."],
    ["simulator","Simulador de cenários","Capacidade e PCP","Testar distribuições produtivas sem alterar o cenário oficial.","Crie ou duplique um cenário e escolha operadores habilitados.","Confirme premissas antes de usar o resultado em decisões."],
    ["digitalTwin","Gêmeo Digital 3D","Capacidade e PCP","Explorar a fábrica e simular produtos, recursos e operadores no layout.","Selecione produtos, movimente operadores e use a navegação em primeira pessoa.","Movimentações simuladas não modificam o layout estrutural original."],
    ["bottlenecks","Gargalos e indicadores","Eficiência e controle","Identificar sobrecarga, ociosidade, pendências e restrições.","Abra o recurso para consultar descrição, aplicação e indicadores.","Recursos excluídos ou sem vínculo válido não aparecem nesta análise."],
    ["reports","Relatórios","Eficiência e controle","Gerar consultas consolidadas de capacidade, recursos, pessoas e cenários.","Escolha o relatório e exporte conforme a necessidade.","Confira filtros e período antes de distribuir o arquivo."],
    ["settings-history","Meu histórico e auditoria","Configuração","Consultar o histórico individual e, quando autorizado, a auditoria geral.","Abra Configurações pela engrenagem; use Meu histórico ou Funções gerais para a auditoria.","A auditoria geral exige permissão própria e os registros não podem ser alterados."],
    ["pop","Central de procedimentos","Procedimentos e ajuda","Documentar todas as telas e orientar a utilização do EAP.","Pesquise pelo nome ou assunto e abra diretamente a tela relacionada.","Procedimentos devem acompanhar cada evolução funcional."],
    ["settings","Configurações","Configuração","Gerenciar funções gerais, usuários, grupos, permissões e tema.","Acesse pela engrenagem superior e escolha a seção necessária.","Somente perfis autorizados podem alterar regras e acessos."],
    [null,"Atlas Quantum","Assistente interno","Consultar dados e executar ações operacionais autorizadas em linguagem natural.","Abra o assistente após o login e descreva o resultado desejado.","A Atlas respeita permissões e solicita confirmação em ações relevantes."]
  ];

  function renderPop() {
    const query=normalizedKey(ui.popQuery),filtered=POP_MODULES.filter(item=>!query||normalizedKey(item.join(" ")).includes(query)),groups=[...new Set(filtered.map(item=>item[2]))];
    return intro("Central de procedimentos", "Guia completo, pesquisável e conectado a todas as telas do EAP.")+
      '<div class="pop-hero card"><div><span>PROCEDIMENTOS E AJUDA</span><h2>Encontre a tela e entenda o processo</h2><p>Finalidade, utilização e cuidados reunidos em um único catálogo operacional.</p></div><div><strong>'+POP_MODULES.length+'</strong><small>telas e recursos documentados</small></div></div>'+
      '<div class="pop-toolbar card"><label><span>Pesquisar procedimento</span><input id="pop-search" value="'+esc(ui.popQuery)+'" placeholder="Ex.: capacidade, operadores, simulações"></label><strong>'+fmt(filtered.length)+' resultado(s)</strong></div>'+
      groups.map(group=>'<section class="pop-section"><header><span>'+esc(group)+'</span><strong>'+fmt(filtered.filter(item=>item[2]===group).length)+' procedimento(s)</strong></header><div class="pop-grid">'+filtered.filter(item=>item[2]===group).map(module=>'<article class="pop-card card"><header><span>'+esc(module[0]==="settings-history"?"◷":NAV.find(item=>item[0]===module[0])?.[1]||"?")+'</span><div><small>'+esc(module[2])+'</small><h3>'+esc(module[1])+'</h3></div></header><section><strong>Finalidade</strong><p>'+esc(module[3])+'</p></section><section><strong>Como utilizar</strong><p>'+esc(module[4])+'</p></section><section><strong>Cuidados</strong><p>'+esc(module[5])+'</p></section>'+(module[0]==="settings-history"?'<button class="btn secondary small" data-settings-menu-target="history">Abrir em Configurações</button>':module[0]&&module[0]!=="pop"?'<button class="btn secondary small" data-view="'+module[0]+'">Abrir tela</button>':'')+'</article>').join('')+'</div></section>').join('');
  }

  function currentProfile() {
    return state.users.find(user => String(user.email || "").toLowerCase() === String(currentUser.email || "").toLowerCase()) || null;
  }

  function permissionIdsFor(profile=currentProfile()) {
    if (!profile) return [];
    if (profile.isOwner) return [...ALL_PERMISSION_IDS];
    const configured=Array.isArray(profile.permissionIds)?profile.permissionIds:(ROLE_TEMPLATES[profile.role]||[]);
    return [...new Set(configured)].filter(id=>ALL_PERMISSION_IDS.includes(id));
  }
  function can(permissionId){return permissionIdsFor().includes(permissionId);}
  function permissionLabel(permissionId){return PERMISSION_CATALOG.find(item=>item[0]===permissionId)?.[1]||permissionId;}

  function openUserProfile(){
    const profile=currentProfile();
    if(!profile)return toast("Não foi possível localizar os dados desta conta.","error");
    const group=accessGroupFor(profile),permissionIds=permissionIdsFor(profile),allowedIds=new Set([...allowedNavigationIds(profile),...REQUIRED_NAV_ITEMS]);
    const companies=(profile.companyIds||[]).map(id=>companyOf(id)?.code||String(id).toUpperCase()).filter(Boolean);
    const accessLevel=profile.isOwner?"Proprietária principal":profile.isSystemAdmin?"Administrador geral":group?.name||profile.role||"Usuário EAP";
    const moduleGroups=NAV_GROUPS.map(navGroup=>{
      const modules=navGroup.items.filter(item=>allowedIds.has(item[0]));
      if(!modules.length)return "";
      return '<section class="profile-permission-group"><header><span aria-hidden="true">'+navGroup.icon+'</span><strong>'+esc(navGroup.label)+'</strong><small>'+fmt(modules.length)+' módulo(s)</small></header><div class="profile-module-list">'+modules.map(item=>'<span>'+esc(item[2])+'</span>').join("")+'</div></section>';
    }).join("");
    const permissionGroups=[
      ["Governança e acessos",["manage_users","manage_admins"]],
      ["Produção e operações",["manage_operations","approve_reallocation"]],
      ["Configuração e continuidade",["manage_settings","view_own_history","view_audit_all","export_audit","backup_restore"]],
      ["Escopo empresarial",["view_all_companies"]]
    ].map(([label,ids])=>{
      const granted=ids.filter(id=>permissionIds.includes(id));
      if(!granted.length)return "";
      return '<section class="profile-permission-group"><header><span aria-hidden="true">✓</span><strong>'+esc(label)+'</strong><small>'+fmt(granted.length)+' permissão(ões)</small></header><div class="profile-action-list">'+granted.map(id=>{const permission=PERMISSION_CATALOG.find(item=>item[0]===id);return '<article><strong>'+esc(permission?.[1]||id)+'</strong><p>'+esc(permission?.[2]||"Permissão liberada para esta conta.")+'</p></article>';}).join("")+'</div></section>';
    }).join("");
    const initials=String(profile.name||profile.email||"EAP").split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase();
    openModal('<div class="user-profile-view">'+
      '<header class="user-profile-hero"><span class="user-profile-avatar">'+esc(initials)+'</span><div><span>PERFIL DO USUÁRIO</span><h2>'+esc(profile.name||"Usuário EAP")+'</h2><p>'+esc(profile.email||"E-mail não informado")+'</p></div><div class="user-profile-status">'+statusBadge(profile.status||"Ativo")+'<small>Somente consulta</small></div></header>'+
      '<section class="user-profile-facts" aria-label="Informações da conta">'+
        '<div><span>Grupo de usuário</span><strong>'+esc(group?.name||profile.role||"Não vinculado")+'</strong></div>'+
        '<div><span>Cargo ou função</span><strong>'+esc(profile.role||"Não informado")+'</strong></div>'+
        '<div><span>Nível de acesso</span><strong>'+esc(accessLevel)+'</strong></div>'+
        '<div><span>Empresa(s)</span><strong>'+(companies.length?companies.map(code=>'<i>'+esc(code)+'</i>').join(""):'Não vinculada')+'</strong></div>'+
      '</section>'+
      '<div class="user-profile-section-head"><div><span>ACESSO EFETIVO</span><h3>Módulos disponíveis</h3></div><strong>'+fmt(allowedIds.size)+' módulos</strong></div>'+
      '<div class="profile-permission-grid">'+(moduleGroups||'<p class="muted">Nenhum módulo liberado.</p>')+'</div>'+
      '<div class="user-profile-section-head"><div><span>PERMISSÕES DA CONTA</span><h3>Ações autorizadas</h3></div><strong>'+fmt(permissionIds.length)+' permissões</strong></div>'+
      '<div class="profile-permission-grid actions">'+(permissionGroups||'<p class="muted">Acesso somente para consulta.</p>')+'</div>'+
      '<footer class="user-profile-footer"><span>Os dados são definidos pela gestão de acessos e não podem ser alterados nesta janela.</span><button type="button" class="btn secondary" data-close-modal>Fechar perfil</button></footer>'+
    '</div>');
  }

  function assistantAllowedProducts() {
    const profile=currentProfile(),allowed=new Set((Array.isArray(profile?.companyIds)&&profile.companyIds.length?profile.companyIds:operationalCompanies().map(company=>company.id)).filter(isOperationalCompany));
    return manufacturingProducts().filter(product=>allowed.has(product.companyId));
  }
  function assistantFindProduct(text) {
    const query=normalizedKey(text),products=assistantAllowedProducts();
    return products.find(product=>query.includes(normalizedKey(product.code))) ||
      products.filter(product=>normalizedKey(product.name).length>5).sort((a,b)=>b.name.length-a.name.length).find(product=>query.includes(normalizedKey(product.name))) ||
      products.find(product=>product.id===assistantContext.productId) || null;
  }
  function assistantTimestamp() {
    const sync=state.integrations?.nomus;
    const value=sync?.generatedAt||sync?.importedAt;
    return value?new Date(value).toLocaleString("pt-BR"):"horário não informado";
  }
  function assistantProductAnalysis(product) {
    const routes=activeRoutesFor(product.id),route=routes.find(item=>item.isCapacityRoute)||routes[0];
    if(!route)return '<strong>'+esc(product.code+' · '+product.name)+'</strong><p>O produto está ativo, mas não possui roteiro ativo vinculado. Não é possível calcular capacidade com segurança.</p>';
    const metrics=routeLaborScenario(route);
    if(!metrics.bottleneck)return '<strong>'+esc(product.code+' · '+product.name)+'</strong><p>O roteiro ativo foi localizado, porém faltam tempos ou recursos ativos para calcular a capacidade.</p>';
    assistantContext.productId=product.id;assistantContext.operationId=metrics.bottleneck.operation.id;
    const humanBottleneck=metrics.currentRows.slice().sort((a,b)=>a.achievable-b.achievable)[0];
    return '<strong>'+esc(product.code+' · '+product.name)+'</strong><div class="assistant-kpis"><span><small>Sem reforço</small><b>'+fmt(metrics.currentCapacity)+' un./dia</b></span><span><small>Com reforço</small><b>'+fmt(metrics.simulatedCapacity)+' un./dia</b></span><span><small>Demanda</small><b>'+fmt(metrics.demand)+' un./dia</b></span><span><small>Saldo projetado</small><b>'+(metrics.simulatedBalance>0?'+':'')+fmt(metrics.simulatedBalance)+'</b></span></div><p><b>Gargalo atual:</b> '+esc(humanBottleneck?.operation.name||metrics.bottleneck.operation.name)+' · fator limitante: '+esc(humanBottleneck?.limitingFactor||"recurso")+'.</p><p><b>Redistribuições seguras identificadas:</b> '+fmt(metrics.suggestions.length)+'. O mesmo operador nunca é contabilizado em duas operações simultaneamente.</p><p class="assistant-source">Fonte: DataHub/Nomus, matriz de habilidades e parâmetros EAP · atualização '+assistantTimestamp()+'.</p>';
  }
  function assistantSector(text) {
    const query=normalizedKey(text),sectors=[...new Set(operationalOperators().flatMap(operator=>(operator.links||[]).filter(link=>link.status!=="Inativo"&&link.operational!==false).map(link=>link.sector)).filter(Boolean))].sort((a,b)=>b.length-a.length);
    return sectors.find(sector=>query.includes(normalizedKey(sector)))||"";
  }
  function assistantOperationalRead(question) {
    const query=normalizedKey(question),product=assistantFindProduct(question),products=assistantAllowedProducts();
    if(query.includes("META")&&query.includes("PRODUT")&&(query.includes("SEM META")||query.includes("NAO CADASTR")||query.includes("NAO POSSU"))){
      const missing=products.filter(item=>![item.demandDaily,item.demandWeekly,item.demandMonthly].some(value=>Number(value)>0));
      return '<strong>Produtos sem meta de produção</strong><p>'+fmt(missing.length)+' de '+fmt(products.length)+' produtos elegíveis não possuem demanda diária, semanal ou mensal informada.</p>'+(missing.length?'<ol>'+missing.slice(0,15).map(item=>'<li>'+esc(item.code+' · '+item.name)+'</li>').join('')+'</ol><p>'+(missing.length>15?'Exibindo 15 registros. Use Planejamento e demanda para revisar a lista completa.':'')+'</p>':'<p>Todos os produtos do seu escopo possuem ao menos uma meta cadastrada.</p>');
    }
    if(query.includes("RECURS")&&query.includes("OCIOS")){
      const profile=currentProfile(),allowedCompanies=new Set((Array.isArray(profile?.companyIds)&&profile.companyIds.length?profile.companyIds:operationalCompanies().map(item=>item.id)).filter(isOperationalCompany));
      const diagnostics=capacityDiagnostics(),rows=diagnostics.resources.filter(item=>allowedCompanies.has(item.resource.companyId)&&item.utilization!=null&&item.utilization<60).sort((a,b)=>a.utilization-b.utilization).slice(0,12),pending=diagnostics.resources.filter(item=>allowedCompanies.has(item.resource.companyId)&&item.utilization==null).length;
      return '<strong>Recursos com capacidade disponível</strong><p>Cálculo central baseado somente no roteiro oficial, demanda diária, ciclos, disponibilidade, quantidade e eficiência do recurso.</p>'+(rows.length?'<ol>'+rows.map(item=>'<li>'+esc(item.resource.name||item.resource.code)+' — <b>'+pct(item.utilization)+'</b> de carga · '+item.operations.length+' operação(ões) vinculada(s)</li>').join('')+'</ol>':'<p>Nenhum recurso abaixo de 60% foi confirmado com metas informadas.</p>')+(pending?'<p><b>'+fmt(pending)+' recurso(s)</b> permanecem pendentes por ausência de meta. Abra Planejamento e demanda para completar o diagnóstico.</p>':'');
    }
    if(query.includes("OPERADOR")&&(query.includes("DISPON")||query.includes("AUXILI"))){
      const sector=assistantSector(question),profile=currentProfile(),allowed=new Set((Array.isArray(profile?.companyIds)&&profile.companyIds.length?profile.companyIds:operationalCompanies().map(item=>item.id)).filter(isOperationalCompany));
      const rows=operationalOperators().map(operator=>{const links=(operator.links||[]).filter(link=>allowed.has(link.companyId)&&link.status!=="Inativo"&&link.operational!==false&&(!sector||normalizedKey(link.sector).includes(normalizedKey(sector)))),minutes=links.reduce((sum,link)=>sum+Number(link.minutes||0),0),skills=(state.skills||[]).filter(skill=>skill.operatorId===operator.id&&Number(skill.level||0)>=2);return{operator,links,minutes,skills};}).filter(item=>item.links.length&&item.minutes<Number(state.settings.defaultMinutes||480)&&(product?item.skills.some(skill=>state.operations.some(operation=>operation.id===skill.operationId&&operation.productId===product.id)):true)).sort((a,b)=>a.minutes-b.minutes).slice(0,12);
      return '<strong>Operadores disponíveis'+(sector?' · '+esc(sector):'')+'</strong>'+(rows.length?'<ol>'+rows.map(item=>'<li>'+esc(item.operator.name)+' — '+fmt(Number(state.settings.defaultMinutes||480)-item.minutes)+' min de reserva · '+item.skills.length+' habilidades validadas</li>').join('')+'</ol>':'<p>Nenhum operador com reserva e habilidade compatível foi confirmado.</p>');
    }
    if(query.includes("COMPARE")&&query.includes("SIMUL")){
      const candidates=(state.scenarios||[]).filter(item=>!product||item.productId===product.id).slice(-2);
      if(candidates.length<2)return '<strong>Comparação de simulações</strong><p>São necessários ao menos dois cenários'+(product?' para '+esc(product.code):'')+'. Crie ou selecione outro cenário antes de comparar.</p>';
      const rows=candidates.map(item=>({item,result:scenarioResult(item)}));
      return '<strong>Comparação de simulações</strong><div class="assistant-kpis">'+rows.map(row=>'<span><small>'+esc(row.item.name)+'</small><b>'+fmt(row.result.theoretical)+' un./dia</b></span>').join('')+'</div><p>Melhor capacidade: <b>'+esc(rows.sort((a,b)=>b.result.theoretical-a.result.theoretical)[0].item.name)+'</b>. Abra o Simulador para comparar distribuição por operação.</p>';
    }
    if(query.includes("RELATORIO")&&query.includes("EFICIENCIA")){
      const productIds=new Set(products.map(item=>item.id)),rows=(state.production||[]).filter(item=>productIds.has(item.productId)),planned=rows.reduce((sum,item)=>sum+Number(item.planned||0),0),realized=rows.reduce((sum,item)=>sum+Number(item.realized||0),0),efficiency=planned?realized/planned*100:0;
      return '<strong>Relatório de eficiência</strong><div class="assistant-kpis"><span><small>Registros</small><b>'+fmt(rows.length)+'</b></span><span><small>Planejado</small><b>'+fmt(planned)+'</b></span><span><small>Realizado</small><b>'+fmt(realized)+'</b></span><span><small>Eficiência</small><b>'+pct(efficiency)+'</b></span></div><p><button class="assistant-inline-button" data-assistant-download="efficiency">Baixar relatório CSV</button></p><p class="assistant-source">Base: apontamentos produtivos disponíveis no EAP. Não foram inventados valores ausentes.</p>';
    }
    return null;
  }
  function assistantAnswer(question) {
    const operational=assistantOperationalRead(question);if(operational)return operational;
    const query=normalizedKey(question),product=assistantFindProduct(question),products=assistantAllowedProducts();
    if(product&&(query.includes("CAPACIDADE")||query.includes("GARGALO")||query.includes("ROTEIRO")||query.includes("SALDO")||query.includes("RESERVA")))return assistantProductAnalysis(product);
    if(query.includes("MAIOR CAPACIDADE")){
      const ranked=products.map(item=>{const route=activeRoutesFor(item.id).find(r=>r.isCapacityRoute)||activeRoutesFor(item.id)[0];return{item,metrics:route?routeLaborScenario(route,null,false):null};}).filter(x=>x.metrics?.currentCapacity>0).sort((a,b)=>b.metrics.currentCapacity-a.metrics.currentCapacity).slice(0,5);
      return '<strong>Produtos com maior capacidade alcançável</strong><ol>'+ranked.map(x=>'<li>'+esc(x.item.code+' · '+x.item.name)+' — <b>'+fmt(x.metrics.currentCapacity)+' un./dia</b> sem reforço</li>').join('')+'</ol><p class="assistant-source">Comparação baseada em recursos, operadores ativos e habilidades cadastradas.</p>';
    }
    if(query.includes("GARGALO")){
      const rows=products.map(item=>{const route=activeRoutesFor(item.id).find(r=>r.isCapacityRoute)||activeRoutesFor(item.id)[0];return{item,metrics:route?routeLaborScenario(route,null,false):null};}).filter(x=>x.metrics?.demand>0&&x.metrics.currentCapacity<x.metrics.demand).sort((a,b)=>(a.metrics.currentCapacity-a.metrics.demand)-(b.metrics.currentCapacity-b.metrics.demand)).slice(0,8);
      return '<strong>Gargalos prioritários do PCP</strong>'+(rows.length?'<ol>'+rows.map(x=>{const bottleneck=x.metrics.currentRows.slice().sort((a,b)=>a.achievable-b.achievable)[0];return '<li>'+esc(x.item.code)+' — déficit de <b>'+fmt(x.metrics.demand-x.metrics.currentCapacity)+'</b> un./dia em '+esc(bottleneck?.operation.name||"operação pendente")+' ('+esc(bottleneck?.limitingFactor||"dados insuficientes")+')</li>';}).join('')+'</ol>':'<p>Nenhum déficit pôde ser confirmado com as demandas cadastradas.</p>');
    }
    if(query.includes("TEMPO")||query.includes("INCONSIST")||query.includes("ATENCAO")){
      const ops=state.operations.filter(operation=>operation.status==="Tempo a validar"||!operation.seconds||!operation.resourceId).filter(operation=>products.some(product=>product.id===operation.productId)).slice(0,12);
      return '<strong>Operações que precisam de atenção</strong><p>'+fmt(ops.length)+' registros exibidos de '+fmt(state.operations.filter(operation=>operation.status==="Tempo a validar"||!operation.seconds||!operation.resourceId).length)+' pendências encontradas.</p><ul>'+ops.map(operation=>'<li>'+esc(operation.code+' · '+operation.name)+' — '+(!operation.seconds?'tempo ausente':'recurso ativo não vinculado')+'</li>').join('')+'</ul>';
    }
    if(query.includes("ATENDE")&&query.includes("DEMANDA")){
      const rows=products.map(item=>{const route=activeRoutesFor(item.id).find(r=>r.isCapacityRoute)||activeRoutesFor(item.id)[0];return{item,metrics:route?routeLaborScenario(route,null,false):null};}).filter(x=>x.metrics?.demand>0&&x.metrics.currentCapacity>=x.metrics.demand).slice(0,10);
      return '<strong>Produtos que atendem à demanda</strong>'+(rows.length?'<ul>'+rows.map(x=>'<li>'+esc(x.item.code)+' — '+fmt(x.metrics.currentCapacity)+' de capacidade alcançável para '+fmt(x.metrics.demand)+' de demanda</li>').join('')+'</ul>':'<p>Nenhum produto pôde ser confirmado com os dados atuais.</p>');
    }
    if(query.includes("RESUMO")||query.includes("ANALISE")||query.includes("VISÃO")||query.includes("VISAO")){
      const withRoutes=products.filter(product=>activeRoutesFor(product.id).length).length;
      const pending=state.operations.filter(operation=>operation.status==="Tempo a validar").length;
      return '<strong>Resumo executivo da estrutura ativa</strong><div class="assistant-kpis"><span><small>Produtos</small><b>'+fmt(products.length)+'</b></span><span><small>Com roteiro</small><b>'+fmt(withRoutes)+'</b></span><span><small>Roteiros</small><b>'+fmt(activeRoutesFor().length)+'</b></span><span><small>Pendências</small><b>'+fmt(pending)+'</b></span></div><p>Prioridade recomendada: revisar produtos sem roteiro e operações sem tempo ou recurso ativo antes de utilizar os indicadores para compromissos de produção.</p><p class="assistant-source">Atualização da fonte: '+assistantTimestamp()+'.</p>';
    }
    return '<strong>Posso analisar e executar tarefas no EAP.</strong><p>Peça uma análise de capacidade, gargalos, operadores disponíveis, produtos sem meta, recursos ociosos, relatório de eficiência ou comparação de cenários.</p><p>Também posso criar estudos, simulações e árvores produtivas derivadas. Para gravações, solicito os dados faltantes, mostro o plano e aguardo sua confirmação.</p>';
  }

  function assistantMutationPlan(question, base=null) {
    const query=normalizedKey(question);let action=base?.action||null;
    if(!action&&((query.includes("CRI")&&query.includes("SIMUL"))||(query.includes("CRI")&&query.includes("CENARIO"))))action="create_scenario";
    if(!action&&((query.includes("ADICION")&&query.includes("ANALISE"))||(query.includes("CRI")&&query.includes("ESTUDO"))))action="create_study";
    if(!action&&query.includes("CRI")&&query.includes("ARVORE"))action="create_tree_snapshot";
    if(!action)return null;
    const product=assistantFindProduct(question)||state.products.find(item=>item.id===base?.productId),countMatch=question.match(/(\d{1,3})\s+operador/i),sectorMatch=question.match(/setor(?:\s+de)?\s+([A-Za-zÀ-ÿ0-9 _-]{2,60}?)(?=$|[,.]|\s+para\b|\s+com\b)/i),sector=assistantSector(question)||(sectorMatch?sectorMatch[1].trim():"")||base?.sector||"";
    const plan={...(base||{}),action,productId:product?.id||null,productCode:product?.code||"",productName:product?.name||"",operatorCount:countMatch?Number(countMatch[1]):base?.operatorCount||0,sector};
    plan.missing=[];if(!plan.productId)plan.missing.push("produto");if(action==="create_scenario"&&!plan.operatorCount)plan.missing.push("quantidade de operadores");if(action==="create_scenario"&&!plan.sector)plan.missing.push("setor");
    return plan;
  }
  function assistantPlanHtml(plan) {
    if(plan.missing.length)return '<strong>Preciso de mais informações</strong><p>Para continuar, informe: <b>'+esc(plan.missing.join(", "))+'</b>.</p><p>Você pode responder naturalmente, por exemplo: “produto P400, 5 operadores, setor Montagem”.</p>';
    const labels={create_scenario:"Criar simulação produtiva",create_study:"Criar estudo de capacidade",create_tree_snapshot:"Criar árvore produtiva derivada"},details=[['Produto',plan.productCode+' · '+plan.productName]];
    if(plan.action==="create_scenario")details.push(['Equipe',plan.operatorCount+' operadores'],['Setor',plan.sector]);
    details.push(['Efeito',plan.action==="create_tree_snapshot"?'Cria uma fotografia rastreável; não altera o roteiro oficial':'Cria um registro novo; não altera estruturas oficiais']);
    return '<section class="assistant-action-card"><strong>'+labels[plan.action]+'</strong>'+details.map(item=>'<p><span>'+esc(item[0])+'</span><b>'+esc(item[1])+'</b></p>').join('')+'<small>Será registrada autoria, data, origem Atlas Quantum e trilha de auditoria.</small><div class="assistant-action-buttons"><button data-assistant-confirm>Confirmar e executar</button><button data-assistant-cancel>Cancelar</button></div></section>';
  }
  async function assistantReloadState() {
    const response=await fetch("/api/bootstrap",{cache:"no-store"});const data=await response.json();if(!response.ok)throw new Error(data.error||"Não foi possível atualizar a base.");state=data.state;state.studies||=[];state.tickets||=[];state.ticketCategories||=[];state.ticketTags||=[];state.ticketNotifications||=[];lastSyncedSnapshot=JSON.stringify(state);version=data.version;audit=data.audit||audit;currentUser=data.user||currentUser;
  }
  async function executeAssistantPending() {
    const plan=assistantPending;if(!plan||plan.missing?.length)return assistantPlanHtml(plan||{missing:["ação"]});
    if(!can("manage_operations")){assistantPending=null;return '<strong>Ação não executada</strong><p>Seu perfil pode consultar e analisar dados com o Atlas, mas não possui a permissão <b>Editar dados produtivos</b>.</p>';}
    setAssistantState("thinking","Validando permissão e dados no servidor");
    const response=await fetch("/api/assistant/action",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...plan,confirmed:true,version})}),data=await response.json();
    if(response.status===401)return sessionExpired();
    if(response.status===409){await assistantReloadState();throw new Error("A base mudou em outra sessão. Os dados foram recarregados; revise e confirme novamente.");}
    if(!response.ok)throw new Error(data.error||"O servidor recusou a ação.");
    assistantPending=null;await assistantReloadState();render();
    const result=data.result||{},extra=result.type==="scenario"?'<p>'+result.assignedOperations+' operações alocadas; '+result.unassignedOperations+' permaneceram sem operador habilitado.</p>':result.type==="tree"?'<p>'+result.operations+' operações, '+result.resources+' recursos e '+result.operators+' operadores foram vinculados na fotografia derivada.</p>':'';
    return '<strong>Ação concluída com segurança</strong><p>'+esc(result.name||"Registro criado")+' foi criado e sincronizado na versão '+fmt(data.version)+'.</p>'+extra+'<p class="assistant-source">Autoria: '+esc(currentUser.name||currentUser.email)+' · auditoria registrada pelo Atlas Quantum.</p>';
  }
  async function assistantCommand(question) {
    const query=normalizedKey(question);
    if(assistantPending){
      if(query==="CONFIRMAR"||query==="CONFIRMO"||query.includes("PODE EXECUTAR"))return executeAssistantPending();
      if(query==="CANCELAR"||query==="CANCELE"||query.includes("NAO EXECUTAR")){assistantPending=null;return '<strong>Ação cancelada</strong><p>Nenhum dado foi alterado.</p>';}
      const revised=assistantMutationPlan(question,assistantPending);if(revised){assistantPending=revised;return assistantPlanHtml(revised);}
    }
    const plan=assistantMutationPlan(question);if(plan){assistantPending=plan;return assistantPlanHtml(plan);}
    return assistantAnswer(question);
  }
  function downloadAssistantEfficiency() {
    const productIds=new Set(assistantAllowedProducts().map(item=>item.id)),rows=(state.production||[]).filter(item=>productIds.has(item.productId)),header=["Data","Produto","Planejado","Realizado","Eficiência (%)"],data=rows.map(item=>{const product=state.products.find(candidate=>candidate.id===item.productId),planned=Number(item.planned||0),realized=Number(item.realized||0);return[item.date||"",product?.code||item.productId,planned,realized,planned?(realized/planned*100).toFixed(2):""];});
    const csv='\ufeff'+[header,...data].map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(';')).join('\n'),link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));link.download='EAP-relatorio-eficiencia-'+new Date().toISOString().slice(0,10)+'.csv';link.click();URL.revokeObjectURL(link.href);toast("Relatório de eficiência gerado.","success");
  }

  function renderAssistantHistory() {
    const container=$("#ai-assistant-messages");if(!container)return;
    container.innerHTML=assistantHistory.map(message=>'<article class="assistant-message '+message.role+'"><span>'+(message.role==="user"?"VOCÊ":"ATLAS QUANTUM")+'</span><div>'+message.html+'</div>'+(message.role==="assistant"?'<button data-copy-assistant="'+message.id+'">Copiar</button>':'')+'</article>').join('');
    container.scrollTop=container.scrollHeight;
  }
  function setAssistantState(next,label){
    const assistant=$("#ai-assistant"),status=$("#ai-assistant-status span");if(assistant)assistant.dataset.state=next;if(status)status.textContent=label||({waiting:"Aguardando sua pergunta",analyzing:"Analisando o contexto produtivo",thinking:"Processando dados e relações",responding:"Preparando a resposta",concluded:"Análise concluída",error:"Não foi possível concluir a análise"}[next]||next);
    $$('[data-bot]').forEach(bot=>bot.dataset.state=next);
  }
  const assistantDelay=milliseconds=>new Promise(resolve=>setTimeout(resolve,milliseconds));
  async function askAssistant(question) {
    if(!question.trim())return;
    try{
      setAssistantState("analyzing");assistantHistory.push({id:uid("msg"),role:"user",html:'<p>'+esc(question)+'</p>'});renderAssistantHistory();await assistantDelay(220);
      setAssistantState("thinking");const answer=await assistantCommand(question);await assistantDelay(420);
      setAssistantState("responding");assistantHistory.push({id:uid("msg"),role:"assistant",html:answer});assistantHistory=assistantHistory.slice(-30);sessionStorage.setItem("eap-assistant-history",JSON.stringify(assistantHistory));renderAssistantHistory();await assistantDelay(360);
      setAssistantState("concluded");setTimeout(()=>setAssistantState("waiting"),1100);
    }catch(error){setAssistantState("error");assistantHistory.push({id:uid("msg"),role:"assistant",html:"<strong>Não consegui concluir esta análise.</strong><p>"+esc(error.message||"Revise os dados e tente novamente.")+"</p>"});renderAssistantHistory();setTimeout(()=>setAssistantState("waiting"),1800);}
  }
  function initAssistant() {
    if ($("#ai-assistant")?.dataset.bound) return;
    if ($("#ai-assistant")) $("#ai-assistant").dataset.bound = "true";
    try{assistantHistory=JSON.parse(sessionStorage.getItem("eap-assistant-history")||"[]").map(message=>({...message,html:String(message.html||"").replace(/Assistente\s+(?:Anal.tica\s+)?EAP/gi,"Atlas Quantum")}));sessionStorage.setItem("eap-assistant-history",JSON.stringify(assistantHistory));}catch{assistantHistory=[];}
    $("#ai-assistant-button")?.addEventListener("click",()=>{const assistant=$("#ai-assistant"),opening=!assistant.classList.contains("open");setAssistantOpen(opening);renderAssistantHistory();if(opening){setAssistantState("analyzing","Reconhecendo o ambiente atual");setTimeout(()=>setAssistantState("waiting"),650);}});
    $("#ai-assistant-close")?.addEventListener("click",()=>{setAssistantOpen(false);setAssistantState("waiting");});
    $("#ai-assistant-form")?.addEventListener("submit",event=>{event.preventDefault();const input=$("#ai-assistant-input"),value=input.value;input.value="";askAssistant(value);});
    document.addEventListener("click",event=>{const suggestion=event.target.closest("[data-assistant-suggestion]");if(suggestion)askAssistant(suggestion.dataset.assistantSuggestion);const copy=event.target.closest("[data-copy-assistant]");if(copy){const message=assistantHistory.find(item=>item.id===copy.dataset.copyAssistant);navigator.clipboard?.writeText(message?message.html.replace(/<[^>]+>/g," "):"");toast("Resposta copiada.","success");}if(event.target.closest("[data-assistant-confirm]"))askAssistant("CONFIRMAR");if(event.target.closest("[data-assistant-cancel]"))askAssistant("CANCELAR");if(event.target.closest("[data-assistant-download='efficiency']"))downloadAssistantEfficiency();});
    if(!assistantHistory.length)assistantHistory.push({id:uid("msg"),role:"assistant",html:"<strong>Olá! Sou Atlas Quantum.</strong><p>Analiso a estrutura produtiva e executo ações autorizadas no EAP. Posso criar estudos, simulações e árvores derivadas, comparar cenários, localizar gargalos, operadores disponíveis, metas pendentes e recursos ociosos.</p><p>Antes de qualquer gravação, mostrarei o plano e pedirei sua confirmação.</p>"});setAssistantState("waiting");
  }
  function setAssistantOpen(open){
    const assistant=$("#ai-assistant"),button=$("#ai-assistant-button");
    assistant?.classList.toggle("open",Boolean(open));
    document.body.classList.toggle("atlas-open",Boolean(open));
    button?.setAttribute("aria-expanded",String(Boolean(open)));
    assistant?.setAttribute("aria-hidden",String(!open));
    if(open)setTimeout(()=>$("#ai-assistant-input")?.focus(),180);
  }

  function tablePreferenceKey(id){return "eap-table:"+String(currentUser.email||"guest").toLowerCase()+":"+id;}
  function readTablePreference(id){try{return JSON.parse(localStorage.getItem(tablePreferenceKey(id))||"{}");}catch{return {};}}
  function saveTablePreference(id,value){try{localStorage.setItem(tablePreferenceKey(id),JSON.stringify(value));}catch{}}
  function updateTableCount(table,toolbar){const rows=$$("tbody tr",table),visible=rows.filter(row=>row.style.display!=="none").length;$(".table-count",toolbar).textContent=fmt(visible)+" de "+fmt(rows.length)+" linhas";}
  function filterProfessionalTable(table,toolbar,value){const query=normalizedKey(value);$$("tbody tr",table).forEach(row=>row.style.display=!query||normalizedKey(row.textContent).includes(query)?"":"none");updateTableCount(table,toolbar);if(ui.view==="operators")syncOperatorSelectionUi();}
  function sortProfessionalTable(table,index,header){const body=$("tbody",table),rows=$$("tbody tr",table),direction=header.dataset.sortDir==="asc"?"desc":"asc";$$('thead th',table).forEach(item=>delete item.dataset.sortDir);header.dataset.sortDir=direction;const number=value=>{const cleaned=value.replace(/[^\d,.-]/g,"").replace(/\./g,"").replace(",",".");return cleaned&&Number.isFinite(Number(cleaned))?Number(cleaned):null;};rows.sort((a,b)=>{const av=a.children[index]?.innerText.trim()||"",bv=b.children[index]?.innerText.trim()||"",an=number(av),bn=number(bv),comparison=an!=null&&bn!=null?an-bn:av.localeCompare(bv,"pt-BR",{numeric:true,sensitivity:"base"});return direction==="asc"?comparison:-comparison;}).forEach(row=>body.appendChild(row));}
  function enhanceTables(){
    $$("#workspace .table-wrap").forEach((wrap,index)=>{if(wrap.closest(".matrix-wrap")||wrap.hasAttribute("data-no-tools")||wrap.dataset.enhanced)return;const table=$("table",wrap);if(!table||!$("thead",table)||!$("tbody",table))return;wrap.dataset.enhanced="true";wrap.classList.add("pro-table");const id=ui.view+"-"+index,preference=readTablePreference(id),density=preference.density||workspacePreferences().tableDensity||"balanced";wrap.dataset.tableId=id;wrap.classList.add(density);const toolbar=document.createElement("div");toolbar.className="table-pro-tools";toolbar.dataset.tableToolbar=id;toolbar.innerHTML='<label><span>⌕</span><input type="search" placeholder="Filtrar linhas desta tabela" aria-label="Filtrar tabela"></label><span class="table-count"></span><button class="btn ghost small" data-action="table-density" data-table-id="'+id+'" title="Alternar densidade">Densidade</button><button class="btn ghost small" data-action="table-columns" data-table-id="'+id+'">Colunas</button><button class="btn secondary small" data-action="table-export" data-table-id="'+id+'">Exportar</button>';wrap.parentNode.insertBefore(toolbar,wrap);const hidden=new Set(preference.hidden||[]);$$('tr',table).forEach(row=>[...row.children].forEach((cell,column)=>cell.hidden=hidden.has(column)));$$('thead th',table).forEach((header,column)=>{if(header.textContent.trim()&&header.textContent.trim()!=="Ações")header.addEventListener("click",()=>sortProfessionalTable(table,column,header));});$("input",toolbar).addEventListener("input",event=>filterProfessionalTable(table,toolbar,event.target.value));updateTableCount(table,toolbar);
    });
  }
  function tableById(id){return $('[data-table-id="'+CSS.escape(id)+'"]');}
  function tableColumnsModal(id){const wrap=tableById(id),table=wrap&&$("table",wrap);if(!table)return;const preference=readTablePreference(id),hidden=new Set(preference.hidden||[]),headers=$$('thead th',table);openModal('<h2>Colunas visíveis</h2><p class="muted">A seleção é salva somente para o seu usuário e para esta tabela.</p><div class="table-column-grid">'+headers.map((header,index)=>'<label><input type="checkbox" data-table-column="'+index+'" '+(hidden.has(index)?'':'checked')+'><span>'+esc(header.textContent.trim()||"Coluna "+(index+1))+'</span></label>').join("")+'</div><div class="modal-actions"><button class="btn" data-close-modal>Concluir</button></div>');$$('[data-table-column]',$('#modal-content')).forEach(input=>input.addEventListener('change',()=>{const next=new Set(readTablePreference(id).hidden||[]),column=Number(input.dataset.tableColumn);if(input.checked)next.delete(column);else next.add(column);const value={...readTablePreference(id),hidden:[...next]};saveTablePreference(id,value);$$('tr',table).forEach(row=>{if(row.children[column])row.children[column].hidden=!input.checked;});}));}
  function toggleTableDensity(id){const wrap=tableById(id);if(!wrap)return;const values=["compact","balanced","comfortable"],current=values.find(value=>wrap.classList.contains(value))||"balanced",next=values[(values.indexOf(current)+1)%values.length];values.forEach(value=>wrap.classList.remove(value));wrap.classList.add(next);saveTablePreference(id,{...readTablePreference(id),density:next});toast("Densidade da tabela: "+({compact:"compacta",balanced:"equilibrada",comfortable:"confortável"}[next])+".","success");}
  function exportProfessionalTable(id){const wrap=tableById(id),table=wrap&&$("table",wrap);if(!table)return;const visibleColumns=$$('thead th',table).map((header,index)=>({index,visible:!header.hidden})).filter(item=>item.visible).map(item=>item.index),rows=[$$('thead th',table).filter((_,index)=>visibleColumns.includes(index)).map(cell=>cell.innerText.trim()),...$$('tbody tr',table).filter(row=>row.style.display!=="none").map(row=>visibleColumns.map(index=>row.children[index]?.innerText.trim()||""))],csv='\ufeff'+rows.map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(';')).join('\n'),link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));link.download='EAP-'+ui.view+'-'+new Date().toISOString().slice(0,10)+'.csv';link.click();URL.revokeObjectURL(link.href);toast('Linhas visíveis exportadas.','success');}
  function openNotificationCenter(){const alerts=allAlerts();$("#drawer-content").innerHTML='<span class="eyebrow">CENTRAL DE ATENÇÃO</span><h2 tabindex="-1">Alertas operacionais</h2><p class="muted">Exceções de capacidade, recursos e produção que exigem acompanhamento.</p><div class="notification-list">'+alerts.slice(0,20).map(alert=>'<article class="notification-item '+(alert.level==='Atenção'?'warn':'')+'"><i></i><div><strong>'+esc(alert.title)+'</strong><p>'+esc(alert.cause)+'</p><button class="btn ghost small" data-view="bottlenecks">Abrir análise</button></div></article>').join("")+(alerts.length?'':'<div class="empty">Nenhum alerta operacional pendente.</div>')+'</div>';$("#drawer").hidden=false;setTimeout(()=>$("#drawer-content h2")?.focus(),0);}
  function studyModal(){const product=visibleProducts().find(item=>item.id===ui.productId);if(!product)return;const readiness=productReadiness(product);openModal('<h2>Novo estudo de capacidade</h2><div class="callout '+(readiness.status==='Apto'?'':'warn')+'"><span>◫</span><div><strong>'+esc(product.code+' · '+product.name)+'</strong><p>Prontidão '+readiness.score+'% · '+esc(readiness.status)+'. Pendências permanecem visíveis no estudo.</p></div></div><form data-study-form><div class="field-grid"><div class="field"><label>Nome do estudo</label><input name="name" required value="Estudo '+esc(product.code)+' · '+new Date().toLocaleDateString('pt-BR')+'"></div><div class="field"><label>Status inicial</label><select name="status"><option>Rascunho</option><option>Em análise</option></select></div><div class="field"><label>Período</label><select name="period"><option>Diário</option><option>Semanal</option><option>Mensal</option></select></div><div class="field"><label>Demanda de referência</label><input name="demand" type="number" min="0" value="'+(product.demandDaily||"")+'" placeholder="Não informada"></div></div><div class="field"><label>Objetivo da análise</label><textarea name="objective" rows="3" required placeholder="Ex.: validar atendimento, testar novo mix ou dimensionar equipe"></textarea></div><div class="modal-actions"><button type="button" class="btn ghost" data-close-modal>Cancelar</button><button class="btn teal">Criar estudo</button></div></form>');}
  function saveStudyForm(form){const data=new FormData(form),product=visibleProducts().find(item=>item.id===ui.productId);if(!product)return;const study={id:uid('study'),name:String(data.get('name')||'Estudo'),productId:product.id,routeId:productReadiness(product).route?.id||null,status:String(data.get('status')||'Rascunho'),owner:currentUser.email,objective:String(data.get('objective')||''),period:String(data.get('period')||'Diário'),demand:Number(data.get('demand')||0),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),scenarioIds:[]};state.studies.push(study);ui.studyId=study.id;closeModal();persist('Estudo criado: '+study.name,{entityType:'study',entityId:study.id,action:'create',after:study});render();}
  const TICKET_SECTORS=["PCP/Sistema"];
  function canManageTickets(){return isTicketManagerEmail(currentUser.email)&&currentUser.status!=="Inativo";}
  function ticketCategory(id){return (state.ticketCategories||[]).find(item=>item.id===id)||{label:"Sem categoria",color:"#A1A1AA"};}
  function ticketTag(id){return (state.ticketTags||[]).find(item=>item.id===id)||{label:id,color:"#A1A1AA"};}
  function ticketStatusClass(status){return ["Resolvido","Concluído"].includes(status)?"good":status==="Cancelado"?"bad":status==="Aguardando informações"?"warn":status==="Em andamento"?"active":"neutral";}
  function ticketStatusBadge(status){return '<span class="ticket-status '+ticketStatusClass(status)+'">'+esc(status)+'</span>';}
  function ticketPriorityBadge(priority){return '<span class="ticket-priority p-'+normalizedKey(priority).toLowerCase()+'">'+esc(priority)+'</span>';}
  function ticketHours(start,end){return Math.max(0,(new Date(end||Date.now())-new Date(start))/3600000);}
  function ticketDate(value){return value?new Date(value).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}):"—";}
  function replaceTicket(ticket){const index=(state.tickets||[]).findIndex(item=>item.id===ticket.id);if(index>=0)state.tickets[index]=ticket;else state.tickets.unshift(ticket);}
  async function ticketRequest(path,options={}){
    if(!navigator.onLine)throw new Error("Sem conexão. O modo offline é somente para consulta; reconecte-se para continuar.");
    const response=await fetch(path,options),contentType=response.headers.get("content-type")||"",data=contentType.includes("application/json")?await response.json():null;
    if(response.status===401){sessionExpired();throw new Error("Sua sessão expirou.");}
    if(!response.ok)throw new Error(data?.error||"Não foi possível concluir a solicitação.");
    if(data?.version)version=data.version;if(data?.notifications)state.ticketNotifications=data.notifications;if(data?.ticket)replaceTicket(data.ticket);if(data?.deletedTicketId)state.tickets=(state.tickets||[]).filter(item=>item.id!==data.deletedTicketId);lastSyncedSnapshot=JSON.stringify(state);
    return data;
  }
  function filteredTickets(){
    const mine=String(currentUser.email||"").toLowerCase(),query=normalizedKey(ui.ticketQuery);
    return (state.tickets||[]).filter(ticket=>{
      if(ticket.deletedAt)return false;
      if(ui.ticketTab==="mine"&&String(ticket.requester?.email||"").toLowerCase()!==mine)return false;
      if(query&&!normalizedKey([ticket.number,ticket.title,ticket.description,ticket.requester?.name,ticket.responsibleName].join(" ")).includes(query))return false;
      if(ui.ticketStatus!=="all"&&ticket.status!==ui.ticketStatus)return false;
      if(ui.ticketCategory!=="all"&&ticket.categoryId!==ui.ticketCategory)return false;
      if(ui.ticketSector!=="all"&&ticket.sector!==ui.ticketSector)return false;
      if(ui.ticketPriority!=="all"&&ticket.priority!==ui.ticketPriority)return false;
      if(ui.ticketResponsible!=="all"&&(ticket.responsibleEmail||"")!==ui.ticketResponsible)return false;
      return true;
    }).sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt));
  }
  function ticketMetrics(){
    const rows=(state.tickets||[]).filter(item=>!item.deletedAt),closed=rows.filter(item=>["Resolvido","Concluído"].includes(item.status)),average=closed.length?closed.reduce((sum,item)=>sum+ticketHours(item.createdAt,item.concludedAt),0)/closed.length:0;
    return {total:rows.length,open:rows.filter(item=>!["Resolvido","Concluído","Cancelado"].includes(item.status)).length,progress:rows.filter(item=>item.status==="Em andamento").length,urgent:rows.filter(item=>item.priority==="Crítica"||item.tags?.includes("urgente")).length,waiting:rows.filter(item=>item.status==="Aguardando informações").length,closed:closed.length,average};
  }
  function ticketMetric(label,value,detail,tone=""){return '<article class="ticket-kpi '+tone+'"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong><small>'+esc(detail)+'</small></article>';}
  function ticketFilterOptions(values,current){return '<option value="all">Todos</option>'+values.map(value=>'<option value="'+esc(value)+'" '+(current===value?'selected':'')+'>'+esc(value)+'</option>').join('');}
  function renderTicketList(){
    const rows=filteredTickets();
    return '<section class="ticket-toolbar"><label class="ticket-search"><span>Pesquisar chamados</span><input id="ticket-search" value="'+esc(ui.ticketQuery)+'" placeholder="Número, título ou solicitante"></label><label><span>Status</span><select id="ticket-status-filter">'+ticketFilterOptions(["Aberto","Em análise","Em andamento","Aguardando informações","Resolvido","Cancelado"],ui.ticketStatus)+'</select></label><label><span>Categoria</span><select id="ticket-category-filter"><option value="all">Todas</option>'+(state.ticketCategories||[]).map(item=>'<option value="'+item.id+'" '+(ui.ticketCategory===item.id?'selected':'')+'>'+esc(item.label)+'</option>').join('')+'</select></label><label><span>Prioridade</span><select id="ticket-priority-filter">'+ticketFilterOptions(["Baixa","Normal","Alta","Crítica"],ui.ticketPriority)+'</select></label><label><span>Setor</span><select id="ticket-sector-filter">'+ticketFilterOptions(TICKET_SECTORS,ui.ticketSector)+'</select></label></section><section class="ticket-table-card"><div class="ticket-table-head"><div><strong>'+fmt(rows.length)+' chamado(s)</strong><span>'+(canManageTickets()?'Fila central · exclusão disponível na coluna Ações':'Somente solicitações abertas por você')+'</span></div></div><div class="table-wrap"><table class="ticket-table"><thead><tr><th>Chamado</th><th>Categoria</th><th>Solicitante / setor</th><th>Responsável</th><th>Prioridade</th><th>Status</th><th>Atualização</th><th>Ações</th></tr></thead><tbody>'+rows.map(ticket=>{const category=ticketCategory(ticket.categoryId);return '<tr><td><button class="ticket-title-link" data-ticket-open="'+ticket.id+'"><small>'+esc(ticket.number)+'</small><strong>'+esc(ticket.title)+'</strong></button></td><td><span class="ticket-category" style="--ticket-color:'+category.color+'">'+esc(category.label)+'</span></td><td><strong>'+esc(ticket.requester?.name||"Usuário")+'</strong><small>'+esc(ticket.sector)+'</small></td><td><strong>'+esc(ticket.responsibleName||"Guilherme Muniz")+'</strong></td><td>'+ticketPriorityBadge(ticket.priority)+'</td><td>'+ticketStatusBadge(ticket.status)+'</td><td><span>'+ticketDate(ticket.updatedAt)+'</span></td><td><div class="ticket-row-actions"><button class="btn ghost small" data-ticket-open="'+ticket.id+'">Abrir</button>'+(canManageTickets()?'<button class="btn danger small" data-ticket-trash="'+ticket.id+'" title="Enviar à Lixeira">Excluir</button>':'')+'</div></td></tr>';}).join('')+'</tbody></table></div>'+(rows.length?'':'<div class="empty"><strong>Nenhum chamado encontrado.</strong><p>Ajuste os filtros ou abra uma nova solicitação.</p></div>')+'</section>';
  }
  function ticketUniqueOptions(values,current,allLabel){const rows=[...new Set(values.filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),"pt-BR"));return '<option value="all">'+allLabel+'</option>'+rows.map(value=>'<option value="'+esc(value)+'" '+(current===value?'selected':'')+'>'+esc(value)+'</option>').join('');}
  function filteredTrashTickets(){const query=normalizedKey(ui.ticketQuery),from=ui.ticketDeletedFrom?new Date(ui.ticketDeletedFrom+'T00:00:00').getTime():0,to=ui.ticketDeletedTo?new Date(ui.ticketDeletedTo+'T23:59:59').getTime():Infinity;return (state.tickets||[]).filter(ticket=>{if(!ticket.deletedAt)return false;const stamp=new Date(ticket.deletedAt).getTime();if(stamp<from||stamp>to)return false;if(query&&!normalizedKey([ticket.number,ticket.title,ticket.description,ticket.requester?.name,ticket.deletedByName,ticket.deletedBy].join(' ')).includes(query))return false;if(ui.ticketRequester!=="all"&&String(ticket.requester?.email||"")!==ui.ticketRequester)return false;if(ui.ticketDeletedBy!=="all"&&String(ticket.deletedBy||"")!==ui.ticketDeletedBy)return false;if(ui.ticketStatus!=="all"&&ticket.status!==ui.ticketStatus)return false;if(ui.ticketCategory!=="all"&&ticket.categoryId!==ui.ticketCategory)return false;return true;}).sort((a,b)=>new Date(b.deletedAt)-new Date(a.deletedAt));}
  function renderTicketTrash(){const rows=filteredTrashTickets(),all=(state.tickets||[]).filter(item=>item.deletedAt);return '<section class="ticket-trash-notice"><div><span>LIXEIRA ADMINISTRATIVA</span><strong>Exclusão em duas etapas</strong><p>Os chamados permanecem íntegros e podem ser restaurados. A exclusão definitiva exige a digitação do número do chamado.</p></div><b>'+fmt(all.length)+'</b></section><section class="ticket-toolbar ticket-trash-filters"><label class="ticket-search"><span>Pesquisar</span><input id="ticket-search" value="'+esc(ui.ticketQuery)+'" placeholder="Número, título ou solicitante"></label><label><span>Excluído de</span><input id="ticket-deleted-from" type="date" value="'+esc(ui.ticketDeletedFrom)+'"></label><label><span>Excluído até</span><input id="ticket-deleted-to" type="date" value="'+esc(ui.ticketDeletedTo)+'"></label><label><span>Solicitante</span><select id="ticket-requester-filter">'+ticketUniqueOptions(all.map(item=>item.requester?.email),ui.ticketRequester,"Todos")+'</select></label><label><span>Excluído por</span><select id="ticket-deleted-by-filter">'+ticketUniqueOptions(all.map(item=>item.deletedBy),ui.ticketDeletedBy,"Todos")+'</select></label><label><span>Categoria</span><select id="ticket-category-filter"><option value="all">Todas</option>'+(state.ticketCategories||[]).map(item=>'<option value="'+item.id+'" '+(ui.ticketCategory===item.id?'selected':'')+'>'+esc(item.label)+'</option>').join('')+'</select></label><label><span>Status anterior</span><select id="ticket-status-filter">'+ticketFilterOptions(["Aberto","Em análise","Em andamento","Aguardando informações","Resolvido","Cancelado"],ui.ticketStatus)+'</select></label></section><section class="ticket-table-card"><div class="ticket-table-head"><div><strong>'+fmt(rows.length)+' chamado(s) na Lixeira</strong><span>Histórico, comentários e anexos preservados</span></div></div><div class="table-wrap"><table class="ticket-table"><thead><tr><th>Chamado</th><th>Solicitante</th><th>Categoria</th><th>Status</th><th>Excluído em</th><th>Excluído por</th><th>Ações</th></tr></thead><tbody>'+rows.map(ticket=>'<tr><td><button class="ticket-title-link" data-ticket-open="'+ticket.id+'"><small>'+esc(ticket.number)+'</small><strong>'+esc(ticket.title)+'</strong></button></td><td>'+esc(ticket.requester?.name||"Usuário")+'</td><td>'+esc(ticketCategory(ticket.categoryId).label)+'</td><td>'+ticketStatusBadge(ticket.status)+'</td><td>'+ticketDate(ticket.deletedAt)+'</td><td>'+esc(ticket.deletedByName||ticket.deletedBy||"—")+'</td><td><div class="ticket-trash-actions"><button class="btn ghost small" data-ticket-open="'+ticket.id+'">Detalhes</button><button class="btn teal small" data-ticket-restore="'+ticket.id+'">Restaurar</button><button class="btn danger small" data-ticket-purge="'+ticket.id+'">Excluir definitivamente</button></div></td></tr>').join('')+'</tbody></table></div>'+(rows.length?'':'<div class="empty"><strong>Nenhum chamado encontrado na Lixeira.</strong></div>')+'</section>';}
  function ticketBars(rows,key,labeler){
    const counts=rows.reduce((map,item)=>{const label=labeler(item[key]);map[label]=(map[label]||0)+1;return map;},{}),max=Math.max(1,...Object.values(counts));
    return '<div class="ticket-bars">'+Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([label,count])=>'<div><span>'+esc(label)+'</span><i><b style="width:'+count/max*100+'%"></b></i><strong>'+count+'</strong></div>').join('')+'</div>';
  }
  function renderTicketIndicators(){const metrics=ticketMetrics(),rows=(state.tickets||[]).filter(item=>!item.deletedAt);return '<div class="ticket-analytics"><section class="ticket-chart-card"><header><div><span>POR SETOR RESPONSÁVEL</span><h3>Distribuição da demanda</h3></div></header>'+ticketBars(rows,"sector",value=>value||"Não informado")+'</section><section class="ticket-chart-card"><header><div><span>POR CATEGORIA</span><h3>Origem das solicitações</h3></div></header>'+ticketBars(rows,"categoryId",value=>ticketCategory(value).label)+'</section><section class="ticket-chart-card ticket-sla"><header><div><span>TEMPO DE ATENDIMENTO</span><h3>Resoluções registradas</h3></div></header><strong>'+fmt(metrics.average,1)+' h</strong><p>Tempo médio entre abertura e resolução, calculado sobre '+metrics.closed+' chamado(s) resolvido(s).</p></section></div>';}
  function renderTickets(){
    const metrics=ticketMetrics(),trashCount=(state.tickets||[]).filter(item=>item.deletedAt).length,tabs=[["mine","Meus chamados"]];if(canManageTickets())tabs.push(["manage","Gestão geral"],["indicators","Indicadores"],["trash","Lixeira · "+trashCount]);if(!tabs.some(tab=>tab[0]===ui.ticketTab))ui.ticketTab="mine";
    return intro("Chamados e solicitações","Registre demandas, anexe evidências e acompanhe cada atendimento com rastreabilidade completa.",'<button class="btn secondary" data-action="new-ticket">＋ Novo chamado</button>'+(canManageTickets()?'<button class="btn ghost" data-action="new-ticket-category">Gerenciar classificações</button>':''))+'<section class="ticket-kpis ticket-kpis-primary">'+ticketMetric("Em aberto",metrics.open,"aguardam resolução","active")+ticketMetric("Em andamento",metrics.progress,"com atendimento iniciado")+ticketMetric("Urgentes",metrics.urgent,"prioridade crítica ou etiqueta","danger")+ticketMetric("Aguardando",metrics.waiting,"informações solicitadas","warning")+'</section><details class="progressive-details ticket-secondary-details"><summary>Histórico e tempo de atendimento</summary><section class="ticket-kpis">'+ticketMetric("Resolvidos",metrics.closed,"histórico preservado","success")+ticketMetric("Tempo médio",fmt(metrics.average,1)+" h","até a resolução")+'</section></details><nav class="ticket-tabs" aria-label="Visões de chamados">'+tabs.map(tab=>'<button class="'+(ui.ticketTab===tab[0]?'active':'')+'" data-ticket-tab="'+tab[0]+'">'+tab[1]+'</button>').join('')+'</nav>'+(ui.ticketTab==="indicators"?renderTicketIndicators():ui.ticketTab==="trash"?renderTicketTrash():renderTicketList());
  }
  function newTicketModal(){
    const tagOptions=(state.ticketTags||[]).filter(item=>item.active!==false).map(item=>'<label class="ticket-tag-option" style="--ticket-color:'+esc(item.color||"#A1A1AA")+'"><input type="checkbox" name="tags" value="'+esc(item.id)+'"><span><i aria-hidden="true"></i>'+esc(item.label)+'</span></label>').join('');
    openModal('<div class="ticket-modal-head"><span>NOVA SOLICITAÇÃO</span><h2>Abrir chamado</h2><p>Informe ao menos um título. Seu nome, data e horário serão registrados automaticamente.</p></div><form data-ticket-form novalidate><div class="ticket-form-feedback" data-ticket-form-feedback role="alert" aria-live="assertive" hidden></div><div class="field"><label>Título da solicitação</label><input name="title" maxlength="140" minlength="5" required placeholder="Resuma o que precisa ser atendido"></div><div class="field"><label>Descrição detalhada <small>opcional</small></label><textarea name="description" maxlength="5000" rows="6" placeholder="Explique o problema, o resultado esperado e o impacto atual, se necessário"></textarea><small>Você pode abrir o chamado somente com o título e complementar os detalhes depois.</small></div><div class="field-grid"><div class="field"><label>Categoria</label><select name="categoryId" required>'+(state.ticketCategories||[]).filter(item=>item.active!==false).map(item=>'<option value="'+item.id+'">'+esc(item.label)+'</option>').join('')+'</select></div><div class="field"><label>Setor responsável</label><select name="sector" required>'+TICKET_SECTORS.map(item=>'<option value="'+item+'">'+item+'</option>').join('')+'</select></div><div class="field"><label>Prioridade</label><select name="priority"><option>Baixa</option><option selected>Normal</option><option>Alta</option><option>Crítica</option></select></div><div class="field ticket-tags-field"><span class="field-label">Etiquetas</span><div class="ticket-tag-options" role="group" aria-label="Etiquetas do chamado">'+(tagOptions||'<span class="ticket-tag-empty">Nenhuma etiqueta disponível.</span>')+'</div><small>Selecione individualmente uma ou mais etiquetas.</small></div></div><div class="field ticket-files"><label>Anexos</label><input name="files" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,text/plain,text/csv,.docx,.xlsx,.pptx,.zip"><small>Até 5 arquivos por envio, 10 MB por arquivo e 10 anexos por chamado.</small></div><div class="modal-actions"><button type="button" class="btn ghost" data-close-modal>Cancelar</button><button class="btn secondary" type="submit">Abrir chamado</button></div></form>');
  }
  function ticketFormError(form,message,field){const feedback=form.querySelector("[data-ticket-form-feedback]");if(feedback){feedback.textContent=message;feedback.hidden=false;}field?.focus();toast(message,"error");}
  async function saveTicketForm(form){
    const data=new FormData(form),button=form.querySelector('button[type="submit"]'),title=String(data.get("title")||"").trim(),categoryId=String(data.get("categoryId")||"").trim();
    const feedback=form.querySelector("[data-ticket-form-feedback]");if(feedback)feedback.hidden=true;
    if(title.length<5){ticketFormError(form,"Informe um título com pelo menos 5 caracteres.",form.elements.title);return;}
    if(!categoryId){ticketFormError(form,"Selecione uma categoria válida.",form.elements.categoryId);return;}
    button.disabled=true;
    try{const created=await ticketRequest("/api/tickets",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({title:data.get("title"),description:data.get("description"),categoryId:data.get("categoryId"),sector:data.get("sector"),priority:data.get("priority"),tags:data.getAll("tags")})});
      const files=data.getAll("files").filter(file=>file.size);if(files.length){const upload=new FormData();files.forEach(file=>upload.append("files",file));await ticketRequest("/api/tickets/"+created.ticket.id+"/attachments",{method:"POST",body:upload});}
      closeModal();ui.view="tickets";ui.ticketTab="mine";render();openTicketDetail(created.ticket.id);toast("Chamado "+created.ticket.number+" aberto com sucesso.","success");
    }catch(error){ticketFormError(form,error.message||"Não foi possível abrir o chamado.");}finally{button.disabled=false;}
  }
  function ticketAttachmentHtml(item){return '<a class="ticket-attachment" href="/api/ticket-attachments/'+item.id+'" download><span>↧</span><div><strong>'+esc(item.name)+'</strong><small>'+fmt(item.size/1024,1)+' KB · '+ticketDate(item.uploadedAt)+'</small></div></a>';}
  function openTicketDetail(id){
    const ticket=(state.tickets||[]).find(item=>item.id===id);if(!ticket)return;const category=ticketCategory(ticket.categoryId),managers=(state.users||[]).filter(user=>user.status!=="Inativo"&&user.email);
    const management=canManageTickets()&&!ticket.deletedAt?'<form class="ticket-management" data-ticket-admin-form data-ticket-id="'+ticket.id+'"><h3>Gestão do atendimento</h3><div class="field-grid"><div class="field"><label>Status</label><select name="status">'+["Aberto","Em análise","Em andamento","Aguardando informações","Resolvido","Cancelado"].map(value=>'<option '+(value===ticket.status?'selected':'')+'>'+value+'</option>').join('')+'</select></div><div class="field"><label>Prioridade</label><select name="priority">'+["Baixa","Normal","Alta","Crítica"].map(value=>'<option '+(value===ticket.priority?'selected':'')+'>'+value+'</option>').join('')+'</select></div><div class="field"><label>Categoria</label><select name="categoryId">'+(state.ticketCategories||[]).filter(item=>item.active!==false||item.id===ticket.categoryId).map(item=>'<option value="'+item.id+'" '+(item.id===ticket.categoryId?'selected':'')+'>'+esc(item.label)+(item.active===false?' (inativa)':'')+'</option>').join('')+'</select></div><div class="field"><label>Setor</label><select name="sector">'+TICKET_SECTORS.map(value=>'<option '+(value===ticket.sector?'selected':'')+'>'+value+'</option>').join('')+'</select></div></div><div class="field ticket-tags-field"><span class="field-label">Etiquetas</span><div class="ticket-tag-options">'+(state.ticketTags||[]).filter(item=>item.active!==false||(ticket.tags||[]).includes(item.id)).map(item=>'<label class="ticket-tag-option" style="--ticket-color:'+esc(item.color||"#A1A1AA")+'"><input type="checkbox" name="tags" value="'+item.id+'" '+((ticket.tags||[]).includes(item.id)?'checked':'')+'><span><i></i>'+esc(item.label)+(item.active===false?' (inativa)':'')+'</span></label>').join('')+'</div></div><div class="field"><label>Solução aplicada <small>obrigatória para resolver</small></label><textarea name="solution" rows="4" placeholder="Registre o diagnóstico e a solução executada">'+esc(ticket.solution||"")+'</textarea></div><div class="ticket-management-actions"><button class="btn secondary" type="submit">Salvar atendimento</button><button class="btn danger" type="button" data-ticket-trash="'+ticket.id+'">Enviar à Lixeira</button></div></form>':'';
    const trashControls=ticket.deletedAt&&canManageTickets()?'<section class="ticket-deleted-banner"><div><span>CHAMADO NA LIXEIRA</span><strong>Excluído em '+ticketDate(ticket.deletedAt)+'</strong><p>Por '+esc(ticket.deletedByName||ticket.deletedBy||"Guilherme Muniz")+'. Todo o histórico permanece preservado.</p></div><div><button class="btn teal" data-ticket-restore="'+ticket.id+'">Restaurar</button><button class="btn danger" data-ticket-purge="'+ticket.id+'">Excluir definitivamente</button></div></section>':'';
    const history=[...(ticket.history||[]),...(ticket.comments||[]).map(comment=>({createdAt:comment.createdAt,actor:comment.author,action:comment.type,description:comment.body}))].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    $("#drawer-content").innerHTML='<article class="ticket-detail"><header class="ticket-detail-hero"><div><span>'+esc(ticket.number)+' · '+esc(category.label)+'</span><h2 tabindex="-1">'+esc(ticket.title)+'</h2><p>Aberto por '+esc(ticket.requester?.name||"Usuário")+' em '+ticketDate(ticket.createdAt)+'</p></div><div>'+ticketPriorityBadge(ticket.priority)+ticketStatusBadge(ticket.status)+'</div></header>'+trashControls+'<section class="ticket-detail-grid"><div><span>Setor responsável</span><strong>'+esc(ticket.sector)+'</strong></div><div><span>Responsável</span><strong>'+esc(ticket.responsibleName||"Não atribuído")+'</strong></div><div><span>Última atualização</span><strong>'+ticketDate(ticket.updatedAt)+'</strong></div><div><span>Tempo decorrido</span><strong>'+fmt(ticketHours(ticket.createdAt,ticket.concludedAt),1)+' h</strong></div></section><section class="ticket-description"><h3>Descrição</h3><p>'+esc(ticket.description).replace(/\n/g,"<br>")+'</p><div class="ticket-tags">'+(ticket.tags||[]).map(id=>{const tag=ticketTag(id);return '<span style="--ticket-color:'+tag.color+'">'+esc(tag.label)+'</span>';}).join('')+'</div></section><section><div class="ticket-section-head"><h3>Anexos</h3><span>'+fmt(ticket.attachments?.length||0)+' arquivo(s)</span></div><div class="ticket-attachments">'+((ticket.attachments||[]).map(ticketAttachmentHtml).join('')||'<p class="muted">Nenhum anexo enviado.</p>')+'</div></section>'+management+'<section><div class="ticket-section-head"><h3>Interações e histórico</h3><span>'+history.length+' registro(s)</span></div>'+(!ticket.deletedAt?'<form class="ticket-comment-form" data-ticket-comment-form data-ticket-id="'+ticket.id+'"><textarea name="body" rows="3" required maxlength="3000" placeholder="Adicione um comentário ou resposta"></textarea><div><select name="type"><option>Comentário</option><option>Resposta</option>'+(canManageTickets()?'<option>Solicitação de informação</option>':'')+'</select><button class="btn secondary small">Enviar</button></div></form>':'<p class="muted">Restaure o chamado para adicionar novas interações.</p>')+'<div class="ticket-timeline">'+history.map(item=>'<article><i></i><div><header><strong>'+esc(item.action)+'</strong><span>'+ticketDate(item.createdAt)+'</span></header><p>'+esc(item.description)+'</p><small>'+esc(item.actor?.name||item.actor?.email||"Sistema")+'</small></div></article>').join('')+'</div></section></article>';
    $("#drawer").hidden=false;setTimeout(()=>$("#drawer-content h2")?.focus(),0);markTicketRead(ticket.id);
  }
  async function markTicketRead(id){const unread=(state.ticketNotifications||[]).some(item=>item.ticketId===id&&!item.readAt);if(!unread)return;try{const data=await ticketRequest("/api/tickets/"+id+"/notifications/read",{method:"POST"});(state.ticketNotifications||[]).forEach(item=>{if(item.ticketId===id&&!item.readAt)item.readAt=new Date().toISOString();});if(data.version)version=data.version;renderNavigation();}catch{}}
  async function saveTicketManagement(form){const data=new FormData(form),button=form.querySelector('button[type="submit"]');button.disabled=true;try{const result=await ticketRequest("/api/tickets/"+form.dataset.ticketId,{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({status:data.get("status"),priority:data.get("priority"),categoryId:data.get("categoryId"),tags:data.getAll("tags"),sector:data.get("sector"),solution:data.get("solution")})});render();openTicketDetail(result.ticket.id);toast("Atendimento e classificações atualizados.","success");}catch(error){toast(error.message,"error");}finally{button.disabled=false;}}
  async function saveTicketComment(form){const data=new FormData(form),button=form.querySelector("button");button.disabled=true;try{const result=await ticketRequest("/api/tickets/"+form.dataset.ticketId+"/comments",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({body:data.get("body"),type:data.get("type")})});render();openTicketDetail(result.ticket.id);toast("Interação registrada.","success");}catch(error){toast(error.message,"error");}finally{button.disabled=false;}}
  async function trashTicket(id){const ticket=(state.tickets||[]).find(item=>item.id===id);if(!ticket||!canManageTickets())return;openModal('<h2>Enviar chamado à Lixeira?</h2><p>O chamado <strong>'+esc(ticket.number)+'</strong> sairá da fila principal, mas continuará íntegro e poderá ser restaurado.</p><div class="modal-actions"><button class="btn ghost" data-close-modal>Cancelar</button><button class="btn danger" data-action="confirm-ticket-trash" data-ticket-id="'+ticket.id+'">Enviar à Lixeira</button></div>');}
  async function confirmTrashTicket(id){try{const result=await ticketRequest("/api/tickets/"+id,{method:"DELETE"});closeModal();closeDrawer();ui.ticketTab="trash";render();toast(result.ticket.number+" enviado à Lixeira.","success");}catch(error){toast(error.message,"error");}}
  async function restoreTicket(id){try{const result=await ticketRequest("/api/tickets/"+id+"/restore",{method:"POST"});closeDrawer();render();toast(result.ticket.number+" restaurado para a fila principal.","success");}catch(error){toast(error.message,"error");}}
  function purgeTicketModal(id){const ticket=(state.tickets||[]).find(item=>item.id===id);if(!ticket||!ticket.deletedAt||!canManageTickets())return;openModal('<div class="ticket-purge-warning"><span>EXCLUSÃO DEFINITIVA</span><h2>Esta ação não pode ser desfeita</h2><p>Anexos, comentários e histórico do chamado serão removidos. Digite <strong>'+esc(ticket.number)+'</strong> para confirmar.</p></div><form data-ticket-purge-form data-ticket-id="'+ticket.id+'"><div class="field"><label>Número do chamado</label><input name="confirmNumber" required autocomplete="off" placeholder="'+esc(ticket.number)+'"></div><div class="modal-actions"><button type="button" class="btn ghost" data-close-modal>Cancelar</button><button class="btn danger" type="submit">Excluir definitivamente</button></div></form>');}
  async function purgeTicket(form){const data=new FormData(form),button=form.querySelector('button[type="submit"]');button.disabled=true;try{await ticketRequest("/api/tickets/"+form.dataset.ticketId+"/permanent",{method:"DELETE",headers:{"content-type":"application/json"},body:JSON.stringify({confirmNumber:data.get("confirmNumber")})});closeModal();closeDrawer();render();toast("Chamado excluído definitivamente.","success");}catch(error){toast(error.message,"error");}finally{button.disabled=false;}}
  function ticketClassificationRows(type){const items=type==="category"?(state.ticketCategories||[]):(state.ticketTags||[]),usage=id=>(state.tickets||[]).filter(ticket=>type==="category"?ticket.categoryId===id:(ticket.tags||[]).includes(id)).length;return '<div class="ticket-classification-list">'+items.map(item=>'<article class="ticket-classification-item '+(item.active===false?'is-inactive':'')+'"><i style="--ticket-color:'+esc(item.color||"#A1A1AA")+'"></i><div><strong>'+esc(item.label)+'</strong><small>'+fmt(usage(item.id))+' chamado(s) · '+(item.active===false?'Inativa':'Ativa')+'</small></div><div><button class="btn ghost small" data-action="edit-ticket-classification" data-classification-type="'+type+'" data-classification-id="'+item.id+'">Editar</button><button class="btn '+(item.active===false?'teal':'secondary')+' small" data-action="toggle-ticket-classification" data-classification-type="'+type+'" data-classification-id="'+item.id+'">'+(item.active===false?'Reativar':'Inativar')+'</button></div></article>').join('')+'</div>';}
  function ticketClassificationModal(){openModal('<div class="ticket-classification-head"><span class="eyebrow">CLASSIFICAÇÕES DE CHAMADOS</span><h2>Categorias e etiquetas</h2><p class="muted">Edite, inative ou reative sem perder o histórico dos chamados já classificados.</p></div><div class="ticket-classification-grid"><section><div class="ticket-section-head"><h3>Categorias</h3><button class="btn secondary small" data-action="add-ticket-classification" data-classification-type="category">＋ Nova</button></div>'+ticketClassificationRows("category")+'</section><section><div class="ticket-section-head"><h3>Etiquetas</h3><button class="btn secondary small" data-action="add-ticket-classification" data-classification-type="tag">＋ Nova</button></div>'+ticketClassificationRows("tag")+'</section></div><div class="modal-actions"><button type="button" class="btn ghost" data-close-modal>Fechar</button></div>');}
  function ticketClassificationEditModal(type,id=""){const collection=type==="category"?(state.ticketCategories||[]):(state.ticketTags||[]),item=collection.find(entry=>entry.id===id),label=type==="category"?"categoria":"etiqueta";openModal('<span class="eyebrow">'+(item?'EDITAR':'NOVA')+' '+label.toUpperCase()+'</span><h2>'+(item?'Atualizar':'Criar')+' '+label+'</h2><form data-ticket-classification-form><input type="hidden" name="type" value="'+type+'"><input type="hidden" name="id" value="'+esc(item?.id||"")+'"><div class="field"><label>Nome</label><input name="label" required minlength="2" maxlength="60" value="'+esc(item?.label||"")+'" placeholder="Ex.: Infraestrutura"></div><div class="field"><label>Cor de identificação</label><input name="color" type="color" value="'+esc(item?.color||"#A1A1AA")+'"></div><div class="modal-actions"><button type="button" class="btn ghost" data-action="new-ticket-category">Voltar</button><button class="btn secondary">Salvar '+label+'</button></div></form>');}
  async function saveTicketClassification(form){const data=new FormData(form),type=data.get("type"),id=data.get("id"),base=type==="category"?"/api/ticket-categories":"/api/ticket-tags",method=id?"PATCH":"POST";try{const result=await ticketRequest(base+(id?"/"+encodeURIComponent(id):""),{method,headers:{"content-type":"application/json"},body:JSON.stringify({label:data.get("label"),color:data.get("color")})}),collection=type==="category"?state.ticketCategories:state.ticketTags,index=collection.findIndex(item=>item.id===result.item.id);if(index>=0)collection[index]=result.item;else collection.push(result.item);lastSyncedSnapshot=JSON.stringify(state);ticketClassificationModal();render();toast("Classificação salva.","success");}catch(error){toast(error.message,"error");}}
  async function toggleTicketClassification(type,id){const collection=type==="category"?state.ticketCategories:state.ticketTags,item=(collection||[]).find(entry=>entry.id===id);if(!item)return;try{const base=type==="category"?"/api/ticket-categories/":"/api/ticket-tags/",result=await ticketRequest(base+encodeURIComponent(id),{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({active:item.active===false})}),index=collection.findIndex(entry=>entry.id===id);collection[index]=result.item;lastSyncedSnapshot=JSON.stringify(state);ticketClassificationModal();render();toast(result.item.active===false?"Classificação inativada.":"Classificação reativada.","success");}catch(error){toast(error.message,"error");}}

  const RENDERERS={dashboard:renderDashboard,structure:renderStructureFlow,companies:renderCompanies,products:renderProducts,trees:renderTrees,resources:renderResources,operators:renderOperators,operations:renderOperationsGrouped,skills:renderSkills,capacity:renderCapacity,balance:renderBalance,planning:renderPlanning,studies:renderStudies,simulator:renderSimulator,digitalTwin:renderDigitalTwin,bottlenecks:renderBottlenecks,reports:renderReports,pop:renderPop,settings:renderSettingsSecure};

  function bindGlobalEvents() {
    document.addEventListener("click", async e => {
      const t=e.target.closest("[data-explain],[data-global-view],[data-global-detail],[data-nav-group],[data-view],[data-detail],[data-add],[data-edit],[data-delete],[data-action],[data-close-modal],[data-close-drawer],[data-skill-level],[data-skill-operation-select],[data-select-scenario],[data-move-operation],[data-map-zoom],[data-report],[data-relation-id],[data-edit-connection],[data-remove-connection],[data-dashboard-tab],[data-dashboard-period],[data-theme-choice],[data-style-choice],[data-settings-tab],[data-settings-menu-target],[data-settings-theme-toggle],[data-appearance-mode-toggle],[data-tree-product],[data-operation-page],[data-capacity-page],[data-planning-page],[data-study-product],[data-study-tab],[data-study-select],[data-product-lifecycle],[data-product-view],[data-product-select],[data-product-tree],[data-operator-filter],[data-operator-toggle],[data-twin-camera],[data-twin-area],[data-twin-operation],[data-twin-operator],[data-twin-unassign],[data-twin-remove-product],[data-twin-fullscreen]"); if(!t)return;
      if(t.dataset.globalView){const view=t.dataset.globalView;if(!allowedNavigationIds().includes(view)&&!REQUIRED_NAV_ITEMS.has(view))return toast("Este módulo não está liberado para o seu grupo de usuários.","error");ui.view=view;hideGlobalSearchSuggestions();$("#global-search").value="";closeDrawer();render();if(t.dataset.globalDetail)openDetail(t.dataset.globalDetail,t.dataset.id);return;}
      if(t.dataset.navGroup){toggleNavigationGroup(t.dataset.navGroup);return;}
      if(t.dataset.settingsMenuTarget){ui.view="settings";ui.settingsTab=t.dataset.settingsMenuTarget;closeSettingsMenu();render();if(["history","general"].includes(ui.settingsTab))refreshAudit();return;}
      if(t.hasAttribute("data-settings-theme-toggle")){toggleSettingsThemePanel();return;}
      if(t.hasAttribute("data-appearance-mode-toggle")){toggleAppearanceMode();return;}
      if(t.dataset.settingsTab){ui.settingsTab=t.dataset.settingsTab;render();return;}
      if(t.dataset.operatorFilter){ui.operatorStatus=t.dataset.operatorFilter;ui.operatorSelectedIds=[];render();return;}
      if(t.dataset.productLifecycle){ui.productLifecycle=t.dataset.productLifecycle;render();return;}
      if(t.dataset.productView){ui.productView=t.dataset.productView;render();return;}
      if(t.dataset.productSelect){ui.productId=t.dataset.productSelect;render();return;}
      if(t.dataset.productTree){ui.productId=t.dataset.productTree;ui.productView="tree";render();return;}
      if(t.dataset.operatorToggle){const operator=state.operators.find(item=>item.id===t.dataset.operatorToggle),permission=operator?.isOperational===true?"inactivate_records":"reactivate_records";if(!can(permission))return toast("Seu perfil não possui a permissão administrativa necessária.","error");toggleOperatorStatus(t.dataset.operatorToggle);return;}
      if(t.dataset.twinCamera){twinCamera(t.dataset.twinCamera);return;}
      if(t.dataset.twinArea){twinFocusArea(t.dataset.twinArea);return;}
      if(t.dataset.twinOperator){ui.twinOperatorId=ui.twinOperatorId===t.dataset.twinOperator?null:t.dataset.twinOperator;render();return;}
      if(t.dataset.twinRemoveProduct){twinRemoveProduct(t.dataset.twinRemoveProduct);return;}
      if(t.dataset.twinOperation){if(ui.twinOperatorId){const operatorId=ui.twinOperatorId;ui.twinOperatorId=null;twinAssignOperator(t.dataset.twinOperation,operatorId);}else{ui.twinOperationId=t.dataset.twinOperation;render();}return;}
      if(t.dataset.twinUnassign){twinUnassign(t.dataset.twinUnassign);return;}
      if(t.hasAttribute("data-twin-fullscreen")){const wrap=$("#digital-twin-wrap");if(wrap?.requestFullscreen)wrap.requestFullscreen().catch(()=>toast("Não foi possível expandir o modelo neste dispositivo.","error"));return;}
      if(t.dataset.add&&!can("manage_operations")){toast("Seu perfil possui acesso de consulta para esta ação.","error");return;}
      if(t.dataset.edit&&!can("edit_records")){toast("Seu perfil não possui permissão para editar registros.","error");return;}
      if(t.dataset.delete&&!can("delete_records")){toast("Seu perfil não possui permissão para excluir registros.","error");return;}
      if((t.dataset.skillLevel||t.dataset.moveOperation||t.dataset.relationId||t.dataset.editConnection||t.dataset.removeConnection)&&!can("manage_operations")){toast("Seu perfil possui acesso de consulta para esta ação.","error");return;}
      if(t.dataset.selectScenario){ui.scenarioId=t.dataset.selectScenario;if(t.dataset.view)ui.view=t.dataset.view;render();return;}
      if(t.dataset.view){if(!allowedNavigationIds().includes(t.dataset.view)&&!REQUIRED_NAV_ITEMS.has(t.dataset.view))return toast("Este módulo não está liberado para o seu grupo de usuários.","error");ui.view=t.dataset.view;closeDrawer();render();return;}
      if(t.dataset.treeProduct){ui.productId=t.dataset.treeProduct;ui.treeDemand=null;ui.treeRoute="all";ui.treeResource="all";ui.treeOperator="all";render();return;}
      if(t.dataset.studyProduct){ui.productId=t.dataset.studyProduct;ui.studyId=null;render();return;}
      if(t.dataset.studyTab){ui.studyTab=t.dataset.studyTab;render();return;}
      if(t.dataset.studySelect){ui.studyId=t.dataset.studySelect;render();return;}
      if(t.dataset.ticketTab){ui.ticketTab=t.dataset.ticketTab;render();return;}
      if(t.dataset.ticketTrash){trashTicket(t.dataset.ticketTrash);return;}
      if(t.dataset.ticketRestore){restoreTicket(t.dataset.ticketRestore);return;}
      if(t.dataset.ticketPurge){purgeTicketModal(t.dataset.ticketPurge);return;}
      if(t.dataset.ticketOpen){openTicketDetail(t.dataset.ticketOpen);return;}
      if(t.dataset.operationPage){ui.operationPage=Math.max(1,Number(t.dataset.operationPage)||1);render();return;}
      if(t.dataset.capacityPage){ui.capacityPage=Math.max(1,Number(t.dataset.capacityPage)||1);render();return;}
      if(t.dataset.planningPage){ui.planningPage=Math.max(1,Number(t.dataset.planningPage)||1);render();return;}
      if(t.dataset.themeChoice){chooseTheme(t.dataset.themeChoice);return;}
      if(t.dataset.styleChoice){chooseInterfaceStyle(t.dataset.styleChoice);return;}
      if(t.dataset.dashboardTab){ui.dashboardTab=t.dataset.dashboardTab;render();return;}
      if(t.dataset.dashboardPeriod){ui.dashboardPeriod=t.dataset.dashboardPeriod;render();return;}
      if(t.hasAttribute("data-close-modal")){closeModal();return;} if(t.hasAttribute("data-close-drawer")){closeDrawer();return;}
      if(t.dataset.explain){openContextExplanation(t.dataset.explain,t.dataset.explainLabel||"Detalhamento",t.dataset.explainId||"");return;}
      if(t.dataset.removeConnection){removeConnection(t.dataset.removeConnection);return;}
      if(t.dataset.editConnection){connectionModal(t.dataset.editConnection);return;}
      if(t.dataset.relationId){connectionModal(t.dataset.relationId);return;}
      if(t.dataset.detail){openDetail(t.dataset.detail,t.dataset.id);return;}
      if(t.dataset.add){openEntityForm(t.dataset.add);return;} if(t.dataset.edit){openEntityForm(t.dataset.edit,t.dataset.id);return;}
      if(t.dataset.delete){deleteEntity(t.dataset.delete,t.dataset.id);return;}
      if(t.dataset.skillOperationSelect){ui.skillOperationId=t.dataset.skillOperationSelect;render();return;}
      if(t.dataset.skillLevel!=null){setSkillLevel(t.dataset.skillOperator,t.dataset.skillOperation,Number(t.dataset.skillLevel));return;}
      if(t.dataset.moveOperation){moveOperation(t.dataset.id,t.dataset.moveOperation);return;}
      if(t.dataset.mapZoom){mapZoom(t.dataset.mapZoom);return;}
      if(t.dataset.report){ui.reportType=t.dataset.report;toast("Prévia do relatório selecionada.","success");return;}
      if(t.dataset.action)handleAction(t.dataset.action,t);
    });
    document.addEventListener("change", e=>{
      const t=e.target;
      if(t.id==="operator-select-all"){
        const selected=new Set(ui.operatorSelectedIds||[]),checkboxes=$$('[data-operator-select]',$('#workspace')).filter(input=>input.closest('tr')?.style.display!=="none");
        checkboxes.forEach(input=>t.checked?selected.add(input.dataset.operatorSelect):selected.delete(input.dataset.operatorSelect));ui.operatorSelectedIds=[...selected];syncOperatorSelectionUi();return;
      }
      if(t.matches("[data-operator-select]")){const selected=new Set(ui.operatorSelectedIds||[]),id=t.dataset.operatorSelect;t.checked?selected.add(id):selected.delete(id);ui.operatorSelectedIds=[...selected];syncOperatorSelectionUi();return;}
      if(t.matches("[data-twin-visibility]")){const scenario=state.scenarios.find(item=>item.id===ui.scenarioId);if(!scenario||!can("manage_operations"))return;const visual=twinVisualLayout(scenario);visual.visibility[t.dataset.twinVisibility]=t.checked;scenario.updatedAt=new Date().toISOString();setSaveState("saving","Visibilidade alterada · salve o cenário");render();return;}
      if(t.matches("[data-appearance-key]")){updateAppearanceControl(t);return;}
      if(t.id==="dashboard-product-select"){ui.dashboardProductId=t.value;try{localStorage.setItem("eap-dashboard-product:"+(currentUser.email||"user")+":"+(ui.company||"all"),t.value);}catch(_error){}render();return;}
      if(t.id==="map-product"||t.id==="balance-product"||t.id==="sim-product"||t.id==="skill-product"||t.id==="twin-product"){ui.productId=t.value;if(t.id==="skill-product")ui.skillOperationId=null;if(t.id==="sim-product"||t.id==="twin-product")ui.scenarioId=(state.scenarios.find(s=>s.productId===t.value)||{}).id;if(t.id==="twin-product"){ui.twinExplicitProductIds=[t.value];ui.twinProductIds=null;ui.twinPendingProductId=null;ui.twinOperationId=null;ui.twinOperatorId=null;ui.twinLastMove=null;}render();return;}
      if(t.id==="twin-product-add"){ui.twinPendingProductId=t.value||null;return;}
      if(t.id==="twin-layout-product-add"){ui.twinPendingProductId=t.value||null;return;}
      if(t.id==="twin-scenario"){ui.scenarioId=t.value;ui.twinOperationId=null;ui.twinOperatorId=null;ui.twinLastMove=null;render();return;}
      if(t.id==="twin-layout-scenario"){ui.scenarioId=t.value;ui.twinOperationId=null;ui.twinOperatorId=null;ui.twinLastMove=null;render();return;}
      if(t.id==="balance-scenario"){ui.scenarioId=t.value;render();return;}
      if(t.id==="twin-operation-resource"){ui.twinOperationId=t.value;ui.twinOperatorId=null;render();return;}
      if(t.id==="twin-quick-operator"){ui.twinOperatorId=t.value||null;return;}
      if(t.matches("[data-twin-target]")){twinSetTarget(t.dataset.twinTarget,t.value);return;}
      if(t.matches("[data-twin-planned]")){twinSetPlanned(t.dataset.twinPlanned,t.value);return;}
      if(t.matches("[data-twin-priority]")){twinSetPriority(t.dataset.twinPriority,t.value);return;}
      if(t.id==="twin-layout-shift-start"){twinSetShift("shiftStart",t.value);return;}
      if(t.id==="twin-layout-shift-end"){twinSetShift("shiftEnd",t.value);return;}
      if(t.id==="tree-route-filter"){ui.treeRoute=t.value;render();return;}
      if(t.id==="tree-resource-filter"){ui.treeResource=t.value;render();return;}
      if(t.id==="tree-operator-filter"){ui.treeOperator=t.value;render();return;}
      if(t.id==="capacity-period"){ui.capacityPeriod=t.value;if(t.value==="custom"){const today=localIsoDate(new Date());ui.capacityDateFrom=ui.capacityDateFrom||today;ui.capacityDateTo=ui.capacityDateTo||today;}ui.capacityPage=1;render();return;}
      if(t.id==="capacity-date-from"){ui.capacityDateFrom=t.value;if(ui.capacityDateTo&&t.value>ui.capacityDateTo)ui.capacityDateTo=t.value;ui.capacityPage=1;render();return;}
      if(t.id==="capacity-date-to"){ui.capacityDateTo=t.value;if(ui.capacityDateFrom&&t.value<ui.capacityDateFrom)ui.capacityDateFrom=t.value;ui.capacityPage=1;render();return;}
      if(t.id==="connection-type"){connectionModal("",t.value);return;}
      const auditFilters={"audit-date-from":"auditDateFrom","audit-date-to":"auditDateTo","audit-module":"auditModule","audit-action":"auditAction","audit-user":"auditUser"};
      if(auditFilters[t.id]){ui[auditFilters[t.id]]=t.value;render();return;}
      const ticketFilters={"ticket-status-filter":"ticketStatus","ticket-category-filter":"ticketCategory","ticket-sector-filter":"ticketSector","ticket-priority-filter":"ticketPriority","ticket-responsible-filter":"ticketResponsible","ticket-deleted-by-filter":"ticketDeletedBy","ticket-requester-filter":"ticketRequester","ticket-deleted-from":"ticketDeletedFrom","ticket-deleted-to":"ticketDeletedTo"};
      if(ticketFilters[t.id]){ui[ticketFilters[t.id]]=t.value;render();return;}
      if(t.id==="tree-demand"){saveTreeDemand(t.value);return;}
      if(t.matches(".demand-input")){if(planningDemoActive()){toast("Os valores de demonstração são isolados e não podem ser gravados.","error");render();return;}if(!can("manage_operations")){toast("Seu perfil não pode alterar demandas.","error");render();return;}const p=state.products.find(x=>x.id===t.dataset.id),before=clone(p);const key=t.dataset.demand==="daily"?"demandDaily":t.dataset.demand==="weekly"?"demandWeekly":"demandMonthly";p[key]=Number(t.value);persist("Demanda de "+p.code+" atualizada.",{entityType:"product",entityId:p.id,before,after:p});render();return;}
      if(t.matches(".scenario-assign")){if(!can("manage_operations")){toast("Seu perfil não pode alterar cenários.","error");render();return;}assignScenarioOperation(t.dataset.operation,t.value);return;}
      if(t.matches(".balance-assign")){if(!can("manage_operations")){toast("Seu perfil não pode alterar cenários.","error");render();return;}assignScenarioOperation(t.dataset.operation,t.value);return;}
    });
    document.addEventListener("input",e=>{
      const t=e.target;if(t.matches("[data-appearance-key]")){updateAppearanceControl(t);return;}
      if(t.id==="dashboard-chart-search"){ui.dashboardChartQuery=t.value;const cursor=t.selectionStart||t.value.length;clearTimeout(filterTimer);filterTimer=setTimeout(()=>{render();setTimeout(()=>{const input=$("#dashboard-chart-search");if(input){input.focus();input.setSelectionRange(cursor,cursor);}},0);},120);return;}
      if(t.id==="tree-demand"){ui.treeDemand=t.value===""?0:Math.max(0,Number(t.value)||0);return;}
      const controls={"tree-search":["treeQuery",false],"operation-search":["operationQuery",false],"product-search":["productQuery",false],"capacity-search":["capacityQuery",false],"planning-search":["planningQuery",false],"study-search":["studyQuery",false],"pop-search":["popQuery",false],"ticket-search":["ticketQuery",false],"audit-search":["auditQuery",false]};
      if(!controls[t.id])return;const [key,numeric]=controls[t.id];ui[key]=numeric?Number(t.value||0):t.value;if(t.id==="operation-search")ui.operationPage=1;if(t.id==="capacity-search")ui.capacityPage=1;
      if(t.id==="planning-search")ui.planningPage=1;
      clearTimeout(filterTimer);filterTimer=setTimeout(render,180);
    });
    document.addEventListener("dragstart",e=>{const person=e.target.closest?.("[data-twin-operator]");if(!person)return;e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/eap-operator",person.dataset.twinOperator);person.classList.add("is-dragging");$("#digital-twin-wrap")?.classList.add("is-drop-target");});
    document.addEventListener("dragend",e=>{e.target.closest?.("[data-twin-operator]")?.classList.remove("is-dragging");$("#digital-twin-wrap")?.classList.remove("is-drop-target");});
    document.addEventListener("dragover",e=>{if(e.target.closest?.("#digital-twin-wrap")){e.preventDefault();e.dataTransfer.dropEffect="move";}});
    document.addEventListener("drop",e=>{const wrap=e.target.closest?.("#digital-twin-wrap");if(!wrap||!twinScene)return;e.preventDefault();wrap.classList.remove("is-drop-target");const operatorId=e.dataTransfer.getData("text/eap-operator"),rect=twinScene.canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top,hit=[...twinScene.stations].sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(!operatorId||!hit||Math.hypot(hit.x-x,hit.y-y)>95)return toast("Solte o operador diretamente sobre um posto produtivo.","error");twinAssignOperator(hit.operationId,operatorId);});
    $("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal();});
    $("#backup-file").addEventListener("change",restoreBackupFile);
    document.addEventListener("submit",e=>{if(e.target.matches("[data-entity-form]")){e.preventDefault();saveEntityForm(e.target);return;}if(e.target.matches("[data-connection-form]")){e.preventDefault();saveConnectionForm(e.target);return;}if(e.target.matches("[data-study-form]")){e.preventDefault();saveStudyForm(e.target);return;}if(e.target.matches("[data-twin-planning-form]")){e.preventDefault();saveTwinPlanning(e.target);return;}if(e.target.matches("[data-ticket-form]")){e.preventDefault();saveTicketForm(e.target);return;}if(e.target.matches("[data-ticket-admin-form]")){e.preventDefault();saveTicketManagement(e.target);return;}if(e.target.matches("[data-ticket-comment-form]")){e.preventDefault();saveTicketComment(e.target);return;}if(e.target.matches("[data-ticket-classification-form]")){e.preventDefault();saveTicketClassification(e.target);return;}if(e.target.matches("[data-ticket-purge-form]")){e.preventDefault();purgeTicket(e.target);}});
  }

  function handleAction(action, trigger) {
    const required={"new-study":"manage_operations","new-scenario":"manage_operations","duplicate-scenario":"manage_operations","save-scenario":"manage_operations","twin-new":"manage_operations","twin-save":"manage_operations","twin-reset":"manage_operations","twin-assign-selected":"manage_operations","twin-plan":"manage_operations","save-settings":"manage_settings","restore-backup":"backup_restore","new-connection":"manage_operations","reject-reallocation":"manage_operations","add-production":"manage_operations","add-user":"manage_users","add-access-group":"manage_users","edit-access-group":"manage_users","skill-operator-menu":"manage_operations","skill-archived":"manage_operations","skill-archive":"manage_operations","skill-reactivate":"manage_operations"}[action];
    if(required&&!can(required)){toast("Seu perfil não possui permissão para esta ação.","error");return;}
    if(action==="structure-orientation"){const value=trigger?.dataset.orientation;if(!["vertical","horizontal"].includes(value))return;ui.structureOrientation=value;try{localStorage.setItem("eap-structure-orientation:"+(currentUser.email||"user"),value);}catch(_error){}render();return;}
    if(action==="planning-demo-toggle"){ui.planningDemo=!planningDemoActive();ui.capacityPage=1;ui.planningPage=1;renderCache=null;try{localStorage.setItem("eap-planning-demo-v2:"+(currentUser.email||"user"),ui.planningDemo?"1":"0");}catch(_error){}toast(ui.planningDemo?"Demonstração ativada. Nenhum dado oficial será alterado.":"Demonstração removida. Dados oficiais restaurados.","success");render();return;}
    if(action==="dashboard-chart-add"){const id=trigger?.dataset.productId;if(!id)return;if((ui.dashboardChartProductIds||[]).includes(id))return;if((ui.dashboardChartProductIds||[]).length>=8)return toast("O gráfico permite comparar no máximo 8 produtos por vez.","error");ui.dashboardChartProductIds=[...(ui.dashboardChartProductIds||[]),id];ui.dashboardChartQuery="";render();return;}
    if(action==="dashboard-chart-remove"){ui.dashboardChartProductIds=(ui.dashboardChartProductIds||[]).filter(id=>id!==trigger?.dataset.productId);render();return;}
    if(action==="dashboard-chart-clear"){ui.dashboardChartProductIds=[];ui.dashboardChartQuery="";render();return;}
    if(action==="confirm-ticket-trash"){confirmTrashTicket(trigger?.dataset.ticketId);return;}
    if(action==="record-menu"){recordMenu(trigger?.dataset.recordType,trigger?.dataset.recordId);return;}
    if(action==="record-lifecycle"){applyRecordLifecycle(trigger?.dataset.recordType,trigger?.dataset.recordId,trigger?.dataset.recordAction);return;}
    if(action==="operator-bulk-clear"){ui.operatorSelectedIds=[];syncOperatorSelectionUi();return;}
    if(action==="operator-bulk-confirm"){applyOperatorBulkAction(trigger?.dataset.operatorBulkAction);return;}
    if(["operator-bulk-inactivate","operator-bulk-reactivate","operator-bulk-delete"].includes(action)){operatorBulkActionModal(action.replace("operator-bulk-",""));return;}
    if(action==="audit-export"){exportAudit();return;}
    if(action.startsWith("export-")){exportCsv(action.replace("export-",""));return;}
    if(action==="print-report"||action==="export-dashboard"){printProfessionalReport(action);return;}
    if(action==="new-scenario"){newScenario();return;} if(action==="duplicate-scenario"){duplicateScenario();return;}
    if(action==="twin-new"){const product=state.products.find(item=>item.id===ui.productId);const scenario=twinEnsureScenario(product,true);persist("Novo cenário do Gêmeo Digital criado: "+scenario.name,{entityType:"scenario",entityId:scenario.id,action:"create",after:scenario});render();return;}
    if(action==="twin-save"){const scenario=state.scenarios.find(item=>item.id===ui.scenarioId);if(!scenario)return;scenario.status=scenario.status==="Rascunho 3D"?"Simulação":scenario.status;scenario.updatedAt=new Date().toISOString();persist("Cenário do Gêmeo Digital salvo: "+scenario.name,{entityType:"scenario",entityId:scenario.id,action:"version",after:scenario});return;}
    if(action==="twin-reset"){twinReset();return;}
    if(action==="twin-assign-selected"){twinAssignSelected();return;}
    if(action==="twin-add-product"){twinAddProduct();return;}
    if(action==="twin-layout-add-product"){twinAddProduct();return;}
    if(action==="twin-toggle-planning"){ui.twinPlanningVisible=!ui.twinPlanningVisible;render();return;}
    if(action==="twin-toggle-panel"){ui.twinPanelHidden=!ui.twinPanelHidden;render();return;}
    if(action==="twin-plan"){twinPlanningModal();return;}
    if(action.startsWith("twin-visual-")||action==="twin-edit-mode"||action==="twin-navigation-mode"){twinVisualChange(action,trigger);return;}
    if(action==="new-study"){studyModal();return;}
    if(action==="new-ticket"){newTicketModal();return;}
    if(action==="new-ticket-category"){if(!canManageTickets())return toast("Seu perfil não pode gerenciar classificações.","error");ticketClassificationModal();return;}
    if(action==="add-ticket-classification"){if(!canManageTickets())return toast("Seu perfil não pode criar classificações.","error");ticketClassificationEditModal(trigger?.dataset.classificationType||"category");return;}
    if(action==="edit-ticket-classification"){if(!canManageTickets())return toast("Seu perfil não pode editar classificações.","error");ticketClassificationEditModal(trigger?.dataset.classificationType,trigger?.dataset.classificationId);return;}
    if(action==="toggle-ticket-classification"){if(!canManageTickets())return toast("Seu perfil não pode inativar classificações.","error");toggleTicketClassification(trigger?.dataset.classificationType,trigger?.dataset.classificationId);return;}
    if(action==="save-scenario"){persist("Cenário de capacidade salvo como nova versão.",{entityType:"scenario",entityId:ui.scenarioId,action:"version"});return;}
    if(action==="simulate-hire"){simulateHire();return;} if(action==="training-simulator"||action==="suggest-balance"||action==="improvement-assistant"){showSuggestion(action);return;}
    if(action==="save-settings"){saveSettings();return;} if(action==="restore-backup"){$("#backup-file").click();return;}
    if(action==="save-appearance"){saveAppearance(true);return;}
    if(action==="table-density"){toggleTableDensity(trigger?.dataset.tableId);return;}
    if(action==="table-columns"){tableColumnsModal(trigger?.dataset.tableId);return;}
    if(action==="table-export"){exportProfessionalTable(trigger?.dataset.tableId);return;}
    if(action==="reset-appearance"){appearance=clone(DEFAULT_APPEARANCE);applyAppearance();render();scheduleAppearanceSave();toast("Tema padrão EAP restaurado.","success");return;}
    if(action==="new-connection"){connectionModal();return;}
    if(action==="skill-operator-menu"){skillOperatorMenu(trigger?.dataset.operatorId);return;}
    if(action==="skill-archived"){skillArchivedModal();return;}
    if(action==="skill-archive"){setSkillMatrixArchived(trigger?.dataset.operatorId,true);return;}
    if(action==="skill-reactivate"){setSkillMatrixArchived(trigger?.dataset.operatorId,false);return;}
    if(action==="review-products"){productReviewModal();return;}
    if(action==="edit-user-access"){userAccessModal(trigger?.dataset.userId);return;}
    if(action==="add-access-group"){accessGroupModal();return;}
    if(action==="edit-access-group"){accessGroupModal(trigger?.dataset.groupId);return;}
    if(action==="simulate-reallocation"){reallocationImpactModal(trigger);return;}
    if(action==="approve-reallocation"){reallocationDecision(trigger,true);return;}
    if(action==="reject-reallocation"){reallocationDecision(trigger,false);return;}
    if(action==="clear-tree-demand"){saveTreeDemand("");return;}
    if(action==="toggle-tree-mode"){ui.treeMode=ui.treeMode==="detail"?"overview":"detail";render();return;}
    if(action==="transfer-capacity"){capacityTransferModal(trigger?.dataset.transferOperation);return;}
    if(action==="toggle-glass-theme"){ui.glassTheme=ui.glassTheme==="light"?"dark":"light";render();return;}
    if(action==="dashboard-search"){$("#global-search").focus();toast("Pesquise produtos, operações, pessoas ou recursos.");return;}
    if(action==="add-production"){productionModal();return;} if(action==="add-user"){userModal();return;}
  }

  function openModal(html){modalReturnFocus=document.activeElement;$("#modal-content").innerHTML=html;$("#modal").hidden=false;setTimeout(()=>$("#modal-content input, #modal-content select, #modal-content button, #modal-content textarea")?.focus(),0);} function closeModal(){$("#modal").hidden=true;modalReturnFocus?.focus?.();} function closeDrawer(){$("#drawer").hidden=true;}
  function toast(message,type=""){const el=document.createElement("div");el.className="toast "+type;el.textContent=message;$("#toast-stack").appendChild(el);setTimeout(()=>el.remove(),3500);}

  function openEntityForm(type,id) {
    const configs={
      company:{collection:"companies",title:"empresa",fields:[['code','Código','text'],['name','Nome da empresa','text'],['status','Status','select',['Ativa','Inativa']],['color','Cor institucional','color']]},
      product:{collection:"products",title:"produto",fields:[['code','Código','text'],['name','Nome','text'],['companyId','Empresa','company'],['family','Família','text'],['type','Tipo','select',['Acabado','Semiacabado']],['demandDaily','Demanda diária','number'],['unit','Unidade','text'],['status','Status','select',['Ativo','Inativo']]]},
      resource:{collection:"resources",title:"recurso",fields:[['code','Código','text'],['name','Nome oficial do recurso','text'],['description','Descrição operacional validada','textarea'],['companyId','Empresa proprietária','company'],['sector','Setor','text'],['line','Linha','text'],['type','Tipo','select',['Máquina','Bancada','Posto','Estação','Equipamento','Célula']],['quantity','Quantidade','number'],['availableMinutes','Minutos disponíveis','number'],['efficiency','Eficiência (%)','number'],['status','Status','select',['Ativo','Inativo','Manutenção']]]},
      operator:{collection:"operators",title:"operador",fields:[['code','Matrícula / código','text'],['name','Nome completo','text'],['role','Classificação','select',['OPERADOR']],['shift','Turno','text'],['status','Status','select',['Habilitado','Alocado','Em execução','Disponível','Indisponível','Em treinamento','Inativo']],['entryDate','Data de entrada','date'],['primaryCompany','Empresa principal','company'],['minutes','Minutos neste vínculo','number']]},
      operation:{collection:"operations",title:"operação",fields:[['code','Código','text'],['name','Nome','text'],['productId','Produto','product'],['resourceId','Recurso','resource'],['sequence','Sequência','number'],['seconds','Tempo de ciclo (segundos)','number'],['requiredOperators','Operadores necessários','number'],['allocatedOperatorId','Operador alocado','operator'],['status','Status','select',['Ativa','Inativa','Tempo a validar']]]}
    };
    const cfg=configs[type], item=id?state[cfg.collection].find(x=>x.id===id):{};
    const fields=cfg.fields.map(f=>fieldHtml(f,item,type)).join("");
    openModal('<h2>'+ (id?'Editar ':'Cadastrar ')+cfg.title+'</h2><form data-entity-form data-entity-type="'+type+'"><input type="hidden" name="id" value="'+esc(id||'')+'"><div class="field-grid">'+fields+'</div><div class="field"><label>Motivo da alteração</label><textarea name="reason" rows="2" placeholder="Opcional, recomendado para mudanças operacionais"></textarea></div><div class="modal-actions"><button type="button" class="btn ghost" data-close-modal>Cancelar</button><button class="btn teal" type="submit">Salvar '+cfg.title+'</button></div></form>');
  }

  function fieldHtml(f,item,type){
    const [key,label,kind,options]=f,value=item?.[key]??(key==='minutes'?state.settings.defaultMinutes:'');let control;
    if(kind==='select')control='<select name="'+key+'">'+options.map(o=>'<option '+(o===value?'selected':'')+'>'+o+'</option>').join('')+'</select>';
    else if(kind==='company')control='<select name="'+key+'">'+operationalCompanies().map(c=>'<option value="'+c.id+'" '+(c.id===(value||item.companyId)?'selected':'')+'>'+esc(c.code)+'</option>').join('')+'</select>';
    else if(kind==='product')control='<select name="'+key+'">'+manufacturingProducts().map(p=>'<option value="'+p.id+'" '+(p.id===value?'selected':'')+'>'+esc(p.code+' — '+p.name)+'</option>').join('')+'</select>';
    else if(kind==='resource')control='<select name="'+key+'"><option value="">Sem recurso</option>'+state.resources.map(r=>'<option value="'+r.id+'" '+(r.id===value?'selected':'')+'>'+esc(r.code+' — '+r.name)+'</option>').join('')+'</select>';
    else if(kind==='operator')control='<select name="'+key+'"><option value="">Sem alocação</option>'+operationalOperators().map(o=>'<option value="'+o.id+'" '+(o.id===value?'selected':'')+'>'+esc(o.name)+'</option>').join('')+'</select>';
    else if(kind==='textarea')control='<textarea name="'+key+'" rows="3" placeholder="Descreva a função real do recurso sem alterar seu código ou vínculos">'+esc(value)+'</textarea>';
    else control='<input name="'+key+'" type="'+kind+'" '+(kind==='number'?'step="0.01"':'')+' value="'+esc(value)+'" required>';
    return '<div class="field"><label>'+label+'</label>'+control+'</div>';
  }

  function saveEntityForm(form) {
    const data=new FormData(form),type=form.dataset.entityType,collections={company:'companies',product:'products',resource:'resources',operator:'operators',operation:'operations'},collection=collections[type],id=data.get('id'),existing=id?state[collection].find(x=>x.id===id):null,before=existing?clone(existing):null;
    const obj=existing||{id:uid(type)}; for(const [key,val] of data.entries()){if(['id','reason','primaryCompany','minutes'].includes(key))continue;obj[key]=['demandDaily','quantity','availableMinutes','efficiency','sequence','seconds','requiredOperators'].includes(key)?Number(val):val;}
    if(type==='company'){obj.sectors=obj.sectors||[];obj.code=obj.code.toUpperCase();}
    if(type==='product'){obj.demandWeekly=obj.demandWeekly||obj.demandDaily*5;obj.demandMonthly=obj.demandMonthly||obj.demandDaily*22;obj.description=obj.description||'';obj.semiFinishedIds=obj.semiFinishedIds||[];}
    if(type==='resource'){obj.description=String(obj.description||'').trim();if(obj.description){obj.descriptionStatus='Validada no EAP';obj.descriptionValidatedAt=new Date().toISOString();obj.descriptionValidatedBy=currentUser.email||currentUser.name||'Usuário EAP';}}
    if(type==='operator'){const inactive=obj.status==='Inativo';obj.role='OPERADOR';obj.manualOperationalStatus=inactive?'Inativo':'Ativo';obj.isOperational=!inactive;obj.operationalStatus=inactive?'Inativo':'Ativo';if(!existing)obj.links=[{companyId:data.get('primaryCompany'),sector:'A definir',minutes:Number(data.get('minutes')),allocation:Math.round(Number(data.get('minutes'))/state.settings.defaultMinutes*100),status:inactive?'Inativo':'Ativo',operational:!inactive}];else (obj.links||[]).forEach(link=>{if(["es","vra","fam"].includes(String(link.companyId||"").toLowerCase())){link.status=inactive?'Inativo':'Ativo';link.operational=!inactive;}});}
    if(type==='operation'&&!existing){obj.enabledOperatorIds=obj.allocatedOperatorId?[obj.allocatedOperatorId]:[];}
    if(!existing)state[collection].push(obj);closeModal();persist((existing?'Cadastro atualizado: ':'Novo cadastro: ')+(obj.name||obj.code),{entityType:type,entityId:obj.id,action:existing?'update':'create',before,after:obj,reason:data.get('reason')});render();
  }

  function setOperatorOperationalState(operator,activate){
    operator.manualOperationalStatus=activate?"Ativo":"Inativo";operator.isOperational=activate;operator.operationalStatus=activate?"Ativo":"Inativo";operator.status=activate?"Disponível":"Inativo";operator.activeInAnalysis=activate;
    (operator.links||[]).forEach(link=>{if(["es","vra","fam"].includes(String(link.companyId||"").toLowerCase())){link.status=activate?"Ativo":"Inativo";link.operational=activate;}});
    if(activate)delete operator.operationalReason;else operator.operationalReason="Inativado manualmente no EAP; histórico preservado";
    operator.lifecycleManagedByEap=true;operator.lifecycleUpdatedAt=new Date().toISOString();operator.lifecycleUpdatedBy=currentUser.email;
  }

  function toggleOperatorStatus(id){
    const operator=state.operators.find(item=>item.id===id);if(!operator)return;const before=clone(operator),activate=operator.isOperational!==true;
    setOperatorOperationalState(operator,activate);
    persist((activate?"Operador reativado: ":"Operador inativado: ")+operator.name,{entityType:"operator",entityId:operator.id,action:activate?"reactivate":"deactivate",before,after:operator,reason:"Alteração administrativa reversível; históricos e habilidades preservados."});render();
  }

  const OPERATOR_BULK_ACTIONS={
    inactivate:{permission:"inactivate_records",label:"Inativar",past:"inativados",tone:"secondary"},
    reactivate:{permission:"reactivate_records",label:"Reativar",past:"reativados",tone:"teal"},
    delete:{permission:"delete_records",label:"Excluir definitivamente",past:"excluídos",tone:"danger"}
  };
  function operatorBulkSelection(){const ids=new Set(ui.operatorSelectedIds||[]);return (state.operators||[]).filter(operator=>ids.has(operator.id));}
  function operatorBulkPlan(action){
    const selected=operatorBulkSelection();let applicable=[];const blocked=[];
    if(action==="inactivate")applicable=selected.filter(operator=>operator.isOperational===true);
    else if(action==="reactivate")applicable=selected.filter(operator=>operator.isOperational!==true);
    else if(action==="delete")selected.forEach(operator=>(recordDependencyLabels("operator",operator).length?blocked:applicable).push(operator));
    return {selected,applicable,blocked};
  }
  function operatorBulkActionModal(action){
    const config=OPERATOR_BULK_ACTIONS[action];if(!config)return;if(!can(config.permission))return toast("Seu perfil não possui permissão para esta ação em lote.","error");
    const plan=operatorBulkPlan(action);if(!plan.selected.length)return toast("Selecione pelo menos um operador.","error");
    if(!plan.applicable.length&&action!=="delete")return toast("Nenhum dos operadores selecionados pode receber esta ação.","error");
    const irreversible=action==="delete",blockedNotice=plan.blocked.length?'<div class="callout warn"><span>!</span><div><strong>'+fmt(plan.blocked.length)+' operador(es) protegido(s)</strong><p>Possuem operações ou avaliações de habilidade e não serão excluídos. Use a inativação para preservar os vínculos.</p></div></div>':'',names=plan.applicable.slice(0,6).map(operator=>'<li><b>'+esc(operator.code||"—")+'</b><span>'+esc(operator.name)+'</span></li>').join('');
    openModal('<div class="operator-bulk-confirm"><span class="eyebrow">AÇÃO ADMINISTRATIVA EM LOTE</span><h2>'+config.label+' operadores</h2><p>'+fmt(plan.applicable.length)+' de '+fmt(plan.selected.length)+' operador(es) selecionado(s) receberão esta ação.</p>'+(irreversible?'<div class="callout bad"><span>!</span><div><strong>Ação definitiva</strong><p>Os registros sem dependências serão removidos e não poderão ser restaurados.</p></div></div>':'<div class="callout"><span>✓</span><div><strong>Histórico preservado</strong><p>A alteração de situação será registrada e poderá ser revertida por um usuário autorizado.</p></div></div>')+blockedNotice+'<ul class="operator-bulk-preview">'+names+(plan.applicable.length>6?'<li><b>＋'+fmt(plan.applicable.length-6)+'</b><span>outros operadores selecionados</span></li>':'')+'</ul><div class="modal-actions"><button class="btn ghost" data-close-modal>Cancelar</button>'+(plan.applicable.length?'<button class="btn '+config.tone+'" data-action="operator-bulk-confirm" data-operator-bulk-action="'+action+'">Confirmar '+config.label.toLowerCase()+'</button>':'')+'</div></div>');
  }
  function applyOperatorBulkAction(action){
    const config=OPERATOR_BULK_ACTIONS[action];if(!config||!can(config.permission))return toast("Seu perfil não possui permissão para esta ação em lote.","error");
    const plan=operatorBulkPlan(action);if(!plan.applicable.length)return toast("Nenhum operador elegível permanece na seleção.","error");const ids=new Set(plan.applicable.map(operator=>operator.id)),before=clone(plan.applicable);
    if(action==="delete")state.operators=(state.operators||[]).filter(operator=>!ids.has(operator.id));
    else plan.applicable.forEach(operator=>setOperatorOperationalState(operator,action==="reactivate"));
    const after=action==="delete"?null:clone(plan.applicable);ui.operatorSelectedIds=[];closeModal();persist(fmt(plan.applicable.length)+" operador(es) "+config.past+" em lote.",{entityType:"operator",entityIds:[...ids],action:"bulk_"+action,before,after,reason:"Ação administrativa em lote confirmada pelo usuário."});render();
  }

  function deleteEntity(type,id){const map={operation:['operations','operação']},cfg=map[type];if(!cfg)return;const item=state[cfg[0]].find(x=>x.id===id);if(!item||!confirm('Excluir '+cfg[1]+' “'+item.name+'”? Esta ação será registrada.'))return;state[cfg[0]]=state[cfg[0]].filter(x=>x.id!==id);state.skills=state.skills.filter(s=>s.operationId!==id);state.scenarios.forEach(s=>s.assignments.forEach(a=>a.operationIds=a.operationIds.filter(x=>x!==id)));persist('Exclusão controlada: '+item.name,{entityType:type,entityId:id,action:'delete',before:item});render();}

  function openDetail(type,id) {
    let html='';
    if(type==='capacity'){const p=state.products.find(x=>x.id===id),r=productCapacity(p),attendance=r.demand?'Atendimento = '+fmt(r.theoretical)+' ÷ '+fmt(r.demand)+' × 100 = '+pct(r.attendance):'Atendimento = não calculado (demanda não informada)';html='<div class="detail-hero"><span class="eyebrow">MEMÓRIA DE CÁLCULO</span><h2>'+esc(p.code+' · '+p.name)+'</h2><p>Resultado auditável por operador e recurso.</p></div><div class="detail-section"><h3>Postos por operador</h3>'+r.operatorPosts.map(x=>'<div class="mini-stat"><span><strong>'+esc(x.name)+'</strong><small>'+x.operations.map(o=>o.code).join(' + ')+' · '+fmt(x.seconds,1)+' s/un.</small></span><strong>'+fmt(x.capacity)+' un.</strong></div>').join('')+'</div><div class="detail-section"><h3>Fórmula limitante</h3><div class="formula">⌊'+fmt(r.bottleneck?.available||0)+' segundos ÷ '+fmt(r.bottleneck?.seconds||0,1)+' segundos/un.⌋ = '+fmt(r.theoretical)+' un./dia\n'+attendance+'</div></div>';}
    else {const collections={company:'companies',product:'products',resource:'resources',operator:'operators',operation:'operations'},item=state[collections[type]]?.find(x=>x.id===id);if(!item)return;const title=type==='resource'?(item.name||'Recurso sem nome'):type==='operator'?(item.name||'Operador sem nome'):(item.code||item.name),description=type==='company'?'Empresa '+item.code:type==='resource'?resourceOfficialDescription(item):type==='operator'?String(item.role||'OPERADOR'):(item.name||item.description||'Registro produtivo EAP');html='<div class="detail-hero"><span class="eyebrow">'+esc(TYPE_LABELS[type]||type.toUpperCase())+'</span><h2>'+esc(title)+'</h2><p>'+esc(description)+'</p>'+statusBadge(item.status||'Ativo')+'</div>'+detailSections(type,item);}
    if(type==='resource'){const resource=state.resources.find(item=>item.id===id);if(resource)html='<div class="detail-hero resource-detail-hero"><span class="eyebrow">RECURSO PRODUTIVO</span><h2>'+esc(resource.name||"Recurso sem nome")+'</h2><p>'+esc(resourceOfficialDescription(resource))+'</p>'+statusBadge(resource.status||"Ativo")+'</div>'+resourceDetailSections(resource);}
    $("#drawer-content").innerHTML=html;$("#drawer").hidden=false;
  }

  function resourceDetailSections(item){
    const ops=resourceLinkedOperations(item),products=[...new Set(ops.map(operation=>operation.productId))],company=companyOf(item.companyId)?.code||"Não definida";
    const productsHtml=products.length?products.map(id=>{const product=state.products.find(row=>row.id===id);return '<article><span>'+esc(product?.code||"Produto")+'</span><strong>'+esc(product?.name||"Produto não localizado")+'</strong></article>';}).join(''):'<p class="resource-detail-empty">Nenhum produto ativo vinculado ao roteiro oficial.</p>';
    return '<section class="resource-detail-section"><header><span>01</span><div><strong>Identificação oficial</strong><small>Cadastro consolidado do recurso</small></div></header><div class="resource-detail-definition"><div><span>Sigla oficial</span><strong>'+esc(item.name||"Não informada")+'</strong></div><div class="wide"><span>Descrição por extenso</span><strong>'+esc(resourceOfficialDescription(item))+'</strong><small>'+esc(resourceDescriptionStatus(item))+'</small></div><div><span>Empresa</span><strong>'+esc(company)+'</strong></div><div><span>Centro de trabalho</span><strong>'+esc(resourceCenterName(item))+'</strong></div></div></section><section class="resource-detail-section"><header><span>02</span><div><strong>Aplicação produtiva</strong><small>Operações dos roteiros ativos</small></div></header><p class="resource-detail-application">'+esc(resourceOperationalUse(item))+'</p></section><section class="resource-detail-section"><header><span>03</span><div><strong>Indicadores</strong><small>Condições atuais do recurso</small></div></header><div class="resource-detail-kpis"><article><span>Disponibilidade</span><strong>'+fmt(item.availableMinutes)+' min/dia</strong></article><article><span>Eficiência</span><strong>'+pct(item.efficiency)+'</strong></article><article><span>Operações ativas</span><strong>'+fmt(ops.length)+'</strong></article></div></section><section class="resource-detail-section"><header><span>04</span><div><strong>Produtos atendidos</strong><small>Vínculos produtivos encontrados</small></div></header><div class="resource-detail-products">'+productsHtml+'</div></section><section class="resource-detail-trace"><span>Rastreabilidade interna</span><strong>'+esc(resourceReference(item))+'</strong><p>Identificador técnico preservado apenas para integração e auditoria.</p></section>';
  }

  function detailSections(type,item){if(type==='operator'){const total=(item.links||[]).reduce((s,l)=>s+Number(l.minutes),0),skills=state.skills.filter(s=>s.operatorId===item.id&&s.level>=2);return '<div class="detail-section"><h3>Vínculos empresariais</h3>'+item.links.map(l=>'<div class="mini-stat"><span><strong>'+esc(companyOf(l.companyId)?.code)+'</strong><small>'+esc(l.sector)+'</small></span><strong>'+l.minutes+' min</strong></div>').join('')+'</div><div class="detail-section"><h3>Disponibilidade integrada</h3>'+utilization(total/state.settings.defaultMinutes*100)+'<p>'+total+' de '+state.settings.defaultMinutes+' minutos comprometidos.</p></div><div class="detail-section"><h3>Operações habilitadas</h3>'+skills.map(s=>'<div class="mini-stat"><span>'+esc(nameOf(state.operations,s.operationId))+'</span><strong>'+LEVELS[s.level]+'</strong></div>').join('')+'</div>';}
    if(type==='resource'){const ops=resourceLinkedOperations(item),products=[...new Set(ops.map(o=>o.productId))];return '<div class="detail-section"><h3>Identificação operacional</h3><div class="mini-stat"><span>Nome oficial no Nomus</span><strong>'+esc(item.name||"Não informado")+'</strong></div><div class="mini-stat"><span>Descrição operacional</span><strong>'+esc(resourceOfficialDescription(item))+'</strong></div><div class="mini-stat"><span>Situação da descrição</span><strong>'+esc(resourceDescriptionStatus(item))+'</strong></div><div class="mini-stat"><span>Centro de trabalho</span><strong>'+esc(resourceCenterName(item))+'</strong></div><div class="mini-stat"><span>Aplicação nos roteiros</span><strong>'+esc(resourceOperationalUse(item))+'</strong></div></div><div class="detail-section"><h3>Rastreabilidade técnica</h3><div class="mini-stat"><span>Identificador interno da integração</span><strong>'+esc(resourceReference(item))+'</strong></div><p class="muted">Mantido internamente para sincronização e auditoria; não substitui o nome ou a descrição operacional.</p></div><div class="detail-section"><h3>Indicadores</h3><div class="mini-stat"><span>Disponibilidade</span><strong>'+item.availableMinutes+' min/dia</strong></div><div class="mini-stat"><span>Eficiência</span><strong>'+pct(item.efficiency)+'</strong></div><div class="mini-stat"><span>Operações ativas</span><strong>'+ops.length+'</strong></div></div><div class="detail-section"><h3>Produtos atendidos</h3>'+products.map(id=>'<div class="mini-stat"><span>'+esc(nameOf(state.products,id))+'</span><strong>'+state.products.find(p=>p.id===id)?.code+'</strong></div>').join('')+'</div>';}
    if(type==='product'){const ops=capacityOperations(item.id).sort((a,b)=>a.sequence-b.sequence),routes=activeRoutesFor(item.id),r=productCapacity(item);return '<div class="detail-section"><h3>Capacidade</h3><div class="mini-stat"><span>Teórica</span><strong>'+fmt(r.theoretical)+' un./dia</strong></div><div class="mini-stat"><span>Demanda</span><strong>'+(r.demand?fmt(r.demand)+' un./dia':'Não informada')+'</strong></div><div class="mini-stat"><span>Atendimento</span><strong>'+(r.demand?pct(r.attendance):'Não calculado')+'</strong></div></div><div class="detail-section"><h3>Roteiros ativos</h3>'+(routes.length?routes.map(route=>'<div class="mini-stat"><span>'+esc(route.name)+'</span><strong>'+(route.isCapacityRoute?'Padrão operacional':'Alternativo')+'</strong></div>').join(''):'<p>Produto sem roteiro ativo vinculado.</p>')+'</div><div class="detail-section"><h3>Operações do roteiro operacional</h3>'+ops.map(o=>'<div class="mini-stat"><span>'+o.sequence+'. '+esc(o.name)+'</span><strong>'+fmt(o.seconds,1)+' s</strong></div>').join('')+'</div>';}
    if(type==='company'){return '<div class="detail-section"><h3>Estrutura</h3><div class="mini-stat"><span>Setores</span><strong>'+item.sectors.length+'</strong></div><div class="mini-stat"><span>Produtos fabricados</span><strong>'+manufacturingProducts().filter(p=>p.companyId===item.id).length+'</strong></div><div class="mini-stat"><span>Recursos</span><strong>'+state.resources.filter(r=>r.companyId===item.id&&activeResource(r)).length+'</strong></div><div class="mini-stat"><span>Operadores ativos</span><strong>'+operationalOperators().filter(o=>o.links.some(l=>l.companyId===item.id&&l.status!=="Inativo")).length+'</strong></div></div>';}
    return '<div class="detail-section"><pre class="audit-value">'+esc(JSON.stringify(item,null,2))+'</pre></div>';}

  function setSkillLevel(operatorId,operationId,level){
    const operator=state.operators.find(item=>item.id===operatorId),operation=state.operations.find(item=>item.id===operationId),value=Math.max(0,Math.min(5,Number(level)||0));
    if(!operator||!operation)return toast("Operador ou operação não localizado.","error");
    let skill=state.skills.find(item=>item.operatorId===operatorId&&item.operationId===operationId),before=skill?clone(skill):null;
    if(value===0){if(!skill)return;state.skills=state.skills.filter(item=>item!==skill);skill=null;}
    else if(!skill){skill={operatorId,operationId,productId:operation.productId,level:value,evaluatedAt:new Date().toISOString(),evaluatedBy:currentUser.email||currentUser.name||"Usuário EAP",scaleVersion:2};state.skills.push(skill);}
    else {skill.productId=operation.productId;skill.level=value;skill.evaluatedAt=new Date().toISOString();skill.evaluatedBy=currentUser.email||currentUser.name||"Usuário EAP";skill.scaleVersion=2;}
    const summary=value?"Habilidade de "+operator.name+" em "+operation.name+" definida como "+value+" · "+LEVELS[value]+".":"Avaliação de "+operator.name+" em "+operation.name+" removida.";
    persist(summary,{entityType:"skill",entityId:operatorId+"-"+operationId,action:value?"evaluate":"clear",before,after:skill?clone(skill):null,reason:"Avaliação individual Produto → Operação → Operador na escala EAP de 1 a 5."});render();
  }
  function skillOperatorMenu(operatorId){const operator=state.operators.find(item=>item.id===operatorId);if(!operator)return;openModal('<h2>Opções do operador</h2><div class="detail-hero"><span class="eyebrow">MATRIZ DE HABILIDADES</span><h2>'+esc(operator.name)+'</h2><p>Esta ação altera somente a visualização da matriz. Cadastro, vínculos, histórico e habilidades permanecem preservados.</p></div><div class="modal-actions"><button class="btn ghost" data-close-modal>Cancelar</button><button class="btn danger" data-action="skill-archive" data-operator-id="'+operator.id+'">Inativar operador na matriz</button></div>');}
  function skillArchivedModal(){const archived=managedOperators().filter(operator=>operator.skillMatrixArchived===true).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));openModal('<h2>Operadores arquivados</h2><div class="callout"><span>i</span><div><strong>Arquivamento exclusivo da Matriz de Habilidades</strong><p>Nenhum cadastro ou histórico foi excluído. Ao reativar, todas as habilidades anteriores voltam a aparecer.</p></div></div><div class="skill-archived-list">'+(archived.map(operator=>'<article><div><strong>'+esc(operator.name)+'</strong><small>'+esc(operator.code||"Sem matrícula")+' · '+fmt(state.skills.filter(skill=>skill.operatorId===operator.id).length)+' habilidade(s)</small></div><button class="btn teal small" data-action="skill-reactivate" data-operator-id="'+operator.id+'">Reativar na matriz</button></article>').join('')||'<div class="empty"><strong>Nenhum operador arquivado.</strong></div>')+'</div><div class="modal-actions"><button class="btn secondary" data-close-modal>Fechar</button></div>');}
  function setSkillMatrixArchived(operatorId,archived){const operator=state.operators.find(item=>item.id===operatorId);if(!operator)return;const before=clone(operator);operator.skillMatrixArchived=Boolean(archived);operator.skillMatrixArchivedAt=archived?new Date().toISOString():null;operator.skillMatrixArchivedBy=archived?(currentUser.email||currentUser.name||"Usuário EAP"):null;closeModal();persist((archived?"Operador arquivado na matriz: ":"Operador reativado na matriz: ")+operator.name,{entityType:"operator",entityId:operator.id,action:archived?"skill_matrix_archive":"skill_matrix_reactivate",before,after:operator,reason:"Controle reversível de exibição na Matriz de Habilidades; cadastro e competências preservados."});render();}
  function moveOperation(id,direction){const op=state.operations.find(o=>o.id===id),siblings=state.operations.filter(o=>op.routeId?o.routeId===op.routeId:o.productId===op.productId).sort((a,b)=>a.sequence-b.sequence),i=siblings.findIndex(o=>o.id===id),j=direction==='up'?i-1:i+1;if(j<0||j>=siblings.length)return;const other=siblings[j],before=[clone(op),clone(other)];[op.sequence,other.sequence]=[other.sequence,op.sequence];persist('Sequência do roteiro alterada.',{entityType:'operation',entityId:id,before,after:[op,other]});render();}
  function assignScenarioOperation(operationId,operatorId){const s=state.scenarios.find(x=>x.id===ui.scenarioId);s.assignments.forEach(a=>a.operationIds=a.operationIds.filter(id=>id!==operationId));s.assignments=s.assignments.filter(a=>a.operationIds.length);if(operatorId){let a=s.assignments.find(x=>x.operatorId===operatorId);if(!a){a={operatorId,operationIds:[]};s.assignments.push(a);}a.operationIds.push(operationId);}render();setSaveState('saving','Cenário alterado · salvar versão');}
  function newScenario(){const base=state.scenarios.find(s=>s.productId===ui.productId&&s.status==='Oficial')||state.scenarios.find(s=>s.productId===ui.productId);const s={id:uid('scenario'),name:'Cenário personalizado '+(state.scenarios.filter(x=>x.productId===ui.productId).length+1),productId:ui.productId,status:'Simulação',assignments:clone(base?.assignments||[])};state.scenarios.push(s);ui.scenarioId=s.id;persist('Novo cenário criado: '+s.name,{entityType:'scenario',entityId:s.id,action:'create',after:s});render();}
  function duplicateScenario(){const source=state.scenarios.find(s=>s.id===ui.scenarioId);if(!source)return;const copy=clone(source);copy.id=uid('scenario');copy.name=source.name+' · cópia';copy.status='Simulação';state.scenarios.push(copy);ui.scenarioId=copy.id;persist('Cenário duplicado: '+copy.name,{entityType:'scenario',entityId:copy.id,action:'create',after:copy});render();}
  function productReviewModal(){
    const review=state.products.filter(product=>product.manufacturingEligibility==="Revisão"),excluded=state.products.filter(product=>product.manufacturingEligibility==="Não elegível"),reasons=excluded.reduce((map,product)=>(map[product.manufacturingEligibilityReason]=(map[product.manufacturingEligibilityReason]||0)+1,map),{});
    openModal('<h2>Conferência de elegibilidade produtiva</h2><div class="callout warn"><span>i</span><div><strong>'+fmt(review.length)+' produto(s) aguardando conferência</strong><p>Estes registros possuem roteiro, mas nenhuma operação ativa. Permanecem preservados e fora das análises até a estrutura ser completada.</p></div></div>'+(review.length?'<div class="alert-list">'+review.map(product=>'<div class="alert warn"><span class="alert-icon">?</span><div><strong>'+esc(product.code+' · '+product.name)+'</strong><p>'+esc(product.manufacturingEligibilityReason)+' · '+fmt(product.manufacturingRouteCount)+' roteiro(s)</p></div><span class="badge warn">Revisão</span></div>').join('')+'</div>':'<div class="empty"><strong>Nenhuma pendência de classificação.</strong></div>')+'<div class="detail-section"><h3>Registros preservados fora das análises</h3>'+Object.entries(reasons).map(([reason,count])=>'<div class="mini-stat"><span>'+esc(reason)+'</span><strong>'+fmt(count)+'</strong></div>').join('')+'</div><div class="modal-actions"><button class="btn" data-close-modal>Fechar</button></div>');
  }
  function canApproveReallocation(){
    return can("approve_reallocation");
  }
  function reallocationImpactModal(trigger){
    const operator=state.operators.find(item=>item.id===trigger?.dataset.operator),source=state.operations.find(item=>item.id===trigger?.dataset.sourceOperation),target=state.operations.find(item=>item.id===trigger?.dataset.targetOperation);
    const route=(state.routes||[]).find(item=>item.id===target?.routeId),product=state.products.find(item=>item.id===target?.productId);
    if(!operator||!target||!route||!product)return toast("A simulação não pôde ser atualizada com os dados atuais.","error");
    const demand=ui.treeDemand==null?Number(product.demandDaily||0):Number(ui.treeDemand||0),metrics=routeLaborScenario(route,demand);
    const suggestion=metrics.suggestions.find(item=>item.operatorId===operator.id&&item.targetOperationId===target.id&&item.sourceOperationId===(source?.id||null));
    if(!suggestion)return toast("Esta oportunidade não está mais disponível. A árvore foi recalculada.","error");
    const targetBefore=metrics.currentRows.find(item=>item.operation.id===target.id),targetAfter=metrics.simulatedRows.find(item=>item.operation.id===target.id);
    const sourceBefore=source?metrics.currentRows.find(item=>item.operation.id===source.id):null,sourceAfter=source?metrics.simulatedRows.find(item=>item.operation.id===source.id):null;
    const buttonData=' data-operator="'+operator.id+'" data-source-operation="'+(source?.id||'')+'" data-target-operation="'+target.id+'"';
    openModal('<h2>Simulação de movimentação</h2><div class="callout"><span>◎</span><div><strong>'+esc(operator.name)+'</strong><p>'+esc(source?.name||"Disponível sem alocação")+' → '+esc(target.name)+'</p></div></div><div class="impact-grid"><section><span>ANTES DA MOVIMENTAÇÃO</span><div class="mini-stat"><span>Origem</span><strong>'+(sourceBefore?fmt(sourceBefore.balance)+' un.':'Sem origem')+'</strong></div><div class="mini-stat"><span>Destino</span><strong class="text-red">'+fmt(targetBefore?.balance||0)+' un.</strong></div><div class="mini-stat"><span>Capacidade da linha</span><strong>'+fmt(metrics.currentCapacity)+' un./dia</strong></div></section><section class="after"><span>DEPOIS DA MOVIMENTAÇÃO</span><div class="mini-stat"><span>Origem</span><strong>'+(sourceAfter?fmt(sourceAfter.balance)+' un.':'Sem perda')+'</strong></div><div class="mini-stat"><span>Destino</span><strong>'+fmt(targetAfter?.balance||0)+' un.</strong></div><div class="mini-stat"><span>Capacidade da linha</span><strong>'+fmt(metrics.simulatedCapacity)+' un./dia</strong></div></section></div><div class="formula">Ganho no destino: +'+fmt(suggestion.targetGain)+' un./dia\nPerda controlada na origem: '+fmt(suggestion.sourceLoss)+' un./dia\nNovos gargalos após a simulação: '+fmt(metrics.simulatedBottlenecks)+'</div><div class="modal-actions"><button class="btn ghost" data-close-modal>Voltar sem alterar</button><button class="btn secondary" data-action="reject-reallocation"'+buttonData+'>Rejeitar sugestão</button><button class="btn teal" data-action="approve-reallocation"'+buttonData+'>Aprovar movimentação</button></div>');
  }
  function reallocationDecision(trigger,approved){
    const operator=state.operators.find(item=>item.id===trigger?.dataset.operator),source=state.operations.find(item=>item.id===trigger?.dataset.sourceOperation),target=state.operations.find(item=>item.id===trigger?.dataset.targetOperation);
    const fromModal=Boolean(trigger?.closest?.("#modal-content"));
    if(!operator||!target)return toast("A sugestão não pôde ser validada com os dados atuais.","error");
    state.reallocationDecisions ||= [];
    if(!approved){
      const decision={id:uid("reallocation"),status:"Rejeitada",operatorId:operator.id,sourceOperationId:source?.id||null,targetOperationId:target.id,decidedAt:new Date().toISOString(),decidedBy:currentUser.email};
      state.reallocationDecisions.push(decision);if(fromModal)closeModal();persist("Sugestão de remanejamento rejeitada.",{entityType:"reallocation",entityId:decision.id,action:"reject",after:decision});render();return;
    }
    if(!canApproveReallocation())return toast("Seu perfil pode simular, mas não aprovar remanejamentos operacionais.","error");
    if(!operator.isOperational||!qualifiedOperators(target).some(item=>item.id===operator.id))return toast("O operador não está ativo ou habilitado para a operação de destino.","error");
    if(!confirm("Aprovar o remanejamento de "+operator.name+" para "+target.name+"? A alteração será registrada no histórico."))return;
    const before={operator:clone(operator),source:source?clone(source):null,target:clone(target)};
    if(source){
      source.allocatedOperatorIds=operationOperatorIds(source).filter(id=>id!==operator.id);
      source.allocatedOperatorId=source.allocatedOperatorIds[0]||null;
    }
    target.allocatedOperatorIds=[...new Set([...operationOperatorIds(target),operator.id])];
    target.allocatedOperatorId=target.allocatedOperatorIds[0]||null;
    const decision={id:uid("reallocation"),status:"Aprovada",operatorId:operator.id,sourceOperationId:source?.id||null,targetOperationId:target.id,decidedAt:new Date().toISOString(),decidedBy:currentUser.email};
    state.reallocationDecisions.push(decision);
    if(fromModal)closeModal();persist("Remanejamento aprovado: "+operator.name+" para "+target.name+".",{entityType:"reallocation",entityId:decision.id,action:"approve",before,after:{decision,source,target},reason:"Aprovação explícita no simulador das Árvores Produtivas"});render();
  }
  function capacityTransferModal(operationId){
    const operation=state.operations.find(item=>item.id===operationId),route=(state.routes||[]).find(item=>item.id===operation?.routeId),product=state.products.find(item=>item.id===operation?.productId);
    if(!operation||!route||!product)return;
    const metrics=routeMetrics(route,ui.treeDemand==null?product.demandDaily:ui.treeDemand),row=metrics.rows.find(item=>item.operation.id===operation.id),reserve=Math.max(0,row?.balance||0);
    openModal('<h2>Simular uso da capacidade excedente</h2><div class="callout"><span>⌁</span><div><strong>Simulação sem alteração da base oficial</strong><p>Teste o consumo da reserva desta operação. Nenhuma demanda, roteiro ou alocação será gravada.</p></div></div><div class="detail-section"><div class="mini-stat"><span><strong>'+esc(product.code+' · '+product.name)+'</strong><small>'+esc(operation.name)+' · '+esc(row?.resource?.name||"recurso não definido")+'</small></span><strong>'+fmt(reserve)+' un.</strong></div></div><div class="field"><label>Quantidade adicional a testar</label><input id="capacity-transfer-value" type="number" min="0" max="'+reserve+'" value="'+Math.min(reserve,Math.max(1,Math.floor(reserve/2)))+'"></div><div id="capacity-transfer-result" class="formula"></div><div class="modal-actions"><button class="btn" data-close-modal>Fechar simulação</button></div>');
    const input=$("#capacity-transfer-value"),result=$("#capacity-transfer-result");
    const update=()=>{const requested=Math.max(0,Number(input.value||0)),used=Math.min(requested,reserve),remaining=reserve-used;result.textContent='Reserva disponível: '+fmt(reserve)+' un./dia\nUso simulado: '+fmt(used)+' un./dia\nReserva remanescente: '+fmt(remaining)+' un./dia'+(requested>reserve?'\nA solicitação excede a reserva em '+fmt(requested-reserve)+' un./dia.':'');};
    input.addEventListener("input",update);update();
  }
  function simulateHire(){const product=state.products.find(p=>p.id===ui.productId),r=productCapacity(product),impact=r.bottleneck?Math.floor(r.bottleneck.available/Math.max(r.bottleneck.seconds/2,1))-r.theoretical:0;openModal('<h2>Simulador de contratação</h2><div class="callout"><span>＋</span><div><strong>Novo operador multifuncional</strong><p>Simulação isolada; nenhum cadastro será criado.</p></div></div><div class="field"><label>Produto analisado</label><input value="'+esc(product.code+' — '+product.name)+'" disabled></div><div class="field"><label>Operação de reforço</label><input value="'+esc(r.bottleneck?.operations?.map(o=>o.name).join(' + ')||'Gargalo atual')+'" disabled></div><div class="kpi-grid" style="grid-template-columns:repeat(2,1fr)"><div class="kpi"><span class="label">Capacidade atual</span><strong>'+fmt(r.theoretical)+'</strong></div><div class="kpi blue"><span class="label">Ganho potencial</span><strong>+'+fmt(impact)+'</strong></div></div><div class="modal-actions"><button class="btn" data-close-modal>Fechar simulação</button></div>');}
  function showSuggestion(action){const labels={"training-simulator":"Plano de treinamento","suggest-balance":"Redistribuição sugerida","improvement-assistant":"Assistente de melhoria produtiva"};openModal('<h2>'+labels[action]+'</h2><div class="callout"><span>✦</span><div><strong>Sugestão não aplicada automaticamente</strong><p>Impacto estimado a partir de habilidades, cargas, recursos e disponibilidade cadastrados.</p></div></div><div class="alert-list"><div class="alert warn"><span class="alert-icon">1</span><div><strong>Treinar substituto para operações com cobertura única</strong><p>Reduz dependência operacional e melhora a flexibilidade da mão de obra.</p></div><span class="badge info">Impacto alto</span></div><div class="alert"><span class="alert-icon">2</span><div><strong>Redistribuir parte da carga do gargalo</strong><p>Transferir apenas operações compatíveis com habilidade e recurso disponível.</p></div><span class="badge info">Simular</span></div><div class="alert good"><span class="alert-icon">3</span><div><strong>Validar tempos iguais a zero</strong><p>Três operações permanecem fora do cálculo e reduzem a confiabilidade do fluxo.</p></div><span class="badge warn">Prioridade</span></div></div><div class="modal-actions"><button class="btn" data-close-modal>Entendido</button></div>');}
  function productionModal(){openModal('<h2>Registrar produção realizada</h2><form id="production-form"><div class="field-grid"><div class="field"><label>Produto</label><select name="productId">'+visibleProducts().map(p=>'<option value="'+p.id+'">'+esc(p.code+' — '+p.name)+'</option>').join('')+'</select></div><div class="field"><label>Data</label><input type="date" name="date" value="'+new Date().toISOString().slice(0,10)+'"></div><div class="field"><label>Quantidade planejada</label><input type="number" name="planned" required></div><div class="field"><label>Quantidade realizada</label><input type="number" name="realized" required></div></div><div class="modal-actions"><button type="button" class="btn ghost" data-close-modal>Cancelar</button><button class="btn teal">Registrar</button></div></form>');$("#production-form").addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.target),p=state.products.find(x=>x.id===d.get('productId')),row={date:d.get('date'),companyId:p.companyId,productId:p.id,planned:Number(d.get('planned')),realized:Number(d.get('realized'))};state.production.push(row);closeModal();persist('Produção realizada registrada para '+p.code,{entityType:'production',entityId:p.id,action:'create',after:row});render();});}
  function accessGroupModal(groupId){
    if(!can("manage_users"))return toast("Seu perfil não pode gerenciar grupos.","error");
    const existing=accessGroups().find(item=>item.id===groupId),group=existing?clone(existing):{id:uid("group"),name:"",description:"",permissionIds:[],moduleIds:NAV.map(item=>item[0]),companyIds:operationalCompanies().map(item=>item.id),status:"Ativo",system:false},canGrant=can("manage_admins");
    const companyChecks=operationalCompanies().map(company=>'<label class="access-check"><input type="checkbox" name="companyIds" value="'+company.id+'" '+((group.companyIds||[]).includes(company.id)?'checked':'')+'><span><strong>'+esc(company.code)+'</strong></span></label>').join('');
    const permissionChecks=PERMISSION_CATALOG.map(item=>{const administrative=["manage_users","manage_admins"].includes(item[0]),disabled=administrative&&!canGrant;return '<label class="access-check permission '+(disabled?'disabled':'')+'"><input type="checkbox" name="permissionIds" value="'+item[0]+'" '+((group.permissionIds||[]).includes(item[0])?'checked':'')+' '+(disabled?'disabled':'')+'><span><strong>'+esc(item[1])+'</strong><small>'+esc(item[2])+'</small></span></label>';}).join('');
    const moduleChecks=NAV_GROUPS.map(section=>'<div class="group-module-section"><strong>'+section.icon+' '+esc(section.label)+'</strong>'+section.items.map(item=>'<label class="access-check compact"><input type="checkbox" name="moduleIds" value="'+item[0]+'" '+((group.moduleIds||[]).includes(item[0])?'checked':'')+'><span>'+esc(item[2])+'</span></label>').join('')+'</div>').join('');
    openModal('<h2>'+(existing?'Configurar grupo':'Novo grupo de usuários')+'</h2><form id="access-group-form"><div class="field-grid"><div class="field"><label>Nome do grupo</label><input name="name" required maxlength="60" value="'+esc(group.name)+'"></div><div class="field"><label>Status</label><select name="status"><option '+(group.status==='Ativo'?'selected':'')+'>Ativo</option><option '+(group.status==='Inativo'?'selected':'')+'>Inativo</option></select></div></div><div class="field"><label>Descrição e finalidade</label><textarea name="description" rows="2" required>'+esc(group.description)+'</textarea></div><div class="access-section"><header><strong>Empresas e recursos disponíveis</strong><small>Restringe o escopo corporativo do grupo.</small></header><div class="access-grid companies">'+companyChecks+'</div></div><div class="access-section"><header><strong>Módulos e abas visíveis</strong><small>Define diretamente a estrutura disponível para todos os integrantes do grupo.</small></header><div class="group-module-grid">'+moduleChecks+'</div></div><div class="access-section"><header><strong>Ações permitidas</strong><small>Validadas também no servidor.</small></header><div class="access-grid">'+permissionChecks+'</div></div><div class="modal-actions"><button type="button" class="btn ghost" data-close-modal>Cancelar</button><button class="btn teal">Salvar grupo</button></div></form>');
    $("#access-group-form").addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.target),companyIds=data.getAll('companyIds'),moduleIds=data.getAll('moduleIds'),permissionIds=data.getAll('permissionIds');if(!companyIds.length)return toast('Selecione pelo menos uma empresa.', 'error');if(!moduleIds.length)return toast('Selecione pelo menos um módulo.', 'error');const before=clone(state.accessGroups||accessGroups());state.accessGroups=clone(accessGroups());const target=state.accessGroups.find(item=>item.id===group.id)||group;Object.assign(target,{name:String(data.get('name')).trim(),description:String(data.get('description')).trim(),status:String(data.get('status')),companyIds,moduleIds,permissionIds:[...new Set(permissionIds)],system:Boolean(target.system)});if(!state.accessGroups.some(item=>item.id===target.id))state.accessGroups.push(target);(state.users||[]).filter(user=>!user.isOwner&&user.accessGroupId===target.id).forEach(user=>{user.permissionIds=[...target.permissionIds];user.moduleIds=[...target.moduleIds];user.companyIds=[...target.companyIds];});closeModal();persist('Grupo de usuários '+target.name+' atualizado.',{entityType:'access_group',entityId:target.id,action:existing?'update':'create',before,after:clone(target)});render();});
  }
  function userAccessModal(userId){
    if(!can("manage_users"))return toast("Seu perfil não pode gerenciar usuários.","error");
    const user=state.users.find(item=>item.id===userId);if(!user)return;
    if(user.isOwner)return toast("A proprietária principal é protegida e não pode ser alterada por outro perfil.","error");
    const canGrant=can("manage_admins"),permissions=permissionIdsFor(user),modules=allowedNavigationIds(user),assignedGroup=accessGroupFor(user);
    const roles=Object.keys(ROLE_TEMPLATES).filter(role=>canGrant||!["Direção","Administrador geral"].includes(role));
    const roleOptions=roles.map(role=>'<option value="'+esc(role)+'" '+(role===user.role?'selected':'')+'>'+esc(role)+'</option>').join('');
    const companyChecks=operationalCompanies().map(company=>'<label class="access-check"><input type="checkbox" name="companyIds" value="'+company.id+'" '+((user.companyIds||[]).includes(company.id)?'checked':'')+'><span><strong>'+esc(company.code)+'</strong></span></label>').join('');
    const permissionChecks=PERMISSION_CATALOG.map(item=>{const administrative=["manage_users","manage_admins"].includes(item[0]),disabled=administrative&&!canGrant;return '<label class="access-check permission '+(disabled?'disabled':'')+'"><input type="checkbox" name="permissionIds" value="'+item[0]+'" '+(permissions.includes(item[0])?'checked':'')+' '+(disabled?'disabled':'')+'><span><strong>'+esc(item[1])+'</strong><small>'+esc(item[2])+'</small></span></label>';}).join('');
    const moduleChecks=NAV_GROUPS.flatMap(section=>section.items).map(item=>'<label class="access-check compact"><input type="checkbox" name="moduleIds" value="'+item[0]+'" '+(modules.includes(item[0])?'checked':'')+'><span>'+esc(item[2])+'</span></label>').join('');
    const groupOptions='<option value="">Acesso individual</option>'+accessGroups().filter(group=>group.status==='Ativo').map(group=>'<option value="'+group.id+'" '+(assignedGroup?.id===group.id?'selected':'')+'>'+esc(group.name)+'</option>').join('');
    openModal('<h2>Gerenciar acesso</h2><div class="callout"><span>♜</span><div><strong>'+esc(user.name)+'</strong><p>'+esc(user.email)+' · alterações registradas na auditoria.</p></div></div><form id="access-user-form"><div class="field-grid"><div class="field"><label>Grupo de usuários</label><select name="accessGroupId" id="access-group-select">'+groupOptions+'</select></div><div class="field"><label>Perfil</label><select name="role" id="access-role">'+roleOptions+'</select></div><div class="field"><label>Status</label><select name="status"><option '+(user.status==='Ativo'?'selected':'')+'>Ativo</option><option '+(user.status==='Inativo'?'selected':'')+'>Inativo</option></select></div></div><div class="access-section"><header><strong>Empresas autorizadas</strong><small>Defina o escopo de consulta e atuação.</small></header><div class="access-grid companies">'+companyChecks+'</div></div><div class="access-section"><header><strong>Módulos e abas disponíveis</strong><small>O grupo selecionado define o escopo principal; ajustes individuais continuam auditáveis.</small></header><div class="access-grid">'+moduleChecks+'</div></div><div class="access-section"><header><strong>Permissões individuais</strong><small>O grupo sugere uma combinação, mas você pode personalizar cada item.</small></header><div class="access-grid">'+permissionChecks+'</div></div><div class="modal-actions"><button type="button" class="btn ghost" data-close-modal>Cancelar</button><button class="btn teal">Salvar permissões</button></div></form>');
    const form=$("#access-user-form"),role=$("#access-role");
    role.addEventListener("change",()=>{const template=ROLE_TEMPLATES[role.value]||[];form.querySelectorAll('input[name="permissionIds"]:not(:disabled)').forEach(input=>input.checked=template.includes(input.value));});
    $("#access-group-select").addEventListener('change',event=>{const group=accessGroups().find(item=>item.id===event.target.value);if(!group)return;form.querySelectorAll('input[name="permissionIds"]:not(:disabled)').forEach(input=>input.checked=(group.permissionIds||[]).includes(input.value));form.querySelectorAll('input[name="moduleIds"]').forEach(input=>input.checked=(group.moduleIds||[]).includes(input.value));form.querySelectorAll('input[name="companyIds"]').forEach(input=>input.checked=(group.companyIds||[]).includes(input.value));});
    form.addEventListener("submit",event=>{event.preventDefault();const data=new FormData(form),nextPermissions=data.getAll("permissionIds"),companyIds=data.getAll("companyIds"),nextRole=String(data.get("role"));
      if(!companyIds.length)return toast("Selecione pelo menos uma empresa.","error");
      if(["Direção","Administrador geral"].includes(nextRole)&&!canGrant)return toast("Seu perfil não pode conceder administração.","error");
      if(user.id===currentProfile()?.id&&!nextPermissions.includes("manage_users")&&!confirm("Você removerá sua própria permissão de administrar usuários. Continuar?"))return;
      const before=clone(user);user.role=nextRole;user.status=String(data.get("status"));user.companyIds=companyIds;user.permissionIds=[...new Set(nextPermissions)];user.moduleIds=[...new Set(data.getAll('moduleIds'))];user.accessGroupId=String(data.get('accessGroupId')||'')||null;user.isSystemAdmin=nextRole==="Administrador geral";
      closeModal();persist("Acesso de "+user.name+" atualizado por "+(currentUser.name||currentUser.email)+".",{entityType:"user",entityId:user.id,action:"permissions_update",before,after:clone(user),reason:"Redistribuição administrativa de perfil e permissões"});render();
    });
  }
  function userModal(){
    if(!can("manage_users"))return toast("Seu perfil não pode gerenciar usuários.","error");
    const roles=Object.keys(ROLE_TEMPLATES).filter(role=>can("manage_admins")||!["Direção","Administrador geral"].includes(role));
    const groups=accessGroups().filter(group=>group.status==='Ativo'&&(can('manage_admins')||!(group.permissionIds||[]).some(id=>['manage_users','manage_admins'].includes(id))));
    openModal('<h2>Novo perfil interno</h2><div class="callout warn"><span>i</span><div><strong>Perfil e credencial são etapas diferentes</strong><p>Este cadastro define o grupo e as permissões internas. A ativação da senha ainda exige um convite individual autorizado.</p></div></div><form id="user-form"><div class="field-grid"><div class="field"><label>Nome</label><input name="name" required></div><div class="field"><label>E-mail</label><input name="email" type="email" required></div><div class="field"><label>Grupo de usuários</label><select name="accessGroupId"><option value="">Acesso individual</option>'+groups.map(group=>'<option value="'+group.id+'">'+esc(group.name)+'</option>').join('')+'</select></div><div class="field"><label>Perfil</label><select name="role">'+roles.map(role=>'<option>'+esc(role)+'</option>').join('')+'</select></div><div class="field"><label>Empresa principal</label><select name="companyId">'+operationalCompanies().map(c=>'<option value="'+c.id+'">'+c.code+'</option>').join('')+'</select></div></div><div class="modal-actions"><button type="button" class="btn ghost" data-close-modal>Cancelar</button><button class="btn teal">Salvar perfil</button></div></form>');
    $("#user-form").addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.target),role=String(data.get('role')),email=String(data.get('email')).trim().toLowerCase(),group=accessGroups().find(item=>item.id===data.get('accessGroupId'));if(state.users.some(item=>String(item.email).toLowerCase()===email))return toast("Já existe um usuário com este e-mail.","error");const permissions=group?.permissionIds||ROLE_TEMPLATES[role]||[],user={id:uid('user'),name:data.get('name'),email,role,accessGroupId:group?.id||null,moduleIds:[...(group?.moduleIds||NAV.map(item=>item[0]))],companyIds:group?[...group.companyIds]:[data.get('companyId')],status:'Ativo',permissionIds:[...permissions],isSystemAdmin:role==="Administrador geral"};state.users.push(user);closeModal();persist('Perfil interno criado para '+user.email,{entityType:'user',entityId:user.id,action:'create',after:user});render();});
  }
  function saveSettings(){const before=clone(state.settings);state.settings.defaultMinutes=Number($('#setting-minutes').value);state.settings.workingDaysWeek=Number($('#setting-week').value);state.settings.workingDaysMonth=Number($('#setting-month').value);state.settings.warningUtilization=Number($('#setting-warning').value);state.settings.criticalUtilization=Number($('#setting-critical').value);persist('Parâmetros produtivos globais atualizados.',{entityType:'settings',entityId:'global',before,after:state.settings});render();}
  function printProfessionalReport(action){
    const dashboardExport=action==="export-dashboard",target=dashboardExport?$("#dashboard-print-area"):action==="print-report"?$("#report-area"):$("#workspace");if(!target)return toast("Não foi possível localizar o conteúdo para exportação.","error");
    const table=target.querySelector("table"),columns=table?.querySelectorAll("thead th").length||0,orientation=dashboardExport||columns>5||target.scrollWidth>1050?"landscape":"portrait";
    const style=document.createElement("style");style.id="eap-print-page";style.textContent="@page{size:A4 "+orientation+";margin:12mm}";document.head.appendChild(style);
    document.body.classList.add("professional-print",orientation==="landscape"?"print-landscape":"print-portrait");
    if(action==="print-report"||dashboardExport)document.body.classList.add("print-target-only");target.classList.add("print-export-target");target.setAttribute("aria-hidden","false");
    const previousTitle=document.title;document.title="EAP - "+(dashboardExport?"Painel Executivo":action==="print-report"?"Relatório profissional":TITLES[ui.view]||"Exportação")+" - "+new Date().toISOString().slice(0,10);
    const cleanup=()=>{document.body.classList.remove("professional-print","print-landscape","print-portrait","print-target-only");target.classList.remove("print-export-target");target.setAttribute("aria-hidden","true");style.remove();document.title=previousTitle;removeEventListener("afterprint",cleanup);};
    addEventListener("afterprint",cleanup);requestAnimationFrame(()=>requestAnimationFrame(()=>window.print()));setTimeout(()=>{if(document.body.classList.contains("professional-print"))cleanup();},120000);
  }
  function exportAudit(){
    if(!can("export_audit"))return toast("Seu perfil não possui permissão para exportar a auditoria.","error");
    const rows=[["Data e hora","Usuário","Módulo","Ação","Registro","Resumo","Motivo","Antes","Depois"],...auditEntries("all").map(entry=>[auditDate(entry.created_at),entry.actor_email||"Sistema",entry.entity_type||"sistema",auditActionLabel(entry.action),entry.entity_id||"",entry.summary||"",entry.reason||"",auditValue(auditJson(entry.before_value)),auditValue(auditJson(entry.after_value))])];
    const csv="\ufeff"+rows.map(row=>row.map(value=>'"'+String(value??"").replace(/"/g,'""')+'"').join(";")).join("\n"),link=document.createElement("a");link.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));link.download="EAP-auditoria-"+new Date().toISOString().slice(0,10)+".csv";link.click();URL.revokeObjectURL(link.href);toast("Auditoria filtrada exportada.","success");
  }
  function exportCsv(kind){
    let rows;
    if(kind==="skills"){
      const product=visibleProducts().find(item=>item.id===ui.productId)||visibleProducts()[0],operationIds=new Set(product?capacityOperations(product.id).map(item=>item.id):[]),operators=new Map(visibleOperators().map(item=>[item.id,item]));
      rows=[["Empresa","Produto","Operação","Etapa","Operador","Matrícula","Nível","Classificação","Avaliado em","Avaliado por"]];
      (state.skills||[]).filter(skill=>operationIds.has(skill.operationId)&&operators.has(skill.operatorId)).sort((first,second)=>String(nameOf(state.operations,first.operationId)).localeCompare(String(nameOf(state.operations,second.operationId)),"pt-BR")||Number(second.level)-Number(first.level)).forEach(skill=>{const operation=state.operations.find(item=>item.id===skill.operationId),operator=operators.get(skill.operatorId);rows.push([companyOf(product.companyId)?.code,product.code,simulatorOperationName(operation),operationSequenceValue(operation),operator.name,operator.code||"",skill.level,LEVELS[skill.level]||"Não avaliado",skill.evaluatedAt||"",skill.evaluatedBy||""]);});
    }else{
      rows=[['Grupo','Empresa','Produto','Demanda diária','Capacidade teórica','Capacidade real','Atendimento','Gargalo']];visibleProducts().forEach(p=>{const r=productCapacity(p);rows.push(['EAP',companyOf(p.companyId)?.code,p.code,p.demandDaily,r.theoretical,r.real,pct(r.attendance),r.bottleneck?.name||'']);});
    }
    const csv='\ufeff'+rows.map(row=>row.map(value=>'"'+String(value??'').replace(/"/g,'""')+'"').join(';')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='EAP-'+kind+'-'+new Date().toISOString().slice(0,10)+'.csv';a.click();URL.revokeObjectURL(a.href);toast('Relatório exportado para Excel/CSV.','success');
  }
  function searchAll(query){const q=query.toLowerCase(),results=[];[['company',state.companies],['product',manufacturingProducts()],['resource',state.resources],['operator',operationalOperators()],['operation',visibleOperations()]].forEach(([type,items])=>items.forEach(i=>{if(JSON.stringify(i).toLowerCase().includes(q))results.push({type,item:i});}));openModal('<h2>Resultados para “'+esc(query)+'”</h2>'+(results.length?'<div class="alert-list">'+results.slice(0,30).map(r=>'<button class="alert" data-detail="'+r.type+'" data-id="'+r.item.id+'" data-close-modal><span class="alert-icon">'+ICONS[r.type]+'</span><div><strong>'+esc(r.item.code||r.item.name)+'</strong><p>'+esc(r.item.name||r.item.description||r.type)+'</p></div><span class="badge info">'+r.type+'</span></button>').join('')+'</div>':'<div class="empty"><div class="empty-icon">⌕</div><strong>Nenhum resultado</strong><p>Tente outro código, nome, recurso ou operador.</p></div>'));}
  async function restoreBackupFile(e){const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!data.state||!data.state.companies)throw new Error('Arquivo de backup inválido');if(!confirm('Restaurar este backup substituirá a estrutura atual. Continuar?'))return;const before={version,summary:'Estado atual'};state=data.state;await persist('Backup restaurado manualmente.',{entityType:'database',entityId:'main',action:'restore',before,after:{exportedAt:data.exportedAt}});setupShell();render();}catch(err){toast(err.message,'error');}finally{e.target.value='';}}
  async function refreshAudit(silent=false){try{const res=await fetch('/api/audit',{cache:'no-store'});if(res.status===401)return sessionExpired();if(!res.ok){if(!silent)toast("Não foi possível atualizar o histórico.","error");return;}const data=await res.json(),next=data.audit||[],changed=JSON.stringify(next.map(item=>item.id))!==JSON.stringify((audit||[]).map(item=>item.id));audit=next;if(changed||!silent)render();}catch{if(!silent)toast("Não foi possível atualizar o histórico.","error");}}
  function mapZoom(direction){ui.mapZoom=direction==='reset'?1:Math.max(.55,Math.min(1.75,ui.mapZoom+(direction==='in'?.1:-.1)));const canvas=$('#map-canvas');if(canvas){canvas.style.transform='scale('+ui.mapZoom+')';updateStructureConnections(canvas);}}
  function structurePath(nodes,from,to){const a=nodes.get(from),b=nodes.get(to);if(!a||!b)return"";const ax=parseFloat(a.style.left)||0,ay=parseFloat(a.style.top)||0,bx=parseFloat(b.style.left)||0,by=parseFloat(b.style.top)||0,aw=a.offsetWidth||184,ah=a.offsetHeight||78,bw=b.offsetWidth||184,bh=b.offsetHeight||78,ac={x:ax+aw/2,y:ay+ah/2},bc={x:bx+bw/2,y:by+bh/2},horizontal=Math.abs(bc.x-ac.x)>=Math.abs(bc.y-ac.y);if(horizontal){const startX=ac.x+(bc.x>=ac.x?aw/2:-aw/2),endX=bc.x+(bc.x>=ac.x?-bw/2:bw/2),mid=(startX+endX)/2;return 'M'+startX+' '+ac.y+' C '+mid+' '+ac.y+', '+mid+' '+bc.y+', '+endX+' '+bc.y;}const startY=ac.y+(bc.y>=ac.y?ah/2:-ah/2),endY=bc.y+(bc.y>=ac.y?-bh/2:bh/2),mid=(startY+endY)/2;return 'M'+ac.x+' '+startY+' C '+ac.x+' '+mid+', '+bc.x+' '+mid+', '+bc.x+' '+endY;}
  function updateStructureConnections(canvas){const nodes=new Map($$('[data-node-key]',canvas).map(node=>[node.dataset.nodeKey,node]));$$('[data-edge-from][data-edge-to]',canvas).forEach(edge=>{const d=structurePath(nodes,edge.dataset.edgeFrom,edge.dataset.edgeTo);if(!d)return;if(edge.tagName.toLowerCase()==='path')edge.setAttribute('d',d);else edge.setAttribute('path',d);});}
  function saveStructurePositions(canvas){const positions={};$$('[data-node-key]',canvas).forEach(node=>positions[node.dataset.nodeKey]={x:Math.round(parseFloat(node.style.left)||0),y:Math.round(parseFloat(node.style.top)||0)});try{localStorage.setItem(structurePositionStorageKey(canvas.dataset.productId,canvas.dataset.orientation),JSON.stringify(positions));}catch(_error){}}
  function enableMapDragging(){const canvas=$('#map-canvas');if(!canvas)return;const stage=canvas.closest('.map-stage');let active=null,pan=null,moved=false;updateStructureConnections(canvas);canvas.addEventListener('pointerdown',event=>{const node=event.target.closest('[data-node-key]');moved=false;if(node){active={node,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,left:parseFloat(node.style.left)||0,top:parseFloat(node.style.top)||0};node.classList.add('is-dragging');node.setPointerCapture(event.pointerId);event.preventDefault();return;}pan={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,left:stage.scrollLeft,top:stage.scrollTop};canvas.setPointerCapture(event.pointerId);canvas.classList.add('is-panning');});canvas.addEventListener('pointermove',event=>{if(active&&active.pointerId===event.pointerId){const dx=(event.clientX-active.startX)/ui.mapZoom,dy=(event.clientY-active.startY)/ui.mapZoom;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;active.node.style.left=Math.max(0,Math.min(canvas.offsetWidth-active.node.offsetWidth,active.left+dx))+'px';active.node.style.top=Math.max(0,Math.min(canvas.offsetHeight-active.node.offsetHeight,active.top+dy))+'px';updateStructureConnections(canvas);return;}if(pan&&pan.pointerId===event.pointerId){stage.scrollLeft=pan.left-(event.clientX-pan.startX);stage.scrollTop=pan.top-(event.clientY-pan.startY);if(Math.abs(event.clientX-pan.startX)+Math.abs(event.clientY-pan.startY)>3)moved=true;}});const finish=event=>{if(active&&active.pointerId===event.pointerId){active.node.classList.remove('is-dragging');saveStructurePositions(canvas);}active=null;pan=null;canvas.classList.remove('is-panning');};canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);canvas.addEventListener('click',event=>{if(moved){event.preventDefault();event.stopPropagation();moved=false;}},true);}

  document.addEventListener('click',e=>{if(e.target.id==='refresh-audit')refreshAudit();});
  setupPwa();
  startEntry();
})();
