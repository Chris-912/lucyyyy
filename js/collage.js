/** Masonry memory wall + cork-board secret + lightbox */

const PHOTO_COUNT = 19;
const CAPTIONS = [
  "Us.",
  "That smile.",
  "My favourite.",
  "Always.",
  "Chelsea day 💙",
  "Can't stop looking.",
  "Home.",
  "This one.",
  "Forever mood.",
];

function photoSrc(n) {
  return `images/photo${String(n).padStart(2, "0")}.jpg`;
}

function allPhotos() {
  return Array.from({ length: PHOTO_COUNT }, (_, i) => photoSrc(i + 1));
}

function createLightbox() {
  if (document.getElementById("photoLightbox")) return;
  const lb = document.createElement("div");
  lb.id = "photoLightbox";
  lb.className = "lightbox";
  lb.innerHTML = `
    <button type="button" class="lightbox-close" aria-label="Close">×</button>
    <img class="lightbox-img" alt="" />
    <p class="lightbox-caption"></p>
  `;
  document.body.appendChild(lb);
  lb.addEventListener("click", (e) => {
    if (e.target === lb || e.target.classList.contains("lightbox-close")) {
      lb.classList.remove("is-open");
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") lb.classList.remove("is-open");
  });
}

function openLightbox(src, caption) {
  const lb = document.getElementById("photoLightbox");
  if (!lb) return;
  lb.querySelector(".lightbox-img").src = src;
  lb.querySelector(".lightbox-caption").textContent = caption || "";
  lb.classList.add("is-open");
}

function makePolaroid(src, caption, extraClass = "") {
  const el = document.createElement("button");
  el.type = "button";
  el.className = `memory-card ${extraClass}`.trim();
  el.innerHTML = `
    <span class="memory-tape" aria-hidden="true"></span>
    <img src="${src}" alt="${caption}" loading="lazy" />
    <span class="memory-caption">${caption}</span>
  `;
  el.addEventListener("click", () => openLightbox(src, caption));
  return el;
}

/** Page 3 — hero + masonry wall */
export function buildMainCollage(container) {
  if (!container) return;
  createLightbox();
  const photos = allPhotos();
  const heroIndex = 10;
  const hero = photos[heroIndex - 1];

  const heroBlock = document.createElement("div");
  heroBlock.className = "collage-hero";
  heroBlock.appendChild(makePolaroid(hero, "My favourite frame", "is-hero"));

  const wall = document.createElement("div");
  wall.className = "collage-masonry";

  const sizes = ["sz-tall", "sz-wide", "", "sz-tall", "sz-wide", "", "", "sz-wide", ""];
  photos.forEach((src, i) => {
    if (i + 1 === heroIndex) return;
    const cap = CAPTIONS[i % CAPTIONS.length];
    const card = makePolaroid(src, cap, sizes[i % sizes.length]);
    card.style.setProperty("--rot", `${-6 + Math.random() * 12}deg`);
    card.style.animationDelay = `${(i % 12) * 0.06}s`;
    wall.appendChild(card);
  });

  container.appendChild(heroBlock);
  container.appendChild(wall);
}

/** Page 7 — cork board scatter */
export function buildSecretCollage(container) {
  if (!container) return;
  createLightbox();
  const photos = [...allPhotos()].sort(() => Math.random() - 0.5).slice(0, 14);
  const spots = [
    { top: "4%", left: "6%", rot: -12 },
    { top: "8%", left: "52%", rot: 8 },
    { top: "22%", left: "28%", rot: -4 },
    { top: "18%", left: "72%", rot: 14 },
    { top: "38%", left: "4%", rot: 6 },
    { top: "42%", left: "45%", rot: -10 },
    { top: "35%", left: "78%", rot: -6 },
    { top: "55%", left: "18%", rot: 12 },
    { top: "58%", left: "58%", rot: -8 },
    { top: "52%", left: "82%", rot: 5 },
    { top: "72%", left: "8%", rot: -14 },
    { top: "75%", left: "38%", rot: 9 },
    { top: "70%", left: "65%", rot: -5 },
    { top: "82%", left: "48%", rot: 3 },
  ];

  photos.forEach((src, i) => {
    const spot = spots[i % spots.length];
    const card = makePolaroid(src, "Secret ♥", "is-scrap");
    card.style.top = spot.top;
    card.style.left = spot.left;
    card.style.setProperty("--rot", `${spot.rot}deg`);
    container.appendChild(card);
  });
}

export function animateCollageOnEnter(pageNum) {
  const sel =
    pageNum === 3
      ? "#collageMain .memory-card"
      : pageNum === 7
        ? "#collageSecret .memory-card"
        : null;
  if (!sel) return;
  document.querySelectorAll(sel).forEach((el, i) => {
    el.classList.remove("pop-in");
    void el.offsetWidth;
    el.style.animationDelay = `${i * 0.05}s`;
    el.classList.add("pop-in");
  });
}
