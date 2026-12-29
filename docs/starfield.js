/* 全站淡星空背景：一层 fixed canvas 垫在所有内容下面，随滚动逐渐变暗。
   后面三屏原本是不透明黑底，并靠不透明底盖住 sticky 的上一屏（首页、Taste）。
   这里把它们的底色改成透明后，用 clip-path 把 sticky 的上一屏裁在幕布上沿以上，
   保证上一屏不会从透明底透出来；幕布阴影和金线保持原样。 */
(() => {
  "use strict";
  const canvas = document.getElementById("site-stars");
  const home = document.getElementById("home");
  const products = document.getElementById("products");
  const work = document.getElementById("work");
  const notes = document.getElementById("notes");
  if (!canvas || !home || !products || !work || !notes) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // ---- 遮挡裁切：把 sticky 的上一屏裁到下一屏（幕布）上沿以上 ----
  function clipAbove(back, front) {
    const b = back.getBoundingClientRect();
    const f = front.getBoundingClientRect();
    let v;
    if (f.top >= b.bottom - 0.5) v = "";
    else if (f.top <= b.top + 0.5) v = "inset(0px 0px 100% 0px)";
    else v = "inset(0px 0px " + (b.bottom - f.top).toFixed(2) + "px 0px)";
    if (back.style.clipPath !== v) back.style.clipPath = v;
  }
  function clip() {
    clipAbove(home, products);
    clipAbove(work, notes);
  }

  // ---- 星点 ----
  // 固定种子，保证每次打开分布一致
  let seed = 20261228;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const COLORS = [
    { rgb: "226,232,246", w: 0.66 }, // 冷白
    { rgb: "138,168,232", w: 0.24 }, // 淡蓝（非青）
    { rgb: "229,190,150", w: 0.10 }, // 少量暖金
  ];
  const pick = () => {
    let t = rnd();
    for (const c of COLORS) { if ((t -= c.w) <= 0) return c.rgb; }
    return COLORS[0].rgb;
  };

  let W = 0, H = 0, dpr = 1;
  let stars = [];
  function build() {
    seed = 20261228;
    const area = W * H;
    const n = Math.round(area / (W < 700 ? 9000 : 8200));
    stars = [];
    for (let i = 0; i < n; i++) {
      const big = rnd() < 0.16;
      stars.push({
        x: rnd() * W,
        y: rnd() * H,
        r: big ? 0.9 + rnd() * 0.45 : 0.45 + rnd() * 0.4,
        a: big ? 0.62 + rnd() * 0.22 : 0.34 + rnd() * 0.3,
        rgb: pick(),
      });
    }
  }

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // 亮度随滚动：第 2 屏起点 1 → 第 3 屏起点 0.72 → 页底 0.42
  function level() {
    const y = scrollY;
    const p2 = products.offsetTop;
    const p3 = work.offsetTop;
    const end = Math.max(p3 + 1, document.documentElement.scrollHeight - innerHeight);
    if (y <= p2) return 1;
    if (y <= p3) return lerp(1, 0.72, (y - p2) / Math.max(1, p3 - p2));
    return lerp(0.72, 0.42, clamp01((y - p3) / Math.max(1, end - p3)));
  }

  function draw() {
    const L = level();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0b0b0b";
    ctx.fillRect(0, 0, W, H);
    for (const s of stars) {
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + s.rgb + "," + (s.a * L).toFixed(3) + ")";
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function resize() {
    W = Math.max(1, innerWidth);
    H = Math.max(1, innerHeight);
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    build();
    draw();
  }

  let ticking = false;
  function frame() {
    ticking = false;
    clip();
    draw();
  }
  function request() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }

  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", () => { resize(); clip(); });
  addEventListener("load", () => { clip(); draw(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { clip(); draw(); });
  resize();
  clip();
  // 布局变化（图片加载、视图切换）后再校正一次裁切
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(request);
    ro.observe(document.body);
  }
})();
