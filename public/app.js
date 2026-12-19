"use strict";

/* Ada AI — GNOME-style dashboard controller (no framework, no build step) */
(() => {
  const $ = (id) => document.getElementById(id);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const STORAGE_KEY = "ada.dashboard.settings.v1";

  const I18N = {
    en: {
      activities: "Activities", viewDashboard: "Dashboard", viewCommands: "Commands", viewPlayground: "Playground",
      viewModels: "Models", viewLogs: "Logs", viewSettings: "Settings", viewAbout: "About", connecting: "Connecting…",
      heroTitle: "Ask. Learn. Explore.", heroSubtitle: "A friendly, multilingual assistant powered by OpenRouter. Ask questions on Discord or right here in the playground.",
      openPlayground: "Open playground", browseCommands: "Browse commands", liveStatus: "Live status", refresh: "Refresh",
      servers: "Servers", serversHint: "Communities using Ada", members: "Members", membersHint: "Approximate total",
      uptime: "Uptime", uptimeHint: "Current session", requests: "AI requests", requestsHint: "Since last restart",
      latency: "Avg. latency", latencyHint: "Model response time", chats: "Active chats", chatsHint: "Users with history",
      activity: "Activity", now: "now", systemInfo: "System information", version: "Version", model: "Primary model",
      developer: "Developer", provider: "AI provider", lastUpdate: "Last update", environment: "Environment",
      quickCommands: "Quick commands", clickToView: "Click to view details", commandsTitle: "Commands",
      commandsHint: "Everything you can type in Discord. Use the search or copy a command.", searchCommands: "Search commands…",
      all: "All", ai: "AI", utility: "Utility", playgroundTitle: "Playground",
      playgroundHint: "Try Ada locally. Answers here are simulated unless a live AI key is configured.",
      chatWelcome: "Hi! Ask me about commands, models, GNOME or code.", askPlaceholder: "Ask Ada something…",
      modelsTitle: "AI models", modelsHint: "Ada tries the primary model first, then free fallbacks.",
      primaryModel: "Primary model", primaryModelHint: "Used for every request unless you choose another one with /model.",
      active: "Active", fallbackModels: "Fallback models", modelsNote: "Free model availability and limits are controlled by OpenRouter and can change at any time. Paid fallback is disabled by default.",
      logsTitle: "Activity log", logsHint: "Live, secret-free events from the running Ada process.", live: "Live",
      filterLogs: "Filter logs…", allLevels: "All levels", autoscroll: "Autoscroll", clear: "Clear", waitingLogs: "Waiting for events…",
      settingsTitle: "Settings", settingsHint: "Preferences are stored only in this browser.", appearance: "Appearance",
      theme: "Theme", themeHelp: "Follow the system or choose light / dark.", accent: "Accent color",
      accentHelp: "GTK-style accent for controls and charts.", reduceMotion: "Reduce motion",
      reduceMotionHelp: "Disable animations and transitions.", language: "Language", interfaceLanguage: "Interface language",
      languageHelp: "Ada understands Arabic, Darija, English and French.", auto: "Auto", system: "System", light: "Light", dark: "Dark", dataRefresh: "Data & refresh",
      refreshInterval: "Refresh interval", refreshHelp: "How often public statistics are fetched.",
      resetPrefs: "Reset preferences", resetHelp: "Restore theme, language and timing defaults.", reset: "Reset",
      aboutTagline: "A multilingual Discord assistant with a GNOME-inspired public dashboard.", viewRepo: "View repository",
      seeCommands: "See commands", architecture: "Architecture", techStack: "Tech stack", scorecard: "Quality scorecard",
      scoreHint: "before → after", scoreBot: "Bot core & commands", scoreUi: "Dashboard design",
      scoreOrg: "Code organization", scoreSecurity: "Security & privacy", scoreDocs: "Documentation",
      workspace: "Workspace 1", applications: "Applications", overviewHint: "Choose an app · Esc to close the overview",
      windowClosed: "Ada's window is closed.", reopen: "Open Ada AI",
      online: "Ada is online", offline: "Dashboard offline · preview data", demo: "Demo mode",
      copied: "Command copied", refreshed: "Data refreshed", settingsSaved: "Preferences saved",
      themeChanged: "Theme updated", langChanged: "Language updated", previewMode: "Preview (no server)",
    },
    ar: {
      activities: "الأنشطة", viewDashboard: "لوحة التحكم", viewCommands: "الأوامر", viewPlayground: "مساحة التجربة",
      viewModels: "النماذج", viewLogs: "السجلات", viewSettings: "الإعدادات", viewAbout: "حول", connecting: "جارٍ الاتصال…",
      heroTitle: "اسأل. تعلّم. استكشف.", heroSubtitle: "مساعد ذكي متعدد اللغات يعمل بـ OpenRouter. اسأل آدا على Discord أو هنا مباشرة.",
      openPlayground: "افتح مساحة التجربة", browseCommands: "تصفح الأوامر", liveStatus: "الحالة المباشرة", refresh: "تحديث",
      servers: "السيرفرات", serversHint: "المجتمعات التي تستخدم آدا", members: "الأعضاء", membersHint: "العدد التقريبي",
      uptime: "وقت التشغيل", uptimeHint: "الجلسة الحالية", requests: "طلبات الذكاء", requestsHint: "منذ آخر إعادة تشغيل",
      latency: "متوسط الاستجابة", latencyHint: "زمن رد النموذج", chats: "المحادثات النشطة", chatsHint: "المستخدمون الذين لديهم سجل",
      activity: "النشاط", now: "الآن", systemInfo: "معلومات النظام", version: "الإصدار", model: "النموذج الأساسي",
      developer: "المطوّر", provider: "مزوّد الذكاء", lastUpdate: "آخر تحديث", environment: "البيئة",
      quickCommands: "أوامر سريعة", clickToView: "انقر لعرض التفاصيل", commandsTitle: "الأوامر",
      commandsHint: "كل ما يمكنك كتابته على Discord. ابحث أو انسخ الأمر.", searchCommands: "ابحث عن أمر…",
      all: "الكل", ai: "ذكاء", utility: "أدوات", playgroundTitle: "مساحة التجربة",
      playgroundHint: "جرّب آدا محلياً. الإجابات هنا محاكاة ما لم يتم إعداد مفتاح ذكاء حقيقي.",
      chatWelcome: "مرحباً! اسألني عن الأوامر أو النماذج أو GNOME أو البرمجة.", askPlaceholder: "اسأل آدا شيئاً…",
      modelsTitle: "نماذج الذكاء", modelsHint: "تجرّب آدا النموذج الأساسي أولاً، ثم النماذج المجانية الاحتياطية.",
      primaryModel: "النموذج الأساسي", primaryModelHint: "يُستخدم في كل طلب إلا إذا اخترت نموذجاً آخر بـ /model.",
      active: "نشط", fallbackModels: "النماذج الاحتياطية", modelsNote: "توفر النماذج المجانية وحدودها يتحكم بها OpenRouter وقد تتغير في أي وقت. البديل المدفوع معطّل افتراضياً.",
      logsTitle: "سجل النشاط", logsHint: "أحداث حية وخالية من الأسرار من عملية آدا الشغالة.", live: "مباشر",
      filterLogs: "تصفية السجلات…", allLevels: "كل المستويات", autoscroll: "تمرير تلقائي", clear: "مسح", waitingLogs: "بانتظار الأحداث…",
      settingsTitle: "الإعدادات", settingsHint: "التفضيلات محفوظة في هذا المتصفح فقط.", appearance: "المظهر",
      theme: "السمة", themeHelp: "اتبع النظام أو اختر فاتح / داكن.", accent: "لون التمييز",
      accentHelp: "لون بأسلوب GTK للعناصر والرسوم البيانية.", reduceMotion: "تقليل الحركة",
      reduceMotionHelp: "تعطيل الحركات والانتقالات.", language: "اللغة", interfaceLanguage: "لغة الواجهة",
      languageHelp: "آدا تفهم العربية والدارجة والإنجليزية والفرنسية.", auto: "تلقائي", system: "النظام", light: "فاتح", dark: "داكن", dataRefresh: "البيانات والتحديث",
      refreshInterval: "فترة التحديث", refreshHelp: "كم مرة تُجلب الإحصاءات العامة.",
      resetPrefs: "إعادة التفضيلات", resetHelp: "استعادة السمة واللغة والوقت الافتراضي.", reset: "إعادة ضبط",
      aboutTagline: "مساعد Discord متعدد اللغات بواجهة عامة مستوحاة من GNOME.", viewRepo: "عرض المستودع",
      seeCommands: "عرض الأوامر", architecture: "البنية", techStack: "التقنيات", scorecard: "بطاقة الجودة",
      scoreHint: "قبل → بعد", scoreBot: "نواة البوت والأوامر", scoreUi: "تصميم اللوحة",
      scoreOrg: "تنظيم الكود", scoreSecurity: "الأمان والخصوصية", scoreDocs: "التوثيق",
      workspace: "مساحة العمل ١", applications: "التطبيقات", overviewHint: "اختر تطبيقاً · Esc لإغلاق النظرة العامة",
      windowClosed: "نافذة آدا مغلقة.", reopen: "افتح آدا AI",
      online: "آدا متصلة", offline: "اللوحة غير متصلة · بيانات معاينة", demo: "وضع التجربة",
      copied: "تم نسخ الأمر", refreshed: "تم تحديث البيانات", settingsSaved: "تم حفظ التفضيلات",
      themeChanged: "تم تغيير السمة", langChanged: "تم تغيير اللغة", previewMode: "معاينة (بدون خادم)",
    },
    fr: {
      activities: "Activités", viewDashboard: "Tableau de bord", viewCommands: "Commandes", viewPlayground: "Bac à sable",
      viewModels: "Modèles", viewLogs: "Journaux", viewSettings: "Paramètres", viewAbout: "À propos", connecting: "Connexion…",
      heroTitle: "Demandez. Apprenez. Explorez.", heroSubtitle: "Un assistant multilingue alimenté par OpenRouter. Posez vos questions sur Discord ou ici même.",
      openPlayground: "Ouvrir le bac à sable", browseCommands: "Voir les commandes", liveStatus: "État en direct", refresh: "Actualiser",
      servers: "Serveurs", serversHint: "Communautés utilisant Ada", members: "Membres", membersHint: "Total approximatif",
      uptime: "Disponibilité", uptimeHint: "Session actuelle", requests: "Requêtes IA", requestsHint: "Depuis le redémarrage",
      latency: "Latence moyenne", latencyHint: "Temps de réponse du modèle", chats: "Conversations actives", chatsHint: "Utilisateurs avec historique",
      activity: "Activité", now: "maintenant", systemInfo: "Informations système", version: "Version", model: "Modèle principal",
      developer: "Développeur", provider: "Fournisseur IA", lastUpdate: "Dernière mise à jour", environment: "Environnement",
      quickCommands: "Commandes rapides", clickToView: "Cliquez pour les détails", commandsTitle: "Commandes",
      commandsHint: "Tout ce que vous pouvez taper sur Discord. Recherchez ou copiez une commande.", searchCommands: "Rechercher une commande…",
      all: "Tout", ai: "IA", utility: "Utilitaires", playgroundTitle: "Bac à sable",
      playgroundHint: "Essayez Ada localement. Les réponses sont simulées sans clé IA configurée.",
      chatWelcome: "Bonjour ! Demandez-moi des commandes, des modèles, GNOME ou du code.", askPlaceholder: "Posez une question à Ada…",
      modelsTitle: "Modèles IA", modelsHint: "Ada essaie d'abord le modèle principal, puis des modèles gratuits.",
      primaryModel: "Modèle principal", primaryModelHint: "Utilisé pour chaque requête sauf si vous choisissez un autre modèle avec /model.",
      active: "Actif", fallbackModels: "Modèles de secours", modelsNote: "La disponibilité des modèles gratuits dépend d'OpenRouter et peut changer. Le secours payant est désactivé par défaut.",
      logsTitle: "Journal d'activité", logsHint: "Événements en direct et sans secrets du processus Ada.", live: "En direct",
      filterLogs: "Filtrer les journaux…", allLevels: "Tous les niveaux", autoscroll: "Défilement auto", clear: "Effacer", waitingLogs: "En attente d'événements…",
      settingsTitle: "Paramètres", settingsHint: "Préférences stockées uniquement dans ce navigateur.", appearance: "Apparence",
      theme: "Thème", themeHelp: "Suivez le système ou choisissez clair / sombre.", accent: "Couleur d'accent",
      accentHelp: "Accent de style GTK pour les contrôles et graphiques.", reduceMotion: "Réduire les animations",
      reduceMotionHelp: "Désactiver les animations et transitions.", language: "Langue", interfaceLanguage: "Langue de l'interface",
      languageHelp: "Ada comprend l'arabe, le darija, l'anglais et le français.", auto: "Auto", system: "Système", light: "Clair", dark: "Sombre", dataRefresh: "Données & actualisation",
      refreshInterval: "Intervalle d'actualisation", refreshHelp: "Fréquence de récupération des statistiques publiques.",
      resetPrefs: "Réinitialiser", resetHelp: "Restaurer le thème, la langue et l'intervalle par défaut.", reset: "Réinitialiser",
      aboutTagline: "Un assistant Discord multilingue avec un tableau de bord inspiré de GNOME.", viewRepo: "Voir le dépôt",
      seeCommands: "Voir les commandes", architecture: "Architecture", techStack: "Technologies", scorecard: "Bilan de qualité",
      scoreHint: "avant → après", scoreBot: "Noyau & commandes", scoreUi: "Design du tableau de bord",
      scoreOrg: "Organisation du code", scoreSecurity: "Sécurité & confidentialité", scoreDocs: "Documentation",
      workspace: "Espace de travail 1", applications: "Applications", overviewHint: "Choisissez une app · Échap pour fermer",
      windowClosed: "La fenêtre d'Ada est fermée.", reopen: "Ouvrir Ada AI",
      online: "Ada est en ligne", offline: "Hors ligne · données de prévisualisation", demo: "Mode démo",
      copied: "Commande copiée", refreshed: "Données actualisées", settingsSaved: "Préférences enregistrées",
      themeChanged: "Thème modifié", langChanged: "Langue modifiée", previewMode: "Aperçu (sans serveur)",
    },
  };

  const DEFAULT_SETTINGS = { theme: "system", accent: "blue", lang: "auto", refresh: 15000, reduceMotion: false };
  const AI_COMMANDS = new Set(["ask", "summarize", "code", "translate", "model", "models"]);

  const FALLBACK_COMMANDS = [
    { name: "ask", description: "Ask Ada a question", options: ["question (required)", "model", "private"] },
    { name: "reset", description: "Clear your conversation with Ada", options: [] },
    { name: "history", description: "See your conversation statistics", options: [] },
    { name: "about", description: "Information about Ada AI", options: [] },
    { name: "help", description: "List all available commands", options: [] },
    { name: "ping", description: "Check Ada's latency", options: [] },
    { name: "status", description: "Show public bot statistics", options: [] },
    { name: "models", description: "List the current and fallback AI models", options: [] },
    { name: "model", description: "Choose your preferred AI model", options: ["model (required)"] },
    { name: "summarize", description: "Summarize a text with Ada", options: ["text (required)"] },
    { name: "code", description: "Ask Ada for code", options: ["question (required)", "language"] },
    { name: "translate", description: "Translate text with Ada", options: ["text (required)", "target (required)"] },
  ];

  const FALLBACK_STATUS = {
    name: "Ada AI", version: "2.0.0", developer: "mouadzerk", developerFullName: "Zerouki Ahmed Mouad",
    status: "preview", uptimeSeconds: 0, serverCount: 0, memberCount: 0, latencyMs: null,
    model: "openrouter/free", requests: 0, failures: 0, averageLatencyMs: 0, activeConversations: 0,
    demoMode: true, updatedAt: new Date().toISOString(), timeline: [],
  };

  let settings = loadSettings();
  let refreshTimer = null;
  let logSource = null;
  let logPollTimer = null;
  const state = {
    view: "dashboard",
    status: null,
    commands: FALLBACK_COMMANDS,
    models: null,
    logs: [],
    chart: Array.from({ length: 24 }, () => 0),
    windowOpen: true,
    maximized: false,
    logFilter: { level: "all", search: "" },
  };

  /* ------------------ storage & preferences ------------------ */
  function loadSettings() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        theme: ["system", "light", "dark"].includes(parsed.theme) ? parsed.theme : DEFAULT_SETTINGS.theme,
        accent: ["blue", "purple", "green", "orange", "red"].includes(parsed.accent) ? parsed.accent : DEFAULT_SETTINGS.accent,
        lang: ["auto", "en", "ar", "fr"].includes(parsed.lang) ? parsed.lang : DEFAULT_SETTINGS.lang,
        refresh: [5000, 15000, 30000, 60000].includes(Number(parsed.refresh)) ? Number(parsed.refresh) : DEFAULT_SETTINGS.refresh,
        reduceMotion: Boolean(parsed.reduceMotion),
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch { /* storage may be disabled */ }
  }

  function currentLang() {
    if (settings.lang !== "auto") return settings.lang;
    const nav = (navigator.language || "en").toLowerCase();
    if (nav.startsWith("ar")) return "ar";
    if (nav.startsWith("fr")) return "fr";
    return "en";
  }

  function t(key) {
    return I18N[currentLang()]?.[key] || I18N.en[key] || key;
  }

  function resolveTheme() {
    if (settings.theme !== "system") return settings.theme;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function setActiveSegment(id, value) {
    $$(`#${id} button`).forEach((button) => button.classList.toggle("active", button.dataset.value === value));
  }

  function applySettings({ announce = false } = {}) {
    const root = document.documentElement;
    root.dataset.theme = resolveTheme();
    root.dataset.accent = settings.accent;
    root.dataset.reduceMotion = String(settings.reduceMotion);
    $("themeIcon").querySelector("use").setAttribute("href", `#icon-${resolveTheme() === "dark" ? "sun" : "moon"}`);
    setActiveSegment("themeSegment", settings.theme);
    setActiveSegment("langSegment", settings.lang);
    $$("#accentPicker button").forEach((button) => button.classList.toggle("active", button.dataset.value === settings.accent));
    $("refreshSelect").value = String(settings.refresh);
    $("reduceMotion").checked = settings.reduceMotion;
    applyI18n();
    if (announce) saveSettings();
    scheduleRefresh();
  }

  function applyI18n() {
    const lang = currentLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    const active = $(`view-${state.view}`);
    if (active) {
      $("viewTitle").textContent = t(active.dataset.title);
      $("topbarAppName").textContent = t(active.dataset.title);
    }
    buildAppGrid();
    if (state.status) setConnection(state.status.status);
    renderCommands();
    renderLogs();
    updateClock();
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]);
  }

  function toast(message, icon = "icon-check") {
    const node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = `<svg class="icon tiny"><use href="#${icon}"/></svg><span>${escapeHtml(message)}</span>`;
    $("toasts").appendChild(node);
    setTimeout(() => {
      node.classList.add("leaving");
      setTimeout(() => node.remove(), 220);
    }, 2600);
  }

  /* ------------------ shell: clock, views, overview ------------------ */
  function updateClock() {
    const now = new Date();
    const lang = currentLang();
    $("clockTime").textContent = now.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
    $("clockDate").textContent = now.toLocaleDateString(lang, { day: "2-digit", month: "short" });
  }

  function buildAppGrid() {
    const grid = $("appGrid");
    grid.innerHTML = "";
    $$(".view").forEach((view) => {
      const name = view.id.replace("view-", "");
      const button = document.createElement("button");
      button.className = "app-tile";
      button.dataset.view = name;
      button.innerHTML = `<span class="tile-icon"><svg class="icon"><use href="#${view.dataset.icon}"/></svg></span><span>${escapeHtml(t(view.dataset.title))}</span>`;
      button.addEventListener("click", () => setView(name));
      grid.appendChild(button);
    });
  }

  function openOverview() {
    if (!state.windowOpen) openWindow();
    $("overview").classList.remove("hidden");
    buildAppGrid();
  }

  function closeOverview() {
    $("overview").classList.add("hidden");
  }

  function setView(name) {
    const view = $(`view-${name}`);
    if (!view) return;
    if (!state.windowOpen) openWindow();
    state.view = name;
    $$(".view").forEach((item) => item.classList.toggle("active", item.id === `view-${name}`));
    $$(".dock-app[data-view]").forEach((button) => button.classList.toggle("active", button.dataset.view === name));
    $("viewTitle").textContent = t(view.dataset.title);
    $("topbarAppName").textContent = t(view.dataset.title);
    $("titleIcon").querySelector("use").setAttribute("href", `#${view.dataset.icon}`);
    $("windowContent").scrollTop = 0;
    closeOverview();

    if (name === "commands") renderCommands();
    if (name === "models" && !state.models) loadModels();
    if (name === "logs") renderLogs();
  }

  function closeWindow() {
    state.windowOpen = false;
    $("appWindow").classList.add("minimized");
    $("closedPlaceholder").classList.remove("hidden");
  }

  function openWindow() {
    state.windowOpen = true;
    $("appWindow").classList.remove("minimized");
    $("closedPlaceholder").classList.add("hidden");
  }

  /* ------------------ status ------------------ */
  function formatNumber(value) {
    return new Intl.NumberFormat(currentLang()).format(Number(value) || 0);
  }

  function formatUptime(seconds) {
    const s = Math.max(0, Number(seconds) || 0);
    const days = Math.floor(s / 86400);
    const hours = Math.floor((s % 86400) / 3600);
    const minutes = Math.floor((s % 3600) / 60);
    if (days) return `${days}j ${hours}h`;
    if (hours) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  }

  function setConnection(status) {
    const dot = $("connectionBadge").querySelector(".dot");
    const online = status === "online";
    const offline = status === "offline" || status === "preview";
    dot.className = `dot ${online ? "online" : offline ? "offline" : "pulse"}`;
    $("connectionText").textContent = status === "demo"
      ? t("demo")
      : online ? t("online") : offline ? t("offline") : t("connecting");
  }

  function renderChart(values) {
    const points = values.slice(-24);
    if (!points.length) points.push(0);
    const max = Math.max(1, ...points);
    const coords = points.map((value, index) => {
      const x = points.length === 1 ? 300 : (index / (points.length - 1)) * 300;
      const y = 84 - (value / max) * 68;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    $("chartLine").setAttribute("points", coords.join(" "));
    $("chartArea").setAttribute("d", `M0,90 L${coords.join(" L")} L300,90 Z`);
  }

  function renderStatus(data, preview = false) {
    $("statServers").textContent = formatNumber(data.serverCount);
    $("statMembers").textContent = formatNumber(data.memberCount);
    $("statUptime").textContent = formatUptime(data.uptimeSeconds);
    $("statRequests").textContent = formatNumber(data.requests);
    $("statLatency").textContent = data.averageLatencyMs ? `${formatNumber(data.averageLatencyMs)}ms` : "—";
    $("statChats").textContent = formatNumber(data.activeConversations);
    $("infoVersion").textContent = data.version || "—";
    $("infoModel").textContent = data.model || "—";
    $("infoDeveloper").textContent = data.developerFullName || data.developer || "—";
    $("infoUpdated").textContent = data.updatedAt ? new Date(data.updatedAt).toLocaleTimeString(currentLang()) : "—";
    $("infoEnvironment").textContent = preview ? t("previewMode") : data.demoMode ? t("demo") : "Render / Node.js";
    $("activityWindow").textContent = preview ? t("previewMode") : "5s × 24";
    if (Array.isArray(data.timeline) && data.timeline.length) {
      state.chart = data.timeline.map((item) => item.requests);
    } else {
      state.chart = [...state.chart.slice(1), Math.floor(Math.random() * 4)];
    }
    renderChart(state.chart);
    setConnection(preview ? "preview" : data.status);
  }

  async function refreshStatus(manual = false) {
    try {
      const response = await fetch("/api/status", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      state.status = data;
      renderStatus(data);
      if (manual) toast(t("refreshed"));
    } catch {
      if (!state.status) state.status = { ...FALLBACK_STATUS, updatedAt: new Date().toISOString() };
      renderStatus(state.status, true);
      if (manual) toast(t("offline"), "icon-wifi");
    }
  }

  function scheduleRefresh() {
    if (refreshTimer) clearInterval(refreshTimer);
    refreshTimer = setInterval(() => refreshStatus(), settings.refresh);
  }

  /* ------------------ commands ------------------ */
  async function loadCommands() {
    try {
      const response = await fetch("/api/commands", { cache: "no-store" });
      if (!response.ok) throw new Error("unavailable");
      const data = await response.json();
      if (Array.isArray(data.commands) && data.commands.length) state.commands = data.commands;
    } catch { /* keep built-in list */ }
    renderCommands();
  }

  function renderCommands() {
    const list = $("commandList");
    if (!list) return;
    const query = $("commandSearch")?.value.trim().toLowerCase() || "";
    const filter = $("commandFilters")?.querySelector(".active")?.dataset.filter || "all";

    const visible = state.commands.filter((command) => {
      const matchesText = `${command.name} ${command.description}`.toLowerCase().includes(query);
      const matchesFilter = filter === "all" || (filter === "ai" ? AI_COMMANDS.has(command.name) : !AI_COMMANDS.has(command.name));
      return matchesText && matchesFilter;
    });

    $("commandCount").textContent = `${visible.length}/${state.commands.length}`;
    list.innerHTML = visible.length
      ? visible.map((command) => {
          const options = (command.options || []).map((option) => option.name || option).join(" · ");
          return `<article class="command-row">
            <span class="command-name">/${escapeHtml(command.name)}</span>
            <div class="command-info"><strong>${escapeHtml(command.description)}</strong>${options ? `<div class="command-opts">${escapeHtml(options)}</div>` : ""}</div>
            <button class="icon-btn" data-copy="${escapeHtml(command.name)}" title="Copy"><svg class="icon tiny"><use href="#icon-copy"/></svg></button>
          </article>`;
        }).join("")
      : `<div class="log-empty" style="padding:30px;text-align:center">No matching command.</div>`;
  }

  async function copyCommand(name) {
    const text = `/${name}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const field = document.createElement("textarea");
      field.value = text;
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    toast(t("copied"));
  }

  /* ------------------ playground ------------------ */
  function appendChat(role, text, typing = false) {
    const message = document.createElement("div");
    message.className = `chat-msg ${role}`;
    const clean = String(text).replace(/\*\*/g, "").replace(/\*/g, "");
    message.innerHTML = `<span class="avatar"><svg class="icon tiny"><use href="#icon-${role === "user" ? "apps" : "ada"}"/></svg></span>
      <div class="bubble ${typing ? "typing" : ""}"><strong>${role === "user" ? "You" : "Ada"}</strong><p>${escapeHtml(clean)}</p></div>`;
    $("chatLog").appendChild(message);
    $("chatLog").scrollTop = $("chatLog").scrollHeight;
    return message;
  }

  function localDemoAnswer(question) {
    const q = question.toLowerCase();
    if (/^(مرحبا|سلام|salam|hello|hi|bonjour)/i.test(q)) return "أهلاً! أنا آدا.\nHello! I'm Ada — ask me about commands, models or code.\nBonjour ! Je suis Ada.";
    if (/command|أمر|أوامر|commande/.test(q)) return "Try /ask, /reset, /history, /model, /models, /summarize, /code, /translate, /help — or just send a DM.";
    if (/gnome|linux|ديسكتوب|desktop|adwaita/.test(q)) return "GNOME uses Adwaita: a top panel, Activities overview, dock, rounded GTK surfaces and light/dark themes. This dashboard follows that style.";
    if (/model|نموذج|modèle/.test(q)) return "Ada tries the primary OpenRouter model first, then free fallbacks. Use /models to list them and /model to choose.";
    return "This is a local demo answer. Connect an OpenRouter key to get real AI answers.\n\n— Ada AI · demo mode";
  }

  async function askDemo(question) {
    if (!question.trim()) return;
    appendChat("user", question);
    const typing = appendChat("bot", "…", true);
    let answer;
    try {
      const response = await fetch("/api/demo/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!response.ok) throw new Error("unavailable");
      const data = await response.json();
      answer = data.answer;
    } catch {
      answer = localDemoAnswer(question);
    }
    typing.remove();
    appendChat("bot", answer);
  }

  /* ------------------ models ------------------ */
  async function loadModels() {
    const fallback = { primary: state.status?.model || "openrouter/free", free: [], paidFallback: false, cached: false, cachedAt: null };
    try {
      const response = await fetch("/api/models", { cache: "no-store" });
      if (!response.ok) throw new Error("unavailable");
      state.models = await response.json();
    } catch {
      state.models = fallback;
    }
    renderModels();
  }

  function renderModels() {
    if (!state.models) return;
    $("primaryModelName").textContent = state.models.primary || "—";
    const list = state.models.free || [];
    $("modelCount").textContent = `${list.length}`;
    $("modelList").innerHTML = list.length
      ? list.map((model) => `<div class="model-row"><svg class="icon tiny"><use href="#icon-models"/></svg><code>${escapeHtml(model)}</code><span class="tag">free</span></div>`).join("")
      : `<div class="log-empty" style="padding:18px;text-align:center">No fallback models available right now.</div>`;
  }

  /* ------------------ logs ------------------ */
  function renderLogs() {
    const consoleEl = $("logConsole");
    if (!consoleEl) return;
    const { level, search } = state.logFilter;
    const visible = state.logs.filter((entry) => {
      const matchesLevel = level === "all" || entry.level === level;
      const haystack = `${entry.level} ${entry.message} ${JSON.stringify(entry.meta || {})}`;
      return matchesLevel && haystack.toLowerCase().includes(search);
    });

    if (!visible.length) {
      consoleEl.innerHTML = `<div class="log-empty">${escapeHtml(t("waitingLogs"))}</div>`;
      return;
    }

    consoleEl.innerHTML = visible.map((entry) => {
      const time = new Date(entry.timestamp).toLocaleTimeString(currentLang(), { hour12: false });
      const meta = entry.meta && Object.keys(entry.meta).length ? ` ${escapeHtml(JSON.stringify(entry.meta))}` : "";
      return `<div class="log-line"><span class="log-time">${escapeHtml(time)}</span><span class="log-level ${escapeHtml(entry.level)}">${escapeHtml(entry.level.toUpperCase())}</span><span class="log-message">${escapeHtml(entry.message)}<span class="log-meta">${meta}</span></span></div>`;
    }).join("");

    if ($("logAutoscroll").checked) consoleEl.scrollTop = consoleEl.scrollHeight;
  }

  function pushLog(entry) {
    state.logs.push(entry);
    if (state.logs.length > 300) state.logs.shift();
    renderLogs();
  }

  function pollLogs() {
    if (logPollTimer) clearInterval(logPollTimer);
    logPollTimer = setInterval(async () => {
      try {
        const response = await fetch("/api/logs?limit=120", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        state.logs = (data.entries || []).slice().reverse();
        renderLogs();
      } catch { /* offline */ }
    }, 5000);
  }

  function connectLogs() {
    if (location.protocol === "file:" || !("EventSource" in window)) {
      pollLogs();
      return;
    }
    try {
      logSource = new EventSource("/api/logs/stream");
      logSource.onmessage = (event) => {
        try { pushLog(JSON.parse(event.data)); } catch { /* ignore malformed frame */ }
      };
      logSource.onerror = () => {
        logSource?.close();
        logSource = null;
        pollLogs();
      };
    } catch {
      pollLogs();
    }
  }

  /* ------------------ event wiring ------------------ */
  function wireEvents() {
    $$(".dock-app[data-view]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
    $$("[data-go]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.go)));
    $("activitiesBtn").addEventListener("click", () => $("overview").classList.contains("hidden") ? openOverview() : closeOverview());
    $("appsBtn").addEventListener("click", openOverview);
    $("overview").addEventListener("click", (event) => { if (event.target === $("overview")) closeOverview(); });

    $("minBtn").addEventListener("click", closeWindow);
    $("closeBtn").addEventListener("click", closeWindow);
    $("maxBtn").addEventListener("click", () => {
      state.maximized = !state.maximized;
      $("appWindow").classList.toggle("maximized", state.maximized);
      $("maxBtn").querySelector("use").setAttribute("href", `#icon-${state.maximized ? "restore" : "maximize"}`);
      $("maxBtn").title = state.maximized ? "Restore" : "Maximize";
    });
    $("reopenBtn").addEventListener("click", openWindow);
    $("powerBtn").addEventListener("click", closeWindow);

    $("themeBtn").addEventListener("click", () => {
      settings.theme = resolveTheme() === "dark" ? "light" : "dark";
      applySettings({ announce: true });
      toast(t("themeChanged"));
    });
    $("langBtn").addEventListener("click", () => {
      const order = ["auto", "en", "ar", "fr"];
      settings.lang = order[(order.indexOf(settings.lang) + 1) % order.length];
      applySettings({ announce: true });
      $("langBtn").textContent = currentLang().toUpperCase();
      toast(t("langChanged"), "icon-globe");
    });
    $$("#themeSegment button").forEach((button) => button.addEventListener("click", () => {
      settings.theme = button.dataset.value;
      applySettings({ announce: true });
    }));
    $$("#langSegment button").forEach((button) => button.addEventListener("click", () => {
      settings.lang = button.dataset.value;
      applySettings({ announce: true });
      $("langBtn").textContent = currentLang().toUpperCase();
    }));
    $$("#accentPicker button").forEach((button) => button.addEventListener("click", () => {
      settings.accent = button.dataset.value;
      applySettings({ announce: true });
    }));
    $("reduceMotion").addEventListener("change", (event) => {
      settings.reduceMotion = event.target.checked;
      applySettings({ announce: true });
    });
    $("refreshSelect").addEventListener("change", (event) => {
      settings.refresh = Number(event.target.value);
      applySettings({ announce: true });
    });
    $("resetSettings").addEventListener("click", () => {
      settings = { ...DEFAULT_SETTINGS };
      applySettings({ announce: true });
      $("langBtn").textContent = currentLang().toUpperCase();
      toast(t("settingsSaved"));
    });

    $("refreshBtn").addEventListener("click", () => refreshStatus(true));
    $("refreshModels").addEventListener("click", async () => {
      try {
        const response = await fetch("/api/models?force=1");
        if (response.ok) state.models = await response.json();
      } catch { /* keep state */ }
      renderModels();
      toast(t("refreshed"));
    });

    $("commandSearch").addEventListener("input", renderCommands);
    $$("#commandFilters button").forEach((button) => button.addEventListener("click", () => {
      $$("#commandFilters button").forEach((item) => item.classList.toggle("active", item === button));
      renderCommands();
    }));
    $("commandList").addEventListener("click", (event) => {
      const button = event.target.closest("[data-copy]");
      if (button) copyCommand(button.dataset.copy);
    });
    $$("#quickChips .chip").forEach((chip) => chip.addEventListener("click", () => {
      setView("commands");
      $("commandSearch").value = `/${chip.dataset.command}`;
      renderCommands();
    }));

    $("chatForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const input = $("chatInput");
      const question = input.value.trim();
      if (!question) return;
      input.value = "";
      askDemo(question);
    });
    $$("#chatSuggestions .chip").forEach((chip) => chip.addEventListener("click", () => {
      $("chatInput").value = chip.dataset.prompt;
      $("chatInput").focus();
    }));

    $("logSearch").addEventListener("input", (event) => {
      state.logFilter.search = event.target.value.toLowerCase();
      renderLogs();
    });
    $("logLevel").addEventListener("change", (event) => {
      state.logFilter.level = event.target.value;
      renderLogs();
    });
    $("clearLogs").addEventListener("click", () => { state.logs = []; renderLogs(); });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeOverview();
      if (event.key === "/" && state.view === "commands" && !/^(INPUT|TEXTAREA|SELECT)$/i.test(document.activeElement?.tagName || "")) {
        event.preventDefault();
        $("commandSearch").focus();
      }
    });

    window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", () => {
      if (settings.theme === "system") applySettings();
    });
  }

  /* ------------------ boot ------------------ */
  function boot() {
    wireEvents();
    applySettings();
    $("langBtn").textContent = currentLang().toUpperCase();
    buildAppGrid();
    updateClock();
    setInterval(updateClock, 1000);
    refreshStatus();
    loadCommands();
    connectLogs();
  }

  boot();
})();
