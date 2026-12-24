/* =========================================================
   CARTA DE BUENOS DESEOS — LÓGICA, PARTÍCULAS Y AUDIO
========================================================= */

(() => {
  const body = document.body;
  const giftStage = document.querySelector(".gift-stage");
  const giftBox = document.getElementById("gift-box");
  const tapHint = document.getElementById("tap-hint");
  const postOpenCta = document.getElementById("post-open-cta");
  const progressBar = document.getElementById("progress-bar");
  const dots = Array.from(document.querySelectorAll(".chapter-dots .dot"));
  const sections = Array.from(document.querySelectorAll(".section"));

  let giftOpened = false;

  /* =======================================================
     1. AUDIO NAVIDEÑO SINTETIZADO (WEB AUDIO API)
  ======================================================= */
  let audioCtx = null;
  let musicPlaying = false;
  let musicTimer = null;
  const musicToggle = document.getElementById("music-toggle");
  const musicIcon = document.getElementById("music-icon");
  const musicLabel = document.getElementById("music-label");

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function playBellNote(freq, duration = 0.7, volume = 0.08, delay = 0) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function playGiftOpenChime() {
    ensureAudio();
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51]; // Do5 - Mi5 - Sol5 - Do6 - Mi6
    notes.forEach((n, idx) => playBellNote(n, 1.1, 0.09, idx * 0.08));
  }

  // Melodía suave estilo cajita de música
  const melody = [
    [523.25, 0.45], [587.33, 0.45], [523.25, 0.45], [440.0, 0.9],
    [523.25, 0.45], [587.33, 0.45], [523.25, 0.45], [440.0, 0.9],
    [783.99, 0.6], [783.99, 0.45], [659.25, 0.9],
    [698.46, 0.6], [698.46, 0.45], [587.33, 0.9],
  ];
  let melodyIdx = 0;

  function stepMusic() {
    if (!musicPlaying) return;
    const [freq, dur] = melody[melodyIdx % melody.length];
    playBellNote(freq, dur * 1.4, 0.045, 0);
    melodyIdx++;
    musicTimer = setTimeout(stepMusic, dur * 1000);
  }

  function setMusicState(active) {
    musicPlaying = active;
    if (active) {
      ensureAudio();
      musicIcon.textContent = "♪";
      musicLabel.textContent = "Música ambiental: Silenciar";
      clearTimeout(musicTimer);
      stepMusic();
    } else {
      musicIcon.textContent = "♪";
      musicLabel.textContent = "Música ambiental: Activar";
      clearTimeout(musicTimer);
    }
  }

  musicToggle.addEventListener("click", () => {
    setMusicState(!musicPlaying);
  });

  /* =======================================================
     2. CANVAS DE NIEVE AMBIENTAL
  ======================================================= */
  const snowCanvas = document.getElementById("snow-canvas");
  const snowCtx = snowCanvas.getContext("2d");
  let snowflakes = [];

  function resizeCanvases() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
    celebCanvas.width = window.innerWidth;
    celebCanvas.height = window.innerHeight;
  }

  function initSnow() {
    const count = Math.min(95, Math.floor(window.innerWidth / 14));
    snowflakes = Array.from({ length: count }, () => ({
      x: Math.random() * snowCanvas.width,
      y: Math.random() * snowCanvas.height,
      r: Math.random() * 2.4 + 0.8,
      speedY: Math.random() * 0.8 + 0.35,
      speedX: Math.random() * 0.5 - 0.25,
      opacity: Math.random() * 0.55 + 0.2,
    }));
  }

  function renderSnow() {
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    for (const f of snowflakes) {
      f.y += f.speedY;
      f.x += f.speedX + Math.sin(f.y * 0.01) * 0.25;

      if (f.y > snowCanvas.height + 5) {
        f.y = -5;
        f.x = Math.random() * snowCanvas.width;
      }
      if (f.x > snowCanvas.width + 5) f.x = -5;
      if (f.x < -5) f.x = snowCanvas.width + 5;

      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(0, 123, 118, ${f.opacity * 0.32})`;
      snowCtx.fill();
    }
    requestAnimationFrame(renderSnow);
  }

  /* =======================================================
     3. CANVAS DE CELEBRACIÓN: FUEGOS, CONFETI, SERPENTINAS Y SHINE
  ======================================================= */
  const celebCanvas = document.getElementById("celebration-canvas");
  const celebCtx = celebCanvas.getContext("2d");

  const PALETTE = ["#132347", "#007b76", "#e8aa22", "#38b2ac", "#f5c84c"];
  const particles = [];
  const rockets = [];

  function spawnConfettiBurst(originX, originY, amount = 90) {
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 10 + 4;
      particles.push({
        type: "confetti",
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        w: Math.random() * 9 + 5,
        h: Math.random() * 5 + 3,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.25,
        alpha: 1,
        decay: Math.random() * 0.008 + 0.006,
      });
    }
  }

  function spawnSerpentinas(originX, originY, amount = 22) {
    for (let i = 0; i < amount; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = Math.random() * 9 + 5;
      particles.push({
        type: "serpentina",
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        phase: Math.random() * Math.PI * 2,
        length: Math.random() * 26 + 24,
        alpha: 1,
        decay: 0.0055,
      });
    }
  }

  function spawnSparkles(originX, originY, amount = 35) {
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 1.5;
      particles.push({
        type: "sparkle",
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        size: Math.random() * 5 + 3,
        color: Math.random() > 0.35 ? "#fae7a5" : "#ffffff",
        alpha: 1,
        decay: 0.015,
      });
    }
  }

  function launchFirework(targetX, targetY) {
    rockets.push({
      x: targetX + (Math.random() - 0.5) * 80,
      y: celebCanvas.height + 10,
      targetX,
      targetY,
      vx: (targetX - targetX) * 0.05,
      vy: -13 - Math.random() * 4,
      color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    });
  }

  function explodeFirework(x, y, color) {
    const count = 64;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
      const speed = Math.random() * 6.5 + 2;
      particles.push({
        type: "firework",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        radius: Math.random() * 2.5 + 1.2,
        alpha: 1,
        decay: Math.random() * 0.014 + 0.012,
      });
    }
    spawnSparkles(x, y, 16);
  }

  function drawStar(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      ctx.lineTo(0, -size);
      ctx.lineTo(size * 0.28, -size * 0.28);
      ctx.rotate(Math.PI / 2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderCelebration() {
    celebCtx.clearRect(0, 0, celebCanvas.width, celebCanvas.height);

    // Cohetes de fuegos artificiales
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.x += (r.targetX - r.x) * 0.06;
      r.y += r.vy;
      r.vy += 0.18;

      celebCtx.beginPath();
      celebCtx.arc(r.x, r.y, 3, 0, Math.PI * 2);
      celebCtx.fillStyle = "#fae7a5";
      celebCtx.fill();

      if (r.y <= r.targetY || r.vy >= 0) {
        explodeFirework(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    // Partículas (confeti, serpentinas, fuegos y shine)
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      if (p.type === "confetti") {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.18;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;

        celebCtx.save();
        celebCtx.globalAlpha = p.alpha;
        celebCtx.translate(p.x, p.y);
        celebCtx.rotate(p.rotation);
        celebCtx.fillStyle = p.color;
        celebCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        celebCtx.restore();
      } else if (p.type === "serpentina") {
        p.vx *= 0.98;
        p.vy = p.vy * 0.98 + 0.14;
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.18;

        celebCtx.save();
        celebCtx.globalAlpha = p.alpha;
        celebCtx.strokeStyle = p.color;
        celebCtx.lineWidth = 3.2;
        celebCtx.lineCap = "round";
        celebCtx.beginPath();
        celebCtx.moveTo(p.x, p.y);
        for (let s = 1; s <= 4; s++) {
          const sx = p.x - p.vx * s * 0.9 + Math.sin(p.phase + s) * 8;
          const sy = p.y - p.vy * s * 0.9 + Math.cos(p.phase + s) * 6;
          celebCtx.lineTo(sx, sy);
        }
        celebCtx.stroke();
        celebCtx.restore();
      } else if (p.type === "firework") {
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 0.08;
        p.x += p.vx;
        p.y += p.vy;

        celebCtx.save();
        celebCtx.globalAlpha = p.alpha;
        celebCtx.beginPath();
        celebCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        celebCtx.fillStyle = p.color;
        celebCtx.shadowBlur = 10;
        celebCtx.shadowColor = p.color;
        celebCtx.fill();
        celebCtx.restore();
      } else if (p.type === "sparkle") {
        p.x += p.vx;
        p.y += p.vy;
        drawStar(celebCtx, p.x, p.y, p.size, p.color, p.alpha);
      }
    }

    requestAnimationFrame(renderCelebration);
  }

  function launchGrandCelebration() {
    const rect = giftBox.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    spawnConfettiBurst(cx, cy, 110);
    spawnSerpentinas(cx, cy, 26);
    spawnSparkles(cx, cy, 40);

    // Oleada de fuegos artificiales en el cielo
    const w = window.innerWidth;
    const h = window.innerHeight;
    setTimeout(() => launchFirework(w * 0.25, h * 0.26), 120);
    setTimeout(() => launchFirework(w * 0.75, h * 0.22), 320);
    setTimeout(() => launchFirework(w * 0.5, h * 0.18), 550);
    setTimeout(() => launchFirework(w * 0.35, h * 0.32), 820);
    setTimeout(() => launchFirework(w * 0.68, h * 0.28), 1050);
  }

  /* =======================================================
     4. APERTURA DEL REGALO Y NAVEGACIÓN POR CLICS + SCROLL
  ======================================================= */
  giftBox.addEventListener("click", () => {
    if (giftOpened) return;
    giftOpened = true;

    giftStage.classList.add("is-opened");
    tapHint.hidden = true;
    postOpenCta.hidden = false;

    // Desbloquea todas las secciones del scroll largo
    body.classList.remove("locked");

    playGiftOpenChime();
    setMusicState(true);
    launchGrandCelebration();
  });

  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.classList.add("is-visible");
    target.scrollIntoView({ behavior: "smooth", block: "start" });

    // Pequeño destello festivo al avanzar de capítulo
    if (giftOpened) {
      spawnSparkles(window.innerWidth / 2, window.innerHeight * 0.45, 18);
      ensureAudio();
      playBellNote(880, 0.5, 0.04, 0);
    }
  }

  document.querySelectorAll("[data-next]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextId = btn.getAttribute("data-next");
      scrollToSection(nextId);
    });
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const targetId = dot.getAttribute("data-target");
      scrollToSection(targetId);
    });
  });

  /* =======================================================
     5. INTERSECTION OBSERVER Y BARRA DE PROGRESO
  ======================================================= */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          const step = Number(entry.target.dataset.step || 0);
          dots.forEach((d, idx) => d.classList.toggle("is-active", idx === step));
        }
      });
    },
    { threshold: 0.25 }
  );

  sections.forEach((sec) => observer.observe(sec));

  window.addEventListener("scroll", () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) {
      progressBar.style.width = "0%";
      return;
    }
    const progress = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
    progressBar.style.width = `${progress}%`;
  });

  /* =======================================================
     6. INTERACCIONES: TARJETAS DE DESEOS Y ÁRBOL DE LUCES
  ======================================================= */
  document.querySelectorAll(".wish-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
      ensureAudio();
      playBellNote(flipped ? 987.77 : 783.99, 0.5, 0.05, 0);
      const rect = card.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
    });
  });

  const ornaments = Array.from(document.querySelectorAll(".ornament"));
  const ornamentBox = document.getElementById("ornament-message-box");
  const treeStar = document.getElementById("tree-star");
  const bellScale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  ornaments.forEach((orn, idx) => {
    orn.addEventListener("click", () => {
      orn.classList.add("is-lit");
      ornamentBox.textContent = orn.dataset.msg;

      ensureAudio();
      playBellNote(bellScale[idx % bellScale.length], 0.85, 0.07, 0);

      const rect = orn.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);

      const allLit = ornaments.every((o) => o.classList.contains("is-lit"));
      if (allLit) {
        treeStar.classList.add("is-lit");
        ornamentBox.textContent = "✨ ¡Encendiste todas las luces! Que tu año brille igual de fuerte.";
        launchFirework(window.innerWidth * 0.5, window.innerHeight * 0.25);
      }
    });
  });

  // Deseo personal guardado en el navegador
  const wishInput = document.getElementById("personal-wish-input");
  const saveWishBtn = document.getElementById("save-wish-btn");
  const wishFeedback = document.getElementById("saved-wish-feedback");
  const STORAGE_KEY = "carta_navidad_deseo_2027";

  const savedWish = localStorage.getItem(STORAGE_KEY);
  if (savedWish) {
    wishFeedback.textContent = `Tu deseo guardado: “${savedWish}” ✨`;
  }

  saveWishBtn.addEventListener("click", () => {
    const val = wishInput.value.trim();
    if (!val) {
      wishFeedback.textContent = "Escribe primero un deseo para enviarlo al cielo.";
      return;
    }
    localStorage.setItem(STORAGE_KEY, val);
    wishFeedback.textContent = `Deseo enviado y guardado: “${val}” 🌠`;
    wishInput.value = "";
    ensureAudio();
    playGiftOpenChime();
    launchFirework(window.innerWidth * 0.35, window.innerHeight * 0.25);
    launchFirework(window.innerWidth * 0.65, window.innerHeight * 0.22);
  });

  // Repetir fuegos artificiales en el cierre
  document.getElementById("replay-fireworks").addEventListener("click", () => {
    ensureAudio();
    playGiftOpenChime();
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnConfettiBurst(w * 0.5, h * 0.55, 80);
    spawnSerpentinas(w * 0.5, h * 0.55, 20);
    launchFirework(w * 0.25, h * 0.24);
    setTimeout(() => launchFirework(w * 0.75, h * 0.22), 250);
    setTimeout(() => launchFirework(w * 0.5, h * 0.18), 500);
  });

  /* =======================================================
     7. INICIALIZACIÓN
  ======================================================= */
  window.addEventListener("resize", () => {
    resizeCanvases();
    initSnow();
  });

  resizeCanvases();
  initSnow();
  renderSnow();
  renderCelebration();
})();
