// Файл 3: груди, спина, плечі, руки, хват
import {V,mix,sin,cos,AN,D,ua,hands,legs,act,solve,stand,hipY,hipZ,tall,hinge,seat,seatLegs,lie,benchLegs,onHip,bench,backPad,incline,mat,uprights,box,column,kit,eul,deg,G,M,T,chestPoint,rot,vm} from './kit.js';
import {smith,smithBar} from './m-legs.js';
const PI=Math.PI,bb=(...p)=>G.barbell(p);
// EZ/коротка штанга
const shortBar=(p=[1.3])=>{const g=G.grp(G.rod([-4.1,0,0],[4.1,0,0],.14,M.knurl));for(const s of[1,-1]){g.add(G.rod([s*4.1,0,0],[s*6.2,0,0],.24,M.steel),G.rod([s*4.05,0,0],[s*4.25,0,0],.38,M.ring));let x=4.4;p.forEach(r=>{const q=G.plate(r,.4);q.position.x=s*(x+.2);g.add(q);x+=.45});g.add(G.rod([s*x,0,0],[s*(x+.3),0,0],.38,M.dark))}return g};
// жим у системі грудної клітки: a внизу, b вгорі [x,y,z] у координатах тіла
const press=(s,u,a,b,o={})=>{const g=x=>{const p=chestPoint(s,V(0,mix(a[1],b[1],u),mix(a[2],b[2],u)));p.x=x*mix(a[0],b[0],o.pw?Math.pow(u,o.pw):u);return p};return hands(s,x=>({g:g(x),ax:rot(s.chestR,V(-x,0,0)).add(V(0,0,o.tw?x*0+o.tw:0)),pole:rot(s.chestR,V(x*(o.px??1),-(o.py??.7),-(o.pz??.35))),prot:o.prot??-14}))};
const fly=(s,u,o)=>hands(s,x=>{const a=mix(o.a0,o.a1,u),e=mix(o.e0??26,o.e1??16,u),f=o.f??88,U=ua(x,f,a),F=ua(x,f,a-e);return{ua:U,fa:F,ax:V(0,1,0),prot:mix(-12,4,u),pole:V(x*.6,-.2,-1)}});
const legsSeat=(s,o={})=>legs(s,seatLegs(o.w??1.9,o.yaw??12,o.z??4.0));
const kneel=(s,z=0)=>legs(s,x=>({p:V(x*1.25,.95,z-4.7),q:eul(88),toe:0,pole:V(0,-.6,1)}));
const xover=(h)=>[column(10.4,0,h),column(-10.4,0,h)];
const HB=5.42;
export const M2=[
// ---------------- груди
{id:'inclinebench',cam:[40,18,38],act:act('chestU:1 chest:.6 deltF:.85 triceps:.6'),dur:[1.9,.3,1.2,.5],pk:1,build:()=>kit({bar:bb(2.25,1.75)},incline(32),uprights(-7.6,13.6,12.2)),
 pose(u){const s=lie(HB,32,4);legsSeat(s);return press(s,1-u,[4.05,14.3,1.7],[4.05,14.6,6.55])}},
{id:'smithincline',cam:[44,16,38],act:act('chestU:1 chest:.6 deltF:.85 triceps:.6'),dur:[1.9,.3,1.2,.5],pk:1,build:()=>{const i=incline(32),b=smith(0,6);b.position.z=0;const g=kit({bar:smithBar([2.25])},i,b);g.sm=b;return g},
 pose(u){const s=lie(HB,32,4);legsSeat(s);const lo=chestPoint(s,V(0,14.35,1.75)),y=mix(lo.y+4.1,lo.y,u);s.z=lo.z;return hands(s,x=>({g:V(x*4.05,y,lo.z),ax:V(-x,0,0),pole:rot(s.chestR,V(x,-.8,-.2)),prot:-10}))},after(o,s){o.sm.position.z=s.z}},
{id:'inclinedb',cam:[38,16,36],act:act('chestU:1 chest:.6 deltF:.85 triceps:.6'),dur:[1.9,.3,1.3,.45],pk:1,build:()=>kit({db:1},incline(32)),
 pose(u){const s=lie(HB,32,4);legsSeat(s);return press(s,1-u,[4.4,14.4,1.75],[2.7,14.7,6.6],{pw:1.3})}},
{id:'dbbench',cam:[40,22,34],act:act('chest:1 chestU:.55 deltF:.7 triceps:.6'),dur:[1.9,.3,1.3,.45],pk:1,build:()=>kit({db:1},bench()),
 pose(u){const s=lie();legs(s,benchLegs);return press(s,1-u,[4.4,14.0,1.75],[2.7,14.5,6.6],{pw:1.3})}},
{id:'dbfly',cam:[36,20,34],act:act('chest:1 chestU:.6 deltF:.5'),dur:[2.1,.35,1.4,.4],pk:1,build:()=>kit({db:1},bench()),
 pose(u){const s=lie();legs(s,benchLegs);return fly(s,1-u,{a0:92,a1:10,e0:30,e1:12})}},
{id:'inclinefly',cam:[36,16,36],act:act('chestU:1 chest:.65 deltF:.55'),dur:[2.1,.35,1.4,.4],pk:1,build:()=>kit({db:1},incline(32)),
 pose(u){const s=lie(HB,32,4);legsSeat(s);return fly(s,1-u,{a0:90,a1:10,e0:30,e1:12})}},
{id:'pecdeck',cam:[34,12,36],act:act('chest:1 chestU:.55 deltF:.4'),dur:[1.3,.5,2,.35],pk:1,build:()=>pecMachine(0),
 pose(u){const s=seat({y:5.6,z:-.2,p:-6,c:-4});legsSeat(s,{w:1.8,z:3.9});return fly(s,u,{a0:84,a1:12,e0:24,e1:22,f:86})},after(o,s,O){o.set(O)}},
{id:'cablefly',cam:[24,8,42],act:act('chest:1 chestU:.4 deltF:.45'),dur:[1.4,.5,1.9,.35],pk:1,build(){const[a,b]=xover(19.4);return kit({cab:[{col:a,to:'L',h:'d'},{col:b,to:'R',h:'d'}]},a,b)},
 pose(u){const s=tall({y:10.05,z:-.3,p:8,c:mix(13,17,u),h:6});s.footL={p:V(1.2,AN,1.7),q:eul(0,4),pole:V(.05,0,1)};s.footR={p:V(-1.3,1.25,-2.2),q:eul(32,-6),toe:30,pole:V(-.05,0,1)};return hands(s,x=>({g:vm(V(x*6.0,15.0,1.0),V(x*.55,10.6,4.9),u).add(V(x*Math.sin(u*PI)*1.2,0,Math.sin(u*PI)*.9)),ax:V(x*.2,.6,.6),pole:V(x*.8,.35,-.7),prot:mix(-10,8,u)}))}},
{id:'lowfly',cam:[24,8,42],act:act('chestU:1 chest:.6 deltF:.7'),dur:[1.4,.5,1.9,.35],pk:1,build(){const[a,b]=xover(1.6);return kit({cab:[{col:a,to:'L',h:'d'},{col:b,to:'R',h:'d'}]},a,b)},
 pose(u){const s=tall({y:10.05,z:-.3,p:4,c:mix(6,2,u),h:2});s.footL={p:V(1.2,AN,1.7),q:eul(0,4),pole:V(.05,0,1)};s.footR={p:V(-1.3,1.25,-2.2),q:eul(32,-6),toe:30,pole:V(-.05,0,1)};return hands(s,x=>({g:vm(V(x*4.6,9.7,.7),V(x*.6,15.0,5.3),u).add(V(x*Math.sin(u*PI)*.9,-Math.sin(u*PI)*.4,Math.sin(u*PI)*.9)),ax:V(x,.25,-.2),pole:V(x*.5,-.9,-.5),prot:mix(-6,8,u)}))}},
{id:'pushup',cam:[62,12,34],act:act('chest:1 triceps:.7 deltF:.6 abs:.4'),dur:[1.7,.25,1.2,.35],pk:1,build:()=>kit({},mat(19,7,-1)),
 pose(u){const p=mix(70.5,86.5,u),q=eul(p),s={pelR:q,chestR:q,headR:eul(p-16)};const A=V(0,1.9,-9.2);s.pel=A.clone().add(rot(q,V(0,9.42,.0)));legs(s,x=>({p:V(x*1.0,1.9,-9.2),q:eul(74),toe:60,pole:V(0,-1,.3)}));return hands(s,x=>({g:V(x*3.05,.42,5.0),ax:V(-x,0,.25),pole:V(x*.75,.5,-1),grip:.06,ext:72,prot:mix(4,-12,u)}))}},
{id:'chestpress',cam:[42,12,36],act:act('chest:1 chestU:.5 deltF:.65 triceps:.6'),dur:[1.3,.35,1.9,.4],pk:0,build:()=>leverMachine({pv:[0,17.6,-1.4],back:1}),
 pose(u){const s=seat({y:5.6,z:-.2,p:-10,c:-8,h:-2});legsSeat(s,{z:3.9});return press(s,u,[3.7,14.0,2.4],[2.75,14.3,6.5],{py:.55,pz:.2})},after(o,s,O){o.set(O)}},
// ---------------- спина
{id:'row',cam:[74,9,36],act:act('trapsM:1 lats:.95 rotator:.6 biceps:.5 deltR:.55'),dur:[1.3,.45,1.9,.35],pk:1,
 build(){const c=column(0,11.6,6.1);const pl=[1,-1].map(x=>{const m=new T.Mesh(new T.BoxGeometry(1.7,3.2,.25),M.frameL);m.position.set(x*1.25,3.1,7.35);m.rotation.x=-.55;m.castShadow=true;return m});return kit({cab:[{col:c,to:'M',h:'v'}]},c,G.pad(3,.85,6.4,[0,3.6,.6]),G.beam([0,.3,-1.6],[0,3.2,-1.6],.7,.6),G.beam([0,3,-2.2],[0,3,8.6],.7,.5),G.beam([0,.3,7.6],[0,3,7.6],.7,.6),G.beam([0,.25,-2.4],[0,.25,11],.7,.5),G.beam([-1.8,.25,-2.4],[1.8,.25,-2.4],.5,.7),G.beam([-1.6,3,7.6],[1.6,3,7.6],.5,.5),...pl)},
 pose(u){const s={pel:V(0,5.0,-.6),pelR:eul(mix(8,-2,u)),chestR:eul(mix(14,-5,u)),headR:eul(mix(8,0,u))};legs(s,x=>({p:V(x*1.25,3.4,6.75),q:eul(-32,x*4),pole:V(x*.12,1,.15)}));return hands(s,x=>({g:vm(V(x*.55,9.6,5.7),V(x*.55,8.7,1.55),u),ax:V(-x*.1,1,.1),pole:V(x*.4,-1,-.35),prot:mix(10,-16,u)}))}},
{id:'dbrow',cam:[62,10,33],act:act('lats:1 trapsM:.85 biceps:.5 deltR:.55 rotator:.5'),dur:[1.3,.4,1.8,.35],pk:1,build:()=>{const b=bench(1.6,11.5);b.position.x=-1.5;return kit({db:1,one:1},b)},
 pose(u){const p=76,s={pel:V(-.35,9.0,-2.2),pelR:eul(p-4),chestR:eul(p,0,0).multiply(eul(0,mix(6,-10,u),0)),headR:eul(48)};s.footL={p:V(2.2,AN,-1.6),q:eul(0,14),pole:V(.25,0,1)};s.footR={p:V(-1.5,5.25,-6.2),q:eul(92),pole:V(0,-1,1)};const sh=chestPoint(s,V(2.17,15.0,.2));s.handL={g:V(sh.x+.35,mix(sh.y-6.25,sh.y-1.7,u),mix(sh.z+.2,sh.z-2.7,u)),ax:V(0,0,1),pole:V(.35,.5,-1),prot:mix(8,-14,u)};s.handR={g:V(-1.6,4.62,5.4),ax:V(1,0,.4),pole:V(-.5,.2,-.6),grip:.05,ext:62};return s}},
{id:'bbrow',cam:[62,9,36],act:act('lats:1 trapsM:1 deltR:.55 biceps:.5 erectors:.45'),dur:[1.3,.35,1.8,.35],pk:1,build:()=>kit({bar:bb(2.25)}),
 pose(u){const s=hinge(mix(57,53,u),6,33,{hk:.5});legs(s,stand(1.5,9));const sh=chestPoint(s,V(0,15,.2)),b=chestPoint(s,V(0,12.0,1.75));return hands(s,x=>({g:vm(V(x*3,sh.y-6.0,sh.z+.1),V(x*3,b.y,b.z),u),ax:V(-x,0,0),pole:V(x*.5,.4,-1),prot:mix(8,-14,u)}))}},
{id:'tbarrow',cam:[62,10,37],act:act('trapsM:1 lats:.95 deltR:.55 biceps:.5 erectors:.45'),dur:[1.3,.35,1.8,.35],pk:1,
 build(){const lv=G.grp(G.rod([0,0,0],[0,0,20],.15,M.steel),G.rod([0,0,17],[0,0,20.4],.25,M.steel),G.rod([-.62,.3,14.4],[-.62,.3,15.6],.17,M.rubber),G.rod([.62,.3,14.4],[.62,.3,15.6],.17,M.rubber),G.rod([-.62,.3,14.5],[.62,.3,14.5],.12,M.steel));[17.8,18.3].forEach(z=>{const p=G.plate(1.75,.42);p.rotation.y=PI/2;p.position.z=z;lv.add(p)});lv.position.set(0,.5,-13);return kit({add:{lv}},G.beam([-1,.3,-13],[1,.3,-13],.6,1.2))},
 pose(u){const s=hinge(mix(56,50,u),8,38,{hk:.5});legs(s,stand(2.0,14));const sh=chestPoint(s,V(0,15,.2)),b=chestPoint(s,V(0,12.6,2.0)),lo=V(0,sh.y-6.1,2.0),y=mix(lo.y,b.y-.1,u);const an=Math.asin((y-.8)/15);s.an=an;const z=-13+Math.cos(an)*15;return hands(s,x=>({g:V(x*.62,y,z),ax:V(0,.2,1),pole:V(x*.5,.4,-1),prot:mix(8,-14,u)}))},after(o,s){o.lv.rotation.x=-s.an}},
{id:'chestrow',cam:[74,9,36],act:act('trapsM:1 lats:.95 deltR:.55 biceps:.5 rotator:.5'),dur:[1.3,.45,1.9,.35],pk:1,build:()=>leverMachine({pv:[0,17.6,7.4],chest:1,ax:1}),
 pose(u){const s=seat({y:5.6,z:-.6,p:4,c:5,h:0});legs(s,x=>({p:V(x*2.2,AN,3.1),q:eul(0,x*14),pole:V(x*.35,1,.4)}));return hands(s,x=>({g:vm(V(x*2.1,11.2,6.0),V(x*2.35,10.4,2.0),u),ax:V(0,1,.05),pole:V(x*.4,-.5,-1),prot:mix(12,-16,u)}))},after(o,s,O){o.set(O)}},
{id:'invrow',cam:[62,10,37],act:act('trapsM:1 deltR:.7 lats:.8 biceps:.55 abs:.35'),dur:[1.3,.4,1.8,.35],pk:1,build:()=>{const b=smithBar([]);return kit({bar:b},smith(0,2.4))},
 pose(u){const yb=8.6,p=mix(-74,-58,u),q=eul(p),A=V(0,AN+.35,10.4),s={pelR:q,chestR:eul(p-3),headR:eul(p+10)};s.pel=A.clone().add(rot(q,V(0,9.45,.1)));const sh=chestPoint(s,V(0,14.0,1.8));s.pel.z+=(0-sh.z)+mix(-.15,.0,u);const dz=(0-sh.z);legs(s,x=>({p:V(x*1.0,AN+.35,10.4+dz),q:eul(-52),pole:V(0,1,.2)}));return hands(s,x=>({g:V(x*3.1,yb,0),ax:V(-x,0,0),pole:V(x*.7,-.8,.4),prot:mix(6,-14,u)}))}},
{id:'pullup',cam:[148,4,42],act:act('lats:1 rotator:.65 trapsM:.6 biceps:.65 foreF:.45'),dur:[1.5,.35,2,.4],pk:1,build:()=>pullFrame(),
 pose(u){const s=tall({y:mix(11.5,16.0,u),z:mix(-.05,-.75,u),p:mix(0,-12,u),c:mix(0,-14,u),h:mix(-4,-14,u)});legs(s,x=>({th:V(x*.03,-1,mix(.05,.25,u)),sh:V(x*-.06,-.72,-.69),pt:26}));return hands(s,x=>({g:V(x*3.9,22.0,0),ax:V(-x,0,0),pole:V(x*.6,-1,mix(.1,-.1,u)),prot:mix(4,-8,u)}))}},
{id:'straightarm',cam:[70,8,38],act:act('lats:1 triceps:.4 rotator:.55 abs:.35'),dur:[1.4,.45,1.9,.35],pk:1,build(){const c=column(0,8.6,20.2);return kit({cab:[{col:c,to:'M',h:'bar',w:3}]},c)},
 pose(u){const s=hinge(mix(30,18,u),5,14,{hk:.5});legs(s,stand(1.4,9));return hands(s,x=>{const f=mix(128,4,u);return{ua:ua(x,f,8),fa:ua(x,f+10,3),ax:V(-x,0,0),prot:mix(6,-4,u),pole:V(x,-.2,-.6)}})}},
{id:'closelat',cam:[118,8,38],act:act('lats:1 biceps:.6 trapsM:.55 rotator:.5'),dur:[1.3,.45,2,.4],pk:1,build(){const c=column(0,5.4,19.6);const m=latSeat();return kit({cab:[{col:Object.assign(c,{P:V(0,20.4,.6)}),to:'M',h:'v'}]},c,m,G.beam([0,21.4,5.2],[0,21.4,.2],.7,.7),G.pulley([0,20.7,1]))},
 pose(u){const p=mix(-4,-20,u),s={pel:V(0,5.52,-.25),pelR:eul(p*.7),chestR:eul(p),headR:eul(p*.5)};legs(s,x=>({p:V(x*1.7,AN,3.2),q:eul(0,x*10),pole:V(x*.12,1,.6)}));return hands(s,x=>({g:vm(V(x*.55,16.5,1.2),V(x*.55,10.8,2.0),u),ax:V(-x*.1,.1,-1),pole:V(x*.5,-1,mix(.4,-.35,u)),prot:mix(6,-12,u)}))}},
{id:'dbpullover',cam:[66,12,34],act:act('lats:1 chest:.6 triceps:.45 serr:.6'),dur:[2,.35,1.4,.4],pk:1,build(){const d=G.dumbbell(.95,1.2);d.rotation.z=PI/2;return kit({add:{h:G.grp(d)}},bench())},
 pose(u){const s=lie();legs(s,benchLegs);const f=mix(92,186,u);hands(s,x=>({ua:ua(x,f,-1),fa:ua(x,f-mix(8,14,u),-15),ax:V(-x*.4,cos(f),-sin(f)),grip:.35,pole:V(x,0,-.2)}));s.f=f;return s},after(o,s,O){const d=rot(s.chestR,D(s.f-10));o.h.position.copy(vm(O.gripL,O.gripR,.5)).addScaledVector(d,.35);o.h.quaternion.setFromUnitVectors(V(0,1,0),d)}},
// ---------------- плечі
{id:'lateral',cam:[18,7,36],act:act('deltS:1 deltF:.45 trapsU:.45'),dur:[1.3,.4,1.8,.35],pk:1,build:()=>kit({db:1}),
 pose(u){const s=tall({p:4,c:5,h:2});legs(s,stand(1.4,10));return hands(s,x=>{const a=mix(9,88,u);return{ua:ua(x,12,a),fa:ua(x,mix(16,34,u),a-2),ax:V(x*-.12*u,mix(0,-.08,u),1),pole:V(x*.2,-.4,-1)}})}},
{id:'reardelt',cam:[28,10,34],act:act('deltR:1 trapsM:.7 rotator:.55'),dur:[1.3,.4,1.8,.35],pk:1,build:()=>kit({db:1}),
 pose(u){const s=hinge(66,7,36,{hk:.45});legs(s,stand(1.4,9));return hands(s,x=>{const a=mix(4,86,u);return{ua:ua(x,mix(76,84,u),a),fa:ua(x,mix(70,78,u),a-14),ax:V(0,1,0),prot:mix(6,-12,u),pole:V(x*.3,-.4,-1)}})}},
{id:'facepull',cam:[62,9,37],act:act('deltR:1 trapsM:.85 rotator:.8 biceps:.4'),dur:[1.3,.5,1.8,.35],pk:1,build(){const c=column(0,10,17.2);return kit({cab:[{col:c,to:'M',h:'rope'}]},c)},
 pose(u){const s=tall({y:10.0,z:-.4,p:-3,c:mix(0,-5,u),h:0});s.footL={p:V(1.2,AN,1.3),q:eul(0,5),pole:V(.05,0,1)};s.footR={p:V(-1.3,AN,-1.6),q:eul(0,-12),pole:V(-.1,0,1)};return hands(s,x=>({g:vm(V(x*.5,15.9,5.6),V(x*2.7,17.2,.9),u),ax:V(-x*mix(.1,.75,u),mix(.9,.2,u),mix(-.3,-.75,u)).multiplyScalar(-1),pole:V(x,mix(-.4,.12,u),-.35),prot:mix(8,-14,u)}))}},
{id:'cablelateral',cam:[20,8,40],act:act('deltS:1 deltF:.4 trapsU:.4'),dur:[1.3,.4,1.8,.35],pk:1,build(){const c=column(-9,0,1.5);return kit({cab:[{col:c,to:'L',h:'d'}]},c)},
 pose(u){const s=tall({p:3,c:3,r:0});legs(s,stand(1.4,10));const a=mix(-12,86,u);s.handL={ua:ua(1,mix(16,12,u),a),fa:ua(1,mix(24,28,u),a-mix(12,2,u)),ax:V(0,0,1),pole:V(.2,-.4,-1)};s.handR=onHip(-1);return s}},
{id:'revpec',cam:[150,12,36],act:act('deltR:1 trapsM:.8 rotator:.6'),dur:[1.3,.5,1.9,.35],pk:1,build:()=>pecMachine(1),
 pose(u){const s=seat({y:5.6,z:-.4,p:5,c:5,h:2});legs(s,x=>({p:V(x*2.5,AN,2.3),q:eul(0,x*20),pole:V(x*.5,1,.5)}));return fly(s,1-u,{a0:88,a1:6,e0:12,e1:6,f:88})},after(o,s,O){o.set(O)}},
{id:'uprightrow',cam:[40,8,38],act:act('deltS:1 trapsU:.8 deltF:.45 biceps:.4'),dur:[1.3,.4,1.8,.35],pk:1,build(){const c=column(0,8.4,1.5);return kit({cab:[{col:c,to:'M',h:'bar',w:3.2}]},c)},
 pose(u){const s=tall({p:2,c:mix(4,-1,u)});legs(s,stand(1.4,10));return hands(s,x=>({g:vm(V(x*2.7,9.0,1.75),V(x*2.7,14.0,1.95),u),ax:V(-x,0,0),pole:V(x*1.3,.9,-.1),shrug:u*4,ext:u*-6}))}},
{id:'cablereardelt',cam:[152,9,42],act:act('deltR:1 trapsM:.8 rotator:.6'),dur:[1.3,.5,1.9,.35],pk:1,build(){const[a,b]=[column(10.4,2.4,16,-PI/2),column(-10.4,2.4,16,PI/2)];return kit({cab:[{col:b,to:'L',h:'none'},{col:a,to:'R',h:'none'}]},a,b)},
 pose(u){const s=tall({p:-1,c:-2});legs(s,stand(1.4,10));return hands(s,x=>{const a=mix(-24,84,u);return{ua:ua(x,88,a),fa:ua(x,88,a-mix(6,10,u)),ax:V(0,1,0),prot:mix(8,-12,u),shrug:x*0,pole:V(x*.4,-.3,-1)}})}},
{id:'frontraise',cam:[52,7,35],act:act('deltF:1 deltS:.45 chestU:.4'),dur:[1.3,.4,1.8,.35],pk:1,build:()=>kit({db:1}),
 pose(u){const s=tall({p:1,c:mix(2,-2,u)});legs(s,stand(1.4,10));return hands(s,x=>{const f=mix(8,90,u);return{ua:ua(x,f,6),fa:ua(x,f+8,2),ax:V(-x,0,mix(.6,0,u)),pole:V(x*.5,-.3,-.8)}})}},
{id:'ytraise',cam:[140,16,37],act:act('trapsM:1 deltS:.7 deltR:.7'),dur:[1.4,.45,1.8,.35],pk:1,build:()=>kit({db:[.62,.85]},proneBench()),
 pose(u){const s=prone();return hands(s,x=>{const f=mix(62,168,u),a=mix(6,32,u);return{ua:ua(x,f,a),fa:ua(x,f+4,a+2),ax:V(x*mix(.1,-.2,u),mix(1,.1,u),mix(.3,-1,u)).multiplyScalar(1),prot:mix(8,-8,u),pole:V(x*.5,-.4,-1)}})}},
// ---------------- біцепс
{id:'curl',cam:[34,7,34],act:act('biceps:1 foreE:.45 foreF:.4'),dur:[1.2,.4,1.9,.35],pk:1,build:()=>kit({db:1}),
 pose(u){const s=tall({p:0,c:mix(1,-2,u)});legs(s,stand(1.4,10));return hands(s,x=>{const g=mix(10,140,u),t=Math.min(1,u*1.7);return{ua:ua(x,mix(0,9,u),9),fa:V(x*mix(.12,.1,u),-cos(g),sin(g)),ax:V(x*t,0,1-t).add(V(x*.05,0,0)),pole:V(x*.2,0,-1)}})}},
{id:'hammer',cam:[40,7,34],act:act('biceps:1 foreE:.85'),dur:[1.2,.4,1.9,.35],pk:1,build:()=>kit({db:1}),
 pose(u){const s=tall({p:0,c:mix(1,-2,u)});legs(s,stand(1.4,10));return hands(s,x=>{const g=mix(10,136,u);return{ua:ua(x,mix(0,8,u),8),fa:V(x*.06,-cos(g),sin(g)),ax:D(g+90),pole:V(x*.2,0,-1)}})}},
{id:'barcurl',cam:[38,7,35],act:act('biceps:1 foreF:.5'),dur:[1.2,.4,1.9,.35],pk:1,build:()=>kit({bar:shortBar([1.75])}),
 pose(u){const s=tall({p:0,c:mix(2,-3,u)});legs(s,stand(1.5,10));return hands(s,x=>{const g=mix(16,140,u);return{ua:ua(x,mix(2,10,u),7),fa:V(x*.02,-cos(g),sin(g)),ax:V(x,0,0),pole:V(x*.2,0,-1)}})}},
{id:'reversecurl',cam:[38,7,35],act:act('foreE:1 biceps:.65'),dur:[1.2,.4,1.9,.35],pk:1,build:()=>kit({bar:shortBar([1.3])}),
 pose(u){const s=tall({p:0,c:mix(2,-3,u)});legs(s,stand(1.5,10));return hands(s,x=>{const g=mix(16,132,u);return{ua:ua(x,mix(2,9,u),7),fa:V(x*.02,-cos(g),sin(g)),ax:V(-x,0,0),pole:V(x*.2,0,-1)}})}},
{id:'preacher',cam:[58,10,32],act:act('biceps:1 foreF:.4'),dur:[1.3,.4,2,.35],pk:1,build:()=>kit({bar:shortBar([1.3])},preacherBench()),
 pose(u){const s=seat({y:5.9,z:-1.3,p:14,c:17,h:10});legsSeat(s,{w:2.1,yaw:16,z:2.6});return hands(s,x=>{const g=mix(56,158,u);return{ua:ua(x,50,2),fa:V(0,-cos(g),sin(g)),ax:V(x,0,0),w:1,pole:V(0,-.6,-1),prot:6}})}},
{id:'machinecurl',cam:[58,10,33],act:act('biceps:1 foreF:.4'),dur:[1.3,.45,2,.35],pk:1,build:()=>armLever(1),
 pose(u){const s=seat({y:5.9,z:-1.3,p:10,c:12,h:8});legsSeat(s,{w:2.1,yaw:16,z:2.6});return hands(s,x=>{const g=mix(62,160,u);return{ua:ua(x,58,2),fa:V(0,-cos(g),sin(g)),ax:V(x,0,0),w:1,pole:V(0,-.6,-1),prot:6}})},after(o,s,O){o.set(O)}},
{id:'inclinecurl',cam:[58,9,35],act:act('biceps:1 foreF:.4'),dur:[1.3,.4,2,.35],pk:1,build:()=>kit({db:1},incline(56)),
 pose(u){const s=lie(HB,56,2);s.headR=eul(-22);legsSeat(s);return hands(s,x=>{const g=mix(4,136,u);return{ua:ua(x,mix(-8,-2,u),11),fa:V(x*.08,-cos(g),sin(g)),ax:V(x,0,.15),w:1,pole:V(x*.2,0,-1)}})}},
{id:'concentration',cam:[-34,8,32],act:act('biceps:1 foreF:.4'),dur:[1.3,.45,2,.35],pk:1,build:()=>{const b=bench(0,8,4.05);b.rotation.y=PI/2;b.position.z=-.4;return kit({db:1,one:1},b)},
 pose(u){const s=seat({y:5.5,z:-.1,p:30,c:46,h:34});legs(s,x=>({p:V(x*2.9,AN,3.6),q:eul(0,x*24),pole:V(x*.6,1,.4)}));const E=V(1.9,5.6,3.0);const g=mix(6,128,u);const Sx=chestPoint(s,V(2.17,15.1,.2));s.handL={ua:E.clone().sub(Sx),fa:V(-.35*sin(g)-.05,-cos(g),sin(g)*.8),ax:V(1,-.05,.45),w:1,pole:V(0,0,-1),prot:8};s.handR={g:V(-2.2,6.7,3.6),ax:V(.8,0,.5),pole:V(-1,.2,-.4),grip:.15};return s}},
{id:'bayesian',cam:[62,8,40],act:act('biceps:1 foreF:.4'),dur:[1.3,.45,2,.35],pk:1,build(){const c=column(1.6,-9.6,1.6);return kit({cab:[{col:c,to:'L',h:'d'}]},c)},
 pose(u){const s=tall({y:10.0,z:.1,p:7,c:9,h:3});s.footL={p:V(1.2,1.2,-1.8),q:eul(28,5),toe:26,pole:V(.05,0,1)};s.footR={p:V(-1.2,AN,1.6),q:eul(0,-5),pole:V(-.05,0,1)};const g=mix(-10,122,u);s.handL={ua:ua(1,mix(-34,-22,u),7),fa:V(.02,-cos(g),sin(g)),ax:V(1,0,0),w:1,pole:V(.1,0,-1)};s.handR=onHip(-1);return s}},
{id:'ropehammer',cam:[56,7,38],act:act('biceps:1 foreE:.85'),dur:[1.2,.4,1.9,.35],pk:1,build(){const c=column(0,8.6,1.6);return kit({cab:[{col:c,to:'M',h:'rope'}]},c)},
 pose(u){const s=tall({p:-1,c:mix(1,-3,u)});legs(s,stand(1.4,10));return hands(s,x=>{const g=mix(20,136,u);return{ua:ua(x,mix(2,8,u),6),fa:V(-x*.34,-cos(g),sin(g)),ax:D(g+90),pole:V(x*.2,0,-1)}})}},
// ---------------- трицепс
{id:'pushdown',cam:[122,8,38],act:act('triceps:1 foreE:.4'),dur:[1.1,.5,1.8,.35],pk:1,build(){const c=column(0,8.2,20.4);return kit({cab:[{col:c,to:'M',h:'rope'}]},c)},
 pose(u){const s=tall({y:10.05,z:-.3,p:8,c:mix(10,13,u),h:6});legs(s,x=>({p:V(x*1.45,AN,-.2),q:eul(0,x*8),pole:V(x*.2,0,1)}));return hands(s,x=>{const g=mix(112,8,u);return{ua:ua(x,mix(10,2,u),7),fa:V(x*mix(-.42,.1,u),-cos(g),sin(g)),ax:D(g+90),w:1,pole:V(x*.3,0,-1)}})}},
{id:'overheadext',cam:[58,8,37],act:act('triceps:1 abs:.35'),dur:[1.3,.4,1.9,.35],pk:0,build(){const d=G.dumbbell(.85,1.1);d.rotation.z=PI/2;return kit({add:{h:G.grp(d)}})},
 pose(u){const s=tall({p:-1,c:-3,h:3});legs(s,stand(1.5,10));const g=mix(292,182,u);hands(s,x=>({ua:ua(x,mix(168,174,u),4),fa:V(-x*mix(.52,.3,u),-cos(g),sin(g)),ax:D(g+90).add(V(-x*.4,0,0)),grip:.3,pole:V(x*.35,0,1)}));s.g=g;return s},after(o,s,O){const d=rot(s.chestR,D(s.g));o.h.position.copy(vm(O.gripL,O.gripR,.5)).addScaledVector(d,-.55);o.h.quaternion.setFromUnitVectors(V(0,1,0),d)}},
{id:'skull',cam:[54,14,34],act:act('triceps:1'),dur:[1.6,.3,1.3,.4],pk:1,build:()=>kit({bar:shortBar([1.3])},bench()),
 pose(u){const s=lie();legs(s,benchLegs);return hands(s,x=>{const g=mix(100,206,u),f=mix(95,106,u);return{ua:ua(x,f,3),fa:V(-x*.03,-cos(g),sin(g)),ax:V(-x,0,0),pole:V(x*.15,-1,.4)}})}},
{id:'benchdip',cam:[62,9,33],act:act('triceps:1 chest:.4 deltF:.5'),dur:[1.7,.25,1.2,.4],pk:1,build:()=>{const b=bench(0,9);b.rotation.y=PI/2;b.position.z=-2.4;return kit({},b)},
 pose(u){const s={pel:V(0,mix(5.75,3.1,u),mix(.05,.35,u)),pelR:eul(mix(-2,2,u)),chestR:eul(mix(0,6,u)),headR:eul(0)};legs(s,x=>({p:V(x*.9,.95,mix(8.8,8.9,u)),q:eul(-28),pole:V(x*.08,1,.1)}));return hands(s,x=>({g:V(x*2.2,4.55,-1.35),ax:V(-x,0,.1),pole:V(x*.35,.35,-1),grip:.4,ext:60,shrug:mix(-6,10,u)}))}},
{id:'cableoverhead',cam:[62,8,40],act:act('triceps:1 abs:.35'),dur:[1.3,.45,1.9,.35],pk:1,build(){const c=column(0,-10.2,11);return kit({cab:[{col:c,to:'M',h:'rope'}]},c)},
 pose(u){const s=tall({y:9.7,z:.1,p:22,c:26,h:16});s.footL={p:V(1.2,AN,2.4),q:eul(0,4),pole:V(.05,0,1)};s.footR={p:V(-1.2,1.5,-2.6),q:eul(44,-5),toe:42,pole:V(-.05,0,1)};const g=mix(284,166,u);return hands(s,x=>({ua:ua(x,150,5),fa:V(x*mix(-.36,.02,u),-cos(g),sin(g)),ax:D(g-90),pole:V(x*.3,0,1)}))}},
{id:'kickback',cam:[66,9,34],act:act('triceps:1 deltR:.4'),dur:[1.2,.5,1.8,.35],pk:1,build:()=>{const b=bench(3.6,7.5,4.3);return kit({db:1,one:1},b)},
 pose(u){const s=hinge(66,8,34,{hk:.45});s.footL={p:V(1.25,AN,-1.2),q:eul(0,5),pole:V(.05,0,1)};s.footR={p:V(-1.25,AN,.8),q:eul(0,-5),pole:V(-.05,0,1)};const g=mix(86,-4,u);s.handL={ua:ua(1,-10,6),fa:V(0,-cos(g),sin(g)),ax:D(g+90),pole:V(.2,0,-1),prot:-8};s.handR={g:V(-1.1,4.95,5.4),ax:V(1,0,.4),pole:V(-.6,.2,-.5),grip:.05,ext:62};return s}},
{id:'closebench',cam:[40,20,35],act:act('triceps:1 chest:.7 deltF:.6'),dur:[1.9,.3,1.3,.5],pk:1,build:()=>kit({bar:bb(2.25)},bench(),uprights(-8.4)),
 pose(u){const s=lie();legs(s,benchLegs);return press(s,1-u,[1.95,13.3,1.75],[1.95,14.5,6.6],{px:.3,py:1,pz:.3,prot:-6})}},
{id:'dips',cam:[58,6,38],act:act('triceps:1 chest:.75 deltF:.6'),dur:[1.8,.25,1.3,.4],pk:1,build:()=>dipFrame(),
 pose(u){const s={pel:V(0,mix(12.55,9.5,u),mix(-.35,-.75,u)),pelR:eul(mix(6,20,u)),chestR:eul(mix(9,27,u)),headR:eul(mix(2,12,u))};legs(s,x=>({th:V(x*.03,-1,.05),sh:V(-x*.08,-.42,-.9),pt:24}));return hands(s,x=>({g:V(x*2.75,11.35,.25),ax:V(-x*.05,0,1),pole:V(x*.4,.4,-1),shrug:mix(-8,8,u)}))}},
{id:'trimachine',cam:[58,10,33],act:act('triceps:1'),dur:[1.2,.5,1.9,.35],pk:1,build:()=>armLever(-1),
 pose(u){const s=seat({y:5.9,z:-1.3,p:8,c:10,h:6});legsSeat(s,{w:2.1,yaw:16,z:2.6});return hands(s,x=>{const g=mix(150,64,u);return{ua:ua(x,56,2),fa:V(0,-cos(g),sin(g)),ax:D(g+90),w:1,pole:V(0,-.6,-1),prot:6}})},after(o,s,O){o.set(O)}},
// ---------------- хват
{id:'farmer',cam:[40,7,36],act:act('foreF:1 foreE:.9 trapsU:.75 abs:.45'),dur:[.62,.04,.62,.04],pk:0,build:()=>kit({db:[1.0,1.5]}),
 pose(u){const w=mix(1,-1,u),s=tall({y:10.02+Math.cos(w*PI/2)*.14,p:2,yaw:w*5,cy:-w*4,h:0});const f=(x,k)=>{const lift=Math.max(0,Math.sin(u*PI))*(k<0?1:0);return{p:V(x*.95,AN+(k<0?mix(0,0,u):0)+lift*.0,k*1.55*1),q:eul(k>0?-14*Math.max(0,k):26*-k,x*4),toe:k<0?22*-k:0,pole:V(x*.05,0,1)}};s.footL=f(1,w);s.footR=f(-1,-w);[s.footL,s.footR].forEach((q,i)=>{const k=i?-w:w;if(k<0)q.p.y=AN+.42*-k;else q.p.y=AN+.12*k});return hands(s,x=>({ua:ua(x,-w*x*5,7),fa:V(x*.03,-1,.08-w*x*.05),ax:V(0,0,1),w:1}))}},
{id:'deadhang',cam:[30,4,42],act:act('foreF:1 foreE:.8 lats:.55'),dur:[2.6,.2,2.6,.2],pk:1,build:()=>pullFrame(),
 pose(u){const s=tall({y:mix(11.45,11.6,u),p:mix(0,2,u),h:-3});legs(s,x=>({th:V(x*.03,-1,.05),sh:V(x*-.05,-1,-.16),pt:24}));return hands(s,x=>({g:V(x*3.0,22.0,0),ax:V(-x,0,0),pole:V(x*.6,-1,.1),shrug:mix(4,-2,u)}))}},
{id:'wristcurl',cam:[48,12,29],act:act('foreF:1'),dur:[1,.4,1.4,.3],pk:1,build:()=>{const b=bench(0,8,4.05);b.rotation.y=PI/2;b.position.z=-.7;return kit({bar:shortBar([1.0])},b)},
 pose:u=>wrist(1,u)},
{id:'revwristcurl',cam:[48,12,29],act:act('foreE:1'),dur:[1,.4,1.4,.3],pk:1,build:()=>{const b=bench(0,8,4.05);b.rotation.y=PI/2;b.position.z=-.7;return kit({bar:shortBar([1.0])},b)},
 pose:u=>wrist(-1,u)},
{id:'shrug',cam:[146,8,34],act:act('trapsU:1 trapsM:.45 foreF:.5'),dur:[1,.6,1.5,.35],pk:1,build:()=>kit({db:[1.0,1.4]}),
 pose(u){const s=tall({p:1,c:2,h:0});legs(s,stand(1.4,10));return hands(s,x=>({ua:ua(x,3,8),fa:V(x*.03,-1,.08),ax:V(0,0,1),w:1,shrug:mix(-7,24,u)}))}},
{id:'platepinch',cam:[30,7,33],act:act('foreF:1 foreE:.85'),dur:[2.4,.2,2.4,.2],pk:1,build(){const p=[1,1].map(()=>{const a=G.plate(2.0,.42);return G.grp(a)});return kit({add:{a:p[0],b:p[1]}})},
 pose(u){const s=tall({p:0,c:mix(0,2,u)});legs(s,stand(1.4,10));return hands(s,x=>({ua:ua(x,2,15),fa:V(x*.1,-1,.05),ax:V(0,0,1),w:1,grip:.22,shrug:-3}))},after(o,s,O){for(const[k,h,x]of[['a','L',1],['b','R',-1]])o[k].position.copy(O['wrist'+h]).add(V(x*-.02,-3.35,.05))}},
];
function wrist(d,u){const s=seat({y:5.5,z:-.3,p:22,c:32,h:26});legs(s,x=>({p:V(x*1.5,AN,3.9),q:eul(0,x*8),pole:V(x*.08,1,.45)}));return hands(s,x=>({ua:ua(x,18,6),fa:V(-x*.02,-.24,1),ax:V(d*x,0,0),w:1,ext:mix(48,-42,u)*d,pole:V(x*.2,0,-1),prot:8}))}
// ---------------- станки
function pullFrame(){const g=G.grp(G.rod([-6.4,22,0],[6.4,22,0],.17,M.knurl),G.beam([-6.2,.25,-3],[6.2,.25,-3],.6,.7),G.beam([-6.2,21.6,-2.6],[6.2,21.6,-2.6],.7,.7));for(const x of[1,-1])g.add(G.beam([x*6.2,.2,-2.6],[x*6.2,21.9,-2.6],.8,.8),G.beam([x*6.2,21.6,-2.6],[x*6.2,21.95,.2],.5,.6),G.beam([x*6.2,.25,-4],[x*6.2,.25,3.4],.8,.5),G.beam([x*6.2,18.6,-2.5],[x*6.2,21.4,-.4],.4,.4),G.feet([x*6.2,-3.8],[x*6.2,3.2]));return g}
function dipFrame(){const g=G.grp();for(const x of[1,-1])g.add(G.rod([x*2.75,11.2,-1.4],[x*2.75,11.2,2.6],.19,M.rubber),G.beam([x*2.75,11.2,-3.4],[x*2.75,11.2,-1.3],.45,.5),G.beam([x*2.75,.2,-3.4],[x*2.75,11.4,-3.4],.7,.8),G.beam([x*2.75,.25,-4.6],[x*2.75,.25,3.4],.7,.5),G.beam([x*2.75,7.6,-3.2],[x*2.75,11,-.4],.35,.35),G.feet([x*2.75,-4.4],[x*2.75,3.2]));g.add(G.beam([-2.75,4,-3.4],[2.75,4,-3.4],.5,.6),G.beam([-2.75,.25,-4.4],[2.75,.25,-4.4],.6,.5));return g}
function latSeat(){return G.grp(G.pad(3.2,.85,3.4,[0,4.15,-.1]),G.beam([0,.3,-.1],[0,3.7,-.1],.7,.7),G.beam([0,.25,-1.8],[0,.25,5],.7,.5),G.beam([-1.8,.25,-1.8],[1.8,.25,-1.8],.5,.7),G.roller([-2.6,7.05,2.7],[2.6,7.05,2.7],.6),G.beam([0,.3,3.6],[0,7,3.1],.6,.5),G.feet([-1.8,-1.8],[1.8,-1.8]))}
function prone(){const p=52,s={pel:V(0,6.7,-2.6),pelR:eul(p),chestR:eul(p-3),headR:eul(p-16)};legs(s,x=>({p:V(x*1.9,1.6,-8.6),q:eul(44,x*8),toe:42,pole:V(x*.2,-.4,1)}));return s}
function proneBench(){const p=52,h=V(0,6.7,-2.6),q=eul(p),c=h.clone().add(rot(q,V(0,2.9,1.95))),b=G.pad(2.9,8,.85,[0,0,0]);b.position.copy(c);b.quaternion.copy(q);return G.grp(b,G.pad(2.9,.85,3,[0,3.6,-1.1],-.3),G.beam([0,.3,3.6],[0,8.6,3.4],.7,.6),G.beam([0,.3,-.6],[0,3.3,-.6],.7,.6),G.beam([0,.25,-2],[0,.25,4.4],.7,.5),G.beam([-2,.25,-2],[2,.25,-2],.5,.7),G.beam([-2,.25,4.4],[2,.25,4.4],.5,.7),G.feet([-2,-2],[2,-2],[-2,4.4],[2,4.4]))}
// лава Скотта: подушка під руками
function preacherBench(){return G.grp(armPad(),G.pad(3,.85,3,[0,4.45,-1.4]),G.beam([0,.3,-1.4],[0,4,-1.4],.7,.7),G.beam([0,.3,2.4],[0,8.6,2.3],.7,.7),G.beam([0,.25,-3],[0,.25,3.8],.7,.5),G.beam([-2.2,.25,-3],[2.2,.25,-3],.5,.7),G.beam([-2.2,.25,3.8],[2.2,.25,3.8],.5,.7),G.feet([-2.2,-3],[2.2,-3],[-2.2,3.8],[2.2,3.8]))}
function armPad(){const p=G.pad(6.2,4.4,.95,[0,8.9,1.75]);p.rotation.x=-44*deg;return p}
// тренажер для біцепса (1) або трицепса (-1): важіль навколо ліктя
function armLever(d){const lv=[1,-1].map(()=>G.rod([0,0,0],[0,1,0],.2,M.frameL)),h=[1,-1].map(()=>G.rod([0,0,0],[0,1,0],.18,M.rubber)),wh=[1,-1].map(()=>G.rod([0,0,0],[1,0,0],.7,M.frameL,36)),t=G.stack(-5.6,1.4,14,6,1);const g=G.grp(preacherBench(),...lv,...h,...wh,t,G.beam([-7.3,.2,1.4],[-7.3,14,1.4],.6,1.1),G.beam([-3.9,.2,1.4],[-3.9,14,1.4],.6,1.1),G.beam([-7.6,14,1.4],[-3.6,14,1.4],.6,1.1),G.beam([-3.9,.25,1.4],[0,.25,1.4],.5,.6));t.scale.y=.68;
  return Object.assign(g,{set(O){[['L',1],['R',-1]].forEach(([k,x],i)=>{const e=O['elbow'+k],p=O['grip'+k],o=V(x*1.15,0,0),e2=e.clone().add(o),p2=p.clone().add(o);lv[i].userData.set(e2,p2);h[i].userData.set(d>0?p2:p.clone().addScaledVector(O['ax'+k],-.8),d>0?p.clone().sub(o.clone().multiplyScalar(.6)):p.clone().addScaledVector(O['ax'+k],.8));if(d<0)lv[i].userData.set(e2,p.clone().addScaledVector(O['ax'+k],.0).add(o.clone().multiplyScalar(.25)));wh[i].userData.set(e2.clone().add(V(x*.1,0,0)),e2.clone().add(V(x*.45,0,0)))})}})}
// «метелик»: 0 груди, 1 задні дельти
function pecMachine(rev){const px=2.15,pz=rev?-.2:-.1,g=G.grp(G.pad(3.1,.95,3.2,[0,4.1,rev?-.5:.2]),G.beam([0,.3,.2],[0,3.6,.2],.8,.8),rev?G.pad(2.3,6,.95,[0,10.2,2.15]):G.pad(3,8,.95,[0,8.9,-1.95],-6*deg),G.beam([0,.25,-3.4],[0,.25,rev?5.4:3],.8,.5),G.beam([-2.4,.25,-3.4],[2.4,.25,-3.4],.6,.6),G.feet([-2.4,-3.4],[2.4,-3.4],[0,rev?5.4:3]));const zz=rev?4.4:-4.2,t=G.stack(0,zz+(rev?.6:-.4),14,6,rev?-1:1);g.add(t,G.beam([-1.75,.2,zz],[-1.75,21,zz],.6,1.1),G.beam([1.75,.2,zz],[1.75,21,zz],.6,1.1),G.beam([-2.05,20.9,zz],[2.05,20.9,zz],.6,1.1),G.beam([0,20.3,zz],[0,20.3,pz],.7,.7),G.beam([-2.6,20.3,pz],[2.6,20.3,pz],.6,.7));
  const L=[1,-1].map(x=>{const a=G.rod([0,0,0],[1,0,0],.24,M.frameL),b=G.rod([0,0,0],[0,1,0],.24,M.frameL),h=G.rod([0,-.8,0],[0,.8,0],.18,M.rubber),c=G.rod([x*px,19.4,pz],[x*px,20.6,pz],.42,M.ring,28);g.add(a,b,h,c);return{a,b,h,x}});
  return Object.assign(g,{set(O){L.forEach(l=>{const p=O['grip'+(l.x>0?'L':'R')],o=V(l.x*px,19.6,pz),d=V(p.x-o.x,0,p.z-o.z).normalize(),e=V(p.x,19.6,p.z).addScaledVector(d,.55);l.a.userData.set(o,e);l.b.userData.set(e,V(e.x,p.y-.8,e.z));l.h.userData.set(V(p.x,p.y-.85,p.z),V(p.x,p.y+.85,p.z))})}})}
// важільний тренажер з дисками (жим сидячи або тяга з упором)
function leverMachine(o){const g=G.grp(),pv=o.pv;g.add(G.pad(3,.95,3.2,[0,4.1,o.chest?-.7:.2]),G.beam([0,.3,0],[0,3.6,0],.8,.8));if(o.back)g.add(backPad(V(0,5.6,-.2),-10,8.6,3));if(o.chest)g.add(G.pad(2.2,4.6,.95,[0,10.3,2.0]),G.beam([0,.3,3.4],[0,10.2,2.7],.6,.6));
  for(const x of[1,-1]){g.add(G.beam([x*3.4,.25,-3.6],[x*3.4,.25,8.2],.7,.5),G.beam([x*3.4,.3,pv[2]],[x*3.4,pv[1]+.3,pv[2]],.75,.75),G.feet([x*3.4,-3.4],[x*3.4,8]))}g.add(G.beam([-3.4,pv[1],pv[2]],[3.4,pv[1],pv[2]],.6,.7),G.beam([-3.4,.25,-3.4],[3.4,.25,-3.4],.6,.5),G.beam([-3.4,.25,o.chest?3.4:-.2],[3.4,.25,o.chest?3.4:-.2],.6,.5));
  const L=[1,-1].map(x=>{const a=G.rod([0,0,0],[0,1,0],.27,M.frameL),b=G.rod([0,0,0],[0,1,0],.2,M.frameL),h=G.rod([0,0,0],[0,1,0],.18,M.rubber),c=G.rod([x*3.6,pv[1],pv[2]],[x*4.4,pv[1],pv[2]],.45,M.ring,28),s=G.rod([0,0,0],[1,0,0],.22,M.steel),p=G.plate(1.75,.45),p2=G.plate(1.75,.45);g.add(a,b,h,c,s,p,p2);return{a,b,h,s,p,p2,x}});
  return Object.assign(g,{set(O){L.forEach(l=>{const q=O['grip'+(l.x>0?'L':'R')],t=O['ax'+(l.x>0?'L':'R')],o2=V(l.x*4.1,pv[1],pv[2]),e=V(l.x*4.1,q.y+.2,q.z+(o.chest?.0:.0)),m=vm(o2,e,.62);l.a.userData.set(o2,e);const out=q.clone().add(V(l.x*.85,0,0));l.b.userData.set(e,out);l.h.userData.set(q.clone().addScaledVector(t,-.75),q.clone().addScaledVector(t,.75));l.s.userData.set(m,m.clone().add(V(l.x*1.9,0,0)));l.p.position.copy(m).add(V(l.x*.6,0,0));l.p2.position.copy(m).add(V(l.x*1.1,0,0))})}})}
