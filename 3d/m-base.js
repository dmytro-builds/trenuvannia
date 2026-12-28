// 10 вправ: поза тіла за фазою u (0 старт, 1 кінцева точка) + обладнання
// Файл 1: перші 10 вправ
import * as T from './three.module.js';
import {eul,deg,HIP,LEN,REST,chestPoint} from './body.js';
import * as G from './gym.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,sin=a=>Math.sin(a*deg),cos=a=>Math.cos(a*deg);
const AN=.78;
const hands=(s,f)=>{s.handL=f(1);s.handR=f(-1);return s},legs=(s,f)=>{s.footL=f(1);s.footR=f(-1);return s};
const stand=(w,yaw,z=0)=>x=>({p:V(x*w,AN,z),q:eul(0,x*yaw),pole:V(x*sin(yaw)*1.15,0,1)});
const solve=(f,a,b)=>{let fa=f(a);for(let i=0;i<26;i++){const m=(a+b)/2,v=f(m);if(v*fa>0){a=m;fa=v}else b=m}return(a+b)/2};
// вертикальна кабельна колона зі стеком
function tower(z,x=0,face=-1){const st=G.stack(x,z,14,6,face);return Object.assign(G.grp(st,G.beam([x-1.75,.2,z],[x-1.75,21.5,z],.6,1.1),G.beam([x+1.75,.2,z],[x+1.75,21.5,z],.6,1.1),G.beam([x-2.05,21.4,z],[x+2.05,21.4,z],.6,1.1),G.beam([x-2.6,.22,z],[x+2.6,.22,z],.45,1.3),G.feet([x-2.6,z,1.4,2.4],[x+2.6,z,1.4,2.4])),{st})}
export const M0=[
{id:'squat',name:'Присідання зі штангою',m:'Квадрицепс, сідниці',cam:[50,9,36],at:[0,8.9,0],act:{quads:1,glutes:.9,adduct:.5,erectors:.45},dur:[1.9,.25,1.3,.55],pk:1,
 cue:['Коліна йдуть у напрямку носків','Гриф рухається над серединою стопи','Таз нижче паралелі, поперек рівний'],
 build(){const bar=G.barbell([2.25,2.25]);const r=G.grp(bar);for(const x of[1,-1])r.add(G.beam([x*5.5,.2,-4.2],[x*5.5,22.5,-4.2],.75,.75),G.beam([x*5.5,.25,-5.6],[x*5.5,.25,3.6],.75,.5),G.beam([x*5.5,5.15,-4],[x*5.5,5.15,3],.4,.55,G.M.frameL),G.rod([x*5.5,5.45,-3.8],[x*5.5,5.45,3],.12,G.M.steel),G.beam([x*5.5,14.6,-3.9],[x*5.5,14.6,-3],.4,.4,G.M.frameL),G.rod([x*5.5,14.8,-3],[x*5.5,15.5,-3],.16,G.M.pipe),G.feet([x*5.5,3.4]));r.add(G.beam([-5.5,22.2,-4.2],[5.5,22.2,-4.2],.6,.6),G.beam([-5.5,1.1,-4.2],[5.5,1.1,-4.2],.6,.6));return Object.assign(r,{bar})},
 pose(u){const a=mix(3,29,u),t=mix(4,95,u),s={pel:V(0,AN+(4.8*cos(a)+4.72*cos(t))*.978,-.1+4.8*sin(a)-4.72*sin(t)*.95)},B=V(0,15.72,-1.0);
  const p=solve(q=>{s.pelR=eul(q+mix(0,3,u));s.chestR=eul(q-mix(0,3,u));return chestPoint(s,B).z-.72},-10,70);s.headR=eul(p*.45);s.bar=chestPoint(s,B);
  legs(s,x=>({p:V(x*1.95,AN,0),q:eul(0,x*19),pole:V(x*mix(.35,.62,u),0,1)}));return hands(s,x=>({g:V(x*4.15,s.bar.y,s.bar.z),ax:V(-x,0,0),pole:V(x*.15,-1,-.45)}))},
 after(o,s){o.bar.position.copy(s.bar)}},
{id:'bench',name:'Жим штанги лежачи',m:'Груди, трицепс',cam:[40,24,35],at:[0,6.2,-1.8],act:{chest:1,chestU:.65,deltF:.7,triceps:.65},dur:[1.9,.3,1.2,.5],pk:1,
 cue:['Лопатки зведені й притиснуті до лави','Гриф опускається на низ грудей','Лікті під кутом 45–60° до тулуба'],
 build(){const bar=G.barbell([2.25,1.75]),r=G.grp(bar,G.pad(3,.85,12.2,[0,3.98,-3.4]),G.beam([0,3.3,-9],[0,3.3,2],.7,.6),G.beam([0,.3,1.6],[0,3.3,1.6],.7,.6),G.beam([-2,.25,1.6],[2,.25,1.6],.5,.7),G.beam([0,.3,-8.4],[0,3.3,-8.4],.7,.6),G.beam([-5.2,.25,-8.4],[5.2,.25,-8.4],.6,.9),G.feet([-2,1.6],[2,1.6]));
  for(const x of[1,-1])r.add(G.beam([x*4.9,.2,-8.4],[x*4.9,12.4,-8.4],.7,.7),G.beam([x*4.9,11,-8.2],[x*4.9,11,-7.35],.4,.4,G.M.frameL),G.rod([x*4.9,11,-7.3],[x*4.9,11.7,-7.3],.15,G.M.pipe),G.feet([x*5,-8.4,1.6,2.4]));return Object.assign(r,{bar})},
 pose(u){const s={pel:V(0,5.42,0),pelR:eul(-88),chestR:eul(-80),headR:eul(-88)};const c=chestPoint(s,V(0,13.62,1.62)),top=V(0,12.15,-5.15);s.bar=top.lerp(c.add(V(0,.16,0)),u);s.bar.z+=Math.sin(u*Math.PI)*-.25;
  legs(s,x=>({p:V(x*2.7,AN,3.0),q:eul(0,x*18),pole:V(x*.5,1,.3)}));return hands(s,x=>({g:V(x*4.05,s.bar.y,s.bar.z),ax:V(-x,0,0),pole:V(x*1,-.55,.75),prot:-14}))},
 after(o,s){o.bar.position.copy(s.bar)}},
{id:'deadlift',name:'Станова тяга',m:'Спина, задня поверхня',cam:[116,9,37],at:[0,8.6,.3],act:{hams:.95,glutes:1,erectors:1,quads:.5,trapsM:.5,trapsU:.45},dur:[1.5,.5,1.8,.35],pk:0,
 cue:['Гриф ковзає вздовж гомілок','Спина рівна від тазу до шиї','Угорі сідниці стиснуті, без прогину'],
 build(){const bar=G.barbell([2.25,2.25]),p=G.grp();for(const x of[1,-1]){const m=G.pad(5,.24,6.4,[x*8.3,.12,.9]);p.add(m)}return Object.assign(G.grp(bar,p),{bar})},
 pose(u){const by=mix(2.5,8.55,u),bz=mix(1.12,1.32,u),k=Math.min(1,u/.5),pit=u<.5?mix(64,50,k*k):mix(50,0,1-Math.pow(1-(u-.5)/.5,1.5));
  const s={pelR:eul(pit+mix(-4,0,u)),chestR:eul(pit+mix(4,-2,u)),headR:eul(pit*.55),pel:V()};const sh0=chestPoint(s,V(2.3,15.05,.2)),dx=.25,dz=mix(.35,-.55,u),reach=6.42;
  s.bar=V(0,by,bz);s.pel=V(0,by+Math.sqrt(reach*reach-dx*dx-dz*dz)-sh0.y,bz+dz-sh0.z);
  legs(s,x=>({p:V(x*1.25,AN,0),q:eul(0,x*9),pole:V(x*.22,0,1)}));return hands(s,x=>({g:V(x*2.45,by,bz),ax:V(-x,0,0),pole:V(x*.5,0,-1),shrug:-4}))},
 after(o,s){o.bar.position.copy(s.bar)}},
{id:'dbpress',name:'Жим гантелей сидячи',m:'Плечі, трицепс',cam:[34,7,38],at:[0,9.2,0],act:{deltF:1,deltS:.85,triceps:.65,chestU:.4},dur:[1.3,.3,1.8,.35],pk:0,
 cue:['Передпліччя вертикальні весь рух','Поперек притиснутий до спинки','Гантелі сходяться над головою без удару'],
 build(){const a=G.dumbbell(),b=G.dumbbell();return Object.assign(G.grp(a,b,G.pad(3.2,.85,3.6,[0,4.15,.55]),G.pad(3,8.4,.85,[0,8.9,-2.05],-10*deg),G.beam([0,.3,-3.2],[0,3.6,.4],.7,.6),G.beam([0,3.5,-1.3],[0,3.5,2],.7,.5),G.beam([0,3.5,-1.4],[0,9,-2.75],.6,.5),G.beam([0,.25,-3.8],[0,.25,3],.7,.5),G.beam([0,.3,1.6],[0,3.5,1.2],.6,.5),G.beam([-2,.25,-3.8],[2,.25,-3.8],.5,.7),G.beam([-1.6,.25,3],[1.6,.25,3],.5,.7),G.feet([-2,-3.8],[2,-3.8],[-1.6,3],[1.6,3])),{a,b})},
 pose(u){const s={pel:V(0,5.5,-.15),pelR:eul(-10),chestR:eul(-7),headR:eul(0)};s.g=x=>V(x*mix(3.75,2.55,Math.pow(u,1.6)),mix(11.7,16.75,u),mix(-.15,-.45,u));
  legs(s,x=>({p:V(x*2.35,AN,4.25),q:eul(0,x*16),pole:V(x*.3,1,.4)}));return hands(s,x=>({g:s.g(x),ax:V(-x,0,.12),pole:V(x*.55,-1,.12)}))},
 after(o,s){for(const[k,x]of[['a',1],['b',-1]]){o[k].position.copy(s.g(x));o[k].rotation.set(0,x*7*deg,0)}}},
{id:'latpd',name:'Тяга верхнього блоку до грудей',m:'Найширші, біцепс',cam:[146,8,37],at:[0,10.8,.8],act:{lats:1,rotator:.7,biceps:.55,trapsM:.65,deltR:.5},dur:[1.3,.45,2,.4],pk:1,
 cue:['Починай рух лопатками вниз','Тягни лікті до ребер, а не кисті','Корпус відхилений лише трохи'],
 build(){const t=tower(5.2),bar=G.grp(G.rod([-3.2,0,0],[3.2,0,0],.15,G.M.steel)),c=G.cable(5);for(const x of[1,-1])bar.add(G.rod([x*3.2,0,0],[x*5.3,-.85,0],.15,G.M.steel),G.rod([x*3.6,-.16,0],[x*5.35,-.87,0],.2,G.M.rubber));bar.add(G.rod([0,0,0],[0,.7,0],.1,G.M.ring));
  return Object.assign(G.grp(t,bar,c,G.beam([0,21.4,5.2],[0,21.4,.3],.7,.7),G.pulley([0,20.7,1]),G.pulley([0,20.7,5.2]),G.pad(3.2,.85,3.4,[0,4.15,-.1]),G.beam([0,.3,-.1],[0,3.7,-.1],.7,.7),G.beam([0,.25,-1.8],[0,.25,5],.7,.5),G.beam([-1.8,.25,-1.8],[1.8,.25,-1.8],.5,.7),G.roller([-2.6,7.05,2.7],[2.6,7.05,2.7],.6),G.beam([0,.3,3.6],[0,7,3.1],.6,.5),G.feet([-1.8,-1.8],[1.8,-1.8])),{t,bar,c})},
 pose(u){const p=mix(-3,-17,u),s={pel:V(0,5.52,-.25),pelR:eul(p*.7),chestR:eul(p-mix(0,5,u)),headR:eul(p*.4)};s.b=V(0,mix(17.15,11.9,u),mix(.75,1.0,u)+Math.sin(u*Math.PI)*.45);
  legs(s,x=>({p:V(x*1.7,AN,3.2),q:eul(0,x*10),pole:V(x*.12,1,.6)}));return hands(s,x=>({g:s.b.clone().add(V(x*4.35,-.48,0)),ax:V(-x,.36,0),pole:V(x*.35,-1,mix(.1,-.35,u)),prot:-u*9}))},
 after(o,s){o.bar.position.copy(s.b);const l=(17.15-s.b.y);o.t.st.lift(l*.75);o.c.set([[0,s.b.y+.7,s.b.z],[0,20.7,.45],[0,21.25,1],[0,21.25,5.2],[0,o.t.st.top+l*.75,5.2]])}},
{id:'legpress',x:[[0,12.5,9.8],[4,5,10],[0,1,-3]],name:'Жим ногами',m:'Квадрицепс, сідниці',cam:[104,9,39],at:[0,6.6,2.4],act:{quads:1,glutes:.75,adduct:.5},dur:[1.9,.25,1.4,.5],pk:1,
 cue:['Поперек не відривається від спинки','Стопи на ширині плечей, п’яти притиснуті','Угорі коліна не замикай до кінця'],
 build(){const r=G.grp(),D=V(0,cos(45),sin(45)),N=V(0,cos(45),-sin(45)),car=G.grp();const rail=(x,m)=>{const a=V(x,.9,3.1);return G.rod(a,a.clone().addScaledVector(D,14.6),.26,m)};
  r.add(rail(2.9,G.M.steel),rail(-2.9,G.M.steel));const e=V(0,.9,3.1).addScaledVector(D,14.6);for(const x of[1,-1])r.add(G.beam([x*2.9,.3,e.z-.2],[x*2.9,e.y,e.z],.7,.7),G.beam([x*2.9,.25,-3.6],[x*2.9,.25,e.z+.6],.7,.5),G.beam([x*2.9,.3,3.1],[x*2.9,1.1,3.1],.7,.7),G.rod([x*2.5,2.6,.1],[x*2.5,3.9,.1],.17,G.M.rubber),G.beam([x*2.5,.4,.1],[x*2.5,2.7,.1],.35,.35,G.M.frameL),G.feet([x*2.9,-3.4],[x*2.9,e.z+.4]));
  r.add(G.beam([-2.9,e.y,e.z],[2.9,e.y,e.z],.6,.6),G.beam([-2.9,.25,-3.5],[2.9,.25,-3.5],.6,.6),G.beam([-2.9,.25,e.z],[2.9,.25,e.z],.6,.6),G.beam([-2.9,.25,.2],[2.9,.25,.2],.6,.6));
  const bu=V(0,cos(50),-sin(50)),bn=V(0,-sin(50),-cos(50)),bc=V(0,3.35,0).addScaledVector(bu,3.5).addScaledVector(bn,1.52);r.add(G.pad(3.5,8.6,.95,bc.toArray(),-50*deg),G.pad(3.5,.95,3,[0,2.05,.35],-14*deg),G.beam([0,.4,-3.4],[0,bc.y+.3,bc.z-.9],.7,.6),G.beam([0,.4,.2],[0,1.7,.2],.7,.6),G.beam([0,1.5,.3],[0,bc.y+1.2,bc.z-1.6],.6,.5));
  const pl=new T.Mesh(new T.BoxGeometry(6,5.4,.3),G.M.frameL);pl.castShadow=pl.receiveShadow=true;pl.rotation.x=-45*deg;car.add(pl);const w=(x,d,n)=>V(x,0,0).addScaledVector(D,d).addScaledVector(N,n);
  for(let i=-5;i<6;i++)car.add(G.rod(w(-2.8,-.17,i*.45),w(2.8,-.17,i*.45),.045,G.M.dark,6));
  for(const x of[1,-1]){car.add(G.beam(w(x*2.9,.3,2.4),w(x*2.9,.3,-4.1),.5,.5),G.beam(w(x*2.9,-.6,-4.1),w(x*2.9,2.6,-4.1),.8,.8),G.beam(w(x*2.9,.3,-.6),w(x*2.9,2.3,-4),.4,.4));const h=w(x*2.9,1.2,-2.7);car.add(G.rod(h,h.clone().add(V(x*2.6,0,0)),.25,G.M.steel));[.75,1.3,1.85].forEach(o=>{const p=G.plate(2.25,.5);p.position.copy(h).add(V(x*o,0,0));car.add(p)})}
  r.add(car);return Object.assign(r,{car,D})},
 pose(u){const D=V(0,cos(45),sin(45)),L=mix(8.9,5.3,u),s={pel:V(0,3.35,0),pelR:eul(-50),chestR:eul(-49),headR:eul(-36)};s.L=L;
  legs(s,x=>({p:V(x*1.7,3.35,0).addScaledVector(D,L).add(V(0,.35,-.35)),q:eul(-135,0,0).multiply(eul(0,x*12)),pole:V(x*mix(.5,.42,u),.7,-.7)}));return hands(s,x=>({g:V(x*2.5,3.35,.1),ax:V(0,1,0),pole:V(x*.6,-.2,-1)}))},
 after(o,s){o.car.position.set(0,3.35,0).addScaledVector(o.D,s.L+AN+.2)}},
{id:'legext',name:'Розгинання ніг у тренажері',m:'Квадрицепс',cam:[-58,9,34],at:[0,7.6,1.4],act:{quads:1},dur:[1.2,.6,1.9,.35],pk:1,
 cue:['Вісь тренажера навпроти коліна','Угорі пауза на секунду','Опускай удвічі повільніше, ніж піднімаєш'],
 build(){const arm=G.grp(),t=G.stack(5.6,-.6,14,6,1);const r=G.grp(arm,t,G.pad(3.6,.95,5.2,[0,5.25,1.5]),G.pad(3.4,8,.95,[0,9.2,-2.35],-14*deg),G.beam([0,.3,.6],[0,4.8,.6],.8,.8),G.beam([0,.25,-3.2],[0,.25,4],.8,.5),G.beam([0,4.6,-1.4],[0,9.4,-3.1],.6,.6),G.beam([0,4.6,-1.6],[0,4.6,4],.7,.5),G.beam([-2.2,.25,-3.2],[7.2,.25,-3.2],.6,.6),G.beam([-2.2,.25,4],[2.6,.25,4],.6,.6),G.feet([-2.2,-3.2],[-2.2,4],[2.6,4],[7.2,-3.2]));
  for(const o of[4.2,7])r.add(G.beam([o,.2,-.6],[o,21,-.6],.5,1));r.add(G.beam([3.95,20.9,-.6],[7.25,20.9,-.6],.5,1),G.beam([4,.25,-3.2],[4,.25,.8],.5,.5),G.beam([7,.25,-3.2],[7,.25,.8],.5,.5));
  for(const x of[1,-1])r.add(G.rod([x*2.15,4.9,-.4],[x*2.15,6.3,-.4],.18,G.M.rubber));r.add(G.rod([-2.4,5.95,4.25],[4.2,5.95,4.25],.2,G.M.steel));
  arm.position.set(0,5.95,4.25);arm.add(G.beam([2.35,0,0],[2.35,-4.35,.35],.5,.5,G.M.frameL),G.roller([-2.2,-4.35,.62],[2.35,-4.35,.62],.52));const cam=new T.Mesh(new T.CylinderGeometry(1.15,1.15,.35,40),G.M.frameL);cam.rotation.z=Math.PI/2;cam.position.x=3.1;cam.castShadow=true;arm.add(cam);return Object.assign(r,{arm,t})},
 pose(u){const f=mix(-14,82,u),s={pel:V(0,6.72,-.35),pelR:eul(-14),chestR:eul(-11),headR:eul(-3)};s.f=f;const k=V(0,6.62,4.3);
  legs(s,x=>({p:V(x*1.3,k.y-4.79*cos(f),k.z+4.79*sin(f)),q:eul(-f+4),pole:f>60?V(x*.05,1,.2):V(x*.05,1,.8)}));return hands(s,x=>({g:V(x*2.15,6.1,-.4),ax:V(0,1,.1),pole:V(x*.7,-.1,-1)}))},
 after(o,s){o.arm.rotation.x=-(s.f+3)*deg;o.t.lift((s.f+14)/96*3.6)}},
{id:'captain',name:'Підйом колін на брусах',m:'Прес, низ живота',cam:[46,6,37],at:[0,10.2,.6],act:{abs:1,obliques:.6},dur:[1.3,.45,1.9,.35],pk:1,
 cue:['Спина притиснута до подушки','Угорі підкрути таз, а не лише підніми коліна','Опускай без розгойдування'],
 build(){const r=G.grp(G.pad(3,7.6,.95,[0,13.3,-1.72]));for(const x of[1,-1])r.add(G.beam([x*2.75,.2,-3],[x*2.75,17.6,-3],.7,.8),G.beam([x*2.75,.25,-4.4],[x*2.75,.25,4.6],.7,.5),G.beam([x*2.75,11.65,-2.8],[x*2.75,11.65,3.5],.55,.55),G.pad(1.35,.75,4,[x*2.75,12.3,.75]),G.rod([x*2.75,11.8,3.3],[x*2.75,14,3.55],.19,G.M.rubber),G.feet([x*2.75,-4.2],[x*2.75,4.4]),G.beam([x*2.75,3,4.2],[x*2.75,.3,4.2],.4,.4),G.beam([x*2.75,2.9,4.4],[x*2.75,2.9,2.8],.5,.3,G.M.frameL));
  r.add(G.beam([-2.75,17.4,-3],[2.75,17.4,-3],.6,.7),G.beam([-2.75,12.6,-3],[2.75,12.6,-3],.6,.7),G.beam([-2.75,.25,-4.2],[2.75,.25,-4.2],.6,.5),G.beam([0,12.6,-2.9],[0,12.6,-2.1],.6,.6),G.beam([-2.75,6,-3],[2.75,6,-3],.5,.6));return r},
 pose(u){const a=mix(6,108,u),k=mix(12,96,Math.pow(u,.8)),tilt=-20*u,s={pel:V(0,10.95+u*.12,-.18+u*.35),pelR:eul(tilt),chestR:eul(5*u),headR:eul(10*u)},b=a-k;
  legs(s,x=>({p:V(x*.95,s.pel.y+4.72*cos(180-a)+0-4.8*cos(b)-0,s.pel.z+4.72*sin(a)+4.8*sin(b)),q:eul(-b+24),pole:V(x*.12,sin(a)*1+.02,cos(a)*.6+.8)}));
  return hands(s,x=>({g:V(x*2.75,13.25,3.46),ax:V(0,1,.1),pole:V(x*.25,-1,-.7),shrug:6}))}},
{id:'cablecurl',key:62,name:'Згинання рук на нижньому блоці',m:'Біцепс',cam:[58,7,37],at:[0,10.2,2.2],act:{biceps:1,foreF:.45,foreE:.45},dur:[1.2,.45,1.9,.35],pk:1,
 cue:['Лікті нерухомі біля тулуба','Корпус не відхиляється назад','Унизу розгинай руки майже повністю'],
 build(){const t=tower(8.4),bar=G.grp(G.rod([-3,0,0],[3,0,0],.15,G.M.knurl)),c=G.cable(4);for(const x of[1,-1])bar.add(G.rod([x*1.1,0,0],[x*2.95,0,0],.18,G.M.rubber),G.rod([x*2.95,0,0],[x*3.1,0,0],.26,G.M.steel));bar.add(G.rod([0,0,0],[0,-.25,.55],.1,G.M.ring));
  return Object.assign(G.grp(t,bar,c,G.pulley([0,1.5,7.3]),G.beam([-1.75,1.5,8],[1.75,1.5,8],.5,.5)),{t,bar,c})},
 pose(u){const f=mix(16,138,u),s={pel:V(0,10.12,-.15),pelR:eul(1),chestR:eul(mix(1,-3,u)),headR:eul(4)},E=V(0,12.45,mix(.05,.35,u));s.b=V(0,E.y-3.72*cos(f),E.z+3.72*sin(f));
  legs(s,stand(1.5,10,-.15));return hands(s,x=>({g:s.b.clone().add(V(x*2.05,0,0)),ax:V(x,0,0),pole:V(x*.12,-.55,-1)}))},
 after(o,s){o.bar.position.copy(s.b);const p=V(0,1.5,6.75),d=p.distanceTo(s.b)-9.3;o.t.st.lift(Math.max(0,d*.62));o.c.set([s.b.clone().add(V(0,-.25,.55)),p,[0,1.0,7.3],[0,1,8.4]])}},
{id:'barpushdown',name:'Розгинання рук на блоці',m:'Трицепс',cam:[122,8,37],at:[0,10.6,2],act:{triceps:1,foreE:.4},dur:[1.1,.5,1.8,.35],pk:1,
 cue:['Лікті притиснуті й не їздять уперед','Унизу повністю розігни руки','Плечі опущені, корпус трохи вперед'],
 build(){const t=tower(8),bar=G.grp(G.rod([-2.4,0,0],[2.4,0,0],.15,G.M.steel)),c=G.cable(5);for(const x of[1,-1])bar.add(G.rod([x*.9,0,0],[x*2.35,0,0],.19,G.M.rubber),G.rod([x*2.35,0,0],[x*2.5,0,0],.27,G.M.steel));bar.add(G.rod([0,0,0],[0,.7,0],.1,G.M.ring));
  return Object.assign(G.grp(t,bar,c,G.pulley([0,20.6,5.6]),G.pulley([0,20.6,8]),G.beam([0,21.4,8],[0,21.4,5],.7,.7)),{t,bar,c})},
 pose(u){const f=mix(112,14,u),s={pel:V(0,10.05,-.35),pelR:eul(9),chestR:eul(mix(10,13,u)),headR:eul(6)},E=V(0,12.25,mix(.75,.55,u));s.b=V(0,E.y-3.72*cos(f),E.z+3.72*sin(f));
  legs(s,x=>({p:V(x*1.45,AN,-.2),q:eul(0,x*8),pole:V(x*.2,0,1)}));return hands(s,x=>({g:s.b.clone().add(V(x*1.65,0,0)),ax:V(-x,0,0),pole:V(x*.25,-.6,-1)}))},
 after(o,s){o.bar.position.copy(s.b);const y0=13.7,l=Math.max(0,y0-s.b.y);o.t.st.lift(l*.8);o.c.set([[0,s.b.y+.7,s.b.z],[0,20.6,5.08],[0,21.15,5.6],[0,21.15,8],[0,o.t.st.top+l*.8,8]])}},
];

// нейтральна стійка для карти відновлення
// секретна поза: подвійний біцепс
export const FLEX_MOVE={id:'flex',name:'Подвійний біцепс',cam:[14,6,33],at:[0,9.5,0],act:{biceps:1,triceps:.6,deltS:.6,deltF:.5,lats:.6,foreF:.6,foreE:.5,abs:.7,obliques:.5,quads:.6,calves:.5,trapsU:.4,chest:.4},dur:[.8,1.4,.8,.5],pk:1,build:()=>G.grp(),
 pose(u){const s={pel:V(.12,10.1,0),pelR:eul(-2,6),chestR:eul(-6,mix(4,-5,u),mix(2,-3,u)),headR:eul(4,mix(18,-22,u))};s.footL={p:V(1.7,AN,1.2),q:eul(0,22),pole:V(.35,0,1)};s.footR={p:V(-1.35,AN,-.5),q:eul(0,-12),pole:V(-.2,0,1)};return hands(s,x=>({ua:V(x,mix(.16,.26,u),.12),fa:V(-x*mix(.18,.62,u),1,mix(.18,.04,u)),ax:V(0,-.15,-1),pole:V(0,1,0),grip:1.05,ext:mix(0,-26,u)}))}};
export const REST_MOVE={id:'rest',name:'Відновлення',cam:[18,5,33],at:[0,9.5,0],act:{},dur:[3,.2,3,.2],pk:1,build:()=>G.grp(),
 pose(u){const b=u*.6,s={pel:V(0,10.2,0),pelR:eul(0),chestR:eul(-b),headR:eul(b*.4)};legs(s,x=>({p:V(x*1.75,AN,-.1),q:eul(0,x*14),pole:V(x*.3,0,1)}));return hands(s,x=>({g:V(x*4.6,9.35+u*.05,.75),ax:V(x*-.25,.1,1),pole:V(x*.5,0,-1),grip:.35}))}};
