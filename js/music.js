/**
 * Audio: random tracks per page, dedicated page-2 song + LRC cascade.
 */
export class MusicManager {
  constructor() {
    this.manifest = { page2: null, random: [] };
    this.audio = new Audio();
    this.audio.preload = "auto";
    this.page2Audio = new Audio();
    this.page2Audio.preload = "auto";
    this.currentPage = 1;
    this.lyrics = [];
    this.lyricIndex = 0;
    this.lyricTimers = [];
    this.onTrackLabel = null;
    this.randomIndex = 0;
  }

  encodeAudioPath(path) {
    return path
      .split("/")
      .map((part, i) => (i === 0 ? part : encodeURIComponent(part)))
      .join("/");
  }

  async init() {
    try {
      const res = await fetch("audio/manifest.json");
      if (res.ok) this.manifest = await res.json();
    } catch {
      /* use defaults */
    }
    this.page2Audio.addEventListener("timeupdate", () => this.syncLyrics());
    this.page2Audio.addEventListener("ended", () => {
      window.dispatchEvent(new CustomEvent("lucy:page2-song-done"));
    });
  }

  setTrackLabelCallback(fn) {
    this.onTrackLabel = fn;
  }

  label(text) {
    if (this.onTrackLabel) this.onTrackLabel(text);
  }

  stopAll() {
    this.audio.pause();
    this.page2Audio.pause();
    this.clearLyricTimers();
    this.lyricIndex = 0;
  }

  clearLyricTimers() {
    this.lyricTimers.forEach((t) => clearTimeout(t));
    this.lyricTimers = [];
  }

  async enterPage(pageNum) {
    this.stopAll();
    this.currentPage = pageNum;

    if (pageNum === 2) {
      await this.playPage2();
      return;
    }

    if (pageNum === 7) return; /* secret — keep ambient or silent */
    await this.playRandomForPage();
  }

  async playRandomForPage() {
    const pool = (this.manifest.random || []).filter(Boolean);
    if (!pool.length) {
      this.label("Add MP3s → audio/random/");
      return;
    }
    const pick = pool[this.randomIndex % pool.length];
    this.randomIndex += 1;
    const name = decodeURIComponent(pick.split("/").pop()).replace(/\.mp3$/i, "");
    try {
      this.audio.src = this.encodeAudioPath(pick);
      this.audio.loop = true;
      await this.audio.play();
      this.label(`♪ ${name}`);
    } catch {
      this.label("Tap anywhere to enable music");
    }
  }

  async playPage2() {
    const src = this.manifest.page2?.src || "audio/page2.mp3";
    const lrc = this.manifest.page2?.lyrics || "audio/page2.lrc";
    await this.loadLrc(lrc);
    this.lyricIndex = -1;
    this.prepareLyricStage();
    try {
      this.page2Audio.src = this.encodeAudioPath(src);
      this.page2Audio.currentTime = 0;
      await this.page2Audio.play();
      this.label(`♪ ${this.manifest.page2?.title || "Too Fast — Sonder"}`);
    } catch {
      this.label("Tap anywhere to start the song");
      this.scheduleLyricCascade();
    }
  }

  prepareLyricStage() {
    const container = document.getElementById("lyricsStage");
    if (!container) return;
    container.innerHTML = `
      <div class="lyric-current is-active">♪ Intro playing — lyrics start soon</div>
      <div class="lyric-scroll" aria-label="Lyrics"></div>
    `;
  }

  async loadLrc(path) {
    this.lyrics = [];
    try {
      const r = await fetch(path);
      if (!r.ok) throw new Error("no lrc");
      const text = await r.text();
      this.lyrics = this.parseLrc(text);
    } catch {
      this.lyrics = [
        { time: 0.5, text: "Add your lyrics in audio/page2.lrc" },
        { time: 3, text: "Format: [mm:ss.xx]Line here" },
        { time: 6, text: "They will cascade beautifully" },
      ];
    }
  }

  parseLrc(text) {
    const out = [];
    const timeRe = /\[(\d+):(\d+(?:\.\d+)?)\]/g;
    for (const line of text.split(/\r?\n/)) {
      let m;
      const re = new RegExp(timeRe.source, "g");
      while ((m = re.exec(line)) !== null) {
        const t = parseInt(m[1], 10) * 60 + parseFloat(m[2]);
        const part = line.slice(re.lastIndex).trim();
        if (part) out.push({ time: t, text: part });
      }
    }
    return out.sort((a, b) => a.time - b.time);
  }

  scheduleLyricCascade() {
    /* fallback when autoplay is blocked — timer-based sync */
    this.clearLyricTimers();
    this.lyricIndex = -1;
    this.prepareLyricStage();
    for (const line of this.lyrics) {
      const ms = Math.max(0, line.time * 1000);
      const id = setTimeout(() => this.showLyricLine(line.text), ms);
      this.lyricTimers.push(id);
    }
  }

  syncLyrics() {
    if (this.currentPage !== 2 || !this.lyrics.length) return;

    const t = this.page2Audio.currentTime;
    let idx = -1;
    for (let i = 0; i < this.lyrics.length; i++) {
      if (this.lyrics[i].time <= t) idx = i;
      else break;
    }

    if (idx >= 0 && idx !== this.lyricIndex) {
      this.lyricIndex = idx;
      this.showLyricLine(this.lyrics[idx].text);
    }
  }

  showLyricLine(text) {
    const container = document.getElementById("lyricsStage");
    if (!container) return;

    let current = container.querySelector(".lyric-current");
    let scroll = container.querySelector(".lyric-scroll");
    if (!current || !scroll) {
      this.prepareLyricStage();
      current = container.querySelector(".lyric-current");
      scroll = container.querySelector(".lyric-scroll");
    }
    if (!current || !scroll) return;

    current.classList.remove("is-active");
    current.textContent = text;
    requestAnimationFrame(() => current.classList.add("is-active"));

    const past = document.createElement("p");
    past.className = "lyric-past";
    past.textContent = text;
    scroll.appendChild(past);
    scroll.scrollTop = scroll.scrollHeight;

    window.dispatchEvent(new CustomEvent("lucy:lyric", { detail: { text } }));
  }

  toggleMute() {
    const next = !this.audio.muted;
    this.audio.muted = next;
    this.page2Audio.muted = next;
    return next;
  }
}
