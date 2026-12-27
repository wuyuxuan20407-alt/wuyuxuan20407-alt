"use strict";
const work = $("#work"), viewer = $("#viewer"), peek = $("#peek");
const front = () => !viewer.open && !document.hidden;
const projects = [
  ["01","余晖","雪峰映着粉色的晚霞"],
  ["03","流银","弯曲的银色金属表面"],
  ["07","极光","极光映在平静的湖面"],
  ["06","错位","红色与奶油色几何构图"],
  ["09","悬挑","阳光下的混凝土住宅"],
  ["14","林间","晨雾中的森林"],
  ["04","蓝调","蓝色背景上的运动鞋"],
  ["08","云上","云海之上的岩石山峰"],
  ["11","焰","红色织物的褶皱"],
  ["12","镜湖","水面倒映着玻璃建筑"],
  ["10","回环","黑白相间的流动条纹"],
  ["13","轨迹","纸面上的红黑几何构图"]
].map(([id,name,alt])=>({name,alt,image:'media/work/'+id+'.jpg',label:'AI 生成图集'}));

const notes = [
  {name:'让「确认」说清楚要做什么',label:'交互设计',art:'06',body:[
    '「确定吗？」很容易被顺手点掉。可在差旅申请里，用户最想检查的往往是金额、行程和接收人。',
    '把按钮改成「提交 4,650 元出差申请」，在上方列出深圳、三天两晚和审批人。日期或预算发生变化，就让旧的确认失效，重新展示这几项。',
    '可以这样检验这个设计。遮住前面的聊天记录，只看最后一张确认卡，你还能说清楚点下去会发生什么吗？']},
  {name:'提交超时了，先别重试',label:'Agent 设计',art:'10',body:[
    '助手提交了一张单据，十秒后仍没收到回执。这时能确定的只有「还没拿到结果」。审批系统可能已经收件。',
    '给每次申请一个固定的编号。请求超时后，助手按编号查状态。查到记录，就给用户单号和进度。暂时查不到，就保留草稿，把状态写成「正在核对」。',
    '只要服务端还不能保证重复请求只处理一次，就别让助手自动再交一遍。用户也应该能从原来的卡片继续查询。']},
  {name:'一份可以改的差旅预算',label:'工作流',art:'01',body:[
    '机票 3,000 元，酒店每晚 600 元，住两晚。市内交通每天 150 元，共三天。合计 4,650 元。',
    '把这三行留在对话里有个好处。用户说「提前一天回，机票不变」时，能立刻看到住宿少了 600 元，交通少了 150 元，新的总额是 3,900 元。',
    '如果系统已经把旧预算写进申请草稿，下一步还要提示用户同步更新。一个数字常常同时出现在对话、表格和单据里。']},
  {name:'报价只差一点，审批呢？',label:'产品决策',art:'03',body:[
    '一笔标价 50 万元的续约，打八折是 40 万元，打七八折是 39 万元。销售当然想知道差价，但在出门见客户前，更重要的问题是现场能答应哪一档。',
    '把两档报价并排放，下面各列一行审批条件，再附上对应的折扣制度。若低价需要加签，预留审批时间就和准备报价一样重要。',
    '没有当前有效的制度依据时，助手可以算价格，审批条件则明确写「待核实」。']},
  {name:'原型里留一条走不通的路',label:'原型验证',art:'14',body:[
    '做客户拜访助手的原型时，可以先设计一个很普通的意外。输入客户简称后，系统找到了两家同名公司。',
    '让助手展示两条候选记录，只保留足够区分它们的城市和公司全名。用户选定后，刚才说过的拜访日期和出发地都应该还在。',
    '测试时可以留意两个细节。用户能不能发现助手遇到了歧义？选对客户后，还要重复输入多少信息？']}
];
for (const note of notes) {
  const cover=projects.find(p=>p.image.endsWith('/'+note.art+'.jpg'));
  note.image=cover.image; note.alt=cover.alt;
}
let stopped=motion.matches;
function setRotation(value){
  stopped=value;
  $("#spin").textContent=stopped?"继续旋转":"暂停旋转";
  $("#spin").setAttribute('aria-pressed',String(stopped));
}
setRotation(stopped);
$("#spin").onclick=()=>{velocity=0;setRotation(!stopped)};

const orbit = $("#orbit"),
  toggle = $("#switchView"),
  cards = [];
let spin = -0.045,
  velocity = 0,
  drag = null,
  visible = false,
  flat = false,
  hover = false,
  focused = false;
let lastTick = 0,
  unit = 0,
  blockedUntil = 0;
const tau = Math.PI * 2;
projects.forEach((p, i) => {
  const card = document.createElement("button"),
    img = new Image();
  card.className = "tile";
  card.setAttribute("aria-label", p.name);
  img.alt = p.alt;
  img.loading = "lazy";
  img.src = p.image;
  img.draggable = false;
  card.append(img);
  card.title = p.name;
  orbit.append(card);
  cards.push(card);
  card.addEventListener("click", (e) => {
    if (e.detail && performance.now() < blockedUntil) return;
    showViewer(projects, i, card);
  });
  card.addEventListener("focus", () => {
    if (!flat && card.matches(":focus-visible")) {
      focused = true;
      velocity = 0;
      spin = (-(i - 1) * tau) / projects.length;
      position();
    }
  });
});
orbit.addEventListener("focusout", () => (focused = false));
// 鼠标悬停在轮播舞台/卡片上时暂停自动旋转；移开后恢复（手动暂停 stopped 时保持暂停）。
orbit.addEventListener("pointerenter", (e) => {
  if (e.pointerType !== "touch") hover = true;
});
orbit.addEventListener("pointerleave", () => (hover = false));
function position() {
  if (flat) return;
  // Coordinates on a tilted spherical band, projected in a shared perspective.
  const radius = unit * 0.393,
    amp = Math.min(
      work.clientHeight * 0.235,
      unit * (narrow.matches ? 0.296 : 0.172),
    );
  for (let i = 0; i < cards.length; i++) {
    const a = spin + ((i - 1) * tau) / cards.length;
    const s = Math.sin(a),
      c = Math.cos(a),
      card = cards[i];
    const x = radius * s,
      y = amp * (c - 0.29) + unit * (0.016 * Math.sin(i * 2.3) + 0.016 * s);
    const z = radius * c;
    // Keep the back hemisphere facing the viewer, while the sides foreshorten.
    const turn = (a * 180) / Math.PI + (c < radius / (unit * 1.23) ? 180 : 0);
    card.style.transform =
      "translate(-50%,-50%) perspective(" +
      unit * 1.23 +
      "px) translate3d(" +
      x +
      "px," +
      y +
      "px," +
      z +
      "px) rotateY(" +
      turn +
      "deg) rotateZ(" +
      (3 * Math.cos(i * 4) + 4 * s * c) +
      "deg)";
    card.style.zIndex = c > 0.07 ? 3 : 1;
    card.style.opacity = String(0.89 + 0.11 * c);
  }
}
function layout() {
  unit = parseFloat(getComputedStyle(cards[0]).width) / 0.138;
  position();
}
function view(grid) {
  flat = grid;
  const top = work.getBoundingClientRect().top;
  work.classList.toggle("flat", flat);
  if(top < -1 && top > -work.scrollHeight) work.scrollIntoView({behavior:"instant"});
  toggle.textContent = flat ? "3D view" : "Grid view";
  $("#spin").hidden=flat;
  if(!flat) $("#orbit").scrollTop=0;
  if (!flat) layout();
}
const supportsOrbit =
  CSS.supports("perspective", "900px") && projects.length >= 6;
toggle.hidden = !supportsOrbit;
const fallback = () => motion.matches || !supportsOrbit;
view(fallback());
toggle.onclick = () => view(!flat);
motion.addEventListener("change", () => view(fallback()));
new ResizeObserver(() => {
  if (!flat) layout();
}).observe(orbit);
new IntersectionObserver(
  ([e]) => {
    visible = e.isIntersecting;
  },
  { threshold: 0.06 },
).observe(work);

function rotate(now) {
  const dt = Math.min(40, now - lastTick);
  lastTick = now;
  if (visible && !stopped && front() && !flat && !drag && !focused) {
    const base = stopped || hover ? 0 : 0.000116;
    velocity += (base - velocity) * (1 - Math.exp(-dt / 300));
    if (Math.abs(velocity) > 0.0000001) {
      spin += velocity * dt;
      position();
    }
  }
  requestAnimationFrame(rotate);
}
requestAnimationFrame(rotate);
orbit.addEventListener("pointerdown", (e) => {
  if (flat || e.button !== 0 || !e.isPrimary) return;
  focused = false;
  blockedUntil = 0;
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    last: e.clientX,
    t: e.timeStamp,
    moved: false,
  };
  velocity = 0;
});
orbit.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (!drag.moved) {
    if (
      Math.abs(dx) < 6 ||
      (e.pointerType === "touch" && Math.abs(dx) < Math.abs(dy))
    )
      return;
    drag.moved = true;
    orbit.setPointerCapture(e.pointerId);
    orbit.classList.add("dragging");
  }
  const change = ((e.clientX - drag.last) * 3.8) / unit;
  spin += change;
  velocity = clamp(
    0.55 * velocity + (0.45 * change) / Math.max(6, e.timeStamp - drag.t),
    -0.007,
    0.007,
  );
  drag.last = e.clientX;
  drag.t = e.timeStamp;
  position();
});
function release(e) {
  if (!drag || e.pointerId !== drag.id) return;
  if (drag.moved) blockedUntil = performance.now() + 250;
  if (e.timeStamp - drag.t > 110 || motion.matches || stopped) velocity = 0;
  drag = null;
  orbit.classList.remove("dragging");
}
window.addEventListener("pointerup", release);
window.addEventListener("pointercancel", release);

const fmt=n=>String(n).padStart(2,'0');
let collection, selected, previous;
function renderItem(){
  const entry=collection[selected], reading=collection===notes;
  viewer.classList.toggle('reading',reading);
  $('#count').textContent=(reading?'Product Notes':'Work')+'　'+fmt(selected+1)+' / '+fmt(collection.length);
  $('#label').textContent=entry.label;
  $('#viewer-title').textContent=entry.name;
  $('#cover').src=entry.image;
  $('#cover').alt=entry.alt;
  $('#prose').replaceChildren(...(entry.body||[entry.alt]).map(text=>{
    const p=document.createElement('p');p.textContent=text;return p;
  }));
  $('#prev').textContent=reading?'←　上一篇':'←　上一张';
  $('#next').textContent=reading?'下一篇　→':'下一张　→';
  viewer.scrollTop=0;
}
function showViewer(group,i,source){
  hidePeek();
  previous=source;collection=group;selected=i;renderItem();
  viewer.showModal();sync();
}
function step(n){selected=(selected+collection.length+n)%collection.length;renderItem()}
$('#next').onclick=()=>step(1);
$('#prev').onclick=()=>step(-1);
$('#close').onclick=()=>viewer.close();
viewer.addEventListener('close',()=>{
  previous?.focus({preventScroll:true});hidePeek();sync();
});
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight')step(1);
  if(e.key==='ArrowLeft')step(-1);
});
let targetX=0, targetY=0, x=0, y=0, anim=0;
function follow(){
  x+=(targetX-x)*.22;y+=(targetY-y)*.22;
  peek.style.transform='translate3d('+x+'px,'+y+'px,0) rotate(-4deg)';
  anim=Math.abs(targetX-x)+Math.abs(targetY-y)>.3?requestAnimationFrame(follow):0;
}
function point(e){
  targetX=clamp(e.clientX+20,innerWidth*.49,innerWidth*.775-peek.offsetWidth);
  targetY=clamp(e.clientY-peek.offsetHeight*.58,25,innerHeight-peek.offsetHeight-25);
  if(!anim)anim=requestAnimationFrame(follow);
}
function hidePeek(){peek.hidden=true;cancelAnimationFrame(anim);anim=0}
notes.forEach((note,i)=>{
  const b=document.createElement('button');b.className='entry';
  b.innerHTML='<small></small><span></span><em></em><span aria-hidden="true">↗</span>';
  b.children[0].textContent=fmt(i+1);b.children[1].textContent=note.name;b.children[2].textContent=note.label;
  b.onclick=()=>showViewer(notes,i,b);
  b.onpointerenter=e=>{
    if(e.pointerType==='touch'||motion.matches||narrow.matches||viewer.open)return;
    $('#peek img').src=note.image;
    $('#peek p').textContent=note.body[0];
    peek.hidden=false;point(e);x=targetX;y=targetY;
  };
  b.onpointermove=e=>{if(!peek.hidden)point(e)};
  b.onpointerleave=hidePeek;
  $('#entries').append(b);
});
window.addEventListener('scroll',hidePeek,{passive:true});
window.addEventListener('resize',hidePeek);
motion.addEventListener('change',()=>{setRotation(motion.matches);hidePeek()});


/* Page 2 (#products): staggered scroll reveal, pointer-tracking spotlight, real UI lightbox */
(() => {
  const section = document.getElementById("products");
  if (!section) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const items = [section.querySelector(".products-head"), ...section.querySelectorAll(".product-card")].filter(Boolean);

  // A. Staggered scroll reveal. Hidden state only applies once JS adds .p2-reveal,
  // so without JS (or with reduced motion) everything stays visible.
  if (!reduce.matches && "IntersectionObserver" in window) {
    items.forEach((el, i) => el.style.setProperty("--p2-delay", Math.min(i, 5) * 70 + "ms"));
    section.classList.add("p2-reveal");
    const reveal = (el) => el.classList.add("is-in");
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      // already on screen or scrolled past on load: show immediately
      if (r.top < innerHeight * 0.94) reveal(el);
      else io.observe(el);
    });
    reduce.addEventListener("change", () => {
      if (reduce.matches) { items.forEach(reveal); io.disconnect(); }
    });
  }

  // B. Pointer-tracking hairline spotlight
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  section.querySelectorAll(".product-card").forEach((card) => {
    let frame = 0, px = 0, py = 0;
    card.addEventListener("pointermove", (e) => {
      if (!fine.matches || e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        card.style.setProperty("--mx", px.toFixed(1) + "px");
        card.style.setProperty("--my", py.toFixed(1) + "px");
      });
    }, { passive: true });
    card.addEventListener("pointerleave", () => {
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
    });
  });

  // C. Flagship real UI lightbox
  const lb = document.getElementById("product-lightbox");
  if (!lb || typeof lb.showModal !== "function") return;
  const lbImg = lb.querySelector("#product-lightbox-img");
  const lbTitle = lb.querySelector("#product-lightbox-title");
  const lbDemo = lb.querySelector("#product-lightbox-demo");
  let opener = null;
  section.querySelectorAll(".product-preview-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      opener = btn;
      const title = btn.dataset.title || "";
      lbImg.src = btn.dataset.preview;
      lbImg.alt = title + " 真实界面";
      lbTitle.textContent = title;
      lbDemo.href = btn.dataset.demo || "#";
      lb.showModal();
    });
  });
  lb.querySelector("#product-lightbox-close").addEventListener("click", () => lb.close());
  lb.addEventListener("click", (e) => {
    // backdrop click: the dialog box itself only contains the bar and the stage
    if (e.target === lb) lb.close();
  });
  lb.addEventListener("close", () => { opener?.focus({ preventScroll: true }); });
})();

/* Page 1 -> Page 2 curtain transition: scroll progress -> --hero-exit (0..1) */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let ticking = false;
  const update = () => {
    ticking = false;
    if (reduce.matches) { root.style.setProperty("--hero-exit", "0"); return; }
    const span = Math.max(1, innerHeight * 0.92);
    const p = Math.max(0, Math.min(1, scrollY / span));
    root.style.setProperty("--hero-exit", p.toFixed(4));
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  reduce.addEventListener("change", request);
  update();
})();
