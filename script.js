// ============================================================
// Portfolio — Alya KIEMDE
// ============================================================

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Intro : se retire dès que la page est prête (au moins ~1,1 s pour l'animation) ----------
const introDone = new Promise((resolve) => {
  const intro = document.getElementById("intro");
  if (!root.classList.contains("loading") || !intro) return resolve();
  const start = performance.now();
  const finish = () => {
    setTimeout(() => {
      if (!root.classList.contains("loading")) return resolve(); // déjà retirée par le filet de sécurité
      intro.classList.add("leaving");
      root.classList.remove("loading");
      resolve();
      setTimeout(() => intro.classList.remove("leaving"), 950);
    }, Math.max(0, 1100 - (performance.now() - start)));
  };
  if (document.readyState === "complete") finish();
  else window.addEventListener("load", finish, { once: true });
  // Le filet de sécurité du <head> retire « loading » après 3 s : on termine aussi dans ce cas
  setTimeout(() => { if (!root.classList.contains("loading")) resolve(); }, 3100);
});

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

// ---------- Heure en direct à Ouagadougou ----------
(function ouagaClock() {
  const el = document.getElementById("ouagaTime");
  if (!el) return;
  const fmt = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Ouagadougou", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  });
  const tick = () => { el.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 1000);
})();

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
      else el.classList.add("pop");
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

// ============================================================
// MOTION DESIGN
// ============================================================

// ---------- Nom découpé en lettres animées ----------
(function splitName() {
  const el = document.querySelector(".hero-name");
  if (!el || reduceMotion) return;
  const text = el.textContent.trim();
  el.setAttribute("aria-label", text);
  let d = 0;
  el.innerHTML = text.split(" ").map((word) =>
    `<span class="word" aria-hidden="true">${[...word].map((c) => `<span class="ch" style="--d:${d++}">${c}</span>`).join("")}</span>`
  ).join(" ");
  el.classList.add("split");
  introDone.then(() => setTimeout(() => el.classList.add("done"), 200 + d * 55 + 900));
})();

// ---------- Icônes qui se dessinent trait par trait ----------
(function drawIcons() {
  const boxes = document.querySelectorAll(".section-icon, .skill-icon, .achv-icon, .ci-icon, .cover-icon");
  boxes.forEach((box) => {
    const svg = box.matches("svg") ? box : box.querySelector("svg");
    if (!svg || svg.classList.contains("fill") || reduceMotion) return;
    // On mesure la vraie longueur de chaque trait (fiable sur tous les navigateurs,
    // contrairement à l'attribut pathLength que Safari ignore sur les rectangles et cercles).
    // Si une mesure échoue, l'icône reste simplement affichée sans animation.
    const shapes = [...svg.querySelectorAll("path, rect, circle, line, polyline, polygon")];
    const lengths = shapes.map((s) => { try { return s.getTotalLength(); } catch (e) { return 0; } });
    if (!shapes.length || lengths.some((l) => !(l > 0) || !isFinite(l))) return;
    shapes.forEach((s, i) => { s.style.setProperty("--len", Math.ceil(lengths[i]) + 1); s.setAttribute("data-draw", ""); });
    box.classList.add("draw");
  });
  // Efface instantanément puis retrace : l'icône n'est jamais cachée plus d'un instant
  function play(box) {
    box.classList.remove("drawing");
    box.classList.add("prep");
    box.getBoundingClientRect(); // force le navigateur à appliquer l'état effacé
    requestAnimationFrame(() => { box.classList.remove("prep"); box.classList.add("drawing"); });
  }
  // Déclenché un peu avant que l'icône n'entre à l'écran
  const obs = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { play(e.target); obs.unobserve(e.target); }
  }), { rootMargin: "0px 0px 10% 0px" });
  document.querySelectorAll(".draw").forEach((b) => obs.observe(b));

  // À chaque changement d'onglet, les icônes du nouvel onglet se redessinent
  document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => {
    const panel = document.getElementById(tab.dataset.tab);
    if (!panel) return;
    panel.querySelectorAll(".draw").forEach((b) => { obs.unobserve(b); play(b); });
  }));
})();

// ---------- Onglets : contenu en cascade ----------
document.querySelectorAll(".tab-panel .skills-grid, .tab-panel .edu-grid, .tab-panel .info-list").forEach((g) => {
  g.classList.add("cascade");
  [...g.children].forEach((c, i) => c.style.setProperty("--i", i));
});

// ---------- Apparition en cascade des éléments d'une même grille ----------
document.querySelectorAll(".reveal").forEach((el) => {
  const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
  const i = siblings.indexOf(el);
  if (siblings.length < 2 || reduceMotion) return;
  const delay = (i % 4) * 120;
  el.style.transitionDelay = delay + "ms";
  // On retire le délai une fois apparu, pour garder des survols réactifs
  el.addEventListener("transitionend", () => { el.style.transitionDelay = ""; }, { once: true });
});

// ---------- Titres fantômes qui glissent au défilement ----------
const ghosts = [...document.querySelectorAll(".ghost")];
function moveGhosts() {
  if (reduceMotion) return;
  const vh = window.innerHeight;
  ghosts.forEach((g, i) => {
    const r = g.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;
    const p = (r.top + r.height / 2 - vh / 2) / vh; // -0.5 … 0.5
    const amp = Math.min(140, window.innerWidth * .12);
    g.style.setProperty("--gx", `${p * (i % 2 ? -amp : amp)}px`);
  });
}
window.addEventListener("scroll", moveGhosts, { passive: true });
moveGhosts();

if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  // ---------- Boutons « aimantés » qui suivent la souris ----------
  document.querySelectorAll(".btn, .hero-social a, .plink").forEach((b) => {
    b.addEventListener("mousemove", (e) => {
      const r = b.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.style.transform = `translate(${x * .25}px, ${y * .35}px)`;
    });
    b.addEventListener("mouseleave", () => { b.style.transform = ""; });
  });

  // ---------- Halo qui suit la souris sur les cartes projet ----------
  document.querySelectorAll(".project").forEach((p) => {
    p.addEventListener("mousemove", (e) => {
      const r = p.getBoundingClientRect();
      p.style.setProperty("--mx", `${e.clientX - r.left}px`);
      p.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}

// ============================================================
// TERMINAL INTERACTIF
// ============================================================
(function terminal() {
  const term = document.getElementById("terminal");
  const body = document.getElementById("termBody");
  const form = document.getElementById("termForm");
  const input = document.getElementById("termIn");
  if (!term) return;

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = (fr, en) => (root.lang === "en" ? en : fr);
  const link = (href, text) => `<a href="${href}"${href.startsWith("#") || href.startsWith("assets") ? "" : ' target="_blank" rel="noopener"'}>${text}</a>`;
  const k = (s) => `<span class="k">${s}</span>`;
  const pad = (s, n) => s + " ".repeat(Math.max(1, n - s.length));

  // Affiche un bloc ligne par ligne, avec un léger décalage entre chaque ligne
  function print(html, cls = "") {
    html.split("\n").forEach((line, i) => {
      const div = document.createElement("div");
      div.className = "line " + cls;
      div.style.setProperty("--ld", `${i * 45}ms`);
      div.innerHTML = line || "&nbsp;";
      body.appendChild(div);
    });
    body.scrollTop = body.scrollHeight;
    return body.lastChild;
  }

  // ---------- Effets ----------
  function matrixRain() {
    const cv = document.getElementById("termMatrix");
    const ctx = cv.getContext("2d");
    const r = cv.getBoundingClientRect();
    cv.width = r.width; cv.height = r.height;
    const size = 14, cols = Math.ceil(r.width / size);
    const drops = Array.from({ length: cols }, () => Math.random() * -20);
    const glyphs = "01ALYAKIEMDE<>{}[]=+*/#アカサタナ".split("");
    cv.classList.add("on");
    const start = performance.now();
    (function frame(t) {
      ctx.fillStyle = "rgba(18,22,29,.18)";
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.font = `${size}px Consolas, monospace`;
      drops.forEach((y, i) => {
        ctx.fillStyle = Math.random() > .92 ? "#ffd29a" : "#ff9505";
        ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * size, y * size);
        drops[i] = y * size > cv.height && Math.random() > .95 ? 0 : y + 1;
      });
      if (t - start < 3800) requestAnimationFrame(frame);
      else { cv.classList.remove("on"); setTimeout(() => ctx.clearRect(0, 0, cv.width, cv.height), 600); }
    })(start);
  }

  function confetti() {
    const cv = document.createElement("canvas");
    cv.className = "confetti";
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d");
    cv.width = innerWidth; cv.height = innerHeight;
    const o = term.getBoundingClientRect();
    const colors = ["#ff9505", "#ffb347", "#ffffff", "#28c840", "#242a35", "#febc2e"];
    const bits = Array.from({ length: 160 }, () => ({
      x: o.left + o.width / 2, y: o.top + 40,
      vx: (Math.random() - .5) * 16, vy: -Math.random() * 14 - 4,
      w: 6 + Math.random() * 6, h: 4 + Math.random() * 4,
      r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3,
      c: colors[(Math.random() * colors.length) | 0],
    }));
    const start = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      bits.forEach((b) => {
        b.vy += .35; b.vx *= .99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
        ctx.fillStyle = b.c; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); ctx.restore();
      });
      if (t - start < 3200) requestAnimationFrame(frame); else cv.remove();
    })(start);
  }

  // ---------- Commandes ----------
  const commands = {
    help: () => [
      L("Commandes disponibles :", "Available commands:"),
      `  ${k(pad("whoami", 12))}${L("qui suis-je ?", "who am I?")}`,
      `  ${k(pad("skills", 12))}${L("mes compétences", "my skills")}`,
      `  ${k(pad("projects", 12))}${L("mes projets", "my projects")}`,
      `  ${k(pad("experience", 12))}${L("mes stages", "my internships")}`,
      `  ${k(pad("awards", 12))}${L("distinctions", "achievements")}`,
      `  ${k(pad("contact", 12))}${L("me joindre", "reach me")}`,
      `  ${k(pad("cv", 12))}${L("télécharger mon CV", "download my résumé")}`,
      `  ${k(pad("matrix", 12))}${L("plonger dans le code", "dive into the code")}`,
      `  ${k(pad("joke", 12))}${L("une blague de dev", "a dev joke")}`,
      `  ${k(pad("lang", 12))}${L("switch to English", "passer en français")}`,
      `  ${k(pad("clear", 12))}${L("effacer l'écran", "clear the screen")}`,
      `<span class="dim">${L("Astuce : ↑ pour l'historique, Tab pour compléter.", "Tip: ↑ for history, Tab to autocomplete.")}</span>`,
    ].join("\n"),
    whoami: () => L(
      `${k("Alya KIEMDE")}\nÉlève ingénieure en Génie des Systèmes Numériques\n📍 Ouagadougou, Burkina Faso 🇧🇫\nWeb, mobile et IA, pensés pour les réalités locales.`,
      `${k("Alya KIEMDE")}\nDigital Systems Engineering student\n📍 Ouagadougou, Burkina Faso 🇧🇫\nWeb, mobile and AI, designed for local realities.`),
    skills: () => [
      `${k(pad("web", 9))}HTML · CSS · JavaScript · PHP · React`,
      `${k(pad("mobile", 9))}Flutter · Dart`,
      `${k(pad("ai", 9))}Python · NLP · PyTorch · Whisper · FAISS`,
      `${k(pad("backend", 9))}FastAPI · MySQL · SQLite · Docker`,
      `${k(pad("systems", 9))}${L("Réseaux · Embarqué & IoT", "Networking · Embedded & IoT")}`,
    ].join("\n"),
    projects: () => [
      `${k(pad("PREVIA", 18))}${L("vidéosurveillance IA, projet phare", "AI video surveillance, featured")}`,
      `${k(pad("UniMall", 18))}${L("e-commerce multi-rôles", "multi-role e-commerce")}`,
      `${k(pad("JobHunter AI", 18))}${L("veille d'offres + matching IA", "job feeds + AI matching")}`,
      `${k(pad("Audio Sémantique", 18))}${L("recherche vocale en langues nationales", "voice search in national languages")}`,
      `${k(pad("Yikri", 18))}${L("tuteur IA hors ligne", "offline AI tutor")}`,
      `${k(pad("TontineBF", 18))}${L("épargne collective en ligne", "online community savings")}`,
      `${k(pad("NAK 2025", 18))}${L("accréditations de festival (Java)", "festival accreditation (Java)")}`,
      `<span class="dim">→ ${link("#portfolio", L("voir le portfolio", "see the portfolio"))}</span>`,
    ].join("\n"),
    experience: () => L(
      `${k("2025")}  Stagiaire réseaux · Vivendi Africa\n${k("2024")}  Stagiaire technicienne · SANCFIS FASO`,
      `${k("2025")}  Network intern · Vivendi Africa\n${k("2024")}  Technician intern · SANCFIS FASO`),
    awards: () => `🏆 Orange Summer Challenge 2026\n🏆 Hackathon CITADEL 2026\n🏆 UNESCO Youth Hackathon 2026\n🎓 ${L("Anglais intensif, Accra 2025", "Intensive English, Accra 2025")}`,
    contact: () => [
      `${k(pad("email", 10))}${link("mailto:alyakiemde@gmail.com", "alyakiemde@gmail.com")}`,
      `${k(pad("whatsapp", 10))}${link("https://wa.me/22651234357", "+226 51 23 43 57")}`,
      `${k(pad("linkedin", 10))}${link("https://www.linkedin.com/in/banyala-latifa-alya-kiemde-314542316/", "Alya Kiemde")}`,
      `${k(pad("github", 10))}${link("https://github.com/Alya351", "github.com/Alya351")}`,
    ].join("\n"),
    cv: () => {
      const f = L("assets/CV_KIEMDE_Alya_FR.pdf?v=2", "assets/CV_KIEMDE_Alya_EN.pdf");
      return `📄 ${link(f, f.split("/").pop().split("?")[0])}`;
    },
    matrix: () => {
      if (!reduceMotion) matrixRain();
      return `<span class="ok">${L("Plongée dans le code…", "Diving into the code…")}</span>`;
    },
    joke: () => {
      const jokes = L(
        ["Pourquoi les devs confondent Halloween et Noël ?\nParce que OCT 31 == DEC 25. 🎃🎄",
         "Il y a 10 sortes de personnes :\ncelles qui comprennent le binaire, et les autres.",
         "« Ça marche sur ma machine. »\n— Chaque développeur, au moins une fois."],
        ["Why do devs mix up Halloween and Christmas?\nBecause OCT 31 == DEC 25. 🎃🎄",
         "There are 10 kinds of people:\nthose who understand binary, and those who don't.",
         "\"It works on my machine.\"\n— Every developer, at least once."]);
      return jokes[(Math.random() * jokes.length) | 0];
    },
    lang: () => { setLang(root.lang === "fr" ? "en" : "fr"); return `<span class="ok">✓</span> ${L("Langue : français", "Language: English")}`; },
    date: () => new Date().toLocaleString(L("fr-FR", "en-GB")),
    ls: () => `about.txt  projects/  cv.pdf  ${L("idees.md", "ideas.md")}`,
    clear: () => { body.innerHTML = ""; return null; },
    bonjour: () => L("I ni ce ! 👋 Bienvenue sur mon portfolio.", "I ni ce! 👋 Welcome to my portfolio."),
  };
  Object.assign(commands, {
    hello: commands.bonjour, hi: commands.bonjour, salut: commands.bonjour,
    projets: commands.projects, competences: commands.skills, "compétences": commands.skills, blague: commands.joke,
  });

  // ---------- Démarrage animé ----------
  let booted = false, bootTimer = null;
  const bar = (p) => `[${"█".repeat(Math.round(p / 5))}${"░".repeat(20 - Math.round(p / 5))}] ${p}%`;
  function bootEnd(progressLine) {
    clearInterval(bootTimer);
    if (progressLine) progressLine.innerHTML = `<span class="dim">${bar(100)}</span>`;
    print(`<span class="ok">✓</span> ${L("7 projets · 3 hackathons · 2 stages chargés", "7 projects · 3 hackathons · 2 internships loaded")}\n${L("Bienvenue ! Tapez <code>help</code> ou cliquez sur une commande.", "Welcome! Type <code>help</code> or click a command.")}`);
  }
  let finishBoot = () => {};
  function boot() {
    if (booted) return;
    booted = true;
    print(`<span class="dim">${L("Initialisation du portfolio…", "Booting portfolio…")}</span>`);
    const line = print(`<span class="dim">${bar(0)}</span>`);
    let p = 0, done = false;
    finishBoot = () => { if (!done) { done = true; bootEnd(line); } };
    if (reduceMotion) return finishBoot();
    bootTimer = setInterval(() => {
      p = Math.min(100, p + 4 + ((Math.random() * 9) | 0));
      line.innerHTML = `<span class="dim">${bar(p)}</span>`;
      if (p >= 100) finishBoot();
    }, 70);
  }

  // ---------- Exécution ----------
  const history = [];
  let hIndex = 0;
  function run(raw) {
    boot(); finishBoot();
    const cmd = raw.trim();
    print(`<span class="p">❯</span> ${esc(cmd)}`, "cmd");
    if (!cmd) return;
    history.push(cmd); hIndex = history.length;
    const name = cmd.toLowerCase().split(/\s+/)[0];
    let out;
    if (name === "sudo") {
      if (/hire/i.test(cmd)) {
        if (!reduceMotion) confetti();
        out = L(
          `[sudo] mot de passe : ********\n<span class="ok">✓ Accès accordé.</span>\nDisponible pour un ${k("stage")} ou un ${k("emploi")} 🎉\n→ ${link("#contact", "Écrivez-moi")}`,
          `[sudo] password: ********\n<span class="ok">✓ Access granted.</span>\nAvailable for an ${k("internship")} or a ${k("job")} 🎉\n→ ${link("#contact", "Get in touch")}`);
      } else {
        out = L("Permission refusée. Essayez plutôt <code>sudo hire alya</code> 😉", "Permission denied. Try <code>sudo hire alya</code> instead 😉");
      }
    } else if (name === "echo") {
      out = esc(cmd.slice(5));
    } else if (commands[name]) {
      out = commands[name]();
    } else {
      out = `<span class="err">${esc(name)}: ${L("commande introuvable", "command not found")}</span>. ${L("Tapez", "Type")} <code>help</code>.`;
    }
    if (out != null) print(out);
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
  term.addEventListener("click", (e) => {
    if (!e.target.closest("a, button") && !window.getSelection().toString()) input.focus({ preventScroll: true });
  });
  document.querySelectorAll("#consoleChips button").forEach((b) => b.addEventListener("click", () => run(b.dataset.cmd)));

  // Le bouton rouge « ferme » la fenêtre… qui revient aussitôt
  document.getElementById("termClose").addEventListener("click", () => {
    if (term.classList.contains("closing")) return;
    term.style.transform = "";
    term.classList.add("closing");
    setTimeout(() => {
      term.classList.remove("closing");
      term.classList.add("comeback");
      print(L("Bien essayé 😄 Ce terminal ne se ferme pas si facilement.", "Nice try 😄 This terminal doesn't close that easily."));
      setTimeout(() => term.classList.remove("comeback"), 800);
    }, reduceMotion ? 0 : 900);
  });

  // Inclinaison 3D légère qui suit la souris
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    term.addEventListener("mousemove", (e) => {
      if (term.classList.contains("closing")) return;
      const r = term.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      term.style.transform = `rotateX(${-y * 5}deg) rotateY(${x * 6}deg)`;
    });
    term.addEventListener("mouseleave", () => { term.style.transform = ""; });
  }

  const bootObserver = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { bootObserver.disconnect(); boot(); }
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
