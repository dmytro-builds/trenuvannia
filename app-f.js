(function(){
"use strict";
const GIRL = !!globalThis.ZT_GIRL;
const $ = (s, r) => (r || document).querySelector(s);
const RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const main = $("#main"), DAY = 864e5;
const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num = v => { if (v === "" || v == null) return null; const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
const fmt = n => n == null ? "" : (Math.round(n * 100) / 100).toString().replace(".", ",");
const mmss = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const dateStr = ms => new Date(ms).toLocaleDateString("uk-UA", {day:"2-digit", month:"2-digit"});
const dateLong = ms => new Date(ms).toLocaleDateString("uk-UA", {weekday:"short", day:"numeric", month:"long"});
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };
const S = {db:null, noDb:false, program:null, videos:{}, sessions:[], weight:{}, settings:{goal:2, sound:true}, ldP:false, ldS:false, slow:false,
  view:"today", work:null, inW:false, wmode:"focus", cur:null, rest:null, D:null, rev:0, prShown:{}, audio:null, chartEx:null, rd:null, confirmFn:null, wake:null, prefs:{}, notes:{}, recov:{}, health:null, feedback:[], fb:{kind:"idea", topic:"program", text:""}, pick:null, pickG:null, askFeel:null, pend:null, saveErr:"", lastSave:0};
try { const m = localStorage.getItem("tr2-wmode"); if (m === "list" || m === "focus") S.wmode = m; } catch(e){}
const P = () => S.program;
const MODE = m => (P() && P().modes && P().modes[m]) || {name: m === "S" ? "Силовий день" : "Об'ємний день", short: m === "S" ? "Сила" : "Об'єм"};
const VARIANT = {
  full:{name:"Повне", note:"Усі блоки й підходи за планом."},
  light:{name:"Легше", note:"Ваги приблизно на 10% менші, на підхід менше."},
  short:{name:"Коротке", note:"Лише дві перші вправи."},
  adapt:{name:"За відновленням", note:"Втомлені м'язи отримують менше, свіжі повну роботу."}
};
const MG = {legs:"Ноги", chest:"Груди", back:"Спина", shoulders:"Плечі", arms:"Руки", abs:"Прес"};

const restTxt = r => r >= 60 ? mmss(r) + " хв" : r + " с";
/* =================== icons =================== */
const ICON = {
  flag:"M6 21V4m0 1h11l-2.5 4L17 13H6", flame:"M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2.2-4.6.3 1.6 1 2.4 2 2.8C11 8.5 11 5.5 12 3z",
  target:"M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zm0 4a5 5 0 1 0 0 10a5 5 0 0 0 0-10zm0 4a1 1 0 1 0 0 2a1 1 0 0 0 0-2z", bolt:"M13 3L5 13h6l-1 8 8-10h-6z",
  loop:"M4 12a8 8 0 0 1 13.7-5.7L20 8m0-4v4h-4M20 12a8 8 0 0 1-13.7 5.7L4 16m0 4v-4h4", back:"M9 6L4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3",
  trophy:"M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4m8-4h3a3 3 0 0 1-3 4M12 13v4m-4 3h8m-6-3h4", bar:"M3 12h18M6 8v8M18 8v8M3.5 10v4M20.5 10v4",
  weight:"M9 8a3 3 0 1 1 6 0M6.5 21h11l1-8.5a6.6 6.6 0 0 0-13 0z", layers:"M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4",
  leg:"M9 3h5v8l3 6v3h-7l-1-9z", abs:"M8 4h8v16H8zM12 4v16M8 9.3h8M8 14.6h8", clock:"M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7v5l3 2",
  heart:"M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z", check:"M5 12.5l4.5 4.5L19 7.5",
  yin:"M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 3a4.5 4.5 0 0 1 0 9a4.5 4.5 0 0 0 0 9",
  sun:"M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19",
  moon:"M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z", star:"M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z",
  watch:"M8 7h8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM9 7l.7-4h4.6L15 7M9 17l.7 4h4.6l.7-4M12 10v2.5l1.5 1",
  scale:"M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 9a4 4 0 0 1 8 0M12 9l1.5-2", gauge:"M4 16a8 8 0 1 1 16 0M12 16l4-5",
  pen:"M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
  swap:"M4 8h13l-3-3M20 16H7l3 3", chat:"M5 5h14v10H10l-5 4z", gift:"M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-4 0M12 7c2-4 6-3 4 0",
  grip:"M8 12V6a1.5 1.5 0 0 1 3 0v5V5a1.5 1.5 0 0 1 3 0v6V7a1.5 1.5 0 0 1 3 0v7a6 6 0 0 1-6 6c-3 0-4.5-2-6-5",
  pyramid:"M12 4l9 16H3zM7.5 12h9", cal:"M5 6h14v14H5zM5 10h14M9 4v4M15 4v4", book:"M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 4v12",
  arm:"M5 15c0-5 2-7 4-9l2.5 2-1.5 3.5c4-1 8 .5 8 4.5 0 3-3 4-6.5 4S5 19 5 15z", body:"M12 3a2 2 0 1 0 0 4a2 2 0 0 0 0-4zM6 10h12M12 10v5l-3 6m3-6l3 6", ear:"M8 14a5 5 0 1 1 9-3c0 3-3 3.5-3 6a2.5 2.5 0 0 1-5 0M11 11a2 2 0 0 1 3-1"
};
const icon = (n, cls) => `<svg class="${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n] || ""}"/></svg>`;
function ring(p, size, sw, col, id){
  const r = (size - sw) / 2, c = 2 * Math.PI * r, h = size / 2;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${h}" cy="${h}" r="${r}" fill="none" style="stroke:var(--s3)" stroke-width="${sw}"/><circle ${id ? `id="${id}" data-c="${c.toFixed(1)}"` : ""} cx="${h}" cy="${h}" r="${r}" fill="none" style="stroke:${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - Math.max(0, Math.min(1, p)))).toFixed(1)}" transform="rotate(-90 ${h} ${h})"/></svg>`;
}

const FIG = {"squat":{"mg":"legs","step":2.5,"bar":20},"hacksquat":{"mg":"legs","step":5,"bar":null},"captain":{"mg":"abs","step":1,"bar":null},"smithsquat":{"mg":"legs","step":2.5,"bar":null},"goblet":{"mg":"legs","step":2,"bar":null},"deadlift":{"mg":"back","step":2.5,"bar":20},"rdl":{"mg":"legs","step":2.5,"bar":20},"lunge":{"mg":"legs","step":1,"bar":null},"bulgarian":{"mg":"legs","step":1,"bar":null},"legpress":{"mg":"legs","step":5,"bar":null},"legext":{"mg":"legs","step":5,"bar":null},"legcurl":{"mg":"legs","step":5,"bar":null},"hipthrust":{"mg":"legs","step":2.5,"bar":20},"hyperext":{"mg":"legs","step":5,"bar":null},"calf":{"mg":"legs","step":5,"bar":null},"seatedcalf":{"mg":"legs","step":5,"bar":null},"bench":{"mg":"chest","step":2.5,"bar":20},"dbbench":{"mg":"chest","step":1,"bar":null},"inclinedb":{"mg":"chest","step":1,"bar":null},"pushup":{"mg":"chest","step":5,"bar":null},"cablefly":{"mg":"chest","step":2.5,"bar":null},"dbfly":{"mg":"chest","step":1,"bar":null},"pecdeck":{"mg":"chest","step":5,"bar":null},"latpd":{"mg":"back","step":5,"bar":null},"pullup":{"mg":"back","step":5,"bar":null},"row":{"mg":"back","step":5,"bar":null},"dbrow":{"mg":"back","step":1,"bar":null},"straightarm":{"mg":"back","step":2.5,"bar":null},"facepull":{"mg":"shoulders","step":2.5,"bar":null},"dbpress":{"mg":"shoulders","step":1,"bar":null},"lateral":{"mg":"shoulders","step":1,"bar":null},"reardelt":{"mg":"shoulders","step":1,"bar":null},"shrug":{"mg":"shoulders","step":1,"bar":null},"curl":{"mg":"arms","step":1,"bar":null},"hammer":{"mg":"arms","step":1,"bar":null},"barcurl":{"mg":"arms","step":2.5,"bar":null},"cablecurl":{"mg":"arms","step":2.5,"bar":null},"pushdown":{"mg":"arms","step":2.5,"bar":null},"overheadext":{"mg":"arms","step":1,"bar":null},"skull":{"mg":"arms","step":2.5,"bar":null},"benchdip":{"mg":"arms","step":5,"bar":null},"farmer":{"mg":"arms","step":1,"bar":null},"deadhang":{"mg":"arms","step":1,"bar":null},"wristcurl":{"mg":"arms","step":2.5,"bar":null},"hanglegs":{"mg":"abs","step":1,"bar":null},"legraise":{"mg":"abs","step":1,"bar":null},"scissors":{"mg":"abs","step":1,"bar":null},"crunch":{"mg":"abs","step":2.5,"bar":null},"bicycle":{"mg":"abs","step":1,"bar":null},"russtwist":{"mg":"abs","step":2.5,"bar":null},"climber":{"mg":"abs","step":1,"bar":null},"plank":{"mg":"abs","step":1,"bar":null},"sideplank":{"mg":"abs","step":1,"bar":null},"cablecrunch":{"mg":"abs","step":5,"bar":null},"abwheel":{"mg":"abs","step":1,"bar":null},"woodchop":{"mg":"abs","step":2.5,"bar":null},"preacher":{"mg":"arms","step":2.5,"bar":null},"machinecurl":{"mg":"arms","step":5,"bar":null},"inclinecurl":{"mg":"arms","step":2,"bar":null},"concentration":{"mg":"arms","step":2,"bar":null},"bayesian":{"mg":"arms","step":2.5,"bar":null},"ropehammer":{"mg":"arms","step":2.5,"bar":null},"barpushdown":{"mg":"arms","step":2.5,"bar":null},"cableoverhead":{"mg":"arms","step":2.5,"bar":null},"kickback":{"mg":"arms","step":1,"bar":null},"closebench":{"mg":"arms","step":2.5,"bar":20},"dips":{"mg":"arms","step":5,"bar":null},"trimachine":{"mg":"arms","step":5,"bar":null},"reversecurl":{"mg":"arms","step":2.5,"bar":null},"revwristcurl":{"mg":"arms","step":2.5,"bar":null},"platepinch":{"mg":"arms","step":1,"bar":null},"machinecrunch":{"mg":"abs","step":5,"bar":null},"declinecrunch":{"mg":"abs","step":2.5,"bar":null},"revcrunch":{"mg":"abs","step":1,"bar":null},"deadbug":{"mg":"abs","step":1,"bar":null},"hollowhold":{"mg":"abs","step":1,"bar":null},"pallof":{"mg":"abs","step":2.5,"bar":null},"stepup":{"mg":"legs","step":1,"bar":null},"walklunge":{"mg":"legs","step":1,"bar":null},"splitsmith":{"mg":"legs","step":2.5,"bar":null},"frontsquat":{"mg":"legs","step":2.5,"bar":20},"sumo":{"mg":"legs","step":2,"bar":null},"adductor":{"mg":"legs","step":5,"bar":null},"machinebridge":{"mg":"legs","step":5,"bar":null},"cablekick":{"mg":"legs","step":2.5,"bar":null},"abductor":{"mg":"legs","step":5,"bar":null},"dbrdl":{"mg":"legs","step":2,"bar":null},"slrdl":{"mg":"legs","step":2,"bar":null},"goodmorning":{"mg":"legs","step":2.5,"bar":20},"kbswing":{"mg":"legs","step":4,"bar":null},"pullthrough":{"mg":"legs","step":2.5,"bar":null},"presscalf":{"mg":"legs","step":10,"bar":null},"smithcalf":{"mg":"legs","step":5,"bar":null},"singlecalf":{"mg":"legs","step":2,"bar":null},"inclinebench":{"mg":"chest","step":2.5,"bar":20},"chestpress":{"mg":"chest","step":5,"bar":null},"smithincline":{"mg":"chest","step":2.5,"bar":null},"lowfly":{"mg":"chest","step":2.5,"bar":null},"inclinefly":{"mg":"chest","step":1,"bar":null},"bbrow":{"mg":"back","step":2.5,"bar":20},"tbarrow":{"mg":"back","step":2.5,"bar":null},"chestrow":{"mg":"back","step":5,"bar":null},"closelat":{"mg":"back","step":5,"bar":null},"invrow":{"mg":"back","step":1,"bar":null},"dbpullover":{"mg":"back","step":2,"bar":null},"cablelateral":{"mg":"shoulders","step":1.25,"bar":null},"revpec":{"mg":"shoulders","step":5,"bar":null},"frontraise":{"mg":"shoulders","step":1,"bar":null},"uprightrow":{"mg":"shoulders","step":2.5,"bar":null},"ytraise":{"mg":"shoulders","step":1,"bar":null},"cablereardelt":{"mg":"shoulders","step":1.25,"bar":null}};
/* =================== effects =================== */
function confetti(){
  if (RM) return;
  const cv = $("#fx"), ctx = cv.getContext("2d"), w = cv.width = innerWidth, h = cv.height = innerHeight; cv.hidden = false;
  const cols = ["#FF5A2B", "#FFC043", "#29D3F0", "#3DDC8A", "#F3F5FA"];
  const ps = Array.from({length:90}, () => ({x:w / 2 + (Math.random() - .5) * 80, y:h * .6, vx:(Math.random() - .5) * 9, vy:-(Math.random() * 10 + 6), s:Math.random() * 6 + 4, r:Math.random() * 6, vr:(Math.random() - .5) * .3, c:cols[Math.floor(Math.random() * cols.length)]}));
  const t0 = performance.now();
  (function fr(t){
    const el = t - t0; ctx.clearRect(0, 0, w, h);
    ps.forEach(p => { p.vy += .32; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, 1 - el / 1800); ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
    if (el < 1800) requestAnimationFrame(fr); else { ctx.clearRect(0, 0, w, h); cv.hidden = true; }
  })(t0);
}
function beep(){
  if (!S.settings.sound || !S.audio) return;
  try { const ctx = S.audio, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.25, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6); o.start(); o.stop(ctx.currentTime + 0.6); } catch(e){}
}
const buzz = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch(e){} };
async function wakeOn(){ try { if (navigator.wakeLock && !S.wake) { S.wake = await navigator.wakeLock.request("screen"); S.wake.addEventListener("release", () => { S.wake = null; }); } } catch(e){ S.wake = null; } }
function wakeOff(){ try { if (S.wake) S.wake.release(); } catch(e){} S.wake = null; }
document.addEventListener("visibilitychange", () => { if (document.hidden && document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && S.work && S.inW && S.work.status === "active") wakeOn(); });
let toastT = null;
function toast(msg, gold){ const t = $("#toast"); t.textContent = msg; t.className = "toast" + (gold ? " gold" : ""); t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600); }
function openSheet(html){
  const el = $("#sheet");
  el.innerHTML = `<div class="sheet-bg" data-act="closesheet"></div><div class="sheet" role="dialog" aria-modal="true"><button class="x" data-act="closesheet" type="button" aria-label="Закрити">✕</button>${html}</div>`;
  el.hidden = false; watchFigs();
}
function closeSheet(){ const el = $("#sheet"); el.innerHTML = ""; el.hidden = true; S.rd = null; S.confirmFn = null; S.pad = null; S.pick = null; S.know = false; watchFigs(); tourMaybe(); }
function confirmBox(msg, okLabel, fn){ const m = String(msg).match(/^(.+?[?.])\s+(.+)$/), head = m ? m[1] : msg, rest = m ? m[2] : ""; S.confirmFn = fn; openSheet(`<h3>${esc(head)}</h3>${rest ? `<p>${esc(rest)}</p>` : ""}<div class="row"><button class="btn danger" data-act="cok" type="button">${esc(okLabel)}</button><button class="btn" data-act="closesheet" type="button">Залишити</button></div>`); S.confirmFn = fn; }
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !S.tour && !$("#sheet").hidden) closeSheet(); });

/* =================== routing & data =================== */
function route(){
  let h = (location.hash || "").replace("#", ""); if (h === "history") h = "progress";
  const v = ["today", "plan", "progress", "awards", "data", "build"].includes(h) ? h : "today", changed = v !== S.view;
  S.view = v; render();
  if (changed && !RM){ main.classList.add("enter"); setTimeout(() => main.classList.remove("enter"), 450); scrollTo(0, 0); }
}
window.addEventListener("hashchange", route);
async function init(){
  route();
  const slowT = setTimeout(() => { if (!S.ldP || !S.ldS){ S.slow = true; render(); } }, 10000);
  let db = null;
  try { db = await window.ZTStore.open(); } catch(e){ db = null; }
  if (!db){ clearTimeout(slowT); S.noDb = true; render(); return; }
  S.db = db;
  const ready = () => { if (S.ldP && S.ldS){ clearTimeout(slowT); S.slow = false; } };
  db.doc("profile/main").onSnapshot(s => { S.profile = s.exists ? s.data() : null; rebuildPlan(); S.ldP = true; ready(); softRender(); });
  db.doc("tune/main").onSnapshot(s => { S.tune = s.exists ? s.data() : null; rebuildPlan(); softRender(); });
  db.doc("overrides/videos").onSnapshot(s => { S.videos = s.exists ? Object.assign({}, s.data()) : {}; }, () => {});
  db.doc("metrics/weight").onSnapshot(s => { const d = s.exists ? s.data() : null; S.weight = Object.assign({}, (d && d.e) || {}); S.rev++; softRender(); }, () => {});
  db.doc("prefs/ex").onSnapshot(s => { S.prefs = s.exists ? Object.assign({}, s.data()) : {}; S.rev++; softRender(); }, () => {});
  db.doc("overrides/machines").onSnapshot(s => { S.mach = s.exists ? Object.assign({}, s.data()) : {}; S.rev++; softRender(); }, () => {});
  db.doc("overrides/own").onSnapshot(s => { S.own = (s.exists && s.data().defs) || {}; S.rev++; softRender(); }, () => {});
  db.doc("overrides/week").onSnapshot(s => { S.week = s.exists ? Object.assign({}, s.data()) : {}; S.rev++; softRender(); }, () => {});
  db.doc("brain/main").onSnapshot(s => { S.brain = s.exists ? Object.assign({}, s.data()) : {}; S.rev++; softRender(); }, () => {});
  db.doc("metrics/morning").onSnapshot(s => { const d = s.exists ? s.data() : null; S.morning = Object.assign({}, (d && d.e) || {}); S.rev++; softRender(); }, () => {});
  db.doc("metrics/habits").onSnapshot(s => { const d = s.exists ? s.data() : null; S.habits = Object.assign({}, (d && d.e) || {}); softRender(); }, () => {});
  db.doc("overrides/notes").onSnapshot(s => { S.notes = s.exists ? Object.assign({}, s.data()) : {}; }, () => {});
  db.doc("metrics/recovery").onSnapshot(s => { const d = s.exists ? s.data() : null; S.recov = Object.assign({}, (d && d.e) || {}); S.rev++; softRender(); }, () => {});
  db.doc("metrics/health").onSnapshot(s => { S.health = s.exists ? s.data() : null; softRender(); }, () => {});
  db.collection("reviews").limit(500).onSnapshot(q => { const m = {}; q.docs.forEach(d => { m[d.id] = Object.assign({}, d.data()); }); S.reviews = Object.assign(S.reviews || {}, m); S.rev++; softRender(); }, () => {});
  db.collection("activities").orderBy("t", "desc").limit(400).onSnapshot(q => { S.acts = q.docs.map(d => Object.assign({id:d.id}, d.data())); S.rev++; softRender(); }, () => {});
  db.collection("deep").limit(500).onSnapshot(q => { const m = {}; q.docs.forEach(d => { m[d.id] = Object.assign({}, d.data()); }); S.deep = m; S.rev++; softRender(); }, () => {});
  db.doc("settings/main").onSnapshot(s => { if (s.exists) S.settings = Object.assign({goal:2, sound:true}, s.data()); S.rev++; softRender(); }, () => {});
  db.collection("sessions").orderBy("startedAt", "desc").limit(400).onSnapshot(q => {
    S.sessions = q.docs.map(d => Object.assign({id:d.id}, d.data())); S.ldS = true; S.rev++; ready(); if (!S.pending){ const p = pendLoad(); if (p) S.pending = p; } restoreDraft(); adoptActive(); if (S.pending && !pendTimer && !pendBusy) pendFlush(); softRender();
  }, () => { S.ldS = true; ready(); softRender(); });
}
function softRender(){ if (S.work && S.inW && S.rendered) return; if (!$("#sheet").hidden && S.rendered) return; render(); }
let saveTimer = null, saving = false, dirty = false;
function backup(){ try { if (S.work) localStorage.setItem("tr2-draft", JSON.stringify(S.work)); } catch(e){} }
function clearBackup(){ try { localStorage.removeItem("tr2-draft"); } catch(e){} }
function pendLoad(){ try { return JSON.parse(localStorage.getItem("tr2-pending") || "null"); } catch(e){ return null; } }
function pendSet(b){ S.pending = b || null; try { if (b) localStorage.setItem("tr2-pending", JSON.stringify(b)); else localStorage.removeItem("tr2-pending"); } catch(e){} }
let pendTimer = null, pendBusy = false;
async function pendFlush(){
  clearTimeout(pendTimer); pendTimer = null;
  const b = S.pending; if (!b || !S.db || pendBusy) return;
  const inDb = S.sessions.find(x => x.id === b.id);
  if (inDb && inDb.status === "done" && (inDb.updatedAt || 0) >= (b.updatedAt || 0)){ pendSet(null); clearBackup(); softRender(); return; }
  pendBusy = true;
  try { await S.db.doc("sessions/" + b.id).set(b); upsertLocal(b); pendSet(null); clearBackup(); S.saveErr = ""; S.lastSave = Date.now(); toast("Тренування збережено"); render(); }
  catch(e){ S.saveErr = String((e && (e.code || e.message)) || "помилка").slice(0, 60); pendTimer = setTimeout(pendFlush, 8000 + Math.random() * 4000); softRender(); }
  finally { pendBusy = false; }
}
function restoreDraft(){
  if (S.work || S.restored) return; S.restored = true;
  let d = null; try { d = JSON.parse(localStorage.getItem("tr2-draft") || "null"); } catch(e){}
  if (!d || !d.id) return;
  const inDb = S.sessions.find(s => s.id === d.id);
  if (d.status === "done" && (!inDb || (d.updatedAt || 0) > (inDb.updatedAt || 0))){ pendSet(d); clearBackup(); pendFlush(); return; }
  if (!inDb || (d.updatedAt || 0) > (inDb.updatedAt || 0)){ S.work = d; S.inW = false; scheduleSave(); toast("Відновила незбережені записи"); if (d.status === "done") flushNow().then(() => { if (S.work === d && !S.inW){ upsertLocal(d); S.work = null; clearBackup(); render(); } }); }
  else clearBackup();
}
const saveLabel = () => ({pending:"зберігаю…", ok:"збережено", err:"Не збережено. Пробую ще раз", "":""}[S.saveState || ""] || "");
function setSave(st){ S.saveState = st; const el = $("#savest"); if (el){ el.className = "save" + (st === "pending" ? " pend" : "") + (st === "err" ? " err" : ""); el.textContent = saveLabel(); } }
function scheduleSave(){ if (!S.work) return; S.work.updatedAt = Date.now(); dirty = true; backup(); setSave("pending"); clearTimeout(saveTimer); saveTimer = setTimeout(flush, 700); }
async function flush(){
  if (saving || !dirty || !S.work || !S.db) return;
  saving = true; dirty = false;
  const body = JSON.parse(JSON.stringify(S.work));
  try { await S.db.doc("sessions/" + body.id).set(body); S.saveErr = ""; S.lastSave = Date.now(); setSave("ok"); }
  catch(e){ dirty = true; S.saveErr = String((e && (e.code || e.message)) || "помилка").slice(0, 60); setSave("err"); setTimeout(flush, 5000 + Math.random() * 2000); }
  finally { saving = false; if (dirty && S.saveState !== "err"){ clearTimeout(saveTimer); saveTimer = setTimeout(flush, 700); } }
}
async function flushNow(){ clearTimeout(saveTimer); for (let i = 0; i < 40 && saving; i++) await new Promise(r => setTimeout(r, 150)); if (dirty) await flush(); }
function upsertLocal(w){ const c = JSON.parse(JSON.stringify(w)), i = S.sessions.findIndex(s => s.id === c.id); if (i >= 0) S.sessions[i] = c; else S.sessions.unshift(c); S.sessions.sort((a, b) => b.startedAt - a.startedAt); S.rev++; }

/* =================== training logic =================== */
const GROUPS = ["legs", "chest", "back", "shoulders", "arms", "abs"];
const WK = w => isOwn(w) ? ownWK(w) : (P() && P().workouts && P().workouts[w]) || window.ZT_LIB.workouts[w] || window.ZT_LIB.girl[w] || {};
const wkName = w => WK(w).name || w;
const exOf = k => (P() && P().exercises && P().exercises[k]) || {name:k, presc:{}};
const presc = (e, m) => (e.presc || {})[m] || {sets:3, min:8, max:12};
const mgOf = k => exOf(k).mg || (FIG[k] && FIG[k].mg) || "other";
const stepOf = k => exOf(k).step || (FIG[k] && FIG[k].step) || 2.5;
const barOf = k => exOf(k).bar || (FIG[k] && FIG[k].bar) || 0;
const done = () => S.sessions.filter(s => s.status === "done" && !s.test);
const e1rm = (w, r) => w * (1 + Math.min(r, 12) / 30);
const isTime = e => e.kind === "time";
const hasW = e => e.kind === "weight" || !!e.wt;
const unitR = e => isTime(e) ? "с" : "повт.";
const schemeOf = (k, m) => { const e = exOf(k); return (e.scheme && e.scheme[m]) || null; };
const nSets = (k, m, ov) => { const sc = schemeOf(k, m); return sc ? sc.sets.length : (ov || presc(exOf(k), m).sets); };
const rng = p => p.min === p.max ? "" + p.min : p.min + "–" + p.max;
const tgtOf = (x, p) => x && x.t ? "" + x.t : rng(p);
function presTxt(e, m, ov){ const p = (e.presc || {})[m]; if (!p) return ""; const sc = e.scheme && e.scheme[m]; if (sc) return sc.name + " · " + sc.sets.length + " підх."; return (ov || p.sets) + " × " + rng(p) + (isTime(e) ? " с" : "") + (e.perSide ? " / бік" : ""); }
const setsTxt = (sets, e) => sets.map(x => (x.w ? fmt(x.w) + "×" : (e.kind === "weight" ? "?×" : "")) + fmt(x.r) + (isTime(e) ? "с" : "") + (x.pr ? "★" : "")).join(" · ");
function lastFor(key, mode, excludeId, strict){
  for (const s of done()){
    if (s.id === excludeId || (mode && s.m !== mode) || (strict && ((s.variant && s.variant !== "full") || s.back)) || !vrOk(s, key)) continue;
    const sets = ((s.ex && s.ex[key]) || []).filter(x => x.d && x.r != null);
    if (sets.length) return {s, sets};
  }
  return null;
}
function suggest0(key, m, excludeId){
  const r = suggest00(key, m, excludeId), a = ((P() && P().adj) || {})[key];
  if (a && a.w && !(r.last && r.last.s.startedAt > a.at) && !(r.other && r.other.s.startedAt > a.at)) return Object.assign({}, r, {adj:1, weight:a.w, text:"За розбором Claude сьогодні " + fmt(a.w) + " кг."});
  return r;
}
function suggest00(key, m, excludeId){
  const e = exOf(key), p = presc(e, m), u = isTime(e) ? " с" : "", stp = stepOf(key), rnd = v => Math.max(stp, Math.round(v / stp) * stp);
  const last = lastFor(key, m, excludeId, true) || lastFor(key, m, excludeId);
  if (!last){
    const other = lastFor(key, null, excludeId), s0 = hasW(e) && e.start ? e.start[m] : null;
    if (other){
      const ot = Math.max.apply(null, other.sets.map(x => x.w || 0)), wt = ot ? rnd(ot * (m === "V" ? .85 : 1.1)) : s0;
      return {last:null, other, weight:wt || null, text: wt ? "У цьому режимі вправи ще не було. Орієнтир за минулим результатом: " + fmt(wt) + " кг." : "У цьому режимі вправи ще не було. Лишай запас 2 повтори."};
    }
    return {last:null, other:null, weight:s0 || null, start:!!s0, text: s0 ? "Орієнтир для старту: " + fmt(s0) + " кг. Він приблизний. Постав фактичну вагу, і далі я рахуватиму від неї." : hasW(e) ? "Перший раз. Підбери вагу так, щоб на " + p.max + u + " лишався запас 2 повтори." : "Перший раз. Роби з власною вагою, лишай запас 2 повтори."};
  }
  const top = Math.max.apply(null, last.sets.map(x => x.w || 0)), inc = e.inc || 2.5, sc = last.sets.some(x => x.t);
  const hit = last.sets.length >= 2 && last.sets.every(x => (x.r || 0) >= (x.t || p.max)), miss = last.sets.some(x => (x.r || 0) < (x.t ? Math.max(1, x.t - 2) : p.min));
  const fs = last.sets.map(x => x.f).filter(Boolean), hard = fs.length > 0 && fs.filter(f => f === 3).length >= Math.ceil(last.sets.length / 2), easy = fs.length === last.sets.length && fs.every(f => f === 1);
  const up = top ? Math.round((top + inc) * 4) / 4 : null, same = top ? fmt(top) + " кг" : "так само", what = sc ? "Усю схему зроблено" : "Усі підходи на верхній межі";
  if (hit && hard) return {last, weight:top || null, text:what + ", але було важко. Закріпи " + same + " ще раз."};
  if (hit) return {last, weight:up, text: up ? what + ". Сьогодні " + (sc ? "вершина " : "") + fmt(up) + " кг." : what + ". Додай повторення або повільніше опускай."};
  if (!miss && easy && up) return {last, weight:up, text:"Минулого разу було легко. Спробуй " + fmt(up) + " кг."};
  if (miss && hard && top && !sc && top - inc >= (barOf(key) || stp)) return {last, weight:top - inc, text:"Було важко й нижче цілі. Сьогодні " + fmt(top - inc) + " кг, зате повний діапазон."};
  if (miss) return {last, weight:top || null, text:"Були підходи нижче цілі. Лишай " + same + " і добирай повтори."};
  return {last, weight:top || null, text:"Лишай " + same + " і додавай повтори" + (sc ? "." : " до " + p.max + u + ".")};
}
/* Which exercise a rotating slot gives next: the one done longest ago; liked ones come round sooner, excluded ones never */
const lastUse = k => { for (const s of done()) if (s.ex && s.ex[k] && s.ex[k].some(x => x.d)) return s.startedAt; return 0; };


function buildSets(k, m, variant, n, plain, f){
  const e = exOf(k), sg = suggest(k, m), stp = stepOf(k), sc = plain ? null : schemeOf(k, m), lo = barOf(k) || stp;
  let top = sg.weight; if (variant === "light" && top) top = Math.max(lo, Math.round(top * (f || .9) / stp) * stp);
  if (sc) return sc.sets.map(q => ({w: top ? Math.max(lo, Math.round(top * q.p / stp) * stp) : null, r:null, d:false, t:q.r}));
  return Array.from({length: n || presc(e, m).sets}, () => ({w:top, r:null, d:false}));
}

function tonnage(s){ let t = 0; for (const k in (s.ex || {})){ const e = exOf(k); if (e.kind !== "weight") continue; for (const x of s.ex[k]) if (x.d && x.w && x.r) t += x.w * x.r * (e.perSide ? 2 : 1); } return Math.round(t); }
function weekStart(ms){ const d = new Date(ms); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); }
const dayAdd = (ms, n) => { const d = new Date(ms); d.setDate(d.getDate() + n); d.setHours(0, 0, 0, 0); return d.getTime(); };
function setCount(s){ let n = 0, d = 0; for (const k in (s.ex || {})) for (const x of s.ex[k]){ n++; if (x.d) d++; } return {n, d}; }
const durMin = s => (s.watch && s.watch.dur) || (s.finishedAt ? Math.round((s.finishedAt - s.startedAt) / 60000) : 0);

function orderKeys(s){ const out = []; (s.blocks || []).forEach(b => b.items.forEach(k => { if (s.ex && s.ex[k] && !out.includes(k)) out.push(k); })); for (const k in (s.ex || {})) if (!out.includes(k)) out.push(k); return out; }
function stepsOf(w){
  const out = [], seen = {}; let bn = 0;
  (w.blocks || []).forEach(b => {
    const items = b.items.filter(k => w.ex[k] && w.ex[k].length && !seen[k]); if (!items.length) return;
    bn++; items.forEach(k => { seen[k] = 1; });
    const rounds = Math.max.apply(null, items.map(k => w.ex[k].length));
    for (let r = 0; r < rounds; r++){ const row = items.filter(k => w.ex[k][r]); row.forEach((k, j) => out.push({k, i:r, bn, b, rounds, multi:items.length > 1, last:j === row.length - 1, rest:b.rest || 90})); }
  });
  for (const k in w.ex){ if (!seen[k] && w.ex[k].length){ bn++; w.ex[k].forEach((x, i) => out.push({k, i, bn, b:{type:"Вправа", items:[k]}, rounds:w.ex[k].length, multi:false, last:true, rest:90})); } }
  return out;
}
/* Recovery estimate per muscle group: more sets and harder sets need more hours, poor sleep or high stress slow it down, and what the person reports today wins */
function recovery(){
  const hr = Math.floor(Date.now() / 3600000);
  if (S._rc && S._rcRev === S.rev && S._rcH === hr) return S._rc;
  const now = Date.now(), out = {}; GROUPS.forEach(g => { out[g] = {pct:100, left:0}; });
  for (const s of S.sessions){
    const t0 = s.finishedAt || s.startedAt, h = (now - t0) / 3600000; if (h > 120 || h < 0) continue;
    const load = {};
    for (const k in (s.ex || {})){
      const e = exOf(k), dn = s.ex[k].filter(x => x.d); if (!dn.length) continue;
      const v = dn.length * (e.base && s.m === "S" ? 1.3 : 1) + dn.filter(x => x.f === 3).length * .3, g = mgOf(k);
      load[g] = (load[g] || 0) + v; (e.mg2 || []).forEach(g2 => { load[g2] = (load[g2] || 0) + dn.length * .4; });
    }
    const r = s.readiness, slow = r && (+r.sleep === 2 || +r.stress === 2) ? 1.2 : 1;
    for (const g in load){ if (!out[g]) continue; const need = Math.min(84, 24 + load[g] * 4.5) * slow, pct = Math.min(100, Math.round(h / need * 100)); if (pct < out[g].pct) out[g] = {pct, left:Math.max(0, need - h), src:"після тренування «" + wkName(s.w) + "»"}; }
  }
  for (const a of (S.acts || [])){
    const h = (now - (a.t || 0)) / 3600000; if (h > 96 || h < -1) continue; const L = actLoad(a);
    for (const g in L){ if (!out[g]) continue; const need = needH(L[g]), pct = Math.min(100, Math.max(0, Math.round(Math.max(0, h) / need * 100))); if (pct < out[g].pct) out[g] = {pct, left:Math.max(0, need - Math.max(0, h)), src:"після " + (ACT[a.type] || ACT.other).g, act:1}; }
  }
  const td = (S.recov || {})[todayKey()] || {};
  for (const g in td){ if (!out[g]) continue; if (td[g] === 2) out[g] = {pct:Math.min(out[g].pct, 35), left:Math.max(out[g].left, 30), self:2}; else if (td[g] === 1) out[g] = {pct:Math.min(out[g].pct, 70), left:Math.max(out[g].left, 14), self:1}; else out[g] = {pct:100, left:0, self:0}; }
  S._rc = out; S._rcRev = S.rev; S._rcH = hr;
  return out;
}
function plates(w, bar){
  if (!bar || !w || w < bar) return "";
  let side = (w - bar) / 2; if (side < 0.01) return "Порожній гриф " + bar + " кг";
  const out = []; for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (side >= p - 1e-9){ out.push(fmt(p)); side -= p; }
  return "Гриф " + bar + " кг, на кожен бік: " + out.join(" + ");
}
function warmups(w, bar){ if (!bar || !w || w <= bar * 1.5) return ""; const r = x => Math.max(bar, Math.round(x / 2.5) * 2.5); return fmt(bar) + "×10 · " + fmt(r(w * .5)) + "×5 · " + fmt(r(w * .75)) + "×3"; }
const todayKey = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const weightList = () => Object.keys(S.weight).sort().map(k => ({d:k, v:S.weight[k], t:new Date(k + "T12:00:00").getTime()}));

/* =================== levels & awards (derived from history, nothing extra stored) =================== */
const LEVELS = ["Новенька", "Учениця", "Аматорка", "Постійна", "Атлетка", "Боєць", "Сталева", "Титанка", "Легенда", "Міф"];
const xpFor = n => 120 * (n - 1) * n;
function levelOf(xp){ let n = 1; while (xpFor(n + 1) <= xp) n++; return {n, name:LEVELS[Math.min(n, LEVELS.length) - 1], next:LEVELS[Math.min(n + 1, LEVELS.length) - 1], from:xpFor(n), to:xpFor(n + 1)}; }

/* =================== інша активність =================== */
const ACT = {walk:{n:"Ходьба", g:"ходьби", f:{legs:.1}}, run:{n:"Біг", g:"бігу", f:{legs:.45}}, football:{n:"Футбол", g:"футболу", f:{legs:.7}}, padel:{n:"Падел", g:"падела", f:{legs:.55, shoulders:.25, arms:.2}}, bike:{n:"Велосипед", g:"велосипеда", f:{legs:.4}}, other:{n:"Інше", g:"активності", f:{legs:.2, back:.12, shoulders:.12, arms:.12, abs:.12}}};
const AINT = [["Легко", .6], ["Середньо", 1], ["Важко", 1.4]];
const actName = a => (ACT[a.type] || ACT.other).n;
const acts = () => S.acts || [];
function actLoad(a){ const out = {}, f = (ACT[a.type] || ACT.other).f, k = (AINT[a.int] || AINT[1])[1] * Math.min(+a.min || 0, 240) / 60 * 9; for (const g in f){ const v = f[g] * k; if (v >= 2) out[g] = v; } return out; }
const needH = load => Math.min(84, 24 + load * 4.5);
const whenTxt = l => l <= 0 ? "готові" : l <= 14 ? "до вечора" : l <= 36 ? "≈ завтра" : "≈ " + Math.ceil(l / 24) + " " + plural(Math.ceil(l / 24), "день", "дні", "днів");
function weekActMin(){ const ws = weekStart(Date.now()); return acts().filter(a => a.t >= ws).reduce((x, a) => x + (+a.min || 0), 0); }
/* =================== тижневий обсяг =================== */
const VG = GIRL && !globalThis.ZT_CLASSIC ? [["legs", "Ноги й сідниці", 10, 16], ["chest", "Груди", 3, 7], ["back", "Спина", 6, 10], ["delts", "Плечі", 5, 9], ["biceps", "Біцепс", 2, 6], ["triceps", "Трицепс", 2, 6], ["abs", "Прес", 6, 10], ["calves", "Литки", 2, 5]] : [["legs", "Ноги", 6, 10], ["chest", "Груди", 6, 10], ["back", "Спина", 6, 10], ["delts", "Плечі", 6, 10], ["biceps", "Біцепс", 4, 8], ["triceps", "Трицепс", 4, 8], ["abs", "Прес", 6, 10], ["calves", "Литки", 3, 6], ["grip", "Хват", 3, 6]];
const vgOf = k => { const g = exOf(k).grp; return g === "quads" || g === "hams" ? "legs" : g || ({legs:"legs", chest:"chest", back:"back", shoulders:"delts", abs:"abs"})[mgOf(k)] || null; };
function weekVolume(ws){ const out = {}, we = dayAdd(ws, 7); VG.forEach(v => out[v[0]] = 0); let n = 0;
  for (const s of done()){ if (s.startedAt < ws || s.startedAt >= we) continue; n++; for (const k in (s.ex || {})){ const g = vgOf(k); if (g && out[g] != null) out[g] += s.ex[k].filter(x => x.d).length; } }
  return {v:out, n}; }
/* =================== адаптивне тренування =================== */
function grpState(g, r){ const rc = recovery()[g] || {pct:100, left:0}; let p = rc.pct; const so = (r && r.sore && r.sore[g]) || 0; if (so === 1) p = Math.min(p, 70); if (so === 2) p = Math.min(p, 35); return {pct:p, sore:so, src:rc.src || "", left:rc.left || 0}; }
function adaptPlan(r){
  const out = {}; let absKeep = false;
  for (const b of resolve(r.w)) for (const k of b.items){
    const g = mgOf(k), st = grpState(g, r); let mode = "ok";
    if (st.sore === 2) mode = g === "abs" && isTime(exOf(k)) && !absKeep ? (absKeep = true, "rec") : "skip";
    else if (st.pct < 55) mode = "rec";
    else if (st.pct < 85 || st.sore === 1) mode = "less";
    out[k] = {mode, g, pct:st.pct, sore:st.sore, src:st.src};
  }
  return out;
}
const adaptChanged = plan => Object.keys(plan).some(k => plan[k].mode !== "ok");
function adaptN(k, m, ov, mode){ const n = nSets(k, m, ov); return mode === "skip" ? 0 : mode === "rec" ? Math.min(2, n) : mode === "less" ? Math.max(1, n - 1) : n; }
function adaptSets(k, m, ov, mode){
  const n = adaptN(k, m, ov, mode); if (mode === "ok") return buildSets(k, m, "full", ov);
  const e = exOf(k), arr = buildSets(k, m, "full", n, true);
  if (mode === "rec"){ const stp = stepOf(k), lo = barOf(k) || stp, p = presc(e, m);
    arr.forEach(x => { if (x.w && e.kind === "weight") x.w = Math.max(lo, Math.round(x.w * .7 / stp) * stp); if (isTime(e)) x.t = p.min; else if (e.kind === "weight") x.t = 15; }); }
  return arr;
}

const AMODE = {ok:["як у плані", "v-ok"], less:["на підхід менше", "v-lo"], rec:["відновлювально", "v-lo"], skip:["пропускаємо", "v-no"]};
function whyOf(x){ if (x.sore === 2) return "твоя відмітка: болить"; if (x.sore === 1) return "твоя відмітка: трохи відчуваєш"; return MG[x.g] ? MG[x.g] + " " + x.pct + "%" + (x.src && x.pct < 85 ? " " + x.src : "") : ""; }
function adaptSummary(plan){
  const by = {ok:[], soft:[], skip:[]}, seen = {};
  for (const k in plan){ const x = plan[k]; if (!MG[x.g]) continue; const key = x.mode === "ok" ? "ok" : x.mode === "skip" ? "skip" : "soft"; const id = key + x.g; if (seen[id]) continue; seen[id] = 1; by[key].push(MG[x.g].toLowerCase()); }
  for (const g of by.skip) by.soft = by.soft.filter(x => x !== g);
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1), parts = [];
  if (by.ok.length) parts.push(cap(by.ok.join(", ")) + ": як у плані.");
  if (by.soft.length) parts.push(cap(by.soft.join(", ")) + ": легше, бо ще відновлюються.");
  if (by.skip.length) parts.push(cap(by.skip.join(", ")) + ": сьогодні не чіпаємо, бо болить.");
  return parts.join(" ");
}

function stats(extra){
  if (!extra && S._st && S._stRev === S.rev) return S._st;
  const list = done().slice().reverse(); if (extra) list.push(extra);
  const best = {}, weeks = {}, modes = {}, combo = {}, goal = S.settings.goal || 2;
  const st = {acts:(S.acts || []).length, actMin:(S.acts || []).reduce((x, a) => x + (+a.min || 0), 0), xp:(S.acts || []).length * 20, prs:0, count:list.length, maxTon:0, totalTon:0, totalSets:0, smart:0, early:0, late:0, wknd:0, comeback:0, perfect:0, watch:0, notes:0, feel:0, legs:0, abs:0, mins:0, arms:0, back:0, chest:0, grip:0, onT:0, schemes:0, swaps:0, absReps:0, inTime:0, plank:0, hang:0, pull:0, f13:0, bday:0, ny:0, long:0, dawn:0, sore:0};
  const seenEx = {}, months = {}, accents = {};
  let prev = null;
  for (const s of list){
    let sets = 0, all = 0, absR = 0;
    for (const k in (s.ex || {})){
      const e = exOf(k), mg = mgOf(k), pp = presc(e, s.m), arr = s.ex[k];
      if (arr.length && arr[0].t && arr.every(x => x.d)) st.schemes++;
      for (const x of arr){
        all++; if (!x.d) continue; sets++; seenEx[k] = 1;
        if (x.f) st.feel++; if (mg === "legs") st.legs++; if (mg === "abs") st.abs++;
        if (mg === "arms") st.arms++; if (mg === "back") st.back++; if (mg === "chest") st.chest++; if (e.grp === "grip") st.grip++;
        if (mg === "abs" && !isTime(e)) absR += x.r || 0;
        if (x.r != null && (x.t ? x.r >= x.t : x.r >= pp.min && x.r <= pp.max)) st.onT++;
        if (k === "plank") st.plank = Math.max(st.plank, x.r || 0); if (k === "deadhang") st.hang = Math.max(st.hang, x.r || 0); if (k === "pullup") st.pull = Math.max(st.pull, x.r || 0);
        if (e.kind === "weight" && x.w && x.r){ const v = e1rm(x.w, x.r), bk = vrOf(s, k) === "a" ? k : k + "|" + vrOf(s, k); if (best[bk] && v > best[bk] + 0.01){ st.prs++; st.xp += 25; } if (!best[bk] || v > best[bk]) best[bk] = v; }
      }
    }
    st.xp += sets * 10 + 50; st.totalSets += sets;
    const ton = tonnage(s); st.totalTon += ton; st.maxTon = Math.max(st.maxTon, ton);
    const ws = weekStart(s.startedAt); weeks[ws] = (weeks[ws] || 0) + 1;
    modes[s.m] = true; combo[s.w + s.m] = (combo[s.w + s.m] || 0) + 1;
    if (s.variant === "light" || s.variant === "short" || (s.variant === "adapt" && s.adapt && Object.keys(s.adapt).length)) st.smart++;
    const d = new Date(s.startedAt), hr = d.getHours(), wd = d.getDay();
    if (hr < 9) st.early++; if (hr >= 20) st.late++; if (wd === 0 || wd === 6) st.wknd++;
    st.absReps = Math.max(st.absReps, absR); st.swaps += (s.swaps || 0) + (s.added || 0);
    const ym = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); months[ym] = (months[ym] || 0) + 1; accents[s.w] = 1;
    const dm = durMin(s); if (dm >= 40 && dm <= 80) st.inTime++; if (dm >= 90) st.long = 1;
    if (d.getDate() === 13 && wd === 5) st.f13 = 1; if (d.getMonth() === 0 && d.getDate() <= 7) st.ny = 1; if (hr < 7) st.dawn = 1;
    if (s.readiness && s.readiness.sore && Object.keys(s.readiness.sore).length) st.sore++;
    if (prev != null && s.startedAt - prev >= 10 * DAY){ st.comeback++; st.xp += 40; }
    prev = s.startedAt;
    if (all > 0 && sets === all) st.perfect++;
    if (s.watch && s.watch.avg) st.watch++;
    if (s.notes && s.notes.trim()) st.notes++;
    st.mins += durMin(s);
  }
  const W = 7 * DAY, keys = Object.keys(weeks).map(Number).sort((a, b) => a - b);
  let bestStreak = 0, run = 0, pk = null;
  for (const k of keys){ run = pk != null && Math.round((k - pk) / W) === 1 ? run + 1 : 1; bestStreak = Math.max(bestStreak, run); pk = k; }
  let streak = 0, cur = weekStart(Date.now()); if (!weeks[cur]) cur = dayAdd(cur, -7);
  while (weeks[cur]){ streak++; cur = dayAdd(cur, -7); }
  const cyc = (P() && P().cycle) || [];
  Object.assign(st, {best, weeks, streak, bestStreak, maxWeek:keys.reduce((m, k) => Math.max(m, weeks[k]), 0), goalWeeks:keys.filter(k => weeks[k] >= goal).length,
    modes:Object.keys(modes).length, cycles:cyc.length ? Math.min.apply(null, cyc.map(c => combo[c.w + c.m] || 0)) : 0, weighIns:Object.keys(S.weight).length, lv:levelOf(st.xp),
    variety:Object.keys(seenEx).length, months, monthsDone:Object.keys(months).filter(k => months[k] >= goal * 4).length, accents:Object.keys(accents).length,
    recov:Object.keys(S.recov || {}).length, fb:Object.keys(S.deep || {}).length, rated:Object.keys(S.prefs || {}).filter(k => S.prefs[k]).length, mynotes:Object.keys(S.notes || {}).length, hab:Object.keys(S.habits || {}).filter(k => Object.keys(S.habits[k]).length).length});
  const bwl = Object.keys(S.weight).sort(), bw = bwl.length ? S.weight[bwl[bwl.length - 1]] : 0;
  st.benchBW = bw && best.bench ? best.bench / bw : 0; st.squatBW = bw && best.squat ? best.squat / bw : 0;
  if (!extra){ S._st = st; S._stRev = S.rev; }
  return st;
}
const TIER = [{n:"Бронза", c:"#D08A5A"}, {n:"Срібло", c:"#C7D0E2"}, {n:"Золото", c:"#FFC043"}, {n:"Платина", c:"#7BF5C4"}, {n:"Діамант", c:"#B79CFF"}, {n:"Легенда", c:"#FF5A2B"}];
const CATS = {reg:"Регулярність", str:"Сила", vol:"Обсяг", mind:"Розум і звички", sec:"Сюрпризи"};
const FAM = [
  {id:"count", cat:"reg", t:"Тренування", d:"Завершені тренування", g:"flag", tiers:[1,5,10,25,50,100], v:s => s.count},
  {id:"streak", cat:"reg", t:"Серія тижнів", d:"Тижнів поспіль хоча б з одним тренуванням", g:"flame", tiers:[2,4,8,12,26], v:s => s.bestStreak},
  {id:"goal", cat:"reg", t:"Ціль тижня", d:"Тижнів, коли виконано тижневу ціль", g:"target", tiers:[1,4,12,26], v:s => s.goalWeeks},
  {id:"hat", cat:"reg", t:"Хет-трик", d:"Три тренування за один тиждень", g:"bolt", tiers:[3], v:s => s.maxWeek},
  {id:"acts", cat:"reg", t:"Не лише зал", d:"Записані активності: ходьба, біг, ігри", g:"heart", tiers:[1, 5, 15, 40], v:s => s.acts},
  {id:"actmin", cat:"reg", t:"Хвилини руху", d:"Хвилин активності поза залом", g:"sun", tiers:[150, 600, 1500, 4000], u:"хв", v:s => s.actMin},
  {id:"cycle", cat:"reg", t:"Повне коло", d:"Разів пройдено все коло з восьми тренувань", g:"loop", tiers:[1,5,10], v:s => s.cycles},
  {id:"back", cat:"reg", t:"Повернення", d:"Повернень після перерви у 10 днів і більше", g:"back", tiers:[1,3,6,12], v:s => s.comeback},
  {id:"time", cat:"reg", t:"Години в залі", d:"Годин тренувань загалом", g:"clock", tiers:[10,25,50,100], v:s => Math.floor(s.mins / 60), u:"год"},
  {id:"pr", cat:"str", t:"Рекорди", d:"Нові особисті рекорди у вправах", g:"trophy", tiers:[1,10,25,50,100], v:s => s.prs},
  {id:"sq", cat:"str", t:"Присідання", d:"Розрахунковий максимум у присіданні", g:"bar", tiers:GIRL ? [40,50,65,80,100] : [80,100,120,140], v:s => Math.floor(s.best.squat || 0), u:"кг"},
  {id:"bp", cat:"str", t:"Жим лежачи", d:"Розрахунковий максимум у жимі лежачи", g:"bar", tiers:GIRL ? [25,35,45,55] : [60,80,100,120], v:s => Math.floor(s.best.bench || 0), u:"кг"},
  {id:"dl", cat:"str", t:"Румунська тяга", d:"Розрахунковий максимум у румунській тязі", g:"bar", tiers:[80,100,120,140], v:s => Math.floor(s.best.rdl || 0), u:"кг"},
  {id:"ton1", cat:"vol", t:"Тоннаж за раз", d:"Тонн піднято за одне тренування", g:"weight", tiers:[5,10,15,20], v:s => Math.floor(s.maxTon / 1000), u:"т"},
  {id:"tonAll", cat:"vol", t:"Загальний тоннаж", d:"Тонн піднято за весь час", g:"weight", tiers:[50,100,250,500,1000], v:s => Math.floor(s.totalTon / 1000), u:"т"},
  {id:"sets", cat:"vol", t:"Підходи", d:"Зроблених підходів за весь час", g:"layers", tiers:[100,500,1000,2500], v:s => s.totalSets},
  {id:"legs", cat:"vol", t:"День ніг", d:"Підходів на ноги", g:"leg", tiers:[100,300,600], v:s => s.legs},
  {id:"abs", cat:"vol", t:"Сталевий прес", d:"Підходів на прес", g:"abs", tiers:[100,300,600], v:s => s.abs},
  {id:"smart", cat:"mind", t:"Розумне відновлення", d:"Легкі або короткі тренування у важкі дні", g:"heart", tiers:[1,5,10], v:s => s.smart},
  {id:"clean", cat:"mind", t:"Чистий аркуш", d:"Тренувань, де зроблено всі підходи", g:"check", tiers:[1,10,25], v:s => s.perfect},
  {id:"both", cat:"mind", t:"Сила й об'єм", d:"Тренування в обох режимах", g:"yin", tiers:[2], v:s => s.modes},
  {id:"early", cat:"mind", t:"Жайворонок", d:"Тренування до 9 ранку", g:"sun", tiers:[1,5], v:s => s.early},
  {id:"late", cat:"mind", t:"Сова", d:"Тренування після 20:00", g:"moon", tiers:[1,5], v:s => s.late},
  {id:"wknd", cat:"mind", t:"Вихідний воїн", d:"Тренування в суботу чи неділю", g:"star", tiers:[1,5], v:s => s.wknd},
  {id:"watch", cat:"mind", t:"На зв'язку", d:"Тренувань із даними годинника", g:"watch", tiers:[5,20], v:s => s.watch},
  {id:"scale", cat:"mind", t:"Вага під контролем", d:"Записів ваги тіла", g:"scale", tiers:[4,12,26], v:s => s.weighIns},
  {id:"feel", cat:"mind", t:"Чесна оцінка", d:"Підходів з оцінкою складності", g:"gauge", tiers:[50,250,1000], v:s => s.feel},
  {id:"notes", cat:"mind", t:"Щоденник", d:"Тренувань із нотатками", g:"pen", tiers:[5,20], v:s => s.notes},
  {id:"month", cat:"reg", t:"Виклик місяця", d:"Місяців із виконаним місячним викликом", g:"cal", tiers:[1,3,6,12], v:s => s.monthsDone},
  {id:"four", cat:"reg", t:"Чотири акценти", d:"Різних тренувань: ноги, груди, спина, плечі й руки", g:"body", tiers:[4], v:s => s.accents},
  {id:"intime", cat:"reg", t:"Вчасно", d:"Тренувань тривалістю 40–80 хвилин", g:"clock", tiers:[3,10,25], v:s => s.inTime},
  {id:"dead", cat:"str", t:"Станова тяга", d:"Розрахунковий максимум у становій тязі", g:"bar", tiers:GIRL ? [50,65,80,100,120] : [80,100,120,140,160], v:s => Math.floor(s.best.deadlift || 0), u:"кг"},
  {id:"ohp", cat:"str", t:"Жим гантелей", d:"Розрахунковий максимум у жимі гантелей сидячи, одна гантель", g:"arm", tiers:[18,22,26,30], v:s => Math.floor(s.best.dbpress || 0), u:"кг"},
  GIRL && {id:"glute", cat:"str", t:"Сідничний міст", d:"Розрахунковий максимум у сідничному мості зі штангою", g:"bar", tiers:[50,70,90,120,150], v:s => Math.floor(s.best.hipthrust || 0), u:"кг"},
  {id:"bwb", cat:"str", t:"Жим власної ваги", d:"Жим лежачи відносно ваги тіла, відсотків", g:"scale", tiers:GIRL ? [45,60,75] : [75,100,125], v:s => Math.floor(s.benchBW * 100), u:"%"},
  {id:"bws", cat:"str", t:"Присід проти ваги", d:"Присідання відносно ваги тіла, відсотків", g:"scale", tiers:GIRL ? [75,100,125] : [100,125,150], v:s => Math.floor(s.squatBW * 100), u:"%"},
  {id:"pull", cat:"str", t:"Підтягування", d:"Найбільше підтягувань за підхід", g:"arm", tiers:[1,5,8,12], v:s => s.pull},
  {id:"plank", cat:"str", t:"Планка", d:"Найдовша планка", g:"clock", tiers:[60,90,120,180], v:s => s.plank, u:"с"},
  {id:"hang", cat:"str", t:"Вис", d:"Найдовший вис на перекладині", g:"grip", tiers:[30,45,60,90], v:s => s.hang, u:"с"},
  {id:"arms", cat:"vol", t:"Руки", d:"Підходів на руки", g:"arm", tiers:[100,300,600], v:s => s.arms},
  {id:"backs", cat:"vol", t:"Широка спина", d:"Підходів на спину", g:"layers", tiers:[100,300,600], v:s => s.back},
  {id:"chests", cat:"vol", t:"Груди", d:"Підходів на груди", g:"heart", tiers:[50,150,300], v:s => s.chest},
  {id:"grip", cat:"vol", t:"Залізний хват", d:"Підходів на хват і передпліччя", g:"grip", tiers:[20,60,150], v:s => s.grip},
  {id:"absrep", cat:"vol", t:"Сто на прес", d:"Повторень на прес за одне тренування", g:"abs", tiers:[60,100,150], v:s => s.absReps},
  {id:"variety", cat:"vol", t:"Колекціонерка вправ", d:"Різних вправ, які ти спробувала", g:"book", tiers:[10,20,30,40,50], v:s => s.variety},
  {id:"scheme", cat:"vol", t:"Піраміди й сходинки", d:"Вправ, зроблених за схемою повністю", g:"pyramid", tiers:[1,5,15,30], v:s => s.schemes},
  {id:"ontgt", cat:"mind", t:"Точно в ціль", d:"Підходів, що влучили в ціль за повтореннями", g:"target", tiers:[25,100,300,1000], v:s => s.onT},
  {id:"recov", cat:"mind", t:"Слухаю тіло", d:"Днів із відміткою про відновлення м'язів", g:"ear", tiers:[3,10,30], v:s => s.recov},
  {id:"fb", cat:"mind", t:"Погляд збоку", d:"Розборів від Claude", g:"chat", tiers:[1,5,15], v:s => s.fb},
  {id:"swap", cat:"mind", t:"Імпровізатор", d:"Замін і доданих вправ", g:"swap", tiers:[1,5,15], v:s => s.swaps},
  {id:"goodhab", cat:"mind", t:"Дрібні звички", d:"Днів із відміткою про білок або кроки", g:"check", tiers:[7,30,100], v:s => s.hab},
  {id:"taste", cat:"mind", t:"Свій смак", d:"Вправ з оцінкою «частіше» або «не давати»", g:"star", tiers:[3,10], v:s => s.rated},
  {id:"setup", cat:"mind", t:"Мій тренажер", d:"Вправ із власною нотаткою про налаштування", g:"pen", tiers:[3,10], v:s => s.mynotes},
  {id:"f13", cat:"sec", sec:1, t:"П'ятниця, 13-те", d:"Тренування в п'ятницю 13-го", g:"gift", tiers:[1], v:s => s.f13},
  {id:"ny", cat:"sec", sec:1, t:"Новорічний старт", d:"Тренування в перший тиждень січня", g:"gift", tiers:[1], v:s => s.ny},
  {id:"dawn", cat:"sec", sec:1, t:"До світанку", d:"Тренування до 7 ранку", g:"gift", tiers:[1], v:s => s.dawn},
  {id:"long", cat:"sec", sec:1, t:"Марафонець", d:"Тренування на 90 хвилин і довше", g:"gift", tiers:[1], v:s => s.long},
  {id:"ton8", cat:"sec", sec:1, t:"Вантажівка", d:"Вісім тонн за одне тренування", g:"gift", tiers:[8], v:s => Math.floor(s.maxTon / 1000), u:"т"}
].filter(Boolean);
const tierOf = (f, st) => { const v = f.v(st); let t = 0; while (t < f.tiers.length && v >= f.tiers[t]) t++; return t; };
const awardCount = st => FAM.reduce((a, f) => a + tierOf(f, st), 0), awardTotal = FAM.reduce((a, f) => a + f.tiers.length, 0);
function nextBadge(st){ let bestF = null, bestR = -1; for (const f of FAM){ const t = tierOf(f, st); if (t >= f.tiers.length || f.sec) continue; const r = f.v(st) / f.tiers[t]; if (r > bestR){ bestR = r; bestF = f; } } return bestF; }
function badgeSVG(f, t){
  const on = t > 0, c = on ? TIER[Math.min(t, TIER.length) - 1].c : "#3A4055", n = f.tiers.length;
  let pips = ""; for (let i = 0; i < n; i++) pips += `<circle cx="${30 - (n - 1) * 3.5 + i * 7}" cy="50.5" r="2" fill="${i < t ? c : "#2A2F42"}"/>`;
  return `<svg viewBox="0 0 60 66" aria-hidden="true"><path d="M30 3 L55 17.5 V48.5 L30 63 L5 48.5 V17.5 Z" fill="${c}" fill-opacity="${on ? ".16" : ".05"}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><g transform="translate(18 15)" fill="none" stroke="${on ? c : "#5B6278"}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[f.g] || ""}"/></g>${n > 1 ? pips : ""}</svg>`;
}
function badgeHTML(f, st){
  const t = tierOf(f, st), v = f.v(st), nx = f.tiers[t], prevT = t ? f.tiers[t - 1] : 0;
  if (f.sec && !t) return `<button class="badge sec" data-act="badge" data-id="${f.id}" type="button">${badgeSVG(f, 0)}<span>???</span><em>сюрприз</em></button>`;
  return `<button class="badge${t ? " on" : ""}" data-act="badge" data-id="${f.id}" type="button">${badgeSVG(f, t)}<span>${esc(f.t)}</span>${nx != null ? `<div class="bar"><i style="width:${Math.round(Math.max(0, Math.min(1, (v - prevT) / (nx - prevT))) * 100)}%"></i></div><em>${fmt(Math.min(v, nx))} / ${nx}${f.u ? " " + f.u : ""}</em>` : `<em>максимум</em>`}</button>`;
}
function openBadge(id){
  const f = FAM.find(x => x.id === id); if (!f) return; const st = stats(), t = tierOf(f, st), v = f.v(st);
  if (f.sec && !t){ openSheet(`<div class="row" style="gap:14px"><div style="width:72px">${badgeSVG(f, 0)}</div><div><div class="eyebrow">Сюрпризи</div><h3 style="padding:0">???</h3></div></div><p class="muted">Це сюрприз. Умова відкриється, коли здобудеш нагороду. Підказка: просто тренуйся, а не полюй на неї.</p>`); return; }
  openSheet(`<div class="row" style="gap:14px"><div style="width:72px">${badgeSVG(f, t)}</div><div><div class="eyebrow">${esc(CATS[f.cat])}</div><h3 style="padding:0">${esc(f.t)}</h3></div></div><p class="muted">${esc(f.d)}. Зараз: <b style="color:var(--ink)">${fmt(v)}${f.u ? " " + f.u : ""}</b></p>
    <div class="tiers">${f.tiers.map((x, i) => `<div class="${i < t ? "on" : ""}"><span style="color:${TIER[Math.min(i, TIER.length - 1)].c};font-weight:700">${TIER[Math.min(i, TIER.length - 1)].n}</span><span>${x}${f.u ? " " + f.u : ""}${i < t ? " ✓" : ""}</span></div>`).join("")}</div>`);
}

/* =================== sessions =================== */


function openCoach(info){
  openSheet(`<div class="eyebrow">Як вести тренування</div><h3>Чотири прості кроки</h3><div class="coach">
    <div><span><b>Дивись, що робити</b><span>На екрані одна вправа й один підхід: скільки кілограмів і повторень. Фігурка показує рух, кнопка «Техніка» пояснює деталі.</span></span></div>
    <div><span><b>Зроби підхід у залі</b><span>Журнал чекає. Під час підходу нічого натискати не треба.</span></span></div>
    <div><span><b>Запиши, як вийшло</b><span>Кнопками «−» і «+» або торкнувшись числа постав фактичну вагу й повторення і натисни «Підхід зроблено».</span></span></div>
    <div><span><b>Відпочинь</b><span>Таймер піде сам і покаже наступний підхід. Вправи йдуть по одній: усі підходи, потім наступна. Тренажер зайнятий? «Зайнято, пізніше» перенесе вправу в кінець.</span></span></div></div>
    <p class="small muted">Можна вийти в інші розділи: унизу буде плашка тренування з таймером, торкнись її, щоб повернутися. Кнопка «Ще дії»: додати підхід, замінити, перенести або пропустити вправу.</p>
    ${info ? `<button class="btn primary big" data-act="closesheet" type="button">Зрозуміло</button>` : `<button class="btn primary big" data-act="go" data-test="0" type="button">Почати тренування</button><button class="btn" data-act="go" data-test="1" type="button">Спочатку пробне, без запису в прогрес</button>`}`);
}
async function openSession(id, edit){
  await flushNow();
  const s = S.sessions.find(x => x.id === id); if (!s) return;
  if (!S.work || S.work.id !== id){ S.work = JSON.parse(JSON.stringify(s)); S.work.ex = S.work.ex || {}; S.work.watch = S.work.watch || {}; S.prShown = {}; }
  S.inW = true; S.cur = null; S.rest = null; S.D = null; S.askFeel = null;
  closeSheet(); if (s.status === "active") wakeOn(); render(); scrollTo(0, 0);
}

/* ---- Нижня панель завжди на екрані: у застосунку Claude на iPhone вікно журналу буває вищим за екран ---- */
(function cutWatch(){
  try {
    if (!("IntersectionObserver" in window)) return;
    const go = () => {
      const el = document.createElement("div"); el.setAttribute("aria-hidden", "true");
      el.style.cssText = "position:fixed;left:0;top:0;bottom:0;width:1px;pointer-events:none;opacity:0;z-index:-1";
      document.body.appendChild(el);
      const th = []; for (let i = 0; i <= 200; i++) th.push(i / 200);
      let last = -1;
      new IntersectionObserver(es => { const e = es[es.length - 1]; if (!e || !e.isIntersecting || !e.intersectionRect.height) return;
        const cut = Math.max(0, Math.min(300, Math.round(e.boundingClientRect.bottom - e.intersectionRect.bottom)));
        if (Math.abs(cut - last) >= 2){ last = cut; document.documentElement.style.setProperty("--cutb", cut + "px"); } }, {threshold:th}).observe(el);
    };
    if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
  } catch(e){}
})();
/* ---- Оцінка тренування від Claude ---- */
const RV_PARTS = [["plan", "План", 45], ["load", "Навантаження", 30], ["reg", "Режим", 25]];
const RV_LISTS = [["good", "Добре"], ["improve", "Покращити"], ["avoid", "Краще було не робити"], ["should", "Варто було зробити"]];
function prevSame(s){ return S.sessions.filter(x => x.status === "done" && !x.test && x.id !== s.id && x.w === s.w && x.startedAt < s.startedAt).sort((a, b) => b.startedAt - a.startedAt)[0] || null; }
function sessMin(s){ return s.finishedAt && s.startedAt ? Math.round((s.finishedAt - s.startedAt) / 60000) : (durMin(s) || 0); }
function exTitle(s, k){ const e = exOf(k); return e.name !== k ? e.name : (s.names && s.names[k]) || k; }
function scoreOf(s){
  const sc = setCount(s), v = {}, note = {};
  v.plan = sc.n ? sc.d / sc.n : 0; note.plan = `${sc.d} з ${sc.n} ${plural(sc.n, "підходу", "підходів", "підходів")} зроблено`;
  const p = prevSame(s), ton = tonnage(s), fs = [];
  for (const k in (s.ex || {})) for (const x of s.ex[k]) if (x.d && x.f) fs.push(+x.f);
  if (p && tonnage(p) > 0 && ton > 0){
    const want = s.back ? 0.75 : s.limit && s.limit <= 45 ? 0.7 : s.variant === "light" ? 0.9 : s.variant === "short" ? 0.6 : s.variant === "adapt" && s.adapt && Object.keys(s.adapt).length ? 0.8 : 1, r = ton / tonnage(p);
    v.load = Math.max(0.4, Math.min(1, r / want)); note.load = `тоннаж ${Math.round(r * 100)}% від минулого такого тренування`;
  } else if (fs.length){
    const ok = fs.filter(f => f >= 2).length / fs.length, c = n => fs.filter(f => f === n).length;
    v.load = 0.6 + 0.4 * ok; note.load = `оцінки підходів: легко ${c(1)}, в самий раз ${c(2)}, важко ${c(3)}`;
  } else { v.load = 0.8; note.load = "ще немає з чим порівняти"; }
  const mins = sessMin(s), dm = s.limit ? (mins <= s.limit + 10 ? 0.5 : 0.35) : Math.abs(mins - (TIMES[(S.profile || {}).time] || 60)) <= 18 ? 0.5 : Math.abs(mins - (TIMES[(S.profile || {}).time] || 60)) <= 32 ? 0.35 : 0.2;
  v.reg = dm + (s.warm ? 0.25 : 0) + (s.readiness ? 0.25 : 0); note.reg = `${mins} хв${s.warm ? ", з розминкою" : ", без розминки"}${s.readiness ? ", з перевіркою готовності" : ""}`;
  let got = 0, max = 0; const parts = RV_PARTS.map(([k, l, m]) => { if (v[k] == null) return {k, l, max:m, v:null, note:note[k]}; got += v[k] * m; max += m; return {k, l, max:m, v:Math.round(v[k] * m), note:note[k]}; });
  const total = max ? Math.round(got / max * 100) : 0;
  return {total, grade: total >= 85 ? "Чудово" : total >= 70 ? "Добре" : total >= 55 ? "Нормально" : "Слабко", parts};
}
function nextHints(s){
  const out = [];
  orderKeys(s).forEach(k => { const e = exOf(k), ds = (s.ex[k] || []).filter(x => x.d); if (!ds.length) return;
    const last = ds[ds.length - 1], fsx = ds.map(x => +x.f || 0).filter(Boolean), inc = e.inc || 2.5, nm = exTitle(s, k);
    if (e.kind === "weight" && last.w){
      if (fsx.length && fsx.every(f => f === 1)) out.push({name:nm, txt:`Усе було легко: спробуй ${fmt(last.w + inc)} кг.`});
      else if (fsx.includes(3)) out.push({name:nm, txt:`Було важко: залиш ${fmt(last.w)} кг і добери повторення.`});
      else out.push({name:nm, txt:`Залиш ${fmt(last.w)} кг і додай 1–2 повторення.`});
    }
  });
  return out.sort((a, b) => (/^(Усе було легко|Було важко)/.test(b.txt) ? 1 : 0) - (/^(Усе було легко|Було важко)/.test(a.txt) ? 1 : 0)).slice(0, 5);
}
function autoReview(s){
  const sc = scoreOf(s), c = setCount(s), wt = s.watch || {}, r = {good:[], improve:[], avoid:[], should:[], next:nextHints(s), flag:null};
  if (c.n && c.d === c.n) r.good.push("Усі заплановані підходи зроблено.");
  else if (c.n) r.improve.push(`Зроблено ${c.d} з ${c.n} підходів.`);
  if (s.warm) r.good.push("Розминка була."); else r.should.push("Розім'ятися перед першою вправою.");
  const easy = orderKeys(s).filter(k => { const f = (s.ex[k] || []).filter(x => x.d && x.f).map(x => +x.f); return f.length && f.every(z => z === 1); });
  if (easy.length) r.improve.push(`Легко пішло: ${easy.slice(0, 3).map(k => exTitle(s, k)).join(", ")}. Вагу можна підняти.`);
  const mins = sessMin(s); if (mins > 85) r.avoid.push(`Тренування тривало ${mins} хв. Довгий відпочинок між підходами краще скоротити.`);
  if (!wt.avg) r.should.push("Вписати дані з годинника, щоб бачити пульс у динаміці.");
  { const hi = hrInfo(s); if (hasSymp(s)) r.flag = "Ти записала неприємні симптоми. Якщо вони повторяться або не минають, не тренуйся й покажись лікарю."; else if (hi && hi.high) r.flag = `Середній пульс ${hi.a}, це помітно вище за твій звичний (${hi.lo}–${hi.hi}). Якщо так буде й наступного разу або почуватимешся зле, порадься з лікарем.`; }
  r.verdict = `${c.d} з ${c.n} підходів за ${mins} хв.`;
  return r;
}
function reviewInput(s){
  const p = prevSame(s), sc = scoreOf(s);
  const exs = orderKeys(s).map(k => { const e = exOf(k); return {name:exTitle(s, k), target:(s.targets || {})[k] || null, kind:e.kind, unit:e.kind === "time" ? "секунди" : "повторення", sets:(s.ex[k] || []).map(x => Object.assign({w:x.w ?? null, done:!!x.d, rating:x.f ? ["", "легко", "в самий раз", "важко"][x.f] : null}, e.kind === "time" ? {seconds:x.r ?? null} : {reps:x.r ?? null}))}; });
  return {workout:wkName(s.w), mode:MODE(s.m).name, variant:s.variant ? (VARIANT[s.variant] || {}).name : null, test:!!s.test, minutes:sessMin(s), warmup:!!s.warm, readiness:s.readiness || null, notes:s.notes || "", watch:s.watch || null, forecastAccuracy:(() => { const l = B().log.find(z => z.id === s.id); return l && l.all != null ? Math.round(l.all * 100) + "%" : null; })(), cardioLoad:(() => { const l = loadS(s), a = done().filter(x => x.id !== s.id).map(loadS).filter(Boolean).slice(0, 6); return l ? {thisSession:Math.round(l), usual:a.length ? Math.round(med(a)) : null} : null; })(), strengthVsExpected:(() => { const f = formOf(s); return f == null ? null : (f >= 0 ? "+" : "") + Math.round(f * 100) + "%"; })(), strengthAndPulse:(quad(s) || {}).t || null, pulseDropPerMinuteOfRest:(s.watch || {}).rec || null, morning:bodyZ(s.startedAt).p.map(p => ({what:HK[p.k].n, value:p.v, usual:Math.round(p.m * 10) / 10})), restBetweenSets:restMed(s), goals:Object.keys(goals()).filter(k => s.ex[k]).map(k => ({exercise:exOf(k).name, target:goals()[k].w + " кг × " + goals()[k].r})), heartRateVsOwnUsual:(hrInfo(s) || {}).t || null, timeLimitMin:s.limit || null, comebackAfterPause:!!s.back, swapsMade:(s.sw || []).map(q => exOf(q.from).name + " → " + exOf(q.to).name),
    score:sc.total, scoreParts:sc.parts.map(x => ({part:x.l, points:x.v, of:x.max, note:x.note})), exercises:exs,
    adapted:s.adapt && Object.keys(s.adapt).length ? Object.keys(s.adapt).map(k => ({exercise:exTitle(s, k), mode:{less:"на підхід менше", rec:"відновлювальний режим", skip:"пропущено через біль"}[s.adapt[k]] || s.adapt[k]})) : null,
    otherActivity72h:acts().filter(a => a.t < s.startedAt && a.t > s.startedAt - 72 * 3600000).map(a => ({type:actName(a), minutes:a.min, intensity:(AINT[a.int] || AINT[1])[0], hoursBefore:Math.round((s.startedAt - a.t) / 3600000)})),
    previousSameWorkout:p ? {date:dateStr(p.startedAt), minutes:sessMin(p), tonnageKg:tonnage(p), watch:p.watch || null} : null, suggestedNext:nextHints(s)};
}
function cleanRev(v){
  const arr = a => Array.isArray(a) ? a.filter(x => typeof x === "string" && x.trim()).slice(0, 4).map(x => x.trim().slice(0, 220)) : [];
  return {verdict:typeof v.verdict === "string" ? v.verdict.slice(0, 240) : "", good:arr(v.good), improve:arr(v.improve), avoid:arr(v.avoid), should:arr(v.should),
    next:Array.isArray(v.next) ? v.next.filter(x => x && x.name && x.txt).slice(0, 6).map(x => ({name:String(x.name).slice(0, 80), txt:String(x.txt).slice(0, 200)})) : [], flag:typeof v.flag === "string" && v.flag.trim() ? v.flag.slice(0, 400) : null, joke:typeof v.joke === "string" ? v.joke.slice(0, 200) : "", learn:typeof v.learn === "string" ? v.learn.slice(0, 200) : ""};
}
async function genQuick(s){
  if (!s || S.qBusy === s.id) return; S.qBusy = s.id; paintRev(s);
  const q = autoReview(s), ai = false;
  q.at = Date.now(); q.ai = ai;
  const doc = Object.assign({}, (S.reviews || {})[s.id] || {}, {sid:s.id, quick:q});
  S.reviews = S.reviews || {}; S.reviews[s.id] = doc;
  try { await S.db.doc("reviews/" + s.id).set(doc); } catch(e){ toast("Оцінка не збереглася. Спробуй ще раз."); }
  S.qBusy = null; S.rev++; paintRev(s); softRender();
}
function markDeepSeen(s){
  const d = (S.deep || {})[s.id], r = (S.reviews || {})[s.id] || {}; if (!d || (r.seenDeep && r.seenDeep >= (d.at || 0))) return;
  const doc = Object.assign({}, r, {sid:s.id, seenDeep:Date.now()}); S.reviews = S.reviews || {}; S.reviews[s.id] = doc;
  if (S.db) S.db.doc("reviews/" + s.id).set(doc).catch(() => {});
}
function deepUnseen(s){ const d = s && (S.deep || {})[s.id], r = s && (S.reviews || {})[s.id] || {}; return !!d && !(r.seenDeep && r.seenDeep >= (d.at || 0)); }
const CLAUDE_MARK = `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/></svg>`;
function revLists(r){
  const ls = RV_LISTS.filter(([k]) => r[k] && r[k].length).map(([k, l]) => `<div><h4>${l}</h4><ul>${r[k].map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("");
  const nx = r.next && r.next.length ? `<div><h4>Наступного разу</h4><ul>${r.next.map(x => `<li><b>${esc(x.name)}.</b> ${esc(x.txt)}</li>`).join("")}</ul></div>` : "";
  return ls || nx ? `<div class="lists">${ls}${nx}</div>` : "";
}
function revInner(s){
  const sc = scoreOf(s), q = ((S.reviews || {})[s.id] || {}).quick, d = (S.deep || {})[s.id], main = d || q;
  const busy = S.qBusy === s.id;
  let h = `<div class="who">${d ? CLAUDE_MARK + "Claude · детальний розбір" : "Оцінка журналу"}</div>
    <div class="top"><div class="sc">${ring(sc.total / 100, 72, 7, "var(--vio)")}<b>${sc.total}</b></div><div><div class="grade">${sc.grade}</div>${main && main.verdict ? `<p class="verdict">${esc(main.verdict)}</p>` : `<p class="verdict muted small">Бал рахується з твоїх записів і годинника.</p>`}</div></div>
    <div class="parts">${sc.parts.map(p => `<div class="part"><span>${p.l}</span><div class="bar"><i style="width:${p.v == null ? 0 : Math.round(p.v / p.max * 100)}%"></i></div><em>${p.v == null ? "—" : p.v + "/" + p.max}</em><span class="pnote">${esc(p.note)}</span></div>`).join("")}</div>`;
  { const hi = hrInfo(s); if (hi) h += `<p class="small muted" style="margin:0">Пульс: ${esc(hi.t)}. У бал не входить.</p>`; }
  if (q && q.joke && !((d && d.flag) || q.flag) && funLv() && !hasSymp(s)) h += sayLine(q.joke);
  const flag = d ? d.flag : q && q.flag; if (flag) h += `<div class="flag" role="note">${esc(flag)}</div>`;
  if (d){ if (d.summary) h += `<p style="margin:0;font-size:15px;line-height:1.45">${esc(d.summary)}</p>`; h += revLists(d);
    if (q) h += `<details><summary>Швидка оцінка одразу після тренування</summary>${q.verdict ? `<p class="small" style="margin:0 0 8px">${esc(q.verdict)}</p>` : ""}${revLists(q)}</details>`; }
  else if (q) h += revLists(q);
  if (busy) h += `<div class="busy" role="status"><i></i>Рахую оцінку…</div>`;
  else if (!q && !d) h += `<button class="btn" data-act="qrev" data-id="${esc(s.id)}" type="button">Отримати оцінку</button>`;
  else if (!d) h += `<button class="btn ghost sm" data-act="qrev" data-id="${esc(s.id)}" type="button">Оновити оцінку</button>`;
  if (s.status === "done") h += `<button class="btn askbtn" data-z="ask" data-id="${esc(s.id)}" type="button">${d ? "Новий розбір від Claude" : "Розбір від Claude"}</button>`;
  h += `<div class="foot">${d ? "Розбір від " + esc(dateLong(d.at || Date.now())) + "." : "Оцінку рахує сам журнал, без інтернету."}</div>`;
  return h;
}
function revBlock(s){ return `<section class="rev" id="rv-${esc(s.id)}" aria-label="Оцінка тренування">${revInner(s)}</section>`; }
function paintRev(s){ const el = document.getElementById("rv-" + s.id); if (el) el.innerHTML = revInner(s); }
async function closeWork(finish){
  if (!S.work) return;
  const w = S.work; let before = null;
  if (finish && w.status !== "done"){ before = stats(); S.askFeel = null; w.status = "done"; w.finishedAt = Date.now(); }
  scheduleSave(); upsertLocal(w); await flushNow();
  if (S.saveState === "err" || dirty){ dirty = false; pendSet(JSON.parse(JSON.stringify(w))); pendTimer = setTimeout(pendFlush, 4000); }
  else clearBackup();
  S.work = null; S.inW = false; S.rest = null; S.D = null; wakeOff(); render(); scrollTo(0, 0);
  if (finish && before && !w.test) showSummary(w, before); else if (finish && w.test) toast("Пробне тренування збережено окремо. У прогрес воно не піде.");
}
function showSummary(w, before){
  const after = stats(), sc = setCount(w), gained = after.xp - before.xp, newPR = after.prs - before.prs, up = after.lv.n > before.lv.n;
  const newB = FAM.filter(f => tierOf(f, after) > tierOf(f, before)), pct = (after.xp - after.lv.from) / (after.lv.to - after.lv.from);
  openSheet(`<div class="eyebrow">${up ? "Новий рівень" : "Тренування завершено"}</div><h3>${up ? "Рівень " + after.lv.n + " · " + esc(after.lv.name) : "Чудова робота"}</h3>
    ${sayLine(quip(sc.d >= sc.n * .6 ? "finish" : "few", w.id))}${after.comeback > before.comeback ? `<div class="note good"><b>Повернення зараховано.</b> +40 досвіду. Повертатись важче, ніж не зупинятись.</div>` : ""}
    <div class="sum"><div><b>${sc.d}</b><span>підходів</span></div><div><b>${(tonnage(w) / 1000).toFixed(1).replace(".", ",")} т</b><span>тоннаж</span></div><div><b>+${gained}</b><span>досвіду</span></div></div>
    <div><div class="bar"><i id="sumbar" style="width:0%"></i></div><div class="tiny muted" style="margin-top:4px">${after.xp - after.lv.from} / ${after.lv.to - after.lv.from} до рівня ${after.lv.n + 1}</div></div>
    ${newPR > 0 ? `<div><span class="pill G">Нових рекордів: ${newPR}</span></div>` : ""}
    ${newB.length ? `<div><div class="eyebrow">Нові нагороди</div><div class="badges">${newB.map(f => `<div class="badge on">${badgeSVG(f, tierOf(f, after))}<span>${esc(f.t)}</span><em>${TIER[Math.min(tierOf(f, after), TIER.length) - 1].n}</em></div>`).join("")}</div></div>` : ""}
    ${fcResult(w)}
    ${revBlock(w)}
    <button class="btn primary big" data-act="closesheet" type="button">Далі</button>`);
  setTimeout(() => genQuick(w), 60);
  requestAnimationFrame(() => requestAnimationFrame(() => { const b = $("#sumbar"); if (b) b.style.width = Math.round(pct * 100) + "%"; }));
  if (up || newPR > 0 || newB.length) confetti();
}
const SORE = ["", "трохи", "болить"];



async function saveRecov(obj){
  const next = Object.assign({}, S.recov), td = todayKey(), cut = Date.now() - 180 * DAY;
  next[td] = Object.assign({}, next[td] || {}, obj);
  for (const d in next) if (new Date(d + "T12:00:00").getTime() < cut) delete next[d];
  S.recov = next; S.rev++;
  try { await S.db.doc("metrics/recovery").set({e:next}); return true; } catch(e){ toast("Не вдалося зберегти. Спробуй ще раз."); return false; }
}

/* =================== rest timer & dock =================== */
function startRest(sec, next){ S.rest = {end:Date.now() + sec * 1000, total:sec, next, beeped:false}; }
function tickRest(){
  const r = S.rest; if (!r) return;
  const left = Math.ceil((r.end - Date.now()) / 1000), lf = Math.max(0, Math.min(1, left / r.total));
  document.querySelectorAll("[data-rt]").forEach(el => { el.textContent = mmss(Math.max(0, left)); });
  ["rring", "lring"].forEach(id => { const rg = document.getElementById(id); if (rg) rg.setAttribute("stroke-dashoffset", (+rg.dataset.c * (1 - lf)).toFixed(1)); });
  if (left <= 0 && !r.beeped){
    r.beeped = true; beep(); buzz([200, 100, 200]);
    if (S.work && S.inW && S.wmode === "focus" && S.work.status !== "done"){ S.cur = r.next; S.rest = null; S.D = null; render(); scrollTo(0, 0); }
    else if (S.work && S.inW){ renderDock(); setTimeout(() => { if (S.rest === r && S.inW){ S.rest = null; renderDock(); } }, 8000); }
    else { renderDock(); saveUI(); }
  }
}
setInterval(tickRest, 250);
setInterval(() => { const el = $("#elapsed"); if (el && S.work && S.work.status === "active") el.textContent = mmss(Math.max(0, Math.floor((Date.now() - S.work.startedAt) / 1000))); }, 1000);
function renderDock(){
  const el = $("#dock"), w = S.work, act = w && w.status === "active"; let h = "";
  if (act && !S.inW){
    const sc = setCount(w), r = S.rest, st = stepsOf(w), ci = r ? r.next : curIdx(st), nx = st[ci];
    const left = r ? Math.max(0, Math.ceil((r.end - Date.now()) / 1000)) : 0, over = r && r.beeped;
    h = `<button class="live m${w.m}${r ? (over ? " go" : " rest") : ""}" data-act="resume" type="button" aria-label="Повернутися до тренування">
      ${r ? ring(over ? 1 : left / r.total, 44, 5, over ? "var(--good)" : "var(--a1)", "lring") : ring(sc.n ? sc.d / sc.n : 0, 44, 5, "var(--a1)")}
      <span class="lt"><b>${r ? (over ? "Час! Наступний підхід" : `Відпочинок <span data-rt>${mmss(left)}</span>`) : "Тренування триває"}</b><span>${esc(wkName(w.w))} · ${sc.d}/${sc.n}${nx ? " · далі: " + esc(exOf(nx.k).name) : " · фініш"}</span></span>
      <span class="lgo">Повернутись ›</span></button>`;
  } else if (S.rest && act && S.inW && S.wmode !== "focus"){
    const left = Math.max(0, Math.ceil((S.rest.end - Date.now()) / 1000)), over = S.rest.beeped;
    h = `<div class="dockbar${over ? " over" : ""}">${ring(left / S.rest.total, 40, 5, over ? "var(--good)" : "var(--gold)", "rring")}<b data-rt>${mmss(left)}</b><span>${over ? "Час! Наступний підхід." : "Відпочинок"}</span><button class="btn sm" data-act="t30" data-d="30" type="button">+30 с</button><button class="btn sm" data-act="skiprest" type="button">Стоп</button></div>`;
  }
  el.innerHTML = h; el.hidden = !h;
}
/* Where the person was in a workout survives a reload or the app being closed by the phone */
function saveUI(){ try { const w = S.work; localStorage.setItem("tr2-ui", JSON.stringify(w && w.status === "active" ? {id:w.id, inW:S.inW, cur:S.cur, rest:S.rest} : null)); } catch(e){} }
function adoptActive(){
  if (S.adopted) return; S.adopted = true;
  if (!S.work){ const a = S.sessions.find(x => x.status === "active" && Date.now() - x.startedAt < 16 * 3600000 && !(S.pending && S.pending.id === x.id)); if (a){ S.work = JSON.parse(JSON.stringify(a)); S.work.ex = S.work.ex || {}; S.work.watch = S.work.watch || {}; S.prShown = {}; S.inW = false; } }
  if (!S.work || S.work.status !== "active") return;
  let ui = null; try { ui = JSON.parse(localStorage.getItem("tr2-ui") || "null"); } catch(e){}
  if (ui && ui.id === S.work.id){ S.inW = !!ui.inW; S.cur = ui.cur == null ? null : ui.cur; if (ui.rest && ui.rest.end > Date.now() - 15 * 60000) S.rest = ui.rest; if (S.inW) wakeOn(); }
}
/* Own number pad: the system keyboard is never opened for numbers, so iOS has no typing to offer to undo when the phone is shaken */
function openPad(o){ S.pad = Object.assign({s:o.val == null ? "" : fmt(o.val), fresh:true}, o); drawPad(); }
function drawPad(){
  const p = S.pad; if (!p) return;
  openSheet(`<div class="eyebrow">${esc(p.title)}</div><div class="padv"><b id="padv">${esc(p.s || "0")}</b><span>${esc(p.unit || "")}</span></div>
    ${p.step ? `<div class="row" style="justify-content:center"><button class="btn" data-act="padstep" data-d="-1" type="button">−${fmt(p.step)}</button><button class="btn" data-act="padstep" data-d="1" type="button">+${fmt(p.step)}</button></div>` : ""}
    <div class="pad">${["1", "2", "3", "4", "5", "6", "7", "8", "9", p.dec ? "," : "", "0", "⌫"].map(k => k ? `<button type="button" data-act="padk" data-v="${k}" aria-label="${k === "⌫" ? "Стерти" : k}">${k}</button>` : "<span></span>").join("")}</div>
    <button class="btn primary big" data-act="padok" type="button">Готово</button>`);
  S.pad = p;
}
function padKey(k){
  const p = S.pad; if (!p) return;
  if (k === "⌫"){ p.s = p.fresh ? "" : p.s.slice(0, -1); }
  else if (k === ","){ if (p.fresh) p.s = "0"; if (!p.s.includes(",")) p.s = (p.s || "0") + ","; }
  else { if (p.fresh) p.s = ""; if (p.s.replace(",", "").length < 6) p.s = (p.s === "0" ? "" : p.s) + k; }
  p.fresh = false; const el = $("#padv"); if (el) el.textContent = p.s || "0"; buzz(6);
}
function moveLater(k){
  const w = S.work; if (!w || !w.blocks) return false;
  const i = w.blocks.findIndex(b => b.items.includes(k)); if (i < 0) return false;
  const b = w.blocks[i];
  if (b.items.length > 1){ b.items = b.items.filter(x => x !== k); w.blocks.push({type:b.type, core:b.core, items:[k], rest:b.rest}); }
  else { if (i === w.blocks.length - 1) return false; w.blocks.splice(i, 1); w.blocks.push(b); }
  w.later = (w.later || 0) + 1; scheduleSave(); return true;
}
function saveWeightVal(v){
  if (!v || v < 30 || v > 250){ toast("Вкажи вагу в кілограмах"); return; }
  const next = Object.assign({}, S.weight); next[todayKey()] = Math.round(v * 10) / 10;
  saveDoc("metrics/weight", {e:next}, "Вагу записано").then(ok => { if (ok){ S.weight = next; S.rev++; keep(); } });
}

/* =================== render =================== */
function render(){
  document.body.classList.toggle("inw", !!(S.work && S.inW)); document.body.classList.toggle("inb", S.view === "build" && !(S.work && S.inW));
  document.querySelectorAll("nav.tab a").forEach(a => a.setAttribute("aria-current", a.dataset.tab === S.view ? "page" : "false"));
  main.className = "";
  if (S.noDb){ main.innerHTML = `<div class="card empty"><h3>Телефон не дає зберігати записи</h3><p class="muted">Так буває в приватному вікні або коли бракує місця. Відкрий додаток у звичайному вікні Safari чи Chrome і спробуй ще раз.</p><button class="btn" data-act="reload" type="button">Оновити сторінку</button></div>`; return; }
  if (!S.ldP || !S.ldS){ main.innerHTML = S.slow ? `<div class="card empty"><h3>Завантаження триває довше, ніж зазвичай</h3><p class="muted">Закрий додаток і відкрий знову. Записи лежать у телефоні, вони нікуди не дінуться.</p><button class="btn" data-act="reload" type="button">Оновити сторінку</button></div>` : `<div class="sk t"></div><div class="sk"></div><div class="sk"></div>`; return; }
  const onb = !!S.onb || !P(); document.body.classList.toggle("onbd", onb);
  if (onb){ main.innerHTML = viewOnb(); S.rendered = true; return; }
  if (S.work && S.inW) main.innerHTML = viewWorkout();
  else { main.className = "g2"; main.innerHTML = S.view === "build" ? viewBuild() : S.view === "plan" ? viewPlan() : S.view === "progress" ? viewProgress() : S.view === "awards" ? viewAwards() : S.view === "data" ? viewData() : viewToday(); }
  S.rendered = true; renderDock(); watchFigs(); saveUI(); tourMaybe();
}
const exRow = (k, m, tag) => { const e = exOf(k); return `<button class="exrow" data-act="ex" data-k="${esc(k)}" type="button">${figSVG(k, "mini", false)}<span><b>${esc(e.name)}</b><span>${esc(e.muscles || "")}</span></span><span class="t">${tag != null ? tag : esc(presTxt(e, m))}</span></button>`; };

function monthCard(st){
  const d = new Date(), ym = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"), goal = (S.settings.goal || 2) * 4, n = st.months[ym] || 0, left = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate();
  return `<section class="card"><div class="eyebrow">Виклик місяця</div><div class="row" style="gap:0;margin-top:8px"><b style="text-transform:capitalize">${esc(d.toLocaleDateString("uk-UA", {month:"long"}))}</b><b>: ${goal} ${plural(goal, "тренування", "тренування", "тренувань")}</b><span style="flex:1"></span><span class="pill ${n >= goal ? "ok" : "G"}">${n} / ${goal}</span></div><div class="bar" style="margin:10px 0 6px"><i style="width:${Math.min(100, Math.round(n / goal * 100))}%"></i></div><p class="tiny muted">${n >= goal ? "Виклик виконано. Так тримати!" : "До кінця місяця " + left + " " + plural(left, "день", "дні", "днів") + ". Ціль дорівнює тижневій, помноженій на 4."}</p></section>`;
}


const planRow = (k, tag) => { const e = exOf(k); return `<button class="exrow" data-act="ex" data-k="${esc(k)}" type="button">${figSVG(k, "mini", false)}<span><b>${esc(e.name)}${tag ? ` <span class="testtag">${tag}</span>` : ""}</b><span><span style="color:var(--hot)">Сила: ${esc(presTxt(e, "S"))}</span> · <span style="color:var(--cool)">Об'єм: ${esc(presTxt(e, "V"))}</span></span></span><span class="t"></span></button>`; };
function viewPlan(){
  const p = P(), pr = S.prefs || {}, self = isSelf();
  let h = weekCard() + ownSavedCard(); if (!self) h += `<section class="card span2"><div class="eyebrow">План · версія ${esc(p.version || 1)}</div><h2 style="font-family:var(--display);font-size:20px;margin-top:4px">${esc(p.title || "План")}</h2>${p.summary ? `<p style="margin-top:8px">${esc(p.summary)}</p>` : ""}
    <h4 style="margin:14px 0 6px;font-size:14px">Черга зараз</h4><div class="row">${queue().map((c, i) => `<span class="pill ${c.m}">${i + 1}. ${esc(wkName(c.w))} · ${esc(MODE(c.m).short)}</span>`).join("")}</div><p class="tiny muted" style="margin-top:6px">Першим іде те, чого найдовше не було і чого бракує за два тижні. Сила й об'єм чергуються.</p></section>`;
  for (const w in (self ? {} : p.workouts || {})){
    const wk = p.workouts[w], rs = resolve(w);
    h += `<section class="card"><h3>${esc(wk.name)}</h3>${wk.focus ? `<p class="muted small" style="margin:4px 0 10px">${esc(wk.focus)}</p>` : ""}`;
    wk.blocks.forEach((b, bi) => {
      h += `<div class="small muted" style="margin-top:14px;font-weight:600">${bi + 1}. ${esc(b.type)}${b.core ? " · є в короткому" : ""} · відпочинок ${b.restSec ? restTxt(b.restSec.S) + " / " + restTxt(b.restSec.V) : ""}</div>`;
      b.items.forEach((it, ii) => {
        if (typeof it === "string"){ h += planRow(it, exOf(it).base ? "база" : ""); return; }
        const cur = rs[bi] && rs[bi].items[ii];
        h += `<details class="slot"><summary class="small"><b>Вибір із ${it.pool.length}</b>${it.sets ? " · по " + it.sets + " підх." : ""}${it.light ? " · легко" : ""}<br><span class="muted">наступна: ${esc(exOf(cur).name)}</span></summary>${it.pool.map(k => planRow(k, pr[k] === -2 ? "не давати" : k === cur ? "наступна" : "")).join("")}</details>`;
      });
    });
    h += `</section>`;
  }
  const G = p.groups || {}, lib = p.exercises || {};
  h += `<section class="card span2 lib"><h3>Бібліотека вправ</h3><p class="tiny muted" style="margin:4px 0 6px">${Object.keys(lib).filter(k => !lib[k].off).length} вправ під твою анкету. Відкрий вправу, щоб побачити техніку, залишити нотатку або сказати, давати її частіше чи ні.</p>${Object.keys(G).map(g => { const ks = Object.keys(lib).filter(k => !lib[k].off && lib[k].grp === g); return `<details><summary>${esc(G[g])} · ${ks.length}</summary><ul class="exlist">${ks.map(k => `<li>${exRow(k, "S", pr[k] === 1 ? "частіше" : pr[k] === -2 ? "не давати" : "")}</li>`).join("")}</ul></details>`; }).join("")}</section>`;
  if (!self && p.rules && p.rules.length) h += `<section class="card"><h3>Правила</h3><ul class="rules" style="margin-top:10px">${p.rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul></section>`;
  h += `<section class="card"><h3>Розминка і завершення</h3>${p.warmup ? `<p class="small" style="margin-top:10px">${esc(p.warmup)}</p>` : ""}${p.finisher ? `<p class="small" style="margin-top:10px">${esc(p.finisher)}</p>` : ""}</section>`;
  if (!self && p.evidence && p.evidence.length) h += `<section class="card span2"><details><summary>Чому план саме такий: ${p.evidence.length} ${plural(p.evidence.length, "джерело", "джерела", "джерел")}</summary><ul class="ev">${p.evidence.map(e => `<li>${esc(e.t)}<br><a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.src)}</a></li>`).join("")}</ul></details></section>`;
  return h;
}

/* charts */
function lineChart(pts, aria, q){
  if (!pts.length) return "";
  const W = 600, H = 230, L = 58, R = 16, T = 26, B = 34;
  let lo = Math.min.apply(null, pts.map(p => p.v)), hi = Math.max.apply(null, pts.map(p => p.v));
  const pad = Math.max(q / 2, (hi - lo) * 0.2); lo = Math.max(0, Math.floor((lo - pad) / q) * q); hi = Math.ceil((hi + pad) / q) * q; if (/відсот/.test(aria)) hi = Math.min(hi, 100); if (hi <= lo) hi = lo + q;
  const x = i => pts.length === 1 ? (L + W - R) / 2 : L + (W - L - R) * i / (pts.length - 1), y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  let g = ""; for (let i = 0; i <= 4; i++){ const v = lo + (hi - lo) * i / 4; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#2A2F42"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${fmt(Math.round(v * 10) / 10)}</text>`; }
  const line = pts.map((p, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p.v).toFixed(1)).join(" "), lp = pts[pts.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}"><defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC043" stop-opacity=".26"/><stop offset="1" stop-color="#FFC043" stop-opacity="0"/></linearGradient></defs>${g}
    <path d="${line} L${x(pts.length - 1).toFixed(1)} ${H - B} L${x(0).toFixed(1)} ${H - B} Z" fill="url(#ar)"/><path d="${line}" fill="none" stroke="#FFC043" stroke-width="2.5" stroke-linejoin="round"/>
    ${pts.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${i === pts.length - 1 ? 6 : 4}" fill="${p.c || "#FFC043"}" stroke="#12141C" stroke-width="2"><title>${dateStr(p.t)}: ${fmt(p.v)}</title></circle>`).join("")}
    <text x="${Math.min(x(pts.length - 1), W - R - 2)}" y="${y(lp.v) - 12}" text-anchor="end" style="fill:#F3F5FA;font-weight:700">${fmt(lp.v)}</text>
    <text x="${x(0)}" y="${H - 8}" text-anchor="${pts.length === 1 ? "middle" : "start"}">${dateStr(pts[0].t)}</text>${pts.length > 1 ? `<text x="${x(pts.length - 1)}" y="${H - 8}" text-anchor="end">${dateStr(lp.t)}</text>` : ""}</svg>`;
}
function exPts(k){ const pts = []; for (const s of done().slice().reverse()){ if (!vrOk(s, k)) continue; const sets = ((s.ex && s.ex[k]) || []).filter(x => x.d && x.w && x.r); if (sets.length) pts.push({t:s.startedAt, v:Math.round(Math.max.apply(null, sets.map(x => e1rm(x.w, x.r))) * 10) / 10, c:s.m === "S" ? "#FF5A2B" : "#29D3F0"}); } return pts; }
function bestSet(k){ let b = null; for (const s of done()) if (vrOk(s, k)) for (const x of ((s.ex && s.ex[k]) || [])) if (x.d && x.w && x.r && (!b || e1rm(x.w, x.r) > b.v)) b = {v:e1rm(x.w, x.r), w:x.w, r:x.r, t:s.startedAt}; return b; }
function weeklyBars(){
  const N = 10, cur = weekStart(Date.now()), data = [];
  for (let i = N - 1; i >= 0; i--){ const ws = dayAdd(cur, -7 * i); data.push({ws, v:0, n:0}); }
  for (const s of done()){ const d = data.find(x => x.ws === weekStart(s.startedAt)); if (d){ d.v += tonnage(s) / 1000; d.n++; } }
  const W = 600, H = 200, L = 6, B = 32, T = 26, mx = Math.max(1, Math.max.apply(null, data.map(d => d.v))), bw = (W - L * 2) / N;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Тоннаж по тижнях, тонн">${data.map((d, i) => { const hgt = (H - T - B) * d.v / mx, x = L + i * bw + 6, y = H - B - hgt, curW = i === N - 1;
    return `<rect x="${x.toFixed(1)}" y="${(d.v ? y : H - B - 3).toFixed(1)}" width="${(bw - 12).toFixed(1)}" height="${(d.v ? hgt : 3).toFixed(1)}" rx="6" fill="${d.v ? (curW ? "#FFC043" : "#3A4260") : "#232738"}"/>${d.v ? `<text x="${(x + (bw - 12) / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle"${curW ? ` style="fill:#F3F5FA;font-weight:700"` : ""}>${d.v.toFixed(1).replace(".", ",")}</text>` : ""}${i % 2 === (N - 1) % 2 ? `<text x="${(x + (bw - 12) / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle">${dateStr(d.ws).slice(0, 5)}</text>` : ""}`; }).join("")}</svg>`;
}
function heat(){
  const N = 15, c = 15, g = 4, start = dayAdd(weekStart(Date.now()), -7 * (N - 1)), by = {}, td = dayAdd(Date.now(), 0);
  for (const a of acts()) by[dayAdd(a.t, 0)] = "A";
  for (const s of done()) by[dayAdd(s.startedAt, 0)] = s.m;
  let cells = "";
  for (let w = 0; w < N; w++) for (let d = 0; d < 7; d++){ const t = dayAdd(start, w * 7 + d); if (t > td) continue; const m = by[t];
    cells += `<rect x="${w * (c + g)}" y="${d * (c + g)}" width="${c}" height="${c}" rx="4" fill="${m === "S" ? "#FF5A2B" : m === "V" ? "#29D3F0" : m === "A" ? "#3DDC8A" : "#1F2333"}"${t === td ? ` stroke="#F3F5FA" stroke-width="1.5"` : ""}><title>${dateStr(t)}</title></rect>`; }
  return `<svg viewBox="-1 -1 ${N * (c + g)} ${7 * (c + g)}" style="width:100%;max-width:420px;height:auto;display:block" role="img" aria-label="Календар тренувань за 15 тижнів">${cells}</svg>`;
}
function muscleBars(){
  const cnt = {legs:0, chest:0, back:0, shoulders:0, arms:0, abs:0}, from = Date.now() - 28 * DAY;
  for (const s of done()){ if (s.startedAt < from) continue; for (const k in (s.ex || {})){ const g = mgOf(k); if (cnt[g] != null) cnt[g] += s.ex[k].filter(x => x.d).length; } }
  const mx = Math.max(1, Math.max.apply(null, Object.values(cnt)));
  return Object.keys(cnt).map(g => `<div class="mrow"><span>${MG[g]}</span><div class="bar"><i style="width:${Math.round(cnt[g] / mx * 100)}%"></i></div><b>${cnt[g]}</b></div>`).join("");
}
function avgWin(obj, toMs, from, days){ let s = 0, n = 0; for (const d in (obj || {})){ const age = (toMs - new Date(d + "T12:00:00").getTime()) / DAY; if (age >= from && age < from + days && obj[d] != null){ s += obj[d]; n++; } } return n ? s / n : null; }

function volCard(){
  const cw = weekStart(Date.now()), prev = S.volWk ? S.volWk === "prev" : weekVolume(cw).n === 0 && weekVolume(dayAdd(cw, -7)).n > 0, ws = prev ? dayAdd(weekStart(Date.now()), -7) : weekStart(Date.now()), r = weekVolume(ws), k = (S.settings.goal || 2) / 2;
  const rows = VG.map(([g, n, a, b]) => ({g, n, s:r.v[g], a:Math.max(1, Math.round(a * k)), b:Math.max(2, Math.round(b * k))}));
  const M = Math.max(14, ...rows.map(x => x.b + 4), ...rows.map(x => x.s));
  const stt = x => x.s === 0 ? ["v-no", "не було", "var(--hot)"] : x.s < x.a ? ["v-lo", "мало", "var(--gold)"] : x.s > x.b ? ["v-hi", "забагато", "var(--vio)"] : ["v-ok", "у нормі", "var(--good)"];
  const lst = a => a.map(x => x.n.toLowerCase()).join(", "), no = rows.filter(x => x.s === 0), lo = rows.filter(x => x.s > 0 && x.s < x.a), hi = rows.filter(x => x.s > x.b);
  const who = prev ? "Минулого тижня" : "Цього тижня";
  let note = !r.n ? who + " тренувань " + (prev ? "не було." : "ще не було.") : !no.length && !lo.length && !hi.length ? "Усі групи в нормі. Так тримати." :
    [no.length ? who + " не тренувались: " + lst(no) + "." : "", lo.length ? "Замало підходів: " + lst(lo) + "." : "", hi.length ? "Забагато: " + lst(hi) + "." : ""].filter(Boolean).join(" ") + (!prev && (no.length || lo.length) ? " Черга вже ставить їх уперед." : "");
  const d2 = t => new Date(t).toLocaleDateString("uk-UA", {day:"numeric", month:"long"});
  return `<section class="card"><h3>Обсяг за тиждень</h3>
    <div class="volseg" style="margin:10px 0 6px"><button type="button" data-act="volwk" data-v="cur" aria-pressed="${!prev}">Цей тиждень</button><button type="button" data-act="volwk" data-v="prev" aria-pressed="${prev}">Минулий</button></div>
    <p class="tiny muted" style="margin-bottom:8px">${new Date(ws).getMonth() === new Date(dayAdd(ws, 6)).getMonth() ? new Date(ws).getDate() + "–" + d2(dayAdd(ws, 6)) : d2(ws) + " – " + d2(dayAdd(ws, 6))}, ${r.n} ${plural(r.n, "тренування", "тренування", "тренувань")}. Робочі підходи на кожну групу.</p>
    <div>${rows.map(x => { const t = stt(x); return `<div class="vrow"><span>${x.n}</span><div class="vtrack" role="img" aria-label="${x.n}: ${x.s} підходів, норма ${x.a}–${x.b}"><span class="norm" style="left:${x.a / M * 100}%;width:${(x.b - x.a) / M * 100}%"></span><i style="width:${Math.min(x.s, M) / M * 100}%;background:${t[2]}"></i></div><b>${x.s}</b><em class="${t[0]}">${t[1]}</em></div>`; }).join("")}</div>
    <p class="tiny muted" style="margin-top:6px">Світла зона на смужці показує норму на тиждень при ${S.settings.goal || 2} ${plural(S.settings.goal || 2, "тренуванні", "тренуваннях", "тренуваннях")}.</p>
    <div class="note" style="margin-top:8px">${esc(note)}</div></section>`;
}
function viewProgress(){
  const d = done(), st = stats(), wl = weightList(), lastW = wl[wl.length - 1], all = S.sessions.filter(s => s.status === "done");
  let h = d.length ? "" : `<section class="card span2 empty"><h3>Тут буде твій прогрес</h3><p class="muted">Після першого завершеного тренування з'являться календар, тоннаж по тижнях, графіки ваг і рекорди. Відновлення м'язів і дані годинника вже працюють.</p><a class="btn" href="#today">До тренування</a></section>`;
  h += `<section class="stats span2"><div class="stat"><b>${st.count}</b><span>тренувань</span></div><div class="stat"><b>${(st.totalTon / 1000).toFixed(1).replace(".", ",")} т</b><span>тоннаж за весь час</span></div><div class="stat"><b>${st.prs}</b><span>рекордів</span></div><div class="stat"><b>${Math.round(st.mins / 60)} год</b><span>у залі</span></div></section>`;
  h += `<button class="recapb" data-act="recap" data-v="year" type="button"><b>Підсумок року</b><span>Тонни, рекорди, улюблені вправи</span></button>` + insCard() + recCard() + healthCard() + goalCard() + webCard();
  h += `<section class="card"><h3>Календар</h3><div style="margin-top:12px">${heat()}</div><div class="legend"><span><i style="background:#FF5A2B"></i>сила</span><span><i style="background:#29D3F0"></i>об'єм</span><span><i style="background:#3DDC8A"></i>активність</span><span>останні 15 тижнів, згори понеділок</span></div></section>`;
  h += `<section class="card chart"><h3>Тоннаж по тижнях, т</h3><div style="margin-top:10px">${weeklyBars()}</div></section>`;
  const opts = []; for (const k in (P().exercises || {})) if (P().exercises[k].kind === "weight" && d.some(s => s.ex && s.ex[k] && s.ex[k].some(x => x.d && x.w && x.r))) opts.push(k);
  if (!S.chartEx || !opts.includes(S.chartEx)) S.chartEx = opts[0] || null;
  if (S.chartEx){ const b = bestSet(S.chartEx);
    h += `<section class="card chart"><h3>Прогрес у вправі</h3><div class="field" style="margin:10px 0"><select id="chartSel" data-in="chart" aria-label="Вправа">${opts.map(k => `<option value="${esc(k)}"${k === S.chartEx ? " selected" : ""}>${esc(exOf(k).name)}</option>`).join("")}</select></div>${lineChart(exPts(S.chartEx), "Розрахунковий максимум на один повтор", 5)}
      <div class="legend"><span>Розрахунковий максимум на 1 повтор, кг</span><span><i style="background:#FF5A2B;border-radius:50%"></i>сила</span><span><i style="background:#29D3F0;border-radius:50%"></i>об'єм</span></div>${b ? `<p class="small muted" style="margin-top:8px">Найкращий підхід: <b style="color:var(--ink)">${fmt(b.w)} кг × ${b.r}</b>, ${dateStr(b.t)}</p>` : ""}</section>`; }
  h += volCard();
  h += bwCard(true);
  const mixed = all.map(s => ({t:s.startedAt, s})).concat(acts().map(a => ({t:a.t, a}))).sort((x, y) => y.t - x.t);
  const actRow = a => `<button class="hrow" data-act="actopen" data-id="${esc(a.id)}" type="button"><span><span class="d">${esc(dateLong(a.t))} · ${esc(actName(a))}</span><br><span class="m">${[a.min + " хв", (AINT[a.int] || AINT[1])[0].toLowerCase(), a.watch && a.watch.avg ? "пульс " + a.watch.avg : null, a.watch && a.watch.dist ? fmt(a.watch.dist) + " км" : null].filter(Boolean).join(" · ")}</span></span><span class="acttag">Активність</span></button>`;
  h += `<section class="card span2"><h3>Історія</h3><div class="hist" style="margin-top:12px">${mixed.length ? mixed.map(o => { if (o.a) return actRow(o.a); const s = o.s, ton = tonnage(s), dm = durMin(s);
    return `<button class="hrow" data-act="sess" data-id="${esc(s.id)}" type="button"${s.test ? ` style="opacity:.6"` : ""}><span><span class="d">${esc(dateLong(s.startedAt))}</span>${s.test ? `<span class="testtag">пробне</span>` : `<span class="scorepill" aria-label="Оцінка ${scoreOf(s).total} зі 100">${scoreOf(s).total}${deepUnseen(s) ? " · новий розбір" : ""}</span>`}<br><span class="m">${[dm ? dm + " хв" : null, ton ? ton.toLocaleString("uk-UA") + " кг" : null, s.watch && s.watch.avg ? "пульс " + s.watch.avg : null].filter(Boolean).join(" · ")}</span></span><span class="pill ${esc(s.m)}">${esc(wkName(s.w))} · ${esc(MODE(s.m).short)}</span></button>`; }).join("") : `<p class="muted">Тут з'являться завершені тренування.</p>`}</div></section>`;
  return h;
}
function viewAwards(){
  const st = stats(), lv = st.lv, pct = (st.xp - lv.from) / (lv.to - lv.from);
  let h = `<section class="card lvl span2"><div class="lvring">${ring(pct, 104, 9, "var(--gold)")}<div><b>${lv.n}</b><span>рівень</span></div></div><div><h2>${esc(lv.name)}</h2><div class="bar" style="margin:10px 0 6px"><i style="width:${Math.round(pct * 100)}%"></i></div><p class="small muted">${st.xp - lv.from} / ${lv.to - lv.from} досвіду до рівня ${lv.n + 1}${lv.next !== lv.name ? " · " + esc(lv.next) : ""}</p><p class="tiny muted" style="margin-top:6px">Підхід дає 10 досвіду, тренування 50, рекорд 25, повернення після паузи 40.</p></div></section>`;
  h += `<section class="stats span2"><div class="stat"><b>${awardCount(st)}/${awardTotal}</b><span>нагород</span></div><div class="stat"><b>${st.streak}</b><span>тижнів поспіль</span></div><div class="stat"><b>${st.bestStreak}</b><span>найдовша серія</span></div><div class="stat"><b>${st.prs}</b><span>рекордів</span></div></section>`;
  for (const c in CATS) h += `<section class="card${c === "sec" ? " span2" : ""}"><h3>${CATS[c]}</h3>${c === "sec" ? `<p class="tiny muted" style="margin-top:4px">Умови приховані. Відкриваються самі, коли здобудеш.</p>` : ""}<div class="badges">${FAM.filter(f => f.cat === c).map(f => badgeHTML(f, st)).join("")}</div></section>`;
  h += eggCard();
  h += `<section class="card span2"><h3>Налаштування</h3><div class="sw"><span>Ціль на тиждень, тренувань</span><span class="gstep"><button class="ib" data-act="goal" data-d="-1" type="button" aria-label="Менше">−</button><b>${S.settings.goal || 2}</b><button class="ib" data-act="goal" data-d="1" type="button" aria-label="Більше">+</button></span></div>
    <div class="sw"><span>Жарти манекена</span><span class="seg fun">${[[2, "Так"], [1, "Рідше"], [0, "Без"]].map(([v, l]) => `<button type="button" data-act="fun" data-v="${v}" aria-pressed="${funLv() === v}">${l}</button>`).join("")}</span></div>
    <div class="sw"><span>Час на тренування</span><button class="btn sm" data-act="limset" type="button">${S.settings.limit ? S.settings.limit + " хв" : "Без межі"}</button></div>
    <div class="sw"><span>Що журнал знає про тебе</span><button class="btn sm" data-act="know" type="button">Відкрити</button></div>
    <div class="sw"><span>Звук наприкінці відпочинку</span><button class="btn sm" data-act="sound" type="button" aria-pressed="${!!S.settings.sound}">${S.settings.sound ? "Увімкнено" : "Вимкнено"}</button></div>
    <div class="sw"><span>Підказка «Як вести тренування»</span><button class="btn sm" data-act="help" type="button">Показати</button></div>
    <div class="sw"><span>Збереження в телефоні</span><span class="small ${S.saveErr ? "" : "muted"}" style="${S.saveErr ? "color:var(--hot)" : ""}">${S.saveErr ? "помилка: " + esc(S.saveErr) : S.lastSave ? "працює, останнє о " + new Date(S.lastSave).toLocaleTimeString("uk-UA", {hour:"2-digit", minute:"2-digit"}) : "готове"}</span></div></section>`;
  return h;
}

/* =================== workout =================== */
function curIdx(st){
  if (S.cur == null || S.cur > st.length){ const i = st.findIndex(s => !S.work.ex[s.k][s.i].d); S.cur = i < 0 ? st.length : i; }
  return S.cur;
}
function nextUndone(st, from){ let i = st.findIndex((s, j) => j > from && !S.work.ex[s.k][s.i].d); if (i < 0) i = st.findIndex(s => !S.work.ex[s.k][s.i].d); return i < 0 ? st.length : i; }
function hintFor(k, w){
  const e = exOf(k), sg = suggest(k, w.m, w.id), nt = (S.notes || {})[k];
  let h = sg.last ? `Минулого разу (${esc(dateStr(sg.last.s.startedAt))}): ${esc(setsTxt(sg.last.sets, e))}. <b>${esc(sg.text)}</b>` : sg.other ? `Інший режим (${esc(dateStr(sg.other.s.startedAt))}): ${esc(setsTxt(sg.other.sets, e))}. <b>${esc(sg.text)}</b>` : `<b>${esc(sg.text)}</b>`;
  if (e.note) h += " " + esc(e.note);
  if (nt) h += `<br><span style="color:var(--gold)">Моя нотатка: ${esc(nt)}</span>`;
  return h;
}
function feelBar(){
  const a = S.askFeel, w = S.work; if (!a || !w || !w.ex[a.k] || !w.ex[a.k][a.i] || w.ex[a.k][a.i].f) return "";
  return `<div class="feelbar full"><div class="small"><b>Записала.</b> Як дався цей підхід? <span class="muted">Від відповіді залежить вага наступного разу.</span></div><div class="seg">${[[1, "Легко"], [2, "В самий раз"], [3, "Важко"]].map(([v, l]) => `<button type="button" data-act="feel" data-v="${v}">${l}</button>`).join("")}</div></div>`;
}
function viewWorkout(){
  const w = S.work, isEdit = w.status === "done", st = stepsOf(w), sc = setCount(w), mode = isEdit ? "list" : S.wmode;
  let body;
  if (mode === "list") body = viewList(w, isEdit);
  else { const ci = curIdx(st); body = ci >= st.length ? `<section class="card">${finishPanel(w, false, st)}</section>` : S.rest ? viewRest(w, st) : (!w.warm && !sc.d) ? viewWarm(w, st) : viewStep(w, st, ci); }
  return `<div class="wk m${w.m}"><header class="wkh"><div class="wkrow">
    ${isEdit ? `<button class="ib" data-act="close" type="button" aria-label="Зберегти й закрити">‹</button>` : `<button class="btn sm" data-act="pause" type="button" aria-label="Згорнути тренування">⌄ Згорнути</button>`}
    <div class="wkt"><b>${esc(wkName(w.w))} · ${esc(MODE(w.m).short)}${w.variant && w.variant !== "full" ? " · " + esc(VARIANT[w.variant].name) : ""}${w.test ? " · пробне" : ""}</b><span>${isEdit ? "Редагування · " + esc(dateLong(w.startedAt)) : `<span id="elapsed">${mmss(Math.max(0, Math.floor((Date.now() - w.startedAt) / 1000)))}</span>`} · <span id="progtxt">${sc.d}/${sc.n}</span> <span id="savest" class="save${S.saveState === "err" ? " err" : S.saveState === "pending" ? " pend" : ""}" role="status" aria-label="${esc(saveLabel() || "збережено")}">${esc(saveLabel())}</span></span></div>
    ${isEdit ? "" : `<div class="seg2" role="group" aria-label="Вигляд"><button data-act="wmode" data-v="focus" type="button" aria-pressed="${mode === "focus"}">Фокус</button><button data-act="wmode" data-v="list" type="button" aria-pressed="${mode === "list"}">Список</button></div>`}
    </div><div class="prog"><i id="progbar" style="width:${sc.n ? Math.round(sc.d / sc.n * 100) : 0}%"></i></div></header>${body}</div>`;
}
function viewWarm(w, st){
  const s = st[0], e = exOf(s.k), x = w.ex[s.k][s.i], wu = warmups(Math.max.apply(null, w.ex[s.k].map(q => q.w || 0)), barOf(s.k));
  return `<section class="card" style="display:grid;gap:12px"><div class="eyebrow">Крок 0 · Розминка</div><h2 style="font-family:var(--display);font-size:22px;line-height:1.15">Спочатку розігрійся</h2>
    <p>${esc(P().warmup || "5 хвилин легкої розминки і 2–3 розминкові підходи першої вправи.")}</p>
    ${wu ? `<div class="note">Розминкові підходи для «${esc(e.name)}»: <b>${wu}</b></div>` : ""}
    ${w.variant === "light" ? `<div class="note">Легкий день. Ваги вже зменшені приблизно на 10%. Залишай запас 3 повтори.</div>` : ""}
    <div class="srow">${figSVG(s.k, "mini", false)}<div><b>Перша вправа: ${esc(e.name)}</b><span>${w.ex[s.k].length} підх.${x.w ? " · " + fmt(x.w) + " кг" : ""}</span></div></div>
    <button class="btn primary big" data-act="warm" type="button">Розминку зроблено. До підходу</button>
    <button class="btn ghost sm" data-act="help" type="button">Як вести тренування в журналі</button></section>`;
}
function schemeLine(k, w, cur){
  const arr = w.ex[k]; if (!arr.some(x => x.t)) return ""; const sc = schemeOf(k, w.m);
  return `<div><div class="tiny muted" style="margin-bottom:4px">${esc(sc ? sc.name + ". " + (sc.note || "") : "Схема підходів")}</div><div class="scheme">${arr.map((x, i) => `<span class="${i === cur ? "c" : x.d ? "d" : ""}">${x.w ? fmt(x.w) + "×" : ""}${x.d ? fmt(x.r) : x.t || "?"}</span>`).join("")}</div></div>`;
}
function viewStep(w, st, ci){
  const s = st[ci], e = exOf(s.k), x = w.ex[s.k][s.i], p = presc(e, w.m), n = w.ex[s.k].length, rir = (e.rir || {})[w.m], nx = st[ci + 1];
  if (!S.D || S.D.k !== s.k || S.D.i !== s.i) { const lw = x.d ? x.w : liveW(w, s.k, s.i); S.D = {k:s.k, i:s.i, w:lw, lw, r:x.r != null ? x.r : repGuess(w, s.k, s.i, lw)}; } if (!x.d) S.D.g = repGuess(w, s.k, s.i, S.D.w);
  const bar = barOf(s.k), showW = !isTime(e) || e.wt, tg = tgtOf(x, p), blocksN = st[st.length - 1].bn;
  let dots = "", rd = -1;
  st.forEach((q, j) => { if (q.bn !== s.bn) return; if (q.i !== rd){ dots += (rd >= 0 ? "</span>" : "") + `<span class="rd">`; rd = q.i; } const qx = w.ex[q.k][q.i];
    dots += `<button class="dot${qx.d ? (qx.pr ? " p" : " d") : ""}${j === ci ? " c" : ""}" data-act="goto" data-i="${j}" type="button" aria-label="${esc(exOf(q.k).name)}, підхід ${q.i + 1}"></button>`; });
  if (rd >= 0) dots += "</span>";
  const light = (w.blocks || []).length && e.grp === "chest" && WK(w.w).accent === "back";
  return `<section class="step">
    <div class="full"><div class="eyebrow">${s.multi ? "Блок" : "Вправа"} ${s.bn} з ${blocksN} · ${esc(s.b.type)}${x.d ? "" : " · ще ≈ " + leftMin(w) + " хв"}${s.multi ? ` · коло ${s.i + 1} з ${s.rounds}` : ""}</div><div class="dots" style="margin-top:8px">${dots}</div></div>
    ${feelBar()}
    ${propBar() || formProp(w)}${S.subq && S.subq.to === s.k ? subBar() : ""}<div class="stage">${stage3(s.k)}<button class="btn sm techbtn" data-act="ex" data-k="${esc(s.k)}" type="button">Техніка</button></div>
    <div style="display:grid;gap:12px">
      <div><h2>${esc(e.name)}</h2><div class="row" style="margin-top:8px"><span class="pill ${w.m}">Підхід ${s.i + 1} з ${n}</span>${rir ? `<span class="chip">запас ${esc(rir)} повт.</span>` : ""}${e.base ? `<span class="chip">базова</span>` : ""}${canVr(s.k) ? `<button class="chip vrb" data-act="vr" data-k="${esc(s.k)}" type="button">⚙ ${esc(vrList(s.k).length > 1 ? vrName(s.k) : "інший тренажер?")}</button>` : ""}</div></div>
      ${(() => { const q = st.filter(z => w.ex[z.k][z.i].d).length, N = st.length; return x.d ? "" : sayLine(q === N - 1 ? quip("last", w.id) : q === Math.floor(N / 2) ? quip("half", w.id) : isTime(e) && s.i === 0 ? quip("plank", w.id + s.k) : ""); })()}
      <div class="now"><span>${x.d ? "Цей підхід уже записано" : "Зараз зроби"}</span><b class="big">${showW && (x.d ? x.w : S.D.lw) ? fmt(x.d ? x.w : S.D.lw) + " кг × " : ""}${tg} ${unitR(e)}${e.perSide ? " / бік" : ""}</b>${x.d ? "" : guessLine(w, s.k, s.i, S.D.w) + whyLive(w, s.k, s.i)}${light ? `<span>Легко й повільно, на розтяг. Без відмови.</span>` : ""}${(() => { const ls = lastFor(s.k, null, w.id), px = ls && ls.sets[s.i]; return px ? `<span class="prev">Минулого разу, підхід ${s.i + 1}: <b>${px.w ? fmt(px.w) + " кг × " : ""}${fmt(px.r)} ${unitR(e)}</b></span>` : ""; })()}</div>
      <div><div class="eyebrow" style="margin-bottom:6px">Як вийшло? Торкнись числа, щоб змінити</div><div class="steppers${showW ? "" : " one"}">
        ${showW ? `<div class="stp"><label for="fw">${e.kind === "bw" ? "Додаткова вага, кг" : "Вага, кг"}</label><div class="stprow"><button data-act="stp" data-f="w" data-d="-1" type="button" aria-label="Менше ваги">−</button><button class="numv" id="fw" data-act="pad" data-f="w" type="button" aria-label="Вага, ввести число">${esc(fmt(S.D.w)) || "—"}</button><button data-act="stp" data-f="w" data-d="1" type="button" aria-label="Більше ваги">+</button></div></div>` : ""}
        <div class="stp"><label for="fr">${isTime(e) ? "Секунди" : "Повторення"}</label><div class="stprow"><button data-act="stp" data-f="r" data-d="-1" type="button" aria-label="Менше">−</button><button class="numv" id="fr" data-act="pad" data-f="r" type="button" aria-label="${isTime(e) ? "Секунди" : "Повторення"}, ввести число">${esc(fmt(S.D.r)) || "—"}</button><button data-act="stp" data-f="r" data-d="1" type="button" aria-label="Більше">+</button></div></div>
      </div></div>
      <p class="tiny muted" id="plates" style="text-align:center;min-height:16px">${esc(plates(S.D.w, bar))}</p>
      <button class="btn primary big" data-act="done" type="button">${x.d ? "Оновити запис" : "✓ Підхід зроблено"}</button>
      <p class="tiny muted center">${x.d ? "" : s.last ? "Далі піде відпочинок " + restTxt(s.rest) + (nx ? ", потім: " + esc(exOf(nx.k).name) : "") + "." : nx ? "Далі без паузи: " + esc(exOf(nx.k).name) + "." : ""}</p>
      <div class="row bsy">${x.d ? "" : `<button class="btn sm" data-act="saywords" type="button">Словами</button>`}<button class="btn sm" data-act="busy" data-k="${esc(s.k)}" type="button">Зайнято?</button>${e.kind === "weight" ? `<button class="btn sm" data-act="why" data-k="${esc(s.k)}" type="button">Чому така вага?</button>` : ""}</div>
      <div class="sub3"><button class="ib" data-act="nav" data-d="-1" type="button" aria-label="Попередній підхід">‹</button><button class="btn" data-act="more" data-k="${esc(s.k)}" type="button">⋯ Ще дії</button><button class="ib" data-act="nav" data-d="1" type="button" aria-label="Наступний підхід">›</button></div>
      ${schemeLine(s.k, w, s.i)}
      <p class="hint">${hintFor(s.k, w)}</p>
    </div></section>`;
}
function viewRest(w, st){
  const r = S.rest, left = Math.max(0, Math.ceil((r.end - Date.now()) / 1000)), nx = st[r.next], e = nx ? exOf(nx.k) : null, x = nx ? w.ex[nx.k][nx.i] : null, p = nx ? presc(e, w.m) : null;
  const nq = setCount(w).d; return `<section class="rest">${feelBar()}${propBar()}<div class="eyebrow">Відпочинок</div>
    <div class="bigring">${ring(left / r.total, 230, 12, "var(--a1)", "rring")}<div class="rtv"><b id="rt">${mmss(left)}</b><span>дихай рівно</span></div></div><p class="tiny muted" style="margin:0">До кінця тренування ≈ ${leftMin(w)} хв</p>
    <div class="row" style="justify-content:center"><button class="btn sm" data-act="t30" data-d="-15" type="button">−15 с</button><button class="btn sm" data-act="t30" data-d="30" type="button">+30 с</button><button class="btn primary" data-act="skiprest" type="button">Далі зараз</button></div>
    ${r.why ? `<p class="small">${esc(r.why)}</p>` : ""}${S.gline ? `<p class="small muted">${esc(S.gline)}</p>` : ""}${S.prop ? "" : formProp(w)}${S.restSay || (nq % 3 === 1 ? sayLine(quip("rest", w.id + nq)) : "")}
    ${nx ? `<div class="card">${nx.i === 0 ? `<div class="stage" style="margin-bottom:10px">${stage3(nx.k)}</div>` : ""}<div class="eyebrow">${nx.i === 0 ? "Наступна вправа. Можна йти до тренажера" : "Далі"}</div><div class="srow" style="margin-top:8px">${figSVG(nx.k, "mini", false)}<div><b>${esc(e.name)}</b><span>підхід ${nx.i + 1} з ${w.ex[nx.k].length}${x.w ? " · " + fmt(liveW(w, nx.k, nx.i) || x.w) + " кг" : ""} · ціль ${tgtOf(x, p)} ${unitR(e)}</span></div></div>
      ${nx.i === 0 ? `<div class="nextact"><button class="btn sm" data-act="later" data-k="${esc(nx.k)}" type="button">Зайнято, пізніше</button><button class="btn sm" data-act="swap" data-k="${esc(nx.k)}" type="button">Замінити</button></div>${altBox(w, nx.k)}` : ""}</div>` : ""}</section>`;
}
const wf = (f, label, v) => `<div class="field"><label>${label}</label><button class="wcell${v == null ? " ph" : ""}" data-act="padw" data-f="${f}" type="button">${v == null ? "вписати" : esc(fmt(v))}</button></div>`;
function finishPanel(w, isEdit, st){
  const sc = setCount(w), wt = w.watch || {};
  return `${isEdit ? "" : `<div class="eyebrow">Фініш</div><h3 style="margin:4px 0 10px;font-size:18px">${sc.d === sc.n ? "Усі підходи зроблено" : "Зроблено " + sc.d + " з " + sc.n + " підходів"}</h3><div class="sum" style="margin-bottom:12px"><div><b>${sc.d}</b><span>підходів</span></div><div><b>${(tonnage(w) / 1000).toFixed(1).replace(".", ",")} т</b><span>тоннаж</span></div><div><b>${Math.round((Date.now() - w.startedAt) / 60000)}</b><span>хвилин</span></div></div>
    <div class="row" style="margin-bottom:14px"><button class="btn sm" data-act="addex" type="button">+ Є сили? Додати вправу</button>${st && sc.d < sc.n ? `<button class="btn sm" data-act="backsets" type="button">Повернутись до підходів</button>` : ""}</div>`}
    <h4 style="font-size:14px">Дані з годинника (необов'язково)</h4><p class="tiny muted" style="margin:2px 0 8px">Цифри з підсумку тренування. Можна вписати пізніше через «Історію».</p>
    <div class="grid2">${wf("dur", "Тривалість, хв", wt.dur) + wf("avg", "Середній пульс", wt.avg) + wf("max", "Максимальний пульс", wt.max) + wf("kcal", "Активні ккал", wt.kcal)}</div>
    <div class="field" style="margin-top:10px"><label for="notes">Нотатки: самопочуття, що було незручно</label><textarea id="notes" rows="3" data-in="notes">${esc(w.notes || "")}</textarea></div>
    <div class="sw" style="margin-top:6px"><span>Пробне тренування<br><span class="tiny muted">Не піде в прогрес, нагороди й поради щодо ваги</span></span><button class="switch" role="switch" aria-checked="${!!w.test}" aria-label="Пробне тренування" data-act="testflag" type="button"><i></i></button></div>
    <div class="row" style="margin-top:10px">${isEdit ? `<button class="btn primary" data-act="close" type="button" style="flex:1">Готово</button>` : `<button class="btn primary" data-act="finish" type="button" style="flex:1">Завершити тренування</button>`}<button class="btn danger" data-act="del" type="button">Видалити</button></div>`;
}
function viewList(w, isEdit){
  const st = stepsOf(w), seen = {}; let h = "";
  if (w.variant === "light" && !isEdit) h += `<div class="note">Легкий день. Ваги вже зменшені приблизно на 10%. Залишай запас 3 повтори.</div>`;
  if (!isEdit) h += `<div class="note">Торкнись ваги чи повторень, щоб поставити число, і натисни ✓ праворуч. Так записується кожен підхід.</div>`;
  if (!isEdit && P().warmup) h += `<details class="card"><summary>Розминка</summary><p class="small">${esc(P().warmup)}</p></details>`;
  let bn = 0;
  for (const s of st){
    if (seen[s.k]) continue;
    if (s.bn !== bn){ if (bn) h += `</article>`; bn = s.bn; h += `<article class="card block"><header><span class="bt">${s.multi ? "Блок" : "Вправа"} ${s.bn} · ${esc(s.b.type)}</span><span class="tiny muted">відпочинок ${s.multi ? "після кола " : ""}${restTxt(s.rest)}</span></header>`; }
    seen[s.k] = 1;
    const e = exOf(s.k), p = presc(e, w.m), rir = (e.rir || {})[w.m];
    h += `<div class="ex"><div class="ex-top"><button data-act="ex" data-k="${esc(s.k)}" type="button" aria-label="Техніка">${figSVG(s.k, "mini", false)}</button><div><h4>${esc(e.name)}</h4><div class="row" style="margin-top:3px;gap:6px"><span class="target">${esc((w.targets && w.targets[s.k]) || presTxt(e, w.m))}</span>${rir ? `<span class="chip">запас ${esc(rir)}</span>` : ""}</div></div></div>
      ${isEdit ? "" : `<p class="hint" style="margin-top:6px">${hintFor(s.k, w)}</p>`}<div class="sets">${w.ex[s.k].map((x, i) => `<div class="set${x.d ? " done" : ""}"><span class="n">${i + 1}</span>
        <button class="cell${x.w == null ? " ph" : ""}" data-act="padl" data-f="w" data-k="${esc(s.k)}" data-i="${i}" type="button" aria-label="Вага, підхід ${i + 1}">${x.w == null ? (e.kind === "weight" ? "кг" : "0") : esc(fmt(x.w))}</button><span class="u">${e.kind === "weight" ? "кг" : "+кг"}</span>
        <button class="cell${x.r == null ? " ph" : ""}" data-act="padl" data-f="r" data-k="${esc(s.k)}" data-i="${i}" type="button" aria-label="Повторення, підхід ${i + 1}">${x.r == null ? (x.t || p.max) : esc(fmt(x.r))}</button><span class="u">${unitR(e)}</span>
        <button class="tick" type="button" data-act="tick" data-k="${esc(s.k)}" data-i="${i}" aria-label="Підхід ${i + 1} виконано" aria-pressed="${!!x.d}">✓</button></div>`).join("")}</div>
      ${isEdit ? "" : `<div class="row" style="margin-top:8px"><button class="btn sm" data-act="more" data-k="${esc(s.k)}" type="button">Ще: підхід, заміна, пропуск</button></div>`}</div>`;
  }
  if (bn) h += `</article>`;
  if (!isEdit && P().finisher) h += `<details class="card"><summary>Наприкінці, за бажанням</summary><p class="small">${esc(P().finisher)}</p></details>`;
  return h + `<section class="card">${finishPanel(w, isEdit, null)}</section>`;
}
function updateProgress(){
  if (!S.work) return; const sc = setCount(S.work), b = $("#progbar"), t = $("#progtxt");
  if (b) b.style.width = (sc.n ? Math.round(sc.d / sc.n * 100) : 0) + "%"; if (t) t.textContent = sc.d + "/" + sc.n;
}
function checkPR(k, x){
  const e = exOf(k); if (e.kind !== "weight" || !x.w || !x.r || S.prShown[k]) return false;
  let best = 0; for (const s of done()){ if (s.id === S.work.id || !vrOk(s, k)) continue; for (const y of ((s.ex && s.ex[k]) || [])) if (y.d && y.w && y.r) best = Math.max(best, e1rm(y.w, y.r)); }
  if (best > 0 && e1rm(x.w, x.r) > best + 0.01){ S.prShown[k] = true; x.pr = true; return true; }
  return false;
}
function doneStep(){
  const w = S.work, st = stepsOf(w), s = st[S.cur]; if (!s || !S.D) return;
  const e = exOf(s.k), arr = w.ex[s.k], x = arr[s.i], was = x.d;
  if (e.kind === "weight" && !S.D.w){ toast("Вкажи вагу"); const f = $("#fw"); if (f) f.focus(); return; }
  if (!S.D.r){ toast(isTime(e) ? "Вкажи секунди" : "Вкажи повторення"); return; }
  const gg = S.D.g; x.w = S.D.w; x.r = S.D.r; x.d = true; if (!was){ x.at = Date.now(); w.seq = w.seq || []; if (!w.seq.includes(s.k)) w.seq.push(s.k); } if (gg) x.g = gg;
  S.gline = !gg || was ? "" : gg === x.r ? "Прогноз збувся: " + gg + "." : "Прогноз був " + gg + ", вийшло " + x.r + (x.r > gg ? ". Сильніше, ніж я думала." : ". Врахую в наступному підході.");
  if (x.w != null && !x.t) for (let j = s.i + 1; j < arr.length; j++) if (!arr[j].d && !arr[j].t) arr[j].w = x.w;
  const pr = checkPR(s.k, x);
  S.askFeel = was ? null : {k:s.k, i:s.i}; S.prop = null; S.restSay = "";
  scheduleSave(); buzz(30); S.D = null;
  const nxt = nextUndone(st, S.cur);
  if (pr){ toast("Новий рекорд: " + e.name + "!", true); confetti(); S.restSay = sayLine(quip("pr", w.id + s.k)); }
  if (!was) eggSet(w, s.k, x);
  if (was){ S.cur = nxt; if (!pr) toast("Оновлено"); }
  else if (nxt >= st.length) S.cur = st.length;
  else if (s.last){ const rs = restPlan(s.rest); x.rs = rs; startRest(rs, nxt); }
  else { S.cur = nxt; }
  render(); scrollTo(0, 0);
}
function openMore(k){
  const e = exOf(k), w = S.work, left = (w.ex[k] || []).filter(x => !x.d).length;
  openSheet(`<div class="eyebrow">Ще</div><h3>${esc(e.name)}</h3><div class="menu">
    <button data-act="addset" data-k="${esc(k)}" type="button"><b>Ще один підхід</b><span>Є сили на більше? Додам ще один підхід цієї вправи. Він стане в чергу останнім, після запланованих.</span></button>
    ${left > 1 ? `<button data-act="delset" data-k="${esc(k)}" type="button"><b>Прибрати один підхід</b><span>Сьогодні досить. Приберу останній незроблений підхід цієї вправи.</span></button>` : ""}
    <button data-act="later" data-k="${esc(k)}" type="button"><b>Тренажер зайнятий: зробити пізніше</b><span>Перенесу цю вправу в кінець тренування, а зараз покажу наступну.</span></button>
    <button data-act="swap" data-k="${esc(k)}" type="button"><b>Замінити вправу</b><span>Зайнятий тренажер або хочеться іншого? Покажу вправи на ту саму групу м'язів. Підходи й вагу підставлю сама.</span></button>
    <button data-act="addex" type="button"><b>Додати вправу</b><span>Допишу в кінець тренування будь-яку вправу з бібліотеки, теж із підходами й вагою.</span></button>
    <button data-act="skipex" data-k="${esc(k)}" type="button"><b>Пропустити цю вправу</b><span>Незроблені підходи цієї вправи сьогодні не рахуються.</span></button>
    <button data-act="help" type="button"><b>Як вести тренування</b><span>Коротка підказка з чотирьох кроків.</span></button>
    <button class="warn" data-act="tofinish" type="button"><b>Завершити тренування раніше</b><span>Перейти до підсумку. Усе зроблене збережеться.</span></button></div>`);
}
function openPick(mode, k){
  const g0 = mode === "swap" ? exOf(k).grp : (S.pickG || "abs");
  S.pick = {mode, k, g:g0 || "abs"}; drawPick();
}
function drawPick(){
  const p = S.pick, w = S.work; if (!p || !w) return;
  const G = P().groups || {}, lib = P().exercises || {}, pr = S.prefs || {};
  const list = Object.keys(lib).filter(x => !lib[x].off && lib[x].grp === p.g && x !== p.k && !(w.ex[x] && w.ex[x].length)).sort((a, b) => rankOf(b, w.w) - rankOf(a, w.w));
  openSheet(`<div class="eyebrow">${p.mode === "swap" ? "Заміна вправи" : "Додати вправу"}</div><h3>${p.mode === "swap" ? "На що міняємо «" + esc(exOf(p.k).name) + "»?" : "Що додаємо в кінець?"}</h3>
    <div class="chips">${Object.keys(G).map(g => `<button type="button" data-act="pickg" data-g="${esc(g)}" aria-pressed="${g === p.g}">${esc(G[g])}</button>`).join("")}</div>
    <div class="picklist">${list.length ? list.map(x => { const e = lib[x], sg = suggest(x, w.m, w.id), ps = presc(e, w.m);
      return `<button class="exrow" data-act="pick" data-k="${esc(x)}" type="button">${figSVG(x, "mini", false)}<span><b>${esc(e.name)}${pr[x] === 1 ? " ★" : ""}</b><span>${pickWhy(x)} · ${ps.sets} × ${rng(ps)} · ${sg.weight ? (sg.start ? "≈ " : "") + fmt(sg.weight) + " кг" : hasW(e) ? "вагу підбереш" : "власна вага"}</span></span><span class="t">обрати</span></button>`; }).join("") : `<p class="muted small" style="padding:12px 0">У цій групі все вже є в сьогоднішньому тренуванні. Обери іншу групу вище.</p>`}</div>
    <p class="tiny muted">Групу можна змінити вгорі. Після вибору одразу побачиш підходи й вагу.</p>`);
  S.pick = p;
}
function applyPick(nk){
  const p = S.pick, w = S.work; if (!p || !w) return;
  w.blocks = w.blocks || [];
  if (p.mode === "swap"){
    const old = p.k, dn = (w.ex[old] || []).filter(x => x.d), left = (w.ex[old] || []).length - dn.length, blk = w.blocks.find(b => b.items.includes(old));
    w.ex[nk] = buildSets(nk, w.m, w.variant, Math.max(1, left), true);
    if (blk) blk.items[blk.items.indexOf(old)] = nk; else w.blocks.push({type:"Вправа", items:[nk], rest:90});
    if (dn.length){ w.ex[old] = dn; w.blocks.push({type:"Зроблено до заміни", items:[old], rest:90}); } else delete w.ex[old];
    S.subq = {from:old, to:nk}; w.swaps = (w.swaps || 0) + 1; (w.sw = w.sw || []).push({from:old, to:nk});
  } else {
    w.ex[nk] = buildSets(nk, w.m, w.variant, null, true);
    w.blocks.push({type:"Додатково", items:[nk], rest:75}); w.added = (w.added || 0) + 1; S.pickG = p.g;
  }
  w.names = w.names || {}; w.targets = w.targets || {}; w.names[nk] = exOf(nk).name; w.targets[nk] = w.ex[nk].length + " × " + rng(presc(exOf(nk), w.m)) + (isTime(exOf(nk)) ? " с" : "");
  const msg = (p.mode === "swap" ? "Замінила на: " : "Додала: ") + exOf(nk).name;
  const resting = S.rest; S.pick = null; S.D = null; S.prop = null; if (p.mode === "swap" && w.swaps === 3) egg("pick", "Третя заміна. Тренажери вже пліткують про тебе."); closeSheet(); scheduleSave(); if (vrList(nk).length > 1) w.vr = Object.assign({}, w.vr, {[nk]:vrNow(nk)});
  if (resting){ const st = stepsOf(w), ni = st.findIndex(q => !w.ex[q.k][q.i].d); resting.next = ni < 0 ? st.length : ni; } else S.cur = null;
  render(); scrollTo(0, 0); toast((p.mode === "swap" && quip("swap", w.id + nk)) || msg);
}

function openActForm(){ S.af = S.af && S.af.open ? S.af : {open:true, type:"walk", min:45, int:1, day:0, date:todayKey(), watch:{}}; drawAct(); }
function actEffect(a){
  const L = actLoad(a), h = (Date.now() - a.t) / 3600000, gs = Object.keys(L);
  if (!gs.length) return "<b>Вплив на відновлення:</b> майже немає. Така активність лише допомагає відновитись.";
  return "<b>Вплив на відновлення:</b> " + gs.map(g => MG[g].toLowerCase() + " " + whenTxt(needH(L[g]) - Math.max(0, h))).join(", ") + ". Наступне тренування журнал підлаштує сам.";
}
function afTime(f){ if (f.day === 0) return Date.now(); const d = f.day === 1 ? dayAdd(Date.now(), -1) : new Date((f.date || todayKey()) + "T00:00:00").getTime(); return d + 18 * 3600000; }
function drawAct(){
  const f = S.af; if (!f) return; const a = {type:f.type, min:f.min, int:f.int, t:afTime(f)};
  openSheet(`<div class="af"><div class="eyebrow">Інша активність</div><h3>Яка активність?</h3>
    <div class="chips wrap">${Object.keys(ACT).map(k => `<button type="button" data-act="aft" data-v="${k}" aria-pressed="${f.type === k}">${ACT[k].n}</button>`).join("")}</div>
    <div class="lbl">Скільки хвилин</div>
    <div class="stp3"><button class="btn" type="button" data-act="afm" data-v="-5" aria-label="Мінус 5 хвилин">−</button><output>${f.min} <small>хв</small></output><button class="btn" type="button" data-act="afm" data-v="5" aria-label="Плюс 5 хвилин">+</button></div>
    <div class="chips wrap">${[20, 30, 45, 60, 90, 120].map(v => `<button type="button" data-act="afmset" data-v="${v}" aria-pressed="${f.min === v}">${v} хв</button>`).join("")}</div>
    <div class="lbl">Як було</div>
    <div class="seg">${AINT.map((x, i) => `<button type="button" data-act="afi" data-v="${i}" aria-pressed="${f.int === i}">${x[0]}</button>`).join("")}</div>
    <div class="lbl">Коли</div>
    <div class="seg">${["Сьогодні", "Вчора", "Інша дата"].map((x, i) => `<button type="button" data-act="afd" data-v="${i}" aria-pressed="${f.day === i}">${x}</button>`).join("")}</div>
    ${f.day === 2 ? `<input type="date" data-in="afdate" value="${esc(f.date || todayKey())}" max="${todayKey()}" aria-label="Дата активності">` : ""}
    <details${f.watch && (f.watch.avg || f.watch.max || f.watch.kcal || f.watch.dist) ? " open" : ""}><summary class="small" style="min-height:44px;display:flex;align-items:center;color:var(--cool);cursor:pointer">Дані з годинника (необов'язково)</summary>
      <div class="wgrid">${[["avg", "Середній пульс"], ["max", "Максимальний пульс"], ["kcal", "Активні ккал"], ["dist", "Дистанція, км"]].map(([k, l]) => `<label>${l}<input inputmode="decimal" data-in="afw" data-f="${k}" value="${f.watch[k] != null ? esc(fmt(f.watch[k])) : ""}" aria-label="${l}"></label>`).join("")}</div></details>
    <div class="eff" role="status">${actEffect(a)}</div>
    <button class="btn primary big" type="button" data-act="afsave">Зберегти активність</button></div>`);
}
async function saveAct(){
  const f = S.af; if (!f || !S.db) return; const t = afTime(f), n = new Date(t), p2 = x => String(x).padStart(2, "0");
  const id = "a-" + n.getFullYear() + p2(n.getMonth() + 1) + p2(n.getDate()) + "-" + p2(n.getHours()) + p2(n.getMinutes()) + "-" + f.type;
  const w = {}; for (const k in (f.watch || {})) if (f.watch[k] != null && !isNaN(f.watch[k])) w[k] = f.watch[k];
  const doc = {id, type:f.type, min:f.min, int:f.int, t, watch:w, createdAt:Date.now()};
  const ok = await saveDoc("activities/" + id, doc, actName(doc) + " · " + f.min + " хв збережено");
  if (ok){ S.af = null; S.acts = [doc].concat(acts().filter(x => x.id !== id)).sort((a, b) => b.t - a.t); S.rev++; closeSheet(); render(); }
}
function openActView(id){
  const a = acts().find(x => x.id === id); if (!a) return; const w = a.watch || {};
  openSheet(`<div style="display:grid;gap:12px"><div><div class="eyebrow">${esc(dateLong(a.t))}</div><h3>${esc(actName(a))}</h3></div>
    <div class="sum"><div><b>${a.min}</b><span>хвилин</span></div><div><b>${esc((AINT[a.int] || AINT[1])[0])}</b><span>інтенсивність</span></div><div><b>${w.avg || "—"}</b><span>середній пульс</span></div></div>
    ${w.max || w.kcal || w.dist ? `<p class="small muted">${[w.max ? "максимальний пульс " + w.max : null, w.kcal ? w.kcal + " ккал" : null, w.dist ? fmt(w.dist) + " км" : null].filter(Boolean).join(", ")}</p>` : ""}
    <p class="small muted">${actEffect(a).replace(/<[^>]+>/g, "")}</p>
    <button class="btn danger" type="button" data-act="actdel" data-id="${esc(a.id)}">Видалити активність</button></div>`);
}
function openSess(id){
  const s = S.sessions.find(x => x.id === id); if (!s) return; setTimeout(() => markDeepSeen(s), 800);
  const sc = setCount(s), r = s.readiness, lab = {sleep:["добре", "нормально", "погано"], stress:["низький", "середній", "високий"], energy:["багато", "нормально", "мало"]};
  const sore = r && r.sore ? GROUPS.filter(g => r.sore[g]).map(g => MG[g].toLowerCase() + " (" + SORE[r.sore[g]] + ")") : [];
  openSheet(`<div class="m${s.m}" style="display:grid;gap:12px"><div><div class="eyebrow">${esc(dateLong(s.startedAt))}${s.test ? " · пробне" : ""}</div><h3>${esc(wkName(s.w))} · ${esc(MODE(s.m).short)}${s.variant && s.variant !== "full" ? " · " + esc(VARIANT[s.variant].name) : ""}</h3></div>
    <div class="sum"><div><b>${sc.d}/${sc.n}</b><span>підходів</span></div><div><b>${(tonnage(s) / 1000).toFixed(1).replace(".", ",")} т</b><span>тоннаж</span></div><div><b>${durMin(s) || "—"}</b><span>хвилин</span></div></div>
    ${s.watch && (s.watch.avg || s.watch.kcal) ? `<p class="small muted">Годинник: ${[s.watch.avg ? "середній пульс " + s.watch.avg : null, s.watch.max ? "максимальний " + s.watch.max : null, s.watch.kcal ? s.watch.kcal + " ккал" : null].filter(Boolean).join(", ")}</p>` : `<p class="small muted">Даних годинника ще немає. Натисни «Редагувати», щоб вписати.</p>`}
    ${r && r.sleep != null ? `<p class="small muted">Перед стартом: сон ${lab.sleep[+r.sleep]}, стрес ${lab.stress[+r.stress]}, енергії ${lab.energy[+r.energy]}${r.pain === "1" ? ", щось боліло" : ""}${sore.length ? ". М'язи: " + sore.join(", ") : ""}.</p>` : ""}
    ${curveBlock(s)}
    ${revBlock(s)}
    <div style="display:grid;gap:8px">${orderKeys(s).map(k => { const e = exOf(k), ds = s.ex[k].filter(x => x.d); return `<div class="srow">${figSVG(k, "mini", false)}<div><b>${esc(e.name !== k ? e.name : (s.names && s.names[k]) || k)}</b><span>${ds.length ? esc(setsTxt(ds, e)) : "пропущено"}</span></div></div>`; }).join("")}</div>
    ${s.notes ? `<p class="small"><span class="muted">Нотатки:</span> ${esc(s.notes)}</p>` : ""}
    <div class="row"><button class="btn" data-act="open" data-id="${esc(s.id)}" type="button">Редагувати</button><button class="btn" data-act="sesstest" data-id="${esc(s.id)}" type="button">${s.test ? "Зарахувати як справжнє" : "Позначити пробним"}</button><button class="btn danger" data-act="delsess" data-id="${esc(s.id)}" type="button">Видалити</button></div></div>`);
}

const LX = () => { const e = P().exercises, o = {}; for (const k in e) if (!e[k].off) o[k] = e[k]; return o; };
/* =================== анкета і план під людину =================== */
const LIB = window.ZT_LIB;
const SLOTDROP = {small:["hacksquat", "smithsquat", "splitsmith", "smithcalf", "smithincline", "invrow", "machinebridge", "machinecrunch", "machinecurl", "trimachine", "chestrow", "tbarrow", "preacher", "captain", "chestpress", "abductor", "adductor", "seatedcalf", "revpec", "hyperext"],
  z:[["deadlift", "bbrow", "tbarrow", "goodmorning", "kbswing", "rdl", "slrdl", "dbrdl", "squat", "smithsquat", "frontsquat", "hacksquat", "russtwist", "abwheel", "sumo", "pullthrough", "hyperext", "farmer", "woodchop"],
     ["squat", "smithsquat", "frontsquat", "hacksquat", "legpress", "lunge", "walklunge", "bulgarian", "splitsmith", "stepup", "sumo", "legext", "goblet", "kbswing", "climber", "slrdl"],
     ["bench", "inclinebench", "smithincline", "inclinedb", "dbbench", "dbpress", "dips", "benchdip", "uprightrow", "overheadext", "cableoverhead", "deadhang", "hanglegs", "pullup", "frontraise", "dbpullover", "dbfly", "inclinefly", "lowfly", "ytraise", "climber", "captain", "abwheel", "sideplank", "pushup"],
     ["skull", "closebench", "dips", "benchdip", "overheadext", "cableoverhead", "preacher", "barcurl", "pullup", "reversecurl", "wristcurl", "revwristcurl", "barpushdown", "hammer", "ropehammer", "concentration", "deadhang", "pushup"]],
  beg:["deadlift", "squat", "bench", "bbrow", "tbarrow", "goodmorning", "kbswing", "rdl", "frontsquat", "slrdl", "bulgarian", "walklunge", "hanglegs", "skull", "dips", "closebench", "abwheel", "pullup", "inclinebench", "dbpullover", "hollowhold", "climber", "farmer"]};
const MAINS = {L:["squat", "smithsquat", "legpress", "goblet", "hipthrust", "machinebridge", "legcurl"], C:["bench", "dbbench", "chestpress", "pushup", "cablefly", "pecdeck"], B:["deadlift", "latpd", "row", "closelat", "dbrow"], G:["hipthrust", "machinebridge", "pullthrough", "legcurl", "cablekick"], U:["dbpress", "cablelateral", "lateral", "reardelt"], R:["dbpress", "cablelateral", "lateral", "reardelt"]};
const ANCH = [["squat", "Присідання зі штангою"], ["bench", "Жим штанги лежачи"], ["latpd", "Тяга верхнього блока"], ["dbpress", "Жим гантелей сидячи"]];
const GOALS = ["Схуднути", "Набрати м’язи", "Набрати силу", "Загальна форма"], EXPS = ["Починаю", "До року", "Понад рік"], DAYSN = ["1–2", "2–3", "3–4"], TIMES = [45, 60, 75], PLACES = ["Великий зал", "Малий зал"], ZONES = ["Спина", "Коліна", "Плечі", "Лікті"], LIKES = [["legs", "Ноги"], ["chest", "Груди"], ["back", "Спина"], ["abs", "Прес"]];
const FOCUS = ["Сідниці й ноги", "Усе порівну", "Спина й плечі"], BARS = [20, 15, 10], isG = p => !!p && p.sex === "f", focusOf = p => isG(p) ? (p.focus == null ? 0 : p.focus) : 1;
/* легкий орієнтир на перше тренування, коли людина не знає своїх ваг: на 10 повторень із великим запасом */
const FIRST = {m:[{squat:30, bench:25, latpd:30, dbpress:8}, {squat:45, bench:40, latpd:45, dbpress:12}, {squat:60, bench:55, latpd:55, dbpress:16}], f:[{squat:15, bench:15, latpd:20, dbpress:4}, {squat:30, bench:20, latpd:27.5, dbpress:6}, {squat:42.5, bench:27.5, latpd:35, dbpress:8}]};
const RISKS = ["Хвороба серця або високий тиск", "Біль у грудях, непритомність", "Вагітність або нещодавні пологи", "Свіжа травма чи операція"];
function buildProgram(pf, tune){
  tune = tune || {}; const beg = pf.exp === 0 || !!pf.cleared, bad = new Set(), ex = JSON.parse(JSON.stringify(LIB.exercises)), girl = isG(pf), fc = focusOf(pf), wks = JSON.parse(JSON.stringify(fc === 1 ? LIB.workouts : LIB.girl));
  if (pf.place === 1) SLOTDROP.small.forEach(k => bad.add(k));
  (pf.zones || []).forEach(z => (SLOTDROP.z[z] || []).forEach(k => bad.add(k)));
  if (beg) SLOTDROP.beg.forEach(k => bad.add(k));
  const w0 = {}, fw = FIRST[girl ? "f" : "m"][beg ? 0 : pf.exp || 0], likes = (pf.likes || []).concat(fc === 2 ? ["back", "shoulders"] : []), hold = fc === 0 ? likes.concat("legs") : likes, bar = girl ? pf.bar || 15 : pf.bar || 20;
  for (const k in fw) w0[k] = (pf.weights || {})[k] || (/^(squat|bench)$/.test(k) ? Math.max(bar, fw[k]) : fw[k]);
  for (const k in ex){ const e = ex[k], f = FIG[k] || {}; if (e.bar === undefined && f.bar && bar !== 20) e.bar = f.bar === 20 ? bar : f.bar;
    if (girl){ if (e.kind === "weight"){ if (!/^(legpress|presscalf|hipthrust|deadlift)$/.test(k)) e.inc = e.inc >= 5 ? 2.5 : e.inc === 2 ? 1 : e.inc; else e.inc = pf.exp === 2 || /press/.test(k) ? 5 : 2.5; if (/^(stepup|sumo|walklunge)$/.test(k)) e.inc = 2; if ((e.step || f.step) === 2) e.step = 1; }
      if (LIB.girlRel[k]) e.rel = [e.rel[0], LIB.girlRel[k]]; if (LIB.girlPresc[k]) Object.assign(e.presc, JSON.parse(JSON.stringify(LIB.girlPresc[k]))); } }
  for (const k in ex){ const e = ex[k]; delete e.base; if (bad.has(k)) e.off = 1;
    if (e.rel){ const a = w0[e.rel[0]]; if (a){ const st = e.step || (FIG[k] && FIG[k].step) || 2.5, r = v => Math.max(e.bar || st, Math.round(v / st) * st); e.start = {S:r(a * e.rel[1] * (k === e.rel[0] ? 1.1 : 1)), V:r(a * e.rel[1] * (k === e.rel[0] ? 1 : .85))}; } }
    if (beg && !isTime(e)){ delete e.scheme; e.presc = {S:{sets:2, min:8, max:12}, V:{sets:2, min:12, max:15}}; e.rir = {S:"3", V:"3"}; }
    else if (beg) for (const m in e.presc) e.presc[m].sets = Math.min(2, e.presc[m].sets); }
  const minutes = TIMES[pf.time] || 60, okk = k => ex[k] && !bad.has(k), swaps = tune.swaps || {};
  for (const w in wks){
    const wk = wks[w]; if (girl) wk.blocks.forEach((b, i) => { if (i && b.restSec && b.restSec.V > 60) b.restSec.V -= 15; }); let main = MAINS[w].find(okk) || MAINS[w][MAINS[w].length - 1]; if (swaps[main] && ex[swaps[main]]) main = swaps[main];
    ex[main].base = 1; if (beg && !isTime(ex[main])) for (const m of ["S", "V"]) ex[main].presc[m].sets = 3;
    if (pf.goal === 2 && !beg && !isTime(ex[main]) && ex[main].presc.S) ex[main].presc.S.sets = Math.min(5, ex[main].presc.S.sets + 1);
    const used = {}; used[main] = 1; let bi = 0; const out = [];
    for (const b of wk.blocks){
      if (!bi++){ b.items = [main]; out.push(b); continue; }
      const it = b.items[0], g = ex[it.pool[0]].grp, mg = ex[it.pool[0]].mg;
      let pool = it.pool.filter(k => okk(k) && !used[k]);
      if (!pool.length) pool = Object.keys(ex).filter(k => okk(k) && !used[k] && ex[k].grp === g);
      if (!pool.length) pool = Object.keys(ex).filter(k => okk(k) && !used[k] && ex[k].mg === mg);
      if (!pool.length) continue;
      if (pool.length === 1) used[pool[0]] = 1;
      it.pool = pool; it.g = mg; if (beg && it.sets) it.sets = Math.min(2, it.sets);
      if (!beg && likes.includes(mg)) it.sets = Math.min(4, (it.sets || ex[pool[0]].presc.V.sets) + 1);
      else if (!beg && pf.goal === 1 && out.length === 1) it.sets = Math.min(4, (it.sets || ex[pool[0]].presc.V.sets) + 1);
      out.push(b);
    }
    const est = () => out.reduce((s, b) => { const it = b.items[0], k = typeof it === "string" ? it : it.pool[0], n = m => (ex[k].scheme && ex[k].scheme[m] ? ex[k].scheme[m].sets.length : it.sets || ex[k].presc[m].sets); return s + ["S", "V"].reduce((q, m) => q + n(m) * (55 + b.restSec[m]) / 2, 0); }, 780) / 60;
    while (est() > minutes + 3 && out.length > 3){ let i = out.length - 1; while (i > 1 && (out[i].core || hold.includes(out[i].items[0].g))) i--; if (i <= 1) i = out.length - 1; out.splice(i, 1); }
    wk.blocks = out;
  }
  const by = tune.sets || {}; for (const k in by) if (ex[k]){ delete ex[k].scheme; for (const m in ex[k].presc) ex[k].presc[m].sets = by[k]; }
  const modes = JSON.parse(JSON.stringify(LIB.modes)); if (beg){ modes.S.note = "Спокійні 8–12 повторень із запасом 3 повтори. Головне зараз — техніка."; modes.V.note = "Легші ваги, 12–15 повторень із запасом 3 повтори."; }
  return {version:pf.v || 1, title:fc === 1 ? "Фул боді з акцентом: чотири тренування по колу" : fc === 0 ? "Акцент на сідниці й ноги: чотири тренування по колу" : "Акцент на спину й плечі: чотири тренування по колу", summary:fc === 1 ? LIB.summary : LIB.girlSummary[fc], cycle:fc === 1 ? LIB.cycle : LIB.girlCycle, workouts:wks, exercises:ex, groups:LIB.groups, modes, rules:fc === 1 ? LIB.rules : LIB.girlRules.concat(LIB.rules.slice(2)), warmup:LIB.warmup, finisher:LIB.finisher, evidence:girl ? LIB.girlEvidence.concat(LIB.evidence) : LIB.evidence, adj:tune.adj || {}, setsBy:by};
}
function rebuildPlan(){ const pf = S.profile; S.program = pf && pf.ready && !pf.stop ? buildProgram(pf, S.tune) : null; S.rev++; }
const IOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const ALONE = navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
function onbNew(){ const p = S.profile || {}; S.onb = {sex:p.sex || null, way:p.way || (S.profile ? "app" : null), focus:p.focus == null ? 0 : p.focus, bar:p.bar || null, step:IOS && !ALONE && !S.profile ? 0 : 1, goal:p.goal ?? 0, exp:p.exp ?? 0, days:p.days ?? 1, time:p.time ?? 1, place:p.place === 1 ? 1 : 0, risks:(p.risks || []).slice(), none:!!p.ready && !(p.risks || []).length, zones:(p.zones || []).slice(), likes:(p.likes || []).slice(), cleared:!!p.cleared, weights:Object.assign({squat:null, bench:null, latpd:null, dbpress:null}, p.weights || {})}; }
function viewOnb(){
  if (!S.onb) onbNew(); const o = S.onb;
  if (S.profile && S.profile.stop && !o.edit) return `<section class="card onb"><h2>Спершу порадься з лікарем</h2><p>Твоя відповідь: ${esc((S.profile.risks || []).map(i => RISKS[i].toLowerCase()).join("; "))}. Поки що план не складаємо. Відповіді збережено.</p>
    <button class="btn primary big" data-z="cleared" type="button">Лікар дозволив тренуватися</button><button class="btn" data-z="onbedit" type="button">Змінити відповіді</button></section>`;
  if (o.step === 0) return `<section class="card onb"><h2>Спершу додай іконку</h2><p>Так записи не зникнуть, а додаток працюватиме без інтернету.</p><ol class="steps"><li>Відкрий цю сторінку в Safari.</li><li>Натисни «Поширити», квадрат зі стрілкою вгору. Якщо його не видно, він у меню «…» біля адреси.</li><li>Прокрути вниз і обери «На Початковий екран».</li><li>Лиши «Відкрити як вебпрограму» увімкненим і натисни «Додати».</li><li>Відкрий додаток з нової іконки й заповни анкету там.</li></ol><p class="small muted">Записи з вікна Safari в іконку не переносяться, тому краще зробити це зараз.</p><button class="btn" data-z="step" data-v="1" type="button">Продовжити без іконки</button></section>`;
  const G_ = o.sex === "f";
  const seg = (k, labels, n) => `<div class="opts" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${labels.map((l, i) => `<button type="button" data-z="pick" data-k="${k}" data-v="${i}" aria-pressed="${o[k] === i}">${l}</button>`).join("")}</div>`;
  const many = (k, labels, one) => `<div class="opts${one ? " one" : ""}" style="grid-template-columns:repeat(${one ? 1 : 4},minmax(0,1fr))">${labels.map((l, i) => { if (k === "risks" && i === 2 && !G_) return ""; const v = Array.isArray(l) ? l[0] : i; return `<button type="button" data-z="many" data-k="${k}" data-v="${v}" aria-pressed="${o[k].includes(v)}">${Array.isArray(l) ? l[1] : l}</button>`; }).join("")}${one ? `<button type="button" data-z="none" aria-pressed="${o.none}">Нічого з цього</button>` : ""}</div>`;
  const q = (t, b, h) => `<div class="oq"><h3>${t}</h3>${b}${h ? `<p class="small muted">${h}</p>` : ""}</div>`;
  const head = (t, s) => `<div class="small muted">Крок ${o.step} з 3</div><div class="obar" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= o.step ? "on" : ""}"></i>`).join("")}</div><h2>${t}</h2>${s ? `<p class="small muted">${s}</p>` : ""}`;
  const back = v => `<button class="btn" data-z="${v ? "step" : "onbcancel"}" data-v="${v}" type="button">${v ? "Назад" : "Скасувати"}</button>`;
  let h = `<section class="onb mV">`;
  if (o.step === 1) h += head("Налаштуймо під тебе", "Відповіді лишаються у твоєму телефоні. Їх можна змінити будь-коли.") + q("Хто тренується?", `<div class="who2">${[["m", "Чоловік", "t/_w.webp"], ["f", "Жінка", "tf/_w.webp"]].map(([v, n, im]) => `<button type="button" data-z="sex" data-v="${v}" aria-pressed="${o.sex === v}"><img src="${im}" alt="" width="92" height="150"><b>${n}</b></button>`).join("")}</div>`, "Від цього залежать акценти, ваги, норми й фігура в прикладах.") + q("Хто складає програму?", `<div class="ways">${[["app", "Склади за мене", "Програма готова одразу після анкети. Приходиш і робиш."], ["self", G_ ? "Складу сама" : "Складу сам", "Обираєш вправи з бази. За кілька тренувань додаток вивчить твій смак і почне пропонувати."]].map(([v, n, t]) => `<button type="button" data-z="way" data-v="${v}" aria-pressed="${o.way === v}"><span class="wpic">${v === "app" ? ["squat", "bench", "latpd", "dbpress"].map(k => `<img src="${G_ ? "tf/" : "t/"}${k}.webp" alt="" width="40" height="40">`).join("") : `<img class="wb" src="${G_ ? "tf/" : "t/"}_f.webp" alt="" width="56" height="104">`}</span><span><b>${n}</b><span>${t}</span></span></button>`).join("")}</div>`, "Змінити можна будь-коли в «Даних». Записи залишаться.") + (G_ ? q("На чому зробити акцент", seg("focus", FOCUS, 3), "М'язи ростуть однаково добре в усіх, тож акцент обираєш ти.") : "") + q("Головна мета", seg("goal", GOALS, 2)) + q("Скільки займаєшся в залі", seg("exp", EXPS, 3)) + q("Тренувань на тиждень", seg("days", DAYSN, 3)) + q("Час на одне тренування", seg("time", TIMES.map(t => t + " хв"), 3)) + q("Де тренуєшся", seg("place", PLACES, 2)) + `<div class="onav${S.profile ? "" : " solo"}">${S.profile ? back(0) : ""}<button class="btn primary big" data-z="step" data-v="2" type="button">Далі</button></div>`;
  if (o.step === 2){ const stop = o.risks.length > 0;
    h += head("Що треба берегти") + q("Чи є щось із цього?", many("risks", RISKS, true)) + (stop ? `<div class="stopbox" role="status"><b>Спершу порадься з лікарем</b><p class="small">Поки що не складаємо план. Відповіді збережемо, повернешся до них після візиту.</p></div>` : "") + q("Що турбує під час вправ?", many("zones", ZONES), "Приберемо вправи, які сильно навантажують це місце.") + q("Що любиш робити?", many("likes", LIKES)) +
      `<div class="onav">${back(1)}${stop ? `<button class="btn" data-z="onbstop" type="button">Зберегти відповіді</button>` : `<button class="btn primary big" data-z="step" data-v="3" type="button">Далі</button>`}</div>`; }
  if (o.step === 3) h += head("З яких ваг почати", "Вкажи вагу, з якою спокійно робиш 10 повторень. Не знаєш — дам легкий орієнтир.") + q("Гриф у твоєму залі", `<div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${BARS.map(b => `<button type="button" data-z="bar" data-v="${b}" aria-pressed="${(o.bar || (G_ ? 15 : 20)) === b}">${b} кг</button>`).join("")}</div>`, G_ ? "Жіночий гриф зазвичай 15 кг, звичайний 20 кг." : "Звичайний гриф 20 кг.") + `<div class="ows">${ANCH.map(([k, n]) => { const v = o.weights[k]; return `<div class="card ow"><div class="owt"><h3>${n}</h3><button type="button" class="nk" data-z="unk" data-k="${k}" aria-pressed="${v == null}">Не знаю</button></div>${v == null ? `<p class="small muted">Легкий орієнтир ${fmt(Math.max(/^(squat|bench)$/.test(k) ? o.bar || (G_ ? 15 : 20) : 0, FIRST[G_ ? "f" : "m"][o.exp][k]))} кг. Далі додаватимеш до «в самий раз».</p>` : `<div class="stp3"><button class="btn" type="button" data-z="wt" data-k="${k}" data-v="-1" aria-label="Менше">−</button><button class="owv" type="button" data-z="wtpad" data-k="${k}" aria-label="${n}, ввести вагу">${fmt(v)} кг</button><button class="btn" type="button" data-z="wt" data-k="${k}" data-v="1" aria-label="Більше">+</button></div>`}</div>`; }).join("")}</div>
      <div class="note2"><b>Далі план вчиться сам</b><p class="small">Після підходу натискаєш «легко», «в самий раз» або «важко». Від цього залежить вага наступного разу.</p></div><div class="onav">${back(2)}<button class="btn primary big" data-z="onbdone" type="button">${o.way === "self" ? (o.edit ? "Зберегти" : "До першого тренування") : "Скласти план"}</button></div>`;
  return h + `</section>`;
}
async function saveProfile(extra){
  const o = S.onb, p = Object.assign({sex:o.sex || "m", way:o.way || "app", focus:o.focus, bar:o.bar || (o.sex === "f" ? 15 : 20), goal:o.goal, exp:o.exp, days:o.days, time:o.time, place:o.place, risks:o.risks, zones:o.zones, likes:o.likes, weights:o.weights, cleared:o.cleared, ready:true, stop:false, v:((S.profile || {}).v || 0) + 1, at:Date.now()}, extra || {});
  if (!p.risks.length) p.cleared = false;
  if (!await saveDoc("profile/main", p)) return false;
  S.profile = p; S.onb = null; rebuildPlan(); S.reloadMe = isG(p) !== GIRL || (GIRL && (focusOf(p) === 1) !== !!globalThis.ZT_CLASSIC);
  if (!p.stop){ S.settings = Object.assign({}, S.settings, {goal:p.days + 1}); await saveDoc("settings/main", S.settings); }
  if (S.reloadMe){ location.hash = "#today"; location.reload(); }
  return true;
}
/* =================== розбір через власний Claude людини =================== */
const askPrompt = () => { const p = S.profile || {};
  return `Ти тренер із силових тренувань. Я веду журнал тренувань у додатку й надсилаю тобі дані в JSON. Зроби розбір останнього тренування (workout), порівняй його з попередніми (previous) і планом.

Правила:
- Пиши українською, коротко й простими реченнями, на «ти»${isG(p) ? ", у жіночому роді («ти зробила»)" : ""}.
- Не вигадуй того, чого немає в даних. Якщо даних мало, так і скажи.
- Не став діагнозів. Якщо пульс, біль або самопочуття тривожні, порадь звернутися до лікаря в полі flag.
- У вправах на час записано секунди, а не повторення.
- Якщо тренування підлаштоване під відновлення (adapted) або м'яз болів, менший обсяг — це правильно.
- Оцінки підходів: легко, в самий раз, важко.
- Бережи місця з profile.careful. Якщо profile.doctorCleared true, став лише легкі й обережні зміни.
${isG(p) ? "- Не роби знижок чи винятків лише через стать: орієнтуйся на її записи, мету й обраний акцент.\n" : ""}- Вагу піднімай не більше ніж на один крок. Пропонуй від 0 до 4 змін до плану, лише коли вони справді потрібні.

Формат відповіді. Дай один блок коду з JSON, щоб я скопіював його назад у додаток. Без тексту поза блоком:
\`\`\`json
{"verdict":"одне речення-висновок","summary":"2–3 речення","good":["..."],"improve":["..."],"avoid":["що краще було не робити"],"should":["що варто було зробити"],"next":[{"name":"вправа","txt":"що зробити наступного разу"}],"flag":null,"changes":[{"type":"weight","ex":"row","kg":37.5,"why":"коротко чому"},{"type":"sets","ex":"pushdown","n":2,"why":"..."},{"type":"swap","ex":"dbbench","to":"chestpress","why":"..."}]}
\`\`\`
У changes поля ex і to — це ключі вправ із даних (key або library). Для swap обирай вправу на ту саму групу м'язів. У кожному списку до 3 пунктів, порожній список, якщо сказати нічого.`; };
function askData(s){
  const p = S.profile || {}, inp = reviewInput(s), keys = orderKeys(s); inp.exercises.forEach((x, i) => { x.key = keys[i]; }); inp.date = dateStr(s.startedAt);
  const prev = done().filter(x => x.id !== s.id && x.startedAt < s.startedAt).slice(0, 4).map(x => ({date:dateStr(x.startedAt), workout:wkName(x.w), mode:MODE(x.m).name, minutes:sessMin(x), watch:x.watch && x.watch.avg ? x.watch : null, notes:x.notes || "", exercises:orderKeys(x).map(k => exTitle(x, k) + ": " + setsTxt((x.ex[k] || []).filter(q => q.d), exOf(k)))}));
  const lib = {}, ex = P().exercises; for (const k in ex) if (!ex[k].off) (lib[(P().groups || {})[ex[k].grp] || "Інше"] = lib[(P().groups || {})[ex[k].grp] || "Інше"] || []).push(k + " = " + ex[k].name);
  const plan = {}; if (isSelf()) cells(0).concat(cells(1)).forEach(c => { if (c && c.e && c.w && !c.late) plan[DN[c.i] + ": " + wkName(c.w)] = itemsOf(c.w, s.m).map(x => exOf(x.k).name + ", " + ownTxt(x, s.m)).join("; "); }); else for (const w in P().workouts) plan[wkName(w)] = resolve(w).map(b => b.items.map(k => exOf(k).name + ", " + presTxt(exOf(k), s.m, b.sets[k])).join("; "));
  return JSON.stringify({profile:{sex:isG(p) ? "жінка" : p.sex ? "чоловік" : null, programBy:isSelf() ? "людина складає тренування сама" : "програму складає додаток", focus:isG(p) ? FOCUS[focusOf(p)] : null, barKg:p.bar || 20, goal:GOALS[p.goal], experience:EXPS[p.exp], perWeek:DAYSN[p.days], minutes:TIMES[p.time], careful:(p.zones || []).map(z => ZONES[z]), likes:(p.likes || []).map(l => MG[l]), doctorCleared:!!p.cleared}, workout:inp, previous:prev, plan, library:lib});
}
async function copyTxt(t){
  try { await navigator.clipboard.writeText(t); return true; } catch(e){}
  try { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;left:0;top:0;opacity:0"; document.body.appendChild(a); a.focus(); a.select(); a.setSelectionRange(0, t.length); const ok = document.execCommand("copy"); a.remove(); return ok; } catch(e){ return false; }
}
function openAsk(id){
  const s = S.sessions.find(x => x.id === id); if (!s) return;
  openSheet(`<div class="ask"><div><div class="eyebrow vio">Claude</div><h3>Детальний розбір</h3></div>
    <div class="ast"><i>1</i><div><b>Скопіюй запит</b><button class="btn primary big mV" data-z="askcopy" data-id="${esc(id)}" type="button">Скопіювати промт із даними</button><button class="btn" data-z="askprompt" type="button">Промт для Claude</button>
      <details><summary class="small">Що копіюється?</summary><p class="small muted">Промт, це тренування з нотатками, чотири попередні, твій план і відповіді з анкети. Без імені. Дані про здоров'я потраплять до Claude, лише коли ти вставиш їх у чат. Сам промт окремо можна один раз зберегти в інструкціях проєкту в Claude.</p></details></div></div>
    <div class="ast"><i>2</i><div><b>Встав його у свій Claude</b><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Відкрити Claude</a></div></div>
    <div class="ast"><i>3</i><div><b>Скопіюй відповідь і встав сюди</b><textarea id="ansbox" rows="3" placeholder="Встав відповідь Claude" aria-label="Відповідь Claude"></textarea><button class="btn" data-z="askparse" data-id="${esc(id)}" type="button">Вставити відповідь</button><p id="anserr" class="small" role="alert"></p></div></div></div>`);
}
const deTag = v => typeof v === "string" ? v.replace(/</g, "‹").replace(/>/g, "›") : Array.isArray(v) ? v.map(deTag) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== "__proto__").map(([k, x]) => [k.replace(/[<>"'&]/g, ""), deTag(x)])) : v;
function parseAns(t){
  t = String(t || ""); const c = [], re = /```(?:json)?\s*([\s\S]*?)```/g; let m; while ((m = re.exec(t))) c.push(m[1]);
  const a = t.indexOf("{"), b = t.lastIndexOf("}"); if (a >= 0 && b > a) c.push(t.slice(a, b + 1));
  for (const x of c.reverse()) for (const y of [x, x.replace(/[“”„]/g, '"')]){ try { const v = JSON.parse(y); if (v && typeof v === "object" && typeof v.verdict === "string" && v.verdict.trim() && !/^одне речення-висновок$/.test(v.verdict)) return deTag(v); } catch(e){} }
  return null;
}
function cleanChanges(list){
  const ex = P().exercises, out = [], seen = {}; if (!Array.isArray(list)) return out;
  for (const c of list){ if (out.length >= 5 || !c || typeof c !== "object" || !Object.prototype.hasOwnProperty.call(ex, c.ex) || seen[c.type + c.ex]) continue; const e = ex[c.ex], why = typeof c.why === "string" ? c.why.slice(0, 160) : "";
    if (c.type === "weight" && hasW(e)){ const kg = +c.kg, l = lastFor(c.ex, null), top = l ? Math.max.apply(null, l.sets.map(x => x.w || 0)) : e.start ? e.start.S : 0; if (!(kg > 0) || !top || kg > top + Math.max(5, top * .1)) continue;
      out.push({type:"weight", ex:c.ex, kg:Math.round(kg * 4) / 4, name:e.name, txt:"Вага з " + fmt(top) + " до " + fmt(Math.round(kg * 4) / 4) + " кг", why}); }
    else if (c.type === "sets"){ const n = Math.round(+c.n); if (!(n >= 1 && n <= 5)) continue; out.push({type:"sets", ex:c.ex, n, name:e.name, txt:n + " " + plural(n, "підхід", "підходи", "підходів") + " щоразу", why}); }
    else if (c.type === "swap" && Object.prototype.hasOwnProperty.call(ex, c.to) && c.to !== c.ex && !ex[c.to].off && ex[c.to].mg === e.mg) out.push({type:"swap", ex:c.ex, to:c.to, name:e.name, txt:"Замінити на: " + ex[c.to].name, why});
    else continue; seen[c.type + c.ex] = 1; }
  return out;
}
function drawAns(){
  const r = S.ans; if (!r) return; const s = S.sessions.find(x => x.id === r.id), d = S.deep[r.id], n = r.on.filter(Boolean).length;
  openSheet(`<div class="ask"><h3>Розбір готовий</h3><section class="rev"><div class="who">${CLAUDE_MARK}Claude</div><p class="verdict">${esc(d.verdict)}</p>${d.flag ? `<div class="flag" role="note">${esc(d.flag)}</div>` : ""}${d.summary ? `<p class="small">${esc(d.summary)}</p>` : ""}${revLists(d)}</section>
    ${r.ch.length ? `<div><h3>Зміни до плану</h3><p class="small muted">Познач, що прийняти. Без твоєї згоди план не зміниться.</p></div><div class="chs">${r.ch.map((c, i) => `<button type="button" data-z="chg" data-v="${i}" aria-pressed="${r.on[i]}"><span><b>${esc(c.name)}</b><span>${esc(c.txt)}${c.why ? ". " + esc(c.why) : ""}</span></span><em>${r.on[i] ? "Прийняти" : "Ні"}</em></button>`).join("")}</div><button class="btn primary big mV" data-z="chapply" type="button">${n ? "Застосувати зміни: " + n : "Залишити план як є"}</button>` : `<p class="small muted">Змін до плану немає. Продовжуй за ним.</p><button class="btn primary big mV" data-act="closesheet" type="button">Готово</button>`}
    <button class="btn ghost" data-z="ask" data-id="${esc(r.id)}" type="button">Вставити іншу відповідь</button></div>`);
}
/* =================== мої дані: копія, відновлення, видалення =================== */
const APPID = "zhurnal-trenuvan", DOCRE = /^(brain|profile|tune|overrides|metrics|prefs|settings|reviews|activities|deep|sessions)\/[\w-]{1,60}$/;
const unsaved = () => { const at = ((S.settings || {}).backup || {}).at || 0; return S.sessions.filter(s => s.status === "done" && (s.finishedAt || s.startedAt) > at).length; };
function viewData(){
  const n = done().length, u = unsaved(), at = ((S.settings || {}).backup || {}).at, rem = S.settings.remind !== false, p = S.profile || {};
  return `<section class="card span2 dt"><h2>Мої дані</h2><p>Усі записи лежать лише в цьому телефоні. Їх не бачить ні автор додатка, ні інші користувачі.</p></section>
  <section class="card dt mV" style="border-color:var(--cool)"><h3>Збережи копію</h3><p class="small muted">Якщо загубиш телефон або видалиш додаток, без копії записи зникнуть.</p><div class="stats two"><div class="stat"><b>${n}</b><span>${plural(n, "тренування", "тренування", "тренувань")} у журналі</span></div><div class="stat"><b style="color:var(--${u ? "gold" : "good"})">${u}</b><span>ще не в копії</span></div></div>
    <button class="btn primary big" data-z="backup" type="button">Зберегти копію</button><p class="small muted">${at ? "Остання копія: " + esc(dateLong(at)) + ". " : ""}Файл краще покласти в «Файли» або на хмарний диск. У ньому є дані про здоров'я, тож не надсилай його стороннім.</p></section>
  <section class="card dt"><h3>Новий телефон?</h3><p class="small muted">Обери збережений файл. Перед заміною записів додаток перепитає.</p><button class="btn" data-z="restore" type="button">Відновити з копії</button><input type="file" id="rfile" accept=".json,application/json" hidden>
    <div class="sw"><span>Нагадувати про копію<br><span class="tiny muted">Після кожних 5 тренувань</span></span><button class="switch" role="switch" aria-checked="${rem}" aria-label="Нагадувати про копію" data-z="remind" type="button"><i></i></button></div></section>
  <section class="card dt"><h3>Моя анкета</h3><p class="small muted">${esc([p.sex ? (isG(p) ? "Жінка" : "Чоловік") : "", GOALS[p.goal], EXPS[p.exp], DAYSN[p.days] + " на тиждень", TIMES[p.time] + " хв", PLACES[p.place], isG(p) ? "акцент: " + FOCUS[focusOf(p)].toLowerCase() : ""].filter(Boolean).join(" · "))}${(p.zones || []).length ? "<br>Бережемо: " + esc(p.zones.map(z => ZONES[z].toLowerCase()).join(", ")) : ""}</p><div class="q"><div>Хто складає програму</div><div class="seg two">${[["app", "Склади за мене"], ["self", gg("Складу сам", "Складу сама")]].map(([v, n]) => `<button type="button" data-act="way" data-v="${v}" aria-pressed="${isSelf() === (v === "self")}">${n}</button>`).join("")}</div></div><button class="btn" data-z="onbedit" type="button">Змінити відповіді</button><p class="tiny muted">План перескладеться. Історія тренувань лишиться.</p></section>
  ${ALONE ? "" : `<section class="card dt"><h3>Додай на головний екран</h3><p class="small muted">${IOS ? "У Safari натисни «Поширити», потім «На Початковий екран». Записи з вікна Safari туди не переносяться самі: спершу збережи копію, а в новій іконці віднови її." : "Відкрий меню Chrome «⋮» й обери «Установити й створити ярлик», потім «Установити». На деяких телефонах це «Додати на головний екран»."}</p></section>`}
  <section class="card dt"><h3>Підказки</h3><p class="small muted">Маленькі вікна, які пояснюють, що де.</p><button class="btn" data-z="tips" type="button">Показати підказки знову</button></section>
  <section class="card dt"><h3>Видалення</h3><p class="small muted">Зітре всі записи й анкету з цього телефона.</p><button class="btn danger" data-z="wipe" type="button">Видалити всі мої дані</button></section>
  <p class="tiny muted span2">Додаток не є медичною порадою. Якщо щось болить або самопочуття дивне, зупинись і звернись до лікаря. Версія ${window.ZT_VER}.</p>`;
}
async function doBackup(){
  await flushNow(); const at = Date.now(), body = JSON.stringify({app:APPID, format:1, at, docs:window.ZTStore.dump()}), name = "zhurnal-" + todayKey() + ".json", file = new File([body], name, {type:"application/json"});
  let ok = false;
  if (navigator.canShare && navigator.canShare({files:[file]}) && matchMedia("(pointer:coarse)").matches){ try { await navigator.share({files:[file]}); ok = true; } catch(e){ if (e && e.name === "AbortError"){ toast("Копію не збережено"); return; } } }
  if (!ok){ const a = document.createElement("a"), u = URL.createObjectURL(file); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  S.settings = Object.assign({}, S.settings, {backup:{at}}); await saveDoc("settings/main", S.settings, "Копію створено"); render();
}
function readBackup(txt){
  const v = JSON.parse(txt); if (!v || v.app !== APPID || !v.docs || typeof v.docs !== "object") throw new Error("not ours");
  const out = {}; for (const k in v.docs) if (DOCRE.test(k) && v.docs[k] && typeof v.docs[k] === "object" && !Array.isArray(v.docs[k])) out[k] = deTag(v.docs[k]);
  if (!out["profile/main"]) throw new Error("empty"); return {docs:out, at:+v.at || 0};
}
const wipeLs = () => { try { ["draft", "pending", "ui", "rc2", "rc2f", "cp"].map(x => "tr2-" + x).concat("trening-draft", "trening-pending", "trening-ui").forEach(k => localStorage.removeItem(k)); } catch(e){} };
document.addEventListener("change", async ev => { if (ev.target.id !== "rfile") return; const f = ev.target.files[0]; ev.target.value = ""; if (!f) return;
  let r; try { if (f.size > 5e7) throw 0; r = readBackup(await f.text()); } catch(e){ toast("Це не копія журналу. Обери файл zhurnal-….json"); return; }
  const n = Object.keys(r.docs).filter(k => k.startsWith("sessions/")).length;
  confirmBox(`Замінити всі записи копією? У файлі ${n} ${plural(n, "тренування", "тренування", "тренувань")}${r.at ? ", " + dateLong(r.at) : ""}. Те, що зараз у телефоні, зникне.`, "Відновити", async () => { try { S.work = null; dirty = false; clearTimeout(saveTimer); await window.ZTStore.replaceAll(r.docs); wipeLs(); location.reload(); } catch(e){ toast("Не вдалося відновити. Старі записи на місці."); } });
});
document.addEventListener("click", async ev => {
  const b = ev.target.closest("[data-z]"); if (!b) return; const o = S.onb, v = b.dataset.v, k = b.dataset.k, id = b.dataset.id;
  switch (b.dataset.z){
    case "sex": o.sex = v; if (!o.touched) o.weights = {squat:null, bench:null, latpd:null, dbpress:null}; if (v === "m") o.risks = o.risks.filter(x => x !== 2); keep(); break;
    case "way": o.way = v; keep(); break;
    case "bar": o.bar = +v; keep(); break;
    case "setsex": { const p = Object.assign({}, S.profile, {sex:v, focus:0, bar:v === "f" ? 15 : 20, v:((S.profile || {}).v || 0) + 1}); if (await saveDoc("profile/main", p)){ if (v === "f") location.reload(); else { S.profile = p; rebuildPlan(); render(); } } break; }
    case "step": if (+v === 2 && !o.sex){ toast("Обери, хто тренується"); scrollTo(0, 0); break; } if (+v === 2 && !o.way){ toast("Обери, хто складає програму"); const w = $(".ways"); if (w) w.scrollIntoView({block:"center"}); break; } o.step = +v; if (o.step === 3 && !o.none && !o.risks.length){ o.step = 2; toast("Познач, чи є щось зі списку вгорі"); break; } render(); scrollTo(0, 0); break;
    case "pick": o[k] = +v; keep(); break;
    case "many": { const x = k === "likes" ? v : +v, i = o[k].indexOf(x); if (i >= 0) o[k].splice(i, 1); else o[k].push(x); if (k === "risks"){ o.none = false; o.cleared = false; } keep(); break; }
    case "none": o.none = true; o.risks = []; keep(); break;
    case "unk": o.touched = 1; o.weights[k] = o.weights[k] == null ? Math.max(/^(squat|bench)$/.test(k) ? o.bar || (o.sex === "f" ? 15 : 20) : 0, FIRST[o.sex === "f" ? "f" : "m"][o.exp][k]) : null; keep(); break;
    case "wt": { const st = k === "dbpress" ? 1 : 2.5; o.weights[k] = Math.max(st, Math.min(300, o.weights[k] + v * st)); keep(); break; }
    case "wtpad": openPad({title:ANCH.find(a => a[0] === k)[1] + ", кг", unit:"кг", dec:true, step:k === "dbpress" ? 1 : 2.5, val:o.weights[k], set:x => { if (x > 0) o.weights[k] = Math.min(300, x); keep(); }}); break;
    case "onbdone": { const ed = o.edit, self = o.way === "self"; if (await saveProfile()){ location.hash = "#today"; route(); toast(self ? (ed ? "Збережено" : "Готово. Складаймо перше тренування") : "План складено"); } } break;
    case "onbstop": if (await saveProfile({stop:true})){ render(); scrollTo(0, 0); } break;
    case "cleared": onbNew(); S.onb.edit = true; S.onb.cleared = true; S.onb.step = 1; if (await saveProfile({stop:false, cleared:true})){ location.hash = "#today"; route(); toast("План складено, легкий старт"); } break;
    case "onbedit": if (S.work){ toast("Спершу заверши тренування"); break; } onbNew(); S.onb.edit = true; S.onb.step = 1; render(); scrollTo(0, 0); break;
    case "onbcancel": S.onb = null; render(); break;
    case "ask": openAsk(id); break;
    case "askprompt": toast(await copyTxt(askPrompt()) ? "Промт скопійовано" : "Не вдалося скопіювати"); break;
    case "askcopy": { const s = S.sessions.find(x => x.id === id); if (!s) break; const ok = await copyTxt(askPrompt() + "\n\nДані (JSON):\n" + askData(s)); if (ok) b.textContent = "Скопійовано"; toast(ok ? "Скопійовано. Тепер встав у Claude" : "Не вдалося скопіювати"); break; }
    case "askparse": { const box = $("#ansbox"), err = $("#anserr"); let t = box.value; if (!t.trim()){ try { t = await navigator.clipboard.readText(); } catch(e){ err.textContent = "Встав відповідь у поле вище й натисни ще раз."; box.focus(); break; } }
      const a = parseAns(t); if (!a){ err.textContent = "Не бачу розбору в цьому тексті. Скопіюй відповідь Claude повністю, разом із блоком коду."; break; }
      const d = Object.assign(cleanRev(a), {summary:typeof a.summary === "string" ? a.summary.slice(0, 800) : "", at:Date.now()}); S.deep = S.deep || {};
      if (!await saveDoc("deep/" + id, d)) break; S.deep[id] = d; markDeepSeen({id}); const ch = cleanChanges(a.changes); S.ans = {id, ch, on:ch.map(() => true)}; S.rev++; render(); drawAns(); break; }
    case "chg": S.ans.on[+v] = !S.ans.on[+v]; { const y = $(".sheet").scrollTop; drawAns(); $(".sheet").scrollTop = y; } break;
    case "chapply": { const r = S.ans, tn = JSON.parse(JSON.stringify(Object.assign({adj:{}, sets:{}, swaps:{}}, S.tune || {}))), pr = Object.assign({}, S.prefs); let n = 0;
      r.ch.forEach((c, i) => { if (!r.on[i]) return; n++; if (c.type === "weight") tn.adj[c.ex] = {w:c.kg, at:Date.now()}; else if (c.type === "sets") tn.sets[c.ex] = c.n; else { if (exOf(c.ex).base) tn.swaps[c.ex] = c.to; else pr[c.ex] = -2; pr[c.to] = 1; } });
      if (n && !(await saveDoc("tune/main", tn) && await saveDoc("prefs/ex", pr))) break; if (n){ S.tune = tn; S.prefs = pr; rebuildPlan(); } S.ans = null; closeSheet(); render(); toast(n ? "План змінено" : "План без змін"); break; }
    case "backup": doBackup(); break;
    case "tips": S.settings = Object.assign({}, S.settings, {tips:{}}); await saveDoc("settings/main", S.settings); location.hash = "#today"; route(); break;
    case "restore": $("#rfile").click(); break;
    case "remind": S.settings = Object.assign({}, S.settings, {remind:S.settings.remind === false}); keep(); saveDoc("settings/main", S.settings); break;
    case "wipe": confirmBox("Видалити всі записи з телефона? Повернути їх можна буде лише з копії.", "Видалити все", async () => { S.work = null; dirty = false; clearTimeout(saveTimer); await window.ZTStore.wipe(); wipeLs(); location.reload(); }); break;
  }
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then(r => { setTimeout(() => { if (r.active) r.active.postMessage({pack:GIRL ? "f" : "m"}); }, 4000); }).catch(() => {});

/* =================== РУШІЙ ПЕРЕДБАЧЕНЬ ===================
   Один прохід по історії від першого тренування до останнього. На кожному кроці модель спершу вгадує тренування за минулим,
   потім порівнює з фактом (це і є точність), і лише тоді вчиться на ньому. Нічого не зберігає окремо: стан завжди виводиться з записів,
   тож виправлений запис одразу виправляє й модель.
   ctx: {ex(k), presc(e,m), mg(k), step(k), bar(k), pools(w) -> [{pool, base, sets}], prefs, goal, lib, bk(s,k), estMin(session)} */
const Brain = (() => {
  const DAY = 864e5, ln = Math.log, exp = Math.exp, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sig = x => 1 / (1 + exp(-clamp(x, -12, 12)));
  const dayNo = t => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
  /* розрахунковий максимум: крива повторень залежить від ваги (препринт 2026 р. на 303 тис. підходів) */
  const kw = w => Math.max(6, -2.55 + 4.58 * ln(Math.max(w, 1)));
  const e1 = (w, r) => w * (1 + Math.pow(Math.max(0, Math.min(r, 25) - 1), .85) / kw(w));
  const repsAt = (th, w) => { const q = exp(th) / w - 1; return q <= 0 ? 0 : Math.min(40, 1 + Math.pow(q * kw(w), 1 / .85)); };
  const loadFor = (th, r) => { let a = .5, b = exp(th) * 1.01; for (let i = 0; i < 40; i++){ const m = (a + b) / 2; if (e1(m, r) > exp(th)) b = m; else a = m; } return a; };
  const RIR = {1:4, 2:2, 3:.5};
  /* ознаки «чи зробить він цю вправу» і стартові ваги; далі ваги вчаться самі */
  const F0 = {bias:-3.3, famW:2.2, famA:2.4, pool:.9, base:2.6, pref:1.4, own:1.1, out:-1.6, gap:.5, never:-.6, last:.2, sib:-.5};
  const HL = [14, 30, 60, 120];
  function fresh(ctx){ return {ctx, n:0, last:null, ses:[], th:{}, W:HL.map(() => Object.assign({}, F0)), hed:HL.map(() => 0), phi:[1.2, 8], rho:[1, 6], feel:{1:[4.5, 4], 2:[2.4, 4], 3:[.9, 4]}, fc:{1:1, 2:2, 3:2}, gain:[.004, 12], pace:[], vari:{}, gaps:[], wd:[0, 0, 0, 0, 0, 0, 0], hrs:[], tr:{}, log:[], rx:[2.5, 2.2], hr:{}, L:typeof Live === "object" ? Live.fresh() : null}; }
  /* ---------- вибір вправ ---------- */
  function feats(S, k, w, t, hi, pl){
    const hl = HL[hi], wk = S.ctx.wk ? S.ctx.wk(w) : w; let nw = 0, na = 0, cw = 0, ca = 0, own = 0, out = 0, last = 0, seen = 0;
    for (const s of S.ses){ const d = Math.pow(.5, (t - s.t) / DAY / hl); ca += d; if (s.wk === wk) cw += d; if (s.done[k]){ na += d; seen = s.t; if (s.wk === wk) nw += d; if (s.own[k]) own += d; } if (s.out[k]) out += d; }
    const L = S.ses[S.ses.length - 1]; if (L && L.done[k]) last = 1; const p = (S.ctx.prefs || {})[k] || 0;
    return {bias:1, famW:nw / (cw + .7), famA:na / (ca + .7), pool:pl.pool[k] ? 1 : 0, base:pl.base[k] ? 1 : 0, pref:p === 1 ? 1 : p === -2 ? -3 : 0, own:own / (ca + .7), out:out / (ca + .7), gap:seen ? clamp((t - seen) / DAY / 28, 0, 1) : 0, never:seen ? 0 : 1, last, sib:0};
  }
  const dot = (W, f) => { let z = 0; for (const q in f) z += W[q] * f[q]; return z; };
  function mixW(S){ const m = Math.min.apply(null, S.hed), a = S.hed.map(h => exp(-(h - m) * .5)), z = a.reduce((x, y) => x + y, 0); return a.map(x => x / z); }
  const plOf = (S, w) => { const o = {pool:{}, base:{}}; (S.ctx.pools(w) || []).forEach(b => b.pool.forEach(k => { o.pool[k] = 1; if (b.base) o.base[k] = 1; })); return o; };
  function pDo(S, k, w, t){ const pl = plOf(S, w), mx = mixW(S); let p = 0; HL.forEach((h, i) => { p += mx[i] * sig(dot(S.W[i], feats(S, k, w, t, i, pl))); }); return p; }
  function cands(S, w){ const c = {}; Object.keys(plOf(S, w).pool).forEach(k => c[k] = 1); S.ses.forEach(s => { for (const k in s.done) c[k] = 1; }); return Object.keys(c).filter(k => S.ctx.lib[k]); }
  /* розкладка по слотах плану: що найімовірніше стоятиме в кожному */
  function guessPlan(S, w, t, bonus){
    const P = {}, used = {}, out = []; cands(S, w).forEach(k => { P[k] = pDo(S, k, w, t); });
    const grp = k => S.ctx.lib[k].grp;
    for (const b of S.ctx.pools(w) || []){
      let c = b.pool.filter(k => S.ctx.lib[k] && !used[k] && (S.ctx.prefs || {})[k] !== -2);
      if (!b.base){ const g = {}; b.pool.forEach(k => { if (S.ctx.lib[k]) g[grp(k)] = 1; }); for (const k in P) if (!used[k] && !c.includes(k) && g[grp(k)] && !S.ctx.lib[k].base && S.ses.some(s => s.done[k] && s.own[k]) && (S.ctx.prefs || {})[k] !== -2) c.push(k); }
      if (b.base){ const sb = b.pool[0]; c = b.pool.slice(); used[sb] = 1; out.push({k:sb, p:P[sb] || 0, c, base:true}); continue; }
      if (!c.length) c = b.pool.filter(k => S.ctx.lib[k] && !used[k]); if (!c.length) c = b.pool.slice();
      const sc = k => ln((P[k] || .01) / (1 - Math.min(.99, P[k] || .01))) + (bonus ? bonus(k) : 0); c.sort((x, y) => sc(y) - sc(x)); used[c[0]] = 1; out.push({k:c[0], p:P[c[0]] || 0, c});
    }
    return out;
  }
  /* ---------- сила ---------- */
  const lvl = (S, g) => { let a = 0, n = 0; for (const key in S.th){ const q = S.th[key]; if (S.ctx.mg(q.k) !== g || q.base0 == null) continue; a += q.m - q.base0; n++; } return n ? a / (n + 1) : 0; };
  function base0(S, k){ const e = S.ctx.ex(k), s = e.start; if (!s) return null; const m = s.S ? "S" : "V", p = S.ctx.presc(e, m); return s[m] ? ln(e1(s[m], (p.min + p.max) / 2 + 2)) : null; }
  function theta(S, key, k, t){
    const q = S.th[key]; if (!q){ const b = base0(S, k); if (b == null) return null; return {m:b + lvl(S, S.ctx.mg(k)), v:.18 * .18, n:0, k}; }
    const d = (t - q.t) / DAY, off = d > 14 ? -Math.min(.08, (d - 14) * .002) : 0; return {m:q.m + off, v:q.v + d * 1.2e-4, n:q.n, k, t:q.t};
  }
  const shr = (a, x, w) => { a[0] = (a[0] * a[1] + x * (w || 1)) / (a[1] + (w || 1)); a[1] += (w || 1); if (a[1] > 60) a[1] = 60; };
  const maxReps = (S, th, w, i) => Math.max(0, repsAt(th, w) - S.phi[0] * i);
  /* два експерти: «скільки зможе» (сила) і «скільки зазвичай робить» (звичка). Більшу вагу має той, хто рідше помиляється */
  function habitReps(S, k, m, i, t){ let a = 0, z = 0; for (const s of S.ses) for (const j in s.done){ if (S.ctx.ex(j).kind !== "weight") continue; const X = s.sets[j], x = X[Math.min(i, X.length - 1)], q = Math.pow(.5, (t - s.t) / DAY / 40) * (j === k ? 4 : .25) * (s.m === m ? 1.5 : .7); a += x.r * q; z += q; } return z ? a / z : null; }
  const wCap = S => { const a = exp(-S.rx[0] * .9), b = exp(-S.rx[1] * .9); return a / (a + b); };
  function guessReps(S, key, k, m, w, i, tgt, t){
    const e = S.ctx.ex(k), p = S.ctx.presc(e, m);
    if (e.kind !== "weight" || !w){ let a = 0, z = 0; for (const s of S.ses){ const x = s.done[k] && s.sets[k][Math.min(i, s.sets[k].length - 1)]; if (x && x.r){ const q = Math.pow(.5, (t - s.t) / DAY / 25) * (s.m === m ? 1.6 : 1); a += x.r * q; z += q; } } return z ? Math.max(1, Math.round(a / z)) : tgt || p.max; }
    const th = theta(S, key, k, t); if (!th) return tgt || p.max; const cap = Math.min(maxReps(S, th.m, w, i) - S.rho[0], p.max + 3), hb = habitReps(S, k, m, i, t), q = wCap(S); let r = hb == null ? cap : cap * q + hb * (1 - q); if (cap < r - 3) r = cap + 1; return clamp(Math.round(tgt ? (r > tgt - 1.5 ? tgt : r) : Math.min(r, p.max)), 1, 40);
  }
  function guessFeel(S, key, k, w, r, i, t){ const th = theta(S, key, k, t); if (!th || !w) return null; const mg = maxReps(S, th.m, w, i) - r; let b = 2, bs = -1e9; for (const f of [1, 2, 3]){ const s = ln(S.fc[f]) - Math.pow(mg - S.feel[f][0], 2) / (2 * 2.2); if (s > bs){ bs = s; b = f; } } return b; }
  function pickLoad(S, key, k, m, t, topReps){
    const e = S.ctx.ex(k); if (e.kind !== "weight") return null; const th = theta(S, key, k, t); if (!th) return null; const p = S.ctx.presc(e, m), st = S.ctx.step(k), lo = S.ctx.bar(k) || st;
    const rr = String((e.rir || {})[m] || "2").match(/\d+/g).map(Number), rir = rr.reduce((a, b) => a + b, 0) / rr.length, T = topReps || p.min + (p.max - p.min) * .5; let w = loadFor(th.m, T + rir); const raw = w, inc = Math.max(st, e.inc || st);
    const same = S.ses.slice().reverse().find(s => s.done[k] && s.key[k] === key && s.m === m && t - s.t < 75 * DAY), any = S.ses.slice().reverse().find(s => s.done[k] && s.key[k] === key); const top = s => Math.max.apply(null, s.sets[k].map(x => x.w || 0)); let cap = "";
    if (same){ const L = top(same); if (w > L + inc){ w = L + inc; cap = "up"; } if (w < L * .8){ w = L * .8; cap = "down"; } } else if (any){ const L = top(any); if (w > L * 1.15){ w = L * 1.15; cap = "up"; } }
    w = Math.max(lo, Math.floor(w / st + .35) * st); return {w, raw, th:th.m, sd:Math.sqrt(th.v), n:th.n, T, rir, cap, max:exp(th.m), days:th.t ? (t - th.t) / DAY : null, last:same || any || null};
  }
  /* ---------- коли прийде ---------- */
  function guessVisit(S, now, clock){
    if (!S.last) return null; const lg = S.gaps.map(ln), p0 = ln(7 / (S.ctx.goal || 2)), n0 = 2; let a = p0 * n0, z = n0; lg.forEach((x, i) => { const q = Math.pow(.8, lg.length - 1 - i); a += x * q; z += q; }); const mu = a / z; let v = .25 * 2, zv = 2; lg.forEach(x => { v += (x - mu) * (x - mu); zv++; }); const sd = Math.sqrt(v / zv), n = S.wd.reduce((x, y) => x + y, 0);
    const d0 = dayNo(S.last), today = dayNo(now), out = []; let sum = 0; for (let d = Math.max(1, today - d0); d <= Math.max(1, today - d0) + 20; d++){ const wd = new Date((d0 + d) * DAY).getUTCDay(), f = exp(-Math.pow(ln(d) - mu, 2) / (2 * sd * sd)) / d, q = f * (S.wd[wd] + .5) / (n + 3.5) * 7; const late = clock && d0 + d === today && S.hrs.length && new Date(now).getHours() > S.hrs.reduce((x, y) => x + y, 0) / S.hrs.length + 3 ? .3 : 1; out.push({d:d0 + d, wd, p:q * late}); sum += q * late; }
    out.forEach(o => { o.p /= sum || 1; }); const best = out.slice().sort((x, y) => y.p - x.p)[0], near = out.filter(o => Math.abs(o.d - best.d) <= 1).reduce((x, o) => x + o.p, 0), hs = S.hrs.slice(-10).sort((x, y) => x - y); return {day:best.d, wd:best.wd, p:best.p, near, hour:hs.length ? hs[Math.floor(hs.length / 2)] : null, all:out};
  }
  /* ---------- перевірка й навчання ---------- */
  function norm(S, s){
    const o = {id:s.id, t:s.startedAt, w:s.w, wk:S.ctx.wk ? S.ctx.wk(s.w) : s.w, m:s.m, v:s.variant || "full", done:{}, own:{}, out:{}, sets:{}, key:{}, dur:S.ctx.dur(s), raw:s}, pl = plOf(S, s.w);
    for (const k in (s.ex || {})){ const d = s.ex[k].filter(x => x.d && x.r); if (d.length){ o.done[k] = 1; o.sets[k] = d; o.key[k] = S.ctx.bk(s, k); if (!pl.pool[k] || (s.sw || []).some(q => q.to === k)) o.own[k] = 1; } else if (s.ex[k].length) o.out[k] = 1; }
    (s.sw || []).forEach(q => { o.out[q.from] = 1; }); return o;
  }
  function judge(S, o){
    const t = o.t, r = {id:o.id, t}, D = Object.keys(o.done); if (!S.n) return null;
    const G = (o.raw.fc && o.raw.fc.ex) || guessPlan(S, o.w, t).map(x => x.k), nD = D.length; r.ex = nD ? D.filter(k => G.includes(k)).length / nD : null; r.exN = [D.filter(k => G.includes(k)).length, nD]; if (S.ctx.own && S.ctx.own(o.w) && !(o.raw.fc && o.raw.fc.g)){ r.ex = null; r.exN = [0, 0]; }
    let wh = 0, wn = 0, rh = 0, rn = 0, fh = 0, fn = 0; const seen = D.filter(k => S.th[o.key[k]] || S.ses.some(s => s.done[k]));
    for (const k of D){ const e = S.ctx.ex(k), st = S.ctx.step(k); if (e.kind === "weight"){ const top = Math.max.apply(null, o.sets[k].map(x => x.w || 0)), g = (o.raw.fc && o.raw.fc.w && o.raw.fc.w[k]) || (pickLoad(S, o.key[k], k, o.m, t) || {}).w * (o.v === "light" || o.v === "short" ? .9 : 1); if (g && S.th[o.key[k]]){ wn++; if (Math.abs(g - top) <= Math.max(st, top * .1) + 1e-6) wh++; } }
      if (seen.includes(k)) o.sets[k].forEach((x, i) => { const g = guessReps(S, o.key[k], k, o.m, x.w, i, x.t, t); rn++; if (Math.abs(g - x.r) <= (S.ctx.time(k) ? x.r * .2 : 2)) rh++; if (x.f && x.w && S.th[o.key[k]]){ fn++; if (guessFeel(S, o.key[k], k, x.w, x.r, i, t) === x.f) fh++; } }); }
    r.w = wn ? wh / wn : null; r.wN = [wh, wn]; r.r = rn ? rh / rn : null; r.rN = [rh, rn]; r.f = fn ? fh / fn : null; r.fN = [fh, fn];
    if (o.dur && S.pace.length){ const est = S.ctx.estMin(o.raw) * paceOf(S), g = (o.raw.fc && o.raw.fc.min) || est; r.minE = Math.round(g - o.dur); r.min = clamp(1 - Math.max(0, Math.abs(g - o.dur) / o.dur - .05) * 4, 0, 1); }
    const v = guessVisit(S, S.last + DAY); if (v){ r.dayE = v.day - dayNo(t); r.day = Math.abs(r.dayE) <= 1 ? 1 : Math.abs(r.dayE) <= 2 ? .5 : 0; }
    r.all = total(r); return r;
  }
  function total(r){ let a = 0, z = 0; [["ex", .3], ["w", .2], ["r", .25], ["f", .1], ["min", .1], ["day", .05]].forEach(([q, w]) => { if (r[q] != null){ a += r[q] * w; z += w; } }); return z ? a / z : null; }
  const paceOf = S => { const b = S.pace.slice(-8).sort((x, y) => x - y); return b.length ? clamp(b[Math.floor(b.length / 2)], .5, 1.5) : 1; };
  function learn(S, o){
    const t = o.t, pl = plOf(S, o.w);
    /* вправи: онлайн-регресія для чотирьох «швидкостей пам'яті», кожна оцінюється за власною помилкою */
    const C = cands(S, o.w); Object.keys(o.done).forEach(k => { if (!C.includes(k) && S.ctx.lib[k]) C.push(k); });
    HL.forEach((h, i) => { let L = 0; const g = {}; C.forEach(k => { const f = feats(S, k, o.w, t, i, pl), p = sig(dot(S.W[i], f)), y = o.done[k] ? 1 : 0, wt = y ? 2.5 : 1; L += -wt * (y ? ln(p + 1e-6) : ln(1 - p + 1e-6)); for (const q in f) g[q] = (g[q] || 0) + wt * (y - p) * f[q]; }); if (S.n) S.hed[i] = S.hed[i] * .97 + L / Math.max(1, C.length) * 8; const lr = .12 / Math.sqrt(1 + S.n * .12); for (const q in g){ S.W[i][q] += lr * clamp(g[q], -4, 4) - lr * .25 * (S.W[i][q] - F0[q]); } });
    /* сила, втома між підходами, звичний запас, оцінки */
    for (const k in o.done){ const key = o.key[k], th = S.th[key] && theta(S, key, k, t); if (th) o.sets[k].forEach((x, i) => { if (!x.w) return; const c = Math.min(maxReps(S, th.m, x.w, i) - S.rho[0], S.ctx.presc(S.ctx.ex(k), o.m).max + 3), h = habitReps(S, k, o.m, i, t); S.rx[0] = S.rx[0] * .93 + .07 * Math.min(8, Math.abs(c - x.r)); if (h != null) S.rx[1] = S.rx[1] * .93 + .07 * Math.min(8, Math.abs(h - x.r)); }); }
    for (const k in o.done){ const e = S.ctx.ex(k), key = o.key[k], X = o.sets[k]; X.forEach(x => { if (x.f) S.fc[x.f]++; }); if (e.kind !== "weight") continue; const b4 = theta(S, key, k, t);
      for (let i = 1; i < X.length; i++) if (X[i].w && X[i].w === X[i - 1].w && !(X[i].f === 1)) shr(S.phi, clamp(X[i - 1].r - X[i].r, -1, 5));
      const Y = X.filter(x => x.w); if (!Y.length) continue; let a = 0, z = 0; X.forEach((x, i) => { if (!x.w) return; const q = x.f ? 1 : .6; a += q * ln(e1(x.w, x.r + (RIR[x.f] != null ? RIR[x.f] : 1.6) + S.phi[0] * i)); z += q; }); const y = a / z, R = .05 * .05 / z + .035 * .035;
      if (b4) X.forEach((x, i) => { if (!x.w || !x.f || !S.th[key]) return; const mg = maxReps(S, b4.m, x.w, i) - x.r; if (mg > -4 && mg < 10) shr(S.feel[x.f], clamp(mg, -1, 7), .5); if (mg > -3 && mg < 8) shr(S.rho, clamp(mg, 0, 5), .25); });
      const P = b4 || {m:y, v:.09, n:0}, v = b4 && S.th[key] ? b4.v : Math.max(P.v, .09), K = v / (v + R); const nm = P.m + K * (y - P.m); if (S.th[key]) shr(S.gain, clamp(nm - S.th[key].m, -.1, .1), 1);
      S.th[key] = {k, m:nm, v:(1 - K) * v, n:(S.th[key] ? S.th[key].n : 0) + 1, t, base0:base0(S, k), first:S.th[key] ? S.th[key].first : nm, h:((S.th[key] || {}).h || []).concat([[t, nm, Y.filter(x => x.f === 3).length / Y.length]])}; }
    (o.raw.sw || []).forEach(q => { const a = S.tr[q.from] || (S.tr[q.from] = {}); a[q.to] = (a[q.to] || 0) + 1; });
    if (o.dur){ const e = S.ctx.estMin(o.raw); if (e) S.pace.push(o.dur / e); } { const a = S.vari; for (const q in a) a[q] *= .8; a[o.v] = (a[o.v] || 0) + 1; }
    if (S.last) S.gaps.push(Math.max(1, dayNo(t) - dayNo(S.last))); { const d = new Date(t); S.wd = S.wd.map(x => x * .96); S.wd[d.getDay()]++; S.hrs.push(d.getHours() + d.getMinutes() / 60); }
    S.last = t; S.ses.push(o); S.n++;
  }
  function run(list, ctx){ const S = fresh(ctx); list.slice().sort((a, b) => a.startedAt - b.startedAt).slice(-90).forEach(s => { const o = norm(S, s), j = judge(S, o); if (j) S.log.push(j); if (S.L){ o.top = ctx.top ? k => ctx.top(k, o.m) : null; const m = j ? Live.meter(S, o) : null, x = ctx.rec ? ctx.rec(S, o) : null; Live.study(S, S.L, o, m || x ? {ex(...a){ if (m) m.ex(...a); if (x) x.ex(...a); }, set(...a){ if (m) m.set(...a); if (x) x.set(...a); }} : null); if (j){ j.form = o.form; j.old = j.all; for (const q in m.r){ j[q] = m.r[q][1] ? m.r[q][0] / m.r[q][1] : null; j[q + "N"] = m.r[q]; } j.all = total(j); } } learn(S, o); }); return S; }
  /* загальна точність: свіжі тренування важать більше */
  function acc(S, q){ let a = 0, z = 0; S.log.forEach((l, i) => { if (l[q] == null) return; const w = Math.pow(.75, S.log.length - 1 - i); a += l[q] * w; z += w; }); return z ? a / z : null; }
  return {run, acc, pDo, guessPlan, guessReps, guessFeel, pickLoad, guessVisit, theta, paceOf, mixW, HL, e1, wCap, maxReps, dayNo, plOf};
})();

/* =================== ЖИВИЙ ПРОГНОЗ ===================
   Рушій Brain вгадує тренування наперед. Live вгадує наступну дію всередині тренування: яка вправа, яка вага, скільки повторень, як відчується.
   Після кожного підходу він оновлює «форму дня» і перераховує все, що лишилось. Кожне число дають кілька експертів,
   більше голосу має той, хто менше помилявся саме на цій людині. Стан так само виводиться з історії, окремо нічого не зберігається. */
const Live = (() => {
  const ln = Math.log, exp = Math.exp, DAY = 864e5, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), RIR = {1:4, 2:2, 3:.5};
  const H = {pw:3.06, rnd:.81, same:.81, tgt:1.55, sd:1, dec:17.5, fbias:.37, fses:.67, fmg:4.6, fup:9.2, up2:12, form:.05, flr:.018};
  const kw = w => Math.max(6, -2.55 + 4.58 * ln(Math.max(w, 1))), repsAt = (th, w) => { const q = exp(th) / w - 1; return q <= 0 ? 0 : Math.min(40, 1 + Math.pow(q * kw(w), 1 / .85)); };
  const orderOf = s => { const o = []; if (s.seq && s.seq.length) s.seq.forEach(k => { if (s.ex[k] && !o.includes(k)) o.push(k); }); (s.blocks || []).forEach(b => b.items.forEach(k => { if (s.ex[k] && !o.includes(k)) o.push(k); })); for (const k in s.ex || {}) if (!o.includes(k)) o.push(k); return o.filter(k => s.ex[k].some(x => x.d && x.r)); };
  function fresh(){ return {
    err:{w0:{pick:[.10, 2], last:[.10, 2], top:[.14, 2]}, r0:{cap:[2.6, 3], hab:[2.4, 3], last:[2.4, 3], tgt:[2.0, 3]}, r1:{same:[1.5, 4], drop:[1.7, 3], cap:[2.8, 3], tgt:[2.2, 3], last:[2.8, 3]}, s0:{tgt:[.8, 4], cap:[3, 3], last:[3, 3], hab:[3, 3]}, s1:{tgt:[.9, 4], drop:[2.4, 3], cap:[3, 3], last:[3, 3]}},
    bias:{pick:[0, 3], tgt:[0, 4], stg:[0, 6], cap:[0, 4]}, drop:{0:[.8, 4], 1:[.2, 3], 2:[.6, 4], 3:[1.1, 4]}, rat:[.96, 6], dir:{0:[1, 6, 1], 1:[3, 3, .3], 2:[1.6, 5, .5], 3:[.3, 5, 1.6]}, amt:{up:[.12, 4], dn:[.10, 4]},
    rnd:{}, rn:0, ft:{0:[1.2, 3, 1.4], 1:[3, 1.6, .4], 2:[.7, 5, 1.6], 3:[.2, 1.3, 5]}, fb:[1, 2, 2], pos:{}, big:{}, cw:{logit:1, now:1.6, pool:.9, dist:-.35, big:.9, grp:.6, dup:-.9, plan:.7, step:.5, skip:-1.1, sib:.8}, sg:[1.5, 6], body:[.008 * 14, 14]}; }
  const shr = (a, x, w) => { w = w || 1; a[0] = (a[0] * a[1] + x * w) / (a[1] + w); a[1] = Math.min(H.dec, a[1] + w); };
  /* мішанка експертів: вага обернена до середньої помилки в кубі */
  const blend = (E, v) => { let a = 0, z = 0; for (const q in v) if (v[q] != null && isFinite(v[q])){ const w = Math.pow(1 / (E[q][0] + H.flr), H.pw); a += v[q] * w; z += w; } return z ? a / z : null; };
  const lastSets = (S, k, key, m) => { let any = null; for (let i = S.ses.length - 1; i >= 0; i--){ const s = S.ses[i]; if (!s.done[k] || (key && s.key[k] !== key)) continue; if (s.m === m) return s.sets[k]; any = any || s.sets[k]; } return any; };
  /* форма дня: наскільки сьогодні сильніша чи слабша за очікування, за вже зробленими підходами */
  function form(S, c){
    let z = 1 / (H.form * H.form), a = (c.x || 0) * c.L.body[0] / c.L.body[1] * z, n = 0; for (const k in c.ex){ const e = S.ctx.ex(k), th = e.kind === "weight" && S.th[c.key(k)] ? Brain.theta(S, c.key(k), k, c.t) : null; if (!th) continue; let y = 0, q = 0; c.ex[k].forEach((x, i) => { if (x.d && x.w && x.r && x.f){ y += ln(Brain.e1(x.w, x.r + RIR[x.f] + S.phi[0] * i)) - th.m; q++; } }); if (q){ const p = 1 / (.08 * .08 / Math.min(2, q) + th.v); a += clamp(y / q, -.2, .2) * p; z += p; n += q; } }
    return {d:a / z, n};
  }
  /* сила саме зараз: оцінка з історії + форма дня + підходи цієї вправи сьогодні */
  function thNow(S, c, k, i){
    const key = c.key(k), b = Brain.theta(S, key, k, c.t); if (!b) return null; const o = Object.assign({}, c, {ex:Object.assign({}, c.ex)}); delete o.ex[k]; const f = form(S, o); let m = b.m + f.d, v = b.v + .03 * .03;
    (c.ex[k] || []).slice(0, i).forEach((x, j) => { if (!x.d || !x.w || !x.r) return; const y = ln(Brain.e1(x.w, x.r + (RIR[x.f] != null ? RIR[x.f] : 1.6) + S.phi[0] * j)), K = v / (v + .05 * .05 * (x.f ? 1 : 2)); m += K * (y - m); v *= 1 - K; }); return {m, v, n:b.n};
  }
  const prevOf = (c, k, i) => { const a = (c.ex[k] || []).slice(0, i).filter(x => x.d && x.r); return a[a.length - 1] || null; };
  const snap = (S, k, w) => { const st = S.ctx.step(k), lo = S.ctx.bar(k) || st; return Math.max(lo, Math.round(w / st) * st); };
  /* ---- вага підходу i. plan: ваги зі схеми (для пропорцій), pick: вага, яку радить рушій сили */
  function weightX(S, c, k, i, sch, pick){
    const L = c.L, key = c.key(k), p = prevOf(c, k, i);
    if (!p || !p.w){ const l = lastSets(S, k, key, c.m), l0 = l && l[0].w, lt = l && Math.max.apply(null, l.map(x => x.w || 0)), r0 = sch ? sch[0].p : 1; const v = {pick:pick ? ln(pick * r0) + L.bias.pick[0] : null, last:l0 ? ln(l0) : null, top:lt ? ln(lt * r0) : null}; return {v, E:"w0"}; }
    const n = L.dir[p.f || 0], tot = n[0] + n[1] + n[2], q = sch && sch[i] && sch[i - 1] ? ln(sch[i].p / sch[i - 1].p) : null; let P = n.map(x => x / tot); if (q != null){ const s = q > .02 ? 0 : q < -.02 ? 2 : 1; P = P.map((x, j) => x * (j === s ? H.up2 : .7)); } const b = P.indexOf(Math.max.apply(null, P)); return {dir:b, w:ln(p.w) + (b === 0 ? (q > .02 ? (q + L.amt.up[0]) / 2 : L.amt.up[0]) : b === 2 ? -(q < -.02 ? (-q + L.amt.dn[0]) / 2 : L.amt.dn[0]) : 0), p};
  }
  function weight(S, c, k, i, sch, pick){ const x = weightX(S, c, k, i, sch, pick); if (x.v){ const z = blend(c.L.err.w0, x.v); return z == null ? null : snap(S, k, exp(z)); } let w = snap(S, k, exp(x.w)); if (x.dir === 0 && w <= x.p.w) w = x.p.w + S.ctx.step(k); if (x.dir === 2 && w >= x.p.w) w = Math.max(S.ctx.bar(k) || S.ctx.step(k), x.p.w - S.ctx.step(k)); return x.dir === 1 ? x.p.w : w; }
  /* ---- повторення */
  function repsX(S, c, k, i, w, tgt){
    const L = c.L, e = S.ctx.ex(k), pr = S.ctx.presc(e, c.m), p = prevOf(c, k, i), hasW = e.kind === "weight" && w, l = lastSets(S, k, c.key(k), c.m), lx = l && l[Math.min(i, l.length - 1)], v = {};
    const T = tgt || (pr.min + pr.max) / 2, tb = T * (1 + (tgt ? L.bias.stg : L.bias.tgt)[0]), Q = tgt ? "s" : "r"; v.tgt = tb;
    if (hasW){ const th = thNow(S, c, k, i); if (th && (th.n || p)) v.cap = clamp(Brain.maxReps(S, th.m, w, i) - S.rho[0] + L.bias.cap[0], 1, 40); if (lx && lx.w) v.last = clamp(repsAt(ln(Brain.e1(lx.w, lx.r)), w), 1, 40); } else if (lx) v.last = lx.r;
    if (!p){ if (l) { let a = 0, z = 0; for (const s of S.ses) if (s.done[k]){ const x = s.sets[k][Math.min(i, s.sets[k].length - 1)], q = Math.pow(.5, (c.t - s.t) / DAY / 30) * (s.m === c.m ? 1.6 : 1); a += x.r * q; z += q; } v.hab = a / z; } return {v, E:Q + "0", T}; }
    if (hasW && p.w) v.drop = clamp(repsAt(ln(Brain.e1(p.w, Math.max(1, p.r))) , w) - L.drop[p.f || 0][0], 1, 40); else v.drop = p.r * L.rat[0]; if (!tgt && (!hasW || !p.w || Math.abs(ln(w / p.w)) < .35)) v.same = p.r; return {v, E:Q + "1", T, p};
  }
  /* люди записують «круглі» числа: 8, 10, 12, 15, 20. Звичні для цієї людини числа отримують більшу ймовірність */
  function dist(S, c, k, i, w, tgt){
    const x = repsX(S, c, k, i, w, tgt), L = c.L, mu = blend(L.err[x.E], x.v), time = S.ctx.time(k), sd = Math.max(time ? mu * .12 : .9, (x.E[1] === "0" ? H.sd : 1) * L.sg[0] * (time ? 3 : 1)), o = []; let z = 0; const st = time ? 5 : 1, hi = time ? 300 : 40;
    for (let r = st; r <= hi; r += st){ const q = exp(-Math.pow(r - mu, 2) / (2 * sd * sd)); if (q < 1e-4) continue; const h = time ? 1 : ((L.rnd[r] || 0) + (r % 5 === 0 || r === 12 || r === 8 ? 1.2 : .5)) / (L.rn + 20) * 20, pr = q * Math.pow(h, H.rnd) * (x.p && x.p.r === r ? H.same : 1) * (tgt === r ? H.tgt : 1); o.push([r, pr]); z += pr; }
    o.forEach(q => { q[1] /= z || 1; }); return {o, mu, x};
  }
  function reps(S, c, k, i, w, tgt){ const d = dist(S, c, k, i, w, tgt); if (!d.o.length) return {r:Math.max(1, Math.round(d.mu || tgt || 10)), lo:null, hi:null, p:0}; let a = 0, med = null, lo = null, hi = null; const best = d.o.slice().sort((x, y) => y[1] - x[1])[0]; d.o.forEach(q => { a += q[1]; if (lo == null && a >= .1) lo = q[0]; if (med == null && a >= .5) med = q[0]; if (hi == null && a >= .9) hi = q[0]; }); const r = Math.abs(best[0] - med) <= 2 ? best[0] : med; return {r, lo, hi, p:d.o.filter(q => Math.abs(q[0] - r) <= 1).reduce((x, q) => x + q[1], 0)}; }
  /* ---- відчуття */
  function feel(S, c, k, i, w, r){
    const L = c.L, p = prevOf(c, k, i); let ses = [1, 1, 1], n = 0, lf = 0; for (const j in c.ex) c.ex[j].forEach((x, q) => { if (x.d && x.f && !(j === k && q >= i)){ ses[x.f - 1]++; n++; lf = x.f; } }); const T = L.ft[p && p.f ? p.f : 0], th = w && S.ctx.ex(k).kind === "weight" ? thNow(S, c, k, i) : null, mg = th && (th.n || p) ? Brain.maxReps(S, th.m, w, i) - r : null; const s = [1, 2, 3].map(f => { let z = ln(T[f - 1] / (T[0] + T[1] + T[2])) + H.fbias * ln(L.fb[f - 1] / (L.fb[0] + L.fb[1] + L.fb[2])) + (n ? H.fses * Math.min(1, n / 4) * ln(ses[f - 1] / (n + 3)) : 0); if (mg != null) z -= Math.pow(mg - S.feel[f][0], 2) / H.fmg; if (p && p.w && w) z += (f - 2) * clamp(ln(w / p.w) * H.fup, -.8, .8); if (p && p.r) z += (f - 2) * clamp((r - p.r) * .06, -.4, .4); return z; }), m = Math.max.apply(null, s), e = s.map(x => exp(x - m)), q = e[0] + e[1] + e[2]; return {f:s.indexOf(m) + 1, p:e.map(x => x / q)};
  }
  /* ---- яка вправа наступна: модель вибору, ваги ознак учаться */
  function nextF(S, c, did, plan){
    const w = c.w, P = S.ctx.pools(w) || [], lib = S.ctx.lib, grp = k => lib[k] && lib[k].grp, left = plan.filter(k => !did.includes(k)), prev = did[did.length - 1] || "^", pos = did.length, C = {}; left.forEach(k => { C[k] = 1; }); let anc = -1; did.forEach(k => { const i = plan.indexOf(k); if (i >= 0) anc = i; else if (c.slot && c.slot[k] != null) anc = c.slot[k]; }); const now = left.find(k => plan.indexOf(k) > anc) || left[0];
    const gd = {}; did.forEach(k => { gd[grp(k)] = (gd[grp(k)] || 0) + 1; }); const gl = {}; left.forEach(k => { gl[grp(k)] = (gl[grp(k)] || 0) + 1; }); Object.keys(lib).forEach(k => { if (!did.includes(k) && (S.ctx.prefs || {})[k] !== -2 && (gl[grp(k)] || S.ses.some(s => s.done[k]))) C[k] = 1; });
    const slot = P.find(b => now && b.pool.includes(now)), B = c.L.big[prev] || {}, PG = c.L.pos[Math.min(pos, 7)] || {}, pt = Object.values(PG).reduce((a, x) => a + x, 0); c._p = c._p || {};
    return Object.keys(C).map(k => { const p = c._p[k] != null ? c._p[k] : (c._p[k] = clamp(Brain.pDo(S, k, w, c.t), .004, .996)), pi = plan.indexOf(k), d = pi < 0 ? -1 : pi > anc ? left.filter(q => plan.indexOf(q) > anc && plan.indexOf(q) < pi).length : 1.5; return {k, f:{logit:ln(p / (1 - p)), now:k === now ? 1 : 0, pool:slot && slot.pool.includes(k) ? 1 : 0, dist:d < 0 ? 1.2 : Math.min(3, d), big:(B[k] || 0) / (1 + (B[k] || 0)), grp:now && grp(k) === grp(now) ? 1 : 0, dup:gd[grp(k)] && !gl[grp(k)] ? 1 : 0, plan:d >= 0 ? 1 : 0, skip:pi >= 0 && pi < anc ? 1 : 0, sib:prev !== "^" && grp(k) === grp(prev) && (gl[grp(k)] || !gd[grp(k)] ) ? 1 : 0, step:(PG[grp(k)] || 0) / (pt + 2)}}; });
  }
  const rate = (L, X) => { X.forEach(x => { x.s = 0; for (const q in x.f) x.s += L.cw[q] * x.f[q]; }); const m = Math.max.apply(null, X.map(x => x.s)); let z = 0; X.forEach(x => { x.p = exp(x.s - m); z += x.p; }); X.forEach(x => { x.p /= z; }); return X.sort((a, b) => b.s - a.s); };
  const next = (S, c, did, plan) => rate(c.L, nextF(S, c, did, plan));
  const mkc = (S, L, o) => ({L, x:S.ctx.bodyX ? S.ctx.bodyX(o.raw) : 0, t:o.t, w:o.w, m:o.m, ex:{}, key:k => S.ctx.bk(o.raw, k)});
  /* ---- навчання на завершеному тренуванні: крок за кроком, як воно йшло. rec збирає передбачення до факту */
  function study(S, L, o, rec){
    const c = mkc(S, L, o), seq = orderOf(o.raw).filter(k => o.done[k]), plan = (o.raw.fc && o.raw.fc.ex || Brain.guessPlan(S, o.w, o.t).map(x => x.k)).slice(), did = [], lt = o.v === "light" || o.v === "short" ? .9 : 1;
    seq.forEach((k, j) => {
      if (S.n){ const X = next(S, c, did, plan), rk = X.findIndex(x => x.k === k); if (rec) rec.ex(k, rk, X, did, plan, c); const y = X[rk]; if (y){ const lr = .25 / Math.sqrt(1 + .15 * S.n), mean = {}; X.forEach(x => { for (const q in x.f) mean[q] = (mean[q] || 0) + x.p * x.f[q]; }); for (const q in y.f) L.cw[q] = clamp(L.cw[q] + lr * clamp(y.f[q] - mean[q], -2, 2) * .5, -4, 5); } }
      did.push(k); if (!plan.includes(k)){ const g = S.ctx.lib[k] && S.ctx.lib[k].grp, r = plan.findIndex(q => !did.includes(q) && !seq.slice(j).includes(q) && S.ctx.lib[q] && S.ctx.lib[q].grp === g); if (r >= 0){ (c.slot = c.slot || {})[k] = r; plan[r] = k; } }
      const e = S.ctx.ex(k), sc = (e.scheme || {})[o.m], sch = sc && sc.sets, pk = (Brain.pickLoad(S, o.key[k], k, o.m, o.t, o.top && o.top(k)) || {}).w, pick = pk ? pk * lt : null, X = o.sets[k]; c.ex[k] = [];
      X.forEach((x, i) => {
        const seen = S.ses.some(s => s.done[k]) || i > 0; if (rec) rec.set(k, i, x, c, sch, pick, seen);
        /* вага */
        if (x.w && e.kind === "weight"){ const q = weightX(S, c, k, i, sch, pick); if (q.v){ for (const n in q.v) if (q.v[n] != null) shr(L.err.w0[n], Math.min(.5, Math.abs(q.v[n] - ln(x.w)))); if (q.v.pick != null) shr(L.bias.pick, clamp(ln(x.w) - (q.v.pick - L.bias.pick[0]), -.25, .25)); } else { const g = ln(x.w / q.p.w), b = g > .015 ? 0 : g < -.015 ? 2 : 1; L.dir[q.p.f || 0][b]++; if (b === 0) shr(L.amt.up, Math.min(.4, g)); if (b === 2) shr(L.amt.dn, Math.min(.4, -g)); } }
        /* повторення */
        const R = repsX(S, c, k, i, x.w, x.t), tm = S.ctx.time(k), sc_ = tm ? 3 : 1; if (S.n || i){ const mu = blend(L.err[R.E], R.v); for (const n in R.v) if (R.v[n] != null) shr(L.err[R.E][n], Math.min(8, Math.abs(R.v[n] - x.r) / sc_)); shr(L.sg, Math.min(5, Math.abs(mu - x.r) / sc_ * 1.25)); shr(x.t ? L.bias.stg : L.bias.tgt, clamp(x.r / R.T - 1, -.5, .5)); if (R.v.cap != null) shr(L.bias.cap, clamp(x.r - (R.v.cap - L.bias.cap[0]), -4, 4)); }
        const p = prevOf(c, k, i); if (p){ if (x.w && p.w) shr(L.drop[p.f || 0], clamp(repsAt(ln(Brain.e1(p.w, p.r)), x.w) - x.r, -3, 6)); else if (!x.w) shr(L.rat, clamp(x.r / p.r, .6, 1.3)); }
        if (!tm){ L.rnd[x.r] = (L.rnd[x.r] || 0) + 1; L.rn++; }
        if (x.f){ L.ft[p && p.f ? p.f : 0][x.f - 1] += .8; L.fb = L.fb.map((v, j) => v * .985 + (j === x.f - 1 ? .5 : 0)); }
        c.ex[k].push(x);
      });
      const pr = did[did.length - 2] || "^", b = L.big[pr] || (L.big[pr] = {}); b[k] = (b[k] || 0) + 1; const g = S.ctx.lib[k] && S.ctx.lib[k].grp, q = L.pos[Math.min(j, 7)] || (L.pos[Math.min(j, 7)] = {}); if (g) q[g] = (q[g] || 0) + 1;
    });
    const x = c.x; c.x = 0; const f = form(S, c); o.form = f.n >= 4 ? f.d : null; c.x = x; if (x && o.form != null){ L.body[0] += x * o.form; L.body[1] += x * x; }
  }
  /* чесна точність: що застосунок показала би перед кожною дією, проти того, що сталося */
  function meter(S, o){ const r = {tap:[0, 0], ex3:[0, 0], w:[0, 0], r:[0, 0], f:[0, 0]}, hit = (q, v) => { r[q][1]++; if (v) r[q][0]++; };
    return {r, ex(k, rk){ hit("ex3", rk >= 0 && rk < 3); }, set(k, i, x, c, sch, pick, seen){ if (!seen) return; const e = S.ctx.ex(k), st = S.ctx.step(k), tm = S.ctx.time(k); let wo = true; if (x.w && e.kind === "weight"){ const g = weight(S, c, k, i, sch, pick); if (g){ hit("w", Math.abs(g - x.w) <= Math.max(st, x.w * .1) + 1e-6); wo = Math.abs(g - x.w) < st * .5 + 1e-6; } else wo = false; } const g = reps(S, c, k, i, x.w, x.t).r; hit("r", Math.abs(g - x.r) <= (tm ? x.r * .2 : 2)); hit("tap", wo && g === x.r); if (x.f && x.w && e.kind === "weight") hit("f", feel(S, c, k, i, x.w, x.r).f === x.f); }}; }
  return {H, meter, fresh, study, next, weight, reps, dist, feel, form, thNow, orderOf, mkc};
})();

/* =================== 3D: одне полотно на весь журнал =================== */
const TP = GIRL ? "tf/" : "t/", RCK = GIRL ? "tr2-rc2f" : "tr2-rc2";
const G3 = {api:null, cv:null, p:null, fail:false, host:null, id:null, ana:false, slow:false};
try { G3.ana = localStorage.getItem("tr2-ana") === "1"; } catch(e){}
const thumb = (k, cls) => `<img class="${cls || "mini"}" src="${TP}${k}.webp" alt="" loading="lazy" decoding="async">`;
const stage3 = k => `<div class="s3" data-s3="${k}">${k === "rest" ? "" : `<img class="ps" src="${TP}${k}.webp" alt="">`}<span class="cue" data-cue></span></div>`;
const figSVG = (k, cls, anim) => anim ? stage3(k) : thumb(k, "mini");
const figCap = () => "";
function g3load(){
  if (G3.p) return G3.p;
  G3.cv = document.createElement("canvas"); G3.cv.className = "cv3"; G3.cv.setAttribute("aria-hidden", "true");
  G3.p = import("./3d/stage.js").then(m => m.makeStage(G3.cv)).then(a => { G3.api = a; a.ana(G3.ana ? 1 : 0); a.ontick = g3tick; return a; }).catch(e => { G3.fail = true; throw e; });
  return G3.p;
}
function g3tick(u){
  const h = G3.host; if (!h || !G3.api) return; const c = h.querySelector("[data-cue]"), mv = G3.api.move; if (!c || !mv) return;
  let t = "";
  if (mv.id === "flex") t = "Захоплюйся мовчки"; else if (mv.id !== "rest"){ const e = exOf(mv.id); if (isTime(e)) t = "Тримай, дихай рівно"; else if (!G3.api.playing) t = "";
    else { const q = G3.api.seg()[0]; t = q === 0 ? (mv.pk ? "Зусилля · видих" : "Опускай · вдих") : q === 2 ? (mv.pk ? "Повертай повільно · вдих" : "Зусилля · видих") : c.textContent; } }
  if (c.textContent !== t) c.textContent = t;
  const sk = document.getElementById("s3seek"); if (sk && G3.api.playing && document.activeElement !== sk) sk.value = Math.round(u * 100);
}
function watchFigs(){
  const sh = $("#sheet"), h = (!sh.hidden && sh.querySelector("[data-s3]")) || main.querySelector("[data-s3]");
  if (!h){ G3.host = null; if (G3.cv && G3.cv.parentNode) G3.cv.remove(); paintRc(); return; }
  G3.host = h;
  if (G3.fail) return;
  g3load().then(a => {
    if (G3.host !== h || !h.isConnected) return; const k = h.dataset.s3;
    if (G3.cv.parentNode !== h) h.appendChild(G3.cv);
    const back = G3.inSheet && sh.hidden; G3.inSheet = !sh.hidden && sh.contains(h);
    if (G3.id !== k || back){ G3.id = k; if (k !== "rest" && !a.ids.has(k)) { G3.cv.remove(); return; } a.show(k); a.speed(G3.slow ? .4 : 1); }
    if (k === "rest") a.levels(rcLevels());
    a.play(!RM); a.resize(); h.classList.add("on"); paintRc();
  }).catch(() => {});
}
/* ---- тіло зі станом м'язів ---- */
const G2M = {legs:["quads", "hams", "glutes", "calves", "shin", "adduct", "abduct", "sart"], chest:["chest", "chestU", "serr"], back:["lats", "trapsM", "trapsU", "erectors", "rotator"], shoulders:["deltF", "deltS", "deltR"], arms:["biceps", "triceps", "foreE", "foreF"], abs:["abs", "obliques"]};
const rcState = p => p >= 85 ? 0 : p >= 55 ? 1 : 2, RCC = ["var(--good)", "var(--gold)", "var(--hot)"];
function rcLevels(){ const rc = recovery(), o = {}; GROUPS.forEach(g => G2M[g].forEach(m => { o[m] = [.2, .6, .95][rcState(rc[g].pct)]; })); return o; }
let rcImg = null; try { rcImg = JSON.parse(localStorage.getItem(RCK) || "null"); } catch(e){}
function paintRc(){
  const a = document.getElementById("rcF"), b = document.getElementById("rcB"); if (!a || !S.ldS) return;
  const key = JSON.stringify(rcLevels());
  if (rcImg && rcImg.key === key){ a.src = rcImg.f; b.src = rcImg.b; return; }
  if (!G3.api){ if (!G3.fail) g3load().then(() => paintRc()).catch(() => {}); return; }
  try { const [f, r] = G3.api.snap(rcLevels()); rcImg = {key, f, b:r}; a.src = f; b.src = r; localStorage.setItem(RCK, JSON.stringify(rcImg)); } catch(e){}
}
const rcWhen = (rc, g, td) => td[g] != null ? ["свіжі", "відчуваю", "болять"][td[g]] : rc[g].left <= 0 ? "готові" : rc[g].left <= 14 ? "ввечері" : rc[g].left <= 36 ? "завтра" : Math.ceil(rc[g].left / 24) + " " + plural(Math.ceil(rc[g].left / 24), "день", "дні", "днів");
function recCard(){
  const rc = recovery(), td = (S.recov || {})[todayKey()] || {}, bad = GROUPS.filter(g => rc[g].pct < 85 && rc[g].act);
  return `<section class="card"><h3>Відновлення</h3><button class="rc3" data-act="rec3d" type="button" aria-label="Відновлення м'язів: відкрити й відмітити">
    <span class="rcb"><img id="rcF" src="${TP}_f.webp" alt="" width="102" height="190"><img id="rcB" src="${TP}_b.webp" alt="" width="102" height="190"></span>
    <span class="rcl">${GROUPS.map(g => `<span><i style="background:${RCC[rcState(rc[g].pct)]}"></i><b>${MG[g]}</b><em>${rcWhen(rc, g, td)}</em></span>`).join("")}</span></button>
    <p class="tiny muted" style="margin-top:6px">Торкнись, щоб покрутити тіло й відмітити, що болить.${bad.length ? " Враховано: " + esc(bad.map(g => MG[g].toLowerCase() + " " + rc[g].src).join(", ")) + "." : ""}</p></section>`;
}
function openRec3(){
  const rc = recovery(), td = (S.recov || {})[todayKey()] || {}, y = $("#sheet .sheet") ? $("#sheet .sheet").scrollTop : 0;
  openSheet(`<h3>Як твої м'язи?</h3><div class="stage rcs">${stage3("rest")}</div>
    <div class="row tiny muted" style="gap:12px;justify-content:center"><span><i class="ld" style="background:var(--good)"></i>готові</span><span><i class="ld" style="background:var(--gold)"></i>майже</span><span><i class="ld" style="background:var(--hot)"></i>відпочивають</span></div>
    <div>${GROUPS.map(g => `<div class="rcrow"><div><b>${MG[g]}</b><span>${rc[g].self != null ? "за твоєю відміткою" : rc[g].pct + "%, " + rcWhen(rc, g, {})}</span></div><div class="seg">${["Свіжі", "Чую", "Болять"].map((l, v) => `<button type="button" data-act="rec" data-g="${g}" data-v="${v}" aria-pressed="${td[g] === v}">${l}</button>`).join("")}</div></div>`).join("")}</div>
    <p class="tiny muted">Колір рахує журнал за тренуваннями, сном і стресом. Твоя відмітка важливіша за розрахунок. Крепатура минає за 2–4 дні. Якщо біль гострий, у суглобі чи в грудях або не минає довше тижня, покажись лікарю.</p>`);
  const s = $("#sheet .sheet"); if (s) s.scrollTop = y;
}

/* =================== журнал вчиться =================== */
const med = a => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const memo = (name, fn) => { S._m = S._mRev === S.rev && S._mH === Math.floor(Date.now() / 36e5) ? S._m : {}; S._mRev = S.rev; S._mH = Math.floor(Date.now() / 36e5); return name in S._m ? S._m[name] : (S._m[name] = fn()); };
const daysAgo = t => Math.round((dayAdd(Date.now(), 0) - dayAdd(t, 0)) / DAY);
const nDays = n => n + " " + plural(n, "день", "дні", "днів");
const pauseDays = () => { const l = done()[0]; return l ? daysAgo(l.startedAt) : null; };
/* скільки разів робила, як давно, чи обирав сам, чи пропускав */
function habit(){ return memo("habit", () => {
  const H = {}, get = k => H[k] || (H[k] = {n:0, w:0, own:0, skip:0, last:0});
  for (const s of done()){
    const dec = Math.pow(.5, (Date.now() - s.startedAt) / DAY / 60), pl = {};
    (WK(s.w).blocks || []).forEach(b => b.items.forEach(it => (typeof it === "string" ? [it] : it.pool).forEach(k => { pl[k] = 1; })));
    for (const k in (s.ex || {})){ const h = get(k); if (s.ex[k].some(x => x.d)){ h.n++; h.w += dec; if (!h.last) h.last = s.startedAt; if (!pl[k] || (s.sw || []).some(q => q.to === k)){ h.own++; h.w += dec * .5; } } else if (s.ex[k].length) h.skip += dec; }
    (s.sw || []).forEach(q => { get(q.from).skip += dec; });
  }
  return H; }); }
/* ---- темп: наскільки ти швидший чи повільніший за розрахунок ---- */
const estSec = us => 780 + us.reduce((a, u) => a + u.n * (55 + u.rest), 0);
function pace(){ return memo("pace", () => { const r = []; for (const s of done().slice(0, 8)){ const m = durMin(s); if (!m) continue; const us = []; (s.blocks || []).forEach(b => b.items.forEach(k => { const n = ((s.ex || {})[k] || []).filter(x => x.d).length; if (n) us.push({n, rest:b.rest || 90}); })); if (us.length > 2) r.push(m * 60 / estSec(us)); } return r.length < 3 ? 1 : Math.max(.6, Math.min(1.35, med(r))); }); }
const unitsMin = us => Math.max(10, Math.round(estSec(us) * pace() / 300) * 5);
/* ---- з чого складається тренування ---- */
const klass = k => ({legs:"legs", back:"back", chest:"push", shoulders:"push", arms:"arms", abs:"abs"})[mgOf(k)] || "other";
function planUnits(w, m, v, o){
  o = o || {}; const us = [], skipped = [], ed = o.ed || {out:[], sw:{}, add:[]}, dl = isDl();
  for (const b of resolve(w)){
    if (v === "short" && !b.core) continue;
    b.items.forEach(k => {
      if (ed.out.includes(k)) return; const sets0 = b.sets[k]; if (ed.sw[k]) k = ed.sw[k]; if (us.some(u => u.k === k)) return;
      const mode = v === "adapt" ? ((o.plan || {})[k] || {}).mode || "ok" : "ok"; if (mode === "skip"){ skipped.push(k); return; }
      const plain = !!b.own && !!ownItem(w, k) && ownPlain(ownItem(w, k), m); let n = plain && mode === "ok" ? sets0 : adaptN(k, m, sets0, mode); if (mode === "ok" && (v === "light" || v === "short" || o.back) && n > 2) n--; if (dl) n = Math.max(1, Math.ceil(n / 2));
      us.push({b, k, n, plain, mode, rest:b.restSec[m] || 90, base:!!b.core && b === resolve(w)[0], cl:klass(k)});
    });
  }
  ed.add.forEach(k => { if (!us.some(u => u.k === k)) us.push({b:{type:"Додатково", items:[k], sets:{}, restSec:{}}, k, n:Math.min(3, nSets(k, m)), mode:"ok", rest:75, base:false, cl:klass(k)}); });
  if (!o.limit || unitsMin(us) <= o.limit) return {us, skipped, dropped:[]};
  /* мало часу: головна вправа, ноги, тяга, жим, один прес; решта за залишком */
  const got = {}, ess = [], rest = []; us.forEach(u => { if (u.base || (!got[u.cl] && u.cl !== "arms" && u.cl !== "other") || (u.cl === "arms" && WK(w).accent === "arms" && !got.arms)) ess.push(u); else rest.push(u); if (ess.includes(u)) got[u.cl] = 1; });
  const fits = a => unitsMin(a) <= o.limit; let set = ess.slice();
  if (!fits(set)) set.forEach(u => { if (!u.base && u.n > 2) u.n = 2; });
  if (!fits(set)) set.forEach(u => { if (u.base && u.n > 3) u.n = 3; });
  while (!fits(set) && set.length > 3) set.pop();
  for (const u of rest){ if (fits(set.concat(u))) set.push(u); else if (u.n > 2 && fits(set.concat(Object.assign({}, u, {n:2})))){ u.n = 2; set.push(u); } }
  const ord = u => u.base ? 0 : u.cl === "legs" ? 1 : u.cl === "abs" ? 3 : 2, ix = u => us.indexOf(u);
  set.sort((a, b) => ord(a) - ord(b) || ix(a) - ix(b));
  return {us:set, skipped, dropped:us.filter(u => !set.includes(u)).map(u => u.k)};
}
function cntOf(p){ return {ex:p.us.length, sets:p.us.reduce((a, u) => a + u.n, 0), min:unitsMin(p.us)}; }
const planCount = (w, m, v, o) => cntOf(planUnits(w, m, v || "full", o));
function adaptCount(w, m, plan, o){ return Object.assign(cntOf(planUnits(w, m, "adapt", Object.assign({plan}, o))), {full:planUnits(w, m, "full").us.reduce((a, u) => a + u.n, 0)}); }
const backOf = d => d == null || d < 10 ? 0 : d < 21 ? .95 : d < 35 ? .9 : .85;
const isDl = () => { const l = done()[0]; return !!(brain().dl && (!l || brain().dl > l.startedAt)); };
/* ---- що далі: найдовший борг ---- */
const vgName = g => (VG.find(v => v[0] === g) || [])[1] || g;
function queue(){ return memo("queue", () => {
  const p = P(), cyc = p.cycle || [], goal = S.settings.goal || 2, ls = done()[0], rc = recovery(), v14 = {}; VG.forEach(v => { v14[v[0]] = 0; });
  for (const s of done()) if (Date.now() - s.startedAt < 14 * DAY) for (const k in (s.ex || {})){ const g = vgOf(k); if (g in v14) v14[g] += s.ex[k].filter(x => x.d).length; }
  return Object.keys(p.workouts || {}).map(w => {
    const same = done().find(s => s.w === w), d = same ? daysAgo(same.startedAt) : null, give = {}; planUnits(w, "V", "full").us.forEach(u => { const g = vgOf(u.k); if (g) give[g] = (give[g] || 0) + u.n; });
    let tot = 0, need = 0; const miss = []; for (const g in give){ const v = VG.find(x => x[0] === g); if (!v) continue; const df = Math.max(0, v[2] * goal - v14[g]), t = Math.min(df, give[g]); tot += give[g]; need += t; if (t >= give[g] * .6) miss.push([g, give[g]]); }
    const ac = WK(w).accent, pc = ac && rc[ac] ? rc[ac].pct : 100;
    const sc = Math.min(d == null ? 30 : d, 30) / 14 * .8 + (tot ? need / tot : 0) - (pc < 55 ? 1.2 : pc < 85 ? .3 : 0) + (ls && ls.deferred && ls.deferred.w === w ? .6 : 0) - (ls && ls.w === w ? .8 : 0);
    const flip = x => x === "S" ? "V" : "S", m = same ? flip(same.m) : ls ? flip(ls.m) : "V";
    miss.sort((a, b) => b[1] - a[1]);
    const why = d == null ? "ще не було жодного разу" : d >= 12 ? "не було " + nDays(d) : pc < 55 ? "м'язи ще відновлюються" : miss.length ? "бракує підходів: " + miss.slice(0, 2).map(x => vgName(x[0]).toLowerCase()).join(", ") : "було " + (d === 0 ? "сьогодні" : d === 1 ? "вчора" : nDays(d) + " тому");
    return {w, m, sc, d, why, i:Math.max(0, cyc.findIndex(c => c.w === w && c.m === m))};
  }).sort((a, b) => b.sc - a.sc); }); }
function nextSlot(){ const q = queue()[0]; return q ? q.i : 0; }
function altSlot(r){ for (const need of [85, 55]){ const q = queue().find(q => { const a = WK(q.w).accent; return q.w !== r.w && (!a || grpState(a, r).pct >= need); }); if (q) return q; } return null; }

/* =================== різні тренажери для однієї вправи =================== */
const vrList = k => ((S.mach || {})[k] || {}).l || [{id:"a", n:"Звичний"}];
const vrNow = k => (S.work && S.work.vr && S.work.vr[k]) || ((S.mach || {})[k] || {}).cur || "a";
const vrOf = (s, k) => (s.vr && s.vr[k]) || "a";
const vrOk = (s, k, v) => vrList(k).length < 2 || vrOf(s, k) === (v || vrNow(k));
const vrName = (k, id) => (vrList(k).find(x => x.id === (id || vrNow(k))) || {n:"Звичний"}).n;
const canVr = k => { const e = exOf(k); return e.kind === "weight" && ((!!e.machine && !barOf(k) && !/^(barcurl|inclinedb|preacher)$/.test(k)) || vrList(k).length > 1); };
async function saveMach(k, o){ const next = Object.assign({}, S.mach, {[k]:o}); S.mach = next; S.rev++; return saveDoc("overrides/machines", next); }
function vrBest(k, id){ let b = null; for (const s of done()) if (vrOk(s, k, id)) for (const x of ((s.ex || {})[k] || [])) if (x.d && x.w && (!b || x.w > b)) b = x.w; return b; }
function openVr(k){
  const l = vrList(k), cur = vrNow(k);
  openSheet(`<div class="eyebrow">${esc(exOf(k).name)}</div><h3>На якому тренажері?</h3><p class="small muted">У залі бувають два схожі тренажери з різною вагою. Для кожного журнал пам'ятає вагу окремо.</p>
    <div class="opt">${l.map(x => { const b = vrBest(k, x.id); return `<button type="button" data-act="vrset" data-k="${esc(k)}" data-v="${x.id}" class="${x.id === cur ? "cur" : ""}"><b>${esc(x.n)}${x.id === cur ? " ✓" : ""}</b><span>${b ? "найбільше " + fmt(b) + " кг" : "ще без записів"}</span></button>`; }).join("")}</div>
    <h4>Інший тренажер</h4><div class="inl"><input id="vrn" type="text" maxlength="30" placeholder="Напр.: біля вікна, Hammer" aria-label="Назва тренажера"><button class="btn sm" data-act="vradd" data-k="${esc(k)}" type="button">Додати</button></div>
    ${l.length > 1 ? `<h4>Перейменувати «${esc(vrName(k))}»</h4><div class="inl"><input id="vrr" type="text" maxlength="30" value="${esc(vrName(k))}" aria-label="Нова назва"><button class="btn sm" data-act="vrren" data-k="${esc(k)}" type="button">Зберегти</button></div>` : ""}`);
}
async function vrSwitch(k, id){
  const w = S.work; if (w && w.status === "active" && w.ex[k]){ w.vr = Object.assign({}, w.vr, {[k]:id}); const sg = suggest(k, w.m, w.id), n = w.ex[k].filter(x => !x.d).length, fresh = buildSets(k, w.m, w.variant, w.ex[k].length, !w.ex[k].some(x => x.t)); w.ex[k].forEach((x, i) => { if (!x.d && fresh[i]) x.w = sg.weight ? fresh[i].w : null; }); if (n) S.D = null; scheduleSave(); }
  await saveMach(k, {l:vrList(k), cur:id});
}
async function vrAssign(sid, k, id){ const s = S.sessions.find(x => x.id === sid); if (!s) return; const c = JSON.parse(JSON.stringify(s)); c.vr = Object.assign({}, c.vr, {[k]:id}); c.updatedAt = Date.now(); try { await S.db.doc("sessions/" + sid).set(c); S.sessions[S.sessions.findIndex(x => x.id === sid)] = c; S.rev++; } catch(e){ toast("Не збереглося. Спробуй ще раз."); } }

/* =================== що я про тебе знаю =================== */
const brain = () => S.brain || {};
async function saveBrain(o){ S.brain = Object.assign({}, brain(), o); S.rev++; return saveDoc("brain/main", S.brain); }
const saidNo = id => { const t = (brain().no || {})[id]; return !!t && Date.now() - t < 90 * DAY; }, saidOk = id => !!(brain().ok || {})[id];
const WD = ["неділю", "понеділок", "вівторок", "середу", "четвер", "п'ятницю", "суботу"];
const WDN = ["неділя", "понеділок", "вівторок", "середа", "четвер", "п'ятниця", "субота"];
function rhythm(){ return memo("rhythm", () => { const d = done().slice(0, 12); if (d.length < 4) return null; const c = {}, hs = []; d.forEach(s => { const t = new Date(s.startedAt); c[t.getDay()] = (c[t.getDay()] || 0) + 1; hs.push(t.getHours() + t.getMinutes() / 60); }); const top = Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 2).filter(x => c[x] >= 2); if (!top.length) return null; return {days:top.map(Number), hour:Math.round(med(hs))}; }); }
function insights(){ return memo("ins", () => {
  const out = [], d = done(), H = habit(), add = x => { if (!saidNo(x.id) && !(x.once && saidOk(x.id))) out.push(x); };
  /* схожі тренажери з різною вагою */
  for (const k in H){ const e = exOf(k); if (!canVr(k) || vrList(k).length > 1) continue; const t = d.filter(s => ((s.ex || {})[k] || []).some(x => x.d && x.w)).map(s => ({id:s.id, t:s.startedAt, w:Math.max.apply(null, s.ex[k].filter(x => x.d).map(x => x.w || 0))}));
    for (let i = 0; i + 1 < t.length; i++) if (Math.max(t[i].w, t[i + 1].w) / Math.min(t[i].w, t[i + 1].w) >= 1.8){ add({id:"vr-" + k, k, t:`<b>${esc(e.name)}</b>: ${fmt(t[i + 1].w)} кг ${dateStr(t[i + 1].t)} і ${fmt(t[i].w)} кг ${dateStr(t[i].t)}. Схоже, це різні тренажери.`, a:[["Так, розділити", "invr", k], ["Ні, той самий", "inno"]]}); break; } }
  /* звична тривалість */
  { const m = d.slice(0, 6).map(durMin).filter(x => x > 15); if (m.length >= 3){ const x = Math.round(med(m) / 5) * 5, nx = isSelf() ? null : queue()[0]; if (!S.settings.limit && nx && planCount(nx.w, nx.m).min > x + 5) add({id:"dur", t:`Зазвичай ти тренуєшся близько <b>${x} хвилин</b>, а повний план довший. Складати одразу під цей час?`, a:[["Так, " + x + " хв", "inlim", x], ["Ні, повний план", "inno"]]}); } }
  plateaus().forEach(add);
  /* сам міняла базову */
  { const c = {}; d.slice(0, 12).forEach(s => (s.sw || []).forEach(q => { c[q.from] = (c[q.from] || 0) + 1; })); for (const k in c) if (c[k] >= 3 && (S.prefs || {})[k] !== -2 && !exOf(k).base) add({id:"sw-" + k, k, t:`Ти вже ${c[k]} рази міняла <b>${esc(exOf(k).name)}</b>. Більше не ставити?`, a:[["Не ставити", "inban", k], ["Хай буде", "inno"]]}); }
  { const r = rhythm(); if (r) add({id:"days", once:1, t:`Твої дні: <b>${r.days.map(x => WD[x]).join(" і ")}</b>, близько ${r.hour}:00. Правильно?`, a:[["Так", "inok"], ["Ні", "inno"]]}); }
  { const f = Object.keys(H).filter(k => H[k].n >= 3).sort((a, b) => H[b].w - H[a].w).slice(0, 4); if (f.length >= 2) add({id:"fav-" + f.slice(0, 2).join(), once:1, t:`Твої постійні: <b>${f.map(k => esc(exOf(k).name)).join(", ")}</b>. Тепер ставлю їх частіше.`, a:[["Добре", "inok"], ["Налаштувати", "habits"]]}); }
  return out; }); }
const insRow = x => `<div class="ins"><p>${x.t}</p><div class="row">${x.a.map(([l, act, v], i) => `<button class="btn sm${i ? " ghost" : ""}" data-act="${act}" data-id="${esc(x.id)}"${v != null ? ` data-v="${esc(v)}"` : ""} type="button">${esc(l)}</button>`).join("")}</div></div>`;
function insCard(){ const l = insights(); if (!l.length) return ""; return `<section class="card"><div class="row sp"><h3>Помітив про тебе</h3><button class="btn ghost sm" data-act="know" type="button">Усе, що знаю</button></div>${l.slice(0, 2).map(insRow).join("")}</section>`; }
function openKnow(){
  const l = insights(), H = habit(), b = brain(), d = done(), r = rhythm(), facts = [], st = S.settings;
  const m = d.slice(0, 6).map(durMin).filter(Boolean); if (m.length > 2) facts.push(["Тренуєшся", "зазвичай " + Math.round(med(m)) + " хв" + (pace() < .95 ? ", швидше за розрахунок" : pace() > 1.05 ? ", довше за розрахунок" : ""), ""]);
  facts.push(["Тренування під час", st.limit ? st.limit + " хв" : "повний план", `<button class="btn sm" data-act="limset" type="button">Змінити</button>`]);
  if (r && !saidNo("days")) facts.push(["Твої дні", r.days.map(x => WDN[x]).join(", ") + ", близько " + r.hour + ":00", ""]);
  { const v = likelyV(); if (v) facts.push(["Варіант, який обираєш", VARIANT[v.v].name.toLowerCase() + ", " + Math.round(v.p * 100) + "%", ""]); }
  if (st.defV) facts.push(["Перший варіант", VARIANT[st.defV].name.toLowerCase(), `<button class="btn sm" data-act="defoff" type="button">Скинути</button>`]);
  const hr = d.slice(0, 8).map(s => s.watch && s.watch.avg).filter(Boolean); if (hr.length > 2) facts.push(["Середній пульс у залі", "зазвичай " + Math.min.apply(null, hr) + "–" + Math.max.apply(null, hr), ""]);
  const own = Object.keys(H).filter(k => H[k].own).length; if (own) facts.push(["Обрала сама", own + " " + plural(own, "вправу", "вправи", "вправ"), `<button class="btn sm" data-act="habits" type="button">Вправи</button>`]);
  const mk = Object.keys(S.mach || {}).filter(k => vrList(k).length > 1); if (mk.length) facts.push(["Різні тренажери", mk.map(k => exOf(k).name).join(", "), ""]);
  openSheet(`<h3>Що я про тебе знаю</h3>${accBlock()}<p class="small muted">Рахую з твоїх записів. Щось не так? Виправ, і я це врахую.</p>
    <div>${facts.map(f => `<div class="fact"><div><span>${esc(f[0])}</span><b>${esc(f[1])}</b></div>${f[2]}</div>`).join("")}</div>
    ${l.length ? `<h4>Треба твоя відповідь</h4>${l.map(insRow).join("")}` : ""}
    ${Object.keys(b.no || {}).length ? `<button class="btn ghost" data-act="brreset" type="button">Забути мої «ні» і спитати знову</button>` : ""}`);
  S.know = true;
}
function openHabits(){
  const H = habit(), pr = S.prefs || {}, ks = Object.keys(H).filter(k => H[k].n && (P().exercises || {})[k]).sort((a, b) => H[b].w - H[a].w).concat(Object.keys(pr).filter(k => pr[k] === -2 && !(H[k] && H[k].n)));
  const y = $("#sheet .hb") ? $("#sheet .sheet").scrollTop : 0;
  openSheet(`<h3>Твої вправи</h3><p class="small muted">Що частіше робиш, то частіше й пропоную. Тут можна поправити.</p><div class="hb">${ks.map(k => `<div class="rcrow"><div class="hbn">${thumb(k)}<div><b>${esc(exOf(k).name)}</b><span>${H[k] && H[k].n ? H[k].n + " " + plural(H[k].n, "раз", "рази", "разів") + ", востаннє " + dateStr(H[k].last) : "не робила"}</span></div></div><div class="seg">${[[1, "Частіше"], [0, "Як є"], [-2, "Не треба"]].map(([v, l]) => `<button type="button" data-act="hpref" data-k="${esc(k)}" data-v="${v}" aria-pressed="${(pr[k] || 0) === v}">${l}</button>`).join("")}</div></div>`).join("")}</div>`);
  const s = $("#sheet .sheet"); if (s) s.scrollTop = y;
}

/* =================== вага тіла і звички =================== */
function bwTrend(){ const l = weightList().filter(x => x.t > Date.now() - 70 * DAY); if (l.length < 3 || l[l.length - 1].t - l[0].t < 14 * DAY) return null; const n = l.length, mx = l.reduce((a, p) => a + p.t, 0) / n, my = l.reduce((a, p) => a + p.v, 0) / n; let a = 0, b = 0; l.forEach(p => { a += (p.t - mx) * (p.v - my); b += (p.t - mx) * (p.t - mx); }); return b ? a / b * 7 * DAY : 0; }
function bwCard(full){
  const wl = weightList(), l = wl[wl.length - 1], old = l ? daysAgo(l.t) : null, tr = bwTrend(), goal = S.settings.bw; let t;
  if (!l) t = "Зважуйся раз на тиждень зранку. Після трьох записів покажу тренд.";
  else if (tr == null) t = "Тренд з'явиться, коли буде три записи за два тижні й більше. Зараз " + wl.length + ".";
  else if (Math.abs(tr) < .1) t = "Вага стоїть на місці." + (goal && l.v > goal ? " Щоб рухалась униз, найбільше дадуть кроки й харчування." : "");
  else { t = (tr < 0 ? "Іде вниз" : "Іде вгору") + ": приблизно " + fmt(Math.abs(Math.round(tr * 10) / 10)) + " кг на тиждень."; if (tr < -.9) t += " Це швидко. Повільніше надійніше: так зберігаються м'язи. Якщо не худнеш навмисно, порадься з лікарем."; else if (goal && tr < 0 && l.v > goal){ const wk = Math.ceil((l.v - goal) / -tr); if (wk < 60) t += " До " + fmt(goal) + " кг ще близько " + wk + " " + plural(wk, "тижня", "тижнів", "тижнів") + "."; } }
  const h = (S.habits || {})[todayKey()] || {}, dots = f => { let o = ""; for (let i = 6; i >= 0; i--){ const d = new Date(dayAdd(Date.now(), -i) + 432e5), k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); o += `<i class="${((S.habits || {})[k] || {})[f] ? "on" : ""}"></i>`; } return o; };
  return `<section class="card chart"><div class="row sp"><h3>Вага і звички</h3>${l ? `<b class="bwv">${fmt(l.v)} кг</b>` : ""}</div>
    <p class="small muted" style="margin:6px 0 10px">${old != null && old >= 7 ? "<b style=\"color:var(--gold)\">Час зважитись: минуло " + nDays(old) + ".</b> " : ""}${t}</p>
    ${full && wl.length > 1 ? lineChart(wl.slice(-30).map(x => ({t:x.t, v:x.v})), "Вага тіла, кг", 1) : ""}
    <div class="row"><button class="btn${old == null || old >= 7 ? " primary" : ""}" data-act="padbw" type="button">Записати вагу</button><button class="btn ghost" data-act="padgoal" type="button">${goal ? "Ціль " + fmt(goal) + " кг" : "Поставити ціль"}</button></div>
    <div class="hab">${[["p", "Білок у кожному прийомі їжі"], ["s", "8 000 кроків"]].map(([f, n]) => `<button type="button" data-act="hab" data-f="${f}" aria-pressed="${!!h[f]}"><span class="ck">${h[f] ? "✓" : ""}</span><span>${n}</span><span class="dt" aria-hidden="true">${dots(f)}</span></button>`).join("")}</div></section>`;
}

/* =================== пульс окремо від балів =================== */
function hrInfo(s){
  const a = +(s.watch || {}).avg; if (!a) return null; const prev = S.sessions.filter(x => x.status === "done" && !x.test && x.id !== s.id && x.startedAt < s.startedAt && x.watch && x.watch.avg).sort((x, y) => y.startedAt - x.startedAt).slice(0, 6).map(x => +x.watch.avg);
  if (prev.length < 3) return {a, t:"середній " + a + ". Ще мало записів для порівняння", high:false};
  const lo = Math.min.apply(null, prev), hi = Math.max.apply(null, prev), m = med(prev), df = Math.round(a - m);
  return {a, m, lo, hi, high:df >= 12 && a >= 155, t:"середній " + a + (Math.abs(df) <= 6 ? ", як зазвичай" : df > 0 ? ", на " + df + " вищий за звичний" : ", на " + -df + " нижчий за звичний") + ` (${lo}–${hi})`};
}
const SYMP = /запамороч|нудот|задих|задишк|темн\S* в очах|знепритомн|серц|біль у грудях|болить у грудях|болять груди|головн\S* біль|болить голова|болі\S* голов/i;
const hasSymp = s => !!(s && s.notes && SYMP.test(s.notes));

/* =================== передбачення в журналі =================== */
const vrKey = (s, k) => vrList(k).length > 1 && vrOf(s, k) !== "a" ? k + "|" + vrOf(s, k) : k;
const nowKey = k => vrList(k).length > 1 && vrNow(k) !== "a" ? k + "|" + vrNow(k) : k;
const estMin = s => { const us = []; (s.blocks || []).forEach(b => b.items.forEach(k => { const n = ((s.ex || {})[k] || []).filter(x => x.d).length; if (n) us.push({n, rest:b.rest || 90}); })); return us.length ? estSec(us) / 60 : 0; };
let _bk = "", _bs = null;
function B(){
  const key = done().map(s => s.id + (s.updatedAt || 0) + JSON.stringify(s.vr || 0)).join() + JSON.stringify(S.prefs) + (P() || {}).version + (S.settings.goal || 2); if (_bs && key === _bk) return _bs;
  _bk = key; return _bs = Brain.run(done(), {ex:exOf, presc, mg:mgOf, bodyX, top:topRepsOf, step:stepOf, bar:barOf, time:k => isTime(exOf(k)), lib:(P() || {}).exercises || {}, prefs:S.prefs || {}, goal:S.settings.goal || 2, pools:w => { const o = []; (WK(w).blocks || []).forEach((b, bi) => b.items.forEach(i => o.push(typeof i === "string" ? {pool:[i], base:!bi} : {pool:i.pool}))); return o; }, wk:w => isOwn(w) ? "o:" + WK(w).accent : w, own:isOwn, bk:vrKey, dur:durMin, estMin});
}
/* давно не роблене підіймаємо, учорашнє трохи опускаємо, нове пробуємо потроху */
const dueBonus = k => { const h = habit()[k]; if (!h || !h.n) return done().length < 10 ? .35 : .1; const d = daysAgo(h.last); return Math.min(d / 28, 1) * .7 - (d < 4 ? .4 : 0); };
const rankOf = (k, w) => { const p = Math.max(.003, Math.min(.99, Brain.pDo(B(), k, w, Date.now()))); return Math.log(p / (1 - p)) + dueBonus(k); };
function pOf(k, w){ if (!B().n) return ""; const p = Brain.pDo(B(), k, w, Date.now()); return " · " + Math.round(p * 100) + "%"; }
function pickWhy(k){ const h = habit()[k], pr = (S.prefs || {})[k]; if (!h || !h.n) return "новинка"; const d = daysAgo(h.last); return d >= 21 ? "не було " + nDays(d) : pr === 1 ? "ти просила частіше" : h.own ? "твій вибір" : h.n >= 3 ? "звична" : "знайома"; }
function resolve(w){
  if (!S._rs || S._rsRev !== S.rev){ S._rs = {}; S._rsRev = S.rev; } if (S._rs[w]) return S._rs[w];
  if (isOwn(w)) return S._rs[w] = ownResolve(w);
  const sl = Brain.guessPlan(B(), w, Date.now(), dueBonus), sub = brain().sub || {}, taken = {}, out = []; sl.forEach(x => { const t = sub[x.k]; if (t && (P().exercises || {})[t] && !sl.some(y => y.k === t)) x.k = t; }); let j = 0;
  for (const b of (WK(w).blocks || [])){ const items = [], sets = {}, light = {}; for (const raw of b.items){ const it = typeof raw === "string" ? {pool:[raw]} : raw, k = (sl[j++] || {k:it.pool[0]}).k; if (taken[k]) continue; taken[k] = 1; items.push(k); if (P().setsBy && P().setsBy[k]) sets[k] = P().setsBy[k]; else if (it.sets) sets[k] = it.sets; if (it.light) light[k] = 1; } if (items.length) out.push({type:b.type, core:!!b.core, items, sets, light, restSec:b.restSec || {}}); }
  return S._rs[w] = out;
}
/* вага: оцінка сили + обмеження кроку */
const topRepsOf = (k, m) => { const sc = schemeOf(k, m); if (!sc) return 0; const mx = Math.max.apply(null, sc.sets.map(x => x.p)); return Math.min.apply(null, sc.sets.filter(x => x.p === mx).map(x => x.r)); };
function loadOf(k, m){ return exOf(k).kind === "weight" ? Brain.pickLoad(B(), nowKey(k), k, m, Date.now(), topRepsOf(k, m)) : null; }
function suggest(key, m, excludeId){
  const r = Object.assign({}, suggest0(key, m, excludeId)), e = exOf(key), q = loadOf(key, m), l = r.last || r.other, t = (brain().tune || {})[key];
  if (r.adj) return r;
  if (q){
    const lt = l ? Math.max.apply(null, l.sets.map(x => x.w || 0)) : 0, w = fmt(q.w) + " кг"; r.weight = q.w; r.start = !l; r.q = q;
    r.text = !l ? (q.n ? "" : "Ще не робила. За твоєю силою в схожих вправах: ") + w + ". Підправ, якщо не так." : q.w > lt ? "Сили додалось. Сьогодні " + w + "." : q.w < lt ? (q.days > 20 ? "Давно не робила, тож " : "Щоб лишався запас: ") + w + "." : "Лишай " + w + " і добирай повтори.";
  }
  if (t && r.weight && l && t.at > l.s.startedAt){ r.weight = Math.max(barOf(key) || stepOf(key), r.weight + t.d * (e.inc || stepOf(key))); r.text = t.d < 0 ? "Ти просила легше: " + fmt(r.weight) + " кг." : "Ти просила важче: " + fmt(r.weight) + " кг."; }
  return r;
}
const wKey = (w, k) => vrList(k).length > 1 && vrOf(w, k) !== "a" ? k + "|" + vrOf(w, k) : k;
function repGuess(w, k, i, wt){
  const x = w.ex[k][i], e = exOf(k), g = liveR(w, k, i, wt); let r = g ? g.r : Brain.guessReps(B(), wKey(w, k), k, w.m, wt, i, x.t, Date.now()); if (e.kind === "weight" && !x.t) r = Math.min(r, presc(e, w.m).max + 3); return Math.max(1, isTime(e) ? Math.round(r / 5) * 5 : r);
}
const FL = ["", "легко", "в самий раз", "важко"];
function guessLine(w, k, i, wt){ if (!B().n) return ""; const e = exOf(k), g = repGuess(w, k, i, wt), d = liveR(w, k, i, wt), c = lctx(w), f = c && e.kind === "weight" && wt ? Live.feel(B(), c, k, i, wt, g) : null, rg = d && d.lo != null && d.hi > d.lo ? ` <span class="rgz">(${Math.min(d.lo, g)}–${Math.max(d.hi, g)})</span>` : ""; return `<span class="fcl">Прогноз: <b>${g} ${unitR(e)}</b>${rg}${f ? ", буде " + FL[f.f] : ""}</span>`; }
/* звичний варіант тренування */
function likelyV(){ const v = B().vari, t = Object.keys(v).reduce((a, k) => a + v[k], 0); if (t < 1.5) return null; const b = Object.keys(v).sort((x, y) => v[y] - v[x])[0]; return {v:b, p:v[b] / t}; }
function dvOf(){ if (S.settings.defV) return S.settings.defV; const l = likelyV(); return l && l.v === "light" && l.p >= .6 ? "light" : "full"; }

/* ---- картка прогнозу ---- */
const dOf = n => new Date(n * DAY + 12 * 36e5);
function nextVisit(){ for (const off of [0, 1]){ const c = cells(off).find((c, i) => c && c.e && (off || i >= tdi())); if (c) return {day:Brain.dayNo(c.t), set:1, w:c.w, mg:c.mg, hour:(Brain.guessVisit(B(), Date.now(), true) || {}).hour}; } const pl = brain().next, td = Brain.dayNo(Date.now()), l = done()[0]; if (pl && pl.day >= td && (!l || Brain.dayNo(l.startedAt) < pl.day)) return {day:pl.day, set:1, hour:(Brain.guessVisit(B(), Date.now(), true) || {}).hour}; const nowDone = l && Brain.dayNo(l.startedAt) === td; return Brain.guessVisit(B(), nowDone ? Date.now() + DAY : Date.now(), !nowDone); }
const relDay = n => { const d = n - Brain.dayNo(Date.now()); return d === 0 ? "сьогодні" : d === 1 ? "завтра" : dOf(n).toLocaleDateString("uk-UA", {weekday:"long", day:"numeric", month:"long", timeZone:"UTC"}); };
const accNow = () => Brain.acc(B(), "all");
function spark(){ const p = B().log.filter(l => l.all != null).slice(-12); if (p.length < 2) return ""; const W = 90, H = 30, x = i => 3 + (W - 6) * i / (p.length - 1), y = v => H - 3 - (H - 6) * v; return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path d="${p.map((l, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(l.all).toFixed(1)).join(" ")}" fill="none" stroke="var(--vio)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(p.length - 1)}" cy="${y(p[p.length - 1].all)}" r="3.5" fill="var(--vio)"/></svg>`; }
function fcCard(){
  if (B().n < 3) return ""; const v = nextVisit(); if (!v) return ""; const a = accNow(), h = v.hour != null ? Math.round(v.hour) : null;
  return `<section class="card fc"><div class="row sp"><h3>Мій прогноз</h3><button class="btn ghost sm" data-act="know" type="button">Точність ${a != null ? Math.round(a * 100) + "%" : ""}</button></div>
    <p class="fcd">${v.set ? "Домовились: " : "Чекаю тебе "}<b>${esc(relDay(v.day))}${h != null ? ", близько " + h + ":00" : ""}</b></p><p class="small muted">${v.set ? "Записала твій день." : "Впевненість " + Math.min(97, Math.round(v.near * 100)) + "% з точністю до дня. Чим більше тренувань, тим точніше."}</p>
    <div class="row" style="margin-top:10px">${v.set ? "" : `<button class="btn sm" data-act="nvok" data-v="${v.day}" type="button">Так, буду</button>`}<a class="btn sm" href="${esc(calUrl(v))}" target="_blank" rel="noopener">У календар</a><button class="btn sm" data-act="nvno" type="button">Інший день</button>${spark()}</div></section>`;
}
const AQ = [["ex", "Вправи наперед"], ["ex3", "Наступна в трійці"], ["w", "Ваги"], ["r", "Повторення"], ["f", "Легко чи важко"], ["min", "Тривалість"], ["day", "День візиту"]];
function accBlock(){
  const s = B(); if (!s.log.length) return ""; const p = s.log.filter(l => l.all != null).map(l => ({t:l.t, v:Math.round(l.all * 100), c:"#B79CFF"}));
  return `<div class="accb"><div class="row sp"><b>Точність моїх прогнозів</b><b class="bwv">${Math.round(accNow() * 100)}%</b></div>${p.length > 1 ? `<div class="chart">${lineChart(p, "Точність прогнозів, відсотків", 20)}</div>` : ""}<div class="accg">${AQ.map(([q, n]) => { const a = Brain.acc(s, q); return `<span><b>${a == null ? "—" : Math.round(a * 100) + "%"}</b>${n}</span>`; }).join("")}</div>
    <p class="tiny muted">Вгадую перед кожним підходом: вправу, вагу, повторення, відчуття. Потім звіряю з фактом і підправляю модель. ${s.n < 12 ? "Поки що записів мало: " + s.n + ". Помітна точність приходить після 10–15." : ""}</p></div>`;
}
function openNext(){ openSheet(`<h3>Коли прийдеш?</h3><div class="chips wrap">${[1, 2, 3, 4, 5, 6, 7].map(i => { const n = Brain.dayNo(Date.now()) + i; return `<button type="button" data-act="nvok" data-v="${n}">${esc(relDay(n))}</button>`; }).join("")}</div><p class="tiny muted">Я запам'ятаю день і підкажу про нього на головній. Нагадувань на телефон журнал не надсилає.</p>`); }
/* підсумок після тренування: що вгадала */
function fcResult(w){
  const l = B().log.find(x => x.id === w.id); if (!l || l.all == null) return ""; const i = B().log.indexOf(l), pv = i > 0 ? B().log[i - 1].all : null, r = [];
  if (l.exN[1]) r.push(`вправи ${l.exN[0]} з ${l.exN[1]}`); if (l.wN[1]) r.push(`ваги ${l.wN[0]} з ${l.wN[1]}`); if (l.rN[1]) r.push(`повторення ${l.rN[0]} з ${l.rN[1]}`); if (l.fN[1]) r.push(`відчуття ${l.fN[0]} з ${l.fN[1]}`); if (l.minE != null) r.push("час " + (l.minE === 0 ? "точно" : "±" + Math.abs(l.minE) + " хв"));
  return `<div class="accb"><div class="row sp"><b>Я вгадала</b><b class="bwv">${Math.round(l.all * 100)}%</b></div><p class="small muted">${esc(r.join(", "))}.${pv != null ? (l.all > pv + .02 ? " Краще, ніж минулого разу." : l.all < pv - .02 ? " Ти мене здивувала. Записала і вчуся." : " Як минулого разу.") : ""}</p></div>`;
}

/* =================== чому така вага =================== */
function openWhy(k){
  const e = exOf(k), m = S.work ? S.work.m : (queue()[0] || {m:"V"}).m, sg = suggest(k, m, S.work && S.work.id), q = sg.q, b = B(), key = nowKey(k), h = (b.th[key] || {}).h || [], rows = [];
  if (!q){ openSheet(`<h3>${esc(e.name)}</h3><p>Ще немає з чого рахувати. Постав вагу, з якою лишається запас 2 повтори.</p>`); return; }
  const L = q.last && q.last.done[k] ? q.last : null;
  if (L) rows.push(["Останній раз", dateStr(L.t) + ": " + setsTxt(L.sets[k], e)]);
  rows.push(["Оцінка твоєї сили", (q.n ? "приблизно " + Math.round(q.max) + " кг на один раз" : "за схожими вправами близько " + Math.round(q.max) + " кг на один раз") + ". Похибка ±" + Math.round(q.sd * 100) + "%"]);
  rows.push(["Ціль", "близько " + Math.round(q.T) + " повт. і запас " + fmt(Math.round(q.rir * 10) / 10)]);
  rows.push(["За розрахунком", fmt(Math.round(q.raw * 10) / 10) + " кг"]);
  if (q.days > 14) rows.push(["Пауза", nDays(Math.round(q.days)) + ", тому трохи обережніше"]);
  if (q.cap) rows.push(["Обмеження", q.cap === "up" ? "більше ніж на крок за раз не додаю" : "різко не знижую"]);
  if ((brain().tune || {})[k]) rows.push(["Твоя правка", brain().tune[k].d < 0 ? "легше на крок" : "важче на крок"]);
  openSheet(`<div class="eyebrow">Чому така вага</div><h3>${esc(e.name)}: ${fmt(sg.weight)} кг</h3><div>${rows.map(r => `<div class="fact"><div><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div></div>`).join("")}</div>
    ${h.length > 1 ? `<h4>Як росте оцінка сили, кг на один раз</h4><div class="chart">${lineChart(h.map(z => ({t:z[0], v:Math.round(Math.exp(z[1]) * 10) / 10})), "Оцінка сили", 5)}</div>` : ""}
    <h4>Не згоден?</h4><div class="seg"><button type="button" data-act="tune" data-k="${esc(k)}" data-v="-1">Легше</button><button type="button" data-act="tune" data-k="${esc(k)}" data-v="0">Як є</button><button type="button" data-act="tune" data-k="${esc(k)}" data-v="1">Важче</button></div>
    <p class="tiny muted">Число на один раз лише для розрахунку. Пробувати його в залі не треба.</p>`);
}

/* =================== зайнято: три найкращі заміни =================== */
function swapRank(k){
  const w = S.work, lib = LX(), g = lib[k] ? lib[k].grp : null, tr = B().tr[k] || {}, ms = s => String(s || "").toLowerCase().split(/[,. ]+/).filter(x => x.length > 4), a = ms(exOf(k).muscles);
  return Object.keys(lib).filter(x => x !== k && lib[x].grp === g && (S.prefs || {})[x] !== -2 && !(w.ex[x] && w.ex[x].length)).map(x => ({x, s:rankOf(x, w.w) + (tr[x] || 0) * 1.6 + ms(lib[x].muscles).filter(q => a.includes(q)).length * .35 - Math.abs(presc(lib[x], "S").max - presc(exOf(k), "S").max) * .06})).sort((p, q) => q.s - p.s).map(o => o.x);
}
function openSwap(k){
  const w = S.work, l = swapRank(k).slice(0, 3); S.pick = {mode:"swap", k, g:exOf(k).grp || "abs"};
  openSheet(`<div class="eyebrow">Замість «${esc(exOf(k).name)}»</div><h3>Візьми одну з цих</h3><div class="sw3">${l.map((x, i) => { const sg = suggest(x, w.m, w.id); return `<button type="button" data-act="pick" data-k="${esc(x)}">${thumb(x, "big3")}<span><b>${esc(exOf(x).name)}</b><span>${pickWhy(x)}${sg.weight ? " · " + fmt(sg.weight) + " кг" : ""}${i === 0 && (B().tr[k] || {})[x] ? " · минулого разу взяла її" : ""}</span></span></button>`; }).join("")}</div>
    <div class="row"><button class="btn" data-act="swapall" data-k="${esc(k)}" type="button">Усі вправи</button><button class="btn" data-act="later" data-k="${esc(k)}" type="button">Зробити цю пізніше</button></div>`);
  S.pick = {mode:"swap", k, g:exOf(k).grp || "abs"};
}

/* =================== плато й розвантаження =================== */
function plateaus(){
  const out = [], b = B(), d = done(); 
  for (const key in b.th){ const q = b.th[key], h = q.h || [], k = q.k; if (h.length < 4) continue; const l = h.slice(-4), span = (l[3][0] - l[0][0]) / DAY; if (span < 18 || Date.now() - l[3][0] > 40 * DAY) continue; if (Math.max(l[1][1], l[2][1], l[3][1]) <= l[0][1] + .008 && (l[2][2] + l[3][2]) / 2 >= .5) out.push({id:"pl-" + key + "-" + l[3][0], t:`<b>${esc(exOf(k).name)}</b> стоїть на місці вже ${Math.round(span / 7)} ${plural(Math.round(span / 7), "тиждень", "тижні", "тижнів")}, і йде важко. Зазвичай допомагає крок назад або схожа вправа.`, a:[["Легше на крок", "intune", k], ["Інша вправа", "plsw", k], ["Лишити", "inno"]]}); }
  const r = d.slice(0, 3); if (r.length === 3 && r[0].startedAt - r[2].startedAt <= 16 * DAY && Date.now() - r[0].startedAt < 7 * DAY){ let f = 0, n = 0; r.forEach(s => { for (const k in s.ex) s.ex[k].forEach(x => { if (x.d && x.f){ n++; if (x.f === 3) f++; } }); }); if (n >= 15 && f / n >= .65) out.push({id:"dl-" + r[0].id, t:`Три тренування поспіль більшість підходів <b>важкі</b> (${Math.round(f / n * 100)}%). Зробити наступне розвантажувальним: половина підходів, ваги −10%?`, a:[["Так", "deload"], ["Ні", "inno"]]}); }
  return out;
}

/* =================== скажи тренеру словами =================== */
function coachBox(r){
  return `<div class="cb"><div class="inl"><input id="ctxt" type="text" maxlength="200" placeholder="Скажи словами: 30 хвилин, тягне плече…" value="${esc(r.say || "")}" aria-label="Скажи тренеру, що змінити"><button class="btn sm" data-act="coach" type="button"${S.cBusy ? " disabled" : ""}>${S.cBusy ? "Думаю…" : "Сказати"}</button></div>${r.rep ? `<div class="${r.doc ? "note bad" : "note good"}">${esc(r.rep)}${r.ed ? ` <button class="lnk" data-act="coachoff" type="button">Скасувати зміни</button>` : ""}</div>` : ""}</div>`;
}
const BODY = [["calves", /лит(?:к|ок)/], ["legs", /ног|нога|колін|стегн|сідниц|гомілк/], ["back", /спин|поперек|лопатк/], ["shoulders", /плеч/], ["arms", /рук[аиу]?(?![а-яіїє])|рукам|лікт|лікоть|біцепс|трицепс|зап.яст|кист/], ["chest", /груд/], ["abs", /прес(?![а-яіїє]*інг)|живіт|живот/]];
const JOINT = [[/спин|поперек/, 0], [/колін/, 1], [/плеч/, 2], [/лікт|лікоть|зап.яст/, 3]];
/* розбирає фразу прямо в телефоні: час, біль, «без ніг», «більше спини», «легше» */
function parseCoach(txt, cur, w){
  const t = " " + String(txt).toLowerCase().replace(/[’ʼ`]/g, "'") + " ", lib = LX(), v = {remove:[], swap:[], add:[], sore:{}, rep:[]}, NG = g => g === "calves" ? "литки" : MG[g].toLowerCase(), bits = t.split(/[,.;!?]| але | і ще | а ще /);
  let m = t.match(/(\d{2,3})\s*(?:хв|мін)/); if (m) v.minutes = +m[1]; else if ((m = t.match(/(\d(?:[.,]\d)?)\s*год/))) v.minutes = Math.round(parseFloat(m[1].replace(",", ".")) * 60); else if (/пів\s*години|півгодини/.test(t)) v.minutes = 30; else if (/мало часу|поспіша|швидк|швиденько|коротк/.test(t)) v.minutes = 30;
  if (v.minutes) v.rep.push("Уклала у " + Math.max(15, Math.min(150, Math.round(v.minutes / 5) * 5)) + " хвилин");
  for (const b0 of bits){ const b = " " + b0 + " ", gs = BODY.filter(x => x[1].test(b)).map(x => x[0]), pain = /бол[иіяю]|тягне|тягнуть|ниє|ниют|травм|потяг|защем|крутить|стріля|дискомфорт/.test(b), no = /без |не хочу|прибери|пропуст|не треба|жодн/.test(b), more = /більше |додай|хочу /.test(b) && !no; if (!gs.length) continue;
    if (pain){ gs.forEach(g => { v.sore[g === "calves" ? "legs" : g] = /бол/.test(b) ? 2 : 1; }); const drop = new Set(); JOINT.forEach(([re, z]) => { if (re.test(b)) SLOTDROP.z[z].forEach(k => drop.add(k)); }); let n = 0;
      cur.forEach(k => { if (!drop.has(k)) return; const c = Object.keys(lib).filter(x => lib[x].grp === lib[k].grp && !drop.has(x) && !cur.includes(x) && !v.swap.some(q => q.to === x) && (S.prefs || {})[x] !== -2).sort((x, y) => rankOf(y, w) - rankOf(x, w))[0]; if (c) v.swap.push({from:k, to:c}); else v.remove.push(k); n++; }); v.rep.push("Бережемо: " + gs.map(NG).join(", ") + (n ? ". Замінила або прибрала вправ: " + n : "")); }
    else if (no){ const r = cur.filter(k => gs.includes(mgOf(k)) || gs.includes(exOf(k).grp)); r.forEach(k => v.remove.push(k)); v.rep.push(r.length ? "Прибрала вправ: " + r.length + " (" + gs.map(NG).join(", ") + ")" : "Цих м'язів сьогодні й так немає"); }
    else if (more) gs.forEach(g => { const c = Object.keys(lib).filter(x => (mgOf(x) === g || lib[x].grp === g) && !cur.includes(x) && (S.prefs || {})[x] !== -2).sort((x, y) => rankOf(y, w) - rankOf(x, w))[0]; if (c){ v.add.push(c); v.rep.push("Додала «" + exOf(c).name + "»"); } }); }
  if (/легш|втом|не виспа|погано спа|мало спа|без сил|немає сил|розбит|слабк/.test(t)){ v.lighter = true; v.rep.push("Зробила легше"); }
  if (SYMP.test(t)){ v.doctor = true; v.rep = ["Сьогодні краще не тренуватися. Якщо біль сильний, раптовий або не минає, звернись до лікаря"]; }
  return v.rep.length ? v : null;
}
async function askCoach(txt){
  const r = S.rd; if (!r || !txt.trim()) return; r.say = txt; const lib = LX(), p = planUnits(r.w, r.m, r.v || readyRec(), rdOpts(r)), cur = p.us.map(u => u.k), v = parseCoach(txt, cur, r.w);
  if (!v){ r.rep = "Не зрозуміла. Можу змінити час, прибрати групу м'язів, врахувати біль або зробити легше. Наприклад: 40 хвилин, без ніг."; r.ed = null; drawReady(); return; }
  r.ed = {out:v.remove, sw:{}, add:v.add.slice(0, 3)}; v.swap.forEach(q => { r.ed.sw[q.from] = q.to; });
  if (v.minutes) r.limit = Math.max(15, Math.min(150, Math.round(v.minutes / 5) * 5)); for (const g in v.sore) r.sore[g] = v.sore[g]; if (v.lighter) r.v = "light"; r.doc = !!v.doctor; if (r.doc) r.pain = "1";
  r.rep = v.rep.join(". ") + "."; drawReady();
}

/* =================== підсумок місяця чи року =================== */
const inR = (s, a, b) => s.startedAt >= a && s.startedAt < b;
function strengthIdx(){ const o = {}; const b = B(); for (const key in b.th){ const q = b.th[key], h = q.h || []; if (h.length < 2 || insights().some(x => x.id === "vr-" + q.k)) continue; const g = mgOf(q.k); (o[g] = o[g] || []).push(q.m - h[0][1]); } const r = {}; GROUPS.forEach(g => { r[g] = o[g] ? Math.round(100 * Math.exp(o[g].reduce((a, x) => a + x, 0) / o[g].length)) : null; }); return r; }
function radar(){
  const v = strengthIdx(), ks = GROUPS.filter(g => g !== "abs" || v.abs != null), have = ks.filter(g => v[g] != null); if (have.length < 2) return ""; const mx = Math.max(112, Math.max.apply(null, have.map(g => v[g])) + 4), mn = Math.min(88, Math.min.apply(null, have.map(g => v[g])) - 4), W = 380, H = 276, cx = W / 2, cy = H / 2 - 4, R = 88, pt = (i, val) => { const a = -Math.PI / 2 + 2 * Math.PI * i / ks.length, r = R * Math.max(.08, (val - mn) / (mx - mn)); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }, poly = f => ks.map((g, i) => pt(i, f(g)).map(x => x.toFixed(1)).join(",")).join(" ");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Зміна сили за групами: ${have.map(g => MG[g] + " " + v[g] + "%").join(", ")}">${[mn + (mx - mn) / 3, mn + 2 * (mx - mn) / 3, mx].map(l => `<polygon points="${poly(() => l)}" fill="none" stroke="#2A2F42"/>`).join("")}${ks.map((g, i) => { const [x, y] = pt(i, mx); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#2A2F42"/>`; }).join("")}
    <polygon points="${poly(() => 100)}" fill="none" stroke="#8D95AB" stroke-dasharray="4 4" stroke-width="1.5"/><polygon points="${poly(g => v[g] == null ? 100 : v[g])}" fill="#FFC043" fill-opacity=".22" stroke="#FFC043" stroke-width="2.5" stroke-linejoin="round"/>
    ${ks.map((g, i) => { const a = -Math.PI / 2 + 2 * Math.PI * i / ks.length, x = cx + (R + 16) * Math.cos(a), y = cy + (R + 16) * Math.sin(a), an = Math.abs(Math.cos(a)) < .2 ? "middle" : Math.cos(a) > 0 ? "start" : "end"; return `<text x="${x.toFixed(0)}" y="${(y + 2).toFixed(0)}" text-anchor="${an}" style="font-size:14px;fill:#F3F5FA">${MG[g]}</text><text x="${x.toFixed(0)}" y="${(y + 18).toFixed(0)}" text-anchor="${an}" style="font-size:13px">${v[g] == null ? "мало даних" : (v[g] >= 100 ? "+" : "−") + Math.abs(v[g] - 100) + "%"}</text>`; }).join("")}</svg>`;
}
function webCard(){ const r = radar(); return r ? `<section class="card chart"><h3>Павутинка сили</h3><p class="tiny muted" style="margin:4px 0">Пунктир показує, з чого ти почала. Жовте показує, де ти зараз.</p>${r}</section>` : ""; }
const tonSay = T => { if (T < 1.5) return "Непоганий початок"; if (T < 7){ const n = Math.round(T / 1.5); return "Це приблизно " + n + " " + plural(n, "легковик", "легковики", "легковиків") + ". Без водіїв"; } const n = Math.round(T / 6); return "Це приблизно " + n + " " + plural(n, "слон", "слони", "слонів") + ". Жоден не поскаржився"; };
function openRecap(kind){
  const now = new Date(), y = now.getFullYear(), a = kind === "year" ? new Date(y - (now.getMonth() === 0 && now.getDate() < 20 ? 1 : 0), 0, 1).getTime() : new Date(y, now.getMonth() - (kind === "prev" ? 1 : 0), 1).getTime(), da = new Date(a), b = kind === "year" ? new Date(da.getFullYear() + 1, 0, 1).getTime() : new Date(da.getFullYear(), da.getMonth() + 1, 1).getTime(), ss = done().filter(s => inR(s, a, b)), ac = acts().filter(x => x.t >= a && x.t < b);
  if (!ss.length){ openSheet(`<h3>Поки порожньо</h3><p class="muted">За цей період ще немає тренувань.</p>`); return; }
  const cnt = {}, vol = {}, mus = {}; let sets = 0, ton = 0, mins = 0, reps = 0; ss.forEach(s => { ton += tonnage(s); mins += durMin(s) || 0; for (const k in s.ex){ const n = s.ex[k].filter(x => x.d).length; if (!n) continue; cnt[k] = (cnt[k] || 0) + 1; sets += n; s.ex[k].forEach(x => { if (x.d && !isTime(exOf(k))) reps += x.r || 0; }); const g = mgOf(k); vol[g] = (vol[g] || 0) + n; } });
  const top = Object.keys(cnt).sort((x, z) => cnt[z] - cnt[x]).slice(0, 3), mx = Math.max.apply(null, Object.values(vol)), miss = GROUPS.slice().sort((x, z) => (vol[x] || 0) - (vol[z] || 0))[0], b0 = B(), gr = Object.keys(b0.th).map(key => ({k:b0.th[key].k, h:b0.th[key].h.filter(z => z[0] >= a && z[0] < b)})).filter(q => q.h.length > 1).map(q => ({k:q.k, d:Math.exp(q.h[q.h.length - 1][1] - q.h[0][1]) - 1})).sort((x, z) => z.d - x.d)[0], big = ss.slice().sort((x, z) => tonnage(z) - tonnage(x))[0], wd = {}; ss.forEach(s => { const q = new Date(s.startedAt).getDay(); wd[q] = (wd[q] || 0) + 1; }); const bd = +Object.keys(wd).sort((x, z) => wd[z] - wd[x])[0];
  GROUPS.forEach(g => G2M[g].forEach(m => { mus[m] = vol[g] ? Math.max(.12, vol[g] / mx) : 0; })); const T = ton / 1000, title = kind === "year" ? "Твій " + da.getFullYear() + "-й" : da.toLocaleDateString("uk-UA", {month:"long"}), who = !vol.legs || vol.legs < (vol.arms || 0) * .5 ? "Майстриня рукавів" : (vol.abs || 0) >= mx ? "Повелителька преса" : ss.length >= 40 ? "Залізна звичка" : "Збирачка вправ";
  openSheet(`<div class="rcp"><div class="eyebrow">Підсумок</div><h3${kind === "year" ? "" : ` style="text-transform:capitalize"`}>${esc(title)}</h3>
    <div class="sum"><div><b>${ss.length}</b><span>${plural(ss.length, "тренування", "тренування", "тренувань")}</span></div><div><b>${fmt(Math.round(mins / 6) / 10)}</b><span>годин</span></div><div><b>${sets}</b><span>підходів</span></div></div>
    <div class="rcpb"><b class="huge">${T.toFixed(1).replace(".", ",")} т</b><span>підняла загалом${funLv() ? ". " + tonSay(T) : ""}</span></div>
    <div class="rcpm"><div class="rcb"><img id="rpF" src="${TP}_f.webp" alt="" width="102" height="190"><img id="rpB" src="${TP}_b.webp" alt="" width="102" height="190"></div><div><b>Де працювала</b><p class="small muted">Найбільше: ${esc(Object.keys(vol).sort((x, z) => vol[z] - vol[x]).slice(0, 2).map(g => (MG[g] || g).toLowerCase()).join(", "))}. Найменше: ${esc(MG[miss].toLowerCase())}, ${vol[miss] || 0} підх.</p></div></div>
    <h4>Найчастіші вправи</h4><div style="display:grid;gap:6px">${top.map(k => `<div class="srow">${thumb(k)}<div><b>${esc(exOf(k).name)}</b><span>${cnt[k]} ${plural(cnt[k], "раз", "рази", "разів")}</span></div></div>`).join("")}</div>
    ${gr && gr.d > .01 ? `<div class="rcpb"><b class="huge">+${Math.round(gr.d * 100)}%</b><span>найбільший приріст сили: ${esc(exOf(gr.k).name.toLowerCase())}</span></div>` : ""}
    <div class="fact"><div><span>Найважчий день</span><b>${esc(dateLong(big.startedAt))}, ${(tonnage(big) / 1000).toFixed(1).replace(".", ",")} т</b></div></div><div class="fact"><div><span>Улюблений день</span><b>${WDN[bd]}</b></div></div>${ac.length ? `<div class="fact"><div><span>Поза залом</span><b>${ac.length} ${plural(ac.length, "активність", "активності", "активностей")}, ${ac.reduce((x, q) => x + (+q.min || 0), 0)} хв</b></div></div>` : ""}<div class="fact"><div><span>Мої прогнози</span><b>точність ${Math.round((accNow() || 0) * 100)}%</b></div></div>
    ${funLv() ? sayLine("Твоє звання: " + who + ". Носи з гордістю.") : ""}
    <div class="note"><b>${kind === "year" ? "Що дасть найбільше наступного року" : "Що дасть найбільше далі"}:</b> ${esc(MG[miss].toLowerCase())}. ${ss.length / Math.max(1, (Math.min(b, Date.now()) - Math.max(a, ss[ss.length - 1].startedAt)) / (7 * DAY)) < 1.5 ? "І два візити на тиждень замість одного: для сили це найбільший важіль." : "І так само регулярно."}</div>
    <button class="btn primary big" data-act="closesheet" type="button">Далі</button></div>`);
  const paint = () => { const f = document.getElementById("rpF"); if (!f || !G3.api) return; try { const [x, z] = G3.api.snap(mus, 300, 560, 0); f.src = x; document.getElementById("rpB").src = z; } catch(e){} }; if (G3.api) paint(); else if (!G3.fail) g3load().then(paint).catch(() => {});
}
function recapCard(){
  const n = new Date(), yr = (n.getMonth() === 11 && n.getDate() >= 18) || (n.getMonth() === 0 && n.getDate() < 15), mo = n.getDate() <= 5 && !yr; if (!(yr || mo) || done().length < 3) return "";
  return `<button class="recapb" data-act="recap" data-v="${yr ? "year" : "prev"}" type="button"><b>${yr ? "Твій рік у залі" : "Підсумок місяця"}</b><span>Тонни, рекорди, павутинка сили і трохи правди</span></button>`;
}
/* події */
async function act3(act, b){
  const k = b.dataset.k, v = b.dataset.v, w = S.work;
  switch (act){
    case "nvok": closeSheet(); await saveBrain({next:{day:+v, at:Date.now()}}); toast("Домовились"); keep(); return true;
    case "nvno": openNext(); return true;
    case "tune": { const t = Object.assign({}, brain().tune); if (+v) t[k] = {d:+v, at:Date.now()}; else delete t[k]; await saveBrain({tune:t}); if (w && w.status === "active" && w.ex[k]){ const sg = suggest(k, w.m, w.id); w.ex[k].forEach(x => { if (!x.d && !x.t) x.w = sg.weight; }); S.D = null; scheduleSave(); render(); } openWhy(k); return true; }
    case "busy": openSwap(k); return true;
    case "swapall": S.pick = null; openPick("swap", k); return true;
    case "always": { const q = S.subq; S.subq = null; if (q){ await saveBrain({sub:Object.assign({}, brain().sub, {[q.from]:q.to})}); toast("Запам'ятала заміну"); } render(); return true; }
    case "today1": S.subq = null; render(); return true;
    case "plsw": { const g = exOf(v).grp, c = Object.keys(LX()).filter(x => x !== v && P().exercises[x].grp === g && (S.prefs || {})[x] !== -2).sort((x, y) => rankOf(y, (queue()[0] || {}).w) - rankOf(x, (queue()[0] || {}).w))[0]; await saveBrain({sub:Object.assign({}, brain().sub, {[v]:c}), no:Object.assign({}, brain().no, {[b.dataset.id]:Date.now()})}); toast("Далі: " + exOf(c).name); keep(); return true; }
    case "deload": await saveBrain({dl:Date.now(), no:Object.assign({}, brain().no, {[b.dataset.id]:Date.now()})}); toast("Наступне буде розвантажувальним"); keep(); return true;
    case "coach": { const i = $("#ctxt"); if (i) askCoach(i.value); return true; }
    case "coachoff": if (S.rd){ S.rd.ed = null; S.rd.rep = ""; S.rd.say = ""; S.rd.limit = S.settings.limit || 0; S.rd.v = null; S.rd.sore = {}; drawReady(); } return true;
    case "recap": openRecap(v); return true;
  }
  return false;
}
const subBar = () => S.subq && S.work ? `<div class="feelbar full prop"><div class="small"><b>Ставити «${esc(exOf(S.subq.to).name)}» замість «${esc(exOf(S.subq.from).name)}» і надалі?</b></div><div class="seg two"><button type="button" data-act="always">Так, завжди</button><button type="button" data-act="today1">Лише сьогодні</button></div></div>` : "";

/* =================== манекен говорить =================== */
const QP = {
  morning:["Доброго ранку. Штанга вже прокинулась, лишилась ти.", "Ранок. Кава в руці рахується розминкою кисті. Але лише кисті.", "О, ти рано. Я ще навіть не розім'яла суглоби, а в мене їх 52.", "Ранковий зал: черг немає, виправдань теж."],
  day:["Привіт. Я тут стою в шортах цілий день. Приєднуйся.", "Обідня перерва сама себе не прокачає.", "Привіт. М'язи питали, чи ти ще пам'ятаєш їх поіменно.", "Сиджу в телефоні, чекаю на тебе. Класика."],
  evening:["Вечір. Диван дзвонив, я сказала, що ти зайнята.", "Добрий вечір. Після роботи штанга хоча б не ставить дедлайнів.", "Вечірнє тренування: наради закінчились, залишились підходи.", "Привіт. Таблиці закрито, гантелі відкрито."],
  night:["Ніч. М'язи ростуть уві сні, тож це теж план.", "Пізно. Навіть я вже моргаю, а я намальована.", "Лягай. Завтра вага буде така сама, я перевіряла."],
  fresh:["Учора вже було тренування. Сьогодні відпочивай без докорів, це теж робота.", "Відновлюйся. М'язи зараз на закритій нараді з білком."],
  week:["Тиждень минає, а гантелі сумують. Не драматизую, просто повідомляю.", "Давненько не бачились. Я тримала позу весь цей час."],
  back:["Повернулась! Я вже думала дати оголошення: «Загубилась атлетка, відгукується на “ще два”».", "О, жива. Сьогодні легше: ваги нижчі, гордість та сама.", "Пауза була довга, але абонемент тебе не забув. Почнемо м'яко.", "Повернення рахується за окрему вправу. Важку. Вже зараховано."],
  mday:["Сьогодні твій день за графіком. Я не наполягаю. Я просто вже в шортах.", "Твій звичний день. Збіг? Я так не думаю."],
  goal:["Ціль тижня виконано. Можеш ходити залом і повільно кивати.", "Тиждень закрито. Диван дозволено, квитанцію додаю."],
  legs:["День ніг. Сходи завтра запам'ятай заздалегідь.", "Ноги. Так, вони досі там, унизу.", "Присід любить усіх однаково: боляче."],
  chest:["День грудей. Віджимання рахуються, навіть якщо ніхто не бачив.", "Жим. Штанга вгору, самооцінка слідом."],
  back_:["Спина. Її не видно в дзеркалі, тож повір мені на слово: пора.", "Спина нарешті дочекалась. Вона вже писала скаргу."],
  arms:["Плечі й руки. Рукави попереджено.", "День рук. Пакети з магазину відтепер в один захід."],
  rest:["Дихай. Телефон не важить і пів кіло, він не рахується за гантель.", "Відпочинок теж у плані. Я перевіряла двічі.", "Вода. Це той прозорий передтрен.", "Не ходи далеко. Тренажер займуть, я знаю цих людей.", "Поки відпочиваєш, я тримаю позу. Без оплати.", "Струсни руки. Виглядає дивно, працює добре.", "Якщо хтось питає «довго ще?», кажи «останній». Завжди.", "Плечі вниз. Не ті, що болять, а ті, що біля вух."],
  hard:["Важко? Значить, не дарма заплатила за абонемент.", "Було важко. Записала. Без осуду, з повагою.", "Обличчя було переконливе. Зарахувала."],
  easy:["Легко? Цікаво. Дуже цікаво. Записую.", "Легко, кажеш. Гантелі образились і просять важчих подруг.", "Ох, як ми заговорили. Накинемо?"],
  pr:["Новий рекорд! Я б заплескала, але в мене руки зайняті.", "Рекорд. Штанга просить не розповідати іншим штангам.", "Рекорд! Минула ти щойно програла."],
  swap:["Замінила. Я не ображаюсь, я записую.", "Гаразд. План був пропозицією, я так і думала.", "Ще одна заміна, і складатимеш план ти, а качатимусь я."],
  half:["Половина позаду. Далі тільки спогади про легкі часи.", "Екватор. Назад уже довше, ніж вперед."],
  last:["Останній підхід. Той самий, про який ти казала «ще один і все».", "Фінальний. Зроби так, ніби хтось знімає."],
  plank:["Планка: єдина вправа, де час справді зупиняється.", "Тримай. Секунда тут важить як три звичайних."],
  finish:["Готово. Можна знову вдавати, що сходи не існують.", "Усе. Іди гордо, але повільно, бо ноги.", "Зроблено. Офіційно дозволяю другий обід. Білковий.", "Записала усе. Свідків багато, відмовитись не вийде."],
  few:["Коротко, але чесно. Нуль було б гірше, я рахувала.", "Не все, зате прийшла. Половина світу ще шукає другу шкарпетку."],
  tap:["Не тикай, я лоскотна.", "Так, я на місці. Де мені ще бути.", "Анатомія навчила мене одного: у тебе теж є сідничні. Користуйся.", "Жартую за розкладом, тренуйся поза ним.", "Я вмію 111 вправ і жодного танцю.", "Моя тренерка каже, що я надто статична."]
};
const funLv = () => S.settings.fun == null ? 2 : S.settings.fun;
const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
/* серйозно, коли болить, погано або був симптом */
function serious(){ const td = (S.recov || {})[todayKey()] || {}, w = S.work, l = done()[0]; return Object.keys(td).some(g => td[g] === 2) || !!(w && (hasSymp(w) || (w.readiness && w.readiness.pain === "1"))) || !!(l && hasSymp(l) && daysAgo(l.startedAt) < 4); }
function quip(kind, seed){ const a = QP[kind]; if (!a || !funLv() || serious()) return ""; const h = hash(kind + (seed == null ? todayKey() : seed)); if (funLv() === 1 && h % 3) return ""; return a[h % a.length]; }
function greet(){
  const l = done()[0], d = pauseDays(), h = new Date().getHours(), st = stats(), r = rhythm(), a = isSelf() ? (todayCell() || {}).a : queue()[0] && WK(queue()[0].w).accent, n = S.sayN || 0;
  if (serious()) return Object.values((S.recov || {})[todayKey()] || {}).includes(2) ? "Бачу, що сьогодні болить. Без жартів: не поспішай, болюче сьогодні не чіпаємо." : "Минулого разу ти писала, що було зле. Як ти зараз? Якщо повториться, зупинись і покажись лікарю.";
  if (!funLv()) return "";
  if (n) return QP.tap[(n - 1) % QP.tap.length];
  const pick = k => QP[k][hash(k + todayKey()) % QP[k].length];
  if (!l) return "Привіт. Я твоя манекенниця. Показую вправи, рахую підходи, інколи жартую. Почнемо?";
  if (d >= 10) return pick("back"); if (d === 0 && Date.now() - (l.finishedAt || l.startedAt) < 10 * 36e5) return pick("finish");
  if (d <= 1) return pick("fresh"); if ((st.weeks[weekStart(Date.now())] || 0) >= (S.settings.goal || 2)) return pick("goal");
  if (r && !saidNo("days") && r.days.includes(new Date().getDay()) && hash(todayKey()) % 2) return pick("mday"); if (d >= 7) return pick("week");
  const ac = {legs:"legs", chest:"chest", back:"back_", arms:"arms"}[a]; if (ac && hash(todayKey()) % 3 === 0) return pick(ac);
  return pick(h < 5 ? "night" : h < 12 ? "morning" : h < 17 ? "day" : h < 23 ? "evening" : "night");
}
const sayBox = t => t ? `<button class="say span2" data-act="say" type="button"><img src="${TP}_me.webp" alt="" width="52" height="52"><span>${esc(t)}</span></button>` : "";
const sayLine = t => t ? `<p class="sayl"><img src="${TP}_me.webp" alt="" width="28" height="28"><span>${esc(t)}</span></p>` : "";

/* =================== тренування і годинник ===================
   Дані: S.health.daily (дані по днях) + S.morning (ранкові цифри). Ранкові важливіші. */
const dkey = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const HK = {sleep:{n:"Сон", u:"год", g:1, sd:.6, lo:2, hi:14}, hrv:{n:"HRV", u:"мс", g:1, sd:6, lo:8, hi:250}, rhr:{n:"Пульс спокою", u:"", g:-1, sd:3, lo:30, hi:120}, nhr:{n:"Пульс уві сні", u:"", g:-1, sd:1.8, lo:30, hi:120}, nhrv:{n:"HRV вночі", u:"мс", g:1, sd:9, lo:8, hi:250}, steps:{n:"Кроки", u:"", g:1, sd:1500, lo:0, hi:9e4}};
const dayV = (k, d) => { const m = (S.morning || {})[d]; if (m && m[k] != null) return +m[k]; const H = S.health && S.health.daily && S.health.daily[k]; return H && H[d] != null ? +H[d] : null; };
/* звичне для людини: медіана за 60 днів до дати, розкид стійкий до викидів */
function usual(k, t){ const a = []; for (let i = 1; i <= 60; i++){ const v = dayV(k, dkey(t - i * DAY)); if (v != null) a.push(v); } if (a.length < 10) { const H = S.health && S.health.daily && S.health.daily[k]; if (H) Object.keys(H).sort().slice(-45).forEach(d => a.push(+H[d])); } if (a.length < 10) return null; const m = med(a), dev = med(a.map(x => Math.abs(x - m))) * 1.48; return {m, sd:Math.max(HK[k].sd, dev), n:a.length}; }
/* пульс спокою в годиннику рахується за весь день і росте вже через саме тренування, тому для стану перед залом беремо ніч */
const nameLow = k => { const n = HK[k].n; return n.startsWith("HRV") ? n : n.toLowerCase(); };
/* z: наскільки сьогодні краще (+) чи гірше (−) за своє звичне */
function bodyZ(t){ const d = dkey(t), o = {n:0, z:0, p:[]}; const mo = (S.morning || {})[d] || {}; ["sleep", mo.hrv != null ? "hrv" : "nhrv", mo.rhr != null ? "rhr" : "nhr"].forEach(k => { const v = dayV(k, d), u = v == null ? null : usual(k, t); if (!u) return; const z = Math.max(-2.5, Math.min(2.5, (v - u.m) / u.sd * HK[k].g)); o.p.push({k, v, m:u.m, z}); o.z += z; o.n++; }); if (o.n) o.z /= o.n; return o; }
/* пульсове навантаження: хвилини, помножені на частку запасу пульсу (Banister). Так зал й інші активності можна порівняти між собою */
const hrMaxOf = () => (S.health && S.health.hrMax && +S.health.hrMax.value) || Math.max(185, Math.max.apply(null, done().map(s => +(s.watch || {}).max || 0).concat(0)));
const hrRest = () => { const u = usual("rhr", Date.now()); return u ? u.m : 62; };
const trimp = (min, avg) => { const x = Math.max(.05, Math.min(1, (avg - hrRest()) / (hrMaxOf() - hrRest()))); return GIRL ? min * x * .86 * Math.exp(1.67 * x) : min * x * .64 * Math.exp(1.92 * x); };
const loadS = s => { const w = s.watch || {}, m = +w.dur || durMin(s); return w.avg && m ? trimp(m, +w.avg) : null; };
const loadA = a => { const w = a.watch || {}, m = +w.dur || +a.min || 0; return m ? trimp(m, +w.avg || [110, 130, 150][a.int == null ? 1 : a.int]) : 0; };
/* форма дня на тренуванні: наскільки сильніша чи слабша за очікування рушія */
const formOf = s => { const l = B().log.find(x => x.id === s.id); return l && l.form != null ? l.form : null; };
function quad(s){
  const hi = hrInfo(s), f = formOf(s); if (!hi || hi.m == null || f == null) return null; const dh = hi.a - hi.m, up = f > .012, dn = f < -.012, H = dh > 4, L = dh < -4;
  const t = up && !H ? ["Сильніше за очікування, а серце працювало " + (L ? "спокійніше" : "як зазвичай") + ". Гарний знак.", "good"] : up && H ? ["Сильніше, але дорожче для серця. Наступного разу додай хвилину відпочинку у важких вправах.", ""] : dn && H ? ["Слабше за очікування, а пульс вищий. Схоже на втому: наступне зроби легшим.", "warn"] : dn ? ["Слабше за очікування, пульс " + (L ? "нижчий" : "звичний") + ". Ймовірно, просто легший день.", ""] : H ? ["Сила як очікувала, пульс вищий за звичний. Перевір сон і паузи між підходами.", ""] : L ? ["Та сама робота за нижчого пульсу. Серце звикає.", "good"] : ["Сила і пульс як зазвичай. Рівний робочий день.", ""];
  return {t:t[0], c:t[1], dh, f};
}
/* ---- що впливає на результат: чесна перевірка, а не вгадування ---- */
const corr = (x, y) => { const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let a = 0, b = 0, c = 0; x.forEach((v, i) => { a += (v - mx) * (y[i] - my); b += (v - mx) ** 2; c += (y[i] - my) ** 2; }); return b && c ? a / Math.sqrt(b * c) : 0; };
const rankA = a => { const s = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = []; for (let i = 0; i < s.length;){ let j = i; while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j++; for (let k = i; k <= j; k++) r[s[k][1]] = (i + j) / 2; i = j + 1; } return r; };
function permP(x, y){ const r = Math.abs(corr(x, y)); let seed = 11, c = 0; const N = 1500, rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < N; i++){ const z = y.slice(); for (let j = z.length - 1; j > 0; j--){ const k = Math.floor(rnd() * (j + 1)); [z[j], z[k]] = [z[k], z[j]]; } if (Math.abs(corr(x, z)) >= r - 1e-9) c++; } return (c + 1) / (N + 1); }
const XF = [
  ["sleep", "Сон", s => dayV("sleep", dkey(s.startedAt)), ["після довшого сну", "після коротшого сну"]],
  ["hrv", "HRV вночі", s => dayV("nhrv", dkey(s.startedAt)), ["після ночі з вищою HRV", "після ночі з нижчою HRV"]],
  ["rhr", "Пульс уві сні", s => dayV("nhr", dkey(s.startedAt)), ["після ночі з вищим пульсом", "після ночі з нижчим пульсом"]],
  ["gap", "Дні відпочинку", s => { const p = done().filter(x => x.startedAt < s.startedAt)[0]; return p ? Math.min(14, (s.startedAt - p.startedAt) / DAY) : null; }, ["після довшої паузи", "після коротшої паузи"]],
  ["act", "Інша активність за 3 дні до", s => acts().filter(a => a.t < s.startedAt && a.t > s.startedAt - 3 * DAY).reduce((x, a) => x + loadA(a), 0), ["після активності", "без активності перед залом"]],
  ["hour", "Година дня", s => new Date(s.startedAt).getHours(), ["пізніше вдень", "раніше вдень"]],
  ["ready", "Самопочуття", s => { const r = s.readiness; return r && r.energy != null ? -((+r.energy || 0) + (+r.sleep || 0) + (+r.stress || 0)) : null; }, ["коли почуваєшся краще", "коли почуваєшся гірше"]]];
const YF = [["form", "сила", s => formOf(s), ["сильніша", "слабша"]], ["hr", "пульс", s => +(s.watch || {}).avg || null, ["пульс вищий", "пульс нижчий"]]];
function links(){
  const key = done().length + "|" + S.rev; if (S._lk && S._lkK === key) return S._lk; const out = [], wait = [], d = done();
  for (const [x, xn, xf, xw] of XF) for (const [y, yn, yf, yw] of YF){ const p = d.map(s => [xf(s), yf(s)]).filter(q => q[0] != null && q[1] != null), n = p.length, X = p.map(q => q[0]), vary = new Set(X).size > 2; if (n < 8 || !vary){ if (y === "form") wait.push({n:xn, have:n}); continue; } const a = rankA(X), b = rankA(p.map(q => q[1])), r = corr(a, b), pv = permP(a, b); if ((pv < .007 || (pv < .03 && n >= 12)) && Math.abs(r) >= .4) out.push({x, y, r, n, pv, t:`${xw[0][0].toUpperCase() + xw[0].slice(1)} ти ${y === "form" ? (r > 0 ? yw[0] : yw[1]) : "маєш " + (r > 0 ? "вищий пульс" : "нижчий пульс")}`}); }
  out.sort((a, b) => a.pv - b.pv); S._lkK = key; return S._lk = {out:out.slice(0, 4), wait, n:d.length};
}
/* ---- скільки коштує: ранок після навантаження проти семи днів до ---- */
function costs(){
  const ev = done().map(s => ({t:s.startedAt, n:wkName(s.w), l:loadS(s)})).concat(acts().map(a => ({t:a.t, n:actName(a), l:loadA(a), a:1}))).filter(e => e.l).sort((a, b) => b.t - a.t), aft = {}, out = []; ev.forEach(e => { aft[dkey(e.t + DAY)] = 1; });
  for (const e of ev){ const r = {}; let ok = 0; for (const k of ["nhrv", "nhr"]){ const v = dayV(k, dkey(e.t + DAY)), b = []; for (let i = 0; i <= 7; i++){ const d = dkey(e.t - i * DAY), q = aft[d] ? null : dayV(k, d); if (q != null) b.push(q); } if (v == null || b.length < 3) continue; r[k] = v - b.reduce((x, q) => x + q, 0) / b.length; ok++; } if (ok) out.push(Object.assign(e, r)); } return out.slice(0, 6);
}
/* крива пульсу тренування з експорту: по одній точці на хвилину */
function hrCurve(s){
  const c = (s.watch || {}).curve; if (!c || c.length < 10) return ""; const W = 340, H = 104, lo = Math.min.apply(null, c) - 4, hi = Math.max.apply(null, c) + 6, x = i => 28 + (W - 36) * i / (c.length - 1), y = v => 8 + (H - 28) * (1 - (v - lo) / (hi - lo)), g = [120, 140, 160, 180].filter(v => v > lo && v < hi);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Пульс по хвилинах тренування, від ${Math.min.apply(null, c)} до ${Math.max.apply(null, c)}">${g.map(v => `<line x1="28" x2="${W - 8}" y1="${y(v)}" y2="${y(v)}" stroke="#2A2F42"/><text x="2" y="${y(v) + 4}" style="font-size:11px">${v}</text>`).join("")}<path d="M${x(0)} ${H - 20} ${c.map((v, i) => "L" + x(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ")} L${x(c.length - 1)} ${H - 20} Z" fill="#FF5A2B" fill-opacity=".14"/><path d="${c.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ")}" fill="none" stroke="#FF5A2B" stroke-width="2.2" stroke-linejoin="round"/><text x="28" y="${H - 4}" style="font-size:11px">0 хв</text><text x="${W - 8}" y="${H - 4}" text-anchor="end" style="font-size:11px">${c.length} хв</text></svg>`;
}
function hrTxt(s){ const w = s.watch || {}; if (w.rec == null) return ""; const p = done().filter(x => x.startedAt < s.startedAt && x.watch && x.watch.rec != null).slice(0, 4).map(x => x.watch.rec), m = p.length >= 2 ? med(p) : null; return `За хвилину після важкого підходу пульс падає приблизно на ${w.rec}${m == null ? "" : w.rec >= m + 2 ? ", раніше було " + Math.round(m) + ". Гарний напрямок" : w.rec <= m - 3 ? ", раніше було " + Math.round(m) + ". Давай собі довші паузи" : ", як і раніше"}.`; }
const curveBlock = s => { const c = hrCurve(s); return c ? `<div class="chart"><h4 class="wh">Пульс по хвилинах</h4>${c}<p class="small">${esc(hrTxt(s))}</p></div>` : ""; };
function loadWeeks(){
  const ws = weekStart(Date.now()), W = []; for (let i = 7; i >= 0; i--) W.push({t:dayAdd(ws, -7 * i), g:0, a:0}); const put = (t, l, f) => { const i = W.findIndex((w, j) => t >= w.t && (j === 7 || t < W[j + 1].t)); if (i >= 0) W[i][f] += l; };
  done().forEach(s => { const l = loadS(s); if (l) put(s.startedAt, l, "g"); }); acts().forEach(a => put(a.t, loadA(a), "a")); const mx = Math.max.apply(null, W.map(w => w.g + w.a)); if (!mx) return ""; const bw = 34, H = 96;
  return `<svg viewBox="0 0 340 130" role="img" aria-label="Навантаження на серце по тижнях">${W.map((w, i) => { const x = 8 + i * 41.5, a = w.a / mx * H, g = w.g / mx * H, tot = Math.round(w.g + w.a); return `${g ? `<rect x="${x}" y="${108 - g}" width="${bw}" height="${g}" rx="4" fill="#FF5A2B"/>` : ""}${a ? `<rect x="${x}" y="${Math.max(12, 108 - g - a - (g ? 2 : 0))}" width="${bw}" height="${a}" rx="4" fill="#3DDC8A"/>` : ""}${tot ? `<text x="${x + bw / 2}" y="${Math.max(10, 104 - g - a)}" text-anchor="middle" style="font-size:12px;fill:#F3F5FA">${tot}</text>` : `<rect x="${x}" y="106" width="${bw}" height="2" fill="#2A2F42"/>`}<text x="${x + bw / 2}" y="126" text-anchor="middle" style="font-size:11px">${new Date(w.t).getDate()}.${new Date(w.t).getMonth() + 1}</text>`; }).join("")}</svg>`;
}
/* головна картка «Годинник» у прогресі */
function healthCard(){
  const ws = done().filter(s => s.watch && (s.watch.avg || s.watch.kcal)), l = ws[0], D = S.health && S.health.daily, now = Date.now(); let h = `<section class="card chart wcard"><div class="row sp"><h3>Тренування і годинник</h3><button class="btn sm" data-act="wadd" type="button">Додати дані</button></div>`;
  if (l){ const w = l.watch, q = quad(l), ld = loadS(l); h += `<p class="tiny muted" style="margin:4px 0 8px">${esc(wkName(l.w))}, ${dateStr(l.startedAt)}</p><div class="tiles">${[["Середній пульс", w.avg], ["Навантаження на серце", ld ? Math.round(ld) : null], ["Активні ккал", w.kcal], ["Форма дня", q ? (q.f >= 0 ? "+" : "−") + Math.abs(Math.round(q.f * 100)) + "%" : null]].map(([n, v]) => `<div class="tile"><b>${v != null ? (typeof v === "number" ? fmt(v) : v) : "—"}</b><span>${n}</span></div>`).join("")}</div>${q ? `<div class="note ${q.c}" style="margin-top:10px">${esc(q.t)}</div>` : ""}`; }
  else h += `<p class="small muted" style="margin-top:6px">Після тренування додай цифри з підсумку в годиннику чи телефоні. Так побачиш навантаження на серце.</p>`;
  if (l) h += curveBlock(l);
  const lw = loadWeeks(); if (lw){ const pa = acts().filter(a => a.watch && a.watch.avg).sort((a, b) => b.t - a.t)[0], gm = ws.map(loadS).filter(Boolean).slice(0, 6), gx = gm.length ? gm.reduce((a, b) => a + b, 0) / gm.length : 0, k = pa && gx ? loadA(pa) / gx : 0; h += `<h4 class="wh">Навантаження на серце по тижнях</h4>${lw}<div class="legend"><span><i style="background:#FF5A2B"></i>зал</span><span><i style="background:#3DDC8A"></i>інша активність</span></div>${k >= 1.3 ? `<p class="small">${esc(actName(pa))} ${dateStr(pa.t)} коштував серцю як <b>${fmt(Math.round(k * 10) / 10)} тренування в залі</b>. Після такого дня журнал сам радить легше.</p>` : ""}`; }
  { const lk = links(); h += `<h4 class="wh">Що впливає на твої результати</h4>`; if (lk.out.length) h += lk.out.map(x => `<div class="fact"><div><span>${esc(x.t)}</span><b>${x.pv < .007 ? "видно чітко" : "схоже, що так"}</b></div></div>`).join("") + `<p class="tiny muted">Порахувала за ${lk.out[0].n}+ тренуваннями. Зв'язок не означає причину.</p>`; else { const a = lk.wait.slice().sort((p, q) => q.have - p.have), mn = a.length ? a[0].have : lk.n; h += `<p class="small muted">${mn < 8 ? `Перевіряю сон, HRV, пульс уві сні, паузи, іншу активність і годину дня. Для чесної відповіді треба від 8 тренувань із даними, зараз ${mn}. Менше було б вгадуванням.` : "Перевірила сон, HRV, паузи, іншу активність і годину дня. Поки жоден чинник не впливає помітно."}</p>`; } }
  const cs = costs(); if (cs.length) h += `<h4 class="wh">Ніч після</h4><div class="wtab">${cs.map(e => `<div><span>${esc(e.n)}<em>${dateStr(e.t)}</em></span><b class="${e.nhrv == null ? "" : e.nhrv >= -5 ? "up" : "dn"}">${e.nhrv == null ? "—" : "HRV " + (e.nhrv >= 0 ? "+" : "−") + Math.abs(Math.round(e.nhrv))}</b><b class="${e.nhr == null ? "" : e.nhr <= 2 ? "up" : "dn"}">${e.nhr == null ? "—" : "пульс " + (e.nhr >= 0 ? "+" : "−") + Math.abs(Math.round(e.nhr))}</b></div>`).join("")}</div><p class="tiny muted">Порівняння з ночами за тиждень до. HRV вниз і пульс уві сні вгору означають, що тіло ще відновлюється.</p>`;
  if (D || Object.keys(S.morning || {}).length){
    const NT = !!(D && D.nhr), keys = [NT ? "nhr" : "rhr", NT ? "nhrv" : "hrv", "sleep", "steps"], K0 = keys[0], K1 = keys[1], lastD = keys.reduce((m, k) => { const a = Object.keys((D || {})[k] || {}).concat(Object.keys(S.morning || {}).filter(d => S.morning[d][k] != null)).sort(); return a.length && a[a.length - 1] > m ? a[a.length - 1] : m; }, ""), to = new Date(lastD + "T12:00:00").getTime() + DAY / 2, age = Math.floor((now - to) / DAY), W = k => { const M = Object.assign({}, (D || {})[k] || {}); for (const d in (S.morning || {})) if (S.morning[d][k] != null) M[d] = S.morning[d][k]; return M; }, v = {}; keys.forEach(k => { const M = W(k); v[k] = [avgWin(M, to, 0, 7), avgWin(M, to, 7, 30)]; });
    h += `<h4 class="wh">Відновлення</h4><p class="tiny muted" style="margin:2px 0 8px">${age > 7 ? `Дані до ${lastD.slice(8)}.${lastD.slice(5, 7)}, вони застарілі. Поради за ними не даю.` : "Останні 7 днів проти звичних 30"}</p><div class="tiles">${keys.map(k => { const a = v[k][0], b = v[k][1]; if (a == null) return ""; const r = x => k === "sleep" ? Math.round(x * 10) / 10 : Math.round(x), df = b != null ? a - b : 0, sig = b != null && Math.abs(df) / (b || 1) > .04; return `<div class="tile"><b>${fmt(r(a)).replace(/\B(?=(\d{3})+(?!\d))/g, " ")}${sig ? ` <span class="${df * HK[k].g > 0 ? "up" : "dn"}" style="font-size:14px">${df > 0 ? "▲" : "▼"}</span>` : ""}</b><span>${k === "sleep" ? "Сон, год" : k === "nhrv" ? "HRV вночі, мс" : k === "hrv" ? "HRV, мс" : k === "steps" ? "Кроки на день" : HK[k].n}${b != null ? " · звично " + fmt(r(b)) : ""}</span></div>`; }).join("")}</div>`;
    if (age <= 7){ const warn = [], U = (k, a, b) => v[k][0] != null && v[k][1] != null && (v[k][0] - v[k][1]) * a >= b; if (U(K0, 1, NT ? 2.5 : 4)) warn.push(nameLow(K0) + " вищий за звичний"); if (U(K1, -1, NT ? 11 : 7)) warn.push(nameLow(K1) + " нижча за звичну"); if (v.sleep[0] != null && v.sleep[0] < 6.3) warn.push("сну менше 6,3 години"); h += `<div class="note" style="margin-top:10px">${warn.length ? "Організм зараз навантажений: " + warn.join(", ") + ". Найближче тренування зроби легшим." : "Показники в межах твоєї норми. Можна тренуватися за планом."}${v.steps[0] != null && v.steps[0] < 6000 ? ` Кроків ${fmt(Math.round(v.steps[0] / 100) * 100)} на день, це мало. Додай 20 хвилин ходьби.` : ""}</div>`; }
    const M = W(K1), hp = Object.keys(M).sort().slice(-45).map(d => ({t:new Date(d + "T12:00:00").getTime(), v:M[d]})); if (hp.length > 3) h += `<div style="margin-top:10px">${lineChart(hp, NT ? "HRV по ночах" : "HRV по днях", 10)}</div><div class="legend"><span>${NT ? "HRV по ночах" : "HRV по днях"}, мс</span></div>`;
  }
  return h + `<p class="tiny muted" style="margin-top:8px">Це не медичні висновки. Якщо щось турбує, покажись лікарю.</p></section>`;
}
/* ---- підказка перед тренуванням ---- */
function morningLine(){ const z = bodyZ(Date.now()); if (!z.n) return `<button class="lnk wl" data-act="wadd" type="button">Додати ранкові цифри з годинника</button>`; const bad = z.z <= -.9, good = z.z >= .8; return `<div class="note ${bad ? "" : good ? "good" : ""}"><b>Годинник сьогодні:</b> ${z.p.map(p => `${nameLow(p.k)} ${fmt(Math.round(p.v * 10) / 10)}${HK[p.k].u ? " " + HK[p.k].u : ""} (звично ${fmt(Math.round(p.m * 10) / 10)})`).join(", ")}. ${bad ? "Сьогодні радше легкий варіант." : (z.p.find(p => p.k === "sleep") || {v:9}).v < 5.5 ? "Спала мало, решта в нормі. Стеж за відчуттями і лишай запас." : good ? "Тіло відновилось. Можна працювати повноцінно." : "Усе в межах норми."}</div>`; }
const bodyRec = () => { const z = bodyZ(Date.now()); return z.n && z.z <= -.9 ? "light" : null; };
/* ---- додати дані: знімок екрана, текст або цифри ---- */
const WK_F = [["dur", "Тривалість, хв"], ["avg", "Середній пульс"], ["max", "Макс. пульс"], ["kcal", "Активні ккал"], ["sleep", "Сон, год"], ["hrv", "HRV, мс"], ["rhr", "Пульс спокою"]], WR = {dur:[3, 400], avg:[50, 220], max:[60, 230], kcal:[5, 4000], sleep:[1, 16], hrv:[5, 250], rhr:[30, 130]};
function parseWatch(t){
  const o = {}, s = " " + String(t || "").toLowerCase().replace(/,/g, ".").replace(/\s+/g, " ") + " ", N = "(\\d+(?:\\.\\d+)?)", g = (k, ...rs) => { for (const r of rs){ const m = s.match(new RegExp(r)); if (m){ const v = +m[1]; if (v >= WR[k][0] && v <= WR[k][1]){ o[k] = v; return; } } } };
  { const m = s.match(/(?:сон|сну|спав|спала|sleep)\D{0,14}(\d{1,2})\s*(?:год|г|h|:)\D{0,4}(\d{1,2})?/), n = m && +m[1] + (m[2] ? +m[2] / 60 : 0); if (n >= 1 && n <= 16) o.sleep = Math.round(n * 10) / 10; else g("sleep", "(?:сон|сну|спав|спала|sleep)\\D{0,14}" + N); }
  g("hrv", "(?:hrv|вср|варіабельн\\S*)\\D{0,24}" + N); g("rhr", "(?:спокою|спокій|resting)\\D{0,16}" + N); g("avg", "(?:середн\\S*|avg|average)\\D{0,18}" + N, "пульс (?!спок)\\D{0,6}" + N); g("max", "(?:макс\\S*|max\\S*)\\D{0,18}" + N); g("kcal", N + "\\s*(?:ккал|kcal|cal)", "(?:ккал|калор\\S*|kcal)\\D{0,10}" + N);
  { const m = s.match(/(?:^|\s)(\d{1,2}):(\d{2}):(\d{2})(?=\s)/), q = s.match(/(\d{1,3})\s*(?:хв|мін|min)/); if (m) o.dur = Math.round(+m[1] * 60 + +m[2] + +m[3] / 60); else if (q && !/(?:сон|спав|спала)[^.;]{0,20}$/.test(s.slice(0, q.index))) o.dur = +q[1]; if (o.dur != null && (o.dur < 3 || o.dur > 400)) delete o.dur; } return o;
}
function openWatch(){
  const a = S.wa || (S.wa = {v:{}, txt:""}), has = Object.keys(a.v).length, wk = S.work && S.inW ? S.work : null, tgt = wk || done().find(s => Date.now() - s.startedAt < 4 * DAY && !(s.watch && s.watch.avg)) || done()[0], T = ["dur", "avg", "max", "kcal"].some(k => a.v[k] != null), M = ["sleep", "hrv", "rhr"].some(k => a.v[k] != null);
  openSheet(`<div class="exv"><h3>Дані з годинника</h3><p class="small muted">Впиши цифри з підсумку тренування або ранкові: сон, HRV, пульс спокою. Можна текстом, журнал розбере сам.</p>
    ${a.err ? `<p class="small" style="color:var(--hot)">${esc(a.err)}</p>` : ""}
    <div class="inl"><input id="wtxt" type="text" value="${esc(a.txt)}" placeholder="Текстом: сон 7:20, HRV 54, спокою 58" aria-label="Дані текстом"><button class="btn sm" data-act="wparse" type="button">Розібрати</button></div>
    <div class="grid2">${WK_F.map(([k, n]) => `<div class="field"><label>${n}</label><button class="wcell${a.v[k] == null ? " ph" : ""}" data-act="wset" data-f="${k}" type="button">${a.v[k] == null ? "—" : esc(fmt(a.v[k]))}</button></div>`).join("")}</div>
    ${T && tgt ? `<p class="small muted">Пульс, час і калорії запишу в тренування: ${esc(wkName(tgt.w))}, ${esc(dateLong(tgt.startedAt))}.</p>` : ""}${M ? `<p class="small muted">Сон, HRV і пульс спокою запишу на сьогоднішній ранок.</p>` : ""}
    <button class="btn primary big" data-act="wsave" data-id="${tgt ? esc(tgt.id) : ""}" type="button"${has ? "" : " disabled"}>Зберегти</button></div>`);
}
async function saveWatch(id){
  const a = S.wa || {v:{}}, W = {}, M = {}; ["dur", "avg", "max", "kcal"].forEach(k => { if (a.v[k] != null) W[k] = a.v[k]; }); ["sleep", "hrv", "rhr"].forEach(k => { if (a.v[k] != null) M[k] = a.v[k]; });
  if (Object.keys(W).length && id){ if (S.work && S.work.id === id){ S.work.watch = Object.assign({}, S.work.watch, W); scheduleSave(); } else { const s = S.sessions.find(x => x.id === id); if (s){ const c = JSON.parse(JSON.stringify(s)); c.watch = Object.assign({}, c.watch, W); c.updatedAt = Date.now(); if (!await saveDoc("sessions/" + id, c)) return; upsertLocal(c); } } }
  if (Object.keys(M).length){ const e = Object.assign({}, S.morning, {[todayKey()]:Object.assign({}, (S.morning || {})[todayKey()], M)}); if (!await saveDoc("metrics/morning", {e, at:Date.now()})) return; S.morning = e; }
  const rd = S.waRd; S.wa = null; S.waRd = null; S.rev++; closeSheet(); toast("Записала"); keep(); if (rd){ S.rd = rd; rd.v = null; drawReady(); }
}

/* =================== живі підказки в тренуванні =================== */
function lctx(w){ const b = B(); return b.L ? {L:b.L, x:bodyX(w), t:Date.now(), w:w.w, m:w.m, ex:w.ex, key:k => wKey(w, k)} : null; }
/* стан тіла перед тренуванням: годинник, а якщо його немає, то відповіді про сон, стрес і енергію */
function bodyX(s){ const z = bodyZ(s.startedAt || Date.now()); if (z.n) return z.z; const r = s.readiness; return r && r.energy != null ? -((+r.energy || 0) + (+r.sleep || 0) + (+r.stress || 0) - 3) * .4 : 0; }
const schSets = (k, w) => { const sc = schemeOf(k, w.m), a = w.ex[k] || []; if (!sc || !a.length || !a[0].t) return null; const l = sc.sets, off = l.length - a.length; return off >= 0 ? l.slice(off) : l; };
/* вага для підходу: план для першого, далі за сьогоднішніми підходами й твоєю звичкою, у безпечних межах */
function liveW(w, k, i){
  const e = exOf(k), a = w.ex[k], x = a[i], c = lctx(w); if (e.kind !== "weight" || !x || x.d || !c) return x ? x.w : null; const p = a.slice(0, i).filter(z => z.d && z.w).pop(); if (!p) return x.w;
  const sch = schSets(k, w), g = Live.weight(B(), c, k, i, sch, null); if (!g) return x.w; const st = stepOf(k), rel = sch && sch[i] && sch[i - 1] ? sch[i].p / sch[i - 1].p : 1, lo = barOf(k) || st; let v = g; const cap = p.w * Math.max(1, rel) + (p.f === 3 ? 0 : Math.max(st, e.inc || st)), fl = p.w * Math.min(1, rel) * .82; if (p.f === 3 && rel <= 1) v = Math.min(v, p.w); if (w.back || isDl()) v = Math.min(v, p.w * Math.max(1, rel)); v = Math.min(cap, Math.max(fl, v)); return Math.max(lo, Math.round(v / st) * st);
}
function liveR(w, k, i, wt){ const c = lctx(w); if (!c) return null; const x = w.ex[k][i]; return Live.reps(B(), c, k, i, exOf(k).kind === "weight" ? wt : null, x.t); }
function whyLive(w, k, i){ const a = w.ex[k], x = a[i], p = a.slice(0, i).filter(z => z.d && z.w).pop(), g = S.D && S.D.k === k && S.D.i === i ? S.D.lw : null; if (!p || g == null || g === p.w || x.d) return ""; const sch = schSets(k, w), up = g > p.w; return `<span class="fcl">${sch ? "За схемою й попереднім підходом" : p.f === 1 ? "Було легко, тож" : p.f === 3 ? "Було важко, тож" : "Зазвичай тут ти " + (up ? "додаєш" : "скидаєш") + ", тож"} ставлю ${fmt(g)} кг.</span>`; }
/* скільки ще лишилось, з твоїм сьогоднішнім темпом */
function leftMin(w){
  const st = stepsOf(w); let left = 0, dn = 0; st.forEach(s => { const t = 45 + (s.last ? s.rest : 10); if (w.ex[s.k][s.i].d) dn += t; else left += t; }); if (!left) return 0; const pc = Brain.paceOf(B()), nd = st.filter(s => w.ex[s.k][s.i].d).length, el = (Date.now() - w.startedAt) / 1000 - 420, td = nd >= 4 ? Math.max(.6, Math.min(1.8, el / dn)) : pc, q = Math.min(.8, nd / 12); return Math.max(1, Math.round(left * (pc * (1 - q) + td * q) / 60));
}
/* форма дня: запропонувати крок угору чи вниз у вправах, що лишились */
function formProp(w){
  if (!w || w.fp || w.status === "done" || w.back || isDl()) return ""; const c = lctx(w); if (!c) return ""; const o = Object.assign({}, c, {x:0}), f = Live.form(B(), o); if (f.n < 4 || Math.abs(f.d) < .035) return ""; const ks = Object.keys(w.ex).filter(k => exOf(k).kind === "weight" && w.ex[k].length && !w.ex[k].some(x => x.d) && w.ex[k].some(x => x.w)); if (!ks.length) return ""; const up = f.d > 0;
  return `<div class="card prop full" role="status"><p style="margin:0 0 8px"><b>Сьогодні ти ${up ? "сильніша" : "слабша"}</b>, ніж я чекала, приблизно на ${Math.round(Math.abs(f.d) * 100)}%. ${up ? "Додати" : "Скинути"} по кроку у вправах, що лишились (${ks.length})?</p><div class="row"><button class="btn sm primary" data-act="fpy" data-v="${up ? 1 : -1}" type="button">${up ? "Додати" : "Скинути"}</button><button class="btn sm" data-act="fpn" type="button">Лишити план</button></div></div>`;
}
/* що ти, ймовірно, захочеш замість наступної за планом */
function altNext(w, k){
  const c = lctx(w); if (!c || B().n < 2 || w.ex[k].some(x => x.d)) return []; const did = Live.orderOf(w).slice(), plan = orderKeys(w), X = Live.next(B(), c, did, plan).filter(x => x.k !== k && !(w.ex[x.k] && w.ex[x.k].some(z => z.d))), me = Live.next(B(), c, did, plan).find(x => x.k === k), g = exOf(k).grp; return X.filter(x => exOf(x.k).grp === g && !(w.ex[x.k] && w.ex[x.k].length) || (w.ex[x.k] && w.ex[x.k].length)).slice(0, 2).filter(x => x.p > (me ? me.p : 0) * .15 && x.p > .03);
}
const altBox = (w, k) => { const l = altNext(w, k); return l.length ? `<div class="altn"><span class="tiny muted">Або одним дотиком</span>${l.map(x => `<button type="button" data-act="${w.ex[x.k] && w.ex[x.k].length ? "jump" : "altsw"}" data-k="${esc(k)}" data-v="${esc(x.k)}">${thumb(x.k)}<b>${esc(exOf(x.k).name)}</b></button>`).join("")}</div>` : ""; };

/* =================== розумний відпочинок =================== */
/* звичка: наскільки фактичні паузи довші чи коротші за план */
function restHabit(){ const key = done().length; if (S._rh && S._rhK === key) return S._rh; const a = []; done().slice(0, 12).forEach(s => { const L = []; for (const k in s.ex) s.ex[k].forEach(x => { if (x.d && x.at) L.push(x); }); L.sort((p, q) => p.at - q.at); for (let i = 1; i < L.length; i++) if (L[i - 1].rs >= 30){ const r = (L[i].at - L[i - 1].at) / 1000 - 40; if (r > 10 && r < L[i - 1].rs * 3) a.push(r / L[i - 1].rs); } }); S._rhK = key; return S._rh = {n:a.length, f:a.length >= 12 ? Math.max(.7, Math.min(1.35, med(a))) : 1}; }
const restMed = s => { const L = []; for (const k in s.ex) s.ex[k].forEach(x => { if (x.d && x.at) L.push(x.at); }); L.sort((a, b) => a - b); const g = L.slice(1).map((t, i) => (t - L[i]) / 1000 - 40).filter(z => z > 5 && z < 600); return g.length > 3 ? Math.round(med(g)) + " с" : null; };
const r5 = x => Math.round(x / 5) * 5;
function restPlan(sec){ const h = restHabit(); return Math.max(30, r5(sec * h.f)); }
function restFeel(f){ const r = S.rest; if (!r || r.fl) return; r.fl = f; const base = r.total, d = f === 3 ? r5(Math.min(60, base * .35)) : f === 1 ? -r5(Math.min(30, base * .25)) : 0; if (!d) return; r.end += d * 1000; r.total = Math.max(20, r.total + d); r.why = d > 0 ? "Було важко, тож +" + d + " с. Так наступний підхід вийде повним." : "Було легко, тож −" + -d + " с."; r.beeped = false; }

/* =================== запис словами (працює і з диктуванням) =================== */
const NUMW = {"нуль":0,"один":1,"одна":1,"два":2,"дві":2,"три":3,"чотири":4,"пять":5,"шість":6,"сім":7,"вісім":8,"девять":9,"десять":10,"одинадцять":11,"дванадцять":12,"тринадцять":13,"чотирнадцять":14,"пятнадцять":15,"шістнадцять":16,"сімнадцять":17,"вісімнадцять":18,"девятнадцять":19,"двадцять":20,"тридцять":30,"сорок":40,"пятдесят":50,"шістдесят":60,"сімдесят":70,"вісімдесят":80,"девяносто":90,"сто":100,"двісті":200};
function wordsNum(t){ const o = [], a = t.split(/\s+/); let cur = null, last = 1e9; const fl = () => { if (cur != null) o.push(String(cur)); cur = null; last = 1e9; }; for (const w of a){ const v = NUMW[w]; if (v != null){ const mag = v >= 100 ? 100 : v >= 20 ? 10 : 1; if (cur != null && mag < last && (last === 100 || v < 10)) cur += v; else { fl(); cur = v; } last = v >= 100 ? 100 : v >= 20 ? 10 : 0; } else if (w === "половиною" && (cur != null || /^\d+$/.test(o[o.length - 2] || ""))){ if (cur != null){ cur += .5; } else { o.pop(); o.push(String(+o.pop() + .5)); } } else if (w === "з" && cur != null && a[a.indexOf(w) + 1] === "половиною"){ } else { fl(); o.push(w); } } fl(); return o.join(" "); }
function parseSay(txt, e, prev){
  let t = " " + String(txt || "").toLowerCase().replace(/[ʼ’'`]/g, "").replace(/(\d),(\d)/g, "$1.$2").replace(/[;!?]/g, " ").replace(/,/g, " ").replace(/\.(?!\d)/g, " ") + " "; t = " " + wordsNum(t.trim()) + " "; const o = {}, time = isTime(e), N = "(\\d+(?:\\.\\d+)?)";
  if (/важк|тяжк|ледве|насилу/.test(t) && !/не\s*важк/.test(t)) o.f = 3; else if (/легк|не\s*важк/.test(t)) o.f = 1; else if (/самий раз|нормал|норм\s|добре|середн/.test(t)) o.f = 2;
  if (/так само|те саме|ще раз|стільки ж/.test(t) && prev){ o.w = prev.w; o.r = prev.r; }
  let m = t.match(new RegExp(N + "\\s*(?:кг|кіло\\S*)?\\s*(?:на|по|х|x|×|\\*)\\s*" + N)); if (m){ if (time && !e.wt){ o.r = +m[2]; } else { o.w = +m[1]; o.r = +m[2]; } } else { const kg = t.match(new RegExp(N + "\\s*(?:кг|кіло)")), rp = t.match(new RegExp(N + "\\s*(?:раз|повт|с\\s|сек)")), ns = (t.match(/\d+(?:\.\d+)?/g) || []).map(Number); if (kg) o.w = +kg[1]; if (rp) o.r = +rp[1]; if (!kg && !rp){ if (ns.length >= 2 && e.kind === "weight"){ o.w = ns[0]; o.r = ns[1]; } else if (ns.length === 1) o.r = ns[0]; } else if (kg && !rp && ns.length === 2) o.r = ns.find(x => x !== o.w) ?? o.r; }
  if (o.r != null) o.r = Math.round(o.r); if (o.w != null && (o.w < 0 || o.w > 500)) delete o.w; if (o.r != null && (o.r < 1 || o.r > 600)) delete o.r; return o;
}
function openSay(){ const D = S.D; if (!D) return; const e = exOf(D.k), w = e.kind === "weight"; openSheet(`<div class="exv"><h3>Запиши словами</h3><p class="small muted">Натисни мікрофон на клавіатурі й скажи, наприклад: «${w ? "сорок на дванадцять, важко" : isTime(e) ? "сорок п'ять секунд, легко" : "п'ятнадцять разів, в самий раз"}». Можна й «так само».</p><div class="inl"><input id="sayt" type="text" enterkeyhint="done" placeholder="${w ? "40 на 12, важко" : "15, в самий раз"}" aria-label="Підхід словами"><button class="btn primary" data-act="sayok" type="button">Записати</button></div><p id="sayp" class="small muted" role="status"></p></div>`); setTimeout(() => { const i = $("#sayt"); if (i) i.focus(); }, 60); }
const sayPrev = () => { const D = S.D, w = S.work; return D && w ? w.ex[D.k].slice(0, D.i).filter(x => x.d).pop() : null; };
function sayShow(t){ const D = S.D, p = $("#sayp"); if (!D || !p) return; const e = exOf(D.k), o = parseSay(t, e, sayPrev()); p.textContent = o.r == null && o.w == null && !o.f ? "" : "Зрозуміла: " + [o.w != null ? fmt(o.w) + " кг" : e.kind === "weight" && D.w ? fmt(D.w) + " кг" : null, (o.r != null ? o.r : D.r) + " " + unitR(e), o.f ? FL[o.f] : null].filter(Boolean).join(" · "); }

/* =================== цілі з датою =================== */
const goals = () => brain().goals || {};
function goalInfo(k){
  const g = goals()[k], e = exOf(k), b = B(); if (!g) return null; const th = Brain.theta(b, nowKey(k), k, Date.now()), T = Math.log(Brain.e1(g.w, g.r)); if (!th) return {g, pct:0, t:"Зроби вправу хоч раз, і я порахую дату."};
  const q = b.th[nowKey(k)], from = g.th0 != null ? g.th0 : (q && q.first) || th.m, gap = T - th.m, pct = Math.max(0, Math.min(1, (th.m - from) / Math.max(.01, T - from))); if (gap <= .005) return {g, pct:1, done:true, t:"За розрахунком ти вже можеш. Спробуй у силовий день, коли свіжий."};
  /* темп: приріст за одне тренування вправи, стягнутий до типового для новачка, і як часто вона трапляється */
  const h = (q && q.h) || [], own = h.length > 1 ? (h[h.length - 1][1] - h[0][1]) / (h.length - 1) : null, n = Math.max(0, h.length - 1), rate = Math.max(.002, Math.min(.03, ((own || 0) * n + .011 * 4) / (n + 4))), sp = h.length > 2 ? Math.max(1, (h[h.length - 1][0] - h[0][0]) / (7 * DAY)) : null, wk = done().filter(s => Date.now() - s.startedAt < 56 * DAY).length / 8, fr = Math.max(.12, Math.min(2, sp ? (h.length - 1) / sp : Math.max(.5, wk) / 3)), ex = gap / rate, weeks = ex / fr;
  if (weeks > 78) return {g, pct, t:"У теперішньому ритмі це понад рік. Швидше буде, якщо робити вправу частіше."}; const d = x => new Date(Date.now() + x * 7 * DAY), mon = x => d(x).toLocaleDateString("uk-UA", {month:"long", year:d(x).getFullYear() !== new Date().getFullYear() ? "numeric" : undefined}).replace(" р.", ""), a = mon(weeks * .7), z = mon(weeks * 1.5); const yr = d(weeks * .7).getFullYear() === d(weeks * 1.5).getFullYear(); return {g, pct, weeks, ex:Math.ceil(ex), t:`Орієнтовно ${a === z ? a : (yr ? a.replace(/ \d{4}$/, "") : a) + " – " + z}. Це ще приблизно ${Math.ceil(ex)} ${plural(Math.ceil(ex), "раз", "рази", "разів")} цієї вправи.`};
}
function goalBtn(k){ const i = goalInfo(k); return `<h4>Ціль</h4>${i ? goalRow(k, i) : ""}<button class="btn" data-act="goalset" data-k="${esc(k)}" type="button">${i ? "Змінити ціль" : "Поставити ціль і дізнатись дату"}</button>`; }
const goalRow = (k, i) => `<div class="goalr"><div class="row sp"><b>${esc(exOf(k).name)}</b><b class="bwv">${fmt(i.g.w)} кг × ${i.g.r}</b></div><div class="bar"><i style="width:${Math.max(3, Math.round(i.pct * 100))}%"></i></div><p class="small muted">${esc(i.t)}</p></div>`;
function goalCard(){ const ks = Object.keys(goals()).filter(k => (P().exercises || {})[k]); const top = Object.values(B().th).filter(q => q.n >= 2 && exOf(q.k).base).sort((a, b) => b.n - a.n)[0] || Object.values(B().th).sort((a, b) => b.n - a.n)[0]; if (!ks.length && !top) return ""; return `<section class="card"><h3>Цілі</h3>${ks.length ? ks.map(k => goalRow(k, goalInfo(k)) + `<button class="lnk" data-act="goaldel" data-k="${esc(k)}" type="button" style="display:block">Прибрати</button>`).join("") : `<p class="small muted" style="margin:6px 0 10px">Обери вагу, яку хочеш узяти. Порахую дату за твоїм темпом.</p>`}${top && ks.length < 3 ? `<button class="btn sm" data-act="goalset" data-k="${esc(ks.includes(top.k) ? "" : top.k)}" type="button">${ks.length ? "Ще ціль" : "Ціль у вправі «" + esc(exOf(top.k).name) + "»"}</button>` : ""}</section>`; }
function openGoal(k){
  if (!k){ const l = Object.values(B().th).filter(q => !goals()[q.k]).sort((a, b) => b.n - a.n).slice(0, 8); openSheet(`<h3>Для якої вправи?</h3><div class="sw3">${l.map(q => `<button type="button" data-act="goalset" data-k="${esc(q.k)}">${thumb(q.k, "big3")}<span><b>${esc(exOf(q.k).name)}</b></span></button>`).join("")}</div>`); return; }
  const e = exOf(k), th = Brain.theta(B(), nowKey(k), k, Date.now()), g = goals()[k], st = Math.max(stepOf(k), e.inc || 0), r = S.gr || (g && g.r) || 8, now = th ? Math.exp(th.m) : null, b0 = bestSet(k); let c = 1, w0 = barOf(k) || stepOf(k); if (now) while (Brain.e1(w0 + stepOf(k), r) <= now) w0 += stepOf(k); else if (b0) w0 = b0.w; const opts = [1.05, 1.12, 1.25].map(f => Math.max(w0 + st, Math.round(w0 * f / st) * st)).filter((x, i, a) => a.indexOf(x) === i);
  openSheet(`<div class="exv"><div class="eyebrow">Ціль</div><h3>${esc(e.name)}</h3><p class="small muted">Зараз, за моєю оцінкою, ти можеш приблизно ${fmt(w0)} кг × ${r}.</p><div class="q"><div>Скільки повторень?</div><div class="seg four">${[5, 8, 10, 12].map(x => `<button type="button" data-act="goalr" data-k="${esc(k)}" data-v="${x}" aria-pressed="${x === r}">${x}</button>`).join("")}</div></div><div class="q"><div>Яка вага?</div><div class="chips wrap">${opts.map(x => `<button type="button" data-act="goalok" data-k="${esc(k)}" data-v="${x}">${fmt(x)} кг</button>`).join("")}<button type="button" data-act="goalpad" data-k="${esc(k)}">Своя</button></div></div></div>`);
}
async function setGoal(k, w){ const th = Brain.theta(B(), nowKey(k), k, Date.now()); await saveBrain({goals:Object.assign({}, goals(), {[k]:{w, r:S.gr || (goals()[k] || {}).r || 8, at:Date.now(), th0:th ? th.m : null}})}); S.gr = null; const i = goalInfo(k); openSheet(`<h3>Ціль записано</h3>${goalRow(k, i)}<p class="small muted">Дата зсувається після кожного тренування: робиш частіше або додаєш швидше, і вона ближче.</p><button class="btn primary big" data-act="closesheet" type="button">Далі</button>`); keep(); }

/* =================== день у календар =================== */
const calUrl = v => { const h = v.hour != null ? v.hour : 9, d = new Date(v.day * DAY), p = x => String(x).padStart(2, "0"), hh = Math.floor(h), mm = Math.round((h - hh) * 4) * 15 % 60, ymd = "" + d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()), q = queue()[0] || {}, a = ymd + "T" + p(hh) + p(mm) + "00", e = ymd + "T" + p(Math.min(23, hh + 1)) + p(mm) + "00"; return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Зал: " + (v.mg ? MG[v.mg] : wkName(v.w || q.w)).toLowerCase()) + "&dates=" + a + "/" + e; };

/* =================== пасхалки =================== */
const EGGS = {flex:["Подвійний біцепс", "Манекен не любить, коли його лоскочуть"], ans:["Відповідь на все", "Є одне дуже важливе число кілограмів"], owl:["Сова", "Не всі тренуються вдень"], pick:["Перебірливий", "Третій раз у меню"], joke:["Стендап", "Попроси манекена словами"], same:["Метроном", "Однаково, однаково і ще раз однаково"]};
const eggs = () => brain().eggs || {};
function egg(id, say){ if (!funLv() || serious()) return false; const nw = !eggs()[id]; if (nw){ const e = Object.assign({}, eggs(), {[id]:Date.now()}); saveBrain({eggs:e}); toast("Секрет " + Object.keys(e).length + " з " + Object.keys(EGGS).length + ": " + EGGS[id][0], true); confetti(); } else if (say) toast(say); if (nw && say) S.restSay = sayLine(say); return true; }
function eggSet(w, k, x){ const h = new Date().getHours(), a = w.ex[k]; if (x.w === 42) return egg("ans", "42 кг. Відповідь на головне питання життя, Всесвіту і цього підходу."); if (h >= 23 || h < 5) return egg("owl", "Зал уночі. Навіть гантелі сплять, а ти ні."); if (a.length >= 3 && a.every(z => z.d && z.w === a[0].w && z.r === a[0].r)) return !eggs().same && egg("same", "Три однакові підходи поспіль. Швейцарські годинники нервують."); }
/* п'ять швидких дотиків до моделі */
let _tp = []; document.addEventListener("pointerup", ev => { const h = ev.target.closest && ev.target.closest("[data-s3]"); if (!h || !G3.api) return; const n = Date.now(); _tp = _tp.filter(t => n - t < 3000); _tp.push(n); if (_tp.length < 5) return; _tp = []; flexShow(); });
function flexShow(){ if (!G3.api || G3.flex || !G3.host || !egg("flex", "Гаразд, гаразд. Один раз покажу.")) return; G3.flex = true; const id = G3.id; G3.api.show("flex"); G3.api.play(true); setTimeout(() => { G3.flex = false; if (G3.host && G3.id){ G3.api.show(G3.id); if (G3.id === "rest") G3.api.levels(rcLevels()); } }, 5200); }
const JOKES = ["Штанга заходить у бар. Бармен: «Тобі важкого?»", "Чому гантелі ходять парами? Бояться, що самих візьмуть на біцепс.", "Я 111 разів показала присідання і жодного разу не спітніла. Генетика полігонів.", "Лікар порадив більше ходити. Я ходжу по колу вже місяць, це анімація."];
const eggCard = () => funLv() ? `<section class="card span2"><h3>Секрети манекена: ${Object.keys(eggs()).filter(x => EGGS[x]).length} з ${Object.keys(EGGS).length}</h3><div class="eggs">${Object.keys(EGGS).map(id => `<div class="${eggs()[id] ? "on" : ""}"><b>${eggs()[id] ? esc(EGGS[id][0]) : "???"}</b><span>${esc(EGGS[id][1])}</span></div>`).join("")}</div></section>` : "";

/* =================== події =================== */
async function act4(act, b){
  const k = b.dataset.k, v = b.dataset.v, w = S.work, id = b.dataset.id;
  switch (act){
    case "wadd": S.wa = {v:{}, txt:""}; S.waRd = S.rd && $("#sheet .rdy") ? S.rd : null; openWatch(); return true;
    case "wparse": { const t = ($("#wtxt") || {}).value || "", o = parseWatch(t); S.wa.txt = t; Object.assign(S.wa.v, o); S.wa.err = Object.keys(o).length ? "" : "Не розібрала. Приклад: сон 7:20, HRV 54, спокою 58."; openWatch(); return true; }
    case "wset": { const f = b.dataset.f, a = S.wa; if (!a) return true; openPad({title:WK_F.find(x => x[0] === f)[1], unit:"", dec:f === "sleep", val:a.v[f], set:x => { if (x >= WR[f][0] && x <= WR[f][1]) a.v[f] = x; else if (!x) delete a.v[f]; S.wa = a; setTimeout(openWatch, 0); }}); return true; }
    case "wsave": await saveWatch(id); return true;
    case "fpy": if (w){ const d = +v; for (const j in w.ex) if (exOf(j).kind === "weight" && w.ex[j].length && !w.ex[j].some(x => x.d)){ const st = Math.max(stepOf(j), (exOf(j).inc || 0) * .99), lo = barOf(j) || stepOf(j); w.ex[j].forEach(x => { if (x.w) x.w = Math.max(lo, Math.round((x.w + d * st) / stepOf(j)) * stepOf(j)); }); } w.fp = d; S.D = null; scheduleSave(); render(); toast(d > 0 ? "Додала по кроку" : "Скинула по кроку"); } return true;
    case "fpn": if (w){ w.fp = 2; scheduleSave(); render(); } return true;
    case "altsw": if (w){ S.pick = {mode:"swap", k, g:exOf(k).grp || "abs"}; applyPick(v); } return true;
    case "jump": if (w){ const st = stepsOf(w), i = st.findIndex(s => s.k === v && !w.ex[s.k][s.i].d); if (i >= 0){ S.cur = i; S.D = null; if (S.rest) S.rest.next = i; w.jump = (w.jump || 0) + 1; render(); toast("Спершу: " + exOf(v).name); } } return true;
    case "saywords": openSay(); return true;
    case "sayok": { const t = ($("#sayt") || {}).value || "", D = S.D; if (!D) return true; if (/жарт|анекдот|сумно|не хочу|посміши|смішн/i.test(t)){ closeSheet(); if (!egg("joke")) return true; const j = JOKES[hash(t + Date.now()) % JOKES.length]; S.joke = j; render(); return true; } const o = parseSay(t, exOf(D.k), sayPrev()); if (o.r == null && o.w == null && !o.f){ const p = $("#sayp"); if (p) p.textContent = "Не розібрала. Приклад: 40 на 12, важко."; return true; } if (o.w != null) D.w = o.w; if (o.r != null) D.r = o.r; const kk = D.k, i = D.i; closeSheet(); doneStep(); if (o.f && w.ex[kk][i].d){ w.ex[kk][i].f = o.f; S.askFeel = null; restFeel(o.f); propose(kk, i, o.f); scheduleSave(); render(); } return true; }
    case "goalset": S.gr = null; openGoal(k); return true;
    case "goalr": S.gr = +v; openGoal(k); return true;
    case "goalok": await setGoal(k, +v); return true;
    case "goalpad": { const r = S.gr; openPad({title:"Яка вага, кг", unit:"кг", dec:true, step:stepOf(k), val:null, set:x => { S.gr = r; if (x > 0 && x < 500) setTimeout(() => setGoal(k, x), 0); }}); return true; }
    case "goaldel": { const g = Object.assign({}, goals()); delete g[k]; await saveBrain({goals:g}); keep(); return true; }
  }
  return false;
}

/* =================== перед тренуванням =================== */
const rdOpts = r => ({plan:adaptPlan(r), limit:r.limit || 0, back:backOf(r.days), ed:r.ed || null});
function readyRec(){ const r = S.rd; if (r.pain === "1") return "short"; const sc = (+r.sleep || 0) + (+r.stress || 0) + (+r.energy || 0); if (sc >= 5) return "short"; if (sc >= 3) return "light"; { const q = bodyRec(); if (q) return q; } if (adaptChanged(adaptPlan(r))) return "adapt"; return dvOf(); }
const unitRow = (u, m) => { const e = exOf(u.k), x = AMODE[u.mode]; return `<li>${thumb(u.k)}<span><b>${esc(e.name)}</b><span>${u.n} × ${u.mode === "rec" ? "легко" : rng(presc(e, m)) + (isTime(e) ? " с" : "")}${u.mode !== "ok" ? ` · <em class="${x[1]}">${x[0]}</em>` : ` · ${pickWhy(u.k)}`}</span></span></li>`; };
function drawReady(){
  const r = S.rd; if (!r) return; const y = $("#sheet .rdy") ? $("#sheet .sheet").scrollTop : 0;
  const qs = [["sleep", "Як спала?", [["2", "Погано"], ["1", "Нормально"], ["0", "Добре"]]], ["stress", "Стрес", [["2", "Високий"], ["1", "Середній"], ["0", "Низький"]]], ["energy", "Енергія", [["2", "Мало"], ["1", "Нормально"], ["0", "Багато"]]], ["pain", "Щось болить гостро?", [["0", "Ні"], ["1", "Так"]]]];
  const o = rdOpts(r), v = r.v || readyRec(), p = planUnits(r.w, r.m, v, o), c = cntOf(p), acc = WK(r.w).accent, st = acc ? grpState(acc, r) : null, sore = !!st && st.pct < 55, alt = sore && !isSelf() ? altSlot(r) : null;
  const opts = ["full", "light", "short"].concat(adaptChanged(o.plan) ? ["adapt"] : []);
  openSheet(`<div class="rdy m${r.m}"><div><div class="eyebrow">${esc(MODE(r.m).name)}</div><h3>${esc(wkName(r.w))}</h3></div>
    ${o.back ? `<div class="note good"><b>З поверненням після ${nDays(r.days)}.</b> Ваги нижчі приблизно на ${Math.round((1 - o.back) * 100)}%, на підхід менше. За повернення +40 досвіду.</div>` : ""}
    ${isDl() ? `<div class="note good"><b>Розвантаження.</b> Половина підходів, ваги −10%. Тіло скаже дякую.</div>` : ""}
    <button class="btn primary big" type="button" data-act="rdgo" data-v="${v}">Почати · ≈ ${c.min} хв</button>
    <p class="small muted center">${VARIANT[v].name}${!r.v && v === dvOf() && v !== "full" ? " (зазвичай так береш)" : ""}, ${c.ex} ${plural(c.ex, "вправа", "вправи", "вправ")}, ${c.sets} ${plural(c.sets, "підхід", "підходи", "підходів")}</p>
    ${coachBox(r)}
    ${morningLine()}
    <div class="q"><div>Скільки маєш часу?</div><div class="seg four">${[[30, "30 хв"], [45, "45 хв"], [60, "60 хв"], [0, "Без межі"]].map(([n, l]) => `<button type="button" data-act="rdlim" data-v="${n}" aria-pressed="${(r.limit || 0) === n}">${l}</button>`).join("")}</div></div>
    ${p.dropped.length ? `<p class="small muted">Щоб встигнути, сьогодні без: ${esc(p.dropped.map(k => exOf(k).name.toLowerCase()).join(", "))}.${isSelf() ? "" : " Вони вирівняються в черзі."}</p>` : ""}
    ${sore ? `<div class="note"><b>${MG[acc]} ще не готові.</b> ${st.sore === 2 ? "Ти відмітила, що болять." : "Відновлення приблизно " + st.pct + "%."}${alt ? ` Краще взяти «${esc(wkName(alt.w))}».<br><button class="btn sm" data-act="rdsw" data-w="${esc(alt.w)}" data-m="${esc(alt.m)}" type="button" style="margin-top:8px">Взяти «${esc(wkName(alt.w))} · ${esc(MODE(alt.m).short)}»</button>` : ""}</div>` : ""}
    ${r.deferred ? `<div class="note">«${esc(wkName(r.deferred.w))}» стануть наступними в черзі.</div>` : ""}
    <details class="rdd"${r.open ? " open" : ""}><summary data-act="rdopen">Як ти сьогодні? <span class="muted">За бажанням, журнал підлаштується</span></summary>
      ${qs.map(([key, q, vs]) => `<div class="q"><div>${q}</div><div class="seg${vs.length === 2 ? " two" : ""}">${vs.map(([x, l]) => `<button type="button" data-act="rdq" data-k="${key}" data-v="${x}" aria-pressed="${r[key] === x}">${l}</button>`).join("")}</div></div>`).join("")}
      <div class="q"><div>М'язи: торкнись раз, якщо чуєш, двічі, якщо болить</div><div class="chips wrap">${GROUPS.map(g => `<button type="button" data-act="rdsore" data-g="${g}" aria-pressed="${!!r.sore[g]}">${MG[g]}${r.sore[g] ? ": " + SORE[r.sore[g]] : ""}</button>`).join("")}</div></div></details>
    ${r.pain === "1" ? `<div class="note bad">Пропусти вправи, які викликають біль. Якщо біль гострий, у грудях чи в суглобі, або голова болить під час навантаження, сьогодні не тренуйся і покажись лікарю.</div>` : ""}
    <div class="q"><div>Обсяг</div><div class="chips wrap">${opts.map(x => `<button type="button" data-act="rdv" data-v="${x}" aria-pressed="${v === x}">${VARIANT[x].name}</button>`).join("")}</div><p class="tiny muted" style="margin-top:4px">${VARIANT[v].note}</p></div>
    <details><summary>Що будемо робити</summary><ul class="ulist">${p.us.map(u => unitRow(u, r.m)).join("")}</ul>${p.skipped.length ? `<p class="small muted">Пропускаємо, бо болить: ${esc(p.skipped.map(k => exOf(k).name.toLowerCase()).join(", "))}.</p>` : ""}</details></div>`);
  S.rd = r; const s = $("#sheet .sheet"); if (s) s.scrollTop = y;
}
function startSession(w, m, variant, readiness, test, plan, deferred, o){
  o = Object.assign({plan}, o || {}); const ex = {}, names = {}, targets = {}, blocks = [], adapt = {}, vr = {}, pu = planUnits(w, m, variant, o), soft = variant === "light" || !!o.back || isDl(), f = Math.min(variant === "light" || isDl() ? .9 : 1, o.back || 1);
  pu.skipped.forEach(k => { adapt[k] = "skip"; });
  for (const u of pu.us){
    const k = u.k, e = exOf(k); let arr;
    if (vrList(k).length > 1) vr[k] = vrNow(k);
    if (u.mode !== "ok"){ arr = adaptSets(k, m, u.b.sets[k], u.mode); while (arr.length > u.n) arr.pop(); adapt[k] = u.mode; targets[k] = arr.length + " × " + (arr[0] && arr[0].t ? arr[0].t + (isTime(e) ? " с" : "") : rng(presc(e, m))) + (u.mode === "rec" ? " · відновлювально" : ""); }
    else { arr = buildSets(k, m, soft ? "light" : "full", u.n, u.plain, f); { const oi = ownItem(w, k), ow = oi && ownKg(oi), tp = Math.max.apply(null, arr.map(x => x.w || 0)); if (ow && hasW(e)) arr.forEach(x => { x.w = roundW(k, (tp ? (x.w || tp) / tp : 1) * ow * (soft ? f : 1)); }); } while (arr.length > u.n && arr.length > 1) arr[0].t ? arr.shift() : arr.pop(); targets[k] = arr[0] && arr[0].t ? schemeOf(k, m).name + " · " + arr.length + " підх." : u.plain ? arr.length + " × " + rng(presc(e, m)) : presTxt(e, m, arr.length); }
    ex[k] = arr; names[k] = e.name; let bl = blocks[blocks.length - 1]; if (!bl || bl._b !== u.b){ bl = {_b:u.b, type:u.b.type, core:u.b.core, items:[], rest:u.rest}; blocks.push(bl); } bl.items.push(k);
  }
  blocks.forEach(b => { delete b._b; });
  const n = new Date(), p2 = x => String(x).padStart(2, "0");
  const fc = {ex:Object.keys(ex), w:{}, min:unitsMin(pu.us)}; for (const k in ex){ const q = ex[k].map(x => x.w || 0), mx = Math.max.apply(null, q); if (mx) fc.w[k] = mx; }
  S.work = {id:"s-" + n.getFullYear() + p2(n.getMonth() + 1) + p2(n.getDate()) + "-" + p2(n.getHours()) + p2(n.getMinutes()), startedAt:Date.now(), status:"active", w, m, variant, readiness:readiness || null, ex, names, targets, blocks, watch:{dur:null, avg:null, max:null, kcal:null}, notes:"", planVersion:(P() && P().version) || 1, app:2, fc};
  if (isOwn(w)){ S.work.title = wkName(w); const gx = ((S.own || {})[w] || {}).g; if (gx){ fc.ex = gx; fc.g = 1; } }
  if (test) S.work.test = true; if (variant === "adapt") S.work.adapt = adapt; if (deferred) S.work.deferred = deferred; if (Object.keys(vr).length) S.work.vr = vr; if (o.limit) S.work.limit = o.limit; if (o.back) S.work.back = o.back;
  S.inW = true; S.cur = null; S.rest = null; S.D = null; S.prShown = {}; S.askFeel = null; S.prop = null;
  wakeOn(); scheduleSave(); render(); scrollTo(0, 0);
}
function begin(test){ const p = S.pend; if (!p) return; S.pend = null; try { localStorage.setItem("tr2-coach", "1"); } catch(e){} closeSheet(); S.cp = null; cpSave(); if (S.view === "build"){ try { history.replaceState(null, "", "#today"); } catch(e){} S.view = "today"; } startSession(p.w, p.m, p.v, p.readiness, !!test, p.plan, p.deferred, p.o); }
/* підказка одразу після оцінки підходу */
function propose(k, i, f){
  const w = S.work, e = exOf(k), a = w.ex[k], x = a[i], j = a.findIndex((q, n) => n > i && !q.d); S.prop = null; if (e.kind !== "weight" || j < 0 || !x.w || a[j].t) return;
  const st = e.inc || stepOf(k), p = presc(e, w.m); let nw = null, t = "";
  if (f === 1 && x.r >= p.min && !w.back){ nw = x.w + st; t = "Легко пішло. Наступний підхід " + fmt(nw) + " кг?"; }
  else if (f === 3 && x.r < p.min && x.w - st >= (barOf(k) || stepOf(k))){ nw = x.w - st; t = "Важко й нижче цілі. Скинути до " + fmt(nw) + " кг?"; }
  if (nw) S.prop = {k, w:nw, t};
}
const propBar = () => S.prop && S.work && S.work.ex[S.prop.k] ? `<div class="feelbar full prop"><div class="small"><b>${esc(S.prop.t)}</b></div><div class="seg two"><button type="button" data-act="propy">Так, ${fmt(S.prop.w)} кг</button><button type="button" data-act="propn">Лишити як є</button></div></div>` : "";

/* =================== головна =================== */
function viewToday(){
  const tp = todayCell(), st = stats(), lv = st.lv, qu = tp && tp.w ? [{w:tp.w, m:modeOf(tp.w), pl:1, why:""}].concat(queue().filter(q => q.w !== tp.w)) : queue(), nx = qu[0], wk = WK(nx.w), goal = S.settings.goal || 2, tw = st.weeks[weekStart(Date.now())] || 0, d = pauseDays(), o = {limit:S.settings.limit || 0, back:backOf(d)}, dv = dvOf(), pu = planUnits(nx.w, nx.m, dv, o), cnt = cntOf(pu), last = done()[0], nb = nextBadge(st);
  const active = !S.work && S.sessions.find(s => s.status === "active" && !(S.pending && S.pending.id === s.id)), first = (pu.us[0] || {}).k, rc = recovery(), ar = wk.accent && rc[wk.accent], wl = weightList(), lw = wl[wl.length - 1];
  let h = `<section class="hud span2"><a href="#awards">${ring((st.xp - lv.from) / (lv.to - lv.from), 40, 5, "var(--gold)")}<div><b>Рівень ${lv.n}</b><span>${esc(lv.name)}</span></div></a><div>${icon("flame", "fl")}<div><b>${st.streak}</b><span>${plural(st.streak, "тиждень", "тижні", "тижнів")} поспіль</span></div></div><div>${ring(tw / goal, 40, 5, "var(--good)")}<div><b>${tw}/${goal}</b><span>цього тижня</span></div></div></section>`;
  h += sayBox(greet());
  if (S.profile && !S.profile.sex) h += `<section class="card span2 dt"><div><div class="eyebrow">Нове у версії 2.0</div><h3>Хто тренується?</h3><p class="small muted" style="margin-top:4px">Підлаштую акценти, ваги й фігуру в прикладах. Записи лишаться.</p></div><div class="who2">${[["m", "Чоловік", "t/_w.webp"], ["f", "Жінка", "tf/_w.webp"]].map(([v, n, im]) => `<button type="button" data-z="setsex" data-v="${v}"><img src="${im}" alt="" width="92" height="150"><b>${n}</b></button>`).join("")}</div></section>`;
  if (S.settings.remind !== false && unsaved() >= 5) h += `<section class="card span2 dt"><div><h3>Пора зберегти копію</h3><p class="small muted" style="margin-top:4px">${unsaved()} тренувань є лише в цьому телефоні.</p></div><button class="btn" data-z="backup" type="button">Зберегти копію</button></section>`;
  if (S.pending) h += `<section class="card span2" role="status"><div class="eyebrow">Тренування ще не збережене</div><p style="margin:6px 0 12px">${esc(wkName(S.pending.w))}, ${esc(dateLong(S.pending.startedAt))}. Журнал сам пробує зберегти його кожні кілька секунд.${S.saveErr ? " Причина: " + esc(S.saveErr) + "." : ""}</p><button class="btn primary" data-act="pendretry" type="button">Зберегти зараз</button></section>`;
  if (active) h += `<section class="card span2 m${active.m}"><div class="eyebrow">Незавершене тренування</div><p style="margin:6px 0 12px">${esc(wkName(active.w))} · ${esc(MODE(active.m).short)}, ${esc(dateLong(active.startedAt))}${active.test ? " · пробне" : ""}</p><div class="row"><button class="btn primary" data-act="open" data-id="${esc(active.id)}" type="button">Продовжити</button><button class="btn danger" data-act="delsess" data-id="${esc(active.id)}" type="button">Видалити</button></div></section>`;
  if (last && deepUnseen(last)){ const dr = S.deep[last.id], scl = scoreOf(last); h += `<button class="newrev span2" data-act="sess" data-id="${esc(last.id)}" type="button"><span class="sc">${ring(scl.total / 100, 44, 5, "var(--vio)")}<b>${scl.total}</b></span><span><b>${CLAUDE_MARK} Новий розбір від Claude</b><span>${esc(wkName(last.w))}, ${esc(dateLong(last.startedAt))}${dr.verdict ? ". " + esc(dr.verdict) : ""}</span></span><span class="chev" aria-hidden="true">›</span></button>`; }
  h += missTip(); if (!isSelf() && tp && tp.mg) h += mgCard(tp); if (isSelf()) h += (tp && tp.w ? "" : ownHome(tp));
  if (!isSelf() || (tp && tp.w)) h += `<section class="card mission span2 m${nx.m}"><div class="stage">${first ? stage3(first) : ""}</div>
    <div><div class="eyebrow">${nx.pl ? "План на сьогодні" : "Наступне: " + esc(nx.why)}</div><h2>${esc(wk.name || nx.w)}</h2>
      <div class="row"><span class="pill ${nx.m}">${esc(MODE(nx.m).short)}</span>${o.back ? `<span class="pill ok">Повернення, легше</span>` : ""}<span class="chip">≈ ${cnt.min} хв</span><span class="chip">${nEx(cnt.ex)}, ${cnt.sets} підх.</span></div></div>
    ${ar && ar.pct < 60 ? `<div class="note wide">${MG[wk.accent]}: відновлення приблизно ${ar.pct}%. Перед стартом запропоную легше або інше.</div>` : ""}
    <button class="btn primary big wide" data-act="ready" data-w="${esc(nx.w)}" data-m="${esc(nx.m)}" type="button">Почати тренування</button>
    <details class="wide"><summary class="small">Вправи й ваги</summary><p class="tiny muted" style="margin:6px 0">Звичне ставлю частіше, забуте підіймаю вище. Відсоток показує, наскільки я певна, що ти це зробиш.</p><ul class="exlist">${pu.us.map(u => { const sg = hasW(exOf(u.k)) ? suggest(u.k, nx.m) : null; return `<li><button class="exrow" data-act="ex" data-k="${esc(u.k)}" type="button">${thumb(u.k)}<span><b>${esc(exOf(u.k).name)}</b><span>${pickWhy(u.k)}${pOf(u.k, nx.w)}</span></span><span class="t">${u.n} × ${rng(presc(exOf(u.k), nx.m))}${sg && sg.weight ? "<br>" + fmt(roundW(u.k, sg.weight * Math.min(dv === "light" ? .9 : 1, o.back || 1))) + " кг" : ""}</span></button></li>`; }).join("")}</ul></details>
    ${isSelf() ? "" : `<details class="wide"><summary class="small">Далі в черзі</summary><div class="qlist">${qu.slice(1).map(q => `<button data-act="ready" data-w="${esc(q.w)}" data-m="${esc(q.m)}" type="button"><span><b>${esc(wkName(q.w))}</b><span>${esc(q.why)}</span></span><span class="pill ${q.m}">${esc(MODE(q.m).short)}</span></button>`).join("")}</div><p class="tiny muted" style="margin-top:6px">Першим стоїть те, чого найдовше не було. Можна взяти будь-яке.</p><button class="btn sm" data-act="bnew" type="button" style="margin-top:8px">Скласти своє тренування</button></details>`}</section>`;
  if (isSelf() && tp && tp.w) h += ownHome(tp);
  h += recapCard() + fcCard() + insCard() + recCard();
  h += bwCard(false);
  { const am = weekActMin(), ag = S.settings.actGoal || 150, la = acts()[0];
    h += `<section class="card actbar"><div class="actt">${ring(Math.min(1, am / ag), 44, 5, "var(--vio)")}<div><b>${am} хв</b><span>активність цього тижня, ціль ${ag}${la ? ". Востаннє: " + esc(actName(la).toLowerCase()) + ", " + esc(dateStr(la.t)) : ""}</span></div></div><button class="btn" data-act="actadd" type="button">＋ Активність</button></section>`; }
  h += monthCard(st);
  if (nb){ const t = tierOf(nb, st), v = nb.v(st), prevT = t ? nb.tiers[t - 1] : 0;
    h += `<section class="card"><div class="eyebrow">Найближча нагорода</div><button class="nb" data-act="badge" data-id="${nb.id}" type="button" style="margin-top:10px"><span>${badgeSVG(nb, t)}</span><span><b>${esc(nb.t)} · ${TIER[Math.min(t, TIER.length - 1)].n}</b><span class="small muted" style="display:block;margin:2px 0 8px">${esc(nb.d)}: ${fmt(v)} з ${nb.tiers[t]}${nb.u ? " " + nb.u : ""}</span><div class="bar"><i style="width:${Math.round(Math.max(0, Math.min(1, (v - prevT) / (nb.tiers[t] - prevT))) * 100)}%"></i></div></span></button></section>`; }
  if (last){ const ton = tonnage(last), dm = durMin(last); h += `<section class="card"><div class="eyebrow">Останнє тренування</div><button class="hrow" data-act="sess" data-id="${esc(last.id)}" type="button" style="margin-top:10px"><span><span class="d">${esc(dateLong(last.startedAt))}</span><br><span class="m">${[dm ? dm + " хв" : null, ton ? (ton / 1000).toFixed(1).replace(".", ",") + " т" : null, setCount(last).d + " підх."].filter(Boolean).join(" · ")}</span></span><span class="pill ${esc(last.m)}">${esc(wkName(last.w))} · ${esc(MODE(last.m).short)}</span></button></section>`; }
  return h;
}
const roundW = (k, v) => { const s = stepOf(k); return Math.max(barOf(k) || s, Math.round(v / s) * s); };

/* =================== картка вправи =================== */
const VIEWS = [["Спереду", 12, 6], ["Збоку", 88, 6], ["Ззаду", 172, 8], ["Згори", 35, 48]];
function openEx(k){
  const e = exOf(k), custom = S.videos[k], url = custom || ("https://www.youtube.com/results?search_query=" + encodeURIComponent(e.video || e.name)), b = bestSet(k), m = S.work ? S.work.m : "S", pf = (S.prefs || {})[k] || 0, nt = (S.notes || {})[k] || "", sc = e.scheme || {};
  const hist = done().filter(s => s.ex && s.ex[k] && s.ex[k].some(x => x.d)).slice(0, 5), pts = e.kind === "weight" ? exPts(k) : [], multi = vrList(k).length > 1;
  openSheet(`<div class="m${m} exv"><div class="stage big">${stage3(k)}</div>
    <div class="s3bar"><button class="ib" data-act="s3play" type="button" aria-label="Пауза або далі">❚❚</button><input id="s3seek" type="range" min="0" max="100" value="0" data-in="s3seek" aria-label="Положення руху"><button class="btn sm" data-act="s3slow" type="button" aria-pressed="${G3.slow}">Повільно</button></div>
    <div class="chips">${VIEWS.map((v, i) => `<button type="button" data-act="s3view" data-i="${i}">${v[0]}</button>`).join("")}<button type="button" data-act="s3ana" aria-pressed="${G3.ana}">Анатомія</button></div>
    <div><h3>${esc(e.name)}</h3><p class="small muted" style="margin-top:4px">${esc(e.muscles || "")}. Червоне працює найбільше, помаранчеве допомагає. Крути пальцем, двома наближай.</p></div>
    <div class="row"><span class="pill S">Сила ${esc(presTxt(e, "S"))}</span><span class="pill V">Об'єм ${esc(presTxt(e, "V"))}</span></div>
    ${e.cues && e.cues.length ? `<h4>Як робити</h4><ul>${e.cues.map(c => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
    ${["S", "V"].filter(q => sc[q]).map(q => `<p class="small"><b>${esc(MODE(q).short)}: ${esc(sc[q].name)}.</b> ${esc(sc[q].note || "")} Від вершини: ${sc[q].sets.map(z => Math.round(z.p * 100) + "% × " + z.r).join(" · ")}.</p>`).join("")}
    ${e.machine ? `<h4>Тренажер і налаштування</h4><p>${esc(e.machine)}</p>` : ""}${e.note ? `<p class="small muted">${esc(e.note)}</p>` : ""}
    ${e.kind === "weight" ? `<button class="btn" data-act="why" data-k="${esc(k)}" type="button">Чому така вага?</button>` : ""}
    ${canVr(k) ? `<button class="btn" data-act="vr" data-k="${esc(k)}" type="button">⚙ ${multi ? "Тренажер: " + esc(vrName(k)) : "Є ще один такий тренажер?"}</button>` : ""}
    ${S.view === "build" && !S.inW && S.cp ? `<button class="btn primary big" type="button" data-act="badd" data-k="${esc(k)}">${S.cp.it.some(x => x.k === k) ? "Прибрати з тренування" : "Додати в тренування"}</button>` : ""}
    <h4>Моя нотатка</h4><div class="inl"><input id="note-${esc(k)}" type="text" placeholder="Напр.: сидіння 4, вузька рукоять" value="${esc(nt)}" aria-label="Моя нотатка до вправи"><button class="btn sm" data-act="savenote" data-k="${esc(k)}" type="button">Зберегти</button></div>
    ${e.base ? "" : `<h4>Як часто давати</h4><div class="seg">${[[1, "Частіше"], [0, "Як є"], [-2, "Не давати"]].map(([v, l]) => `<button type="button" data-act="pref" data-k="${esc(k)}" data-v="${v}" aria-pressed="${pf === v}">${l}</button>`).join("")}</div>`}
    ${e.kind === "weight" ? goalBtn(k) : ""}
    ${b ? `<h4>Рекорд${multi ? " · " + esc(vrName(k)) : ""}</h4><p><b>${fmt(b.w)} кг × ${b.r}</b>, ${dateStr(b.t)}. Розрахунковий максимум ${fmt(Math.round(b.v))} кг.</p>` : ""}
    ${pts.length > 1 ? `<div class="chart">${lineChart(pts, "Розрахунковий максимум на один повтор", 5)}</div>` : ""}
    ${hist.length ? `<h4>Останні тренування</h4><div style="display:grid;gap:6px">${hist.map(s => `<div class="small hvr"><span><span class="muted">${dateStr(s.startedAt)} · ${esc(MODE(s.m).short)}:</span> ${esc(setsTxt(s.ex[k].filter(x => x.d), e))}</span>${multi ? `<button class="btn sm ghost" data-act="vrcyc" data-k="${esc(k)}" data-id="${esc(s.id)}" type="button">${esc(vrName(k, vrOf(s, k)))} ⇄</button>` : ""}</div>`).join("")}</div>${multi ? `<p class="tiny muted">Торкнись назви тренажера, якщо підхід був на іншому.</p>` : ""}` : ""}
    <div><a class="vid" href="${esc(url)}" target="_blank" rel="noopener">▶ ${custom ? "Моє відео техніки" : "Відео на YouTube"}</a></div>
    <details><summary class="small">Своє посилання на відео</summary><div class="inl"><input id="own-${esc(k)}" type="url" inputmode="url" placeholder="https://" value="${esc(custom || "")}" aria-label="Своє посилання на відео"><button class="btn sm" data-act="savevid" data-k="${esc(k)}" type="button">Зберегти</button></div></details></div>`);
}
/* події, нові у 2.0; true означає, що подію оброблено */
async function act2(act, b){
  const k = b.dataset.k, v = b.dataset.v, id = b.dataset.id, A = G3.api, w = S.work, again = () => { if (!$("#sheet").hidden && S.know) openKnow(); else keep(); };
  switch (act){
    case "say": S.sayN = (S.sayN || 0) + 1; keep(); return true;
    case "rec3d": openRec3(); return true;
    case "s3play": if (A){ A.play(!A.playing); b.textContent = A.playing ? "❚❚" : "▶"; } return true;
    case "s3slow": G3.slow = !G3.slow; if (A) A.speed(G3.slow ? .4 : 1); b.setAttribute("aria-pressed", G3.slow); return true;
    case "s3view": if (A){ const q = VIEWS[+b.dataset.i]; A.view(q[1], q[2], 1); } return true;
    case "s3ana": G3.ana = !G3.ana; if (A) A.ana(G3.ana ? 1 : 0); b.setAttribute("aria-pressed", G3.ana); try { localStorage.setItem("tr2-ana", G3.ana ? "1" : "0"); } catch(e){} return true;
    case "rdlim": if (S.rd){ S.rd.limit = +v; drawReady(); } return true;
    case "rdv": if (S.rd){ S.rd.v = v; drawReady(); } return true;
    case "rdopen": if (S.rd) S.rd.open = !S.rd.open; return true;
    case "propy": if (S.prop && w){ const p = S.prop; w.ex[p.k].forEach(x => { if (!x.d) x.w = p.w; }); S.prop = null; S.D = null; scheduleSave(); render(); } return true;
    case "propn": S.prop = null; { const el = b.closest(".prop"); if (el) el.remove(); } return true;
    case "vr": openVr(k); return true;
    case "vrset": await vrSwitch(k, v); closeSheet(); if (w && S.inW) render(); toast("Тренажер: " + vrName(k)); return true;
    case "vradd": { const n = ($("#vrn").value || "").trim(); if (!n){ toast("Напиши назву"); return true; } const l = vrList(k).slice(), nid = "v" + Date.now().toString(36); l.push({id:nid, n}); await saveMach(k, {l, cur:vrNow(k)}); await vrSwitch(k, nid); closeSheet(); if (w && S.inW) render(); toast("Додала «" + n + "». Вага рахується окремо"); return true; }
    case "vrren": { const n = ($("#vrr").value || "").trim(), c = vrNow(k); if (n){ await saveMach(k, {l:vrList(k).map(x => x.id === c ? {id:x.id, n} : x), cur:c}); openVr(k); } return true; }
    case "vrcyc": { const s = S.sessions.find(x => x.id === id), l = vrList(k), i = l.findIndex(x => x.id === vrOf(s, k)); await vrAssign(id, k, l[(i + 1) % l.length].id); openEx(k); return true; }
    case "know": openKnow(); return true;
    case "habits": openHabits(); return true;
    case "hpref": { const next = Object.assign({}, S.prefs); if (+v) next[k] = +v; else delete next[k]; if (await saveDoc("prefs/ex", next)){ S.prefs = next; S.rev++; openHabits(); } return true; }
    case "inok": await saveBrain({ok:Object.assign({}, brain().ok, {[id]:Date.now()})}); toast("Запам'ятала"); again(); return true;
    case "inno": await saveBrain({no:Object.assign({}, brain().no, {[id]:Date.now()})}); toast("Зрозуміла, не буду"); again(); return true;
    case "inlim": case "indef": S.settings = Object.assign({}, S.settings, act === "inlim" ? {limit:+v} : {defV:v}); S.rev++; await saveDoc("settings/main", S.settings, "Підлаштувала"); again(); return true;
    case "defoff": { const n = Object.assign({}, S.settings); delete n.defV; S.settings = n; S.rev++; await saveDoc("settings/main", n); again(); return true; }
    case "intune": await saveBrain({tune:Object.assign({}, brain().tune, {[v]:{d:-1, at:Date.now()}})}); toast("Скинула на крок"); again(); return true;
    case "inban": { const next = Object.assign({}, S.prefs, {[v]:-2}); if (await saveDoc("prefs/ex", next, "Більше не ставитиму")){ S.prefs = next; S.rev++; again(); } return true; }
    case "invr": { const l = [{id:"a", n:"Перший"}, {id:"b", n:"Другий"}], ss = done().filter(s => ((s.ex || {})[v] || []).some(x => x.d && x.w)).map(s => ({s, w:Math.max.apply(null, s.ex[v].filter(x => x.d).map(x => x.w || 0))})), hi = Math.max.apply(null, ss.map(x => x.w)), lo = Math.min.apply(null, ss.map(x => x.w)), mid = Math.sqrt(hi * lo), last = ss[0].w >= mid ? "a" : "b";
      for (const x of ss) if (x.w < mid) await vrAssign(x.s.id, v, "b"); await saveMach(v, {l, cur:last}); S.know = false; openEx(v); toast("Розділила. Назви можна змінити"); return true; }
    case "brreset": await saveBrain({no:{}}); openKnow(); return true;
    case "limset": openPad({title:"Скільки хвилин на тренування? 0 означає без межі", unit:"хв", dec:false, step:5, val:S.settings.limit || 0, set:async x => { const n = Object.assign({}, S.settings); if (x >= 20) n.limit = Math.min(120, x); else delete n.limit; S.settings = n; S.rev++; await saveDoc("settings/main", n, "Записала"); keep(); }}); return true;
    case "padgoal": openPad({title:"Бажана вага тіла", unit:"кг", dec:true, step:.5, val:S.settings.bw || null, set:async x => { const n = Object.assign({}, S.settings); if (x >= 45 && x <= 200) n.bw = x; else delete n.bw; S.settings = n; S.rev++; await saveDoc("settings/main", n, n.bw ? "Ціль записано" : "Ціль прибрано"); keep(); }}); return true;
    case "hab": { const td = todayKey(), f = b.dataset.f, next = Object.assign({}, S.habits), day = Object.assign({}, next[td]); if (day[f]) delete day[f]; else day[f] = 1; next[td] = day; S.habits = next; buzz(10); keep(); saveDoc("metrics/habits", {e:next}); return true; }
    case "why": openWhy(k); return true;
    default: return (await act5(act, b)) || (await act4(act, b)) || act3(act, b);
    case "fun": S.settings = Object.assign({}, S.settings, {fun:+v}); S.rev++; keep(); saveDoc("settings/main", S.settings); return true;
  }
  return false;
}

/* =================== підказки для першого разу ===================
   Невеликі вікна біля потрібного місця. Кожну серію показуємо один раз, закрити можна будь-коли. */
const TOURS = {
  today:() => { const p = P(), pf = S.profile || {}; return [
    [null, "Твій план готовий", `У ньому ${Object.keys(p.workouts).length} тренування по колу${GIRL && focusOf(pf) !== 1 ? ", акцент: " + FOCUS[focusOf(pf)].toLowerCase() : ""}. Черга не прив'язана до днів тижня: прийдеш, коли зможеш, і побачиш наступне. Покажу головне за пів хвилини.`],
    [".mission", "Наступне тренування", "Тут видно, що робити сьогодні і скільки це займе. Фігуру можна крутити пальцем. Червоне працює найбільше."],
    [".mission [data-act=\"ready\"]", "Починай тут", "Натисни вже в залі. Перед стартом можна сказати, скільки маєш часу і що болить, і план підлаштується."],
    [".mission details", "Вправи й ваги", "Розгорни, щоб побачити весь список. Ваги на старті легкі, це лише орієнтир. Торкнись вправи, щоб подивитися техніку."],
    [".rc3", "Відновлення", "Зелене готове, жовте й червоне ще відпочиває. Торкнись і познач, якщо щось болить."],
    ["nav.tab", "Розділи журналу", "План, прогрес, нагороди і твої дані. У «Дані» раз на кілька тренувань зберігай копію: усі записи лежать лише в цьому телефоні."]]; },
  own:() => [
    [null, gg("Тут ти складаєш сам", "Тут ти складаєш сама"), "Обираєш вправи з бази, а журнал ставить підходи й вагу, веде тренування і запам'ятовує твій вибір."],
    [".mission .btn.primary", "Перше тренування", "Обери 4–7 вправ. Можна скласти зараз, а піти в зал іншого дня: тренування збережеться в план."],
    [".kn3", "Як я вчуся", "Після третього тренування підказуватиму вправи, а десь із шостого пропонуватиму ціле тренування. Його завжди можна змінити."],
    [".rc3", "Відновлення", "Зелене готове, жовте й червоне ще відпочиває. Торкнись і познач, якщо щось болить."],
    ["nav.tab", "Розділи журналу", "У «Плані» можна розписати тиждень. У «Дані» раз на кілька тренувань зберігай копію: усі записи лежать лише в цьому телефоні."]],
  build:() => [
    ["#bTwo", "Обери м'язи", "Торкнись м'яза на тілі або групи нижче, і лишаться потрібні вправи."],
    ["#bLs .brow", "Додай вправу", "«+» додає в тренування. Торкнись назви, щоб побачити техніку."],
    ["#bTray", "Перевір і збережи", "Тут видно, скільки це хвилин. У «Переглянути» можна змінити підходи, вагу й порядок, зберегти в план або почати."]],
  week:() => [
    [".wdays", "План на тиждень", "Торкнись дня, щоб додати чи змінити тренування. Щоб перенести на інший день, тягни за крапки."],
    ["details.slot", "Вибір вправ", "Розгорни, щоб побачити, з чого обирає журнал. У картці вправи можна сказати «Частіше» або «Не давати»."]],
  progress:() => [[null, "Твій прогрес", "Після першого тренування тут з'являться графіки, рекорди й календар. Дані з годинника можна додати за бажанням, без них усе працює."]],
  data:() => [["[data-z=\"backup\"]", "Не загуби записи", "Записи є лише в цьому телефоні. Збережи копію у «Файли» або на хмарний диск, і їх можна буде відновити."], ["[data-z=\"onbedit\"]", "Можна все змінити", "Тут міняються мета, час, акцент і гриф. План перескладеться, історія лишиться."]],
  warm:() => [["[data-act=\"warm\"]", "Спершу розминка", "Зроби її в залі, тоді натисни цю кнопку. Далі журнал поведе тебе підхід за підходом."]],
  step:() => [
    [".now", "Що зробити зараз", "Вага й повторення на один підхід. Поки робиш, натискати нічого не треба."],
    [".steppers", "Запиши, як вийшло", "Було інакше? Зміни числа кнопками або торкнись числа. Перші ваги приблизні, тож сміливо виправляй."],
    ["[data-act=\"done\"]", "Підхід зроблено", "Натисни після підходу. Таймер відпочинку запуститься сам."],
    [".techbtn", "Не знаєш вправу?", "«Техніка» покаже рух з усіх боків і головні правила. Якщо тренажер зайнятий, нижче є «Зайнято?»."]],
  rest:() => [[".rest .feelbar:not(.prop)", "Як далось?", "Відповідай чесно: легко, в самий раз чи важко. Від цього залежить наступна вага."], [".rest [data-act=\"skiprest\"]", "Відпочинок", "Час підібрано під вправу. Можна додати пів хвилини або йти далі одразу."]]
};
const tips = () => (S.settings || {}).tips || {};
function saveTips(o){ S.settings = Object.assign({}, S.settings, {tips:Object.assign({}, tips(), o)}); return saveDoc("settings/main", S.settings); }
function tourKey(){
  if (S.onb || !P() || !S.ldS || !$("#sheet").hidden || !(S.profile || {}).sex) return null;
  if (S.work && S.inW) return S.work.status !== "active" || S.wmode === "list" ? null : S.rest ? (document.querySelector(".rest .feelbar:not(.prop)") ? "rest" : null) : document.querySelector(".steppers") ? "step" : document.querySelector('[data-act="warm"]') ? "warm" : null;
  const v = S.view === "today" && isSelf() ? "own" : S.view === "plan" ? "week" : S.view; return TOURS[v] ? v : null;
}
function tourMaybe(){
  if (S.tour || S.tourT || tips().off) return; const k = tourKey(); if (!k || tips()[k]) return;
  S.tourT = setTimeout(() => { S.tourT = 0; if (!S.tour && !tips().off && !tips()[k] && tourKey() === k) tourStart(k); else tourMaybe(); }, 600);
}
function tourStart(k){
  const list = TOURS[k]().filter(s => !s[0] || document.querySelector(s[0])); if (!list.length) return;
  const el = document.createElement("div"); el.id = "tour"; el.innerHTML = `<div class="tspot"></div><div class="tpop" role="dialog" aria-modal="true" aria-labelledby="tourh"></div>`; document.body.appendChild(el);
  S.tour = {k, list, i:0, el, t:setInterval(tourPlace, 250)}; tourDraw();
}
function tourDraw(){
  const T = S.tour, [sel, h, t] = T.list[T.i], last = T.i === T.list.length - 1, pop = T.el.querySelector(".tpop");
  pop.innerHTML = `<button class="tx" data-t="end" type="button" aria-label="Закрити підказки">✕</button><h3 id="tourh">${esc(h)}</h3><p>${esc(t)}</p><div class="tnav">${T.list.length > 1 ? `<span class="tdots" aria-label="${T.i + 1} з ${T.list.length}">${T.list.map((x, i) => `<i class="${i === T.i ? "on" : ""}"></i>`).join("")}</span>` : ""}<button class="btn primary" data-t="next" type="button">${last ? "Зрозуміло" : "Далі"}</button></div><button class="toff" data-t="off" type="button">Не показувати підказки</button>`;
  const e = sel && document.querySelector(sel); if (e && !e.closest("nav,.btray")){ const r = e.getBoundingClientRect(); scrollBy(0, r.top - Math.max(70, (innerHeight - Math.min(r.height, innerHeight * .5)) * .32)); }
  tourPlace(); pop.querySelector(".tnav .btn").focus({preventScroll:true});
}
function tourPlace(){
  const T = S.tour; if (!T) return; const sel = T.list[T.i][0], sp = T.el.querySelector(".tspot"), pop = T.el.querySelector(".tpop"), e = sel && document.querySelector(sel);
  if (sel && !e){ tourEnd(true); return; }
  if (!e){ sp.style.cssText = "left:50%;top:50%;width:0;height:0"; pop.style.cssText = "top:50%;transform:translate(-50%,-50%)"; return; }
  const r = e.getBoundingClientRect(), m = 6, top = Math.max(6, r.top - m), bot = Math.min(innerHeight - 6, r.bottom + m), h = pop.offsetHeight, below = innerHeight - bot - 14 >= h, above = top - 14 >= h;
  sp.style.cssText = `left:${Math.max(4, r.left - m)}px;top:${top}px;width:${Math.min(innerWidth - 8, r.width + 2 * m)}px;height:${Math.max(0, bot - top)}px`;
  pop.style.cssText = below ? `top:${bot + 12}px` : above ? `top:${top - 12 - h}px` : "bottom:16px";
}
function tourEnd(seen, off){ const T = S.tour; if (!T) return; clearInterval(T.t); T.el.remove(); S.tour = null; saveTips(off ? {off:true} : seen ? {[T.k]:1} : {}); }
document.addEventListener("click", ev => { if (!S.tour) return; const b = ev.target.closest("[data-t]"); if (!ev.target.closest("#tour")) return; ev.stopPropagation(); if (!b) return;
  if (b.dataset.t === "next"){ if (S.tour.i < S.tour.list.length - 1){ S.tour.i++; tourDraw(); } else tourEnd(true); } else if (b.dataset.t === "off"){ tourEnd(true, true); toast("Підказки вимкнено. Повернути їх можна в «Дані»"); } else tourEnd(true); }, true);
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && S.tour){ ev.stopPropagation(); tourEnd(true); } }, true);

/* =================== events =================== */
document.addEventListener("input", ev => {
  const t = ev.target, kind = t.dataset.in; if (t.id === "sayt"){ sayShow(t.value); return; } if (!kind) return;
  if (kind === "s3seek"){ if (G3.api) G3.api.seek(+t.value / 100); const pb = document.querySelector('[data-act="s3play"]'); if (pb) pb.textContent = "▶"; return; }
  if (kind === "afw"){ if (S.af){ const v = num(t.value); if (v == null || isNaN(v)) delete S.af.watch[t.dataset.f]; else S.af.watch[t.dataset.f] = v; } return; }
  if (kind === "afdate"){ if (S.af){ S.af.date = t.value; const el = document.querySelector(".af .eff"); if (el) el.innerHTML = actEffect({type:S.af.type, min:S.af.min, int:S.af.int, t:afTime(S.af)}); } return; }
  if (kind === "chart"){ S.chartEx = t.value; const y = scrollY; render(); scrollTo(0, y); return; }
  if (kind === "fw" || kind === "fr"){ if (S.D){ S.D[kind === "fw" ? "w" : "r"] = num(t.value); const pl = $("#plates"); if (pl) pl.textContent = plates(S.D.w, barOf(S.D.k)); } return; }
  if (!S.work) return;
  if (kind === "w" || kind === "r"){ const x = S.work.ex[t.dataset.k][+t.dataset.i]; x[kind] = num(t.value); }
  else if (kind === "watch") S.work.watch[t.dataset.f] = num(t.value);
  else if (kind === "notes") S.work.notes = t.value;
  else return;
  scheduleSave();
});
async function saveDoc(path, data, okMsg){ try { await S.db.doc(path).set(data); if (okMsg) toast(okMsg); return true; } catch(e){ toast("Не збереглося. Перевір, чи є місце в телефоні, і спробуй ще раз."); return false; } }
const keep = () => { const y = scrollY; render(); scrollTo(0, y); };
document.addEventListener("click", async ev => {
  const b = ev.target.closest("[data-act]"); if (!b) return;
  if (!S.audio){ try { const C = window.AudioContext || window.webkitAudioContext; if (C) S.audio = new C(); } catch(e){} }
  const act = b.dataset.act, k = b.dataset.k, w = S.work;
  if (await act2(act, b)) return;
  switch (act){
    case "closesheet": closeSheet(); break;
    case "pendretry": toast("Зберігаю…"); pendFlush(); break;
    case "reload": location.reload(); break;
    case "cok": { const fn = S.confirmFn; closeSheet(); if (fn) fn(); break; }
    case "ready": openReady(b.dataset.w, b.dataset.m); break;
    case "rdsore": if (S.rd){ S.rd.v = null; const g = b.dataset.g, v = ((S.rd.sore[g] || 0) + 1) % 3; if (v) S.rd.sore[g] = v; else delete S.rd.sore[g]; drawReady(); } break;
    case "rdsw": if (S.rd){ if (!S.rd.deferred) S.rd.deferred = {w:S.rd.w, m:S.rd.m, after:0}; S.rd.w = b.dataset.w; S.rd.m = b.dataset.m; S.rd.v = null; drawReady(); } break;
    case "go": begin(b.dataset.test === "1"); break;
    case "help": openCoach(true); break;
    case "recq": openRecQ(b.dataset.g); break;
    case "rec": { const o = {}; o[b.dataset.g] = +b.dataset.v; const td = (S.recov || {})[todayKey()] || {}; await saveRecov(o); openRec3(); const y = scrollY; const bg = main; if (!S.inW){ const sh = $("#sheet"); sh.hidden = false; render(); scrollTo(0, y); } break; }
    case "savenote": { const inp = document.getElementById("note-" + k), v = (inp && inp.value || "").trim().slice(0, 200), next = Object.assign({}, S.notes); if (v) next[k] = v; else delete next[k];
      if (await saveDoc("overrides/notes", next, v ? "Нотатку збережено" : "Нотатку прибрано")){ S.notes = next; S.rev++; } break; }
    case "pref": { const v = +b.dataset.v, next = Object.assign({}, S.prefs); if (v) next[k] = v; else delete next[k];
      if (await saveDoc("prefs/ex", next, v === 1 ? "Даватиму частіше" : v === -2 ? "Більше не даватиму. Повернути можна тут же" : "Як зараз")){ S.prefs = next; S.rev++; openEx(k); } break; }
    case "sesstest": { const id = b.dataset.id, ss = S.sessions.find(x => x.id === id); if (!ss) break; const c = JSON.parse(JSON.stringify(ss)); if (c.test) delete c.test; else c.test = true; c.updatedAt = Date.now();
      try { await S.db.doc("sessions/" + id).set(c); const i = S.sessions.findIndex(x => x.id === id); S.sessions[i] = c; S.rev++; closeSheet(); render(); toast(c.test ? "Позначила пробним. У прогрес не йде" : "Зарахувала як справжнє"); } catch(e){ toast("Не вдалося зберегти. Спробуй ще раз."); } break; }
    case "rdq": if (S.rd){ S.rd.v = null; S.rd[k] = b.dataset.v; drawReady(); } break;
    case "rdgo": if (S.rd){ const r = S.rd, v = b.dataset.v, rec = readyRec();
      const o = rdOpts(r), plan = o.plan;
      S.pend = {w:r.w, m:r.m, v, plan, o:{limit:o.limit, back:o.back, ed:o.ed}, deferred:r.deferred || null, readiness:{sleep:r.sleep, stress:r.stress, energy:r.energy, pain:r.pain, rec, daysSince:r.days, sore:Object.assign({}, r.sore), quick:!!r.quick}};
      if (Object.keys(r.sore).length) saveRecov(r.sore);
      begin(false); } break;
    case "open": openSession(b.dataset.id); break;
    case "resume": closeSheet(); S.inW = true; if (S.rest && S.rest.beeped){ S.cur = S.rest.next; S.rest = null; S.D = null; } wakeOn(); render(); scrollTo(0, 0); break;
    case "pad": { if (!S.D) break; const f = b.dataset.f, e = exOf(S.D.k), isW = f === "w";
      openPad({title:isW ? (e.kind === "bw" ? "Додаткова вага, кг" : "Вага, кг") : (isTime(e) ? "Секунди" : "Повторення"), unit:isW ? "кг" : unitR(e), dec:isW, step:isW ? stepOf(S.D.k) : (isTime(e) ? 5 : 1), val:S.D[f],
        set:v => { if (!S.D) return; S.D[f] = v; const el = document.getElementById(isW ? "fw" : "fr"); if (el) el.textContent = fmt(v) || "—"; const pl = $("#plates"); if (pl) pl.textContent = plates(S.D.w, barOf(S.D.k)); }}); break; }
    case "padl": { const f = b.dataset.f, i = +b.dataset.i, x = w.ex[k][i], e = exOf(k), isW = f === "w";
      openPad({title:exOf(k).name + ", підхід " + (i + 1), unit:isW ? "кг" : unitR(e), dec:isW, step:isW ? stepOf(k) : (isTime(e) ? 5 : 1), val:x[f], set:v => { x[f] = v; scheduleSave(); keep(); }}); break; }
    case "padw": { const f = b.dataset.f, lab = {dur:"Тривалість, хв", avg:"Середній пульс", max:"Максимальний пульс", kcal:"Активні ккал"};
      openPad({title:lab[f], unit:"", dec:false, val:(w.watch || {})[f], set:v => { w.watch = w.watch || {}; w.watch[f] = v; scheduleSave(); keep(); }}); break; }
    case "padbw": { const wl = weightList(), lw = wl[wl.length - 1]; openPad({title:"Вага тіла сьогодні", unit:"кг", dec:true, step:.1, val:lw ? lw.v : null, set:v => saveWeightVal(v)}); break; }
    case "padk": padKey(b.dataset.v); break;
    case "padstep": if (S.pad){ const p = S.pad, v = Math.max(0, Math.round(((num(p.s) || 0) + (+b.dataset.d) * p.step) * 100) / 100); p.s = fmt(v); p.fresh = false; const el = $("#padv"); if (el) el.textContent = p.s; } break;
    case "padok": if (S.pad){ const p = S.pad, v = num(p.s); closeSheet(); p.set(v); } break;
    case "later": { closeSheet(); if (!moveLater(k)){ toast("Це вже остання вправа"); break; } const st = stepsOf(w), ni = st.findIndex(q => !w.ex[q.k][q.i].d);
      if (S.rest) S.rest.next = ni < 0 ? st.length : ni; else S.cur = null; S.D = null; render(); scrollTo(0, 0); toast("Перенесено в кінець: " + exOf(k).name); break; }
    case "sess": openSess(b.dataset.id); break;
    case "actadd": S.af = null; openActForm(); break;
    case "aft": if (S.af){ S.af.type = b.dataset.v; drawAct(); } break;
    case "afm": if (S.af){ S.af.min = Math.max(5, Math.min(300, S.af.min + +b.dataset.v)); drawAct(); } break;
    case "afmset": if (S.af){ S.af.min = +b.dataset.v; drawAct(); } break;
    case "afi": if (S.af){ S.af.int = +b.dataset.v; drawAct(); } break;
    case "afd": if (S.af){ S.af.day = +b.dataset.v; drawAct(); } break;
    case "afsave": saveAct(); break;
    case "actopen": openActView(b.dataset.id); break;
    case "actdel": { const id = b.dataset.id; confirmBox("Видалити активність? Вона зникне з історії і з розрахунку відновлення.", "Видалити активність", async () => { try { await S.db.doc("activities/" + id).delete(); S.acts = acts().filter(x => x.id !== id); S.rev++; closeSheet(); render(); toast("Активність видалено"); } catch(e){ toast("Не вдалося видалити. Спробуй ще раз."); } }); break; }
    case "volwk": S.volWk = b.dataset.v === "prev" ? "prev" : "cur"; { const y = scrollY; render(); scrollTo(0, y); } break;
    case "qrev": { const sx = S.sessions.find(x => x.id === b.dataset.id); if (sx) genQuick(sx); break; }
    case "ex": openEx(k); break;
    case "badge": openBadge(b.dataset.id); break;
    case "delsess": { const id = b.dataset.id; confirmBox("Видалити тренування? Повернути його не вийде.", "Видалити тренування", async () => { try { await S.db.doc("sessions/" + id).delete(); } catch(e){} S.sessions = S.sessions.filter(s => s.id !== id); S.rev++; if (S.work && S.work.id === id){ S.work = null; S.inW = false; clearBackup(); } render(); toast("Видалено"); }); break; }
    case "savevid": { const inp = document.getElementById("own-" + k), v = (inp && inp.value || "").trim();
      if (v && !/^https?:\/\//i.test(v)){ toast("Посилання має починатися з https://"); break; }
      const next = Object.assign({}, S.videos); if (v) next[k] = v; else delete next[k];
      if (await saveDoc("overrides/videos", next, v ? "Відео збережено" : "Повернула стандартний пошук")){ S.videos = next; openEx(k); } break; }
    case "saveweight": { const inp = $("#bw"), v = num(inp && inp.value); if (!v || v < 30 || v > 250){ toast("Вкажи вагу в кілограмах"); break; }
      const next = Object.assign({}, S.weight); next[todayKey()] = Math.round(v * 10) / 10;
      if (await saveDoc("metrics/weight", {e:next}, "Вагу записано")){ S.weight = next; S.rev++; keep(); } break; }
    case "goal": { const g = Math.max(1, Math.min(5, (S.settings.goal || 2) + (+b.dataset.d))); S.settings = Object.assign({}, S.settings, {goal:g}); S.rev++; keep(); saveDoc("settings/main", S.settings); break; }
    case "sound": S.settings = Object.assign({}, S.settings, {sound:!S.settings.sound}); keep(); saveDoc("settings/main", S.settings); break;
    /* workout */
    case "pause": await flushNow(); upsertLocal(w); S.inW = false; wakeOff(); render(); scrollTo(0, 0); break;
    case "wmode": S.wmode = b.dataset.v; try { localStorage.setItem("tr2-wmode", S.wmode); } catch(e){} S.cur = null; S.D = null; render(); scrollTo(0, 0); break;
    case "stp": { if (!S.D) break; const d = +b.dataset.d, e = exOf(S.D.k);
      if (b.dataset.f === "w"){ S.D.w = Math.max(0, Math.round(((S.D.w || 0) + d * stepOf(S.D.k)) * 100) / 100); $("#fw").textContent = fmt(S.D.w) || "—"; const pl = $("#plates"); if (pl) pl.textContent = plates(S.D.w, barOf(S.D.k)); }
      else { S.D.r = Math.max(0, (S.D.r || 0) + d * (isTime(e) ? 5 : 1)); $("#fr").textContent = fmt(S.D.r) || "—"; }
      buzz(8); break; }
    case "done": doneStep(); break;
    case "feel": { const a = S.askFeel; if (a && w && w.ex[a.k] && w.ex[a.k][a.i]){ w.ex[a.k][a.i].f = +b.dataset.v; propose(a.k, a.i, +b.dataset.v); restFeel(+b.dataset.v); S.D = null; scheduleSave(); const q = +b.dataset.v === 3 ? quip("hard", w.id + a.k + a.i) : +b.dataset.v === 1 ? quip("easy", w.id + a.k + a.i) : ""; if (q && hash(w.id + a.k + a.i) % 2){ if (S.rest) S.restSay = sayLine(q); else toast(q); } } S.askFeel = null; const fbEl = b.closest(".feelbar"); if (S.rest || S.prop || S.restSay || S.wmode === "focus") render(); else if (fbEl) fbEl.remove(); buzz(10); break; }
    case "warm": w.warm = true; scheduleSave(); render(); scrollTo(0, 0); break;
    case "more": openMore(k); break;
    case "swap": openSwap(k); break;
    case "addex": openPick("add", null); break;
    case "pickg": if (S.pick){ S.pick.g = b.dataset.g; drawPick(); } break;
    case "pick": applyPick(k); break;
    case "testflag": if (w.test) delete w.test; else w.test = true; scheduleSave(); keep(); break;
    case "nav": { const st = stepsOf(w); S.cur = Math.max(0, Math.min(st.length - 1, (S.cur || 0) + (+b.dataset.d))); S.rest = null; S.D = null; render(); break; }
    case "goto": S.cur = +b.dataset.i; S.rest = null; S.D = null; render(); break;
    case "skiprest": if (S.rest){ if (w && S.inW && S.wmode === "focus" && w.status !== "done"){ S.cur = S.rest.next; S.D = null; } S.rest = null; render(); } break;
    case "t30": if (S.rest){ const d = (+b.dataset.d) * 1000; S.rest.end = Math.max(Date.now() + 1000, Math.max(S.rest.end, Date.now()) + d); S.rest.total = Math.max(S.rest.total + d / 1000, Math.ceil((S.rest.end - Date.now()) / 1000)); S.rest.beeped = false; tickRest(); renderDock(); } break;
    case "addset": { closeSheet(); const arr = w.ex[k], ls = arr[arr.length - 1]; arr.push({w:ls ? ls.w : null, r:null, d:false}); scheduleSave(); S.D = null; keep(); toast("Додала підхід. Він останній у цій вправі"); break; }
    case "delset": closeSheet(); if (w.ex[k].length > 1 && !w.ex[k][w.ex[k].length - 1].d){ w.ex[k].pop(); scheduleSave(); S.cur = null; S.D = null; keep(); toast("Прибрала один підхід"); } break;
    case "skipex": closeSheet(); confirmBox("Пропустити решту підходів? Незроблені підходи цієї вправи сьогодні не рахуються.", "Пропустити вправу", () => { w.ex[k] = w.ex[k].filter(x => x.d); if (!w.ex[k].length) delete w.ex[k]; S.cur = null; S.D = null; S.rest = null; scheduleSave(); render(); }); break;
    case "tofinish": closeSheet(); S.cur = stepsOf(w).length; S.rest = null; S.D = null; render(); scrollTo(0, 0); break;
    case "backsets": S.cur = null; S.D = null; render(); scrollTo(0, 0); break;
    case "tick": { const i = +b.dataset.i, x = w.ex[k][i], e = exOf(k), row = b.closest(".set");
      x.d = !x.d; if (x.d && x.r == null) x.r = x.t || presc(e, w.m).max;
      const pr = x.d && checkPR(k, x); scheduleSave();
      row.classList.toggle("done", x.d); b.setAttribute("aria-pressed", x.d); const rc = row.querySelector('[data-act="padl"][data-f="r"]'); if (rc){ rc.textContent = fmt(x.r); rc.classList.remove("ph"); }
      if (x.d && !RM){ b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
      updateProgress(); buzz(30);
      if (pr){ toast("Новий рекорд: " + e.name + "!", true); confetti(); }
      else if (x.d && w.status === "active"){ const st = stepsOf(w), s = st.find(q => q.k === k && q.i === i); if (s && s.last){ startRest(s.rest, 0); renderDock(); } else if (s){ const nx = st[st.indexOf(s) + 1]; if (nx) toast("Далі без паузи: " + exOf(nx.k).name); } }
      break; }
    case "finish": { const any = Object.values(w.ex).some(a => a.some(x => x.d)); if (!any) confirmBox("Завершити без жодного підходу? Тренування збережеться порожнім.", "Завершити тренування", () => closeWork(true)); else closeWork(true); break; }
    case "close": closeWork(false); break;
    case "del": confirmBox("Видалити тренування? Повернути його не вийде.", "Видалити тренування", async () => { const id = w.id; clearTimeout(saveTimer); dirty = false; try { await S.db.doc("sessions/" + id).delete(); } catch(e){} S.sessions = S.sessions.filter(s => s.id !== id); S.rev++; clearBackup(); S.work = null; S.inW = false; S.rest = null; wakeOff(); render(); toast("Видалено"); }); break;
  }
});

/* =================== СВОЇ ТРЕНУВАННЯ, НАВЧАННЯ НА ВИБОРІ І ПЛАН НА ТИЖДЕНЬ ===================
   Своє тренування живе в overrides/own як {n:назва, m:режим, it:[{k, s?, w?, at?}], sv:збережене, g:що пропонував журнал}. s і w є лише тоді, коли людина їх змінила.
   План на тиждень: overrides/week {rep, tpl, wk:{понеділок:{d}}}, де d — дні 0–6: {w} тренування, {mg} лише м'язи, {x:1} відпочинок, sk — пропущено.
   Вподобання окремо не зберігаємо: пропозиція щоразу виводиться з історії. */
const gg = (m, f) => GIRL ? f : m, isSelf = () => (S.profile || {}).way === "self", isOwn = w => /^o-/.test(w || "");
const MGO = {legs:"ноги", chest:"груди", back:"спину", shoulders:"плечі", arms:"руки", abs:"прес"}, MGG = {legs:"Ніг", chest:"Грудей", back:"Спини"};
const DN = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"], DA = ["понеділок", "вівторок", "середу", "четвер", "п'ятницю", "суботу", "неділю"], DI = ["У понеділок", "У вівторок", "У середу", "У четвер", "У п'ятницю", "У суботу", "У неділю"];
const nEx = n => n + " " + plural(n, "вправа", "вправи", "вправ"), nTr = n => n + " " + plural(n, "тренування", "тренування", "тренувань"), nTimes = n => n + " " + plural(n, "раз", "рази", "разів");
const allowed = k => { const e = ((P() || {}).exercises || {})[k]; return !!e && !e.off; };
/* головна група м'язів: прес і руки лише тоді, коли більше нічого немає */
function domOf(l){ const c = {}; l.forEach(([k, n]) => { const g = mgOf(k); if (MG[g]) c[g] = (c[g] || 0) + n; }); const ks = Object.keys(c).sort((a, b) => c[b] - c[a]); return ks.find(g => g !== "abs" && g !== "arms") || ks[0] || "legs"; }
function autoName(ks){ const c = {}; ks.forEach(k => { const g = mgOf(k); if (MG[g] && g !== "abs") c[g] = (c[g] || 0) + 1; }); const t = Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 2); return !t.length ? (ks.length ? MG.abs : "Своє тренування") : MG[t[0]] + (t[1] ? " й " + MG[t[1]].toLowerCase() : ""); }
let _rest = null;
function restOf(k, i){
  if (!_rest){ _rest = {}; [window.ZT_LIB && window.ZT_LIB.workouts, window.ZT_LIB && window.ZT_LIB.girl, (P() || {}).workouts].forEach(W => { for (const w in (W || {})) W[w].blocks.forEach((b, bi) => b.items.forEach(it => (typeof it === "string" ? [it] : it.pool).forEach(q => { if (b.restSec && (bi || !_rest[q])) _rest[q] = b.restSec; }))); }); }
  const r = _rest[k] || {S:90, V:60}, big = r.S > 105; return big ? {S:i ? 150 : 180, V:i ? 105 : 120} : {S:r.S, V:GIRL && r.V > 60 ? r.V - 15 : r.V};
}
const ownN = (x, m) => x.s || nSets(x.k, m, ((P() || {}).setsBy || {})[x.k]);
const ownPlain = (x, m) => { const sc = schemeOf(x.k, m); return !!(sc && x.s && x.s !== sc.sets.length); };
const ownUnits = (it, m) => it.map((x, i) => ({k:x.k, n:ownN(x, m), rest:restOf(x.k, i)[m] || 90}));
const ownMin = (it, m) => it.length ? unitsMin(ownUnits(it, m)) : 0;
const ownTxt = (x, m) => { const e = exOf(x.k); return ownPlain(x, m) || !schemeOf(x.k, m) ? ownN(x, m) + " × " + rng(presc(e, m)) + (isTime(e) ? " с" : "") + (e.perSide ? " / бік" : "") : presTxt(e, m); };
/* своя вага діє, доки вправу не зроблено; далі рахує журнал */
const ownKg = x => x.w && !(lastUse(x.k) > (x.at || 0)) ? x.w : null;
const kgOf = (x, m) => { if (!hasW(exOf(x.k))) return null; const o = ownKg(x); if (o) return o; const g = suggest(x.k, m); return g.weight || null; };
const kgTxt = (x, m) => { const w = kgOf(x, m); return w ? fmt(w) + " кг" : exOf(x.k).kind === "weight" ? "вагу підбереш" : "власна вага"; };
function ownWK(w){
  if (S._owRev !== S.rev){ S._ow = {}; S._owRev = S.rev; } if (S._ow[w]) return S._ow[w];
  const d = (S.own || {})[w], G = (P() || {}).groups || {}; let o;
  if (!d){ const s = S.sessions.find(x => x.w === w); o = {name:(s && s.title) || "Своє тренування", own:1, accent:s ? domOf(orderKeys(s).map(k => [k, s.ex[k].length])) : null, blocks:[]}; }
  else { const it = d.it.filter(x => ((P() || {}).exercises || {})[x.k]), core = Math.max(3, Math.ceil(it.length * .6)); o = {name:d.n, own:1, accent:domOf(it.map(x => [x.k, x.s || 3])), it, blocks:it.map((x, i) => ({type:G[exOf(x.k).grp] || "Вправа", core:i < core, items:[x.k], restSec:restOf(x.k, i)}))}; }
  return S._ow[w] = o;
}
const ownResolve = w => { const o = ownWK(w); return o.blocks.map((b, i) => { const x = o.it[i]; return {type:b.type, core:b.core, own:1, items:[x.k], sets:x.s ? {[x.k]:x.s} : ((P() || {}).setsBy || {})[x.k] ? {[x.k]:P().setsBy[x.k]} : {}, light:{}, restSec:b.restSec}; }); };
const ownItem = (w, k) => { const d = isOwn(w) && (S.own || {})[w]; return d ? d.it.find(x => x.k === k) : null; };
const flipM = m => m === "S" ? "V" : "S";
const modeFor = acc => { const s = done().find(s => WK(s.w).accent === acc); return s ? flipM(s.m) : "V"; };
const modeOf = w => { const s = done().find(s => s.w === w); if (s) return flipM(s.m); if (isOwn(w)) return ((S.own || {})[w] || {}).m || "V"; const q = queue().find(q => q.w === w); return q ? q.m : "V"; };
async function ownPut(d, id){
  const o = Object.assign({}, S.own), used = {}; S.sessions.forEach(s => { used[s.w] = 1; }); JSON.stringify(S.week || {}).replace(/"(o-[\w]+)"/g, (m, x) => { used[x] = 1; return m; });
  for (const k in o) if (!o[k].sv && !used[k] && k !== id && Date.now() - (o[k].at || 0) > 14 * DAY) delete o[k];
  id = id || "o-" + Date.now().toString(36) + Math.floor(Math.random() * 36).toString(36); o[id] = Object.assign({}, d, {at:Date.now()}); S.own = o; S.rev++;
  return await saveDoc("overrides/own", {defs:o}) ? id : null;
}
const savedOwn = () => Object.keys(S.own || {}).filter(k => S.own[k].sv).sort((a, b) => S.own[b].at - S.own[a].at);

/* ---------- що людина любить: вчимося з історії ---------- */
const didOf = s => orderKeys(s).filter(k => (s.ex[k] || []).some(x => x.d));
const hist = () => memo("ohist", () => done().slice(0, 40).filter(s => Date.now() - s.startedAt < 150 * DAY).map(s => { const ks = didOf(s); return {t:s.startedAt, ks, a:domOf(ks.map(k => [k, s.ex[k].filter(x => x.d).length]))}; }).filter(h => h.ks.length).reverse());
function guessOwn(h, o){
  o = o || {}; const now = o.now || Date.now(), cl = {}; h.forEach((s, i) => { (cl[s.a] = cl[s.a] || []).push(i); });
  let a = o.only; if (!a){ const rc = o.now ? {} : recovery(), l = Object.keys(cl).sort((x, y) => h[cl[x][cl[x].length - 1]].t - h[cl[y][cl[y].length - 1]].t), fr = l.filter(g => !(o.avoid || {})[g] && !(rc[g] && rc[g].pct < 55)), c = fr.length ? fr : l; if (!c.length) return null; a = c[(o.skip || 0) % c.length]; }
  const ii = cl[a]; if (!ii) return null; const sc = {}, ps = {}, nn = {}, pr = S.prefs || {};
  ii.forEach((i, j) => h[i].ks.forEach((k, p) => { if (!allowed(k) || pr[k] === -2) return; const d = Math.pow(.8, ii.length - 1 - j); sc[k] = (sc[k] || 0) + d * (pr[k] === 1 ? 1.3 : 1); nn[k] = (nn[k] || 0) + 1; (ps[k] = ps[k] || []).push(p / h[i].ks.length); }));
  const last4 = ii.slice(-4).map(i => h[i].ks.length).sort((x, y) => x - y), len = Math.max(1, last4[Math.floor(last4.length / 2)]), av = k => ps[k].reduce((x, y) => x + y, 0) / ps[k].length, why = {};
  let ks = Object.keys(sc).sort((x, y) => sc[y] - sc[x]).slice(0, len).sort((x, y) => av(x) - av(y));
  ks.forEach(k => { why[k] = ii.length < 2 ? "було минулого разу" : nn[k] === ii.length ? "є щоразу, коли робиш " + MGO[a] : "було " + nTimes(nn[k]) + " із " + ii.length; });
  if (o.alt){ const L = P().exercises; ks = ks.map((k, i) => { if (i % 2 === 0 && ks.length > 1) return k; const c = Object.keys(L).filter(x => allowed(x) && L[x].grp === L[k].grp && !ks.includes(x) && !nn[x] && pr[x] !== -2).sort((x, y) => rankOf(y) - rankOf(x))[0]; if (!c || why[c]) return k; why[c] = "нове, замість «" + L[k].name + "»"; return c; }); }
  if (o.short && ks.length > 3) ks = ks.slice(0, Math.max(3, ks.length - 2));
  return ks.length ? {a, ks, why, ago:Math.max(0, daysAgo(h[ii[ii.length - 1]].t))} : null;
}
/* перевірка чесна: кожне з трьох останніх тренувань вгадуємо лише за тим, що було до нього */
const knowOwn = () => memo("oknow", () => { const h = hist(); let hit = 0, all = 0, n = 0; for (let i = Math.max(1, h.length - 3); i < h.length; i++){ const g = guessOwn(h.slice(0, i), {only:h[i].a, now:h[i].t}); if (!g) continue; n++; h[i].ks.forEach(k => { all++; if (g.ks.includes(k)) hit++; }); } return {hit, all, n, pct:all ? Math.round(hit / all * 100) : 0}; });
function withEx(k, has){ const c = {}; hist().forEach(h => { if (h.ks.includes(k)) h.ks.forEach(x => { if (x !== k && !has.includes(x) && allowed(x) && (S.prefs || {})[x] !== -2) c[x] = (c[x] || 0) + 1; }); }); return Object.keys(c).filter(x => c[x] > 1).sort((a, b) => c[b] - c[a]).slice(0, 2).map(x => [x, c[x]]); }
function gapOwn(has){
  const h = hist(); if (h.length < 4) return null; let b = null, r = recovery(); const mg = {}; has.forEach(k => { mg[mgOf(k)] = 1; });
  for (const g in MGG){ if (mg[g] || (r[g] && r[g].pct < 85)) continue; const l = h.slice().reverse().find(s => s.ks.some(k => mgOf(k) === g)), d = l ? daysAgo(l.t) : 999; if (d >= 12 && (!b || d > b.d)) b = {g, d}; }
  if (!b) return null; const L = P().exercises, k = Object.keys(L).filter(x => allowed(x) && mgOf(x) === b.g && !/^(calves|grip)$/.test(L[x].grp) && (S.prefs || {})[x] !== -2).sort((x, y) => (habit()[y] || {n:0}).n - (habit()[x] || {n:0}).n || (MAINS_(b.g).includes(y) ? 1 : 0) - (MAINS_(b.g).includes(x) ? 1 : 0))[0]; return k ? Object.assign(b, {k}) : null;
}
const MAINS_ = g => ({legs:["legpress", "goblet", "squat", "smithsquat"], chest:["chestpress", "bench", "dbbench", "pushup"], back:["latpd", "row", "closelat"], shoulders:["dbpress", "lateral"], arms:["curl", "pushdown"], abs:["crunch", "plank"]})[g] || [];
/* добір вправ на групу м'язів, коли історії ще мало: по одній з різних слотів програми */
function fillFor(g){
  const own = guessOwn(hist(), {only:g}); if (own && hist().filter(h => h.a === g).length >= 2) return own.ks;
  const L = P().exercises, out = [], ok = x => allowed(x) && !out.includes(x) && (S.prefs || {})[x] !== -2, best = l => l.filter(ok).sort((x, y) => (MAINS_(g).includes(y) ? 1 : 0) - (MAINS_(g).includes(x) ? 1 : 0) || rankOf(y) - rankOf(x))[0], N = g === "abs" ? 4 : 5;
  Object.keys(P().workouts).sort((a, b) => (WK(b).accent === g ? 1 : 0) - (WK(a).accent === g ? 1 : 0)).forEach(w => WK(w).blocks.forEach(b => b.items.forEach(it => { const pool = typeof it === "string" ? [it] : it.pool; if (out.length < N && mgOf(pool[0]) === g){ const k = best(pool); if (k) out.push(k); } })));
  while (out.length < N){ const cnt = x => out.filter(y => L[y].grp === L[x].grp).length, k = Object.keys(L).filter(x => ok(x) && mgOf(x) === g).sort((x, y) => cnt(x) - cnt(y) || rankOf(y) - rankOf(x))[0]; if (!k) break; out.push(k); }
  if (g !== "abs" && out.length){ const k = best(Object.keys(L).filter(x => L[x].grp === "abs")); if (k) out.push(k); } return out;
}

/* ---------- конструктор ---------- */
/* спершу головні вправи, далі ті, що є в програмах, далі решта */
let _pop = null; const pop = k => { if (!_pop){ _pop = {}; const W = window.ZT_LIB && window.ZT_LIB.workouts || P().workouts; for (const w in W) W[w].blocks.forEach((b, i) => b.items.forEach(it => (typeof it === "string" ? [it] : it.pool).forEach((q, j) => { _pop[q] = Math.max(_pop[q] || 0, 20 - i - j); }))); ["chest", "back", "legs", "shoulders", "arms"].forEach(g => MAINS_(g).forEach((q, j) => { _pop[q] = 60 - j; })); } return _pop[k] || 0; };
const GORD = ["chest", "back", "quads", "hams", "delts", "biceps", "triceps", "abs", "calves", "grip"];
const cpSave = () => { try { if (S.cp && S.cp.it.length) localStorage.setItem("tr2-cp", JSON.stringify(S.cp)); else localStorage.removeItem("tr2-cp"); } catch(e){} };
const cpLoad = () => { if (!S.cp){ try { const c = JSON.parse(localStorage.getItem("tr2-cp") || "null"); if (c && Array.isArray(c.it) && c.it.every(x => exOf(x.k).name !== x.k)) S.cp = c; } catch(e){} } if (!S.cp) S.cp = {it:[], n:"", m:null, now:1}; return S.cp; };
const cpM = () => S.cp.m || (S.cp.it.length ? modeFor(domOf(S.cp.it.map(x => [x.k, x.s || 3]))) : "V");
const cpName = () => S.cp.n || autoName(S.cp.it.map(x => x.k));
function openBuild(c, g){ S.cp = Object.assign({it:[], n:"", m:null}, c); S.bq = {g:g || null, q:"", hide:{}}; cpSave(); closeSheet(); if (S.view === "build") render(); else location.hash = "#build"; scrollTo(0, 0); }
const itemsOf = (w, m) => isOwn(w) && (S.own || {})[w] ? S.own[w].it.map(x => Object.assign({}, x)) : planUnits(w, m, "full").us.map(u => u.n === nSets(u.k, m) ? {k:u.k} : {k:u.k, s:u.n});
const itemsOfSess = s => didOf(s).filter(allowed).map(k => { const n = s.ex[k].filter(x => x.d).length; return n === nSets(k, s.m) || n < 2 ? {k} : {k, s:Math.min(6, n)}; });
const BG = ["_", "quads", "hams", "calves", "chest", "back", "delts", "biceps", "triceps", "grip", "abs"];
const bgPos = (i, v) => `background-image:url(${TP}_g.webp);background-position:${i * 10}% ${v * 100}%`;
const bodyG = (v, on, fl) => `<span class="bdg" style="${bgPos(0, v)}">${BG.slice(1).filter(g => on[g] || fl === g).map(g => `<i class="${fl === g && !on[g] ? "fl" : ""}" style="${bgPos(BG.indexOf(g), v)};opacity:${fl === g ? 1 : Math.min(1, .45 + on[g] * .07)}"></i>`).join("")}</span>`;
let gcv = null; function gLoad(){ if (gcv !== null) return; gcv = 0; const im = new Image(); im.onload = () => { try { const c = document.createElement("canvas"); c.width = 3300; c.height = 1120; const x = c.getContext("2d", {willReadFrequently:true}); x.drawImage(im, 0, 0); x.getImageData(0, 0, 1, 1); gcv = x; } catch(e){} }; im.src = TP + "_g.webp"; }
function gHit(v, x, y){ if (!gcv) return null; let b = null, bs = 1500; for (let i = 1; i < BG.length; i++){ const a = gcv.getImageData(i * 300 + Math.max(0, x - 4), v * 560 + Math.max(0, y - 4), 9, 9).data; let s = 0; for (let j = 3; j < a.length; j += 4) s += a[j]; if (s > bs){ bs = s; b = BG[i]; } } return b; }
const bOn = () => { const m = cpM(), o = {}; S.cp.it.forEach(x => { const g = exOf(x.k).grp; o[g] = (o[g] || 0) + ownN(x, m); }); return o; };
const bRow = (k, sub, m) => { const on = S.cp.it.some(x => x.k === k), e = exOf(k); return `<div class="brow"><button type="button" class="bth" data-act="ex" data-k="${esc(k)}" aria-label="Техніка: ${esc(e.name)}">${thumb(k)}</button><button type="button" class="bnm" data-act="ex" data-k="${esc(k)}"><b>${esc(e.name)}</b><span>${sub}</span></button><button type="button" class="badd${on ? " on" : ""}" data-act="badd" data-k="${esc(k)}" aria-pressed="${on}" aria-label="${esc(e.name)}">${on ? "✓" : "+"}</button></div>`; };
function bList(){
  const L = P().exercises, H = habit(), q = S.bq.q.trim().toLowerCase(), m = cpM(), pr = S.prefs || {}, n = k => (H[k] || {}).n || 0, f = k => (!S.bq.g || L[k].grp === S.bq.g) && (!q || L[k].name.toLowerCase().includes(q));
  const ks = Object.keys(L).filter(k => !L[k].off && f(k)).sort((a, b) => (pr[a] === -2) - (pr[b] === -2) || n(b) - n(a) || pop(b) - pop(a)), off = Object.keys(L).filter(k => L[k].off && f(k));
  return (ks.length ? ks.map(k => bRow(k, esc(ownTxt({k}, m)) + " · " + esc(kgTxt({k}, m)) + (n(k) ? ` · робила ${nTimes(n(k))}` : ""))).join("") : `<p class="muted" style="padding:14px 0">Нічого не знайшов. Спробуй інше слово або групу.</p>`) + (off.length ? `<p class="tiny muted" style="padding:12px 0">Ще ${nEx(off.length)} приховано через твою анкету: складні для початку або навантажують те, що ти просила берегти.</p>` : "");
}
function bTips(){
  const it = S.cp.it, has = it.map(x => x.k), l = has[has.length - 1], w = l && hist().length >= 3 ? withEx(l, has) : [], g = it.length && !S.bq.hide.gap ? gapOwn(has) : null;
  return (w.length ? `<div class="btip k"><p>Разом із «${esc(exOf(l).name)}» ти зазвичай береш:</p>${w.map(([k, n]) => bRow(k, nTimes(n) + " разом")).join("")}</div>` : "") + (g ? `<div class="btip"><p>${MGG[g.g]} не було ${g.d > 150 ? "давно" : nDays(g.d)}. Додати одну вправу?</p><div class="row"><button class="btn sm" type="button" data-act="badd" data-k="${esc(g.k)}">+ ${esc(exOf(g.k).name)}</button><button class="lnk" type="button" data-act="bhide">Не треба</button></div></div>` : "");
}
const bTray = () => { const it = S.cp.it, m = cpM(); return `<div><b>${it.length ? nEx(it.length) + " · ≈ " + ownMin(it, m) + " хв" : "Поки порожньо"}</b><span>${it.length ? esc(cpName()) : "Додай першу вправу кнопкою «+»"}</span></div><button class="btn primary" type="button" data-act="brev"${it.length ? "" : " disabled"}>Переглянути</button>`; };
const bBodies = () => { const on = bOn(); return [0, 1].map(v => `<button type="button" data-act="bbody" data-v="${v}" aria-label="${v ? "Тіло ззаду" : "Тіло спереду"}. Торкнись м'яза, щоб побачити вправи">${bodyG(v, on, S.bq.g)}</button>`).join(""); };
function viewBuild(){
  const c = cpLoad(), G = P().groups || {}, d = done()[0]; S.bq = S.bq || {g:null, q:"", hide:{}}; gLoad();
  return `<section class="bld span2"><div class="bhd"><button class="ib" type="button" data-act="bback" aria-label="Назад">‹</button><h2>${c.day ? "Тренування на " + dayTxt(c.day) : "Складаємо тренування"}</h2></div>
    <div class="btwo" id="bTwo">${bBodies()}</div>
    <div id="bQuick">${!c.it.length && d ? `<div class="grid2"><button class="btn" type="button" data-act="blast">Повторити минуле</button><button class="btn" type="button" data-act="bguess">Запропонуй мені</button></div>` : ""}</div>
    <div class="chips" id="bChips"><button type="button" data-act="bgrp" data-v="" aria-pressed="${!S.bq.g}">Усі</button>${GORD.filter(g => G[g]).map(g => `<button type="button" data-act="bgrp" data-v="${g}" aria-pressed="${S.bq.g === g}">${esc(G[g])}</button>`).join("")}</div>
    <div id="bTips">${bTips()}</div>
    <input class="bsr" id="bq" data-in="bq" type="search" autocomplete="off" placeholder="Пошук вправи" aria-label="Пошук вправи" value="${esc(S.bq.q)}">
    <div id="bLs">${bList()}</div></section><div class="btray" id="bTray">${bTray()}</div>`;
}
/* оновлюємо лише те, що змінилось, щоб список не стрибав */
function bSync(list){
  if (!$("#bTwo")) return; cpSave(); $("#bTwo").innerHTML = bBodies(); $("#bTips").innerHTML = bTips(); $("#bTray").innerHTML = bTray(); if (S.cp.it.length) $("#bQuick").innerHTML = "";
  document.querySelectorAll("#bChips button").forEach(b => b.setAttribute("aria-pressed", (b.dataset.v || null) === S.bq.g)); if (list){ $("#bLs").innerHTML = bList(); return; }
  document.querySelectorAll("#bLs .badd").forEach(b => { const on = S.cp.it.some(x => x.k === b.dataset.k); if (on !== b.classList.contains("on")){ b.classList.toggle("on", on); b.textContent = on ? "✓" : "+"; b.setAttribute("aria-pressed", on); } });
}
function drawRev(){
  const c = S.cp, m = cpM(), it = c.it; if (!it.length){ closeSheet(); return; } const y = $("#sheet .brv") ? $("#sheet .sheet").scrollTop : 0, nm = $("#bnm"); if (nm) c.n = nm.value.trim() === autoName(it.map(x => x.k)) ? "" : nm.value.trim().slice(0, 40);
  openSheet(`<div class="brv m${m}"><div><h3>${esc(cpName())}</h3><p class="small muted">≈ ${ownMin(it, m)} хв, ${ownUnits(it, m).reduce((a, u) => a + u.n, 0)} підх. Порядок, підходи й вагу можна змінити.</p></div>
    <div class="seg two">${["S", "V"].map(q => `<button type="button" data-act="bmode" data-v="${q}" aria-pressed="${m === q}">${esc(MODE(q).short)}</button>`).join("")}</div>
    ${it.map((x, i) => { const e = exOf(x.k), w = kgOf(x, m); return `<div class="bit"><div class="bih">${thumb(x.k)}<b>${esc(e.name)}</b><span><button class="ib" type="button" data-act="bup" data-i="${i}" aria-label="Вище: ${esc(e.name)}"${i ? "" : " disabled"}>↑</button><button class="ib" type="button" data-act="bdel" data-i="${i}" aria-label="Прибрати: ${esc(e.name)}">✕</button></span></div>
      <div class="bst${w ? "" : " one"}"><div><button type="button" data-act="bset" data-i="${i}" data-v="-1" aria-label="Менше підходів">−</button><span>${esc(ownTxt(x, m))}</span><button type="button" data-act="bset" data-i="${i}" data-v="1" aria-label="Більше підходів">+</button></div>${w ? `<div><button type="button" data-act="bkg" data-i="${i}" data-v="-1" aria-label="Менша вага">−</button><button type="button" class="bv" data-act="bkgp" data-i="${i}">${fmt(w)} кг</button><button type="button" data-act="bkg" data-i="${i}" data-v="1" aria-label="Більша вага">+</button></div>` : ""}</div></div>`; }).join("")}
    <div class="field"><label for="bnm">Назва</label><div class="inl"><input id="bnm" type="text" maxlength="40" value="${esc(cpName())}"><button class="btn sm" type="button" data-act="bsave">У мої тренування</button></div></div>
    ${c.day ? `<button class="btn primary big" type="button" data-act="bday">Зберегти в план на ${dayTxt(c.day)}</button>${!c.day.off && c.day.i === tdi() ? `<button class="btn" type="button" data-act="bgo">Почати зараз</button>` : ""}` : c.now ? `<button class="btn primary big" type="button" data-act="bgo">Почати тренування</button><button class="btn" type="button" data-act="bplan">Зберегти в план</button>` : `<button class="btn primary big" type="button" data-act="bplan">Зберегти в план</button><button class="btn" type="button" data-act="bgo">Почати зараз</button>`}</div>`);
  const s = $("#sheet .sheet"); if (s) s.scrollTop = y;
}
const bNm = () => { const e = $("#bnm"), a = autoName(S.cp.it.map(x => x.k)); if (e) S.cp.n = !e.value.trim() || e.value.trim() === a ? "" : e.value.trim().slice(0, 40); return S.cp.n || a; };
const cpDef = () => { const d = {n:bNm(), m:cpM(), it:S.cp.it.map(x => Object.assign({}, x))}; if (S.cp.g) d.g = S.cp.g; return d; };
/* якщо нічого не змінено, беремо те саме тренування, щоб журнал бачив у ньому одне й те саме */
async function cpCommit(){ const d = cpDef(), sg = q => JSON.stringify([q.n, q.it.map(x => [x.k, x.s || 0, x.w || 0])]), same = Object.keys(S.own || {}).find(k => sg(S.own[k]) === sg(d)); return same || await ownPut(d); }
const cpClear = () => { S.cp = null; cpSave(); };
function openReady(w, m){ S.pd = pauseDays(); const td = (S.recov || {})[todayKey()] || {}, sore = {}; for (const g in td) if (td[g]) sore[g] = td[g]; S.rd = {w, m, sleep:null, stress:null, energy:null, pain:null, sore, days:S.pd, limit:S.settings.limit || 0}; drawReady(); }

/* ---------- тиждень ---------- */
const mon = off => dayAdd(weekStart(Date.now()), off * 7), tdi = () => (new Date().getDay() + 6) % 7, goalN = () => Math.max(1, S.settings.goal || 2);
const dayTxt = d => DA[d.i] + (d.off ? ", " + new Date(dayAdd(mon(d.off), d.i)).toLocaleDateString("uk-UA", {day:"numeric", month:"long"}) : "");
function weekRaw(off){ const W = S.week || {}, r = (W.wk || {})[dkey(mon(off))], src = r ? r.d : off >= 0 && W.rep !== false ? W.tpl : null, o = []; for (let i = 0; i < 7; i++) o.push(src && src[i] ? Object.assign({}, src[i]) : null); return o; }
/* ch — що змінилося: лише це переходить у щотижневий зразок */
async function weekPut(off, d, ch, extra){
  const W = Object.assign({}, S.week), wk = Object.assign({}, W.wk), pack = a => { const o = {}; a.forEach((x, i) => { if (x) o[i] = x; }); return o; }; if (d){ wk[dkey(mon(off))] = {d:pack(d)}; if (ch && W.rep !== false){ const t = Object.assign({}, W.tpl); for (const i in ch){ if (ch[i]) t[i] = ch[i]; else delete t[i]; } W.tpl = t; } }
  const lim = dkey(dayAdd(mon(0), -35)); for (const k in wk) if (k < lim) delete wk[k]; W.wk = wk; Object.assign(W, extra); S.week = W; S.rev++; return saveDoc("overrides/week", W);
}
const known = e => e && (e.x || e.mg || (isOwn(e.w) ? (S.own || {})[e.w] : (P().workouts || {})[e.w]));
const nameE = e => e.mg ? MG[e.mg] : wkName(e.w), accE = e => e.mg || WK(e.w).accent;
function prefDays(n){ const c = [0, 0, 0, 0, 0, 0, 0], l = done().slice(0, 12); l.forEach(s => { c[(new Date(s.startedAt).getDay() + 6) % 7]++; }); if (l.length >= 6){ const t = c.map((x, i) => [x, i]).filter(x => x[0] > 1).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]); if (t.length === n) return t.sort((a, b) => a - b); } return ({1:[2], 2:[0, 3], 3:[0, 2, 4], 4:[0, 1, 3, 4]})[Math.min(4, n)]; }
/* сім днів: зроблене, заплановане людиною і те, що ставить журнал із черги */
function cells(off){ return memo("wk" + off, () => {
  const raw = weekRaw(off), t0 = dayAdd(Date.now(), 0), D = done(), out = raw.map((e, i) => {
    const t = dayAdd(mon(off), i), s = D.find(x => dayAdd(x.startedAt, 0) === t); if (s) return {i, t, done:1, s, w:s.w, name:wkName(s.w), a:WK(s.w).accent};
    if (!known(e)) return null; if (e.x) return {i, t, rest:1}; const late = t < t0;
    return {i, t, e, w:e.w, mg:e.mg, name:nameE(e), a:accE(e), sk:e.sk, late, miss:late && !e.sk && t + DAY > (e.at || 0) && !D.some(x => x.startedAt > t && (e.mg ? WK(x.w).accent === e.mg : x.w === e.w))}; });
  if (isSelf()) return out;
  const c0 = off ? cells(0).filter(x => x && x.auto).length : 0, from = off ? 0 : tdi(), busy = out.filter(x => x && !x.rest && (x.done || !x.late)).length; let need = goalN() - busy; const pick = [], free = i => i >= from && !out[i] && !pick.includes(i);
  prefDays(goalN()).forEach(i => { if (need > 0 && free(i)){ pick.push(i); need--; } });
  while (need > 0){ const occ = out.map((x, i) => x && !x.rest && (x.done || !x.late) ? i : -1).filter(i => i >= 0).concat(pick), c = [0, 1, 2, 3, 4, 5, 6].filter(free).map(i => [i, Math.min.apply(null, occ.map(j => Math.abs(i - j)).concat(9))]).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]; if (!c) break; pick.push(c[0]); need--; }
  const plan = out.filter(x => x && x.e && !x.late).map(x => x.w), pa = {}, q0 = queue().filter(x => !plan.includes(x.w)); out.forEach(x => { if (x && x.e && !x.late && x.a) pa[x.a] = 1; }); const q = q0.filter(x => !pa[WK(x.w).accent]).concat(q0.filter(x => pa[WK(x.w).accent])); pick.sort((a, b) => a - b).forEach((i, j) => { const n = q.length ? q[(c0 + j) % q.length] : null; if (n) out[i] = {i, t:dayAdd(mon(off), i), auto:1, w:n.w, name:wkName(n.w), a:WK(n.w).accent}; });
  return out; }); }
const todayCell = () => { const c = cells(0)[tdi()]; return c && c.e ? c : null; };
const entOf = c => c.e ? Object.assign({}, c.e, {sk:undefined}) : {w:c.w, at:Date.now()}, clean = e => { const o = {}; for (const k in e) if (e[k] !== undefined) o[k] = e[k]; return o; };
async function moveDay(off, a, b){
  const C = cells(off), d = weekRaw(off), x = C[a], y = C[b], from = off ? 0 : tdi(); if (a === b || !x || x.done || x.rest || b < from || (y && y.done)) return;
  const late = x.late; d[b] = clean(entOf(x)); d[a] = late ? null : y && !y.rest ? clean(entOf(y)) : isSelf() ? null : {x:1};
  await weekPut(off, d, late ? null : {[a]:d[a], [b]:d[b]}); toast(!late && y && !y.rest ? DN[a] + " і " + DN[b] + " помінялися місцями" : "Перенесено на " + DA[b]);
}
async function putDay(day, e, once){ const d = weekRaw(day.off); d[day.i] = e; return weekPut(day.off, d, once ? null : {[day.i]:e}); }
const missCell = () => cells(0).find(c => c && c.miss) || null;
const freeDay = () => { const C = cells(0); for (let i = tdi(); i < 7; i++) if (!C[i] || C[i].auto || C[i].rest) return i; return -1; };
function missTip(){ const c = missCell(); if (!c) return ""; const f = freeDay(); return `<div class="btip span2"><p>${DI[c.i]} не вийшло, нічого страшного. ${f < 0 ? `«${esc(c.name)}» можна пропустити.` : `Перенести «${esc(c.name)}» на ${f === tdi() ? "сьогодні" : DA[f]}?`}</p><div class="row">${f < 0 ? "" : `<button class="btn sm primary" type="button" data-act="wmiss" data-a="${c.i}" data-b="${f}">Перенести</button>`}<button class="btn sm" type="button" data-act="wskip" data-a="${c.i}">Пропустити</button></div></div>`; }
function weekCard(){
  const off = S.wo || 0, C = cells(off), td = off ? -1 : tdi(), self = isSelf(), vol = off ? {} : weekVolume(mon(0)).v, add = {}, k = goalN() / 2;
  C.forEach(c => { if (!c || c.done || c.late || !c.w) return; const m = modeOf(c.w); planUnits(c.w, m, "full").us.forEach(u => { const g = vgOf(u.k); if (g) add[g] = (add[g] || 0) + u.n; }); });
  const near = C.findIndex((c, i) => c && C[i + 1] && c.a && c.a === C[i + 1].a && c.a !== "abs" && !C[i + 1].done && !c.late && !c.sk), rows = VG.map(([g, n, a]) => ({n, v:(vol[g] || 0) + (add[g] || 0), a:Math.max(1, Math.round(a * k))})), M = Math.max(12, ...rows.map(r => Math.max(r.v, r.a + 3)));
  const sub = c => { if (c.done) return "Зроблено"; if (c.sk) return "Пропущено"; if (c.mg) return c.late ? "Не вийшло" : "Вправи добереш пізніше"; if (c.late) return c.miss ? "Не вийшло" : "Зроблено іншого дня"; const u = planUnits(c.w, modeOf(c.w), "full").us; return `≈ ${unitsMin(u)} хв · ${nEx(u.length)}`; };
  return `${off ? "" : missTip()}<section class="card span2 wkc"><h3>План на тиждень</h3><div class="seg two"><button type="button" data-act="woff" data-v="0" aria-pressed="${!off}">Цей тиждень</button><button type="button" data-act="woff" data-v="1" aria-pressed="${!!off}">Наступний</button></div>
    <p class="small muted">${self ? "Торкнись дня, щоб додати тренування. " : "Дні розставив журнал. Прийдеш іншого дня, і план посунеться сам. "}Щоб перенести, тягни за крапки.</p>
    <div class="wdays">${C.map((c, i) => { const past = i < td, e = !c || c.rest, mv = c && !e && !c.done && !c.sk && !past; return `<div class="wd${i === td ? " td" : ""}" data-wd="${i}"><div class="wdn"><b>${DN[i]}</b><span>${new Date(dayAdd(mon(off), i)).getDate()}</span></div>${e ? `<button type="button" class="wsl e" data-act="wday" data-i="${i}"${past ? " disabled" : ""}><span>${past || c ? "Відпочинок" : "+ Додати тренування"}</span></button>` : `<button type="button" class="wsl${c.done ? " ok" : c.miss ? " ms" : c.mg ? " g" : ""}" data-act="wday" data-i="${i}"><b>${esc(c.name)}</b><span>${sub(c)}</span></button>`}${mv ? `<button type="button" class="wh" data-wh="${i}" aria-label="Перенести: ${esc(c.name)}, ${DN[i]}">⠿</button>` : "<i></i>"}</div>`; }).join("")}</div>
    ${near >= 0 ? `<div class="btip"><p>${DN[near]} і ${DN[near + 1]}: ${MG[C[near].a].toLowerCase()} два дні поспіль. Краще лишити хоча б день між ними.</p></div>` : ""}
    <div class="sw"><span>Повторювати щотижня<br><span class="tiny muted">Твої зміни перейдуть і на наступний тиждень</span></span><button class="switch" role="switch" aria-checked="${(S.week || {}).rep !== false}" aria-label="Повторювати щотижня" data-act="wrep" type="button"><i></i></button></div>
    <details><summary class="small">Навантаження за тиждень</summary><div class="wvol">${rows.map(r => `<div><span>${r.n}</span><span class="wbr"><i style="width:${r.v / M * 100}%${r.v < r.a ? ";background:var(--gold)" : ""}"></i><u style="left:${r.a / M * 100}%"></u></span><b${r.v < r.a ? ' style="color:var(--gold)"' : ""}>${r.v}</b></div>`).join("")}</div><p class="tiny muted">Зроблені й заплановані підходи. Риска показує, скільки варто набрати, жовте означає, що поки замало.</p></details></section>`;
}
function daySheet(i){
  const off = S.wo || 0, c = cells(off)[i], day = {off, i}; S.wdy = day;
  if (c && c.done){ openSess(c.s.id); return; }
  const T = DN[i] + ", " + new Date(dayAdd(mon(off), i)).toLocaleDateString("uk-UA", {day:"numeric", month:"long"});
  if (!c || c.rest) return openSheet(`<h3>${T}</h3><div class="opt">${isSelf() ? "" : queue().map(q => `<button type="button" data-act="wset" data-w="${esc(q.w)}"><b>${esc(wkName(q.w))}</b><span>З програми, ${esc(q.why)}</span></button>`).join("")}<button type="button" data-act="wnew"><b>Скласти вправи</b><span>Відкриється конструктор</span></button><button type="button" data-act="wmus"><b>Лише м'язи</b><span>Вправи добереш пізніше або вже в залі</span></button><button type="button" data-act="wprop"><b>Запропонуй мені</b><span>Те, чого найдовше не було</span></button>${savedOwn().map(w => `<button type="button" data-act="wset" data-w="${esc(w)}"><b>${esc(S.own[w].n)}</b><span>Моє тренування, ≈ ${ownMin(S.own[w].it, S.own[w].m || "V")} хв</span></button>`).join("")}</div>`);
  const m = c.w ? modeOf(c.w) : "V", us = c.w ? planUnits(c.w, m, "full").us : [], C = cells(off), from = off ? 0 : tdi(), late = i < from;
  openSheet(`<div><div class="eyebrow">${T}${c.auto ? " · поставив журнал" : ""}</div><h3>${esc(c.name)}</h3></div>${us.length ? `<ul class="ulist">${us.map(u => { const x = ownItem(c.w, u.k) || {k:u.k}; return `<li>${thumb(u.k)}<span><b>${esc(exOf(u.k).name)}</b><span>${u.n} × ${rng(presc(exOf(u.k), m))}${isTime(exOf(u.k)) ? " с" : ""} · ${esc(kgTxt(x, m))}</span></span></li>`; }).join("")}</ul>` : `<p class="muted">Вправи ще не обрано.</p>`}
    ${late ? "" : `${!off && i === tdi() && c.w ? `<button class="btn primary big" type="button" data-act="ready" data-w="${esc(c.w)}" data-m="${m}">Почати тренування</button><button class="btn" type="button" data-act="wedit">Змінити вправи</button>` : `<button class="btn primary big" type="button" data-act="wedit">${c.mg ? "Дібрати вправи" : "Змінити вправи"}</button>`}${c.mg ? `<button class="btn" type="button" data-act="wfill">Добери за мене</button>` : ""}`}
    <p class="small muted">Перенести на</p><div class="wdg">${DN.map((n, j) => `<button type="button" data-act="wmv" data-a="${i}" data-b="${j}"${j === i || j < from || (C[j] && C[j].done) ? " disabled" : ""}>${n}</button>`).join("")}</div>${late ? "" : `<button class="lnk" type="button" data-act="wrm">Прибрати з плану</button>`}`);
}
function planSheet(){ const l = []; [0, 1].forEach(off => cells(off).forEach((c, i) => { if (off || i >= tdi()) l.push([off, i, c]); })); openSheet(`<h3>На який день?</h3><div class="opt">${l.slice(0, 9).map(([off, i, c]) => { const no = c && c.done; return `<button type="button" data-act="bput" data-off="${off}" data-i="${i}"${no ? " disabled" : ""}><b>${DN[i]}, ${esc(new Date(dayAdd(mon(off), i)).toLocaleDateString("uk-UA", {day:"numeric", month:"long"}))}${!off && i === tdi() ? ", сьогодні" : ""}</b><span>${no ? "Сьогодні вже зроблено" : c && c.e ? "Замість «" + esc(c.name) + "»" : "Вільно"}</span></button>`; }).join("")}</div>`); }

/* ---------- головна для тих, хто складає сам ---------- */
function ownCurGuess(){ const n = done().length, o = S.og && S.og.n === n ? S.og : (S.og = {n, skip:0}); return guessOwn(hist(), o); }
const ownSavedCard = () => { const l = savedOwn(); return l.length ? `<section class="card span2"><h3>Мої тренування</h3>${l.map(w => { const d = S.own[w]; return `<div class="brow">${thumb((d.it[0] || {}).k)}<div class="bnm"><b>${esc(d.n)}</b><span>≈ ${ownMin(d.it, d.m || "V")} хв · ${nEx(d.it.length)}</span></div><button class="ib" type="button" data-act="osheet" data-w="${esc(w)}" aria-label="Відкрити: ${esc(d.n)}">›</button></div>`; }).join("")}</section>` : ""; };
const mgCard = tp => `<section class="card span2 dt mission mV"><div><div class="eyebrow">План на сьогодні</div><h2>${MG[tp.mg]}</h2><p class="small muted">Лишилося обрати вправи.</p></div><button class="btn primary big" type="button" data-act="wtoday">Дібрати вправи</button><button class="btn" type="button" data-act="wtfill">Добери за мене</button></section>`;
function ownHome(tp){
  const H = hist(), n = H.length, k = knowOwn(), g = n ? ownCurGuess() : null, c = 2 * Math.PI * 40, nod = n < 3 || !k.n, goal = n < 3 ? 3 : 6, frac = nod ? Math.min(1, n / goal) : k.pct / 100;
  let h = `<section class="card span2 kn3"><div class="knr"><svg viewBox="0 0 92 92" width="84" height="84" aria-hidden="true"><circle cx="46" cy="46" r="40" fill="none" stroke="var(--s3)" stroke-width="9"/>${frac ? `<circle cx="46" cy="46" r="40" fill="none" stroke="var(--cool)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c * frac} ${c}" transform="rotate(-90 46 46)"/>` : ""}</svg><b>${nod ? n + "/" + Math.max(goal, n) : k.pct + "%"}</b></div><div><h3>${nod ? "Знайомимось" : "Знаю твій смак"}</h3><p class="small muted">${!n ? "Склади перше тренування. Після третього почну підказувати." : n < 3 ? "Ще " + nTr(3 - n) + ", і почну підказувати вправи." : `${k.n ? `Коли знаю, які м'язи сьогодні, вгадую ${k.hit} із ${k.all} твоїх вправ.` : "Уже підказую вправи. Точність покажу, коли м'язи повторяться."}${n < 6 ? " Ще " + nTr(6 - n) + ", і запропоную готове тренування." : ""}`}</p></div></section>`;
  if (tp && tp.w) return h + `<section class="card span2"><button class="btn" type="button" data-act="bnew">Скласти інше тренування</button></section>` + ownSavedCard();
  if (tp && tp.mg) h += mgCard(tp);
  else if (n >= 6 && g){ const m = modeFor(g.a), it = g.ks.map(k => ({k}));
    h += `<section class="card mission span2 m${m}"><div class="stage">${stage3(g.ks[0])}</div><div><div class="eyebrow">Схоже, сьогодні. Востаннє ${g.ago < 1 ? "сьогодні" : g.ago < 2 ? "вчора" : nDays(g.ago) + " тому"}</div><h2>${esc(autoName(g.ks))}</h2><div class="row"><span class="pill ${m}">${esc(MODE(m).short)}</span><span class="chip">≈ ${ownMin(it, m)} хв</span><span class="chip">${nEx(g.ks.length)}</span></div></div>
      <div class="wide">${it.map(x => `<button class="exrow" data-act="ex" data-k="${esc(x.k)}" type="button">${thumb(x.k)}<span><b>${esc(exOf(x.k).name)}</b><span class="owhy">${esc(g.why[x.k])}</span></span><span class="t">${ownN(x, m)} × ${rng(presc(exOf(x.k), m))}${kgOf(x, m) ? "<br>" + fmt(kgOf(x, m)) + " кг" : ""}</span></button>`).join("")}</div>
      <button class="btn primary big wide" type="button" data-act="ogo">Почати тренування</button><div class="grid2 wide"><button class="btn" type="button" data-act="oedit">Змінити</button><button class="btn" type="button" data-act="bnew">Скласти з нуля</button></div><button class="lnk wide" type="button" data-act="onot">Не те, що хочу</button></section>`; }
  else { h += `<section class="card span2 dt mission mS"><div><h2>${n ? "Тренування № " + (done().length + 1) : "Перше тренування"}</h2><p class="small muted">${n ? "Склади нове або візьми минуле за основу." : "Обери 4–7 вправ із бази. Підходи, повторення й вагу поставлю сама, а ти зміниш, якщо треба."}</p></div><button class="btn primary big" type="button" data-act="bnew">Скласти тренування</button>${n ? `<button class="btn" type="button" data-act="blast">Повторити минуле</button>` : ""}</section>`;
    if (n >= 3 && g) h += `<section class="card span2"><h3>Підказка: сьогодні ${MG[g.a].toLowerCase()}?</h3><p class="small muted" style="margin:4px 0 6px">Востаннє ${g.ago < 1 ? "було сьогодні" : g.ago < 2 ? "було вчора" : "було " + nDays(g.ago) + " тому"}. Почни з однієї з цих вправ, решту добереш ${gg("сам", "сама")}.</p>${g.ks.slice(0, 3).map(k => `<div class="brow"><button type="button" class="bth" data-act="ex" data-k="${esc(k)}" aria-label="Техніка: ${esc(exOf(k).name)}">${thumb(k)}</button><button type="button" class="bnm" data-act="ex" data-k="${esc(k)}"><b>${esc(exOf(k).name)}</b><span class="owhy">${esc(g.why[k])}</span></button><button class="badd" type="button" data-act="bfrom" data-k="${esc(k)}" aria-label="Почати з: ${esc(exOf(k).name)}">+</button></div>`).join("")}</section>`; }
  return h + ownSavedCard();
}
/* ---------- події ---------- */
async function act5(act, b){
  const d = b.dataset, k = d.k, v = d.v, i = +d.i, c = S.cp, gd = () => ownCurGuess();
  switch (act){
    case "bnew": openBuild({now:1}); return true;
    case "bback": closeSheet(); if (c && c.day) location.hash = "#plan"; else location.hash = "#today"; return true;
    case "badd": { if (S.view !== "build"){ return true; } const j = c.it.findIndex(x => x.k === k); if (j >= 0) c.it.splice(j, 1); else c.it.push({k}); if (!$("#sheet").hidden) closeSheet(); buzz(8); bSync(); return true; }
    case "bhide": S.bq.hide.gap = 1; bSync(); return true;
    case "bgrp": S.bq.g = v || null; bSync(true); return true;
    case "bfrom": openBuild({now:1, it:[{k}]}); return true;
    case "blast": { const s = done()[0]; if (!s) return true; const it = itemsOfSess(s); if (S.view === "build"){ c.it = it; bSync(); } else openBuild({now:1, it}); toast("Узяла минуле тренування. Можна змінити"); return true; }
    case "bguess": { const g = guessOwn(hist(), {avoid:c.day ? weekAcc(c.day) : {}}), ks = g ? g.ks : fillFor("legs"); c.it = ks.map(k => ({k})); c.g = ks; bSync(); toast("Можна змінити що завгодно"); return true; }
    case "brev": drawRev(); return true;
    case "bmode": c.m = v; drawRev(); bSync(true); return true;
    case "bup": bNm(); [c.it[i - 1], c.it[i]] = [c.it[i], c.it[i - 1]]; drawRev(); bSync(); return true;
    case "bdel": bNm(); c.it.splice(i, 1); drawRev(); bSync(); return true;
    case "bset": { const x = c.it[i]; x.s = Math.max(1, Math.min(6, ownN(x, cpM()) + +v)); drawRev(); bSync(); return true; }
    case "bkg": { const x = c.it[i], st = stepOf(x.k), w = kgOf(x, cpM()); x.w = Math.max(barOf(x.k) || st, Math.round((w + v * st) * 100) / 100); x.at = Date.now(); drawRev(); cpSave(); return true; }
    case "bkgp": { const x = c.it[i]; bNm(); openPad({title:exOf(x.k).name + ", кг", unit:"кг", dec:true, step:stepOf(x.k), val:kgOf(x, cpM()), set:w => { if (w > 0){ x.w = Math.min(500, w); x.at = Date.now(); cpSave(); } drawRev(); }}); return true; }
    case "bsave": { const q = Object.assign(cpDef(), {sv:1}), old = savedOwn().find(w => S.own[w].n === q.n); if (await ownPut(q, old)) toast("Збережено в «Мої тренування»"); return true; }
    case "bday": { const w = await cpCommit(); if (w && await putDay(c.day, {w, at:Date.now()})){ const t = dayTxt(c.day); S.wo = c.day.off; cpClear(); closeSheet(); location.hash = "#plan"; toast("Збережено в план на " + t); } return true; }
    case "bplan": bNm(); cpSave(); planSheet(); return true;
    case "bput": { c.day = {off:+d.off, i}; return act5("bday", b); }
    case "bgo": { if (S.work){ toast("Спершу заверши розпочате тренування"); return true; } const w = await cpCommit(); if (w){ const m = cpM(); closeSheet(); openReady(w, m); } return true; }
    case "ogo": { if (S.work){ toast("Спершу заверши розпочате тренування"); return true; } const g = gd(); S.cp = {it:g.ks.map(k => ({k})), n:"", m:modeFor(g.a), g:g.ks}; const w = await cpCommit(), m = S.cp.m; cpClear(); if (w) openReady(w, m); return true; }
    case "oedit": { const g = gd(); openBuild({now:1, it:g.ks.map(k => ({k})), g:g.ks}); return true; }
    case "onot": openSheet(`<h3>Що змінити?</h3><div class="opt">${[["m", "Інші м'язи", "Наступне, чого давно не було"], ["s", "Коротше", "Приберу дві останні вправи"], ["e", "Інші вправи", "Ті самі м'язи, але щось нове"]].map(x => `<button type="button" data-act="oalt" data-v="${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></button>`).join("")}</div>`); return true;
    case "oalt": gd(); if (v === "m"){ S.og.skip++; S.og.alt = 0; S.og.short = 0; } else if (v === "s") S.og.short = 1; else S.og.alt = 1; closeSheet(); keep(); return true;
    case "osheet": { const w = d.w, q = S.own[w], m = modeOf(w); openSheet(`<h3>${esc(q.n)}</h3><ul class="ulist">${q.it.map(x => `<li>${thumb(x.k)}<span><b>${esc(exOf(x.k).name)}</b><span>${esc(ownTxt(x, m))} · ${esc(kgTxt(x, m))}</span></span></li>`).join("")}</ul><button class="btn primary big" type="button" data-act="ready" data-w="${esc(w)}" data-m="${m}">Почати тренування</button><div class="grid2"><button class="btn" type="button" data-act="oopen" data-w="${esc(w)}">Змінити</button><button class="btn" type="button" data-act="oplan" data-w="${esc(w)}">Зберегти в план</button></div><button class="lnk" type="button" data-act="odel" data-w="${esc(w)}">Прибрати з моїх</button>`); return true; }
    case "oopen": openBuild({now:1, it:itemsOf(d.w), n:S.own[d.w].n}); return true;
    case "oplan": S.cp = {it:itemsOf(d.w), n:S.own[d.w].n, m:S.own[d.w].m}; planSheet(); return true;
    case "odel": { const o = Object.assign({}, S.own[d.w]); delete o.sv; if (await ownPut(o, d.w)){ closeSheet(); keep(); toast("Прибрано"); } return true; }
    case "woff": S.wo = +v; keep(); return true;
    case "wrep": { const on = (S.week || {}).rep === false, x = {rep:on}; if (on){ const t = {}; weekRaw(0).forEach((e, j) => { if (e) t[j] = e; }); x.tpl = t; } await weekPut(0, null, null, x); keep(); return true; }
    case "wday": daySheet(i); return true;
    case "wset": if (await putDay(S.wdy, {w:d.w, at:Date.now()})){ closeSheet(); keep(); toast("Збережено в план на " + dayTxt(S.wdy)); } return true;
    case "wnew": openBuild({day:S.wdy}); return true;
    case "wmus": openSheet(`<h3>Які м'язи?</h3><div class="opt two">${GROUPS.map(g => `<button type="button" data-act="wmg" data-v="${g}"><b>${MG[g]}</b></button>`).join("")}</div>`); return true;
    case "wmg": if (await putDay(S.wdy, {mg:v, at:Date.now()})){ closeSheet(); keep(); toast("Збережено в план на " + dayTxt(S.wdy)); } return true;
    case "wprop": { const av = weekAcc(S.wdy); let e = null; if (!isSelf()){ const q = queue().find(q => !av[WK(q.w).accent]) || queue()[0]; e = {w:q.w, at:Date.now()}; } else { const g = hist().length >= 3 ? guessOwn(hist(), {avoid:av}) : null, ks = g && !av[g.a] ? g.ks : fillFor(["legs", "back", "chest", "shoulders"].find(x => !av[x]) || "legs"), w = await ownPut({n:autoName(ks), m:modeFor(domOf(ks.map(k => [k, 3]))), it:ks.map(k => ({k})), g:ks}); if (w) e = {w, at:Date.now()}; } if (e && await putDay(S.wdy, e)){ closeSheet(); keep(); toast("Обрала: " + nameE(e).toLowerCase()); } return true; }
    case "wedit": { const x = cells(S.wdy.off)[S.wdy.i]; if (x.mg) openBuild({day:S.wdy}, {legs:"quads", shoulders:"delts", arms:"biceps"}[x.mg] || x.mg); else openBuild({day:S.wdy, it:itemsOf(x.w, modeOf(x.w)), n:wkName(x.w), m:modeOf(x.w)}); return true; }
    case "wfill": case "wtfill": { const day = act === "wfill" ? S.wdy : {off:0, i:tdi()}, x = cells(day.off)[day.i], ks = fillFor(x.mg), w = await ownPut({n:MG[x.mg], m:modeFor(x.mg), it:ks.map(k => ({k})), g:ks}); if (w && await putDay(day, {w, at:Date.now()}, true)){ closeSheet(); keep(); toast("Вправи дібрано. Їх можна змінити"); } return true; }
    case "wtoday": { const x = todayCell(); openBuild({day:{off:0, i:tdi()}, now:1}, {legs:"quads", shoulders:"delts", arms:"biceps"}[x.mg] || x.mg); return true; }
    case "wmv": case "wmiss": closeSheet(); await moveDay(act === "wmiss" ? 0 : S.wdy.off, +d.a, +d.b); keep(); return true;
    case "wskip": { const q = weekRaw(0); if (q[+d.a]) q[+d.a].sk = 1; await weekPut(0, q); keep(); return true; }
    case "wrm": await putDay(S.wdy, isSelf() ? null : {x:1}); closeSheet(); keep(); toast("Прибрано з плану"); return true;
    case "way": { const p = Object.assign({}, S.profile, {way:v}); if (await saveDoc("profile/main", p)){ S.profile = p; S.rev++; keep(); toast(v === "self" ? "Далі складаєш " + gg("сам", "сама") : "Далі програму складає журнал"); } return true; }
    case "bbody": return true;
  }
  return false;
}
const weekAcc = day => { const o = {}; cells(day.off).forEach((c, i) => { if (c && !c.rest && i !== day.i && c.a && !c.late) o[c.a] = 1; }); return o; };
document.addEventListener("click", ev => { const b = ev.target.closest('[data-act="bbody"]'); if (!b || !ev.detail) return; const r = b.getBoundingClientRect(), g = gHit(+b.dataset.v, Math.round((ev.clientX - r.left) / r.width * 300), Math.round((ev.clientY - r.top) / r.height * 560)); if (!g){ toast("Торкнись самого м'яза"); return; } S.bq.g = S.bq.g === g ? null : g; bSync(true); const c = document.querySelector('#bChips [aria-pressed="true"]'); if (c) c.parentNode.scrollLeft = c.offsetLeft - 60; toast(S.bq.g ? (P().groups || {})[g] : "Усі вправи"); });
document.addEventListener("input", ev => { if (ev.target.id === "bq"){ S.bq.q = ev.target.value; $("#bLs").innerHTML = bList(); } });
/* перетягування днів */
let wdr = null;
document.addEventListener("pointerdown", e => { const h = e.target.closest("[data-wh]"); if (!h || e.button) return; e.preventDefault(); try { h.setPointerCapture(e.pointerId); } catch(x){} wdr = {a:+h.dataset.wh, b:null, m:0, y:e.clientY}; h.closest(".wd").classList.add("drag"); });
document.addEventListener("pointermove", e => { if (!wdr) return; if (Math.abs(e.clientY - wdr.y) > 6) wdr.m = 1; if (e.clientY > innerHeight - 110) scrollBy(0, 12); else if (e.clientY < 90) scrollBy(0, -12); const p = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest(".wd")).find(Boolean), from = S.wo ? 0 : tdi(); document.querySelectorAll(".wd.over").forEach(x => x.classList.remove("over")); wdr.b = null; if (p){ const i = +p.dataset.wd, c = cells(S.wo || 0)[i]; if (i >= from && i !== wdr.a && !(c && c.done)){ p.classList.add("over"); wdr.b = i; } } });
document.addEventListener("pointerup", async () => { if (!wdr) return; const d = wdr; wdr = null; document.querySelectorAll(".wd.over,.wd.drag").forEach(x => x.classList.remove("over", "drag")); if (d.b != null){ await moveDay(S.wo || 0, d.a, d.b); keep(); } else if (!d.m) daySheet(d.a); });
document.addEventListener("pointercancel", () => { if (wdr){ wdr = null; document.querySelectorAll(".wd.over,.wd.drag").forEach(x => x.classList.remove("over", "drag")); } });

function start(data){ if (data && data.work && !S.work){ S.work = data.work; S.inW = !!data.inW; S.cur = data.cur == null ? null : data.cur; } init(); }
start({});
})();
