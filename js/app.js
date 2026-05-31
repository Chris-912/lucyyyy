import { MusicManager } from "./music.js";
import { initRps } from "./game.js";
import {
  buildMainCollage,
  buildSecretCollage,
  animateCollageOnEnter,
} from "./collage.js";
import { initTreasure } from "./treasure.js";

const TOTAL_PAGES = 10;
const SECRET_PAGE = 7;
const FLIP_MS = 1050;

const PAGE_ORDER = [1, 2, 3, 4, 5, 6, 8, 9, 10];

let currentPage = 1;
let secretUnlocked = false;
let flipping = false;
let visited = new Set([1]);

const music = new MusicManager();

function $(sel) {
  return document.querySelector(sel);
}

function showToast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3500);
}

function getPageEl(num) {
  return document.querySelector(`.book-page[data-page="${num}"]`);
}

function fillContent() {
  const cfg = window.LUCY_CONFIG || {};
  const name = cfg.herName || "you";
  $("#herName") && ($("#herName").textContent = name);
  $("#apologyText") && ($("#apologyText").textContent = cfg.apology || "");

  const list = $("#promisesList");
  if (list && cfg.promises) {
    cfg.promises.forEach((p) => {
      const li = document.createElement("li");
      li.textContent = p;
      list.appendChild(li);
    });
  }
}

function updateSummary() {
  const items = [
    { id: 1, label: "Opened your heart" },
    { id: 2, label: "Heard our song" },
    { id: 3, label: "Walked through our memory wall" },
    { id: 4, label: "Read my apology" },
    { id: 5, label: "Received my promises" },
    { id: 6, label: "Played rock paper scissors" },
    { id: 7, label: "Found the secret scrapbook", secret: true },
    { id: 8, label: "Explored our universe" },
    { id: 9, label: "Opened the treasure chest" },
    { id: 10, label: "Reached the end" },
  ];
  const ul = $("#summaryList");
  if (!ul) return;
  ul.innerHTML = "";
  items.forEach((it) => {
    if (it.secret && !secretUnlocked) return;
    const li = document.createElement("li");
    if (visited.has(it.id) || (it.id === 7 && secretUnlocked)) {
      li.classList.add("done");
    }
    li.textContent = it.label;
    ul.appendChild(li);
  });
}

function nextPageNumber(from) {
  if (from === 6 && secretUnlocked) return 7;
  if (from === 7) return 8;
  const idx = PAGE_ORDER.indexOf(from);
  if (idx >= 0 && idx < PAGE_ORDER.length - 1) return PAGE_ORDER[idx + 1];
  return null;
}

function prevPageNumber(from) {
  if (from === 8 && secretUnlocked) return 7;
  if (from === 7) return 6;
  const idx = PAGE_ORDER.indexOf(from);
  if (idx > 0) return PAGE_ORDER[idx - 1];
  return null;
}

export function fireConfetti() {
  const colors = ["#ff5b89", "#034694", "#c9a227", "#fff"];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement("div");
    p.className = "confetti-piece";
    p.style.left = Math.random() * 100 + "vw";
    p.style.top = "-10px";
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = Math.random() * 0.8 + "s";
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 4000);
  }
}

async function goToPage(target) {
  if (flipping || target === currentPage) return;
  if (target < 1 || target > TOTAL_PAGES) return;
  if (target === SECRET_PAGE && !secretUnlocked) return;

  flipping = true;
  const fromEl = getPageEl(currentPage);
  const toEl = getPageEl(target);

  if (fromEl) {
    fromEl.classList.remove("is-active");
    fromEl.classList.add("is-flipping-out");
  }
  if (toEl) toEl.classList.add("is-under");

  await new Promise((r) => setTimeout(r, FLIP_MS));

  if (fromEl) {
    fromEl.classList.remove("is-flipping-out", "is-under", "is-active");
  }
  if (toEl) {
    toEl.classList.remove("is-under", "is-flipping-in");
    toEl.classList.add("is-active");
  }

  currentPage = target;
  visited.add(target);
  flipping = false;

  updateNav();
  if (target === 2) {
    const nextBtn = $("#btnNext");
    if (nextBtn) nextBtn.disabled = true;
  }
  updateSummary();
  await music.enterPage(target);

  if (target === 3 || target === 7) animateCollageOnEnter(target);
  if (target === 10) fireConfetti();
}

function updateNav() {
  const prev = $("#btnPrev");
  const next = $("#btnNext");
  if (prev) prev.disabled = currentPage === 1 || flipping;
  if (next) {
    const n = nextPageNumber(currentPage);
    next.disabled = !n || flipping;
    if (currentPage === 2) next.disabled = true;
  }
}

function unlockSecret() {
  secretUnlocked = true;
  visited.add(SECRET_PAGE);
  showToast("Secret scrapbook unlocked! 📌");
  updateSummary();
}

function bindEvents() {
  $("#heartBtn")?.addEventListener("click", () => goToPage(2));

  $("#btnNext")?.addEventListener("click", () => {
    const n = nextPageNumber(currentPage);
    if (n) goToPage(n);
  });
  $("#btnPrev")?.addEventListener("click", () => {
    const p = prevPageNumber(currentPage);
    if (p) goToPage(p);
  });

  window.addEventListener("lucy:page2-song-done", () => {
    $("#btnNext").disabled = false;
    showToast("Beautiful — turn the page when you're ready");
  });

  window.addEventListener("lucy:treasure-opened", () => {
    visited.add(9);
    updateSummary();
    showToast("All yours — tap each coupon to read it ♥");
  });

  document.addEventListener("click", () => {
    if (music.page2Audio.paused && currentPage === 2) {
      music.page2Audio.play().catch(() => {});
      return;
    }
    if (music.audio.paused && music.page2Audio.paused && currentPage !== 2) {
      music.enterPage(currentPage);
    }
  });

  initRps(() => {
    unlockSecret();
    setTimeout(() => goToPage(SECRET_PAGE), 800);
  });
}

async function init() {
  fillContent();
  buildMainCollage($("#collageMain"));
  buildSecretCollage($("#collageSecret"));
  buildUniverse();
  bindEvents();
  initTreasure(fireConfetti);

  await music.init();
  music.setTrackLabelCallback((t) => {
    const el = $("#musicLabel");
    if (el) el.textContent = t;
  });

  getPageEl(1)?.classList.add("is-active");
  await music.enterPage(1);
  updateNav();
}

function buildUniverse() {
  const orbit = $("#universeOrbit");
  if (!orbit) return;
  const picks = [1, 3, 5, 8, 10, 12, 15, 18];
  picks.forEach((n, i) => {
    const img = document.createElement("img");
    img.className = "orbit-photo";
    img.src = `images/photo${String(n).padStart(2, "0")}.jpg`;
    img.alt = "";
    img.style.animationDelay = `${i * -2.5}s`;
    orbit.appendChild(img);
  });

  const cfg = window.LUCY_CONFIG || {};
  const msgs = cfg.page8Messages || [];
  const msgEl = $("#universeMsg");
  let idx = 0;
  const cycle = () => {
    if (msgEl && msgs.length) {
      msgEl.style.opacity = 0;
      setTimeout(() => {
        msgEl.textContent = msgs[idx % msgs.length];
        msgEl.style.opacity = 1;
        idx++;
      }, 300);
    }
  };
  cycle();
  setInterval(cycle, 4000);

  const canvas = $("#starCanvas");
  if (canvas?.getContext) {
    const ctx = canvas.getContext("2d");
    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random(),
      s: Math.random() * 2,
      sp: 0.2 + Math.random() * 0.5,
    }));
    const draw = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const st of stars) {
        st.y += st.sp * 0.002;
        if (st.y > 1) st.y = 0;
        ctx.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.5})`;
        ctx.beginPath();
        ctx.arc(st.x * canvas.width, st.y * canvas.height, st.s, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    draw();
  }
}

init();
