/**
 * Multi-layer Cozy Winter Environment (Canvas 2D)
 * - 3 depth layers of natural drifting snowflakes (far, mid, near bokeh)
 * - Subtle mouse parallax + organic wind gusts
 * - Twinkling winter stars & warm lantern bokeh in Christmas Dark mode
 * - Celebration confetti/sparkle burst for combos, session complete & daily goals
 * - Performance-first: pauses when tab hidden, reduced-motion aware, intensity scaling
 */

export function createChristmasEnv(canvasEl) {
  if (!canvasEl || typeof window === "undefined") {
    return {
      configure() {},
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
    enabled: true,
    intensity: "normal", // off | gentle | normal | blizzard
    isDark: true,
    isChristmas: true,
    isPracticeView: false,
    focusMode: false
  };

  let mouseX = 0.5;
  let mouseY = 0.5;
  let flakes = [];
  let stars = [];
  let confetti = [];

  function targetFlakeCount() {
    if (!config.enabled || !config.isChristmas || config.focusMode || config.intensity === "off" || prefersReducedMotion) {
      return 0;
    }
    const base = config.intensity === "gentle" ? 36 : config.intensity === "blizzard" ? 115 : 68;
    const areaFactor = Math.min(1.25, Math.max(0.55, (width * height) / (1366 * 768)));
    const practiceScale = config.isPracticeView ? 0.45 : 1.0;
    return Math.round(base * areaFactor * practiceScale);
  }

  function createFlake(randomY = false) {
    // 0 = far, 1 = mid, 2 = near bokeh
    const r = Math.random();
    const layer = r < 0.5 ? 0 : r < 0.85 ? 1 : 2;
    const radius = layer === 0 ? 1.0 + Math.random() * 1.1 : layer === 1 ? 1.8 + Math.random() * 1.8 : 3.4 + Math.random() * 2.6;
    const speedY = layer === 0 ? 12 + Math.random() * 12 : layer === 1 ? 22 + Math.random() * 18 : 34 + Math.random() * 22;
    const alpha = layer === 0 ? 0.25 + Math.random() * 0.25 : layer === 1 ? 0.42 + Math.random() * 0.35 : 0.18 + Math.random() * 0.22;
    return {
      x: Math.random() * (width || 1280),
      y: randomY ? Math.random() * (height || 720) : -10 - Math.random() * 40,
      r: radius,
      vy: speedY,
      vx: (Math.random() - 0.5) * 14,
      phase: Math.random() * Math.PI * 2,
      swayAmp: 8 + Math.random() * 16,
      swayFreq: 0.4 + Math.random() * 0.65,
      alpha,
      layer
    };
  }

  function createStars() {
    const count = config.isDark && config.isChristmas && !config.focusMode ? 28 : 0;
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * (width || 1280),
      y: Math.random() * ((height || 720) * 0.55),
      r: 0.8 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 1.4,
      warm: Math.random() < 0.38
    }));
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvasEl.width = Math.round(width * dpr);
    canvasEl.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    syncFlakes();
    createStars();
  }

  function syncFlakes() {
    const desired = targetFlakeCount();
    if (desired === 0) {
      flakes = [];
      return;
    }
    while (flakes.length < desired) flakes.push(createFlake(true));
    if (flakes.length > desired) flakes.length = desired;
  }

  function onMouseMove(e) {
    if (width > 0) mouseX = e.clientX / width;
    if (height > 0) mouseY = e.clientY / height;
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

    ctx.clearRect(0, 0, width, height);

    const hasSnow = flakes.length > 0;
    const hasStars = stars.length > 0;
    const hasConfetti = confetti.length > 0;

    if (!hasSnow && !hasStars && !hasConfetti) {
      running = false;
      canvasEl.classList.remove("active");
      return;
    }

    // 1. Twinkling Winter Stars (Dark Christmas mode)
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

    // 2. Multi-layer Snowflakes
    if (hasSnow) {
      const wind = Math.sin(t * 0.28) * 14 + (mouseX - 0.5) * 26;
      const snowColor = config.isDark ? "244, 248, 255" : "148, 186, 224";

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const layerWind = wind * (0.35 + f.layer * 0.35);
        f.y += f.vy * dt;
        f.x += (f.vx + layerWind + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp) * dt;

        if (f.y > height + 16) {
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x < -20) f.x = width + 18;
        if (f.x > width + 20) f.x = -18;

        const alpha = config.isPracticeView ? f.alpha * 0.65 : f.alpha;
        if (f.layer === 2) {
          // Soft bokeh snowflake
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
    const shouldRun = targetFlakeCount() > 0 || stars.length > 0 || confetti.length > 0;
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
    config = { ...config, ...next };
    syncFlakes();
    createStars();
    ensureLoop();
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("mousemove", onMouseMove, { passive: true });

  return {
    configure,
    burstCelebration,
    destroy() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
    }
  };
}
