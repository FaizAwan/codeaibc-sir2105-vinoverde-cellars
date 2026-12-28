"use strict";
const WHATSAPP = "923012481127";
const WINES = [
  { id:"douro-reserva", name:"Douro Reserva Tinto 2019", type:"red", region:"Douro · Touriga Nacional", price:18, img:"assets/red1.jpg", notes:"Dark cherry, cocoa and warm schist stone. Our house red." },
  { id:"terras-xisto", name:"Terras do Xisto 2020", type:"red", region:"Douro Superior · Tinta Roriz", price:24, img:"assets/red2.jpg", notes:"Plum and black pepper, made for slow Sunday lunches." },
  { id:"vale-escuro", name:"Vale Escuro Grande 2018", type:"red", region:"Douro · Old vines", price:32, img:"assets/red3.jpg", notes:"Eighty-year-old vines. Dense, silky, cellar-worthy." },
  { id:"alvarinho", name:"Vinho Verde Alvarinho 2023", type:"white", region:"Monção · Alvarinho", price:12, img:"assets/white1.jpg", notes:"Lime zest and sea air with the classic Verde spritz." },
  { id:"loureiro", name:"Loureiro Fresco 2023", type:"white", region:"Lima Valley · Loureiro", price:10, img:"assets/white2.jpg", notes:"Orange blossom and green apple. Dangerously easy." },
  { id:"douro-branco", name:"Douro Branco Reserva 2022", type:"white", region:"Douro · Rabigato", price:15, img:"assets/white3.jpg", notes:"White peach and flint, a whisper of oak." },
  { id:"rose-atlantico", name:"Rosé do Atlântico 2023", type:"rose", region:"Vinho Verde · Vinhão", price:13, img:"assets/rose1.jpg", notes:"Wild strawberry and salt. Built for grilled sardines." },
  { id:"quinta-rosa", name:"Quinta Rosa Rosé 2022", type:"rose", region:"Douro · Touriga Franca", price:16, img:"assets/rose2.jpg", notes:"Raspberry, rose petal, a long dry finish." },
  { id:"vinha-clara", name:"Vinha Clara Rosé 2023", type:"rose", region:"Dão · Jaen", price:11, img:"assets/rose3.jpg", notes:"Pale, bright and feather-light. Summer in a glass." },
];
const TYPE_LABEL = { red:"Red", white:"White", rose:"Rosé" };
const state = { size:6, counts:{} }; // id -> bottles
const $ = (s) => document.querySelector(s);
const eur = (n) => "€" + n.toFixed(2);
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function totals() {
  const count = Object.values(state.counts).reduce((a,b)=>a+b,0);
  const subtotal = WINES.reduce((s,w)=>s + w.price*(state.counts[w.id]||0), 0);
  const full = count === state.size;
  const rate = full ? (state.size === 12 ? 0.10 : 0.05) : 0;
  const discount = subtotal * rate;
  return { count, subtotal, discount, total: subtotal - discount, full, rate };
}
function hintText(t) {
  const left = state.size - t.count;
  if (t.count === 0) return "Your case is empty — add your first bottle.";
  if (t.full) return `Case full — ${Math.round(t.rate*100)}% discount unlocked. Saúde!`;
  if (left === 1) return "One bottle to go — fill the case to unlock your discount.";
  return `${left} bottles to go. A full case of ${state.size} saves ${state.size===12?10:5}%.`;
}

let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>el.classList.remove("show"), 2600);
}

function addBottle(id) {
  const t = totals();
  const wine = WINES.find(w=>w.id===id);
  if (t.count >= state.size) {
    toast(`Case of ${state.size} is full — remove a bottle or switch to a case of 12.`);
    return;
  }
  state.counts[id] = (state.counts[id]||0) + 1;
  const now = totals();
  toast(now.full ? `${wine.name} added — case full, ${Math.round(now.rate*100)}% discount unlocked!`
                 : `${wine.name} added (${now.count}/${state.size})`);
  render();
}
function changeBottle(id, delta) {
  if (delta > 0) { addBottle(id); return; }
  if (!state.counts[id]) return;
  state.counts[id] -= 1;
  if (state.counts[id] <= 0) delete state.counts[id];
  render();
}
function setSize(size) {
  const t = totals();
  if (size < t.count) {
    toast(`You already have ${t.count} bottles — remove ${t.count-size} before switching to a case of ${size}.`);
    return;
  }
  state.size = size;
  document.querySelectorAll(".size-btn").forEach(b=>b.classList.toggle("active", +b.dataset.size===size));
  toast(`Case of ${size} selected — fill it for ${size===12?10:5}% off.`);
  render();
}

function qtyControl(w) {
  const n = state.counts[w.id]||0;
  if (!n) return `<button class="add-btn" data-add="${w.id}">Add to case</button>`;
  return `<div class="qty"><button data-dec="${w.id}" aria-label="Remove one ${w.name}">−</button><strong>${n}</strong><button data-inc="${w.id}" aria-label="Add one ${w.name}">+</button></div>`;
}

let builderCat = "all", railCat = "all";
function renderList() {
  $("#wine-list").innerHTML = WINES
    .filter(w => builderCat==="all" || w.type===builderCat)
    .map(w => `<div class="wine-row">
      <img src="${w.img}" alt="${w.name}" loading="lazy">
      <div class="info"><div class="meta">${TYPE_LABEL[w.type]} · ${w.region}</div><h3>${w.name}</h3><p>${w.notes}</p></div>
      <div class="price">${eur(w.price)}</div>${qtyControl(w)}
    </div>`).join("");
}
function renderRail() {
  $("#rail").innerHTML = WINES
    .filter(w => railCat==="all" || w.type===railCat)
    .map(w => `<article class="card">
      <div class="ph"><img src="${w.img}" alt="${w.name}" loading="lazy" draggable="false"></div>
      <div class="body"><div class="meta">${TYPE_LABEL[w.type]} · ${w.region}</div><h3>${w.name}</h3><p>${w.notes}</p>
      <div class="foot"><span class="price">${eur(w.price)}</span>${qtyControl(w)}</div></div>
    </article>`).join("");
}
function renderCase() {
  const t = totals();
  // visual slots, in shelf order
  const bottles = [];
  WINES.forEach(w => { for (let i=0;i<(state.counts[w.id]||0);i++) bottles.push(w.type); });
  $("#case-box").style.gridTemplateColumns = `repeat(${state.size===12?6:6},1fr)`;
  $("#case-box").innerHTML = Array.from({length:state.size},(_,i)=>
    `<div class="slot ${bottles[i] ? "filled "+bottles[i] : ""}"></div>`).join("");
  $("#case-count").textContent = `${t.count} / ${state.size}`;
  $("#progress-bar").style.width = (t.count/state.size*100) + "%";
  const hint = $("#case-hint");
  hint.textContent = hintText(t);
  hint.classList.toggle("win", t.full);
  $("#case-subtotal").textContent = eur(t.subtotal);
  $("#case-discount").textContent = "−" + eur(t.discount);
  $("#case-total").textContent = eur(t.total);
  $("#order-btn").disabled = t.count === 0;
  $("#cart-badge").textContent = t.count;
  // drawer
  const items = WINES.filter(w=>state.counts[w.id]);
  $("#drawer-list").innerHTML = items.map(w=>`<li>
    <img src="${w.img}" alt="${w.name}">
    <div class="info"><h4>${w.name}</h4><div class="unit">${eur(w.price)} each · ${eur(w.price*state.counts[w.id])}</div></div>
    ${qtyControl(w)}</li>`).join("");
  $("#drawer-empty").style.display = items.length ? "none" : "block";
  $("#drawer-subtotal").textContent = eur(t.subtotal);
  $("#drawer-discount").textContent = "−" + eur(t.discount);
  $("#drawer-total").textContent = eur(t.total);
  $("#drawer-hint").textContent = t.count ? hintText(t) : "";
  $("#drawer-order").disabled = t.count === 0;
}
function render() { renderList(); renderRail(); renderCase(); }

function orderCase() {
  const t = totals();
  if (!t.count) return;
  const lines = WINES.filter(w=>state.counts[w.id])
    .map(w=>`• ${state.counts[w.id]} × ${w.name} — ${eur(w.price*state.counts[w.id])}`);
  const msg = [
    `Hello VinoVerde Cellars! I would like to order a case of ${state.size} (${t.count} bottles):`,
    ...lines,
    `Subtotal: ${eur(t.subtotal)}`,
    t.discount ? `Case discount (${Math.round(t.rate*100)}%): −${eur(t.discount)}` : null,
    `Total: ${eur(t.total)} (demo prices)`,
    "I confirm I am 18 or older. Please confirm availability. Obrigado!",
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
}

/* events */
document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]"), inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
  if (add) addBottle(add.dataset.add);
  else if (inc) changeBottle(inc.dataset.inc, +1);
  else if (dec) changeBottle(dec.dataset.dec, -1);
});
document.querySelectorAll(".size-btn").forEach(b=>b.addEventListener("click",()=>setSize(+b.dataset.size)));
function wireTabs(id, set) {
  document.querySelectorAll(id+" .tab").forEach(tab=>tab.addEventListener("click",()=>{
    document.querySelectorAll(id+" .tab").forEach(x=>x.classList.remove("active"));
    tab.classList.add("active"); set(tab.dataset.cat); render();
  }));
}
wireTabs("#builder-tabs", c=>builderCat=c);
wireTabs("#rail-tabs", c=>railCat=c);
$("#order-btn").addEventListener("click", orderCase);
$("#drawer-order").addEventListener("click", orderCase);

/* drawer */
const drawer = $("#drawer"), shade = $("#drawer-shade");
function setDrawer(open) {
  drawer.classList.toggle("open", open);
  shade.classList.toggle("open", open);
  document.body.style.overflow = open ? "hidden" : "";
}
$("#cart-btn").addEventListener("click", ()=>setDrawer(true));
$("#drawer-close").addEventListener("click", ()=>setDrawer(false));
shade.addEventListener("click", ()=>setDrawer(false));
document.addEventListener("keydown", e=>{ if (e.key==="Escape") setDrawer(false); });

/* nav + burger */
const nav = $("#nav");
$("#burger").addEventListener("click", ()=>$("#nav-links").classList.toggle("open"));
document.querySelectorAll("#nav-links a").forEach(a=>a.addEventListener("click",()=>$("#nav-links").classList.remove("open")));

/* pinned hero zoom + nav shrink */
const heroImg = $("#hero-img"), heroText = $("#hero-text"), heroMeta = $("#hero-meta"), pin = $(".hero-pin");
let ticking = false;
function onScroll() {
  nav.classList.toggle("scrolled", window.scrollY > 40);
  if (!reduced) {
    const range = pin.offsetHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, window.scrollY / Math.max(range,1)));
    heroImg.style.transform = `scale(${1.02 + p*0.28})`;
    heroText.style.opacity = String(1 - p*1.15);
    heroText.style.transform = `translateY(${-p*70}px)`;
    heroMeta.style.opacity = String(1 - p*1.6);
  }
  ticking = false;
}
window.addEventListener("scroll", ()=>{ if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive:true });
onScroll();

/* rail drag + arrows */
const rail = $("#rail");
$("#rail-next").addEventListener("click", ()=>rail.scrollBy({left:370, behavior: reduced?"auto":"smooth"}));
$("#rail-prev").addEventListener("click", ()=>rail.scrollBy({left:-370, behavior: reduced?"auto":"smooth"}));
let drag = null;
rail.addEventListener("pointerdown", e=>{ drag = { x:e.clientX, left:rail.scrollLeft, moved:false }; rail.classList.add("dragging"); });
rail.addEventListener("pointermove", e=>{
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 6) drag.moved = true;
  rail.scrollLeft = drag.left - dx;
});
["pointerup","pointercancel","pointerleave"].forEach(ev=>rail.addEventListener(ev, ()=>{
  if (drag && drag.moved) {
    const stop = (e)=>{ e.stopPropagation(); e.preventDefault(); };
    rail.addEventListener("click", stop, { capture:true, once:true });
  }
  drag = null; rail.classList.remove("dragging");
}));

/* scroll reveal */
const io = new IntersectionObserver(es=>es.forEach(en=>{
  if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
}), { threshold:.15 });
document.querySelectorAll(".reveal").forEach(el=>io.observe(el));

/* visit form live summary + WhatsApp */
function visitSummary() {
  const d = $("#v-date").value, t = $("#v-time").value, g = $("#v-guests").value;
  $("#visit-summary").textContent = d
    ? `Cellar tasting for ${g} on ${d} at ${t}. 18+ only — we will confirm on WhatsApp.`
    : "Cellar tastings, Mon–Sat. 18+ only.";
}
["v-date","v-time","v-guests"].forEach(id=>$("#"+id).addEventListener("change", visitSummary));
$("#visit-form").addEventListener("submit", e=>{
  e.preventDefault();
  const msg = `Hello VinoVerde Cellars! I would like a cellar tasting.\nName: ${$("#v-name").value}\nDate: ${$("#v-date").value} at ${$("#v-time").value}\nGuests: ${$("#v-guests").value} (all 18+)\nPlease confirm. Obrigado!`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
  toast("Opening WhatsApp with your tasting request…");
});

render();
