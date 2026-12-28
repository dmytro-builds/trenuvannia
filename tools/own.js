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
  return (ks.length ? ks.map(k => bRow(k, esc(ownTxt({k}, m)) + " · " + esc(kgTxt({k}, m)) + (n(k) ? ` · робив ${nTimes(n(k))}` : ""))).join("") : `<p class="muted" style="padding:14px 0">Нічого не знайшов. Спробуй інше слово або групу.</p>`) + (off.length ? `<p class="tiny muted" style="padding:12px 0">Ще ${nEx(off.length)} приховано через твою анкету: складні для початку або навантажують те, що ти просив берегти.</p>` : "");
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
  else { h += `<section class="card span2 dt mission mS"><div><h2>${n ? "Тренування № " + (done().length + 1) : "Перше тренування"}</h2><p class="small muted">${n ? "Склади нове або візьми минуле за основу." : "Обери 4–7 вправ із бази. Підходи, повторення й вагу поставлю сам, а ти зміниш, якщо треба."}</p></div><button class="btn primary big" type="button" data-act="bnew">Скласти тренування</button>${n ? `<button class="btn" type="button" data-act="blast">Повторити минуле</button>` : ""}</section>`;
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
    case "blast": { const s = done()[0]; if (!s) return true; const it = itemsOfSess(s); if (S.view === "build"){ c.it = it; bSync(); } else openBuild({now:1, it}); toast("Узяв минуле тренування. Можна змінити"); return true; }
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
    case "wprop": { const av = weekAcc(S.wdy); let e = null; if (!isSelf()){ const q = queue().find(q => !av[WK(q.w).accent]) || queue()[0]; e = {w:q.w, at:Date.now()}; } else { const g = hist().length >= 3 ? guessOwn(hist(), {avoid:av}) : null, ks = g && !av[g.a] ? g.ks : fillFor(["legs", "back", "chest", "shoulders"].find(x => !av[x]) || "legs"), w = await ownPut({n:autoName(ks), m:modeFor(domOf(ks.map(k => [k, 3]))), it:ks.map(k => ({k})), g:ks}); if (w) e = {w, at:Date.now()}; } if (e && await putDay(S.wdy, e)){ closeSheet(); keep(); toast("Обрав: " + nameE(e).toLowerCase()); } return true; }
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
