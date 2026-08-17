const SCENES = [
  { id: "I", label: "Desert", audio: "audio/n01.mp3", caption: "On the Red Sea edge of Port Sudan, twenty-six thousand square metres are measured, and held.", ms: 11000 },
  { id: "II", label: "Approach", audio: "audio/n02.mp3", caption: "Cream masonry. Deep fins. The halls recede in light metal.", ms: 9500 },
  { id: "III", label: "Door", audio: "audio/n03.mp3", caption: "The floor lifts one metre twenty. The city stays outside.", ms: 8000 },
  { id: "IV", label: "Court", audio: "audio/n04.mp3", caption: "Three halls turn inward. Shade, planting, the one place the campus breathes.", ms: 10000 },
  { id: "V", label: "Air", audio: "audio/n05.mp3", caption: "Cool air at the north. Water. Warm air rising. The roof lets it go.", ms: 10000 },
  { id: "VI", label: "Glass", audio: "audio/n06.mp3", caption: "Unload. Cut. Edge. Temper.", ms: 9000 },
  { id: "VII", label: "Aluminium", audio: "audio/n07.mp3", caption: "Heat. Extrude. A long rest. Then age.", ms: 8000 },
  { id: "VIII", label: "Steel", audio: "audio/n08.mp3", caption: "Plasma. Form. Weld. Coat.", ms: 8500 },
  { id: "IX", label: "Loop", audio: "audio/n09.mp3", caption: "Trucks enter one way. Raw in. Finished out.", ms: 8500 },
  { id: "X", label: "Quiet", audio: "audio/n10.mp3", caption: "The administrative wing is taller, calmer, shaded.", ms: 8500 },
  { id: "XI", label: "Leave", audio: "audio/n11.mp3", caption: "From hall to court to desert sky.", ms: 8500 },
  { id: "XII", label: "End", audio: "audio/n12.mp3", caption: "Building Materials Factory. Port Sudan.", ms: 10000 }
];

const scenesEl = [...document.querySelectorAll(".scene")];
const vo = document.getElementById("vo");
const caption = document.getElementById("caption");
const bar = document.getElementById("bar");
const ticks = document.getElementById("ticks");
const btnPlay = document.getElementById("btnPlay");
const btnMute = document.getElementById("btnMute");
const intro = document.getElementById("intro");

let i = 0;
let playing = false;
let muted = false;
let caps = true;
let started = false;
let sceneStartedAt = 0;
let raf = 0;
let idleT = 0;

SCENES.forEach((s, n) => {
  const li = document.createElement("li");
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = s.label;
  b.addEventListener("click", () => go(n));
  li.appendChild(b);
  ticks.appendChild(li);
});

function show(n) {
  scenesEl.forEach((el, k) => {
    const on = k === n;
    el.classList.toggle("is-on", on);
    if (on) {
      const card = el.querySelector(".titlecard");
      if (card) {
        card.style.animation = "none";
        void card.offsetWidth;
        card.style.animation = "";
      }
    }
  });
  [...ticks.querySelectorAll("button")].forEach((b, k) => b.classList.toggle("is-now", k === n));
  caption.textContent = SCENES[n].caption;
  caption.hidden = !caps || !started;
}

function sceneMs(n) {
  const audioMs = vo.duration && isFinite(vo.duration) ? vo.duration * 1000 : 0;
  const hold = 700;
  return Math.max(SCENES[n].ms, audioMs + hold);
}

function finishScene(n) {
  if (advancing || i !== n || !playing) return;
  advancing = true;
  setTimeout(() => {
    advancing = false;
    if (!playing || i !== n) return;
    if (i < SCENES.length - 1) go(i + 1);
    else {
      playing = false;
      btnPlay.textContent = "▶";
    }
  }, 650);
}

function playVO(n) {
  vo.onended = () => finishScene(n);
  vo.onerror = () => finishScene(n);
  vo.onloadedmetadata = () => {
    if (i === n && vo.duration && isFinite(vo.duration)) {
      SCENES[n].ms = Math.ceil(vo.duration * 1000);
    }
  };
  try {
    vo.pause();
    vo.src = SCENES[n].audio;
    vo.muted = muted;
    if (playing) vo.play().catch(() => {});
  } catch (e) {}
}

function tick(now) {
  if (!started) return;
  if (playing) {
    const dur = sceneMs(i);
    const elapsed = now - sceneStartedAt;
    bar.style.width = `${((i + Math.min(1, elapsed / dur)) / SCENES.length) * 100}%`;
    if (!vo.src || vo.error) {
      if (elapsed >= dur) finishScene(i);
    } else if (vo.paused && elapsed > 1200 && playing) {
      vo.play().catch(() => {});
    }
    if (elapsed >= dur + 1800) finishScene(i);
  }
  raf = requestAnimationFrame(tick);
}

function go(n) {
  advancing = false;
  i = Math.max(0, Math.min(n, SCENES.length - 1));
  sceneStartedAt = performance.now();
  show(i);
  playVO(i);
}
function next() { if (i < SCENES.length - 1) go(i + 1); }
function prev() { if (i > 0) go(i - 1); }

function start() {
  started = true;
  playing = true;
  intro.classList.add("is-gone");
  intro.hidden = true;
  document.querySelector(".chrome").hidden = false;
  document.querySelector(".timeline").hidden = false;
  caption.hidden = !caps;
  btnPlay.textContent = "❚❚";
  document.body.classList.add("ui-on");
  poke();
  cancelAnimationFrame(raf);
  go(0);
  raf = requestAnimationFrame(tick);
}

function poke() {
  document.body.classList.add("ui-on");
  clearTimeout(idleT);
  idleT = setTimeout(() => document.body.classList.remove("ui-on"), 2800);
}

document.getElementById("begin").addEventListener("click", start);
["mousemove", "touchstart", "keydown"].forEach((ev) => window.addEventListener(ev, () => started && poke(), { passive: true }));

btnPlay.addEventListener("click", () => {
  playing = !playing;
  btnPlay.textContent = playing ? "❚❚" : "▶";
  if (playing) {
    sceneStartedAt = performance.now();
    vo.play().catch(() => {});
  } else vo.pause();
});

btnMute.addEventListener("click", () => {
  muted = !muted;
  vo.muted = muted;
  btnMute.style.opacity = muted ? "0.35" : "";
});

document.getElementById("btnCaption").addEventListener("click", () => {
  caps = !caps;
  caption.hidden = !caps || !started;
});

document.getElementById("btnReplay").addEventListener("click", () => {
  playing = true;
  btnPlay.textContent = "❚❚";
  go(0);
});

document.getElementById("openPlan").addEventListener("click", () => {
  document.getElementById("planLayer").hidden = false;
});
document.getElementById("closePlan").addEventListener("click", () => {
  document.getElementById("planLayer").hidden = true;
});

window.addEventListener("keydown", (e) => {
  if (!started && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    start();
    return;
  }
  if (!started) return;
  if (e.key === " " || e.key === "k") { e.preventDefault(); btnPlay.click(); }
  if (e.key === "ArrowRight" || e.key === "ArrowDown") next();
  if (e.key === "ArrowLeft" || e.key === "ArrowUp") prev();
  if (e.key === "m") btnMute.click();
  if (e.key === "c") document.getElementById("btnCaption").click();
  if (e.key === "Escape") document.getElementById("planLayer").hidden = true;
  if (e.key === "f") {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen();
  }
});

let wheelLock = 0;
window.addEventListener("wheel", (e) => {
  if (!started) return;
  const now = Date.now();
  if (now - wheelLock < 850) return;
  if (Math.abs(e.deltaY) < 10) return;
  wheelLock = now;
  e.deltaY > 0 ? next() : prev();
}, { passive: true });

let touchY = null;
window.addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
window.addEventListener("touchend", (e) => {
  if (touchY == null || !started) return;
  const dy = touchY - e.changedTouches[0].clientY;
  if (Math.abs(dy) > 40) dy > 0 ? next() : prev();
  touchY = null;
});
