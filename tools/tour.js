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
  plan:() => [
    [null, "Твій план", "Тут усі тренування по колу. Перша вправа постійна, решту журнал чергує сам."],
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
  return TOURS[S.view] ? S.view : null;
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
  const e = sel && document.querySelector(sel); if (e && !e.closest("nav")){ const r = e.getBoundingClientRect(); scrollBy(0, r.top - Math.max(70, (innerHeight - Math.min(r.height, innerHeight * .5)) * .32)); }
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

