// Сцена: світло, підлога, камера, програвання
import * as T from './three.module.js';
import {RoomEnvironment} from './RoomEnvironment.js';
import {makeBody,deg} from './body.js';
import {MOVES,REST_MOVE,FLEX_MOVE} from './moves.js';
import {fin} from './kit.js';
export async function makeStage(cv){
  const rn=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});rn.setPixelRatio(Math.min(devicePixelRatio||1,2));
  rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFShadowMap;rn.toneMapping=T.ACESFilmicToneMapping;rn.toneMappingExposure=.95;
  const sc=new T.Scene,cam=new T.PerspectiveCamera(33,1,.5,300);const pm=new T.PMREMGenerator(rn);sc.environment=pm.fromScene(new RoomEnvironment(),.03).texture;sc.environmentIntensity=.36;
  const key=new T.DirectionalLight(0xfff1e2,2.5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.bias=-.0004;key.shadow.normalBias=.06;Object.assign(key.shadow.camera,{left:-17,right:17,top:19,bottom:-15,near:1,far:75});
  const rimA=new T.DirectionalLight(0x7f9cff,2.2),rimB=new T.DirectionalLight(0xffb48a,1.1);sc.add(key,key.target,rimA,rimB,rimA.target,rimB.target);
  const fc=document.createElement('canvas');fc.width=fc.height=512;const x=fc.getContext('2d'),gr=x.createRadialGradient(256,256,20,256,256,256);gr.addColorStop(0,'#fff');gr.addColorStop(.55,'#999');gr.addColorStop(1,'#000');x.fillStyle=gr;x.fillRect(0,0,512,512);
  const fl=new T.Mesh(new T.CircleGeometry(27,72),new T.MeshStandardMaterial({color:0x11141f,roughness:.62,metalness:.15,transparent:true,alphaMap:new T.CanvasTexture(fc)}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
  const body=await makeBody(rn.capabilities.getMaxAnisotropy());sc.add(body.mesh);
  const cache={};let mv,ob,az=40,el=9,zoom=1,t=0,playing=true,speed=1,last=0,raf=0,fixed=null,focus=null;
  const ez=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,es=k=>k*k*(3-2*k);
  const phase=()=>{const[a,b,c,d]=mv.dur;let q=t%(a+b+c+d);if(q<a)return es(q/a);q-=a;if(q<b)return 1;q-=b;if(q<c)return 1-es(q/c);return 0};
  const J=['headTop','ankleL','ankleR','kneeL','kneeR','elbowL','elbowR','gripL','gripR','hipL','shL','shR'];
  function points(m,o){if(m.pts)return m.pts;const P=[],hd=[];for(const u of[0,.33,.66,1]){const s=m.pose(u),r=body.pose(s),h=body.B.head;r.headTop=new T.Vector3(0,1.75,0).applyQuaternion(h.quaternion).add(h.position);for(const k of J)r[k]&&P.push(r[k].clone());for(const k of['L','R']){const d=new T.Vector3(0,-.75,1.6).applyQuaternion(r['footQ'+k]);P.push(r['ankle'+k].clone().add(d))}
    if(o.bar||o.k&&o.k.bar){const a=r.gripL.clone().sub(r.gripR).normalize(),c=r.gripL.clone().add(r.gripR).multiplyScalar(.5);for(const k of[6.9,-6.9])for(const y of[1.2,-1.2])P.push(c.clone().addScaledVector(a,k).add(new T.Vector3(0,y,0)))}}
    (m.x||[]).forEach(q=>P.push(new T.Vector3(...q)));return m.pts=P}
  // слід руху: шлях точки, яка рухається найбільше
  const trM=new T.MeshBasicMaterial({color:0xffc043,transparent:true,opacity:.5,depthWrite:false}),dotM=new T.MeshBasicMaterial({color:0xffe2a0});let trail=null,trailOn=true;
  function mkTrail(m){if(m.tr!==undefined)return m.tr;const N=18,K={grip:[[],[]],ankle:[[],[]],knee:[[],[]],hip:[[],[]],headTop:[[]]};
    for(let i=0;i<=N;i++){const r=body.pose(m.pose(i/N)),h=body.B.head,hp=new T.Vector3(0,1.75,0).applyQuaternion(h.quaternion).add(h.position);for(const k of['grip','ankle','knee','hip'])['L','R'].forEach((d,j)=>r[k+d]&&K[k][j].push(r[k+d].clone()));K.headTop[0].push(hp)}
    const len=a=>{let l=0;for(let i=1;i<a.length;i++)l+=a[i].distanceTo(a[i-1]);return a.length>N?l:0};
    const sc_=k=>Math.max(...K[k].map(len))*(k=='grip'?1.5:k=='ankle'?1.1:k=='headTop'?.7:.8);const best=Object.keys(K).sort((a,b)=>sc_(b)-sc_(a))[0];if(sc_(best)<1.6)return m.tr=null;
    const g=new T.Group;g.userData.d=[];for(const a of K[best]){if(len(a)<1)continue;const c=new T.CatmullRomCurve3(a);g.add(new T.Mesh(new T.TubeGeometry(c,40,.045,8),trM));const d=new T.Mesh(new T.SphereGeometry(.12,16,12),dotM);g.add(d);g.userData.d.push([d,a])}g.traverse(o=>o.renderOrder=2);return m.tr=g}
  const X_=new T.Vector3,Y_=new T.Vector3,F_=new T.Vector3;
  function fit(m,o,asp){const P=points(m,o),a=az*deg,e=el*deg;F_.set(-Math.sin(a)*Math.cos(e),-Math.sin(e),-Math.cos(a)*Math.cos(e));X_.set(Math.cos(a),0,-Math.sin(a));Y_.crossVectors(X_,F_);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z=0;for(const p of P){const x=p.dot(X_),y=p.dot(Y_);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);z+=p.dot(F_)/P.length}
    const t=Math.tan(33/2*deg);let cx=(x0+x1)/2,cy=(y0+y1)/2,D=0;
    for(let it=0;it<3;it++){D=0;let l=0,r=0,b=0,u=0;for(const p of P){const d=p.dot(F_)-z,x=p.dot(X_)-cx,y=p.dot(Y_)-cy;D=Math.max(D,(Math.abs(y)+.75)/t-d,(Math.abs(x)+.75)/t/asp-d)}for(const p of P){const d=D+p.dot(F_)-z,x=(p.dot(X_)-cx)/d,y=(p.dot(Y_)-cy)/d;l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);u=Math.max(u,y)}cx+=(l+r)/2*D;cy+=(b+u)/2*D}
    return{at:new T.Vector3().addScaledVector(X_,cx).addScaledVector(Y_,cy).addScaledVector(F_,z),D}}
  function draw(){if(!mv||!cv.width)return;const w=cv.clientWidth,h=cv.clientHeight,asp=w/h||1,fr=fit(mv,ob,asp),u=fixed??phase();const s=mv.pose(u);const o=body.pose(s);fin(ob,s,o,u);mv.after&&mv.after(ob,s,o);body.con(mv.pk?.15+.85*u:1-.75*u);
    if(trail){trail.visible=trailOn;for(const[d,a]of trail.userData.d){const q=u*18,i=Math.min(17,q|0);d.position.lerpVectors(a[i],a[i+1],q-i)}}
    const D=focus?focus[3]:fr.D*zoom,tg=focus?new T.Vector3(...focus):fr.at;
    cam.position.set(tg.x+D*Math.sin(az*deg)*Math.cos(el*deg),Math.max(.6,tg.y+D*Math.sin(el*deg)),tg.z+D*Math.cos(az*deg)*Math.cos(el*deg));cam.lookAt(tg);
    const L=(l,a,e)=>{l.position.set(tg.x+32*Math.sin(a*deg)*Math.cos(e*deg),tg.y+32*Math.sin(e*deg),tg.z+32*Math.cos(a*deg)*Math.cos(e*deg));l.target.position.copy(tg)};
    L(key,az+(mv.key||-42),48);L(rimA,az+150,28);L(rimB,az+75,12);rn.render(sc,cam);if(api.ontick)api.ontick(u)}
  function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;rn.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  function loop(n){raf=0;if(n-last<21&&playing){dirty=true;return kick()}const dt=Math.min(.05,(n-last)/1000);last=n;if(playing)t+=dt*speed;if(mv&&mv.id=='rest'&&playing&&!pts.size)az+=dt*16;draw();kick()}
  function kick(){if(!raf&&vis&&!document.hidden&&(playing||dirty)){dirty=false;raf=requestAnimationFrame(loop)}}
  let vis=true,dirty=true;const poke=()=>{dirty=true;kick()};
  const ro=new ResizeObserver(()=>{size();poke()});ro.observe(cv);const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting;last=performance.now();poke()});io.observe(cv);document.addEventListener('visibilitychange',()=>{last=performance.now();poke()});
  // обертання пальцем; вертикальний рух лишається прокруткою сторінки
  const pts=new Map;let pd=0;cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==1){az-=dx*.45;el=Math.max(-4,Math.min(62,el+dy*.3))}else{const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=Math.max(.45,Math.min(1.3,zoom*pd/d));pd=d}poke()});
  const up=e=>{pts.delete(e.pointerId);pd=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();zoom=Math.max(.45,Math.min(1.3,zoom*(1+e.deltaY*.01)));poke()},{passive:false});
  const api={moves:MOVES,resize(){size();poke()},ids:new Set(MOVES.map(m=>m.id)),
    // знімок тіла зі станом м'язів: спереду й ззаду, прозоре тло
    snap(lv,w=300,h=560,md=1){const keep=[mv,ob,trail,az,el,zoom,fixed,focus,rn.getPixelRatio()];if(ob)sc.remove(ob);if(trail)sc.remove(trail);mv=REST_MOVE;ob=cache.rest||(cache.rest=mv.build());sc.add(ob);trail=null;focus=null;zoom=1;fixed=.4;fl.visible=false;body.setAct(lv);body.mode(md);rn.setPixelRatio(1);rn.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
      const ow=Object.getOwnPropertyDescriptor(cv,'clientWidth');Object.defineProperty(cv,'clientWidth',{value:w,configurable:true});Object.defineProperty(cv,'clientHeight',{value:h,configurable:true});const tk=api.ontick;api.ontick=null;
      const o=[12,192].map(a=>{az=a;el=4;draw();return cv.toDataURL('image/webp',.88)});
      delete cv.clientWidth;delete cv.clientHeight;api.ontick=tk;fl.visible=true;sc.remove(ob);[mv,ob,trail,az,el,zoom,fixed,focus]=keep;rn.setPixelRatio(keep[8]);if(ob)sc.add(ob);if(trail)sc.add(trail);
      if(mv){body.setAct(mv.id=='rest'&&api.lv||mv.act);body.mode(mv.id=='rest'?1:0);if(cv.clientWidth){size();draw()}}return o},focus(f){focus=f},body,show(id){const m=id=='rest'?REST_MOVE:id=='flex'?FLEX_MOVE:MOVES.find(m=>m.id==id);if(ob)sc.remove(ob);mv=m;ob=cache[id]||(cache[id]=m.build());sc.add(ob);if(trail)sc.remove(trail);trail=id=='rest'||id=='flex'?null:mkTrail(m);trail&&sc.add(trail);[az,el]=m.cam;zoom=1;t=0;last=performance.now();body.setAct(m.act);body.mode(id=='rest'?1:0);poke()},
    play(v){playing=v;last=performance.now();if(v)fixed=null;poke()},get playing(){return playing},seek(u){fixed=u;playing=false;poke()},speed(v){speed=v},ana(v){body.ana(v);poke()},view(a,e,z){az=a;if(e!=null)el=e;if(z)zoom=z;poke()},cam:()=>[az,el],
    frame(u,a,e,z){fixed=u;playing=false;if(a!=null)az=a;if(e!=null)el=e;zoom=z||1;size();draw();return cv.toDataURL('image/jpeg',.93)},draw,levels(o){api.lv=o;body.setAct(o);poke()},phase:()=>fixed??phase(),trail(v){trailOn=v;poke()},seg(){const[a,b,c,d]=mv.dur;let q=t%(a+b+c+d);return q<a?[0,a-q]:q<a+b?[1,a+b-q]:q<a+b+c?[2,a+b+c-q]:[3,a+b+c+d-q]},get move(){return mv},webp(u,a,e,z){this.frame(u,a,e,z);draw();return cv.toDataURL('image/webp',.86)}};
  size();return api;
}
