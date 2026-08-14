const state = {
  currentView: "dashboard",
  selectedCustomerId: "nordic",
  listMode: "cards",
  pipelineFilter: "all",
  completedTasks: new Set(),
  workflowStep: 1,
};

const customers = [
  {
    id: "nordic",
    name: "Nordic Fiber AB",
    owner: "Maja Lind",
    segment: "Enterprise",
    city: "Stockholm",
    score: 91,
    revenue: "4,2 Mkr",
    status: "Avtalsrisk",
    contact: "Erik Holm, COO",
    phone: "+46 8 442 10 80",
    email: "erik.holm@nordicfiber.example",
    notes: "Förnyelse om 42 dagar. AI-insikt: boka ledningsmöte före offert.",
    activities: ["Teamsmöte bokat", "Offert skickad", "NPS svar: 6"],
  },
  {
    id: "atrium",
    name: "Atrium Park",
    owner: "Jonas Berg",
    segment: "Growth",
    city: "Göteborg",
    score: 78,
    revenue: "1,7 Mkr",
    status: "Merförsäljning",
    contact: "Sara Wik, Facility Manager",
    phone: "+46 31 18 90 22",
    email: "sara.wik@atrium.example",
    notes: "Visar hög aktivitet i kundportalen. Rekommenderad produkt: serviceavtal.",
    activities: ["Webbformulär inkom", "Nyhetsbrev öppnat", "Supportärende löst"],
  },
  {
    id: "boras",
    name: "Borås Energi",
    owner: "Nora Ek",
    segment: "Enterprise",
    city: "Borås",
    score: 84,
    revenue: "3,4 Mkr",
    status: "Implementation",
    contact: "David Lund, IT-chef",
    phone: "+46 33 77 12 00",
    email: "david.lund@borasenergi.example",
    notes: "Pågående ERP-integration. Checklista kräver DPIA och SSO-test.",
    activities: ["API sync klar", "SSO testad", "Workshop planerad"],
  },
];

const deals = [
  { company: "Nordic Fiber AB", stage: "Lead", value: 1200000, segment: "enterprise", probability: 22 },
  { company: "Atrium Park", stage: "Kvalificerad", value: 680000, segment: "growth", probability: 45 },
  { company: "Borås Energi", stage: "Offert", value: 2100000, segment: "enterprise", probability: 64 },
  { company: "Sundby Maskin", stage: "Signering", value: 980000, segment: "growth", probability: 82 },
  { company: "Väner Logistik", stage: "Vunnen", value: 1450000, segment: "enterprise", probability: 100 },
  { company: "Hamnbolaget Syd", stage: "Offert", value: 760000, segment: "growth", probability: 58 },
];

const stages = ["Lead", "Kvalificerad", "Offert", "Signering", "Vunnen"];

const tasks = [
  "Ring Nordic Fiber om förnyelse",
  "Godkänn offertmall för serviceavtal",
  "Följ upp eventregistreringar",
  "Verifiera GDPR-samtycke i portalen",
];

const tickets = [
  { id: "T-1042", customer: "Atrium Park", title: "Leveransdatum behöver flyttas", priority: "Hög", sla: "1h 20m", channel: "Chat" },
  { id: "T-1041", customer: "Nordic Fiber AB", title: "Fakturaspecifikation saknas", priority: "Normal", sla: "5h 10m", channel: "E-post" },
  { id: "T-1038", customer: "Borås Energi", title: "SSO kräver ny metadata", priority: "Kritisk", sla: "28m", channel: "Portal" },
];

const campaigns = [
  { name: "Q3 kundevent", audience: "412 mottagare", progress: 72, result: "89 anmälda" },
  { name: "NPS winback", audience: "63 mottagare", progress: 46, result: "17 möten bokade" },
  { name: "Serviceavtal 2026", audience: "218 mottagare", progress: 35, result: "31 offertförfrågningar" },
];

const featureGroups = [
  ["Struktur", "Rollstyrda startsidor, tabell/listvy, kartvy, global sök, anpassade fält, dokumentmallar"],
  ["Samarbete", "Kundplaner, to-dos, notiser, dokumentcollab, 360-graders kundöversikt, portal"],
  ["Kommunikation", "E-post/kalender, telefoni, SMS/chat, kampanjer, events, nyhetsbrev"],
  ["Automation", "Workflow designer, processvisualisering, checklistor, marketing automation, AI-chatbot, eSign"],
  ["Sälj", "Pipeline, lead generation, forecast, mål, CPQ, offertflöde"],
  ["Service", "Ticketkö, kategorisering, prioritet, SLA, självservice och AI-assistans"],
  ["Insikter", "BI, proaktiva signaler, NPS, surveys, call outs, AI-rekommendationer"],
  ["Expandera", "REST API, webhooks, custom UI, Python-affärslogik, schemalagda jobb"],
  ["Säkerhet", "SSO, roll- och radbehörighet, GDPR, audit logg, cloud/on-prem"],
];

const searchIndex = [
  ...customers.map((c) => ({ label: c.name, meta: `${c.city} · ${c.status}`, view: "customers", id: c.id })),
  ...deals.map((d) => ({ label: d.company, meta: `${d.stage} · ${formatCurrency(d.value)}`, view: "sales" })),
  ...tickets.map((t) => ({ label: `${t.id} ${t.title}`, meta: `${t.customer} · ${t.priority}`, view: "service" })),
  ...campaigns.map((c) => ({ label: c.name, meta: `${c.audience} · ${c.result}`, view: "marketing" })),
  ...featureGroups.map(([label, meta]) => ({ label, meta, view: "platform" })),
];

function formatCurrency(value) {
  return new Intl.NumberFormat("sv-SE", { style: "currency", currency: "SEK", maximumFractionDigits: 0 }).format(value);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.add("hidden"), 2600);
}

function switchView(viewId) {
  state.currentView = viewId;
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view.id === viewId));
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === viewId));
  document.getElementById("searchResults").classList.add("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderSignals() {
  const signals = [
    ["Nordic Fiber", "Förnyelserisk", "danger", "Avtalet löper ut om 42 dagar och beslutsfattaren har inte svarat."],
    ["Atrium Park", "Expansion", "", "Portalaktivitet ökade 38% efter servicekampanj."],
    ["Borås Energi", "Projekt", "warn", "ERP-integrationen väntar på testdata från kund."],
  ];

  document.getElementById("signalList").innerHTML = signals
    .map(([name, tag, tone, text]) => `
      <article class="signal">
        <div><strong>${name}</strong><p class="panel-copy">${text}</p></div>
        <span class="badge ${tone}">${tag}</span>
      </article>
    `)
    .join("");
}

function renderTasks() {
  document.getElementById("todoList").innerHTML = tasks
    .map((task, index) => `
      <label class="todo ${state.completedTasks.has(index) ? "done" : ""}">
        <input type="checkbox" data-task-index="${index}" ${state.completedTasks.has(index) ? "checked" : ""} />
        <span>${task}</span>
      </label>
    `)
    .join("");
}

function renderInbox() {
  const messages = [
    ["WhatsApp", "Atrium Park frågar om ny leveranstid"],
    ["E-post", "Nordic Fiber skickade signerat DPA"],
    ["SMS", "Borås Energi bekräftade workshop"],
  ];

  document.getElementById("inboxList").innerHTML = messages
    .map(([channel, text]) => `<div class="message"><strong>${channel}</strong><p class="panel-copy">${text}</p></div>`)
    .join("");
}

function renderCustomers() {
  const list = document.getElementById("customerList");
  list.innerHTML = customers
    .map((customer) => `
      <button class="customer-card ${customer.id === state.selectedCustomerId ? "active" : ""}" data-customer-id="${customer.id}">
        <span class="customer-title"><strong>${customer.name}</strong><span class="badge">${customer.score}</span></span>
        <span class="muted">${customer.city} · ${customer.segment}</span>
        <span>${customer.status}</span>
      </button>
    `)
    .join("");

  const customer = customers.find((item) => item.id === state.selectedCustomerId) || customers[0];
  document.getElementById("customerDetail").innerHTML = `
    <div class="customer-detail">
      <div class="detail-hero">
        <div class="avatar">${customer.name.slice(0, 2).toUpperCase()}</div>
        <div>
          <p class="eyebrow">${customer.segment} · ${customer.city}</p>
          <h2>${customer.name}</h2>
          <p class="panel-copy">${customer.notes}</p>
        </div>
        <span class="badge ${customer.status === "Avtalsrisk" ? "danger" : ""}">${customer.status}</span>
      </div>
      <div class="detail-grid">
        <div class="mini-card"><strong>Ägare</strong><p>${customer.owner}</p></div>
        <div class="mini-card"><strong>Omsättning</strong><p>${customer.revenue}</p></div>
        <div class="mini-card"><strong>Kontakt</strong><p>${customer.contact}</p></div>
        <div class="mini-card"><strong>Telefon</strong><p>${customer.phone}</p></div>
        <div class="mini-card"><strong>E-post</strong><p>${customer.email}</p></div>
        <div class="mini-card"><strong>GDPR</strong><p>Samtycke verifierat</p></div>
      </div>
      <div class="detail-tabs">
        <strong>Aktivitetsflöde</strong>
        ${customer.activities.map((activity) => `<div class="event"><span>${activity}</span><span>Idag</span></div>`).join("")}
      </div>
    </div>
  `;
}

function renderPipeline() {
  const filteredDeals = state.pipelineFilter === "all" ? deals : deals.filter((deal) => deal.segment === state.pipelineFilter);
  document.getElementById("pipelineBoard").innerHTML = stages
    .map((stage) => {
      const stageDeals = filteredDeals.filter((deal) => deal.stage === stage);
      return `
        <section class="stage">
          <h3>${stage}<span>${stageDeals.length}</span></h3>
          ${stageDeals.map((deal) => `
            <article class="deal">
              <strong>${deal.company}</strong>
              <span>${formatCurrency(deal.value)}</span>
              <div class="progress"><span style="--value:${deal.probability}%"></span></div>
              <div class="deal-actions">
                <button class="mini-button" data-action="quote">Offert</button>
                <button class="mini-button" data-action="esign">eSign</button>
              </div>
            </article>
          `).join("") || `<p class="muted">Inga affärer</p>`}
        </section>
      `;
    })
    .join("");
}

function renderDocuments() {
  const docs = [
    ["Offertmall Enterprise", "Autoifylld från CRM"],
    ["DPA Nordic Fiber", "Väntar signatur"],
    ["Implementation plan", "Live Docs aktiv"],
  ];
  document.getElementById("documentList").innerHTML = docs
    .map(([name, status]) => `<div class="document-row"><strong>${name}</strong><span class="muted">${status}</span></div>`)
    .join("");
}

function renderMarketing() {
  document.getElementById("campaignList").innerHTML = campaigns
    .map((campaign) => `
      <article class="campaign">
        <strong>${campaign.name}</strong>
        <span class="muted">${campaign.audience} · ${campaign.result}</span>
        <div class="progress"><span style="--value:${campaign.progress}%"></span></div>
      </article>
    `)
    .join("");

  const channels = [
    ["Live chat", "18 dialoger", "AI hanterar 62%"],
    ["Facebook Messenger", "7 dialoger", "3 väntar"],
    ["SMS", "44 skickade", "91% levererade"],
    ["Nyhetsbrev", "9 842 mottagare", "42% öppningsgrad"],
  ];
  document.getElementById("channelList").innerHTML = channels
    .map(([channel, count, detail]) => `<div class="channel"><strong>${channel}</strong><span>${count}</span><span class="muted">${detail}</span></div>`)
    .join("");
}

function renderTickets(sorted = false) {
  const items = [...tickets];
  if (sorted) {
    const weights = { Kritisk: 0, Hög: 1, Normal: 2 };
    items.sort((a, b) => weights[a.priority] - weights[b.priority]);
  }

  document.getElementById("ticketList").innerHTML = items
    .map((ticket) => `
      <article class="ticket">
        <strong>${ticket.id} · ${ticket.title}</strong>
        <span>${ticket.customer} · ${ticket.channel}</span>
        <span class="badge ${ticket.priority === "Kritisk" ? "danger" : ticket.priority === "Hög" ? "warn" : ""}">${ticket.priority} · SLA ${ticket.sla}</span>
      </article>
    `)
    .join("");
}

function renderWorkflow() {
  const nodes = [
    ["Trigger", "Lead via webbformulär"],
    ["Villkor", "Segment = Enterprise"],
    ["Åtgärd", "Skapa affär + to-do"],
    ["AI", "Sammanfatta nästa steg"],
  ];

  document.getElementById("workflowCanvas").innerHTML = nodes
    .map(([title, body], index) => `
      <div class="workflow-node ${index < state.workflowStep ? "done" : index === state.workflowStep ? "active" : ""}">
        <strong>${title}</strong>
        <p class="panel-copy">${body}</p>
      </div>
    `)
    .join("");

  const checks = ["Kvalificera lead", "Skicka kalenderlänk", "Skapa offertunderlag", "Begär eSign", "Starta onboarding"];
  document.getElementById("checklist").innerHTML = checks
    .map((check, index) => `
      <label class="check-item">
        <input type="checkbox" ${index < state.workflowStep ? "checked" : ""} />
        <span>${check}</span>
      </label>
    `)
    .join("");
}

function renderInsights() {
  const bars = [
    ["Mar", 42],
    ["Apr", 58],
    ["Maj", 74],
    ["Jun", 63],
    ["Jul", 88],
    ["Aug", 79],
  ];
  document.getElementById("forecastChart").innerHTML = bars
    .map(([label, value]) => `<div class="bar"><span style="height:${value}%"></span><small>${label}</small></div>`)
    .join("");
}

function renderPlatform() {
  const fields = ["Kundhälsa", "ERP-id", "Avtalsdatum", "NPS-score", "Samtyckesstatus", "Maskinpark"];
  document.getElementById("fieldList").innerHTML = fields
    .map((field) => `<div class="field"><span>${field}</span><span class="badge">fält</span></div>`)
    .join("");

  const integrations = [
    ["REST API", "Aktiv"],
    ["Webhooks", "14 prenumerationer"],
    ["Outlook/Gmail", "Synkad"],
    ["Telefoni", "Click-to-call"],
    ["ERP", "Fortnox demo"],
  ];
  document.getElementById("integrationList").innerHTML = integrations
    .map(([name, status]) => `<div class="integration"><strong>${name}</strong><span>${status}</span></div>`)
    .join("");

  const events = ["customer.updated", "deal.quote.created", "ticket.priority.changed", "portal.consent.accepted"];
  document.getElementById("eventLog").innerHTML = events
    .map((event) => `<div class="event"><span>${event}</span><span>200 OK</span></div>`)
    .join("");

  document.getElementById("featureMatrix").innerHTML = featureGroups
    .map(([group, features]) => `<div class="feature-row"><strong>${group}</strong><span>${features}</span></div>`)
    .join("");
}

function updateQuote() {
  const licenses = Number(document.getElementById("licenseRange").value);
  const modules = Number(document.getElementById("moduleRange").value);
  const price = licenses * 4200 + modules * 51000;
  document.getElementById("quoteOutput").textContent = `Offert: ${formatCurrency(price)}/år`;
}

function handleSearch(event) {
  const query = event.target.value.trim().toLowerCase();
  const resultBox = document.getElementById("searchResults");
  if (!query) {
    resultBox.classList.add("hidden");
    return;
  }

  const matches = searchIndex
    .filter((item) => `${item.label} ${item.meta}`.toLowerCase().includes(query))
    .slice(0, 6);

  resultBox.innerHTML = matches.length
    ? matches.map((item) => `
      <button class="search-result" data-result-view="${item.view}" data-result-id="${item.id || ""}">
        <strong>${item.label}</strong><span class="muted">${item.meta}</span>
      </button>
    `).join("")
    : `<div class="search-result"><strong>Inga träffar</strong><span class="muted">Testa kund, ärende, kampanj eller funktion</span></div>`;
  resultBox.classList.remove("hidden");
}

function setDashboardRole(role) {
  const titles = {
    sales: "Säljvy: dagens kundarbete",
    marketing: "Marketingvy: segment och kampanjer",
    service: "Servicevy: SLA och kunddialoger",
    management: "Ledningsvy: forecast och risk",
  };
  document.getElementById("dashboardTitle").textContent = titles[role];
  document.querySelectorAll(".segment").forEach((segment) => {
    segment.classList.toggle("active", segment.dataset.dashboardRole === role);
  });
  document.getElementById("roleSelect").value = role;
}

function bindEvents() {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", () => switchView(item.dataset.view));
  });

  document.body.addEventListener("click", (event) => {
    const viewLink = event.target.closest("[data-view-link]");
    if (viewLink) switchView(viewLink.dataset.viewLink);

    const customerButton = event.target.closest("[data-customer-id]");
    if (customerButton) {
      state.selectedCustomerId = customerButton.dataset.customerId;
      renderCustomers();
    }

    const result = event.target.closest("[data-result-view]");
    if (result) {
      if (result.dataset.resultId) state.selectedCustomerId = result.dataset.resultId;
      switchView(result.dataset.resultView);
      renderCustomers();
    }

    const dealAction = event.target.closest("[data-action]");
    if (dealAction) {
      const action = dealAction.dataset.action === "esign" ? "eSign-flöde startat" : "Offert skapad från CPQ";
      showToast(action);
    }
  });

  document.getElementById("globalSearch").addEventListener("input", handleSearch);
  document.getElementById("roleSelect").addEventListener("change", (event) => setDashboardRole(event.target.value));
  document.querySelectorAll(".segment").forEach((segment) => {
    segment.addEventListener("click", () => setDashboardRole(segment.dataset.dashboardRole));
  });

  document.getElementById("completeTask").addEventListener("click", () => {
    const next = tasks.findIndex((_, index) => !state.completedTasks.has(index));
    if (next >= 0) state.completedTasks.add(next);
    renderTasks();
    showToast("To-do uppdaterad och kopplad till kundkortet");
  });

  document.getElementById("todoList").addEventListener("change", (event) => {
    const index = Number(event.target.dataset.taskIndex);
    if (event.target.checked) state.completedTasks.add(index);
    else state.completedTasks.delete(index);
    renderTasks();
  });

  document.getElementById("pipelineFilter").addEventListener("change", (event) => {
    state.pipelineFilter = event.target.value;
    renderPipeline();
  });

  document.getElementById("licenseRange").addEventListener("input", updateQuote);
  document.getElementById("moduleRange").addEventListener("input", updateQuote);
  document.getElementById("quoteButton").addEventListener("click", () => showToast("Offertmall fylld med CRM-data och redo för eSign"));
  document.getElementById("quickCreate").addEventListener("click", () => showToast("Snabbskaparen kan lägga till kund, affär, aktivitet eller ärende"));
  document.getElementById("notificationButton").addEventListener("click", () => showToast("3 notiser: offert signerad, SLA risk, ny NPS-respons"));
  document.getElementById("addContact").addEventListener("click", () => showToast("Kontaktformulär öppnat med anpassade fält"));
  document.getElementById("toggleListMode").addEventListener("click", () => {
    state.listMode = state.listMode === "cards" ? "table" : "cards";
    document.getElementById("toggleListMode").textContent = state.listMode === "cards" ? "Tabell" : "Kort";
    showToast(`Vy ändrad till ${state.listMode === "cards" ? "kort" : "tabell"}`);
  });
  document.getElementById("launchCampaign").addEventListener("click", () => showToast("Kampanj startad med segment, eventinbjudan och uppföljningsflöde"));
  document.getElementById("newTicket").addEventListener("click", () => showToast("Nytt ärende skapat från live chat"));
  document.getElementById("prioritizeTickets").addEventListener("click", () => {
    renderTickets(true);
    showToast("Ärendekön prioriterad efter SLA och allvarlighetsgrad");
  });
  document.getElementById("chatEscalate").addEventListener("click", () => showToast("AI-chatten skickades till kundservice med sammanfattning"));
  document.getElementById("runWorkflow").addEventListener("click", () => {
    state.workflowStep = state.workflowStep >= 4 ? 1 : state.workflowStep + 1;
    renderWorkflow();
    showToast("Workflow kördes ett steg framåt");
  });
  document.getElementById("askAi").addEventListener("click", () => showToast("AI-insikt: fokusera på 3 affärer för att nå 92% av forecast"));
  document.getElementById("syncApi").addEventListener("click", () => showToast("REST API och webhooks synkade utan fel"));
}

function renderAll() {
  renderSignals();
  renderTasks();
  renderInbox();
  renderCustomers();
  renderPipeline();
  renderDocuments();
  renderMarketing();
  renderTickets();
  renderWorkflow();
  renderInsights();
  renderPlatform();
  updateQuote();
}

renderAll();
bindEvents();
