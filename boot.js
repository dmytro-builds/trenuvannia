"use strict";
/* Обирає версію додатка за анкетою: тексти, план і фігура для чоловіка або для жінки. */
(async () => {
  let p = null;
  try { ["draft", "pending", "ui", "wmode", "coach"].forEach(k => { const o = localStorage.getItem("trening-" + k); if (o != null){ if (localStorage.getItem("tr2-" + k) == null) localStorage.setItem("tr2-" + k, o); localStorage.removeItem("trening-" + k); } }); } catch(e){}
  try { const db = await window.ZTStore.open(), s = await db.doc("profile/main").get(); p = s.exists ? s.data() : null; } catch(e){}
  const girl = !!p && p.sex === "f"; window.ZT_GIRL = girl; window.ZT_CLASSIC = girl && p.focus === 1;
  const s = document.createElement("script"); s.src = girl ? "app-f.js" : "app.js"; document.body.appendChild(s);
})();
