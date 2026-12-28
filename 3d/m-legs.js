// Файл 2: ноги, сідниці, литки
import {V,mix,sin,cos,AN,D,ua,hands,legs,act,solve,stand,hipY,hipZ,tall,hinge,seat,seatLegs,lie,benchLegs,hang,onHip,bench,backPad,incline,mat,uprights,box,column,kit,eul,deg,G,M,T,chestPoint,rot,vm} from './kit.js';
const PI=Math.PI;
// Сміт: рама і гриф на напрямних
export function smith(z=0,safe=4.4){const g=G.grp(...[1,-1].flatMap(x=>[G.beam([x*6.6,.2,z-.9],[x*6.6,22,z-.9],.8,.8),G.rod([x*6.05,.3,z],[x*6.05,21.8,z],.16,M.steel),G.beam([x*6.05,.35,z-.8],[x*6.05,.35,z+.3],.4,.4),G.beam([x*6.05,21.8,z-.8],[x*6.05,21.8,z+.3],.4,.4),G.beam([x*6.6,.25,z-3.4],[x*6.6,.25,z+3.6],.8,.5),G.beam([x*6.05,safe,z-.9],[x*6.05,safe,z+1.5],.35,.4,M.frameL),G.feet([x*6.6,z-3.2],[x*6.6,z+3.4]),...Array.from({length:9},(_,i)=>G.rod([x*6.6-x*.4,3+i*2,z-.9],[x*6.6-x*.85,3+i*2,z-.9],.09,M.ring))]),G.beam([-6.6,22,z-.9],[6.6,22,z-.9],.6,.7));return g}
export const smithBar=(p=[2.25])=>{const b=G.grp(G.rod([-6.6,0,0],[6.6,0,0],.15,M.knurl));for(const s of[1,-1]){b.add(G.rod([s*5.8,0,0],[s*6.3,0,0],.38,M.ring),G.rod([s*6.6,0,0],[s*8.9,0,0],.25,M.steel));let x=7.1;p.forEach(r=>{const q=G.plate(r,.5);q.position.x=s*x;b.add(q);x+=.55})}return b};
const rackBack=()=>G.grp(...[1,-1].flatMap(x=>[G.beam([x*5.5,.2,-4.4],[x*5.5,21,-4.4],.75,.75),G.beam([x*5.5,.25,-5.6],[x*5.5,.25,2.6],.75,.5),G.beam([x*5.5,14.6,-4.1],[x*5.5,14.6,-3.2],.4,.4,M.frameL),G.rod([x*5.5,14.8,-3.2],[x*5.5,15.5,-3.2],.16,M.pipe),G.feet([x*5.5,2.4])]),G.beam([-5.5,20.7,-4.4],[5.5,20.7,-4.4],.6,.6),G.beam([-5.5,1.1,-4.4],[5.5,1.1,-4.4],.6,.6));
// присід: корпус підбираємо так, щоб точка cp була над zt
const sq=(u,o)=>{const a=mix(3,o.a??29,u),t=mix(4,o.t??95,u),s={pel:V(0,hipY(a,t),(o.z0??-.1)+hipZ(a,t)*.97)},p=o.pit!=null?mix(o.p0??2,o.pit,u):solve(q=>{s.pelR=eul(q);s.chestR=eul(q);return chestPoint(s,o.cp).z-(o.zt??.72)},-12,70);s.pelR=eul(p+mix(0,3,u));s.chestR=eul(p-mix(0,3,u));s.headR=eul(p*.4);return s};
const sqLegs=(u,w=1.95,yaw=19)=>x=>({p:V(x*w,AN,0),q:eul(0,x*yaw),pole:V(x*mix(yaw/54,yaw/31,u),0,1)});
const ON=V(0,15.72,-1);
// розкрок: передня L, задня R на носку
const split=(o)=>s=>{s.footL={p:V(1.15,AN+(o.fy??0),o.fz),q:eul(0,4),pole:V(.12,0,1)};s.footR=o.top?{p:V(-1.15,o.top,o.bz),q:eul(o.bq??95),pole:V(-.05,-.2,1)}:{p:V(-1.15,1.72,o.bz),q:eul(58),toe:56,pole:V(-.05,0,1)};return s};
const dbHang=x=>({ua:ua(x,2,7),fa:V(x*.03,-1,.06),ax:V(0,0,1),w:1});
const kneeY=.62;
export const M1=[
{id:'frontsquat',cam:[48,8,35],at:[0,8.9,0],act:act('quads:1 glutes:.8 abs:.45 adduct:.5'),dur:[1.9,.25,1.3,.55],pk:1,
 build:()=>kit({bar:G.barbell([2.25,1.75])},rackBack()),
 pose(u){const s=sq(u,{cp:V(0,15.35,1.05),zt:.8,a:33,t:97});legs(s,sqLegs(u));const b=chestPoint(s,V(0,15.55,1.1));return hands(s,x=>({g:b.clone().add(V(x*2.55,0,0)),ax:V(-x,0,0),pole:rot(s.chestR,V(x*.12,-.35,1)),ext:-52,grip:.75}))}},
{id:'goblet',cam:[42,8,33],at:[0,8.4,.3],act:act('quads:1 glutes:.85 adduct:.5 abs:.45'),dur:[1.9,.3,1.3,.5],pk:1,
 build(){const d=G.dumbbell(.95,1.2);d.rotation.z=PI/2;const h=G.grp(d);return kit({add:{h}})},
 pose(u){const s=sq(u,{pit:24,a:32,t:97});legs(s,sqLegs(u,2.05,22));s.c=chestPoint(s,V(0,14.0,2.35));return hands(s,x=>({g:s.c.clone().add(V(x*.62,.42,0)),ax:V(-x*.2,.1,1),pole:V(x*.4,-1,.1),grip:.45}))},
 after(o,s){o.h.position.copy(s.c).add(V(0,-.3,0))}},
{id:'smithsquat',cam:[52,8,37],at:[0,8.9,0],act:act('quads:1 glutes:.85 adduct:.45'),dur:[1.9,.25,1.3,.55],pk:1,
 build:()=>kit({bar:smithBar([2.25,1.75])},smith(-.6)),
 pose(u){const a=mix(6,14,u),t=mix(8,90,u),s={pel:V(0,hipY(a,t),0)};const p=mix(2,18,u);s.pelR=eul(p+3*u);s.chestR=eul(p);s.headR=eul(p*.3);s.pel.z+=-.6-chestPoint(s,ON).z;const b=chestPoint(s,ON);
  legs(s,x=>({p:V(x*1.8,AN,s.pel.z-hipZ(a,t)),q:eul(0,x*16),pole:V(x*mix(.3,.5,u),0,1)}));const f=1.35;s.footL.p.z=s.footR.p.z=f;return hands(s,x=>({g:V(x*4.1,b.y,-.6),ax:V(-x,0,0),pole:V(x*.15,-1,-.45)}))}},
{id:'splitsmith',cam:[62,8,36],at:[0,8.6,.2],act:act('quads:1 glutes:.95 adduct:.4'),dur:[1.9,.3,1.3,.5],pk:1,
 build:()=>kit({bar:smithBar([2.25])},smith(-.75)),
 pose(u){const s=tall({y:mix(9.35,5.5,u),z:0,p:mix(2,7,u)});s.pel.z=-.75-(chestPoint(s,ON).z);split({fz:3.0,bz:-3.4})(s);const b=chestPoint(s,ON);return hands(s,x=>({g:V(x*4.1,b.y,-.75),ax:V(-x,0,0),pole:V(x*.15,-1,-.45)}))}},
{id:'bulgarian',cam:[64,8,34],at:[0,8,-.4],act:act('quads:1 glutes:.95 adduct:.4'),dur:[1.9,.3,1.3,.5],pk:1,
 build:()=>{const b=bench(0,8,3.9);b.rotation.y=PI/2;b.position.z=-5.6;return kit({db:1},b)},
 pose(u){const s=tall({y:mix(9.7,6.05,u),z:mix(-.2,-.9,u),p:mix(4,16,u),h:4});split({fz:1.7,bz:-5.2,top:4.98,bq:100})(s);return hands(s,dbHang)}},
{id:'lunge',cam:[60,8,34],at:[0,8.2,-.6],act:act('quads:1 glutes:.95 hams:.4'),dur:[1.6,.25,1.3,.5],pk:1,build:()=>kit({db:1}),
 pose(u){const k=Math.min(1,u*1.05),s=tall({y:mix(10.15,5.75,u)+Math.sin(u*PI)*.25,z:mix(-.15,-1.7,u),p:mix(1,8,u),h:3});s.footL={p:V(1.15,AN,0),q:eul(0,4),pole:V(.1,0,1)};const lift=Math.sin(Math.min(1,u*1.35)*PI)*1.1;s.footR={p:V(-1.15,mix(AN,1.72,k)+lift*.7,mix(0,-5.4,Math.min(1,u*1.25))),q:eul(mix(0,58,k)),toe:mix(0,56,k),pole:V(-.05,0,1)};return hands(s,dbHang)}},
{id:'walklunge',cam:[56,8,35],at:[0,8.2,.6],act:act('quads:1 glutes:.95 hams:.4'),dur:[1.5,.25,1.3,.45],pk:1,build:()=>kit({db:1}),
 pose(u){const s=tall({y:mix(10.15,5.7,u)+Math.sin(u*PI)*.3,z:mix(-.15,2.5,u),p:mix(1,6,u),h:3});const lift=Math.sin(Math.min(1,u*1.3)*PI);s.footL={p:V(1.15,AN+lift*1.2,mix(0,4.6,Math.min(1,u*1.3))),q:eul(-lift*14,4),pole:V(.1,.1,1)};s.footR={p:V(-1.15,mix(AN,1.72,u),0-0*u),q:eul(mix(0,58,u)),toe:mix(0,56,u),pole:V(-.05,0,1)};return hands(s,dbHang)}},
{id:'stepup',cam:[62,8,36],at:[0,9.6,.8],act:act('quads:1 glutes:.95 hams:.4'),dur:[1.5,.35,1.7,.4],pk:0,build:()=>kit({db:1},box(6,4.0,4.4,[0,2,2.9])),
 pose(u){const e=u*u*(3-2*u),s=tall({y:mix(9.75,14.35,e),z:mix(-.6,2.3,Math.min(1,u*1.25)),p:mix(16,2,u),h:4});s.footL={p:V(1.1,AN+4.27,2.5),q:eul(0,3),pole:V(.1,.1,1)};const l=Math.max(0,(u-.25)/.75);s.footR={p:V(-1.1,mix(1.25,AN+4.27,l)+Math.sin(l*PI)*.9,mix(-1.7,2.5,l*l)),q:eul(mix(35,0,l)),toe:mix(34,0,l),pole:V(-.05,0,1)};return hands(s,dbHang)}},
{id:'sumo',cam:[24,7,34],at:[0,8,0],act:act('quads:1 adduct:1 glutes:.9'),dur:[1.8,.3,1.3,.5],pk:1,
 build(){const d=G.dumbbell(.95,1.2);d.rotation.z=PI/2;return kit({add:{h:G.grp(d)}})},
 pose(u){const s=tall({y:mix(9.55,5.9,u),z:mix(-.2,-.7,u),p:mix(3,14,u),h:2});legs(s,x=>({p:V(x*3.7,AN,0),q:eul(0,x*42),pole:V(x*.95,0,.75)}));const c=chestPoint(s,V(0,14.9,.4));s.c=V(0,c.y-6.75,c.z+.55);return hands(s,x=>({g:s.c.clone().add(V(x*.5,.85,0)),ax:V(-x*.2,0,1),pole:V(x*.4,0,-1),grip:.6}))},
 after(o,s){o.h.position.copy(s.c)}},
{id:'hacksquat',cam:[74,9,37],at:[0,8.2,-.6],act:act('quads:1 glutes:.75 adduct:.45'),dur:[1.9,.25,1.4,.5],pk:1,
 build(){const L=-32,q=eul(L),up=rot(q,V(0,1,0)),r=G.grp(),car=G.grp();for(const x of[1,-1]){const a=V(x*2.5,1.0,1.1);r.add(G.rod(a,a.clone().addScaledVector(up,22.5),.24,M.steel));const e=a.clone().addScaledVector(up,22.5);r.add(G.beam([x*2.5,.25,e.z],[x*2.5,e.y,e.z],.7,.7),G.beam([x*2.5,.25,4.4],[x*2.5,.25,e.z-.6],.7,.5),G.feet([x*2.5,4.2],[x*2.5,e.z-.4]))}
  const e=V(0,1,1.1).addScaledVector(up,22.5);r.add(G.beam([-2.5,e.y,e.z],[2.5,e.y,e.z],.6,.6),G.beam([-2.5,.25,e.z],[2.5,.25,e.z],.6,.6),G.beam([-2.5,.25,4.2],[2.5,.25,4.2],.6,.6));
  const pl=G.grp(new T.Mesh(new T.BoxGeometry(5.6,.3,5),M.frameL));pl.children[0].castShadow=pl.children[0].receiveShadow=true;pl.position.set(0,1.55,2.7);pl.rotation.x=22*deg;r.add(pl);
  car.add(backPad(V(),0,8.8,3.4,.98,-1));for(const x of[1,-1]){const sp=G.pad(1.25,1.0,2.6,[x*1.55,6.05,.1]);car.add(sp,G.beam([x*2.5,5.6,-2.2],[x*2.5,7.2,-2.2],.6,.6),G.rod([x*2.5,1.2,-2.2],[x*5,1.2,-2.2],.25,M.steel),G.rod([x*2.35,6.6,-.4],[x*2.35,6.6,1.7],.16,M.rubber),G.beam([x*2.35,6.6,-2.2],[x*2.35,6.6,-.3],.3,.3,M.frameL));[3.2,3.75].forEach(o=>{const p=G.plate(2.25,.5);p.position.set(x*o,1.2,-2.2);car.add(p)})}car.add(G.beam([-2.5,5.6,-2.2],[2.5,5.6,-2.2],.6,.5),G.beam([-2.5,1.2,-2.2],[2.5,1.2,-2.2],.6,.5));car.quaternion.copy(q);r.add(car);return Object.assign(r,{car,up})},
 pose(u){const q=eul(-32),up=rot(q,V(0,1,0)),h=V(0,2.35,2.2).addScaledVector(up,mix(9.15,4.7,u)).add(V(0,0,-.35)),s={pel:h,pelR:q,chestR:eul(-31),headR:eul(-20)};
  legs(s,x=>({p:V(x*1.75,2.42,2.35),q:eul(22,x*14),pole:V(x*.35,.35,1)}));return hands(s,x=>({g:h.clone().add(rot(q,V(x*2.35,6.6,.9))),ax:rot(q,V(0,0,1)).multiplyScalar(-1).negate().applyAxisAngle(V(0,1,0),0),pole:V(x,-.6,-.2)}))},
 after(o,s){o.car.position.copy(s.pel)}},
{id:'adductor',cam:[22,12,32],at:[0,7.6,1.4],act:act('adduct:1'),dur:[1.3,.5,1.8,.35],pk:1,build:()=>abMachine(1),
 pose:u=>abPose(mix(44,9,u)),after(o,s){o.set(s.a)}},
{id:'abductor',cam:[80,14,32],at:[0,7.6,1.4],act:act('abduct:1 glutes:.55'),dur:[1.3,.5,1.8,.35],pk:1,build:()=>abMachine(-1),
 pose:u=>abPose(mix(8,42,u)),after(o,s){o.set(s.a)}},
// ---------------- задня поверхня й сідниці
{id:'legcurl',cam:[-76,14,32],at:[0,5.6,-1.6],act:act('hams:1 calves:.4'),dur:[1.3,.45,1.9,.35],pk:1,
 build(){const arm=G.grp(),r=G.grp(G.pad(3.4,.9,7.4,[0,4.4,3.2]),G.pad(3.4,.9,4.6,[0,4.25,-2.3],10*deg),G.beam([0,3.6,-4],[0,3.6,6.4],.7,.6),G.beam([0,.3,5],[0,3.5,5],.7,.6),G.beam([0,.3,-3],[0,3.5,-3],.7,.6),G.beam([-2.2,.25,5],[2.2,.25,5],.6,.7),G.beam([-2.2,.25,-3],[4.6,.25,-3],.6,.7),G.feet([-2.2,5],[2.2,5],[-2.2,-3],[4.6,-3]),arm);const t=G.stack(5.4,-1.2,14,5,1);for(const o of[4,6.8])r.add(G.beam([o,.2,-1.2],[o,20.8,-1.2],.5,1));r.add(t,G.beam([3.8,20.7,-1.2],[7,20.7,-1.2],.5,1));
  for(const x of[1,-1])r.add(G.rod([x*2,4.1,5.6],[x*2,3,6.6],.17,M.rubber));arm.position.set(0,5.0,-4.75);arm.add(G.beam([2.3,0,0],[2.3,.35,-4.1],.45,.5,M.frameL),G.roller([-2.1,.95,-4.1],[2.3,.95,-4.1],.5));const c=G.rod([2.7,0,0],[3.05,0,0],1.05,M.frameL,40);arm.add(c);return Object.assign(r,{arm,t})},
 pose(u){const f=mix(4,112,u),s={pel:V(0,5.85,0),pelR:eul(96),chestR:eul(88),headR:eul(62)};s.f=f;legs(s,x=>({th:V(x*.02,-.16,-1),sh:V(0,sin(f),-cos(f)),pt:12,pole:V(0,-1,0)}));return hands(s,x=>({g:V(x*2,3.55,6.1),ax:V(0,.7,-.75),pole:V(x,.1,.2)}))},
 after(o,s){o.arm.rotation.x=(s.f-6)*deg;o.t.lift(s.f/112*3.4)}},
{id:'hipthrust',cam:[74,9,33],at:[0,5,1.6],act:act('glutes:1 hams:.6 quads:.35'),dur:[1.2,.6,1.7,.4],pk:1,
 build:()=>{const b=bench(0,9,3.35);b.rotation.y=PI/2;b.position.z=-3.6;const bar=G.barbell([2.25]);bar.add(G.roller([-1.7,0,0],[1.7,0,0],.42));return kit({bar},b)},
 pose(u){const p=mix(-38,-92,u),hy=mix(2.7,5.05,u),pv=V(0,4.35,-2.9),q=eul(p),s={pel:V(),pelR:eul(p+mix(-4,2,u)),chestR:q,headR:eul(mix(-20,-62,u))};s.pel=V(0,hy,0);const c=chestPoint(s,V(0,14.3,-.95));s.pel.z+=pv.z-c.z;s.pel.y+=(pv.y-c.y)*.9;
  legs(s,x=>({p:V(x*1.6,AN,mix(5.0,5.0,u)),q:eul(0,x*12),pole:V(x*.35,1,.2)}));const b=s.pel.clone().add(rot(eul(p),V(0,.75,1.62)));return hands(s,x=>({g:b.clone().add(V(x*3.1,0,0)),ax:V(-x,0,0),pole:V(x,.1,-.6)}))}},
{id:'machinebridge',cam:[74,9,33],at:[0,5,1.6],act:act('glutes:1 hams:.6 quads:.35'),dur:[1.2,.6,1.7,.4],pk:1,
 build(){const bar=G.grp(G.roller([-1.9,0,0],[1.9,0,0],.6),G.rod([-3.4,0,0],[3.4,0,0],.17,M.steel)),lv=G.grp();const r=G.grp(G.pad(4.6,3.4,1.1,[0,3.2,-3.9]),G.beam([-3.4,.25,-4.6],[-3.4,.25,7.4],.7,.5),G.beam([3.4,.25,-4.6],[3.4,.25,7.4],.7,.5),G.beam([-3.4,.25,-4.4],[3.4,.25,-4.4],.7,.5),G.beam([-3.4,.25,7.2],[3.4,.25,7.2],.7,.5),G.beam([-1.6,.3,-4.4],[-1.6,3,-4.4],.6,.5),G.beam([1.6,.3,-4.4],[1.6,3,-4.4],.6,.5),lv);const pl=new T.Mesh(new T.BoxGeometry(6,.2,3.6),M.frameL);pl.position.set(0,.3,5.2);pl.receiveShadow=pl.castShadow=true;r.add(pl);
  for(const x of[1,-1]){const b=G.beam([x*3.4,0,0],[x*3.4,0,1],.5,.5,M.frameL);lv.add(b);r.add(G.beam([x*3.4,.3,-4.4],[x*3.4,2.6,-4.4],.6,.6));const p=G.plate(2.0,.5);p.userData.x=x;lv.add(p)}return kit({bar,add:{lv}},r)},
 pose(u){return M1.find(m=>m.id=='hipthrust').pose(u)},
 after(o,s,t){const b=o.k.bar.position,pv=V(0,2.6,-4.4);o.lv.children.forEach(c=>{if(c.userData.x)c.position.set(c.userData.x*4,b.y*.5+1.3,(b.z+pv.z)/2);else{const x=c.position.x>0?3.4:-3.4,a=V(x,pv.y,pv.z),d=V(x,b.y,b.z).sub(a),l=d.length();c.position.copy(a).addScaledVector(d,.5);c.scale.set(1,l,1);c.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}})}},
{id:'rdl',cam:[112,9,36],at:[0,8.6,.2],act:act('hams:1 glutes:.95 erectors:.7 lats:.4'),dur:[2,.25,1.4,.5],pk:1,build:()=>kit({bar:G.barbell([2.25,1.75])}),
 pose(u){const s=hinge(mix(0,68,u),mix(2,5,u),mix(3,31,u),{pp:-3*u,hk:.5});legs(s,stand(1.4,8));const c=chestPoint(s,V(0,15.0,.2));return hands(s,x=>({g:V(x*2.5,c.y-6.3,mix(1.3,1.15,u)),ax:V(-x,0,0),pole:V(x*.4,0,-1),shrug:-5}))}},
{id:'dbrdl',cam:[112,9,35],at:[0,8.6,.2],act:act('hams:1 glutes:.95 erectors:.7'),dur:[2,.25,1.4,.5],pk:1,build:()=>kit({db:1}),
 pose(u){const s=hinge(mix(0,66,u),mix(2,5,u),mix(3,31,u),{pp:-3*u,hk:.5});legs(s,stand(1.4,8));const c=chestPoint(s,V(0,15.0,.2));return hands(s,x=>({g:V(x*mix(1.9,1.5,u),c.y-6.3,mix(1.5,1.4,u)),ax:V(-x,0,mix(.3,.15,u)),pole:V(x*.4,0,-1),shrug:-5}))}},
{id:'slrdl',cam:[104,9,36],at:[0,8.4,-1],act:act('hams:1 glutes:1 erectors:.55 abduct:.45'),dur:[2,.3,1.5,.5],pk:1,build:()=>kit({db:1}),
 pose(u){const p=mix(0,76,u),s=hinge(p,mix(2,6,u),mix(3,20,u),{hk:.4});s.pel.x=.9;s.footL={p:V(1.1,AN,0),q:eul(0,3),pole:V(.05,0,1)};const b=mix(0,82,u);s.footR={th:V(-.03,-cos(b),-sin(b)),sh:V(-.03,-cos(b+mix(4,10,u)),-sin(b+mix(4,10,u))),pt:mix(0,20,u)};const c=chestPoint(s,V(0,15.0,.2));return hands(s,x=>({g:V(.9+x*mix(1.9,1.6,u),c.y-6.3,c.z+mix(.4,.15,u)),ax:V(-x,0,.2),pole:V(x*.4,0,-1)}))}},
{id:'hyperext',x:[[0,.6,-8]],cam:[74,9,34],at:[0,8.4,.6],act:act('erectors:1 glutes:.95 hams:.8'),dur:[1.4,.4,1.9,.35],pk:1,
 build(){const h=V(0,8.6,0),r=G.grp();for(const x of[1,-1]){const p=G.pad(1.7,2.6,.95,[x*1.1,7.75,1.05],-0.7);r.add(p)}r.add(G.beam([0,.3,1.6],[0,6.9,1.6],.7,.7),G.beam([0,1.6,-6.2],[0,6.7,1.4],.6,.6),G.beam([0,.25,-7],[0,.25,3],.7,.5),G.beam([-2.2,.25,-6.8],[2.2,.25,-6.8],.5,.7),G.beam([-2.2,.25,2.8],[2.2,.25,2.8],.5,.7),G.feet([-2.2,-6.8],[2.2,-6.8],[-2.2,2.8],[2.2,2.8]),G.roller([-2,2.9,-7.35],[2,2.9,-7.35],.5));const pl=new T.Mesh(new T.BoxGeometry(4.6,.25,2.6),M.frameL);pl.position.set(0,1.0,-5.9);pl.rotation.x=.72;pl.castShadow=pl.receiveShadow=true;r.add(pl,G.beam([0,1.7,-6.9],[0,2.9,-7.4],.4,.4));return kit({},r)},
 pose(u){const p=mix(118,48,u),s={pel:V(0,8.35,0),pelR:eul(mix(82,46,u)),chestR:eul(p),headR:eul(p-8)};legs(s,x=>({th:V(x*.04,-.71,-.71),sh:V(0,-.71,-.71),q:eul(44,x*5),pole:V(0,-.7,.7)}));return hands(s,x=>({ua:V(x*.55,-.72,.42),fa:V(-x*.78,.18,.42),ax:V(x*.3,1,0),grip:.35}))}},
{id:'pullthrough',cam:[74,9,37],at:[0,8.4,-1.4],act:act('glutes:1 hams:.9 erectors:.5'),dur:[1.3,.5,1.9,.35],pk:0,
 build:()=>kit({cab:[{col:column(0,-10.5,1.4),to:'M',h:'rope'}]}),
 pose(u){const s=hinge(mix(68,-2,u),mix(5,2,u),mix(33,3,u),{hk:.4});legs(s,stand(2.1,14));const g=vm(V(0,5.35,-1.7),V(0,8.35,1.75),u);g.z+=Math.sin(u*PI)*.6;return hands(s,x=>({g:g.clone().add(V(x*.35,0,0)),ax:V(-x*.15,.75,.6),pole:V(x*.6,0,-1)}))}},
{id:'kbswing',cam:[62,8,38],at:[0,8.8,.8],act:act('glutes:1 hams:.85 erectors:.5 abs:.4'),dur:[.75,.12,.8,.12],pk:0,
 build(){const b=new T.Mesh(new T.SphereGeometry(1.02,32,24),M.rubber);b.scale.y=.95;b.castShadow=true;const h=new T.Mesh(new T.TorusGeometry(.62,.17,14,32,PI),M.steel);h.position.y=.82;h.castShadow=true;const k=G.grp(b,h);const o=G.grp(k);b.position.y=-1.4+.0;h.position.y=-.62;k.children.forEach(c=>c.position.y-=0);return kit({add:{kb:o}})},
 pose(u){const s=hinge(mix(62,-3,u),mix(12,2,u),mix(40,3,u),{hk:.35});legs(s,stand(2.2,16));const c=chestPoint(s,V(0,15,.3)),a=mix(-24,92,u);const d=D(a);s.g=c.clone().addScaledVector(d,6.25);s.d=d;return hands(s,x=>({g:s.g.clone().add(V(x*.36,0,0)),ax:V(-x,0,0),pole:V(x*.7,-.3,-.4)}))},
 after(o,s){o.kb.position.copy(s.g);o.kb.quaternion.setFromUnitVectors(V(0,-1,0),s.d)}},
{id:'goodmorning',cam:[72,9,36],at:[0,8.8,.2],act:act('hams:1 erectors:.9 glutes:.8'),dur:[2,.25,1.4,.5],pk:1,build:()=>kit({bar:G.barbell([1.75])}),
 pose(u){const s=hinge(mix(0,66,u),mix(2,5,u),mix(3,32,u),{pp:-2*u,hk:.55});legs(s,stand(1.7,10));const b=chestPoint(s,ON);return hands(s,x=>({g:b.clone().add(V(x*3.9,0,0)),ax:V(-x,0,0),pole:rot(s.chestR,V(x*.15,-1,-.45))}))}},
{id:'cablekick',cam:[70,8,38],at:[0,8.6,1.4],act:act('glutes:1 hams:.55'),dur:[1.2,.5,1.7,.35],pk:1,
 build:()=>kit({cab:[{col:column(0,8.2,1.4),to:'L',h:'none',pt:(s,o)=>o.ankleL.clone().add(V(0,.45,0))}]}),
 pose(u){const s=hinge(mix(18,30,u),5,12,{hk:.4});s.footR={p:V(-1.1,AN,0),q:eul(0,-4),pole:V(-.05,0,1)};const b=mix(-14,52,u);s.footL={th:V(.04,-cos(b),-sin(b)),sh:V(.02,-cos(b+14),-sin(b+14)),pt:6};return hands(s,x=>({g:V(x*1.6,13.0,6.9),ax:V(-x*.2,1,0),pole:V(x*.7,-1,0)}))}},
// ---------------- литки
{id:'calf',cam:[128,7,36],at:[0,9.4,0],act:act('calves:1'),dur:[1.1,.5,1.6,.35],pk:1,
 build(){const car=G.grp(),r=G.grp(car);for(const x of[1,-1]){car.add(G.pad(1.3,1.05,2.8,[x*1.55,0,.1]),G.beam([x*1.55,.55,1.2],[x*1.55,.55,4.4],.5,.5,M.frameL),G.rod([x*1.55,-.3,2.6],[x*1.55,-1.6,3],.17,M.rubber));r.add(G.beam([x*1.75,.2,5.6],[x*1.75,21,5.6],.6,1.1))}car.add(G.beam([-1.75,.55,4.6],[1.75,.55,4.6],.6,.7,M.frameL));const t=G.stack(0,5.6,14,7,-1);r.add(t,G.beam([-2,20.9,5.6],[2,20.9,5.6],.6,1.1),G.beam([-2.6,.22,5.6],[2.6,.22,5.6],.5,1.2),G.beam([-2.2,.25,-2],[-2.2,.25,5.6],.6,.5),G.beam([2.2,.25,-2],[2.2,.25,5.6],.6,.5));const st=new T.Mesh(new T.BoxGeometry(5.2,1.1,2.2),M.frame);st.position.set(0,.75,1.9);st.castShadow=st.receiveShadow=true;r.add(st);return Object.assign(r,{car,t})},
 pose(u){return calfPose(u,1.3,V(0,0,1.0),x=>({g:null}))},after(o,s){const y=chestPoint(s,V(0,16.55,0)).y;o.car.position.set(0,y,.3);o.t.lift(Math.max(0,s.lift*1.0))}},
{id:'smithcalf',cam:[128,7,38],at:[0,9.4,0],act:act('calves:1'),dur:[1.1,.5,1.6,.35],pk:1,
 build(){const st=new T.Mesh(new T.BoxGeometry(5.2,1.1,2.2),M.frame);st.position.set(0,.75,1.9);st.castShadow=st.receiveShadow=true;return kit({bar:smithBar([2.25,1.75])},smith(-.6),st)},
 pose(u){const s=calfPose(u,1.3,V(0,0,1));const b=chestPoint(s,ON);return hands(s,x=>({g:b.clone().add(V(x*4,0,0)),ax:V(-x,0,0),pole:V(x*.15,-1,-.45)}))}},
{id:'singlecalf',cam:[118,7,35],at:[0,8.6,.2],act:act('calves:1'),dur:[1.1,.5,1.6,.35],pk:1,
 build(){const st=new T.Mesh(new T.BoxGeometry(5.2,1.1,2.2),M.frame);st.position.set(0,.55,1.9);st.castShadow=st.receiveShadow=true;const post=G.grp(G.beam([-4.2,.2,1.4],[-4.2,20,1.4],.7,.7),G.feet([-4.2,1.4,2.6,2.6]));return kit({db:1,one:1},st,post)},
 pose(u){const s=calfPose(u,1.1,V(0,0,1));s.footR={th:V(-.05,-1,.12),sh:V(.12,-.62,-.78),pt:20};s.pel.x=.35;s.handL=dbHang(1);s.handR={g:V(-3.85,13.4,1.5),ax:V(0,1,0),pole:V(-.4,-1,-.4)};return s}},
{id:'seatedcalf',cam:[62,9,31],at:[0,6.6,1.4],act:act('calves:1'),dur:[1.1,.5,1.6,.35],pk:1,
 build(){const lv=G.grp(),r=G.grp(G.pad(3.2,.9,3.4,[0,4.4,-.3]),G.beam([0,.3,-.6],[0,3.9,-.6],.7,.7),G.beam([0,.25,-2.2],[0,.25,7.8],.7,.5),G.beam([-2,.25,-2],[2,.25,-2],.5,.7),G.beam([-2,.25,7.6],[2,.25,7.6],.5,.7),G.feet([-2,-2],[2,-2],[-2,7.6],[2,7.6]),G.beam([0,.3,7],[0,6.6,7],.6,.6),lv);const st=new T.Mesh(new T.BoxGeometry(4.6,.9,1.6),M.frame);st.position.set(0,1.0,5.6);st.castShadow=st.receiveShadow=true;r.add(st);
  lv.position.set(0,6.6,7);lv.add(G.beam([0,0,0],[0,1.0,-4],.5,.5,M.frameL),G.beam([0,0,0],[0,.6,2.6],.5,.5,M.frameL),G.roller([-2.2,.75,-3],[2.2,.75,-3],.62),G.rod([-2,1.4,-3.9],[2,1.4,-3.9],.16,M.rubber),G.rod([-2,.6,2.4],[2,.6,2.4],.22,M.steel));for(const x of[1,-1]){const p=G.plate(1.75,.45);p.position.set(x*.9,.6,2.4);lv.add(p)}return Object.assign(r,{lv})},
 pose(u){const e=mix(-.55,1.0,u),s=seat({y:5.85,z:-.3,p:4,h:4});legs(s,x=>({p:V(x*1.3,2.1+e,3.95),q:eul(mix(-20,34,u)),toe:mix(-20,30,u)*.9,pole:V(0,1,.4)}));s.e=e;return hands(s,x=>({g:V(x*1.5,8.0+e*.85,3.15),ax:V(-x,0,0),pole:V(x*.7,-1,-.3)}))},
 after(o,s){o.lv.rotation.x=(s.e*13+1)*deg}},
];
function calfPose(u,w,z){const e=mix(-.55,1.25,u),s=tall({y:10.72+e,z:-.1,p:1});s.lift=e+.55;legs(s,x=>({p:V(x*w,1.98+e,0),q:eul(mix(-20,40,u),x*4),toe:mix(-18,36,u),pole:V(0,0,1)}));return hands(s,x=>({g:V(x*1.55,chestPoint(s,V(0,16.55,0)).y-1.0,3.1),ax:V(0,1,-.2),pole:V(x*.5,-1,.1)}))}
function abMachine(dir){const g=G.grp(G.pad(3.4,.95,3.8,[0,4.55,.4]),G.pad(3.3,8.2,.95,[0,8.7,-2.3],-13*deg),G.beam([0,.3,.2],[0,4,.2],.8,.8),G.beam([0,.25,-3.4],[0,.25,3.2],.8,.5),G.beam([-2.4,.25,-3.2],[2.4,.25,-3.2],.6,.6),G.beam([-2.4,.25,3],[2.4,.25,3],.6,.6),G.feet([-2.4,-3.2],[2.4,-3.2],[-2.4,3],[2.4,3]),G.beam([0,3.6,-1.6],[0,9,-3],.6,.6)),L=[1,-1].map(x=>{const a=G.grp();a.position.set(x*1.0,5.7,0);const o=dir>0?-.95:.95;a.add(G.beam([0,-1.4,.2],[0,-1.4,5.2],.45,.5,M.frameL),G.beam([x*o,-1.4,4.6],[x*o,.2,4.6],.35,.35,M.frameL),G.pad(.6,1.7,2.2,[x*o,.1,4.5]),G.rod([0,-4.2,5.2],[0,-1.4,5.1],.2,M.steel),G.rod([x*-.7,-4.25,5.4],[x*.7,-4.25,5.4],.22,M.rubber));g.add(a);return a});for(const x of[1,-1])g.add(G.rod([x*2.2,4.4,-.6],[x*2.2,6.4,-.6],.18,M.rubber));return Object.assign(g,{set(a){L.forEach((l,i)=>l.rotation.y=(i?-1:1)*a*deg)}})}
function abPose(a){const s=seat({y:6.05,z:-.2,p:-12,c:-10,h:-2});s.a=a;legs(s,x=>{const d=V(x*sin(a),0,cos(a));return{th:d.clone().add(V(0,-.02,0)),sh:V(x*sin(a)*.1,-1,cos(a)*.12),q:eul(0,x*a),pole:V(0,1,0)}});return hands(s,x=>({g:V(x*2.2,6.1,-.6),ax:V(0,1,.1),pole:V(x*.7,-.1,-1)}))}
