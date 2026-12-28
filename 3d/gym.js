// Обладнання залу: матеріали й деталі, з яких складаються тренажери. Одиниця = 10 см
import * as T from './three.module.js';
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
const S=(c,r,m,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
function grain(kind){const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<n*n;i++){const v=kind=='knurl'?(((i%n)+(i/n|0))%8<2||(((i%n)-(i/n|0))%8+8)%8<2?90:200):150+R()*70;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const gt=grain('leather');gt.repeat.set(3,3);const kt=grain('knurl');kt.repeat.set(1,24);
export const M={frame:S(0x2b3145,.42,.55),frameL:S(0x59627d,.38,.6),steel:S(0xd5dae4,.22,1),knurl:S(0xaab0bd,.38,1,{bumpMap:kt,bumpScale:1.5}),rubber:S(0x14161d,.78,.05),pad:S(0x171a24,.55,.05,{bumpMap:gt,bumpScale:.6}),pipe:S(0xff5a2b,.5,.1),disc:S(0x1b1e29,.5,.35),ring:S(0x9aa2b5,.3,.9),cable:S(0x0c0e14,.45,.3),dark:S(0x0d0f16,.7,.2),stack:S(0x39405a,.4,.7)};
const v=a=>a.isVector3?a:new T.Vector3(...a);
const sh=m=>{m.castShadow=m.receiveShadow=true;return m};
export const grp=(...c)=>{const g=new T.Group;c.forEach(x=>x&&g.add(x));return g};
export function rod(a,b,r=.14,m=M.steel,seg=20){a=v(a);b=v(b);const o=sh(new T.Mesh(new T.CylinderGeometry(r,r,1,seg),m));o.userData.set=(p,q)=>{p=v(p);q=v(q);const d=q.clone().sub(p),l=d.length();o.position.copy(p).addScaledVector(d,.5);o.scale.set(1,l,1);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.divideScalar(l||1))};o.userData.set(a,b);return o}
export function beam(a,b,w=.75,d=.5,m=M.frame){a=v(a);b=v(b);const D=b.clone().sub(a),l=D.length(),o=sh(new T.Mesh(new RoundedBoxGeometry(w,l+d*.0,d,3,.08),m));o.position.copy(a).addScaledVector(D,.5);D.normalize();
  const x=Math.abs(D.x)>.95?new T.Vector3(0,0,1):new T.Vector3(1,0,0),z=new T.Vector3().crossVectors(x,D).normalize();x.crossVectors(D,z);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,D,z));return o}
export function pad(w,h,d,p,rx=0,ry=0,rz=0){const r=Math.min(w,h,d)*.42,g=grp(sh(new T.Mesh(new RoundedBoxGeometry(w,h,d,6,r),M.pad)));
  const t=Math.min(w,h,d),b=sh(new T.Mesh(new RoundedBoxGeometry(w*.96-(w==t?-.0:0),h*.96,d*.96,2,.06),M.dark));if(d==t){b.scale.z=.5;b.position.z=-d*.35}else if(h==t){b.scale.y=.5;b.position.y=-h*.35}else{b.scale.x=.5}g.add(b);
  g.position.set(...p);g.rotation.set(rx,ry,rz,'YXZ');return g}
export function roller(a,b,r=.55){const o=rod(a,b,r,M.pad,28);const g=grp(o);[a,b].forEach((p,i)=>{const q=v(p),d=v(b).clone().sub(v(a)).normalize().multiplyScalar(i?.05:-.05);g.add(rod(q,q.clone().add(d),r*.8,M.ring,28))});return g}
const lathe=(p,m)=>sh(new T.Mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),56),m));
export function plate(r=2.25,w=.42,col){const h=w/2,b=lathe([[.27,-h*.9],[.62,-h*.9],[.7,-h*.55],[r*.74,-h*.55],[r*.8,-h],[r*.97,-h],[r,-h*.8],[r,h*.8],[r*.97,h],[r*.8,h],[r*.74,h*.55],[.7,h*.55],[.62,h*.9],[.27,h*.9],[.27,-h*.9]],M.rubber),k=lathe([[.26,-h*.98],[.5,-h*.98],[.5,h*.98],[.26,h*.98]],M.ring),g=grp(b,k);
  const st=new T.Mesh(new T.TorusGeometry(r*.88,.035,8,64),col||M.pipe);[1,-1].forEach(s=>{const q=st.clone();q.rotation.x=Math.PI/2;q.position.y=s*h*.99;g.add(q)});g.rotation.z=Math.PI/2;return grp(g)}
export function barbell(plates=[2.25,1.75],len=22){const g=grp(rod([-6.55,0,0],[6.55,0,0],.14,M.knurl));for(const s of[1,-1]){g.add(rod([s*6.5,0,0],[s*len/2,0,0],.25,M.steel),rod([s*6.4,0,0],[s*6.62,0,0],.4,M.ring));let x=6.62;plates.forEach(r=>{const w=r>2?.5:.38,p=plate(r,w);p.position.x=s*(x+w/2);g.add(p);x+=w+.03});g.add(rod([s*x,0,0],[s*(x+.35),0,0],.42,M.dark))}return g}
export function dumbbell(r=.78,w=1.15){const g=grp(rod([-.75,0,0],[.75,0,0],.15,M.knurl));for(const s of[1,-1]){const h=lathe([[0,-w/2],[r*.8,-w/2],[r,-w/2+.16],[r,w/2-.16],[r*.8,w/2],[0,w/2]],M.rubber);h.rotation.z=Math.PI/2;h.position.x=s*(.72+w/2);const c=lathe([[0,-.02],[r*.55,-.02],[r*.55,.02],[0,.02]],M.ring);c.rotation.z=Math.PI/2;c.position.x=s*(.74+w);g.add(h,c)}return g}
export function pulley(p,r=.55,axis='x'){const g=lathe([[.1,-.13],[r,-.13],[r*.84,0],[r,.13],[.1,.13]],M.ring),k=grp(g,rod([0,-.22,0],[0,.22,0],.13,M.dark));if(axis=='x')k.rotation.z=Math.PI/2;else if(axis=='z')k.rotation.x=Math.PI/2;k.position.set(...p);return k}
// стек ваг: повертає групу з .lift(h)
export function stack(x,z,n=14,sel=6,face=1){const g=grp(),mv=grp(),w=2.7,d=1.1,t=.42;for(let i=0;i<n;i++){const y=.7+(n-1-i)*(t+.03)+t/2,m=sh(new T.Mesh(new RoundedBoxGeometry(w,t,d,2,.05),M.stack));m.position.set(x,y,z);(i<sel?mv:g).add(m);const l=new T.Mesh(new T.BoxGeometry(.42,.12,.02),M.ring);l.position.set(x,y,z+face*(d/2+.005));(i<sel?mv:g).add(l)}
  const yp=.7+(n-sel)*(t+.03)+t/2;const pin=rod([x,yp,z+face*d/2],[x,yp,z+face*(d/2+.45)],.1,M.pipe);mv.add(pin);const top=.7+n*(t+.03);mv.add(rod([x,top,z],[x,top+.5,z],.16,M.steel));
  [-.95,.95].forEach(o=>g.add(rod([x+o,.4,z],[x+o,20.4,z],.09,M.steel)));g.add(mv);const o=grp(g);o.lift=h=>{mv.position.y=h};o.top=top+.5;return o}
export function cable(pts,r=.05){const g=grp();const segs=[];for(let i=0;i<pts-1;i++){const s=rod([0,0,0],[0,1,0],r,M.cable,8);segs.push(s);g.add(s)}g.set=a=>segs.forEach((s,i)=>s.userData.set(a[i],a[i+1]));return g}
export function feet(...ps){return grp(...ps.map(p=>{const m=sh(new T.Mesh(new RoundedBoxGeometry(p[2]||1.1,.16,p[3]||1.1,2,.05),M.dark));m.position.set(p[0],.08,p[1]);return m}))}
