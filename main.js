const scenes = [...document.querySelectorAll(".scene")];
const snowLayer = document.getElementById("snowLayer");
const audio = document.getElementById("christmasAudio");
const soundButton = document.getElementById("soundButton");
let snowTimer;
let burstTimer;

function showScene(id) {
  scenes.forEach(scene => scene.classList.toggle("active", scene.id === id));
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (id === "winterScene" || id === "finaleScene") startSnow();
  else stopSnow();
  if (id === "letterScene") sealLetter(); else letterRun++;
  if (id === "finaleScene") prepFinale();
  if (id === "roomScene") resetWinter();
  if (id === "roomScene") {
    document.querySelector(".room-wall")?.classList.remove("room-awake");
    requestAnimationFrame(() => document.querySelector(".room-wall")?.classList.add("room-awake"));
  }
}

function startSnow() {
  if (snowTimer) return;
  snowTimer = window.setInterval(() => {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = Math.random() > .5 ? "•" : "❄";
    flake.style.left = `${Math.random() * 100}vw`;
    flake.style.fontSize = `${7 + Math.random() * 10}px`;
    flake.style.setProperty("--drift", `${-45 + Math.random() * 90}px`);
    flake.style.animationDuration = `${6 + Math.random() * 7}s`;
    snowLayer.appendChild(flake);
    window.setTimeout(() => flake.remove(), 14000);
  }, 180);
}
function stopSnow() {
  if (snowTimer) window.clearInterval(snowTimer);
  snowTimer = null;
  if (burstTimer) window.clearInterval(burstTimer);
  burstTimer = null;
  snowLayer.replaceChildren();
}

document.getElementById("beginButton").addEventListener("click", () => showScene("letterScene"));
document.getElementById("toWinterButton").addEventListener("click", () => showScene("winterScene"));
document.getElementById("finaleButton").addEventListener("click", () => {
  if (heard.size < people.length) { nudgeLocked(); return; }
  showScene("finaleScene");
});
document.getElementById("restartButton").addEventListener("click", () => showScene("roomScene"));

soundButton.addEventListener("click", async () => {
  if (audio.paused) {
    try { await audio.play(); } catch (error) { console.warn("No se pudo reproducir el audio.", error); }
  } else {
    audio.pause();
  }
  updateSoundButton();
});
function updateSoundButton() {
  const playing = !audio.paused;
  soundButton.textContent = playing ? "Ⅱ" : "♫";
  soundButton.setAttribute("aria-label", playing ? "Pausar música" : "Reproducir música");
  if (playing) {
    soundButton.classList.remove("attention");
    document.getElementById("soundHint")?.remove();
  }
}
audio.addEventListener("play", updateSoundButton);
audio.addEventListener("pause", updateSoundButton);

// Un pequeño movimiento de luces y nieve desde la primera escena.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopSnow();
});

window.addEventListener("DOMContentLoaded", () => {
  requestAnimationFrame(() => document.querySelector(".room-wall")?.classList.add("room-awake"));
});


// Regalos: cada caja revela un mensaje navideño diferente.
const giftModal = document.getElementById("giftModal");
const giftModalMessage = document.getElementById("giftModalMessage");
const giftModalClose = document.getElementById("giftModalClose");
const giftModalOk = document.getElementById("giftModalOk");
let lastGiftTrigger = null;

function openGift(gift) {
  lastGiftTrigger = gift;
  giftModalMessage.textContent = gift.dataset.message || "Que la magia de la Navidad te acompañe hoy y siempre.";
  giftModal.classList.add("open");
  giftModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  giftModalClose.focus();
}
function closeGift() {
  giftModal.classList.remove("open");
  giftModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  lastGiftTrigger?.focus();
}
document.querySelectorAll(".gift").forEach(gift => {
  gift.addEventListener("click", () => {
    gift.classList.remove("pop"); void gift.offsetWidth; gift.classList.add("pop");
    const effect = gift.dataset.effect;
    if (effect === "stars") starShower();
    else if (effect === "bells") ringBells(gift);
    else if (effect === "snow") snowBurst();
    else openGift(gift);
  });
});
giftModalClose.addEventListener("click", closeGift);
giftModalOk.addEventListener("click", closeGift);
giftModal.addEventListener("click", event => {
  if (event.target === giftModal) closeGift();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && giftModal.classList.contains("open")) closeGift();
});


// ---------- Utilidades ----------
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Regalo rojo: lluvia de estrellas ----------
function starShower() {
  if (reduceMotion) return;
  const w = window.innerWidth, h = window.innerHeight;
  for (let i = 0; i < 32; i++) {
    const star = document.createElement("span");
    star.className = "shooting-star";
    const x0 = Math.random() * w * 1.1, y0 = -40 - Math.random() * h * .3;
    const dist = h * (.6 + Math.random() * .5), dx = -dist * .8, dy = dist;
    star.style.setProperty("--len", `${60 + Math.random() * 90}px`);
    star.style.setProperty("--ang", `${Math.atan2(dy, dx)}rad`);
    star.style.setProperty("--x0", `${x0}px`); star.style.setProperty("--y0", `${y0}px`);
    star.style.setProperty("--x1", `${x0 + dx}px`); star.style.setProperty("--y1", `${y0 + dy}px`);
    star.style.setProperty("--dur", `${1.1 + Math.random() * 1.2}s`);
    star.style.animationDelay = `${Math.random() * 2.6}s`;
    document.body.appendChild(star);
    star.addEventListener("animationend", () => star.remove());
  }
}

// ---------- Regalo verde: campanitas (sintetizadas, sin archivos) ----------
let audioCtx;
function bellTone(freq, at, vol = .12) {
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  const t = audioCtx.currentTime + at;
  [[1, 1], [2.76, .45], [5.4, .2], [8.93, .08]].forEach(([ratio, amp]) => {
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = "sine"; osc.frequency.value = freq * ratio;
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.linearRampToValueAtTime(amp * vol, t + .006);
    gain.gain.exponentialRampToValueAtTime(.0001, t + 1.9 / Math.sqrt(ratio));
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + 2);
  });
}
function ringBells(gift) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    // melodía tradicional (dominio público) + brillo de cascabeles
    [[1318.5,0],[1318.5,.22],[1318.5,.44],[1318.5,1],[1318.5,1.22],[1318.5,1.44],[1318.5,2],[1568,2.22],[1046.5,2.54],[1174.7,2.76],[1318.5,3]]
      .forEach(([f, t]) => bellTone(f, t));
    for (let i = 0; i < 9; i++) bellTone(2800 + Math.random() * 1400, Math.random() * 3.4, .035);
  } catch (error) { console.warn("No se pudo reproducir el sonido.", error); }
  if (reduceMotion) return;
  const r = gift.getBoundingClientRect();
  ["♪", "♫", "♪", "♬", "♪", "♫"].forEach((note, i) => {
    const el = document.createElement("span");
    el.className = "note-float"; el.textContent = note;
    el.style.left = `${r.left + r.width / 2 + (Math.random() * 60 - 30)}px`;
    el.style.top = `${r.top}px`;
    el.style.animationDelay = `${i * .45}s`;
    document.body.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  });
}

// ---------- Regalo dorado: pequeña nevada ----------
function snowBurst() {
  if (burstTimer) window.clearInterval(burstTimer);
  let count = 0;
  burstTimer = window.setInterval(() => {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = Math.random() > .4 ? "•" : "❄";
    flake.style.left = `${Math.random() * 100}vw`;
    flake.style.fontSize = `${8 + Math.random() * 11}px`;
    flake.style.setProperty("--drift", `${-50 + Math.random() * 100}px`);
    flake.style.animationDuration = `${5 + Math.random() * 4}s`;
    snowLayer.appendChild(flake);
    window.setTimeout(() => flake.remove(), 9500);
    if (++count > 130) { window.clearInterval(burstTimer); burstTimer = null; }
  }, 45);
}

// ---------- Ventana: Santa cruza el cielo ----------
const roomWindow = document.getElementById("roomWindow");
let santaBusy = false;
function flySanta() {
  if (santaBusy) return;
  santaBusy = true;
  roomWindow.classList.add("hint-off", "santa-flying");
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    for (let i = 0; i < 10; i++) bellTone(2200 + Math.random() * 1800, 1 + Math.random() * 5, .04);
  } catch (error) { /* sin audio, la animación continúa */ }
  window.setTimeout(() => { roomWindow.classList.remove("santa-flying"); santaBusy = false; }, 7800);
}
roomWindow.addEventListener("click", flySanta);
roomWindow.addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") { event.preventDefault(); flySanta(); }
});

// ---------- Carta: se escribe sola ----------
const letterEls = [...document.querySelectorAll("#letterScene [data-write]")];
const letterActions = document.querySelector(".letter-actions");
let letterRun = 0;
letterEls.forEach(el => { el.dataset.full = el.textContent.trim(); });

function prepLetter() {
  letterEls.forEach(el => {
    const full = el.dataset.full;
    el.innerHTML = '<span class="sr-only"></span><span aria-hidden="true"><span class="ink-done"></span><span class="ink-rest"></span></span>';
    el.querySelector(".sr-only").textContent = full;
    el.querySelector(".ink-rest").textContent = full;
  });
  letterActions.classList.remove("done");
}
function finishLetter() {
  letterRun++;
  letterEls.forEach(el => {
    el.querySelector(".ink-done").textContent = el.dataset.full;
    el.querySelector(".ink-rest").textContent = "";
  });
  letterActions.classList.add("done");
}
async function writeLetter() {
  const run = ++letterRun;
  prepLetter();
  if (reduceMotion) return finishLetter();
  await wait(800);
  for (const el of letterEls) {
    const full = el.dataset.full;
    const done = el.querySelector(".ink-done"), rest = el.querySelector(".ink-rest");
    for (let i = 0; i < full.length; i++) {
      if (run !== letterRun) return;
      const ch = document.createElement("span");
      ch.className = "ink"; ch.textContent = full[i];
      done.appendChild(ch); moveQuill(ch);
      rest.textContent = full.slice(i + 1);
      const c = full[i];
      await wait(/[.!?]/.test(c) ? 420 : /[,;:]/.test(c) ? 200 : c === " " ? 30 : 18 + Math.random() * 24);
    }
    await wait(400);
  }
  if (run === letterRun) letterActions.classList.add("done");
}
document.getElementById("letterSkip").addEventListener("click", finishLetter);


// ---------- Chispas (reutilizable) ----------
function sparkBurst(x, y, n = 18) {
  if (reduceMotion) return;
  const colors = ["#ffe08a", "#ff8f8f", "#9fe3c0", "#fff3c9", "#8bd5ff"];
  for (let i = 0; i < n; i++) {
    const p = document.createElement("span");
    const a = (Math.PI * 2 * i) / n + Math.random() * .4, d = 50 + Math.random() * 70;
    p.className = "spark-p";
    p.style.left = `${x}px`; p.style.top = `${y}px`;
    p.style.setProperty("--dx", `${Math.cos(a) * d}px`); p.style.setProperty("--dy", `${Math.sin(a) * d}px`);
    p.style.setProperty("--c", colors[i % colors.length]);
    document.body.appendChild(p);
    p.addEventListener("animationend", () => p.remove());
  }
}
const centerOf = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

// ---------- Carta: sello de cera, pluma y firma ----------
const letterWrap = document.getElementById("letterWrap");
const quill = document.getElementById("quill");
const waxSeal = document.getElementById("waxSeal");
const nameInput = document.getElementById("nameInput");
const signRow = document.getElementById("signRow");
const signedName = document.getElementById("signedName");
let userName = "";
function sealLetter() {
  letterRun++;
  prepLetter();
  quill.style.opacity = 0;
  signRow.classList.remove("signed"); signedName.textContent = ""; signedName.classList.remove("show");
  letterWrap.classList.remove("cracking"); letterWrap.classList.add("sealed");
}
waxSeal.addEventListener("click", () => {
  if (letterWrap.classList.contains("cracking")) return;
  letterWrap.classList.add("cracking");
  const [x, y] = centerOf(waxSeal); sparkBurst(x, y, 14);
  window.setTimeout(() => { letterWrap.classList.remove("sealed", "cracking"); writeLetter(); }, 650);
});
function moveQuill(ch) {
  const w = letterWrap.getBoundingClientRect(), r = ch.getBoundingClientRect();
  quill.style.left = `${r.right - w.left}px`; quill.style.top = `${r.bottom - w.top}px`;
  quill.style.opacity = 1;
}
function signLetter() {
  const v = nameInput.value.trim();
  if (!v) { nameInput.focus(); return; }
  userName = v;
  signedName.textContent = `— ${v}`;
  signedName.classList.add("show");
  signRow.classList.add("signed");
}
document.getElementById("signBtn").addEventListener("click", signLetter);
nameInput.addEventListener("keydown", e => { if (e.key === "Enter") signLetter(); });

// ---------- Árbol: cada persona comparte un deseo ----------
const wishesList = [
  ["Marta", "Que nunca falte una mesa grande, llena de amor y con sitio para uno más."],
  ["Mario", "Que esta Navidad esté llena de sorpresas, risas y momentos mágicos."],
  ["Brian", "Que ninguna luz navideña deje de iluminar el camino de quien busca volver a casa."],
  ["Karen", "Que Santa traiga mucha felicidad y que nunca se olvide de mis amigos."],
  ["Juan", "Quiero una Navidad llena de juegos, risas y momentos inolvidables con mis amigos."],
  ["Monse", "Que los regalos más bonitos no vengan envueltos, sino que sean momentos para recordar."],
  ["Rosendo", "Que nunca falten motivos para tener esperanza y compartir una sonrisa."],
  ["Perla", "¡Este regalo es para ti! Pero no lo abras todavía."],
  ["Lucero", "Que la magia de la Navidad nos mantenga unidos y que el nuevo año nos regale mil motivos para sonreír."],
  ["Hugo", "Que el mejor regalo sea seguir compartiendo momentos con las personas que queremos."]
];
const winterScene = document.getElementById("winterScene");
const winterTree = winterScene.querySelector(".winter-tree");
const bubble = document.getElementById("wishBubble");
const listenProgress = document.getElementById("listenProgress");
const finaleBtn = document.getElementById("finaleButton");
const people = [...winterScene.querySelectorAll(".ppl")];
const heard = new Set();
let bubbleTimer;

function setProgress() {
  listenProgress.textContent = heard.size === people.length
    ? "Todos han compartido su deseo. Ya puedes encender la Navidad."
    : `Toca a las 10 personas del árbol para continuar · ${heard.size}/${people.length}`;
}
function showWish(i) {
  const [who, text] = wishesList[i], el = people[i];
  bubble.replaceChildren();
  const b = document.createElement("b"); b.textContent = who;
  bubble.append(b, document.createTextNode(text));
  const s = winterScene.getBoundingClientRect(), r = el.getBoundingClientRect();
  const left = Math.min(Math.max(r.left + r.width / 2 - s.left, 120), s.width - 120);
  bubble.style.left = `${left}px`; bubble.style.top = `${r.top - s.top - 10}px`;
  bubble.classList.add("show");
  window.clearTimeout(bubbleTimer);
  bubbleTimer = window.setTimeout(() => bubble.classList.remove("show"), 5200);
  el.classList.add("heard");
  heard.add(i);
  setProgress();
  if (heard.size === people.length) {
    winterScene.classList.add("all-heard");
    finaleBtn.classList.add("ready"); finaleBtn.classList.remove("locked"); finaleBtn.setAttribute("aria-disabled", "false");
    const [x, y] = centerOf(winterScene.querySelector(".winter-star")); sparkBurst(x, y, 26);
  }
}
people.forEach((p, i) => {
  p.setAttribute("tabindex", "0"); p.setAttribute("role", "button");
  p.setAttribute("aria-label", `Escuchar el deseo de ${wishesList[i][0]}`);
  p.addEventListener("click", () => showWish(i));
  p.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showWish(i); } });
});
winterTree.setAttribute("tabindex", "0"); winterTree.setAttribute("role", "button");
winterTree.setAttribute("aria-label", "Encender las luces del árbol");
function toggleTree() {
  winterTree.classList.toggle("lit");
  const [x, y] = centerOf(winterScene.querySelector(".winter-star")); sparkBurst(x, y, 16);
}
winterTree.addEventListener("click", onTreeTap);
winterTree.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTreeTap(); } });
function resetWinter() {
  heard.clear(); setProgress();
  people.forEach(p => p.classList.remove("heard"));
  bubble.classList.remove("show"); winterScene.classList.remove("all-heard"); winterTree.classList.remove("lit");
  resetHeist();
  finaleBtn.classList.remove("ready"); finaleBtn.classList.add("locked"); finaleBtn.setAttribute("aria-disabled", "true");
}

// ---------- Final: nombre, cuenta atrás y deseo a las estrellas ----------
const skyWishes = document.getElementById("skyWishes");
const wishInput = document.getElementById("wishInput");
function christmasLine() {
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((new Date(now.getFullYear(), 11, 25) - today) / 864e5);
  if (now.getMonth() === 11 && now.getDate() === 24) return "Hoy es Nochebuena.";
  if (now.getMonth() === 11 && now.getDate() === 25) return "Hoy es Navidad. Disfrútala.";
  if (days > 0) return days === 1 ? "Falta 1 día para Navidad." : `Faltan ${days} días para Navidad.`;
  return "La magia de la Navidad sigue en el aire.";
}
function prepFinale() {
  document.getElementById("finaleName").textContent = userName ? `para ${userName}` : "";
  document.getElementById("countdown").textContent = christmasLine();
  [[.25, .3], [.7, .25], [.5, .5]].forEach(([fx, fy], i) =>
    window.setTimeout(() => sparkBurst(innerWidth * fx, innerHeight * fy, 24), 500 + i * 650));
}
function sendWish() {
  const text = wishInput.value.trim();
  if (!text) { wishInput.focus(); return; }
  wishInput.value = "";
  let [x, y] = centerOf(wishInput);
  x = Math.min(Math.max(x, innerWidth * .43), innerWidth * .57);
  const lantern = document.createElement("span");
  lantern.className = "wish-lantern"; lantern.textContent = text;
  lantern.style.left = `${x}px`; lantern.style.top = `${y}px`;
  document.body.appendChild(lantern);
  lantern.addEventListener("animationend", () => {
    lantern.remove();
    const slot = (skyCount * 5) % 14, old = skyWishes.querySelector(`[data-slot="${slot}"]`);
    if (old) old.remove();
    const star = document.createElement("button");
    star.type = "button"; star.className = "sky-star"; star.textContent = "✦";
    star.dataset.wish = text; star.dataset.slot = slot;
    star.setAttribute("aria-label", `Deseo: ${text}`);
    star.style.left = `${6 + slot * (88 / 13)}%`; star.style.top = `${9 + (skyCount % 3) * 4}%`;
    skyCount++;
    star.addEventListener("click", () => showSkyTip(star));
    star.addEventListener("mouseenter", () => showSkyTip(star));
    skyWishes.appendChild(star);
    sparkBurst(star.getBoundingClientRect().left, star.getBoundingClientRect().top, 10);
  });
}
document.getElementById("wishBtn").addEventListener("click", sendWish);
wishInput.addEventListener("keydown", e => { if (e.key === "Enter") sendWish(); });
const finaleStar = document.querySelector(".finale-star");
finaleStar.style.cursor = "pointer";
finaleStar.addEventListener("click", () => { const [x, y] = centerOf(finaleStar); sparkBurst(x, y, 24); });


// ---------- Esfera de nieve: agitar ----------
const snowGlobe = document.getElementById("snowGlobe");
const globeBody = snowGlobe.querySelector(".globe-body");
const globeSnow = snowGlobe.querySelector(".globe-snow");
snowGlobe.addEventListener("click", () => {
  globeBody.classList.remove("shake"); void globeBody.offsetWidth; globeBody.classList.add("shake");
  for (let i = 0; i < 46; i++) {
    const f = document.createElement("i");
    f.className = "flurry";
    f.style.left = `${Math.random() * 100}%`; f.style.top = `${Math.random() * 55}%`;
    f.style.setProperty("--x", `${-40 + Math.random() * 80}px`);
    f.style.setProperty("--s", `${2 + Math.random() * 3}px`);
    f.style.animationDuration = `${2.5 + Math.random() * 3}s`;
    f.style.animationDelay = `${Math.random() * .5}s`;
    globeSnow.appendChild(f);
    f.addEventListener("animationend", () => f.remove());
  }
  try { [3136, 3520, 4186].forEach((fr, i) => bellTone(fr, i * .12, .03)); } catch (error) { /* sin audio */ }
});


// ---------- Deseos-estrella: globo siempre dentro de la pantalla ----------
let skyCount = 0, skyTipTimer;
const skyTip = document.createElement("div");
skyTip.className = "sky-tip"; skyTip.setAttribute("role", "status");
document.body.appendChild(skyTip);
function showSkyTip(star) {
  skyTip.textContent = star.dataset.wish;
  skyTip.classList.add("show");
  const r = star.getBoundingClientRect(), m = 12;
  const left = Math.max(m, Math.min(r.left + r.width / 2 - skyTip.offsetWidth / 2, innerWidth - skyTip.offsetWidth - m));
  skyTip.style.left = `${left}px`; skyTip.style.top = `${r.bottom + 10}px`;
  window.clearTimeout(skyTipTimer);
  skyTipTimer = window.setTimeout(() => skyTip.classList.remove("show"), 4500);
}


// ---------- Candado: hay que escuchar a las 10 personas ----------
function nudgeLocked() {
  listenProgress.classList.remove("nudge"); void listenProgress.offsetWidth; listenProgress.classList.add("nudge");
  people.forEach((p, i) => { if (!heard.has(i)) p.classList.add("pending"); });
  window.setTimeout(() => people.forEach(p => p.classList.remove("pending")), 1800);
}

// ---------- Sorpresa: tocar el árbol 3 veces seguidas ----------
const thief = document.getElementById("thief");
const heistToast = document.getElementById("heistToast");
let treeTaps = 0, lastTreeTap = 0, heistBusy = false, heistStage = 0, stolenGift = null, toastTimer;
function onTreeTap() {
  const now = performance.now();
  treeTaps = now - lastTreeTap < 900 ? treeTaps + 1 : 1;
  lastTreeTap = now;
  if (treeTaps >= 3) { treeTaps = 0; heist(); return; }
  toggleTree();
}
function sayToast(text) {
  heistToast.textContent = text; heistToast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => heistToast.classList.remove("show"), 3800);
}
function resetHeist() {
  winterScene.querySelectorAll(".tgift").forEach(g => g.classList.remove("stolen"));
  thief.className = "thief"; heistBusy = false; heistStage = 0; stolenGift = null;
  heistToast.classList.remove("show");
}
function setBubble(text) { thief.querySelector(".thief-bubble").textContent = text; }
function setHeld(gift) {
  const fill = gift.querySelector("rect")?.getAttribute("fill");
  if (fill) thief.querySelector(".held rect")?.setAttribute("fill", fill);
}
// Primer triple toque: roba un regalo. Segundo: vuelve vestido de Santa y lo devuelve.
async function heist() {
  if (heistBusy) return;
  heistBusy = true;
  // Roba un regalo por cada triple toque; cuando ya no queda ninguno, vuelve vestido de Santa y los devuelve todos.
  const remaining = [...winterScene.querySelectorAll(".tgift:not(.stolen)")];
  const stealing = remaining.length > 0;
  const gifts = stealing ? remaining : [...winterScene.querySelectorAll(".tgift.stolen")];
  const gift = stealing ? gifts[Math.floor(Math.random() * gifts.length)] : gifts[Math.floor(gifts.length / 2)];
  if (reduceMotion) {
    if (stealing) { gift.classList.add("stolen"); sayToast(heistMessage(true)); }
    else { gifts.forEach(g => g.classList.remove("stolen")); sayToast(heistMessage(false)); }
    heistBusy = false; return;
  }
  const s = winterScene.getBoundingClientRect(), gr = gift.getBoundingClientRect();
  const W = thief.offsetWidth, target = gr.left + gr.width / 2 - s.left - .114 * W - 6;
  thief.className = stealing ? "thief on" : "thief on santa holding";
  if (!stealing) { setHeld(gift); setBubble("¡Ho, ho, ho! ¡Feliz Navidad!"); } else setBubble("¡Ji, ji, ji!");
  thief.style.setProperty("--dur", "0s"); thief.style.setProperty("--x", `${s.width + 30}px`);
  void thief.offsetWidth;
  thief.style.setProperty("--dur", "2.4s"); thief.style.setProperty("--x", `${target}px`); thief.classList.add("walking");
  await wait(2500); thief.classList.remove("walking");
  await wait(450);
  const r = gift.getBoundingClientRect();
  if (stealing) {
    setHeld(gift); gift.classList.add("stolen"); thief.classList.add("holding", "speak");
    sparkBurst(r.left + r.width / 2, r.top, 12);
  } else {
    gifts.forEach(g => g.classList.remove("stolen")); thief.classList.remove("holding"); thief.classList.add("speak");
    gifts.forEach(g => { const b = g.getBoundingClientRect(); sparkBurst(b.left + b.width / 2, b.top, 12); });
  }
  await wait(stealing ? 1700 : 2200);
  thief.classList.remove("speak"); thief.classList.add("flip", "walking");
  thief.style.setProperty("--dur", "1.5s"); thief.style.setProperty("--x", `${s.width + 40}px`);
  await wait(1600);
  thief.className = "thief"; heistBusy = false;
  sayToast(heistMessage(stealing));
}
function heistMessage(stealing) {
  if (!stealing) return "¡Con el corazón tres veces más grande, el Grinch regresó vestido de Santa para devolver cada uno de los regalos!";
  const left = winterScene.querySelectorAll(".tgift:not(.stolen)").length;
  return left ? `¡el gruñón del Grinch se llevó un regalo! Quedan ${left}.` : "¡Se llevó el último regalo! Ya no queda ninguno bajo el árbol…";
}


// ---------- Mensaje del 25 de diciembre ----------
// Se muestra una vez al día el 25 de diciembre. Para verlo antes: agrega ?navidad=1 al enlace.
const xmas = document.getElementById("xmasGreeting");
const xmasClose = document.getElementById("xmasClose");
let xmasTrigger = null;
const isChristmasDay = (d = new Date()) => d.getMonth() === 11 && d.getDate() === 25;
function openXmas(force = false) {
  if (xmas.classList.contains("open")) return;
  const key = `navidad-${new Date().getFullYear()}`;
  try { if (!force && localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch (error) { /* sin almacenamiento */ }
  xmasTrigger = document.activeElement;
  xmas.classList.add("open"); xmas.setAttribute("aria-hidden", "false");
  xmasClose.focus();
  window.setTimeout(() => { sparkBurst(innerWidth * .3, innerHeight * .35, 22); sparkBurst(innerWidth * .7, innerHeight * .3, 22); }, 500);
}
function closeXmas() {
  xmas.classList.remove("open"); xmas.setAttribute("aria-hidden", "true");
  xmasTrigger?.focus?.();
}
xmasClose.addEventListener("click", closeXmas);
document.getElementById("xmasOk").addEventListener("click", closeXmas);
xmas.addEventListener("click", event => { if (event.target === xmas) closeXmas(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && xmas.classList.contains("open")) closeXmas(); });
function scheduleXmas() {
  const now = new Date();
  if (new URLSearchParams(location.search).has("navidad")) { window.setTimeout(() => openXmas(true), 700); return; }
  if (isChristmasDay(now)) { window.setTimeout(() => openXmas(), 900); return; }
  // Si la página está abierta en Nochebuena, el mensaje aparece al llegar la medianoche.
  if (now.getMonth() === 11 && now.getDate() === 24) {
    const midnight = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
    window.setTimeout(() => openXmas(), midnight - now + 500);
  }
}
scheduleXmas();
