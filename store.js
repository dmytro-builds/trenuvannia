"use strict";
/* Сховище в телефоні (IndexedDB). Нічого не надсилає в мережу. */
window.ZTStore = (function(){
  const NAME = "zhurnal-trenuvan", ST = "docs";
  let idb = null, api = null; const mem = new Map(), subs = [];
  const clone = x => JSON.parse(JSON.stringify(x));
  const tx = fn => new Promise((res, rej) => { const t = idb.transaction(ST, "readwrite"); fn(t.objectStore(ST)); t.oncomplete = () => res(); t.onerror = t.onabort = () => rej(t.error || new Error("запис не вдався")); });
  const snapD = p => ({id:p.split("/").pop(), exists:mem.has(p), data:() => mem.has(p) ? clone(mem.get(p)) : undefined});
  const snapQ = q => { let a = [...mem.keys()].filter(p => p.startsWith(q.n + "/")).map(snapD);
    if (q.f) a.sort((x, y) => { const d = (x.data()[q.f] || 0) - (y.data()[q.f] || 0); return q.d === "desc" ? -d : d; });
    return {docs:q.l ? a.slice(0, q.l) : a}; };
  const fire = p => subs.forEach(s => { if (s.p === p) setTimeout(() => s.cb(snapD(p)), 0); else if (s.q && p.startsWith(s.q.n + "/")) setTimeout(() => s.cb(snapQ(s.q)), 0); });
  const doc = p => ({id:p.split("/").pop(), get:async () => snapD(p),
    set:async d => { const v = clone(d); await tx(s => s.put(v, p)); mem.set(p, v); fire(p); },
    delete:async () => { await tx(s => s.delete(p)); mem.delete(p); fire(p); },
    onSnapshot:cb => { subs.push({p, cb}); cb(snapD(p)); }});
  const col = q => ({orderBy:(f, d) => col(Object.assign({}, q, {f, d})), limit:l => col(Object.assign({}, q, {l})), onSnapshot:cb => { subs.push({q, cb}); cb(snapQ(q)); }});
  return {
    async open(){
      if (api) return api;
      idb = await new Promise((res, rej) => { const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error("blocked")); });
      await new Promise((res, rej) => { const c = idb.transaction(ST).objectStore(ST).openCursor(); c.onsuccess = () => { const k = c.result; if (!k) return res(); mem.set(k.key, k.value); k.continue(); }; c.onerror = () => rej(c.error); });
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch(e){}
      return api = {doc, collection:n => col({n})};
    },
    dump(){ const o = {}; mem.forEach((v, k) => { o[k] = clone(v); }); return o; },
    replaceAll(o){ return tx(s => { s.clear(); for (const k in o) s.put(o[k], k); }); },
    wipe(){ return tx(s => s.clear()); }
  };
})();
