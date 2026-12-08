// ============================================================
// Portfolio — Alya KIEMDE
// ============================================================

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Langue FR / EN (mémorisée) ----------
function getSavedLang() {
  try { return localStorage.getItem("lang"); } catch (e) { return null; }
}
function setLang(lang) {
  root.lang = lang;
  try { localStorage.setItem("lang", lang); } catch (e) {}
  restartTyping();
  moveTabIndicator();
}
const browserLang = (navigator.language || "fr").toLowerCase().startsWith("fr") ? "fr" : "en";
root.lang = getSavedLang() || browserLang;

document.getElementById("langToggle").addEventListener("click", () => {
  setLang(root.lang === "fr" ? "en" : "fr");
});

// ---------- Texte qui s'écrit tout seul ----------
const words = {
  fr: ["des applications web.", "des applications mobiles.", "des solutions d'IA.", "des systèmes et réseaux.", "de l'impact local."],
  en: ["web applications.", "mobile apps.", "AI solutions.", "systems & networks.", "local impact."],
};
const typedEl = document.getElementById("typed");
let typingTimer = null;

function restartTyping() {
  clearTimeout(typingTimer);
  const list = words[root.lang] || words.fr;
  if (reduceMotion) { typedEl.textContent = list[0]; return; }
  let w = 0, c = 0, deleting = false;
  const tick = () => {
    const word = list[w];
    c += deleting ? -1 : 1;
    typedEl.textContent = word.slice(0, c);
    let delay = deleting ? 40 : 85;
    if (!deleting && c === word.length) { deleting = true; delay = 1600; }
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % list.length; delay = 350; }
    typingTimer = setTimeout(tick, delay);
  };
  typedEl.textContent = "";
  typingTimer = setTimeout(tick, 900);
}
restartTyping();

// ---------- Réseau de particules (hero) ----------
(function network() {
  const canvas = document.getElementById("network");
  const ctx = canvas.getContext("2d");
  const hero = canvas.parentElement;
  let w, h, dpr, nodes = [];
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(90, (w * h) / 16000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .45, vy: (Math.random() - .5) * .45,
      r: Math.random() * 2.2 + 1.2,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const max = 150;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < max) {
          ctx.strokeStyle = `rgba(255,149,5,${(1 - d / max) * .55})`;
          ctx.lineWidth = .8;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 190) {
        ctx.strokeStyle = `rgba(255,255,255,${(1 - md / 190) * .5})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    for (const n of nodes) {
      ctx.fillStyle = "rgba(225,228,235,.85)";
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      if (!reduceMotion) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
    }
  }

  let running = true;
  function loop() { if (running) draw(); requestAnimationFrame(loop); }

  // N'anime que lorsque le hero est visible (économie de batterie)
  new IntersectionObserver(([e]) => { running = e.isIntersecting; }).observe(hero);
  hero.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener("mouseleave", () => { mouse.x = mouse.y = -9999; });
  window.addEventListener("resize", resize);
  resize();
  if (reduceMotion) draw(); else loop();
})();

// ---------- Navigation : fond au défilement, lien actif, progression ----------
const nav = document.getElementById("nav");
const progress = document.getElementById("progress");
const toTop = document.getElementById("toTop");
const statsBand = document.querySelector(".stats-band");
const navAnchors = [...document.querySelectorAll(".nav-links a")];
const sections = navAnchors.map((a) => document.querySelector(a.getAttribute("href")));

function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle("scrolled", y > 40);
  toTop.classList.toggle("show", y > 600);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";

  let current = 0;
  sections.forEach((s, i) => { if (s && s.offsetTop - 120 <= y) current = i; });
  navAnchors.forEach((a, i) => a.classList.toggle("active", i === current));

  if (statsBand && !reduceMotion) {
    const r = statsBand.getBoundingClientRect();
    statsBand.style.setProperty("--parallax", `${(r.top - window.innerHeight / 2) * -0.25}px`);
  }
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- Menu mobile ----------
const navLinks = document.getElementById("navLinks");
const menuToggle = document.getElementById("menuToggle");
menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.classList.toggle("open", open);
  nav.classList.toggle("menu-open", open);
});
navAnchors.forEach((a) => a.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle.classList.remove("open");
  nav.classList.remove("menu-open");
}));

// ---------- Onglets « À propos » ----------
const tabs = [...document.querySelectorAll(".tab")];
const indicator = document.getElementById("tabIndicator");
function moveTabIndicator() {
  const active = document.querySelector(".tab.active");
  if (!active || !indicator) return;
  indicator.style.width = active.offsetWidth + "px";
  indicator.style.transform = `translateX(${active.offsetLeft - 6}px)`;
}
tabs.forEach((tab) => tab.addEventListener("click", () => {
  tabs.forEach((t) => t.classList.toggle("active", t === tab));
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === tab.dataset.tab));
  moveTabIndicator();
}));
window.addEventListener("resize", moveTabIndicator);
window.addEventListener("load", moveTabIndicator);
moveTabIndicator();

// ---------- Filtres du portfolio ----------
const filters = [...document.querySelectorAll(".filter")];
const projects = [...document.querySelectorAll(".project")];
filters.forEach((btn) => btn.addEventListener("click", () => {
  filters.forEach((b) => b.classList.toggle("active", b === btn));
  const f = btn.dataset.filter;
  projects.forEach((p) => {
    const show = f === "all" || p.dataset.cat.split(" ").includes(f);
    p.classList.toggle("hidden", !show);
    if (show) { p.classList.remove("visible"); requestAnimationFrame(() => p.classList.add("visible")); }
  });
}));

// ---------- Apparition au défilement ----------
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visible"); revealObserver.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// ---------- Compteurs animés ----------
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, target = +el.dataset.count, start = performance.now(), dur = 1400;
    const step = (t) => {
      const p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    reduceMotion ? (el.textContent = target) : requestAnimationFrame(step);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll(".stat-num").forEach((el) => counterObserver.observe(el));

// ---------- Effet d'inclinaison 3D sur les cartes ----------
if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => { card.style.transform = ""; });
  });
}

// ---------- Terminal interactif ----------
(function terminal() {
  const body = document.getElementById("termBody");
  const form = document.getElementById("termForm");
  const input = document.getElementById("termIn");
  if (!body || !form) return;

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = (fr, en) => (root.lang === "en" ? en : fr);
  const link = (href, text) => `<a href="${href}"${href.startsWith("#") ? "" : ' target="_blank" rel="noopener"'}>${text}</a>`;

  const commands = {
    help: () => L(
`Commandes disponibles :
  <span class="k">whoami</span>      qui suis-je ?
  <span class="k">skills</span>      mes compétences
  <span class="k">projects</span>    mes projets
  <span class="k">experience</span>  mes stages
  <span class="k">awards</span>      distinctions
  <span class="k">contact</span>     me joindre
  <span class="k">cv</span>          télécharger mon CV
  <span class="k">lang</span>        passer en anglais
  <span class="k">clear</span>       effacer l'écran`,
`Available commands:
  <span class="k">whoami</span>      who am I?
  <span class="k">skills</span>      my skills
  <span class="k">projects</span>    my projects
  <span class="k">experience</span>  my internships
  <span class="k">awards</span>      achievements
  <span class="k">contact</span>     reach me
  <span class="k">cv</span>          download my résumé
  <span class="k">lang</span>        switch to French
  <span class="k">clear</span>       clear the screen`),
    whoami: () => L(
`<span class="k">Alya KIEMDE</span>, élève ingénieure en Génie des Systèmes Numériques
ISGE-BF · Ouagadougou, Burkina Faso 🇧🇫
Web, mobile et IA, pensés pour les réalités locales.`,
`<span class="k">Alya KIEMDE</span>, Digital Systems Engineering student
ISGE-BF · Ouagadougou, Burkina Faso 🇧🇫
Web, mobile and AI, designed for local realities.`),
    skills: () =>
`<span class="k">web</span>      HTML · CSS · JavaScript · PHP · React
<span class="k">mobile</span>   Flutter · Dart
<span class="k">ai</span>       Python · NLP · PyTorch · Whisper · FAISS
<span class="k">backend</span>  FastAPI · MySQL · SQLite · Docker
<span class="k">systems</span>  ${L("Réseaux · Embarqué & IoT", "Networking · Embedded & IoT")}`,
    projects: () =>
`<span class="k">PREVIA</span>                ${L("IA & web, projet phare", "AI & web, featured")}
<span class="k">UniMall</span>               ${L("e-commerce multi-rôles", "multi-role e-commerce")}
<span class="k">JobHunter AI</span>          ${L("veille d'offres + matching IA", "job feeds + AI matching")}
<span class="k">Audio Sémantique</span>      ${L("recherche vocale en langues nationales", "voice search in national languages")}
<span class="k">Yikri</span>                 ${L("tuteur IA hors ligne", "offline AI tutor")}
<span class="k">TontineBF</span>             ${L("épargne collective en ligne", "online community savings")}
<span class="k">NAK 2025</span>              ${L("accréditations de festival (Java)", "festival accreditation (Java)")}
<span class="dim">→ ${link("#portfolio", L("voir le portfolio", "see the portfolio"))}</span>`,
    experience: () => L(
`<span class="k">2025</span>  Stagiaire réseaux · Vivendi Africa
<span class="k">2024</span>  Stagiaire technicienne · SANCFIS FASO`,
`<span class="k">2025</span>  Network intern · Vivendi Africa
<span class="k">2024</span>  Technician intern · SANCFIS FASO`),
    awards: () =>
`🏆 Orange Summer Challenge 2026
🏆 Hackathon CITADEL 2026
🏆 UNESCO Youth Hackathon 2026
🎓 ${L("Anglais intensif, Accra 2025", "Intensive English, Accra 2025")}`,
    contact: () =>
`<span class="k">email</span>     ${link("mailto:alyakiemde@gmail.com", "alyakiemde@gmail.com")}
<span class="k">whatsapp</span>  ${link("https://wa.me/22651234357", "+226 51 23 43 57")}
<span class="k">linkedin</span>  ${link("https://www.linkedin.com/in/banyala-latifa-alya-kiemde-314542316/", "Alya Kiemde")}
<span class="k">github</span>    ${link("https://github.com/Alya351", "github.com/Alya351")}`,
    cv: () => {
      const f = L("assets/CV_KIEMDE_Alya_FR.pdf", "assets/CV_KIEMDE_Alya_EN.pdf");
      return `${L("Mon CV :", "My résumé:")} ${link(f, f.split("/").pop())}`;
    },
    lang: () => { setLang(root.lang === "fr" ? "en" : "fr"); return L("Langue : français ✓", "Language: English ✓"); },
    date: () => new Date().toLocaleString(L("fr-FR", "en-GB")),
    ls: () => "about.txt  projects/  cv.pdf  " + L("reves.md", "dreams.md"),
    clear: () => { body.innerHTML = ""; return null; },
    bonjour: () => L("I ni ce ! 👋 Bienvenue sur mon portfolio.", "I ni ce! 👋 Welcome to my portfolio."),
  };
  commands.hello = commands.hi = commands.salut = commands.bonjour;
  commands.projets = commands.projects;
  commands["compétences"] = commands.competences = commands.skills;

  function print(html, cls = "") {
    const div = document.createElement("div");
    div.className = "line " + cls;
    div.innerHTML = html;
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
  }

  const history = [];
  let hIndex = 0;

  let runBefore = () => {};
  function run(raw) {
    runBefore();
    const cmd = raw.trim();
    print(`<span class="p">$</span> ${esc(cmd)}`, "cmd");
    if (!cmd) return;
    history.push(cmd); hIndex = history.length;
    const name = cmd.toLowerCase().split(/\s+/)[0];
    let out;
    if (name === "sudo") {
      out = /hire/i.test(cmd)
        ? L(`[sudo] ${L("mot de passe", "password")} : ********\n✔ Accès accordé. Je suis disponible pour un <span class="k">stage</span> ou un <span class="k">emploi</span>.\n→ ${link("#contact", "Écrivez-moi")}`,
            `[sudo] password: ********\n✔ Access granted. I'm available for an <span class="k">internship</span> or a <span class="k">job</span>.\n→ ${link("#contact", "Get in touch")}`)
        : L("Permission refusée. Essayez plutôt <code>sudo hire alya</code> 😉", "Permission denied. Try <code>sudo hire alya</code> instead 😉");
    } else if (name === "echo") {
      out = esc(cmd.slice(5));
    } else if (commands[name]) {
      out = commands[name]();
    } else {
      out = `<span class="err">${esc(name)}: ${L("commande introuvable", "command not found")}</span>. ${L("Tapez", "Type")} <code>help</code>.`;
    }
    if (out !== null && out !== undefined) print(out);
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hIndex > 0) { input.value = history[--hIndex]; e.preventDefault(); }
    else if (e.key === "ArrowDown") { hIndex = Math.min(history.length, hIndex + 1); input.value = history[hIndex] || ""; e.preventDefault(); }
    else if (e.key === "Tab" && input.value) {
      const match = Object.keys(commands).find((c) => c.startsWith(input.value.toLowerCase()));
      if (match) { input.value = match; e.preventDefault(); }
    }
  });
  document.getElementById("terminal").addEventListener("click", (e) => {
    if (!e.target.closest("a") && !window.getSelection().toString()) input.focus({ preventScroll: true });
  });
  document.querySelectorAll("#consoleChips button").forEach((b) =>
    b.addEventListener("click", () => run(b.dataset.cmd)));

  // Message d'accueil, écrit au moment où le terminal apparaît
  // (affiché tout de suite si le visiteur tape une commande avant la fin)
  const bootLines = () => [
    `<span class="dim">${L("Connexion à isge-bf… ok", "Connecting to isge-bf… ok")}</span>`,
    L("Bienvenue ! Tapez <code>help</code> pour commencer.", "Welcome! Type <code>help</code> to get started."),
  ];
  let bootStep = 0;
  function bootNext() {
    const lines = bootLines();
    if (bootStep < lines.length) print(lines[bootStep++]);
  }
  function bootAll() { while (bootStep < bootLines().length) bootNext(); }
  runBefore = bootAll;
  const bootObserver = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    bootObserver.disconnect();
    bootLines().forEach((_, i) => setTimeout(bootNext, reduceMotion ? 0 : 350 + i * 550));
  }, { threshold: 0.4 });
  bootObserver.observe(body);
})();

// ---------- Formulaire de contact (ouvre la messagerie) ----------
document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("cf-name").value.trim();
  const subject = document.getElementById("cf-subject").value.trim();
  const message = document.getElementById("cf-message").value.trim();
  const body = `${message}\n\n— ${name}`;
  window.location.href = `mailto:alyakiemde@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// ---------- Année du footer ----------
document.getElementById("year").textContent = new Date().getFullYear();
