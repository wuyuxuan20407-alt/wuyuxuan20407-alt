(() => {
  "use strict";

  const home = document.getElementById("home");
  if (!home) return;

  const pauseBtn = document.getElementById("pause");
  const motionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileMQ = window.matchMedia("(max-width: 639px)");

  let paused = motionMQ.matches;
  let onHome = true;

  const isRunning = () => !paused && !document.hidden && onHome;

  function syncPauseUI() {
    if (!pauseBtn) return;
    pauseBtn.setAttribute("aria-pressed", String(paused));
    pauseBtn.setAttribute("aria-label", paused ? "播放动效" : "暂停动效");
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      syncPauseUI();
    });
  }

  motionMQ.addEventListener("change", () => {
    paused = motionMQ.matches;
    syncPauseUI();
    updateTitleMode();
  });

  new IntersectionObserver(
    ([entry]) => {
      onHome = entry.intersectionRatio > 0.01;
    },
    { threshold: [0, 0.01, 0.05] }
  ).observe(home);

  /* -------------------------------------------------------------
   * 1. Responsive Top Blue ASCII Light Band (Canvas 2D, zero green/teal)
   * ----------------------------------------------------------- */
  const bandCanvas = document.getElementById("ascii-band");
  const bandCtx = bandCanvas ? bandCanvas.getContext("2d") : null;
  const ASCII_RAMP = " .,:;-~=+*#%@";
  // Pure royal / cobalt / electric / ice blue palette (strictly zero green/teal)
  const BLUE_STOPS = [
    [20, 38, 118],
    [34, 72, 212],
    [62, 116, 250],
    [122, 168, 255],
    [214, 232, 255],
  ];

  let bw = 0;
  let bh = 0;
  let bdpr = 1;
  const trails = [];
  const ripples = [];

  function resizeBand() {
    if (!bandCanvas || !bandCtx) return;
    const rect = bandCanvas.parentElement.getBoundingClientRect();
    bw = Math.max(1, Math.floor(rect.width));
    bh = Math.max(1, Math.floor(rect.height));
    bdpr = Math.min(window.devicePixelRatio || 1, 2);
    bandCanvas.width = Math.floor(bw * bdpr);
    bandCanvas.height = Math.floor(bh * bdpr);
    bandCtx.setTransform(bdpr, 0, 0, bdpr, 0, 0);
    renderBand(performance.now());
  }

  function lerpBlue(t) {
    const clamped = Math.max(0, Math.min(1, t));
    const scaled = clamped * (BLUE_STOPS.length - 1);
    const i = Math.min(BLUE_STOPS.length - 2, Math.floor(scaled));
    const f = scaled - i;
    const a = BLUE_STOPS[i];
    const b = BLUE_STOPS[i + 1];
    return [
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f),
    ];
  }

  function renderBand(now) {
    if (!bandCtx || bw === 0 || bh === 0) return;
    const t = now * 0.00075;

    // Clean deep obsidian-navy backdrop
    bandCtx.clearRect(0, 0, bw, bh);

    // Subtle volumetric blue horizon glow behind glyphs
    const glowY = bh * 0.42;
    const bgGrad = bandCtx.createRadialGradient(
      bw * 0.5,
      glowY,
      bw * 0.04,
      bw * 0.5,
      glowY,
      bw * 0.68
    );
    bgGrad.addColorStop(0, "rgba(62, 124, 255, 0.30)");
    bgGrad.addColorStop(0.44, "rgba(30, 63, 216, 0.17)");
    bgGrad.addColorStop(1, "rgba(11, 11, 11, 0)");
    bandCtx.fillStyle = bgGrad;
    bandCtx.fillRect(0, 0, bw, bh);

    const cellW = bw < 640 ? 9 : 10.5;
    const cellH = bw < 640 ? 13 : 14.5;
    const cols = Math.ceil(bw / cellW);
    const rows = Math.ceil(bh / cellH);

    bandCtx.font = `500 ${bw < 640 ? 11 : 12.5}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    bandCtx.textAlign = "center";
    bandCtx.textBaseline = "middle";

    // Prune expired trails & ripples
    for (let i = trails.length - 1; i >= 0; i--) {
      if (now - trails[i].t > 1200) trails.splice(i, 1);
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      if (now - ripples[i].t > 1400) ripples.splice(i, 1);
    }

    for (let r = 0; r < rows; r++) {
      const y = (r + 0.5) * cellH;
      const ny = y / bh; // 0 top .. 1 bottom
      // Smooth vertical envelope fading out cleanly toward bottom
      const vFade = Math.pow(Math.max(0, 1 - Math.pow(ny, 1.45)), 1.05);
      if (vFade < 0.02) continue;

      for (let c = 0; c < cols; c++) {
        const x = (c + 0.5) * cellW;
        const nx = x / bw;

        // Multi-harmonic horizon light ribbon
        const ridge1 =
          0.36 +
          0.11 * Math.sin(nx * 5.2 - t * 1.35) +
          0.06 * Math.cos(nx * 10.8 + t * 0.9);
        const ridge2 =
          0.54 +
          0.09 * Math.cos(nx * 4.1 + t * 1.05) +
          0.05 * Math.sin(nx * 8.4 - t * 1.5);

        const d1 = Math.abs(ny - ridge1);
        const d2 = Math.abs(ny - ridge2);

        let energy =
          Math.exp(-d1 * d1 * 24) * 0.92 +
          Math.exp(-d2 * d2 * 18) * 0.58;

        // Gentle horizontal shimmer along the ribbon
        const shimmer =
          0.5 +
          0.5 *
            Math.sin(nx * 18.0 - t * 2.2 + Math.cos(ny * 7.5 + t * 1.1));
        energy *= 0.72 + 0.34 * shimmer;

        // Center-weighted editorial emphasis (still full-bleed edge-to-edge)
        const hBias = 0.68 + 0.32 * Math.exp(-Math.pow((nx - 0.5) * 1.6, 2));
        energy *= hBias;

        // Mouse-move light trail boost
        for (let i = 0; i < trails.length; i++) {
          const tr = trails[i];
          const age = (now - tr.t) / 1200;
          const dx = x - tr.x;
          const dy = y - tr.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 19600) {
            energy += Math.exp(-dist2 / 4800) * (1 - age) * 0.58;
          }
        }

        // Click radial ripple boost
        for (let i = 0; i < ripples.length; i++) {
          const rp = ripples[i];
          const age = (now - rp.t) / 1400;
          const radius = age * 460;
          const dist = Math.hypot(x - rp.x, y - rp.y);
          const ring = Math.exp(-Math.pow((dist - radius) / 36, 2));
          energy += ring * (1 - age) * 0.65;
        }

        energy *= vFade;
        if (energy < 0.055) continue;

        const clamped = Math.min(1, energy);
        const charIdx = Math.min(
          ASCII_RAMP.length - 1,
          Math.max(1, Math.floor(clamped * (ASCII_RAMP.length - 1)))
        );
        const ch = ASCII_RAMP[charIdx];
        if (ch === " ") continue;

        const [cr, cg, cb] = lerpBlue(Math.pow(clamped, 0.88));
        const alpha = Math.min(0.95, 0.16 + clamped * 0.84);
        bandCtx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(2)})`;
        bandCtx.fillText(ch, x, y);
      }
    }
  }

  /* -------------------------------------------------------------
   * 2. Interactive Particle Text Engine (Warm-Gold + Ivory, High-DPI)
   * ----------------------------------------------------------- */
  const textCanvas = document.getElementById("particle-text");
  const textCtx = textCanvas ? textCanvas.getContext("2d") : null;
  let particles = [];
  let tw = 0;
  let th = 0;
  let tdpr = 1;
  let textPointer = { x: -9999, y: -9999, active: false };
  let useStaticTitle = false;

  function updateTitleMode() {
    useStaticTitle = mobileMQ.matches || motionMQ.matches;
    home.classList.toggle("static-title", useStaticTitle);
    if (!useStaticTitle) {
      buildParticles(false);
    }
  }

  function buildParticles(withGatherIn) {
    if (!textCanvas || !textCtx || useStaticTitle) return;
    const rect = textCanvas.parentElement.getBoundingClientRect();
    tw = Math.max(1, Math.floor(rect.width));
    th = Math.max(1, Math.floor(rect.height));
    tdpr = Math.min(window.devicePixelRatio || 1, 2);
    textCanvas.width = Math.floor(tw * tdpr);
    textCanvas.height = Math.floor(th * tdpr);
    textCtx.setTransform(tdpr, 0, 0, tdpr, 0, 0);

    // Offscreen sampling canvas at 1x logical pixels
    const off = document.createElement("canvas");
    off.width = tw;
    off.height = th;
    const octx = off.getContext("2d", { willReadFrequently: true });
    octx.clearRect(0, 0, tw, th);
    octx.textBaseline = "middle";

    const fontStack =
      "Inter, -apple-system, 'PingFang SC', 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif";

    const alignLeft = textCanvas.dataset.align === "left";

    // Line 1: "Hello" (warm gold accent)
    const helloSize = alignLeft
      ? Math.round(Math.max(22, Math.min(32, tw * 0.052)))
      : Math.round(Math.max(24, Math.min(34, tw * 0.036)));
    const helloY = Math.round(th * 0.24);
    octx.font = `600 ${helloSize}px ${fontStack}`;
    octx.textAlign = alignLeft ? "left" : "center";
    octx.fillStyle = "#ffffff";
    octx.fillText("H e l l o", alignLeft ? 2 : tw / 2, helloY);

    // Line 2: "我是 吴宇璇" ("我是 " in ivory, "吴宇璇" in warm gold)
    let mainSize = alignLeft
      ? Math.round(Math.max(50, Math.min(78, tw * 0.132)))
      : Math.round(Math.max(54, Math.min(84, tw * 0.088)));
    const mainY = Math.round(th * 0.67);
    const prefix = "我是 ";
    const name = "吴宇璇";
    octx.font = `700 ${mainSize}px ${fontStack}`;
    if (alignLeft) {
      const measured = octx.measureText(prefix + name).width;
      if (measured > tw - 8) {
        mainSize = Math.max(40, Math.floor(mainSize * ((tw - 8) / measured)));
        octx.font = `700 ${mainSize}px ${fontStack}`;
      }
    }
    octx.textAlign = "left";

    const prefixW = octx.measureText(prefix).width;
    const nameW = octx.measureText(name).width;
    const totalW = prefixW + nameW;
    const startX = alignLeft ? 0 : (tw - totalW) / 2;
    const splitX = startX + prefixW;

    octx.fillText(prefix + name, startX, mainY);

    const imgData = octx.getImageData(0, 0, tw, th).data;
    const nextParticles = [];
    const step = 2; // Dense 2px grid for razor-sharp CJK strokes
    const helloSplitY = Math.round(th * 0.42);

    for (let y = 0; y < th; y += step) {
      for (let x = 0; x < tw; x += step) {
        const idx = (y * tw + x) * 4;
        const alpha = imgData[idx + 3];
        if (alpha < 110) continue;

        const isHello = y < helloSplitY;
        const isName = !isHello && x >= splitX - 2;

        let r, g, b;
        if (isHello) {
          // Luminous champagne-gold for Hello
          r = 238;
          g = 196;
          b = 152;
        } else if (isName) {
          // Rich warm gold gradient top-to-bottom on 吴宇璇 (#f7e1c8 -> #e5b487)
          const gradT = Math.max(0, Math.min(1, (y - (mainY - mainSize * 0.5)) / mainSize));
          r = Math.round(247 - gradT * 18);
          g = Math.round(224 - gradT * 44);
          b = Math.round(196 - gradT * 61);
        } else {
          // Crisp warm ivory for 我是
          r = 244;
          g = 241;
          b = 233;
        }

        // Opening gather-in scatter (compact so it settles cleanly within ~0.9s)
        const angle = Math.random() * Math.PI * 2;
        const dist = withGatherIn ? 18 + Math.random() * 54 : 0;

        nextParticles.push({
          tx: x,
          ty: y,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - (withGatherIn ? 10 : 0),
          vx: 0,
          vy: 0,
          r,
          g,
          b,
          baseAlpha: Math.min(1, (alpha / 255) * 1.08),
          size: isHello ? 1.12 : 1.18,
          phase: Math.random() * Math.PI * 2,
          energy: 0,
        });
      }
    }

    particles = nextParticles;
    renderParticles(performance.now());
  }

  function renderParticles(now) {
    if (!textCtx || useStaticTitle || tw === 0 || th === 0) return;
    textCtx.clearRect(0, 0, tw, th);

    const mx = textPointer.x;
    const my = textPointer.y;
    const repelR = 92;
    const repelR2 = repelR * repelR;
    const t = now * 0.0022;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (textPointer.active) {
        const dx = p.x - mx;
        const dy = p.y - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < repelR2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const force = (1 - d / repelR) * 6.5;
          p.vx += (dx / d) * force;
          p.vy += (dy / d) * force;
          p.energy = Math.min(1, p.energy + 0.25);
        }
      }

      // Crisp spring return to glyph target
      p.vx += (p.tx - p.x) * 0.16;
      p.vy += (p.ty - p.y) * 0.16;
      p.vx *= 0.76;
      p.vy *= 0.76;
      p.x += p.vx;
      p.y += p.vy;

      // Snap tiny sub-pixel drift so settled strokes stay razor-sharp
      if (Math.abs(p.tx - p.x) < 0.08 && Math.abs(p.vx) < 0.05) {
        p.x = p.tx;
        p.vx = 0;
      }
      if (Math.abs(p.ty - p.y) < 0.08 && Math.abs(p.vy) < 0.05) {
        p.y = p.ty;
        p.vy = 0;
      }

      p.energy *= 0.92;

      // Subtle cool ice-blue spark when displaced by pointer, returning to warm gold/ivory
      const e = p.energy;
      const cr = Math.round(p.r + (147 - p.r) * e * 0.65);
      const cg = Math.round(p.g + (197 - p.g) * e * 0.65);
      const cb = Math.round(p.b + (253 - p.b) * e * 0.65);

      const shimmer = 0.93 + 0.07 * Math.sin(t + p.phase);
      const a = Math.min(1, p.baseAlpha * shimmer);

      textCtx.fillStyle = `rgba(${cr},${cg},${cb},${a.toFixed(2)})`;
      textCtx.beginPath();
      textCtx.arc(p.x, p.y, p.size + e * 0.35, 0, Math.PI * 2);
      textCtx.fill();
    }
  }

  function burstParticles(cx, cy) {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist = Math.hypot(dx, dy) + 1;
      if (dist < 260) {
        const power = (1 - dist / 260) * 18;
        p.vx += (dx / dist) * power + (Math.random() - 0.5) * 4;
        p.vy += (dy / dist) * power + (Math.random() - 0.5) * 4;
        p.energy = 1;
      }
    }
  }

  /* -------------------------------------------------------------
   * 3. Pointer Interactions (ASCII Band + Particle Text + Specular CTA)
   * ----------------------------------------------------------- */
  let lastTrailAt = 0;
  home.addEventListener(
    "pointermove",
    (e) => {
      if (bandCanvas) {
        const br = bandCanvas.getBoundingClientRect();
        if (e.clientY >= br.top && e.clientY <= br.bottom + 40) {
          const now = performance.now();
          if (now - lastTrailAt > 28) {
            trails.push({ x: e.clientX - br.left, y: e.clientY - br.top, t: now });
            if (trails.length > 24) trails.shift();
            lastTrailAt = now;
          }
        }
      }
      if (textCanvas && !useStaticTitle) {
        const tr = textCanvas.getBoundingClientRect();
        const x = e.clientX - tr.left;
        const y = e.clientY - tr.top;
        if (x >= -60 && x <= tr.width + 60 && y >= -60 && y <= tr.height + 60) {
          textPointer.x = x;
          textPointer.y = y;
          textPointer.active = true;
        } else {
          textPointer.active = false;
        }
      }
    },
    { passive: true }
  );

  home.addEventListener("pointerleave", () => {
    textPointer.active = false;
  });

  home.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    if (bandCanvas) {
      const br = bandCanvas.getBoundingClientRect();
      if (e.clientY <= br.bottom + 80) {
        ripples.push({
          x: e.clientX - br.left,
          y: Math.min(br.height, Math.max(0, e.clientY - br.top)),
          t: performance.now(),
        });
      }
    }
    if (textCanvas && !useStaticTitle) {
      const tr = textCanvas.getBoundingClientRect();
      const x = e.clientX - tr.left;
      const y = e.clientY - tr.top;
      if (x >= 0 && x <= tr.width && y >= 0 && y <= tr.height) {
        burstParticles(x, y);
      }
    }
  });

  // Specular CTA button mouse-following highlight
  const cta = home.querySelector(".hero-cta");
  if (cta) {
    cta.addEventListener("pointermove", (e) => {
      const r = cta.getBoundingClientRect();
      cta.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
      cta.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
      cta.classList.add("is-hover");
    });
    cta.addEventListener("pointerleave", () => {
      cta.classList.remove("is-hover");
    });
  }

  /* -------------------------------------------------------------
   * 4. Main Loop & Initialization
   * ----------------------------------------------------------- */
  function tick(now) {
    if (isRunning()) {
      renderBand(now);
      if (!useStaticTitle) {
        renderParticles(now);
      }
    }
    requestAnimationFrame(tick);
  }

  function init() {
    syncPauseUI();
    resizeBand();
    useStaticTitle = mobileMQ.matches || motionMQ.matches;
    home.classList.toggle("static-title", useStaticTitle);
    if (!useStaticTitle) {
      buildParticles(true);
    }
    requestAnimationFrame(tick);
  }

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resizeBand();
      updateTitleMode();
    }, 120);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(init);
  } else {
    init();
  }
})();
