const WINS_NEEDED = 1;

export function initRps(onWin) {
  const choices = ["rock", "paper", "scissors"];
  const emoji = { rock: "🪨", paper: "📄", scissors: "✂️" };
  const beats = { rock: "scissors", paper: "rock", scissors: "paper" };

  const resultEl = document.getElementById("rpsResult");
  const winsEl = document.getElementById("rpsWins");
  let wins = 0;
  let locked = false;

  function pickCpu(player) {
    /* Friendly odds: ~55% player wins */
    const r = Math.random();
    if (r < 0.55) {
      return choices.find((c) => beats[player] === c) || choices[0];
    }
    if (r < 0.8) return player;
    return choices.find((c) => beats[c] === player) || choices[1];
  }

  document.querySelectorAll("[data-rps]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (locked) return;
      const player = btn.dataset.rps;
      const cpu = pickCpu(player);

      let msg;
      if (player === cpu) {
        msg = `Draw! ${emoji[player]} vs ${emoji[cpu]} — try again`;
      } else if (beats[player] === cpu) {
        wins++;
        msg = `You win! ${emoji[player]} beats ${emoji[cpu]} 🎉`;
        winsEl.textContent = `Wins: ${wins} / ${WINS_NEEDED}`;
        if (wins >= WINS_NEEDED) {
          locked = true;
          resultEl.textContent = "You unlocked the secret page! ✨";
          setTimeout(() => onWin(), 1200);
        }
      } else {
        msg = `I got you — ${emoji[cpu]} beats ${emoji[player]}. Again!`;
      }
      if (!locked || wins < WINS_NEEDED) resultEl.textContent = msg;
    });
  });
}
