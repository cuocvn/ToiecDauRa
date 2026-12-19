/**
 * Multi-Mode Cozy Winter & Rain Weather Engine (Canvas 2D)
 * Supported modes:
 * - "off"           : Tắt thời tiết
 * - "snow-light"    : Tuyết nhẹ
 * - "snow-normal"   : Tuyết vừa
 * - "snow-heavy"    : Tuyết rơi nhiều
 * - "snow-blizzard" : Tuyết rơi dày (bão tuyết)
 * - "rain-drizzle"  : Mưa phùn (hạt li ti + sương nhẹ)
 * - "rain-light"    : Mưa nhỏ
 * - "rain-heavy"    : Mưa lớn (vệt mưa nhanh + gợn nước ở đáy màn hình)
 * - "auto"          : Tự động random thay đổi thời tiết theo thời gian (mỗi 45s)
 */

export const WEATHER_MODES = [
  { id: "auto", label: "Tự Random", short: "Tự động" },
  { id: "snow-light", label: "Tuyết nhẹ", short: "Tuyết nhẹ" },
  { id: "snow-normal", label: "Tuyết vừa", short: "Tuyết vừa" },
  { id: "snow-heavy", label: "Tuyết nhiều", short: "Tuyết nhiều" },
  { id: "snow-blizzard", label: "Tuyết dày", short: "Tuyết dày" },
  { id: "rain-drizzle", label: "Mưa phùn", short: "Mưa phùn" },
  { id: "rain-light", label: "Mưa nhỏ", short: "Mưa nhỏ" },
  { id: "rain-heavy", label: "Mưa lớn", short: "Mưa lớn" },
  { id: "off", label: "Tắt", short: "Tắt" }
];

const RANDOM_POOL = [
  "snow-light",
  "snow-normal",
  "snow-heavy",
  "snow-blizzard",
  "rain-drizzle",
  "rain-light",
  "rain-heavy"
];

export function getWeatherLabel(id) {
  return WEATHER_MODES.find(m => m.id === id)?.label || "Tuyết vừa";
}

export function createChristmasEnv(canvasEl, { onActiveWeatherChange } = {}) {
  if (!canvasEl || typeof window === "undefined") {
    return {
      configure() {},
      randomizeNow() { return "snow-normal"; },
      getActiveWeather() { return "snow-normal"; },
      burstCelebration() {},
      destroy() {}
    };
  }

  const ctx = canvasEl.getContext("2d", { alpha: true });
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let running = false;

  const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false;

  let config = {
    mode: "snow-normal", // WEATHER_MODES id
    isDark: true,
    isChristmas: true,
    isPracticeView: false,
    focusMode: false
  };

  let activeWeather = "snow-normal";
  let autoTimer = null;

  let mouseX = 0.5;
  let mouseY = 0.5;
  let particles = [];
  let splashes = [];
  let stars = [];
  let confetti = [];

  function resolveActiveWeather() {
    if (config.focusMode || config.mode === "off" || prefersReducedMotion) return "off";
    if (config.mode === "auto") return activeWeather === "off" ? "snow-normal" : activeWeather;
    return config.mode;
  }

  function isRain(mode) {
    return mode.startsWith("rain-");
  }

  function targetParticleCount(mode) {
    if (mode === "off" || !config.isChristmas) return 0;
    const map = {
      "snow-light": 34,
      "snow-normal": 68,
      "snow-heavy": 125,
      "snow-blizzard": 210,
      "rain-drizzle": 95,
      "rain-light": 135,
      "rain-heavy": 250
    };
    const base = map[mode] ?? 68;
    const areaFactor = Math.min(1.25, Math.max(0.55, (width * height) / (1366 * 768)));
    const practiceScale = config.isPracticeView ? 0.48 : 1.0;
    return Math.round(base * areaFactor * practiceScale);
  }

  function createParticle(mode, randomY = false) {
    if (isRain(mode)) {
      const heavy = mode === "rain-heavy";
      const drizzle = mode === "rain-drizzle";
      return {
        kind: "rain",
        x: Math.random() * ((width || 1280) + 120) - 60,
        y: randomY ? Math.random() * (height || 720) : -30 - Math.random() * 60,
        len: drizzle ? 6 + Math.random() * 6 : heavy ? 18 + Math.random() * 18 : 11 + Math.random() * 10,
        vy: drizzle ? 210 + Math.random() * 90 : heavy ? 620 + Math.random() * 240 : 390 + Math.random() * 140,
        vx: drizzle ? -28 - Math.random() * 18 : heavy ? -115 - Math.random() * 45 : -58 - Math.random() * 25,
        width: drizzle ? 0.8 : heavy ? 1.55 : 1.1,
        alpha: drizzle ? 0.20 + Math.random() * 0.16 : heavy ? 0.34 + Math.random() * 0.28 : 0.26 + Math.random() * 0.22
      };
    }

    const blizzard = mode === "snow-blizzard";
    const heavy = mode === "snow-heavy";
    const r = Math.random();
    const layer = r < 0.48 ? 0 : r < 0.84 ? 1 : 2;
    const sizeBoost = blizzard ? 1.25 : heavy ? 1.12 : 1.0;
    const speedBoost = blizzard ? 1.85 : heavy ? 1.32 : 1.0;
    const radius = (layer === 0 ? 1.0 + Math.random() * 1.1 : layer === 1 ? 1.9 + Math.random() * 1.8 : 3.5 + Math.random() * 2.8) * sizeBoost;
    const speedY = (layer === 0 ? 13 + Math.random() * 12 : layer === 1 ? 24 + Math.random() * 18 : 36 + Math.random() * 22) * speedBoost;
    const alpha = layer === 0 ? 0.26 + Math.random() * 0.26 : layer === 1 ? 0.44 + Math.random() * 0.36 : 0.20 + Math.random() * 0.24;

    return {
      kind: "snow",
      x: Math.random() * (width || 1280),
      y: randomY ? Math.random() * (height || 720) : -12 - Math.random() * 40,
      r: radius,
      vy: speedY,
      vx: blizzard ? -42 - Math.random() * 35 : (Math.random() - 0.5) * 16,
      phase: Math.random() * Math.PI * 2,
      swayAmp: blizzard ? 24 + Math.random() * 24 : 8 + Math.random() * 16,
      swayFreq: 0.4 + Math.random() * 0.65,
      alpha,
      layer
    };
  }

  function createStars() {
    const mode = resolveActiveWeather();
    const count = config.isDark && config.isChristmas && !config.focusMode && !isRain(mode) ? 28 : 0;
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * (width || 1280),
      y: Math.random() * ((height || 720) * 0.55),
      r: 0.8 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 1.4,
      warm: Math.random() < 0.38
    }));
  }

  function syncParticles(forceRebuild = false) {
    const mode = resolveActiveWeather();
    const desired = targetParticleCount(mode);
    if (desired === 0) {
      particles = [];
      splashes = [];
      return;
    }
    const wantKind = isRain(mode) ? "rain" : "snow";
    if (forceRebuild || (particles.length > 0 && particles[0].kind !== wantKind)) {
      particles = [];
      splashes = [];
    }
    while (particles.length < desired) particles.push(createParticle(mode, true));
    if (particles.length > desired) particles.length = desired;
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvasEl.width = Math.round(width * dpr);
    canvasEl.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    syncParticles(false);
    createStars();
  }

  function onMouseMove(e) {
    if (width > 0) mouseX = e.clientX / width;
    if (height > 0) mouseY = e.clientY / height;
  }

  function pickRandomWeather() {
    const pool = RANDOM_POOL.filter(m => m !== activeWeather);
    const next = pool[Math.floor(Math.random() * pool.length)] || "snow-normal";
    activeWeather = next;
    syncParticles(true);
    createStars();
    ensureLoop();
    onActiveWeatherChange?.(activeWeather);
    return activeWeather;
  }

  function syncAutoTimer() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    if (config.mode === "auto" && !config.focusMode) {
      autoTimer = setInterval(() => {
        if (!document.hidden && config.mode === "auto" && !config.focusMode) {
          pickRandomWeather();
        }
      }, 45000);
    }
  }

  function burstCelebration(originX = width * 0.72, originY = height * 0.45, count = 34) {
    if (prefersReducedMotion || config.focusMode) return;
    const palette = ["#F2BE63", "#E05260", "#5EEAD4", "#93C5FD", "#FFF8E7", "#F472B6"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 90 + Math.random() * 190;
      confetti.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 95,
        size: 3.5 + Math.random() * 4.5,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        life: 1.0,
        decay: 0.55 + Math.random() * 0.45
      });
    }
    ensureLoop();
  }

  function draw(now) {
    if (!running) return;
    if (document.hidden) {
      lastTime = now;
      rafId = requestAnimationFrame(draw);
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const t = now * 0.001;
    const mode = resolveActiveWeather();

    ctx.clearRect(0, 0, width, height);

    const hasParticles = particles.length > 0;
    const hasStars = stars.length > 0;
    const hasConfetti = confetti.length > 0;

    if (!hasParticles && !hasStars && !hasConfetti) {
      running = false;
      canvasEl.classList.remove("active");
      return;
    }

    // 1. Twinkling Winter Stars
    if (hasStars) {
      const px = (mouseX - 0.5) * -10;
      const py = (mouseY - 0.5) * -6;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const a = 0.18 + 0.45 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = s.warm ? `rgba(250, 214, 143, ${a.toFixed(3)})` : `rgba(210, 232, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x + px, s.y + py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Weather Particles (Snow or Rain)
    if (hasParticles) {
      if (isRain(mode)) {
        const rainRgb = config.isDark ? "165, 212, 255" : "74, 126, 178";
        const windShift = (mouseX - 0.5) * 40;
        ctx.lineCap = "round";

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const vx = p.vx + windShift;
          p.x += vx * dt;
          p.y += p.vy * dt;

          if (p.y > height + 16) {
            // Subtle splash ripple on heavy rain
            if (mode === "rain-heavy" && splashes.length < 28 && Math.random() < 0.22) {
              splashes.push({ x: p.x, y: height - 3, r: 1, maxR: 7 + Math.random() * 7, life: 1 });
            }
            p.y = -20 - Math.random() * 40;
            p.x = Math.random() * (width + 140) - 70;
          }
          if (p.x < -80) p.x = width + 60;
          if (p.x > width + 80) p.x = -60;

          const alpha = config.isPracticeView ? p.alpha * 0.68 : p.alpha;
          ctx.strokeStyle = `rgba(${rainRgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = p.width;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - vx * 0.025, p.y - p.len);
          ctx.stroke();
        }

        // Rain bottom splashes
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i];
          sp.r += 28 * dt;
          sp.life -= 2.8 * dt;
          if (sp.life <= 0) {
            splashes.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(${rainRgb}, ${(sp.life * 0.35).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y, sp.r, sp.r * 0.32, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        const wind = Math.sin(t * 0.28) * 16 + (mouseX - 0.5) * 28;
        const snowColor = config.isDark ? "244, 248, 255" : "148, 186, 224";

        for (let i = 0; i < particles.length; i++) {
          const f = particles[i];
          const layerWind = wind * (0.35 + f.layer * 0.35);
          f.y += f.vy * dt;
          f.x += (f.vx + layerWind + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp) * dt;

          if (f.y > height + 16) {
            f.y = -12;
            f.x = Math.random() * width;
          }
          if (f.x < -24) f.x = width + 20;
          if (f.x > width + 24) f.x = -20;

          const alpha = config.isPracticeView ? f.alpha * 0.65 : f.alpha;
          if (f.layer === 2) {
            const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
            grad.addColorStop(0, `rgba(${snowColor}, ${alpha.toFixed(3)})`);
            grad.addColorStop(1, `rgba(${snowColor}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(${snowColor}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // 3. Festive Confetti / Sparkle Burst
    if (hasConfetti) {
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.vy += 290 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vrot * dt;
        c.life -= c.decay * dt;
        if (c.life <= 0) {
          confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.life);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.size * 0.5, -c.size * 0.35, c.size, c.size * 0.7);
        ctx.restore();
      }
    }

    rafId = requestAnimationFrame(draw);
  }

  function ensureLoop() {
    const mode = resolveActiveWeather();
    const shouldRun = targetParticleCount(mode) > 0 || stars.length > 0 || confetti.length > 0;
    if (shouldRun) {
      canvasEl.classList.add("active");
      if (!running) {
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    } else {
      running = false;
      canvasEl.classList.remove("active");
      if (rafId) cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    }
  }

  function configure(next = {}) {
    const prevMode = config.mode;
    config = { ...config, ...next };
    if (config.mode !== "auto") {
      activeWeather = config.mode;
    } else if (prevMode !== "auto" && activeWeather === "off") {
      activeWeather = RANDOM_POOL[Math.floor(Math.random() * RANDOM_POOL.length)];
    }
    syncParticles(prevMode !== config.mode);
    createStars();
    syncAutoTimer();
    ensureLoop();
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("mousemove", onMouseMove, { passive: true });

  return {
    configure,
    randomizeNow: pickRandomWeather,
    getActiveWeather: () => resolveActiveWeather(),
    burstCelebration,
    destroy() {
      running = false;
      if (autoTimer) clearInterval(autoTimer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
    }
  };
}
