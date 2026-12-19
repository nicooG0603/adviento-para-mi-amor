(() => {
  "use strict";

  const STORAGE_KEYS = {
    opened: "adviento_amor_opened_v1",
    redeemed: "adviento_amor_redeemed_v1",
    scratched: "adviento_amor_scratched_v1",
    pinUnlocked: "adviento_amor_pin_v1",
    iosBannerDismissed: "adviento_amor_ios_banner_v1"
  };

  // =========================================================================
  //  ESTADO DE LA APLICACIÓN
  // =========================================================================
  const params = new URLSearchParams(window.location.search);
  const isPreviewMode = params.get("preview") === "1" || params.get("modo") === "creador";

  const state = {
    openedDays: loadJSON(STORAGE_KEYS.opened, []),
    redeemedCoupons: loadJSON(STORAGE_KEYS.redeemed, {}),
    scratchedDays: loadJSON(STORAGE_KEYS.scratched, []),
    pinUnlocked: sessionStorage.getItem(STORAGE_KEYS.pinUnlocked) === "1",
    jarOrder: [],
    jarCursor: 0,
    envelopeAnimating: false
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Safari modo privado puede restringir localStorage
    }
  }

  function getActiveDays() {
    const limit = Math.min(Math.max(CALENDAR_CONFIG.totalDays || 24, 1), CALENDAR_DAYS.length);
    return CALENDAR_DAYS.slice(0, limit);
  }

  // =========================================================================
  //  CAJITA DE MÚSICA NAVIDEÑA (WEB AUDIO API — 100% OFFLINE Y GRATIS)
  // =========================================================================
  class ChristmasMusicBox {
    constructor() {
      this.ctx = null;
      this.playing = false;
      this.timer = null;
      this.step = 0;

      // Melodía suave de "Noche de Paz" (Silent Night) en frecuencias (Hz)
      this.melody = [
        [392.0, 0.9], [440.0, 0.3], [392.0, 0.6], [329.63, 1.4],
        [392.0, 0.9], [440.0, 0.3], [392.0, 0.6], [329.63, 1.4],
        [587.33, 1.1], [587.33, 0.5], [493.88, 1.4],
        [523.25, 1.1], [523.25, 0.5], [392.0, 1.4],
        [440.0, 1.1], [440.0, 0.5], [523.25, 0.9], [493.88, 0.3], [440.0, 0.6],
        [392.0, 0.9], [440.0, 0.3], [392.0, 0.6], [329.63, 1.5],
        [587.33, 1.1], [587.33, 0.5], [659.25, 0.9], [587.33, 0.3], [493.88, 0.6],
        [523.25, 1.5], [659.25, 1.4],
        [523.25, 0.7], [392.0, 0.6], [329.63, 0.8], [392.0, 0.9], [349.23, 0.4], [293.66, 0.6],
        [261.63, 2.2]
      ];
    }

    ensureContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone(freq, duration = 0.8, volume = 0.055) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, now);

      const overGain = ctx.createGain();
      overGain.gain.setValueAtTime(volume * 0.22, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(duration, 0.45));

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + Math.max(duration, 0.5) + 0.05);
      overtone.stop(now + Math.max(duration, 0.5) + 0.05);
    }

    playSparkleChime() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 0.55, 0.035), idx * 75);
      });
    }

    toggle() {
      if (this.playing) {
        this.stop();
      } else {
        this.start();
      }
      return this.playing;
    }

    start() {
      this.ensureContext();
      this.playing = true;
      this.scheduleNext();
    }

    scheduleNext() {
      if (!this.playing) return;
      const [freq, beats] = this.melody[this.step % this.melody.length];
      this.playTone(freq, beats * 0.95, 0.045);
      this.step += 1;
      this.timer = setTimeout(() => this.scheduleNext(), beats * 620);
    }

    stop() {
      this.playing = false;
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    }
  }

  const musicBox = new ChristmasMusicBox();

  // =========================================================================
  //  MOTOR DE NIEVE SUAVE + RÁFAGAS DE CORAZONES Y ESTRELLAS
  // =========================================================================
  class FestiveFX {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.snowflakes = [];
      this.particles = [];
      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.resize();
      window.addEventListener("resize", () => this.resize());
      this.initSnow();
      this.loop();
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = rect.width || Math.min(window.innerWidth, 430);
      this.height = rect.height || window.innerHeight;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    initSnow() {
      this.snowflakes = Array.from({ length: 26 }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.3 + Math.random() * 2.4,
        vy: 0.25 + Math.random() * 0.5,
        vx: -0.2 + Math.random() * 0.4,
        alpha: 0.22 + Math.random() * 0.4,
        gold: Math.random() > 0.72
      }));
    }

    burst(count = 24, originX = this.width / 2, originY = this.height * 0.45) {
      const symbols = ["♥", "♥", "✦", "✨", "♥"];
      const colors = ["#b75c61", "#d95b6a", "#d9a03d", "#647768", "#e27d84"];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 2.1 + Math.random() * 4.4;
        this.particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.4,
          gravity: 0.085,
          alpha: 1,
          decay: 0.013 + Math.random() * 0.01,
          size: 13 + Math.random() * 11,
          symbol: symbols[i % symbols.length],
          color: colors[i % colors.length],
          rotation: (Math.random() - 0.5) * 0.5
        });
      }
    }

    loop() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Nieve sutil continua
      for (const f of this.snowflakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.015) * 0.2;
        if (f.y > this.height + 6) {
          f.y = -6;
          f.x = Math.random() * this.width;
        }
        if (f.x < -6) f.x = this.width + 6;
        if (f.x > this.width + 6) f.x = -6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.gold
          ? `rgba(217, 160, 61, ${f.alpha})`
          : `rgba(255, 255, 255, ${f.alpha + 0.15})`;
        ctx.fill();
      }

      // Ráfagas de corazones y chispas
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.99;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(p.alpha, 0);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.font = `${p.size}px Georgia, serif`;
        ctx.fillStyle = p.color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.symbol, 0, 0);
        ctx.restore();
      }

      requestAnimationFrame(() => this.loop());
    }
  }

  // =========================================================================
  //  REFERENCIAS DOM
  // =========================================================================
  const els = {
    appShell: document.getElementById("appShell"),
    fxCanvas: document.getElementById("fxCanvas"),
    previewBanner: document.getElementById("previewBanner"),
    resetProgressBtn: document.getElementById("resetProgressBtn"),
    exitPreviewBtn: document.getElementById("exitPreviewBtn"),
    musicToggleBtn: document.getElementById("musicToggleBtn"),

    splashScreen: document.getElementById("splashScreen"),
    calendarScreen: document.getElementById("calendarScreen"),

    splashFrom: document.getElementById("splashFrom"),
    splashTitle: document.getElementById("splashTitle"),
    splashTo: document.getElementById("splashTo"),
    splashLoveNote: document.getElementById("splashLoveNote"),
    envelopeBtn: document.getElementById("envelopeBtn"),
    envelopeCard: document.getElementById("envelopeCard"),
    openGiftBtn: document.getElementById("openGiftBtn"),

    calTitle: document.getElementById("calTitle"),
    calSubtitle: document.getElementById("calSubtitle"),
    countdownValues: document.getElementById("countdownValues"),
    countdownLabel: document.getElementById("countdownLabel"),
    progressTrack: document.getElementById("progressTrack"),
    progressFill: document.getElementById("progressFill"),
    monthHeading: document.getElementById("monthHeading"),
    openedCounter: document.getElementById("openedCounter"),
    calendarGrid: document.getElementById("calendarGrid"),
    footerLoveLine: document.getElementById("footerLoveLine"),
    backToEnvelopeBtn: document.getElementById("backToEnvelopeBtn"),
    installHelpBtn: document.getElementById("installHelpBtn"),

    loveJarBtn: document.getElementById("loveJarBtn"),
    couponsWalletBtn: document.getElementById("couponsWalletBtn"),
    couponsBadge: document.getElementById("couponsBadge"),

    iosInstallBanner: document.getElementById("iosInstallBanner"),
    dismissIosBannerBtn: document.getElementById("dismissIosBannerBtn"),

    dayModal: document.getElementById("dayModal"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    modalDayBadge: document.getElementById("modalDayBadge"),
    modalDayTitle: document.getElementById("modalDayTitle"),
    modalBody: document.getElementById("modalBody"),
    sendKissBtn: document.getElementById("sendKissBtn"),

    lockedModal: document.getElementById("lockedModal"),
    closeLockedBtn: document.getElementById("closeLockedBtn"),
    okLockedBtn: document.getElementById("okLockedBtn"),
    lockedDesc: document.getElementById("lockedDesc"),
    lockedSweetMsg: document.getElementById("lockedSweetMsg"),

    loveJarModal: document.getElementById("loveJarModal"),
    closeLoveJarBtn: document.getElementById("closeLoveJarBtn"),
    jarNoteText: document.getElementById("jarNoteText"),
    jarNoteIndex: document.getElementById("jarNoteIndex"),
    drawJarNoteBtn: document.getElementById("drawJarNoteBtn"),

    walletModal: document.getElementById("walletModal"),
    closeWalletBtn: document.getElementById("closeWalletBtn"),
    walletList: document.getElementById("walletList"),

    pinModal: document.getElementById("pinModal"),
    closePinBtn: document.getElementById("closePinBtn"),
    pinHint: document.getElementById("pinHint"),
    pinForm: document.getElementById("pinForm"),
    pinInput: document.getElementById("pinInput"),
    pinError: document.getElementById("pinError"),

    installModal: document.getElementById("installModal"),
    closeInstallModalBtn: document.getElementById("closeInstallModalBtn"),
    doneInstallModalBtn: document.getElementById("doneInstallModalBtn")
  };

  const fx = new FestiveFX(els.fxCanvas);

  // =========================================================================
  //  INICIALIZACIÓN DE TEXTOS PERSONALIZADOS
  // =========================================================================
  function hydrateConfig() {
    const titleHTML = `${escapeHtml(CALENDAR_CONFIG.title)} <span aria-hidden="true">${CALENDAR_CONFIG.titleEmojis || "✨🎄"}</span>`;
    document.title = `${CALENDAR_CONFIG.title} — Calendario de Adviento`;
    els.splashFrom.textContent = `De parte de ${CALENDAR_CONFIG.fromName}`;
    els.splashTitle.innerHTML = titleHTML;
    els.splashTo.textContent = `Para ${CALENDAR_CONFIG.toName}`;
    els.splashLoveNote.textContent = CALENDAR_CONFIG.splashWhisper || "";
    els.calTitle.innerHTML = titleHTML;
    els.calSubtitle.textContent = `Un regalo de ${CALENDAR_CONFIG.fromName} para ${CALENDAR_CONFIG.toName}`;
    els.monthHeading.textContent = `Diciembre De ${CALENDAR_CONFIG.year}`;
    els.footerLoveLine.textContent = CALENDAR_CONFIG.footerLoveLine || "";
    els.pinHint.textContent = CALENDAR_CONFIG.pinHint || "Ingresa nuestra fecha especial";

    if (isPreviewMode) {
      els.previewBanner.classList.remove("hidden");
      els.appShell.classList.add("has-preview");
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // =========================================================================
  //  LÓGICA DE FECHAS Y CUENTA REGRESIVA A NAVIDAD
  // =========================================================================
  function isDayUnlocked(dayNumber) {
    if (isPreviewMode) return true;
    const now = new Date();
    const unlockAt = new Date(CALENDAR_CONFIG.year, 11, dayNumber, 0, 0, 0);
    return now >= unlockAt;
  }

  function getTimeUntilDay(dayNumber) {
    const now = new Date();
    const target = new Date(CALENDAR_CONFIG.year, 11, dayNumber, 0, 0, 0);
    const diff = Math.max(0, target - now);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    return { days, hours, minutes };
  }

  function updateCountdown() {
    const now = new Date();
    const year = CALENDAR_CONFIG.year;
    const christmas = new Date(year, 11, 25, 0, 0, 0);
    const diff = christmas - now;

    if (diff <= 0) {
      els.countdownValues.innerHTML = `<span class="cd-num" style="font-size:28px;">¡Feliz Navidad! 🎄♥</span>`;
      els.countdownLabel.textContent = "Hoy celebramos nuestro amor";
      els.progressFill.style.width = "100%";
      els.progressTrack.setAttribute("aria-valuenow", "100");
      return;
    }

    const totalHours = Math.floor(diff / (1000 * 60 * 60));
    const totalDays = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    const minutes = Math.floor((diff / (1000 * 60)) % 60);

    let units;
    if (totalDays >= 30) {
      const months = Math.floor(totalDays / 30);
      const remDays = totalDays % 30;
      units = [
        { num: months, label: months === 1 ? "mes" : "meses" },
        { num: remDays, label: remDays === 1 ? "día" : "días" },
        { num: hours, label: hours === 1 ? "hora" : "horas" }
      ];
    } else {
      units = [
        { num: totalDays, label: totalDays === 1 ? "día" : "días" },
        { num: hours, label: hours === 1 ? "hora" : "horas" },
        { num: minutes, label: "min" }
      ];
    }

    els.countdownValues.innerHTML = units
      .map(
        (u) =>
          `<div class="cd-unit"><span class="cd-num">${u.num}</span><span class="cd-label">${u.label}</span></div>`
      )
      .join("");
    els.countdownLabel.textContent = "para Navidad";

    // Barra de progreso: desde el 1 de diciembre hasta el 25 de diciembre
    const decStart = new Date(year, 11, 1, 0, 0, 0);
    const novStart = new Date(year, 10, 1, 0, 0, 0);
    const rangeStart = now >= decStart ? decStart : novStart;
    const pct = Math.min(100, Math.max(4, Math.round(((now - rangeStart) / (christmas - rangeStart)) * 100)));
    els.progressFill.style.width = `${pct}%`;
    els.progressTrack.setAttribute("aria-valuenow", String(pct));
  }

  // =========================================================================
  //  GRILLA DEL CALENDARIO
  // =========================================================================
  const ICONS = {
    arch: `<svg class="day-card__arch" viewBox="0 0 28 10" fill="none" aria-hidden="true"><path d="M3 8C7 2 21 2 25 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5" stroke="currentColor" stroke-width="1.9"/><path d="M8 11V8C8 5.79 9.79 4 12 4C14.21 4 16 5.79 16 8V11" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="15.7" r="1.2" fill="currentColor"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3L14.2 9.2L20.5 11.5L14.2 13.8L12 20L9.8 13.8L3.5 11.5L9.8 9.2L12 3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.4C11.7 20.4 11.4 20.3 11.2 20.1C6.2 15.8 3.5 12.7 3.5 9.1C3.5 6.2 5.8 4 8.6 4C10.1 4 11.4 4.7 12 5.8C12.6 4.7 13.9 4 15.4 4C18.2 4 20.5 6.2 20.5 9.1C20.5 12.7 17.8 15.8 12.8 20.1C12.6 20.3 12.3 20.4 12 20.4Z"/></svg>`
  };

  function renderCalendarGrid() {
    const days = getActiveDays();
    const variants = ["red", "green", "cream"];

    els.calendarGrid.innerHTML = "";

    days.forEach((item, idx) => {
      const unlocked = isDayUnlocked(item.day);
      const opened = state.openedDays.includes(item.day);
      const colorClass = `day-card--${variants[idx % 3]}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "listitem");
      btn.className = `day-card ${colorClass}`;
      if (item.day === 24) btn.classList.add("day-card--finale");
      if (days.length === 25 && item.day === 25) btn.classList.add("day-card--wide");
      btn.classList.add(unlocked ? "is-available" : "is-locked");
      if (opened) btn.classList.add("is-opened");

      const statusLabel = !unlocked
        ? "bloqueado"
        : opened
          ? "abierto"
          : "disponible para abrir";
      btn.setAttribute("aria-label", `Día ${item.day} de diciembre, ${statusLabel}`);

      const dotHtml = unlocked && !opened ? `<span class="day-card__dot" aria-hidden="true"></span>` : "";
      const iconHtml = !unlocked ? ICONS.lock : opened ? ICONS.heart : ICONS.sparkle;

      btn.innerHTML = `
        ${dotHtml}
        ${ICONS.arch}
        <span class="day-card__num">${item.day}</span>
        <span class="day-card__status">${iconHtml}</span>
      `;

      btn.addEventListener("click", () => handleDayClick(item, btn));
      els.calendarGrid.appendChild(btn);
    });

    const openedInActive = days.filter((d) => state.openedDays.includes(d.day)).length;
    els.openedCounter.textContent = `${openedInActive} / ${days.length} abiertos`;

    updateCouponsBadge();
  }

  function updateCouponsBadge() {
    const unlockedCoupons = getActiveDays().filter(
      (d) => d.type === "coupon" && (state.openedDays.includes(d.day) || isPreviewMode)
    );
    const pendingCount = unlockedCoupons.filter((d) => !state.redeemedCoupons[d.day]).length;

    if (pendingCount > 0) {
      els.couponsBadge.textContent = String(pendingCount);
      els.couponsBadge.classList.remove("hidden");
    } else {
      els.couponsBadge.classList.add("hidden");
    }
  }

  // =========================================================================
  //  INTERACCIÓN AL TOCAR UN DÍA
  // =========================================================================
  function handleDayClick(item, cardEl) {
    if (!isDayUnlocked(item.day)) {
      cardEl.classList.remove("is-shaking");
      void cardEl.offsetWidth;
      cardEl.classList.add("is-shaking");
      openLockedModal(item.day);
      return;
    }

    const wasAlreadyOpened = state.openedDays.includes(item.day);
    if (!wasAlreadyOpened) {
      state.openedDays.push(item.day);
      saveJSON(STORAGE_KEYS.opened, state.openedDays);
      renderCalendarGrid();
      musicBox.playSparkleChime();
      fx.burst(item.finale ? 45 : 28);
    }

    openDayModal(item);
  }

  function openLockedModal(dayNumber) {
    const { days, hours, minutes } = getTimeUntilDay(dayNumber);
    let waitText = "";
    if (days > 0) {
      waitText = `en ${days} ${days === 1 ? "día" : "días"} y ${hours} ${hours === 1 ? "hora" : "horas"}`;
    } else if (hours > 0) {
      waitText = `en ${hours} ${hours === 1 ? "hora" : "horas"} y ${minutes} min`;
    } else {
      waitText = `en solo ${Math.max(1, minutes)} minutos`;
    }

    els.lockedDesc.textContent = `La sorpresa del ${dayNumber} de diciembre se desbloqueará ${waitText}.`;
    els.lockedSweetMsg.textContent = LOCKED_MESSAGES[(dayNumber - 1) % LOCKED_MESSAGES.length];
    showModal(els.lockedModal);
  }

  // =========================================================================
  //  RENDERIZADORES DE SORPRESAS DENTRO DEL MODAL
  // =========================================================================
  function openDayModal(item) {
    els.modalDayBadge.textContent = `Día ${item.day} de Diciembre`;
    els.modalDayTitle.textContent = item.title;
    els.modalBody.innerHTML = "";

    switch (item.type) {
      case "letter":
        renderLetterContent(item);
        break;
      case "scratch":
        renderScratchContent(item);
        break;
      case "coupon":
        renderCouponContent(item);
        break;
      case "photo":
        renderPhotoContent(item);
        break;
      case "reasons":
        renderReasonsContent(item);
        break;
      case "song":
        renderSongContent(item);
        break;
      case "riddle":
        renderRiddleContent(item);
        break;
      default:
        renderLetterContent(item);
    }

    showModal(els.dayModal);
  }

  function renderLetterContent(item) {
    const card = document.createElement("div");
    card.className = `letter-card ${item.finale ? "letter-card--finale" : ""}`;
    const paras = (item.paragraphs || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");
    const sign = item.signature
      ? `<div class="letter-sign">${escapeHtml(item.signature)}</div>`
      : "";
    card.innerHTML = `${paras}${sign}`;
    els.modalBody.appendChild(card);
  }

  function renderScratchContent(item) {
    const alreadyScratched = state.scratchedDays.includes(item.day);

    const intro = document.createElement("p");
    intro.className = "scratch-intro";
    intro.textContent = item.intro || "Raspa con tu dedito para revelar tu sorpresa:";
    els.modalBody.appendChild(intro);

    const wrap = document.createElement("div");
    wrap.className = "scratch-wrap";
    wrap.innerHTML = `
      <div class="scratch-prize">
        <div class="scratch-prize__emoji" aria-hidden="true">${escapeHtml(item.emoji || "✨🎁")}</div>
        <h4 class="scratch-prize__title">${escapeHtml(item.prizeTitle || "")}</h4>
        <p class="scratch-prize__text">${escapeHtml(item.prizeText || "")}</p>
      </div>
      <canvas class="scratch-canvas ${alreadyScratched ? "is-revealed" : ""}" aria-label="Área raspable con el dedo"></canvas>
    `;
    els.modalBody.appendChild(wrap);

    const hint = document.createElement("p");
    hint.className = "scratch-hint";
    hint.textContent = alreadyScratched
      ? "¡Sorpresa descubierta! ♥"
      : "Desliza tu dedito sobre el dorado hasta descubrirla ✨";
    els.modalBody.appendChild(hint);

    if (alreadyScratched) return;

    const canvas = wrap.querySelector("canvas");
    // Inicializar después del frame de montaje para tener medidas exactas
    requestAnimationFrame(() => initScratchCanvas(canvas, item.day, hint));
  }

  function initScratchCanvas(canvas, dayNumber, hintEl) {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(240, Math.round(rect.width));
    const height = Math.max(185, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Capa metálica dorada/navideña
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#e7bc66");
    grad.addColorStop(0.5, "#d69c3c");
    grad.addColorStop(1, "#c4842c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Estrellitas decorativas sobre la capa raspable
    ctx.fillStyle = "rgba(255, 250, 235, 0.45)";
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 53) % (width - 24)) + 12;
      const sy = ((i * 37) % (height - 24)) + 12;
      ctx.font = "14px Georgia, serif";
      ctx.fillText(i % 2 === 0 ? "✦" : "♥", sx, sy);
    }

    ctx.fillStyle = "#5c260d";
    ctx.font = "600 16px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✨ Raspa aquí con tu dedo ✨", width / 2, height / 2);

    let isDrawing = false;
    let revealed = false;
    let strokeCount = 0;

    function getPos(e) {
      const box = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: clientX - box.left,
        y: clientY - box.top
      };
    }

    function scratchAt(pos) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
      ctx.fill();
      strokeCount += 1;

      if (strokeCount % 10 === 0 && !revealed) {
        checkScratchPercent();
      }
    }

    function checkScratchPercent() {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const totalPixels = imgData.length / 4;
      // Muestreo cada 16 pixeles para rendimiento fluido en iPhone
      for (let i = 3; i < imgData.length; i += 64) {
        if (imgData[i] < 128) cleared += 1;
      }
      const ratio = cleared / (totalPixels / 16);
      if (ratio >= 0.4) {
        revealed = true;
        canvas.classList.add("is-revealed");
        hintEl.textContent = "¡Sorpresa descubierta! ♥";
        if (!state.scratchedDays.includes(dayNumber)) {
          state.scratchedDays.push(dayNumber);
          saveJSON(STORAGE_KEYS.scratched, state.scratchedDays);
        }
        musicBox.playSparkleChime();
        fx.burst(34);
      }
    }

    const onStart = (e) => {
      if (revealed) return;
      isDrawing = true;
      if (e.pointerId !== undefined && canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch {}
      }
      scratchAt(getPos(e));
    };

    const onMove = (e) => {
      if (!isDrawing || revealed) return;
      if (e.cancelable) e.preventDefault();
      scratchAt(getPos(e));
    };

    const onEnd = () => {
      if (!isDrawing) return;
      isDrawing = false;
      if (!revealed) checkScratchPercent();
    };

    if (window.PointerEvent) {
      canvas.addEventListener("pointerdown", onStart);
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerup", onEnd);
      canvas.addEventListener("pointercancel", onEnd);
    } else {
      canvas.addEventListener("touchstart", onStart, { passive: true });
      canvas.addEventListener("touchmove", onMove, { passive: false });
      canvas.addEventListener("touchend", onEnd, { passive: true });
    }
  }

  function renderCouponContent(item) {
    const redeemedDate = state.redeemedCoupons[item.day];
    const card = document.createElement("div");
    card.className = "coupon-card";

    const waText = encodeURIComponent(
      `¡Amor! 💕🎄 Acabo de canjear mi vale del Día ${item.day} del Calendario de Adviento: "${item.headline}" ♥`
    );
    const waBase = CALENDAR_CONFIG.whatsappNumber
      ? `https://wa.me/${CALENDAR_CONFIG.whatsappNumber}?text=${waText}`
      : `https://wa.me/?text=${waText}`;

    card.innerHTML = `
      <span class="coupon-tag">Vale Oficial de Amor · Día ${item.day}</span>
      <h4 class="coupon-headline">${escapeHtml(item.headline)}</h4>
      <p class="coupon-desc">${escapeHtml(item.description)}</p>
      <p class="coupon-fineprint">${escapeHtml(item.finePrint || "Válido por siempre ♥")}</p>
      <div class="coupon-actions" id="couponActions"></div>
    `;

    els.modalBody.appendChild(card);

    const actionsEl = card.querySelector("#couponActions");
    const renderActions = (stampDate) => {
      if (stampDate) {
        actionsEl.innerHTML = `
          <div class="coupon-stamp">CANJEADO ♥ · ${escapeHtml(stampDate)}</div>
          <a class="wa-btn" href="${waBase}" target="_blank" rel="noopener noreferrer">
            <span>💬</span>
            <span>Avisarle por WhatsApp</span>
          </a>
        `;
      } else {
        actionsEl.innerHTML = `
          <button type="button" class="pill-btn pill-btn--sm" id="redeemNowBtn">Canjear este vale ♥</button>
        `;
        actionsEl.querySelector("#redeemNowBtn").addEventListener("click", () => {
          const formatted = new Date().toLocaleDateString("es-ES", {
            day: "numeric",
            month: "short"
          });
          state.redeemedCoupons[item.day] = formatted;
          saveJSON(STORAGE_KEYS.redeemed, state.redeemedCoupons);
          updateCouponsBadge();
          musicBox.playSparkleChime();
          fx.burst(34);
          renderActions(formatted);
        });
      }
    };

    renderActions(redeemedDate);
  }

  function renderPhotoContent(item) {
    const scene = document.createElement("div");
    scene.className = "polaroid-scene";

    const hasImage = Boolean(item.image && item.image.trim());
    const fallbackHtml = `
      <div class="polaroid-art">
        <div class="polaroid-art__icon" aria-hidden="true">${escapeHtml(item.fallbackIcon || "🎄♥")}</div>
        <div class="polaroid-art__label">${escapeHtml(item.caption || "Nuestro recuerdo favorito")}</div>
        ${
          isPreviewMode
            ? `<span class="polaroid-art__tip">Tip creador: agrega tu foto en data/calendar.js (día ${item.day})</span>`
            : ""
        }
      </div>
    `;
    const mediaHtml = hasImage
      ? `<img class="polaroid-img" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.caption || item.title)}" />`
      : fallbackHtml;

    scene.innerHTML = `
      <div class="polaroid-flipper" id="polaroidFlipper">
        <div class="polaroid-face polaroid-face--front">
          <span class="polaroid-tape" aria-hidden="true"></span>
          ${mediaHtml}
          <p class="polaroid-caption">${escapeHtml(item.caption || "")}</p>
        </div>
        <div class="polaroid-face polaroid-face--back">
          <span class="modal-badge" style="margin-bottom:10px;">Escrito detrás de la foto</span>
          <p class="polaroid-back-note">${escapeHtml(item.backNote || "Te amo hoy y siempre ♥")}</p>
        </div>
      </div>
      <button type="button" class="polaroid-flip-btn" id="polaroidFlipBtn">Dar vuelta la foto ↻</button>
    `;

    els.modalBody.appendChild(scene);

    const imgEl = scene.querySelector(".polaroid-img");
    if (imgEl) {
      imgEl.addEventListener("error", () => {
        imgEl.outerHTML = fallbackHtml;
      });
    }

    const flipper = scene.querySelector("#polaroidFlipper");
    const flipBtn = scene.querySelector("#polaroidFlipBtn");
    flipBtn.addEventListener("click", () => {
      const flipped = flipper.classList.toggle("is-flipped");
      flipBtn.textContent = flipped ? "Ver el frente de la foto ↺" : "Dar vuelta la foto ↻";
    });
  }

  function renderReasonsContent(item) {
    const reasons = item.reasons && item.reasons.length ? item.reasons : ["Porque eres increíble ♥"];
    let idx = 0;

    const deck = document.createElement("div");
    deck.className = "reasons-deck";
    deck.innerHTML = `
      <div class="reasons-count" id="reasonCounter">Razón 1 de ${reasons.length}</div>
      <div class="reasons-text" id="reasonText"></div>
      <div class="reasons-dots" id="reasonDots"></div>
      <button type="button" class="pill-btn pill-btn--sm" id="nextReasonBtn">Siguiente razón ♥</button>
    `;

    els.modalBody.appendChild(deck);

    const counterEl = deck.querySelector("#reasonCounter");
    const textEl = deck.querySelector("#reasonText");
    const dotsEl = deck.querySelector("#reasonDots");
    const nextBtn = deck.querySelector("#nextReasonBtn");

    function updateReason() {
      counterEl.textContent = `Razón ${idx + 1} de ${reasons.length}`;
      textEl.textContent = reasons[idx];
      dotsEl.innerHTML = reasons
        .map((_, i) => `<span class="${i === idx ? "is-active" : ""}"></span>`)
        .join("");
      nextBtn.textContent = idx === reasons.length - 1 ? "Volver a empezar ♥" : "Siguiente razón ♥";
    }

    nextBtn.addEventListener("click", () => {
      idx = (idx + 1) % reasons.length;
      updateReason();
      fx.burst(12);
    });

    updateReason();
  }

  function renderSongContent(item) {
    const card = document.createElement("div");
    card.className = "song-card";
    card.innerHTML = `
      <div class="song-disc" aria-hidden="true"></div>
      <h4 class="song-title">${escapeHtml(item.songTitle)}</h4>
      <p class="song-artist">${escapeHtml(item.artist)}</p>
      ${item.lyric ? `<blockquote class="song-lyric">${escapeHtml(item.lyric)}</blockquote>` : ""}
      ${item.note ? `<p class="song-note">${escapeHtml(item.note)}</p>` : ""}
      ${
        item.url
          ? `<a class="song-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer"><span>▶</span><span>Escuchar nuestra canción</span></a>`
          : ""
      }
    `;
    els.modalBody.appendChild(card);
  }

  function renderRiddleContent(item) {
    const box = document.createElement("div");
    box.className = "riddle-box";
    box.innerHTML = `
      <p class="riddle-question">${escapeHtml(item.question)}</p>
      <button type="button" class="pill-btn pill-btn--sm pill-btn--green" id="revealRiddleBtn">
        ${escapeHtml(item.buttonLabel || "Ver respuesta ♥")}
      </button>
      <div class="riddle-answer hidden" id="riddleAnswer">${escapeHtml(item.answer)}</div>
    `;
    els.modalBody.appendChild(box);

    const btn = box.querySelector("#revealRiddleBtn");
    const ans = box.querySelector("#riddleAnswer");
    btn.addEventListener("click", () => {
      ans.classList.remove("hidden");
      btn.classList.add("hidden");
      musicBox.playSparkleChime();
      fx.burst(24);
    });
  }

  // =========================================================================
  //  FRASCO DE AMOR & BILLETERA DE VALES
  // =========================================================================
  function shuffleJar() {
    state.jarOrder = LOVE_JAR_NOTES.map((_, i) => i).sort(() => Math.random() - 0.5);
    state.jarCursor = 0;
  }

  function drawJarNote(withBurst = false) {
    if (!state.jarOrder.length || state.jarCursor >= state.jarOrder.length) {
      shuffleJar();
    }
    const noteIdx = state.jarOrder[state.jarCursor];
    state.jarCursor += 1;

    els.jarNoteText.textContent = `“${LOVE_JAR_NOTES[noteIdx]}”`;
    els.jarNoteIndex.textContent = `Notita #${noteIdx + 1} de ${LOVE_JAR_NOTES.length} ♥`;
    if (withBurst) fx.burst(18);
  }

  function openWalletModal() {
    const coupons = getActiveDays().filter((d) => d.type === "coupon");
    const unlockedCoupons = coupons.filter(
      (d) => state.openedDays.includes(d.day) || isPreviewMode
    );

    if (!unlockedCoupons.length) {
      els.walletList.innerHTML = `
        <p class="wallet-empty">
          Todavía no has descubierto tus vales navideños 🎟️.<br />
          ¡A medida que abras los días de diciembre irán apareciendo aquí!
        </p>
      `;
    } else {
      els.walletList.innerHTML = "";
      unlockedCoupons.forEach((coupon) => {
        const redeemed = state.redeemedCoupons[coupon.day];
        const row = document.createElement("button");
        row.type = "button";
        row.className = "wallet-item";
        row.innerHTML = `
          <div>
            <p class="wallet-item__title">${escapeHtml(coupon.headline)}</p>
            <p class="wallet-item__meta">Día ${coupon.day} de diciembre</p>
          </div>
          <span class="wallet-pill ${redeemed ? "wallet-pill--done" : ""}">
            ${redeemed ? `Canjeado (${escapeHtml(redeemed)})` : "Disponible ♥"}
          </span>
        `;
        row.addEventListener("click", () => {
          hideModal(els.walletModal);
          openDayModal(coupon);
        });
        els.walletList.appendChild(row);
      });
    }

    showModal(els.walletModal);
  }

  // =========================================================================
  //  NAVEGACIÓN DE PANTALLAS + SOBRE + PIN OPCIONAL
  // =========================================================================
  function enterCalendarWithEnvelopeAnimation() {
    if (state.envelopeAnimating) return;

    // Verificar si se configuró un PIN opcional
    if (CALENDAR_CONFIG.pin && !state.pinUnlocked && !isPreviewMode) {
      els.pinInput.value = "";
      els.pinError.classList.add("hidden");
      showModal(els.pinModal);
      setTimeout(() => els.pinInput.focus(), 180);
      return;
    }

    state.envelopeAnimating = true;
    els.envelopeCard.classList.add("is-opening");
    musicBox.playSparkleChime();
    fx.burst(30);

    setTimeout(() => {
      els.splashScreen.classList.remove("is-active");
      els.calendarScreen.classList.add("is-active");
      window.scrollTo({ top: 0, behavior: "instant" });
      state.envelopeAnimating = false;
      maybeShowIosBanner();
    }, 780);
  }

  function returnToEnvelope() {
    els.envelopeCard.classList.remove("is-opening");
    els.calendarScreen.classList.remove("is-active");
    els.splashScreen.classList.add("is-active");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // =========================================================================
  //  DETECCIÓN DE IPHONE SAFARI PARA SUGERIR "AGREGAR A INICIO"
  // =========================================================================
  function maybeShowIosBanner() {
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isStandalone = window.navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
    const dismissed = localStorage.getItem(STORAGE_KEYS.iosBannerDismissed) === "1";

    if (isIos && !isStandalone && !dismissed) {
      els.iosInstallBanner.classList.remove("hidden");
    }
  }

  // =========================================================================
  //  UTILIDADES DE MODALES
  // =========================================================================
  function showModal(modalEl) {
    modalEl.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function hideModal(modalEl) {
    modalEl.classList.add("hidden");
    const anyOpen = document.querySelector(".modal-backdrop:not(.hidden)");
    if (!anyOpen) {
      document.body.style.overflow = "";
    }
  }

  function bindModalClose(modalEl, closeBtns) {
    closeBtns.forEach((btn) => btn && btn.addEventListener("click", () => hideModal(modalEl)));
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) hideModal(modalEl);
    });
  }

  // =========================================================================
  //  EVENTOS
  // =========================================================================
  function bindEvents() {
    els.envelopeBtn.addEventListener("click", enterCalendarWithEnvelopeAnimation);
    els.openGiftBtn.addEventListener("click", enterCalendarWithEnvelopeAnimation);
    els.backToEnvelopeBtn.addEventListener("click", returnToEnvelope);

    els.musicToggleBtn.addEventListener("click", () => {
      const playing = musicBox.toggle();
      els.musicToggleBtn.classList.toggle("is-playing", playing);
      els.musicToggleBtn.setAttribute("aria-pressed", String(playing));
      els.musicToggleBtn.setAttribute(
        "aria-label",
        playing ? "Pausar cajita de música navideña" : "Activar cajita de música navideña"
      );
    });

    els.sendKissBtn.addEventListener("click", () => {
      musicBox.playSparkleChime();
      fx.burst(36);
      const original = els.sendKissBtn.innerHTML;
      els.sendKissBtn.innerHTML = `<span aria-hidden="true">🥰</span><span>¡Besitos recibidos! ♥</span>`;
      setTimeout(() => {
        els.sendKissBtn.innerHTML = original;
      }, 1500);
    });

    els.loveJarBtn.addEventListener("click", () => {
      drawJarNote(false);
      showModal(els.loveJarModal);
    });

    els.drawJarNoteBtn.addEventListener("click", () => drawJarNote(true));
    els.couponsWalletBtn.addEventListener("click", openWalletModal);
    els.installHelpBtn.addEventListener("click", () => showModal(els.installModal));

    els.dismissIosBannerBtn.addEventListener("click", () => {
      els.iosInstallBanner.classList.add("hidden");
      try {
        localStorage.setItem(STORAGE_KEYS.iosBannerDismissed, "1");
      } catch {}
    });

    // Controles de Modo Vista Previa
    els.exitPreviewBtn.addEventListener("click", () => {
      const url = new URL(window.location.href);
      url.searchParams.delete("preview");
      url.searchParams.delete("modo");
      window.location.href = url.toString();
    });

    els.resetProgressBtn.addEventListener("click", () => {
      state.openedDays = [];
      state.redeemedCoupons = {};
      state.scratchedDays = [];
      saveJSON(STORAGE_KEYS.opened, []);
      saveJSON(STORAGE_KEYS.redeemed, {});
      saveJSON(STORAGE_KEYS.scratched, []);
      renderCalendarGrid();
    });

    // Formulario PIN opcional
    els.pinForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (els.pinInput.value.trim() === String(CALENDAR_CONFIG.pin).trim()) {
        state.pinUnlocked = true;
        sessionStorage.setItem(STORAGE_KEYS.pinUnlocked, "1");
        hideModal(els.pinModal);
        enterCalendarWithEnvelopeAnimation();
      } else {
        els.pinError.classList.remove("hidden");
        els.pinInput.value = "";
        els.pinInput.focus();
      }
    });

    bindModalClose(els.dayModal, [els.closeModalBtn]);
    bindModalClose(els.lockedModal, [els.closeLockedBtn, els.okLockedBtn]);
    bindModalClose(els.loveJarModal, [els.closeLoveJarBtn]);
    bindModalClose(els.walletModal, [els.closeWalletBtn]);
    bindModalClose(els.pinModal, [els.closePinBtn]);
    bindModalClose(els.installModal, [els.closeInstallModalBtn, els.doneInstallModalBtn]);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not(.hidden)").forEach((m) => hideModal(m));
      }
    });
  }

  // =========================================================================
  //  SINCRONIZACIÓN SILENCIOSA Y SERVICE WORKER (PWA OFFLINE)
  // =========================================================================
  let swRegistration = null;
  let lastSyncAt = 0;
  let syncInFlight = false;
  let lastDataSnapshot = getDataSnapshot();

  function getDataSnapshot() {
    return JSON.stringify({
      CALENDAR_CONFIG,
      LOCKED_MESSAGES,
      LOVE_JAR_NOTES,
      CALENDAR_DAYS
    });
  }

  async function syncLatestContent(force = false) {
    if (syncInFlight || navigator.onLine === false) return;
    if (!force && Date.now() - lastSyncAt < 20000) return;

    syncInFlight = true;
    lastSyncAt = Date.now();

    try {
      const res = await fetch(`./data/calendar.js?_=${Date.now()}`, {
        cache: "no-store"
      });
      if (!res.ok) return;

      const scriptText = await res.text();
      const extract = new Function(
        `${scriptText}\nreturn { CALENDAR_CONFIG, LOCKED_MESSAGES, LOVE_JAR_NOTES, CALENDAR_DAYS };`
      );
      const fresh = extract();

      if (!fresh || !fresh.CALENDAR_CONFIG || !Array.isArray(fresh.CALENDAR_DAYS)) {
        return;
      }

      const freshSnapshot = JSON.stringify(fresh);
      if (freshSnapshot === lastDataSnapshot) return;

      lastDataSnapshot = freshSnapshot;
      Object.assign(CALENDAR_CONFIG, fresh.CALENDAR_CONFIG);
      if (Array.isArray(fresh.LOCKED_MESSAGES)) {
        LOCKED_MESSAGES.splice(0, LOCKED_MESSAGES.length, ...fresh.LOCKED_MESSAGES);
      }
      if (Array.isArray(fresh.LOVE_JAR_NOTES)) {
        LOVE_JAR_NOTES.splice(0, LOVE_JAR_NOTES.length, ...fresh.LOVE_JAR_NOTES);
        state.jarOrder = [];
      }
      CALENDAR_DAYS.splice(0, CALENDAR_DAYS.length, ...fresh.CALENDAR_DAYS);

      hydrateConfig();
      updateCountdown();
      renderCalendarGrid();
    } catch {
      // Silencioso: si no hay red o ocurre cualquier fallo, mantiene los datos actuales
    } finally {
      syncInFlight = false;
    }
  }

  function bindAutoSync() {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        updateCountdown();
        renderCalendarGrid();
        syncLatestContent(false);
        if (swRegistration) swRegistration.update().catch(() => {});
      }
    });

    window.addEventListener("pageshow", (e) => {
      if (e.persisted) {
        updateCountdown();
        renderCalendarGrid();
        syncLatestContent(false);
      }
    });

    window.addEventListener("online", () => {
      syncLatestContent(true);
      if (swRegistration) swRegistration.update().catch(() => {});
    });
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      const hadController = Boolean(navigator.serviceWorker.controller);
      let reloadedForUpdate = false;

      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!hadController || reloadedForUpdate) return;
        const onSplash = els.splashScreen.classList.contains("is-active");
        const hasOpenModal = Boolean(document.querySelector(".modal-backdrop:not(.hidden)"));
        if (onSplash && !hasOpenModal && !state.envelopeAnimating) {
          reloadedForUpdate = true;
          window.location.reload();
        }
      });

      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("./sw.js", { updateViaCache: "none" })
          .then((reg) => {
            swRegistration = reg;
            reg.update().catch(() => {});
          })
          .catch(() => {});
      });
    }
  }

  // =========================================================================
  //  ARRANQUE
  // =========================================================================
  hydrateConfig();
  updateCountdown();
  setInterval(updateCountdown, 30000);
  renderCalendarGrid();
  bindEvents();
  bindAutoSync();
  registerServiceWorker();
  setTimeout(() => syncLatestContent(true), 600);
})();
