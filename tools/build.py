import os,re,json,shutil,hashlib,glob,sys
sys.path.insert(0,'/home/claude/pub')
import girl as G;from fem import fem
SRC='/home/claude/pub';OUT='/home/claude/trenuvannia'
VER='2.0'
w=lambda p,t:(os.makedirs(os.path.dirname(f'{OUT}/{p}') or OUT,exist_ok=True),open(f'{OUT}/{p}','w').write(t))
app=open(f'{SRC}/src.js').read().replace('/*OWN*/',open(f'{SRC}/own.js').read());assert 'function weekCard' in app
w('app.js',app)
w('app-f.js',fem(app))
if os.path.exists(f'{SRC}/data1.js'): d=open(f'{SRC}/data1.js').read()
else: d=open(f'{OUT}/data.js').read();open(f'{SRC}/data1.js','w').write(d)
lib=json.loads(d[d.index('ZT_LIB=')+7:].rstrip().rstrip(';'))
for k in('girl','girlCycle','girlRel','girlPresc','girlSummary','girlRules','girlEvidence'): lib[k]=getattr(G,k)
for wk in G.girl.values():
    for b in wk['blocks']:
        for it in b['items']:
            for x in ([it] if isinstance(it,str) else it['pool']): assert x in lib['exercises'],x
w('data.js','window.ZT_VER="%s";window.ZT_LIB=%s;'%(VER,json.dumps(lib,ensure_ascii=False,separators=(',',':'))))
shutil.copy(f'{SRC}/style.css',f'{OUT}/style.css')
# сховище: повторне відкриття віддає вже відкриту базу
st=open(f'{SRC}/store1.js').read() if os.path.exists(f'{SRC}/store1.js') else open(f'{OUT}/store.js').read()
open(f'{SRC}/store1.js','w').write(st)
a='    async open(){\n';assert a in st
st=st.replace('let idb = null;','let idb = null, api = null;').replace(a,a+'      if (api) return api;\n').replace('return {doc, collection:n => col({n})};','return api = {doc, collection:n => col({n})};')
w('store.js',st)
w('boot.js','''"use strict";
/* Обирає версію додатка за анкетою: тексти, план і фігура для чоловіка або для жінки. */
(async () => {
  let p = null;
  try { ["draft", "pending", "ui", "wmode", "coach"].forEach(k => { const o = localStorage.getItem("trening-" + k); if (o != null){ if (localStorage.getItem("tr2-" + k) == null) localStorage.setItem("tr2-" + k, o); localStorage.removeItem("trening-" + k); } }); } catch(e){}
  try { const db = await window.ZTStore.open(), s = await db.doc("profile/main").get(); p = s.exists ? s.data() : null; } catch(e){}
  const girl = !!p && p.sex === "f"; window.ZT_GIRL = girl; window.ZT_CLASSIC = girl && p.focus === 1;
  const s = document.createElement("script"); s.src = girl ? "app-f.js" : "app.js"; document.body.appendChild(s);
})();
''')
h=open(f'{SRC}/index1.html').read() if os.path.exists(f'{SRC}/index1.html') else open(f'{OUT}/index.html').read()
open(f'{SRC}/index1.html','w').write(h)
h=h.replace('<script src="app.js"></script>','<script src="boot.js"></script>');assert 'boot.js' in h
w('index.html',h)
# 3D
shutil.rmtree(f'{OUT}/3d',ignore_errors=True);os.makedirs(f'{OUT}/3d')
for f in sorted(glob.glob('/home/claude/pub3d/*.js')):
    t=open(f).read();b=os.path.basename(f);t=re.sub(r"from\s*(['\"])three\1","from './three.module.js'",t);assert "'three'" not in t or b.startswith('three'),b
    open(f'{OUT}/3d/{b}','w').write(t)
shutil.rmtree(f'{OUT}/t',ignore_errors=True);shutil.copytree('/home/claude/v2/app/t',f'{OUT}/t');shutil.copy(f'{SRC}/tm/_w.webp',f'{OUT}/t/_w.webp');shutil.copy('/home/claude/mk/site/body-m.webp',f'{OUT}/t/_g.webp')
shutil.rmtree(f'{OUT}/tf',ignore_errors=True);shutil.copytree(f'{SRC}/tf',f'{OUT}/tf');shutil.copy('/home/claude/mk/site/body-f.webp',f'{OUT}/tf/_g.webp')
# сервіс-воркер: ядро ставиться одразу, 3D і картинки докладаються пізніше лише для обраної статі
hs=lambda fs:hashlib.sha1(b''.join(open(f'{OUT}/{f}','rb').read() for f in fs)).hexdigest()[:10]
core=['index.html','boot.js','store.js','data.js','app.js','app-f.js','style.css','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','t/_w.webp','tf/_w.webp']+sorted('fonts/'+os.path.basename(x) for x in glob.glob(f'{OUT}/fonts/*.woff2'))
d3=sorted('3d/'+os.path.basename(x) for x in glob.glob(f'{OUT}/3d/*.js'));com=[x for x in d3 if 'body-data' not in x]
pk={'m':['3d/body-data.js']+sorted('t/'+os.path.basename(x) for x in glob.glob(f'{OUT}/t/*.webp')),'f':['3d/body-data-f.js']+sorted('tf/'+os.path.basename(x) for x in glob.glob(f'{OUT}/tf/*.webp'))}
w('sw.js','''/* Працює без інтернету: файли додатка лежать у кеші телефона. Записи тренувань тут не зберігаються. */
const V = "zt-%s", B = "zt-big-%s", F = %s, C3 = %s, PK = %s;
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(["./"].concat(F).map(u => new Request(u, {cache:"reload"}))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("zt-") && k !== V && k !== B).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const big = u => /\\/(3d|t|tf)\\//.test(new URL(u).pathname);
self.addEventListener("fetch", e => { if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => { const hit = await caches.open(V).then(c => c.match(e.request, {ignoreSearch:true})) || await caches.open(B).then(c => c.match(e.request, {ignoreSearch:true})); if (hit) return hit;
    const r = await fetch(e.request); if (r.ok && big(e.request.url)){ const k = r.clone(); caches.open(B).then(c => c.put(e.request, k)).catch(() => {}); } return r; })()); });
/* сторінка каже, яка фігура потрібна; докладаємо решту по одному файлу, щоб не заважати */
self.addEventListener("message", e => { const p = e.data && PK[e.data.pack]; if (!p) return; e.waitUntil((async () => { const c = await caches.open(B); for (const u of C3.concat(p)){ try { if (!await c.match(u)) await c.add(u); } catch(x){ return; } } })()); });
'''%(hs(core),hs(d3+pk['m']+pk['f']),json.dumps(core),json.dumps(com),json.dumps(pk)))
w('README.md','''# Журнал тренувань 2.0

Вебдодаток для силових тренувань у залі: план за анкетою, 111 вправ із 3D-показом, підходи, таймер, відновлення, прогнози, прогрес.

- Є два варіанти: для чоловіка і для жінки. Різняться акценти плану, стартові ваги, кроки, норми, тексти й фігура.
- Записи зберігаються лише в телефоні користувача. Сервера, акаунтів і аналітики немає.
- Працює без інтернету після першого відкриття.
- «Розбір від Claude» копіює промт і дані. Користувач сам вставляє їх у свій Claude.

Додаток не є медичною порадою.

Ліцензії: шрифти Unbounded і Golos Text — OFL (див. `fonts/`), three.js — MIT (див. `3d/LICENSE-three.txt`), основа тіла — MakeHuman base mesh, CC0.
''')
open(f'{OUT}/3d/LICENSE-three.txt','w').write('''The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
''')
