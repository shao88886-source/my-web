// Scroll Navigation & Theme Sync
const sections = ["secHero", "secGallery", "secPackaging", "secAbout"].map(id => document.getElementById(id));
const navBtns = document.querySelectorAll(".nav-link");
const sideDots = document.querySelectorAll(".side-dot");

function scrollToSec(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("navBrandBtn").addEventListener("click", () => scrollToSec("secHero"));
navBtns.forEach(b => b.addEventListener("click", () => scrollToSec(b.dataset.target)));
sideDots.forEach(d => d.addEventListener("click", () => scrollToSec(d.dataset.target)));

const secObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    const isDark = entry.target.dataset.theme === "dark";
    document.body.classList.toggle("theme-dark", isDark);
    navBtns.forEach(b => b.classList.toggle("is-active", b.dataset.target === id));
    sideDots.forEach(d => d.classList.toggle("is-active", d.dataset.target === id));
  });
}, { threshold: 0.48 });
sections.forEach(sec => secObserver.observe(sec));

// Scroll-Reveal Fade-In (滑动渐显)
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add("is-visible");
  });
}, { threshold: 0.14 });
document.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));

// Simple Modal for Section 1 & 3
const simpleModal = document.getElementById("simpleModal");
const simpleModalImg = document.getElementById("simpleModalImg");
const simpleModalTitle = document.getElementById("simpleModalTitle");
const simpleModalSub = document.getElementById("simpleModalSub");
document.getElementById("closeSimpleBtn").addEventListener("click", () => simpleModal.classList.remove("is-open"));
simpleModal.addEventListener("click", (e) => { if (e.target === simpleModal) simpleModal.classList.remove("is-open"); });

function openSimpleModal(src, title, sub) {
  simpleModalImg.src = src;
  simpleModalTitle.textContent = title;
  simpleModalSub.textContent = sub;
  simpleModal.classList.add("is-open");
}

// ================= SECTION 1: HERO FOLDER =================
const heroStack = document.getElementById("heroCardsStack");
heroStack.innerHTML = HERO_DATA.map((item, i) => `
  <article class="work-card" data-index="${i}">
    <div class="work-card__media"><img src="${IMG_BANK[item.key]}" alt="${item.title}" /></div>
    <div class="work-card__footer"><span class="work-card__title">${item.title}</span><span class="work-card__tag">${item.category}</span></div>
  </article>
`).join("");

const folderScene = document.getElementById("folderScene");
const pinToggleBtn = document.getElementById("pinToggleBtn");
let isPinned = false;

folderScene.addEventListener("mouseenter", () => folderScene.classList.add("is-open"));
folderScene.addEventListener("mouseleave", () => { if (!isPinned) folderScene.classList.remove("is-open"); folderScene.style.transform = ""; });
folderScene.addEventListener("mousemove", (e) => {
  const r = folderScene.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  folderScene.style.transform = `rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
});
pinToggleBtn.addEventListener("click", () => {
  isPinned = !isPinned;
  pinToggleBtn.textContent = isPinned ? "收起卡片" : "固定展开";
  folderScene.classList.toggle("is-open", isPinned);
});
heroStack.querySelectorAll(".work-card").forEach((c) => {
  c.addEventListener("click", (e) => {
    e.stopPropagation();
    const item = HERO_DATA[Number(c.dataset.index)];
    openSimpleModal(IMG_BANK[item.key], item.title, item.desc);
  });
});

// ================= SECTION 2: 3D GRADIENT SLIDER =================
const total2 = P2_SLIDES.length;
const track2 = document.getElementById("carouselTrack");
const viewport2 = document.getElementById("carouselViewport");
const canvas2 = document.getElementById("gradientCanvas");
const ctx2 = canvas2.getContext("2d");
const cardEls2 = [];

let scrollPos2 = 0, targetScroll2 = 0, activeIdx2 = 0;
let dragging2 = false, dragged2 = false, startX2 = 0, startScroll2 = 0;

P2_SLIDES.forEach((slide, i) => {
  const card = document.createElement("article");
  card.className = "slide-card";
  card.innerHTML = `<img src="${IMG_BANK[slide.key]}" alt="${slide.title}" />`;
  card.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!dragged2 && !detailOpen) openDetailFromCard(i, card);
  });
  track2.appendChild(card);
  cardEls2.push(card);
});

function getOffset2(i, cur) {
  let d = (i - cur) % total2;
  if (d > total2 / 2) d -= total2;
  if (d < -total2 / 2) d += total2;
  return d;
}

viewport2.addEventListener("pointerdown", (e) => {
  dragging2 = true; dragged2 = false; startX2 = e.clientX; startScroll2 = targetScroll2;
});
window.addEventListener("pointermove", (e) => {
  if (!dragging2) return;
  const dx = e.clientX - startX2;
  if (Math.abs(dx) > 12) dragged2 = true;
  targetScroll2 = startScroll2 - dx / 300;
});
window.addEventListener("pointerup", () => { dragging2 = false; setTimeout(() => { dragged2 = false; }, 40); });

// Mouse wheel only triggers Section 2 carousel when pointer is over a card; blank area scrolls the page
sections[1].addEventListener("wheel", (e) => {
  if (detailOpen || simpleModal.classList.contains("is-open")) return;
  if (!e.target.closest(".slide-card")) return;
  e.preventDefault();
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  targetScroll2 += delta * 0.0026;
}, { passive: false });

document.getElementById("p2PrevBtn").addEventListener("click", () => { targetScroll2 -= 1; });
document.getElementById("p2NextBtn").addEventListener("click", () => { targetScroll2 += 1; });

const curColors2 = P2_SLIDES[0].fallbackPalette.map(c => [...c]);
function resizeCanvas2() {
  canvas2.width = Math.floor(viewport2.clientWidth * 0.5) || 600;
  canvas2.height = Math.floor(viewport2.clientHeight * 0.5) || 400;
}
window.addEventListener("resize", resizeCanvas2);
resizeCanvas2();

// FLIP Morph Detail
const detailBackdrop = document.getElementById("detailBackdrop");
const morphShell = document.getElementById("morphShell");
const morphCover = document.getElementById("morphCover");
const detailGallery = document.getElementById("detailGallery");
let detailOpen = false, openedCardEl = null;

function openDetailFromCard(idx, cardEl) {
  if (detailOpen) return;
  detailOpen = true;
  openedCardEl = cardEl;
  const item = P2_SLIDES[idx];
  const r = cardEl.getBoundingClientRect();
  const vw = window.innerWidth, vh = window.innerHeight;
  const tw = Math.min(1280, vw - 48), th = Math.min(740, vh - 48);

  morphCover.src = IMG_BANK[item.key];
  document.getElementById("detailBadge").textContent = `${String(idx + 1).padStart(2, "0")} / 13 · 1440 × 1920 PX · 5 张详情卡片`;
  document.getElementById("detailTitle").textContent = item.title;
  document.getElementById("detailSub").textContent = item.sub;
  detailGallery.innerHTML = item.detailShots.map(sh => `
    <div class="detail-shot">
      <img src="${IMG_BANK[sh.key]}" alt="${sh.label}" />
      <div class="detail-shot__label"><span>${sh.label}</span><span>1440×1920</span></div>
    </div>
  `).join("");

  morphShell.classList.remove("is-animating", "show-content");
  morphShell.style.left = `${r.left}px`; morphShell.style.top = `${r.top}px`;
  morphShell.style.width = `${r.width}px`; morphShell.style.height = `${r.height}px`;
  morphShell.style.borderRadius = "18px";
  morphShell.classList.add("is-active");
  cardEl.style.visibility = "hidden";

  requestAnimationFrame(() => requestAnimationFrame(() => {
    detailBackdrop.classList.add("is-open");
    morphShell.classList.add("is-animating", "show-content");
    morphShell.style.left = `${(vw - tw) / 2}px`; morphShell.style.top = `${(vh - th) / 2}px`;
    morphShell.style.width = `${tw}px`; morphShell.style.height = `${th}px`;
    morphShell.style.borderRadius = "26px";
  }));
}

function closeDetail() {
  if (!detailOpen || !openedCardEl) return;
  morphShell.classList.remove("show-content");
  detailBackdrop.classList.remove("is-open");
  const r = openedCardEl.getBoundingClientRect();
  morphShell.style.left = `${r.left}px`; morphShell.style.top = `${r.top}px`;
  morphShell.style.width = `${r.width}px`; morphShell.style.height = `${r.height}px`;
  morphShell.style.borderRadius = "18px";
  setTimeout(() => {
    if (openedCardEl) openedCardEl.style.visibility = "visible";
    morphShell.classList.remove("is-active", "is-animating");
    detailOpen = false;
    openedCardEl = null;
  }, 660);
}
document.getElementById("closeDetailBtn").addEventListener("click", closeDetail);
detailBackdrop.addEventListener("click", closeDetail);

// ================= SECTION 3: FROSTED GLASS STACK =================
const pkgStage = document.getElementById("pkgStage");
pkgStage.style.setProperty("--items", String(P3_ITEMS.length));
pkgStage.innerHTML = P3_ITEMS.map((item, i) => `
  <article class="pkg-item" data-index="${i}"><div class="pkg-box"><img src="${IMG_BANK[item.key]}" alt="${item.title}" /></div></article>
`).join("");
const pkgItems = pkgStage.querySelectorAll(".pkg-item");
let pkgProg = 44, pkgActive = 4, pkgDown = false, pkgMoved = false, pkgStartX = 0;

function updatePkg() {
  pkgProg = Math.max(0, Math.min(pkgProg, 100));
  pkgActive = Math.floor((pkgProg / 100) * (pkgItems.length - 1));
  pkgItems.forEach((el, idx) => {
    const z = idx === pkgActive ? pkgItems.length : pkgItems.length - Math.abs(pkgActive - idx);
    el.style.setProperty("--zIndex", z);
    el.style.setProperty("--active", (idx - pkgActive) / pkgItems.length);
  });
}
updatePkg();

pkgItems.forEach((el, idx) => {
  el.addEventListener("click", () => {
    if (pkgMoved) return;
    if (idx === pkgActive) {
      openSimpleModal(IMG_BANK[P3_ITEMS[idx].key], P3_ITEMS[idx].title, P3_ITEMS[idx].tag);
    } else {
      pkgProg = (idx / (pkgItems.length - 1)) * 100;
      updatePkg();
    }
  });
});

pkgStage.addEventListener("pointerdown", (e) => { pkgDown = true; pkgMoved = false; pkgStartX = e.clientX; });
window.addEventListener("pointermove", (e) => {
  if (!pkgDown) return;
  if (Math.abs(e.clientX - pkgStartX) > 4) pkgMoved = true;
  pkgProg += (pkgStartX - e.clientX) * 0.1;
  pkgStartX = e.clientX;
  updatePkg();
});
window.addEventListener("pointerup", () => { pkgDown = false; setTimeout(() => { pkgMoved = false; }, 30); });
document.getElementById("p3PrevBtn").addEventListener("click", () => { pkgProg = (Math.max(0, pkgActive - 1) / (pkgItems.length - 1)) * 100; updatePkg(); });
document.getElementById("p3NextBtn").addEventListener("click", () => { pkgProg = (Math.min(pkgItems.length - 1, pkgActive + 1) / (pkgItems.length - 1)) * 100; updatePkg(); });

sections[2].addEventListener("wheel", (e) => {
  if (detailOpen || simpleModal.classList.contains("is-open")) return;
  if (!e.target.closest(".pkg-item")) return;
  e.preventDefault();
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  pkgProg = Math.max(0, Math.min(100, pkgProg + delta * 0.045));
  updatePkg();
}, { passive: false });

// ================= SECTION 4: COPY CONTACT =================
const toast = document.getElementById("toast");
let toastT = null;
document.querySelectorAll(".copy-pill").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const val = btn.dataset.copy;
    try { await navigator.clipboard.writeText(val); } catch (err) {
      const ta = document.createElement("textarea"); ta.value = val; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
    }
    toast.textContent = `已复制${btn.dataset.label}：${val}`;
    toast.classList.add("is-visible");
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  });
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeDetail(); simpleModal.classList.remove("is-open"); }
});

// Multi-layer scroll parallax targets
const pBalloon = document.querySelector(".balloon-backdrop");
const pHeroIntro = document.querySelector(".hero-intro");
const pFolder = document.getElementById("folderScene");
const pGalleryHud = document.querySelector(".gallery-hud");
const pPkgHud = document.querySelector(".pkg-hud");
const pAboutCard = document.querySelector(".glass-hero-card");
const pAboutGrid = document.querySelector(".skills-grid");
const pAboutDock = document.querySelector(".contact-dock");

let smoothY = window.scrollY;
function updateParallax() {
  smoothY += (window.scrollY - smoothY) * 0.14;
  const vh = window.innerHeight || 1;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  // Section 1 depth layers
  const r1 = sections[0].getBoundingClientRect();
  const p1 = clamp(r1.top / vh, -1.2, 1.2);
  if (pBalloon) pBalloon.style.transform = `translate3d(-50%, calc(-50% + ${(-p1 * 95).toFixed(1)}px), 0) scale(${(1 - Math.abs(p1) * 0.05).toFixed(3)})`;
  if (pHeroIntro) pHeroIntro.style.transform = `translate3d(0, ${(-p1 * 48).toFixed(1)}px, 0)`;

  // Section 2 depth layers
  const r2 = sections[1].getBoundingClientRect();
  const p2 = clamp(r2.top / vh, -1.2, 1.2);
  canvas2.style.transform = `translate3d(0, ${(p2 * 64).toFixed(1)}px, 0) scale(1.1)`;
  viewport2.style.transform = `translate3d(0, ${(-p2 * 42).toFixed(1)}px, 0)`;
  if (pGalleryHud) pGalleryHud.style.transform = `translate3d(0, ${(-p2 * 18).toFixed(1)}px, 0)`;

  // Section 3 depth layers
  const r3 = sections[2].getBoundingClientRect();
  const p3 = clamp(r3.top / vh, -1.2, 1.2);
  pkgStage.style.transform = `translate3d(0, ${(-p3 * 48).toFixed(1)}px, 0) scale(${(1 - Math.abs(p3) * 0.04).toFixed(3)})`;
  if (pPkgHud) pPkgHud.style.transform = `translate3d(0, ${(-p3 * 20).toFixed(1)}px, 0)`;

  // Section 4 staggered depth cascade
  const r4 = sections[3].getBoundingClientRect();
  const p4 = clamp(r4.top / vh, -1.2, 1.2);
  if (pAboutCard) pAboutCard.style.transform = `translate3d(0, ${(-p4 * 40).toFixed(1)}px, 0)`;
  if (pAboutGrid) pAboutGrid.style.transform = `translate3d(0, ${(-p4 * 24).toFixed(1)}px, 0)`;
  if (pAboutDock) pAboutDock.style.transform = `translate3d(0, ${(-p4 * 12).toFixed(1)}px, 0)`;
}

// Main animation loop for Section 2 3D carousel, reactive canvas & scroll parallax
let t2 = 0;
function tick() {
  updateParallax();
  t2 += 0.012;
  scrollPos2 += (targetScroll2 - scrollPos2) * 0.085;
  const center = ((Math.round(scrollPos2) % total2) + total2) % total2;
  if (center !== activeIdx2) {
    activeIdx2 = center;
    document.getElementById("captionIndex").textContent = `${String(center + 1).padStart(2, "0")} / 13`;
    document.getElementById("captionTitle").textContent = P2_SLIDES[center].title;
    document.getElementById("captionSub").textContent = P2_SLIDES[center].sub;
  }
  const spacing = window.innerWidth < 720 ? 190 : Math.min(300, window.innerWidth * 0.23);
  for (let i = 0; i < total2; i++) {
    const d = getOffset2(i, scrollPos2);
    const absD = Math.abs(d);
    const op = Math.max(0, Math.min(1, 1 - Math.max(0, absD - 2.3) * 0.65));
    cardEls2[i].style.transform = `translate3d(${(d * spacing).toFixed(1)}px, 0px, ${(-absD * 115 - d * d * 24).toFixed(1)}px) rotateY(${(d * -14).toFixed(2)}deg) rotateZ(${(d * 1.8).toFixed(2)}deg) scale(${Math.max(0.65, 1 - absD * 0.08).toFixed(3)})`;
    cardEls2[i].style.opacity = op.toFixed(3);
    cardEls2[i].style.zIndex = String(Math.round(100 - absD * 10));
  }
  const pal = P2_SLIDES[center].fallbackPalette;
  for (let c = 0; c < 4; c++) for (let ch = 0; ch < 3; ch++) curColors2[c][ch] += (pal[c][ch] - curColors2[c][ch]) * 0.055;
  const w = canvas2.width, h = canvas2.height;
  ctx2.fillStyle = "#0b0c10"; ctx2.fillRect(0, 0, w, h);
  ctx2.globalCompositeOperation = "screen";
  const pts = [[0.28, 0.3], [0.72, 0.34], [0.35, 0.74], [0.68, 0.72]];
  for (let k = 0; k < 4; k++) {
    const x = w * (pts[k][0] + Math.sin(t2 + k) * 0.1), y = h * (pts[k][1] + Math.cos(t2 + k) * 0.1), r = Math.max(w, h) * 0.65;
    const g = ctx2.createRadialGradient(x, y, 0, x, y, r);
    const rgb = curColors2[k].map(Math.round).join(",");
    g.addColorStop(0, `rgba(${rgb}, 0.55)`); g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx2.fillStyle = g; ctx2.fillRect(0, 0, w, h);
  }
  ctx2.globalCompositeOperation = "source-over";
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
