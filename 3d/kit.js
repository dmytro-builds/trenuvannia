// Спільні цеглинки для вправ: пози, хвати, лави, блоки, гантелі
import * as T from './three.module.js';
import {eul,deg,REST,chestPoint} from './body.js';
import * as G from './gym.js';
export {eul,deg,REST,chestPoint,G,T};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,sin=a=>Math.sin(a*deg),cos=a=>Math.cos(a*deg),AN=.78,M=G.M;
export const vm=(a,b,t)=>a.clone().lerp(b,t),rot=(q,v)=>v.clone().applyQuaternion(q);
export const D=f=>V(0,-cos(f),sin(f)); // 0 вниз, 90 вперед, 180 вгору
export const ua=(x,f,a=0)=>V(x*sin(a),-cos(a)*cos(f),cos(a)*sin(f)); // плече: f вперед, a вбік
export const hands=(s,f)=>{s.handL=f(1);s.handR=f(-1);return s},legs=(s,f)=>{s.footL=f(1);s.footR=f(-1);return s};
export const act=t=>Object.fromEntries(t.split(' ').map(x=>{const[a,b]=x.split(':');return[a,+(b||1)]}));
export const solve=(f,a,b)=>{let fa=f(a);for(let i=0;i<26;i++){const m=(a+b)/2,v=f(m);if(v*fa>0){a=m;fa=v}else b=m}return(a+b)/2};
// ---- ноги
export const stand=(w=1.5,yaw=10,z=0,y=AN)=>x=>({p:V(x*w,y,z),q:eul(0,x*yaw),pole:V(x*sin(yaw)*1.15,0,1)});
// таз за кутом гомілки a і стегна t
export const hipY=(a,t)=>AN+(4.8*cos(a)+4.72*cos(t))*.985,hipZ=(a,t)=>4.8*sin(a)-4.72*sin(t);
export const tall=(o={})=>({pel:V(0,o.y??10.15,o.z??-.15),pelR:eul(o.p??0,o.yaw??0),chestR:eul(o.c??o.p??0,o.cy??o.yaw??0,o.r??0),headR:eul(o.h??(o.c??o.p??0)*.5,o.hy??0)});
// нахил у тазі: корпус pit, коліна трохи зігнуті, стопи на місці
export const hinge=(pit,a,t,o={})=>({pel:V(0,hipY(a,t),hipZ(a,t)+(o.z??0)),pelR:eul(pit+(o.pp??0)),chestR:eul(pit+(o.pc??0)),headR:eul(pit*(o.hk??.55))});
// сидячи: коліно під 90, стопи на підлозі
export const seat=(o={})=>({pel:V(0,o.y??5.5,o.z??-.15),pelR:eul(o.p??0),chestR:eul(o.c??o.p??0),headR:eul(o.h??0)});
export const seatLegs=(w=1.7,yaw=8,z=4.2,k=.12,y=AN)=>x=>({p:V(x*w,y,z),q:eul(0,x*yaw),pole:V(x*k,1,.5)});
// лежачи на спині: висота таза, нахил спинки inc (0 горизонтально)
export const lie=(y=5.42,inc=0,arch=5)=>({pel:V(0,y,0),pelR:eul(-90+inc*.96),chestR:eul(-90+inc+arch),headR:eul(-90+inc+(inc?14:2))});
export const benchLegs=x=>({p:V(x*2.6,AN,3.1),q:eul(0,x*18),pole:V(x*.5,1,.3)});
// ---- руки
// штанга/рукоять уздовж x: L і R, сторона великого пальця: 1 назовні (зворотний хват), -1 всередину (прямий)
export const fkArm=(x,u,f,ax,o={})=>({ua:u,fa:f,ax,...o});
export const hang=(x,o={})=>({ua:ua(x,o.f??3,o.a??9),fa:V(x*.05,-1,o.z??.14),ax:V(0,0,1),...o});
export const onHip=x=>({g:V(x*1.75,10.9,.35),ax:V(-x*.2,-.2,1),pole:V(x,.05,-.6),grip:.3});
// ---- обладнання
export const bench=(z=-3.4,len=12.2,y=3.98,w=3)=>G.grp(G.pad(w,.85,len,[0,y,z]),G.beam([0,y-.68,z-len/2+.6],[0,y-.68,z+len/2-.6],.7,.6),...[z-len/2+1.2,z+len/2-1.2].flatMap(q=>[G.beam([0,.3,q],[0,y-.7,q],.7,.6),G.beam([-1.9,.25,q],[1.9,.25,q],.5,.7),G.feet([-1.9,q],[1.9,q])]));
// спинка під тулубом: hip таз, pit кут тулуба
export function backPad(hip,pit,len=8.4,w=3,off=.98,start=-.6){const q=eul(pit),c=hip.clone().add(rot(q,V(0,start+len/2,-off-.42)));const p=G.pad(w,len,.85,[0,0,0]);p.position.copy(c);p.quaternion.copy(q);return p}
// похила лава, inc від горизонталі
export function incline(inc,hy=5.42){const h=V(0,hy,0),q=eul(-90+inc),b=h.clone().add(rot(q,V(0,3.8,-1.9)));return G.grp(backPad(h,-90+inc,8.8),G.pad(3,.85,3.3,[0,hy-1.44,1.35]),G.beam([0,hy-2.1,-.4],[0,hy-2.1,2.6],.7,.5),G.beam([0,.3,1.9],[0,hy-2,1.7],.7,.6),G.beam([0,.3,b.z],[b.x,b.y,b.z],.6,.6),G.beam([0,.25,b.z-.6],[0,.25,2.6],.7,.5),G.beam([-2,.25,b.z-.6],[2,.25,b.z-.6],.5,.7),G.beam([-1.7,.25,2.5],[1.7,.25,2.5],.5,.7),G.feet([-2,b.z-.6],[2,b.z-.6],[-1.7,2.5],[1.7,2.5]))}
export const mat=(len=17,w=7,z=0)=>{const m=G.pad(w,.18,len,[0,.09,z]);return m};
// стійки для жиму
export const uprights=(z,h=12.4,hook=11,x0=4.9)=>G.grp(...[1,-1].flatMap(x=>[G.beam([x*x0,.2,z],[x*x0,h,z],.7,.7),G.beam([x*x0,hook,z+.2],[x*x0,hook,z+1.05],.4,.4,M.frameL),G.rod([x*x0,hook,z+1.1],[x*x0,hook+.7,z+1.1],.15,M.pipe),G.feet([x*x0,z,1.6,2.4])]),G.beam([-x0,.25,z],[x0,.25,z],.6,.9));
export const box=(w,h,d,p)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M.frame);m.castShadow=m.receiveShadow=true;const t=G.pad(w+.1,.3,d+.1,[0,h/2+.12,0]);const g=G.grp(m,t);g.position.set(...p);return g};
// блокова колона: стоїть у (x,z), дивиться на центр; h висота ролика. P точка виходу троса
export function column(x,z,h,yaw=Math.atan2(-x,-z)){const t=G.stack(0,0,14,5,1),g=G.grp(t,G.beam([-1.75,.2,0],[-1.75,21.5,0],.6,1.1),G.beam([1.75,.2,0],[1.75,21.5,0],.6,1.1),G.beam([-2.05,21.4,0],[2.05,21.4,0],.6,1.1),G.beam([-2.6,.22,0],[2.6,.22,0],.45,1.3),G.feet([-2.6,0,1.4,2.4],[2.6,0,1.4,2.4]),G.beam([-1.75,h,.55],[1.75,h,.55],.7,.5,M.frameL),G.pulley([0,h,1.3]));
  g.position.set(x,0,z);g.rotation.y=yaw;const P=V(0,h,1.75).applyAxisAngle(V(0,1,0),yaw).add(V(x,0,z));return Object.assign(g,{P,st:t})}
// рукояті: блок у точці хвата L, R або посередині M
const handle={
 rope(){const g=G.grp(G.rod([0,0,0],[0,.1,0],.12,M.ring)),r=[1,-1].map(()=>{const a=G.rod([0,0,0],[0,1,0],.15,M.rubber),b=new T.Mesh(new T.SphereGeometry(.27,16,12),M.rubber);b.castShadow=true;g.add(a,b);return[a,b]});g.set=(top,L,R,dl,dr)=>{[[L,dl],[R,dr]].forEach(([p,d],i)=>{const e=p.clone().addScaledVector(d,-.75);r[i][0].userData.set(top,e);r[i][1].position.copy(e)})};return g},
 d(){return G.grp(G.rod([-.55,0,0],[.55,0,0],.17,M.rubber))}};
// набір: bar, db, kb, cab:[{col,to,h}], sm (Сміт)
export function kit(o,...stat){const g=G.grp(...stat.filter(Boolean));g.k={};const k=g.k;
  if(o.bar){k.bar=o.bar;g.add(k.bar)}
  if(o.db){k.db=[1,1].map(()=>G.dumbbell(...(o.db===1?[]:o.db)));(o.one?[k.db[0]]:k.db).forEach(d=>g.add(d));if(o.one)k.db.length=1}
  if(o.add)Object.assign(g,o.add),Object.values(o.add).forEach(a=>a&&a.isObject3D&&g.add(a));
  if(o.cab){k.cab=o.cab.map(c=>{const line=G.cable(2),hd=c.h=='rope'?handle.rope():c.h=='bar'?G.grp(G.rod([-(c.w||2.4),0,0],[c.w||2.4,0,0],.15,M.steel),G.rod([-(c.w||2.4),0,0],[-(c.w||2.4)+1.3,0,0],.19,M.rubber),G.rod([c.w||2.4,0,0],[(c.w||2.4)-1.3,0,0],.19,M.rubber)):c.h=='v'?G.grp(G.rod([-.55,0,-.55],[-.55,0,.55],.17,M.rubber),G.rod([.55,0,-.55],[.55,0,.55],.17,M.rubber),G.rod([-.55,0,.55],[0,0,1.1],.12,M.steel),G.rod([.55,0,.55],[0,0,1.1],.12,M.steel)):c.h=='none'?G.grp():handle.d();g.add(line,hd,c.col);return{...c,line,hd,l0:null}})}
  return g}
const X=V(1,0,0),Z=V(0,0,1);
export function fin(g,s,o,u){const k=g.k;if(!k)return;const L=o.gripL,R=o.gripR,mid=vm(L,R,.5),dx=L.clone().sub(R).normalize();
  if(k.bar){k.bar.position.copy(mid);k.bar.quaternion.setFromUnitVectors(X,dx)}
  if(k.db)k.db.forEach((d,i)=>{const h=i?'R':'L';d.position.copy(o['grip'+h]);d.quaternion.setFromUnitVectors(X,o['ax'+h])});
  if(k.cab)k.cab.forEach(c=>{const p=c.pt?c.pt(s,o):c.to=='L'?L:c.to=='R'?R:mid,P=c.col.P,dir=P.clone().sub(p).normalize();
    if(c.h=='rope'){const t=mid.clone().addScaledVector(dir,L.distanceTo(R)<1.2?.9:.55+L.distanceTo(R)*.2);c.hd.set(t,L,R,ropeAx(o.axL,dir),ropeAx(o.axR,dir));c.line.set([t,P])}
    else if(c.h=='bar'){c.hd.position.copy(mid);c.hd.quaternion.setFromUnitVectors(X,dx);c.line.set([mid,P])}
    else if(c.h=='v'){c.hd.position.copy(mid);c.hd.quaternion.setFromUnitVectors(Z,dir);c.line.set([mid.clone().addScaledVector(dir,1.1),P])}
    else if(c.h=='none')c.line.set([p,P]);
    else{const a=o['ax'+(c.to=='M'?'L':c.to)];c.hd.position.copy(p);c.hd.quaternion.setFromUnitVectors(X,a);c.line.set([p.clone().addScaledVector(dir,.35),P])}
    const len=p.distanceTo(P);if(c.l0==null)c.l0=len;c.col.st.lift(Math.max(0,Math.min(5,(len-c.l0)*.7)))})}
const ropeAx=(a,dir)=>a.clone().multiplyScalar(a.dot(dir)<0?-1:1);
