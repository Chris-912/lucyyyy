/** Page 9 — animated treasure chest of love coupons */

export function initTreasure(fireConfetti) {
  const cfg = window.LUCY_CONFIG || {};
  const intro = document.getElementById("treasureIntro");
  const btn = document.getElementById("openChest");
  const deck = document.getElementById("couponDeck");
  const scene = document.getElementById("chestScene");
  if (!btn || !deck) return;

  if (intro) intro.textContent = cfg.treasureIntro || "";

  const coupons = cfg.loveCoupons || [
    { title: "Breakfast in bed", detail: "Any Sunday you choose." },
    { title: "Pick the movie", detail: "No complaints. Even if it's Chelsea highlights." },
    { title: "Massage hour", detail: "Shoulders, hands, you name it." },
    { title: "Date night", detail: "I plan everything. You just show up." },
    { title: "Wrong? I'm sorry", detail: "Redeem for one sincere apology + fix." },
    { title: "Yes day", detail: "One reasonable wish — granted." },
  ];

  deck.innerHTML = "";
  coupons.forEach((c, i) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "coupon-card";
    card.style.animationDelay = `${0.15 + i * 0.1}s`;
    card.innerHTML = `
      <div class="coupon-inner">
        <span class="coupon-front">${c.title}</span>
        <span class="coupon-back">${c.detail}</span>
      </div>
    `;
    card.addEventListener("click", () => card.classList.toggle("is-flipped"));
    deck.appendChild(card);
  });

  let opened = false;
  btn.addEventListener("click", () => {
    if (opened) return;
    opened = true;
    btn.classList.add("is-open");
    scene?.classList.add("chest-opened");
    deck.classList.add("is-revealed");
    if (fireConfetti) fireConfetti();
    window.dispatchEvent(new CustomEvent("lucy:treasure-opened"));
  });
}
