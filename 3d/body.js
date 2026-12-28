// Тіло: меш, матеріал із картою м'язів і розв'язувач пози (IK)
import * as T from './three.module.js';
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
// дані тіла вантажаться лише для обраної статі
const {meta,mesh,mask,height}=await import(globalThis.ZT_GIRL?'./body-data-f.js':'./body-data.js');const GIRL=!!meta.girl,HS=meta.hand||1;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
export const G0=8.19; // підлога в координатах тіла
const H={};meta.bones.forEach((b,i)=>{const h=meta.heads[i];H[b]=V(h[0],h[1]+G0,h[2])});
const R=meta.rest,rv=k=>V(R[k][0],R[k][1]+G0,R[k][2]);
export const deg=Math.PI/180;
export const eul=(p=0,y=0,r=0)=>Q().setFromEuler(new T.Euler(p*deg,y*deg,r*deg,'YXZ'));
export const HIP=V(0,H['upperleg01.L'].y,H['upperleg01.L'].z);
const orth=(a,n)=>a.clone().addScaledVector(n,-a.dot(n)).normalize();
const basis=(u,n)=>{n=orth(n,u);const m=new T.Matrix4().makeBasis(u,n,V().crossVectors(u,n));return Q().setFromRotationMatrix(m)};
const bin=atob(mesh),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
const img=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s});

export async function makeBody(maxAniso=4){
  const n=meta.n,g=new T.BufferGeometry;let o=0;const take=(C,k)=>{const a=new C(buf.buffer,o,k);o+=a.byteLength;return a};
  const p=take(Uint16Array,n*4),nr=take(Int8Array,n*4),uv=take(Uint16Array,n*2),si=take(Uint8Array,n*4),sw=take(Uint8Array,n*4),am=take(Uint8Array,n*4),ix=take(Uint16Array,meta.t*3);
  const P=new Float32Array(n*3),L=meta.lo,U=meta.hi;for(let i=0;i<n;i++)for(let k=0;k<3;k++)P[i*3+k]=L[k]+(U[k]-L[k])*p[i*4+k]/65535+(k==1?G0:0);
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(nr,4,true));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));g.setAttribute('aM',new T.BufferAttribute(am,4));g.setIndex(new T.BufferAttribute(ix,1));
  const [mi,hi]=await Promise.all([img(mask),img(height)]);
  const tx=(i,near)=>{const t=new T.Texture(i);t.colorSpace=T.NoColorSpace;t.needsUpdate=true;if(near){t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false}else t.anisotropy=maxAniso;return t};
  const U_={uId:{value:tx(mi,true)},uAct:{value:new Float32Array(56)},uCon:{value:0},uAna:{value:0},uMode:{value:0},uSkin:{value:new T.Color(0x8a8f9f)},uHot:{value:new T.Color(0xff3d0a)},uWarm:{value:new T.Color(0xff9a1f)}};
  const m=new T.MeshPhysicalMaterial({map:tx(mi),bumpMap:tx(hi),bumpScale:2.2,roughness:.52,metalness:0,specularIntensity:.55});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U_);
    s.vertexShader='attribute vec4 aM;uniform float uAct[56];uniform float uCon;varying float vS,vHd;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vHd=smoothstep(16.2,16.4,position.y);vS=aM.z<.5?0.:(position.y<.27?1.+(.27-position.y)*30.:1.-(position.y-.27)*3.);vS=aM.z<.5?0.:max(vS,.6);int pid=int(aM.x+.5);if(pid>0)transformed+=normal*(aM.y/255.)*uAct[pid-1]*uCon*.085;`);
    s.fragmentShader='uniform sampler2D uId;uniform float uAct[56];uniform float uCon,uAna,uMode;uniform vec3 uSkin,uHot,uWarm;float gHot;vec3 gCol;float gCloth;varying float vS,vHd;\n'+s.fragmentShader
     .replace('#include <map_fragment>',`vec4 mk=texture2D(map,vMapUv);float hh=texture2D(bumpMap,vMapUv).r;
      int id=int(texture2D(uId,vMapUv).r*255.+.5);float a=id>0?uAct[id-1]:0.;float e=mk.g,cl=mk.b;
      float mus=id>0?1.:0.;vec3 c=uSkin*mix(${GIRL?'.76':'.62'},mix(1.,1.03,mus),smoothstep(0.,.42,e))*(.80+.42*hh);
      vec3 an=mix(vec3(.40,.35,.33),vec3(.20,.040,.036)*(.55+1.0*hh),smoothstep(.02,.38,e)*mus);c=mix(c,an,uAna);
      float shorts=smoothstep(.22,.30,cl)*(1.-smoothstep(.52,.6,cl))*(1.-vHd),hair=vHd*smoothstep(.0,1.,cl),shoe=smoothstep(.3,.5,vS),sole=smoothstep(1.0,1.12,vS);if(shoe>0.)hh=.5;
      c=mix(c,vec3(.022,.026,.045)*(.7+.6*hh),shorts);c=mix(c,vec3(.030,.027,.030)*(.3+1.4*hh),hair);c=mix(c,vec3(.03,.034,.05),shoe);c=mix(c,vec3(.62,.64,.70),sole);
      gCol=mix(uWarm,uHot,smoothstep(.45,.95,a));gHot=smoothstep(.0,.30,e)*clamp(a*2.4,0.,1.)*mix(.8,1.,uCon);
      if(uMode>.5){gCol=a<.4?vec3(.05,.62,.27):a<.75?vec3(1.,.46,.03):vec3(1.,.075,.015);gHot=smoothstep(0.,.30,e)*step(.05,a);}
      c=mix(c,gCol*(.40+.55*mix(hh,.80,shorts)),gHot${GIRL?'*(1.-.5*shorts)':''});gCloth=max(max(shorts,hair*.8),shoe);diffuseColor.rgb*=c;`)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.85,max(gCloth,gHot));')
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gCol*gHot*(.05+.14*uCon);')};
  const bones=meta.bones.map(b=>{const k=new T.Bone;k.position.copy(H[b]);return k});
  const mshh=new T.SkinnedMesh(g,m);mshh.frustumCulled=false;mshh.castShadow=mshh.receiveShadow=true;bones.forEach(b=>mshh.add(b));mshh.updateMatrixWorld(true);
  mshh.bind(new T.Skeleton(bones));
  const B={};meta.bones.forEach((b,i)=>B[b]=bones[i]);
  const parts=meta.parts;
  // Годинник на лівому зап'ясті й шнурівки
  const W=B['lowerarm02.L'],w0=H['lowerarm02.L'],w1=H['wrist.L'],ax=w1.clone().sub(w0).normalize(),wg=new T.Group;
  const blk=new T.MeshStandardMaterial({color:0x14161d,roughness:.6}),scr=new T.MeshStandardMaterial({color:0x05060a,roughness:.12,metalness:.3,emissive:0xff5a2b,emissiveIntensity:0}),mtl=new T.MeshStandardMaterial({color:0xb9bfca,roughness:.3,metalness:.9}),ora=new T.MeshStandardMaterial({color:0xff5a2b,roughness:.6,emissive:0xff5a2b,emissiveIntensity:.12});
  const strap=new T.Mesh(new T.CylinderGeometry(.325,.325,.24,28,1,true),blk);strap.scale.set(1.0,1,.95);blk.side=T.DoubleSide;
  const cs=new T.Mesh(new RoundedBoxGeometry(.46,.40,.14,3,.055),mtl),sr=new T.Mesh(new RoundedBoxGeometry(.40,.34,.02,2,.01),scr);cs.position.z=.325;sr.position.z=.40;wg.add(strap,cs,sr);
  const rc=document.createElement('canvas');rc.width=rc.height=64;{const x=rc.getContext('2d');[['#ff5a2b',26],['#7bf5c4',18],['#29d3f0',10]].forEach(([c,r],i)=>{x.strokeStyle=c;x.lineWidth=6;x.beginPath();x.arc(32,32,r,-1.57,2.6+i*.7);x.stroke()})}
  const rg=new T.Mesh(new T.PlaneGeometry(.3,.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(rc),transparent:true}));rg.position.z=.412;wg.add(rg);
  wg.position.copy(w1).addScaledVector(ax,-.42).sub(w0);wg.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),ax);wg.rotateY(62*deg);if(GIRL)wg.scale.setScalar(.88);W.add(wg);
  for(const x of[1,-1]){for(const[r,a,c]of[[.1635,.46,0x39424f],[.165,.22,0x06070a]]){const e=new T.Mesh(new T.SphereGeometry(r,20,8,0,7,0,a),new T.MeshStandardMaterial({color:c,roughness:.15}));e.rotation.x=Math.PI/2+.02;GIRL?(e.scale.setScalar(.955),e.position.set(x*(meta.eye[0]+.002),meta.eye[1]+.004,meta.eye[2]+.008)):e.position.set(x*.308,.409,.899);B.head.add(e)}}
  for(const s of['L','R']){const f=B['foot.'+s],h=H['foot.'+s],x0=(s=='L'?1:-1)*2.13;for(let i=0;i<4;i++){const z=.86+i*.19,y=G0-7.17-i*.095,l=new T.Mesh(new T.CapsuleGeometry(.028,.34-i*.02,3,8),ora);l.rotation.z=Math.PI/2;l.rotation.y=(i%2?1:-1)*.18;GIRL?l.position.set((s=='L'?1:-1)*(2.13-2.07)*meta.shoe[2]+h.x,y*.94+.02,(z-.16)*meta.shoe[3]+h.z).sub(h):l.position.set(x0,y,z).sub(h);l.castShadow=false;f.add(l)}}
  if(GIRL){ // зібране волосся: пучок на маківці
    const hm=new T.MeshStandardMaterial({color:0x2a2226,roughness:.8}),bun=new T.Group;
    const b=new T.Mesh(new T.SphereGeometry(.45,28,20),hm);b.scale.set(1,.86,1);bun.add(b);
    for(let i=0;i<9;i++){const a=i/9*6.283,c=new T.CatmullRomCurve3([[.40,-.26],[.47,.02],[.33,.27],[.04,.37]].map(([r,y],k)=>V(r*Math.cos(a+k*.42),y,r*Math.sin(a+k*.42))));bun.add(new T.Mesh(new T.TubeGeometry(c,12,.075,7),hm))}
    const tie=new T.Mesh(new T.TorusGeometry(.33,.055,10,28),ora);tie.rotation.x=Math.PI/2;tie.position.y=-.30;bun.add(tie);
    bun.position.set(0,1.50,-.42);bun.rotation.x=-.42;bun.traverse(o=>{o.castShadow=true});B.head.add(bun)}
  wg.traverse(o=>{o.castShadow=false;o.userData.watch=1});
  return {mesh:mshh,B,mat:m,setAct(map){parts.forEach(([,g],i)=>U_.uAct.value[i]=map[g]||0)},con(v){U_.uCon.value=v},ana(v){U_.uAna.value=v},mode(v){U_.uMode.value=v},pose:s=>solve(B,s)};
}
const st=(b,p,q)=>{b.position.copy(p);b.quaternion.copy(q)};
const rot=(q,v)=>v.clone().applyQuaternion(q);
// скручування q навколо осі a, частка k
function twist(q,a,k){const d=q.x*a.x+q.y*a.y+q.z*a.z;let an=2*Math.atan2(d,q.w);if(an>Math.PI)an-=2*Math.PI;if(an<-Math.PI)an+=2*Math.PI;return Q().setFromAxisAngle(a,an*k)}
function ik(S,W,l1,l2,pole){const d=W.clone().sub(S);let D=d.length();const ax=d.divideScalar(D||1);D=Math.min(D,(l1+l2)*.9995);const c=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-c*c)),p=orth(pole,ax);
  const E=S.clone().addScaledVector(ax,c).addScaledVector(p,h),W2=S.clone().addScaledVector(ax,D);return{E,W:W2,u:E.clone().sub(S).normalize(),f:W2.clone().sub(E).normalize(),n:V().crossVectors(p,ax)}}
// пряме задання: напрямки плеча й передпліччя (стегна й гомілки)
function fk(S,u,f,l1,l2,pole){const E=S.clone().addScaledVector(u,l1),W=E.clone().addScaledVector(f,l2),ax=W.clone().sub(S).normalize(),n=V().crossVectors(u,f).add(V().crossVectors(pole,ax).multiplyScalar(.06)).normalize();return{E,W,u:u.clone(),f:f.clone(),n}}
const ID=Q(),BACK=V(0,0,-1);
// хват: повороти фаланг (вектор повороту в системі кисті: уздовж, до великого пальця, до долоні), пораховані під гриф
const GRIP=[[[0.808,-0.19,-0.01],[0.979,-0.088,-0.005],[0.933,0.335,0.088]],[[0.109,-0.899,-0.117],[0.116,-1.608,-0.032],[0.122,-2.35,0.024]],[[-0.097,-0.8,0.104],[-0.084,-1.83,0.017],[-0.115,-2.631,-0.026]],[[-0.21,-0.639,0.267],[-0.258,-1.558,0.097],[-0.367,-2.235,-0.018]],[[-0.222,-0.2,0.387],[-0.337,-0.939,0.2],[-0.411,-1.38,0.123]]];
const LIMB={};
for(const s of['L','R']){const x=s=='L'?1:-1,mir=v=>x==1?v:V(-v.x,v.y,v.z);
  const sh=H['upperarm01.'+s],el=H['lowerarm01.'+s],wr=H['wrist.'+s],hp=H['upperleg01.'+s],kn=H['lowerleg01.'+s],an=H['foot.'+s];
  const u=el.clone().sub(sh).normalize(),f=wr.clone().sub(el).normalize(),na=V().crossVectors(u,f).normalize();
  const tu=kn.clone().sub(hp).normalize(),tf=an.clone().sub(kn).normalize(),nl=V().crossVectors(V(0,0,1),an.clone().sub(hp).normalize()).normalize();
  const kn3=mir(rv('grip3')),fw=kn3.clone().sub(wr).normalize(),th=orth(mir(rv('i2')).sub(mir(rv('i5'))),fw),pl=orth(mir(V(...R.palL)),fw);pl.copy(orth(pl,th));
  LIMB[s]={x,l1:el.distanceTo(sh),l2:wr.distanceTo(el),bu:basis(u,na).invert(),bf:basis(f,na).invert(),t1:kn.distanceTo(hp),t2:an.distanceTo(kn),btu:basis(tu,nl).invert(),btf:basis(tf,nl).invert(),
    bh:basis(fw,th).invert(),fw,th,pl,grip:fw.clone().multiplyScalar(0.985*HS).addScaledVector(pl,GIRL?.36:.395),
    fr:GRIP.map(f=>f.map(([a,b,c])=>{const v=V().addScaledVector(fw,a).addScaledVector(th,b).addScaledVector(pl,c).multiplyScalar(x),l=v.length();return{ax:v.divideScalar(l||1),a:l}}))}}
export const LEN={thigh:LIMB.L.t1,shank:LIMB.L.t2,arm:LIMB.L.l1,fore:LIMB.L.l2,hipX:H['upperleg01.L'].x};
// точка, жорстко закріплена на грудній клітці / тазі
function spine(s){const Rp=s.pelR,Rc=s.chestR||Rp,o={},ch=['root','spine05','spine04','spine03','spine02','spine01'],k=[0,.12,.35,.62,.85,1];
  let q=Rp,p=s.pel.clone().add(rot(Rp,H.root.clone().sub(HIP))),prev='root';o.root=[p,q];
  for(let i=1;i<6;i++){const b=ch[i],np=p.clone().add(rot(q,H[b].clone().sub(H[prev])));q=Rp.clone().slerp(Rc,k[i]);p=np;prev=b;o[b]=[p,q]}return o}
export const chestPoint=(s,pt)=>{const c=spine(s).spine01;return c[0].clone().add(rot(c[1],pt.clone().sub(H.spine01)))};
export const REST=H;
function solve(B,s){
  const o=spine(s);for(const b in o)st(B[b],...o[b]);
  const [cp,cq]=o.spine01,at=(p,q,b,a)=>p.clone().add(rot(q,H[b].clone().sub(H[a])));
  const hq=s.headR||cq,nq=cq.clone().slerp(hq,.5),np=at(cp,cq,'neck01','spine01');st(B.neck01,np,nq);st(B.head,at(np,nq,'head','neck01'),hq);
  const out={};
  for(const d of['L','R']){const K=LIMB[d],x=K.x,h=s['hand'+d],n=b=>b+'.'+d;
    // ---- рука
    const cl=at(cp,cq,n('clavicle'),'spine01');let qc=cq.clone(),qs=cq.clone(),S,Wt=h.g?h.g.clone():null,r,Rh;
    for(let it=0;it<5;it++){
      const sp=at(cl,qc,n('shoulder01'),n('clavicle'));S=at(sp,qs,n('upperarm01'),n('shoulder01'));out.sp=sp;
      const fq=h.w?ID:cq,t=(h.ua||h.loc?rot(fq,h.ax):h.ax.clone()).normalize();
      if(h.ua)r=fk(S,rot(fq,h.ua).normalize(),rot(fq,h.fa).normalize(),K.l1,K.l2,rot(fq,h.pole||BACK));
      else r=ik(S,Wt,K.l1,K.l2,h.loc?rot(cq,h.pole):h.pole);
      let f=r.f.clone();if(h.ext)f.applyAxisAngle(t,h.ext*deg*x);out['ax'+d]=t;Rh=basis(orth(f,t),t).multiply(K.bh);
      if(!h.ua)Wt=h.g.clone().sub(rot(Rh,K.grip));
      const loc=rot(cq.clone().invert(),r.u),ev=Math.asin(Math.max(-1,Math.min(1,loc.y)))/deg; // підйом плеча
      const up=(ev+50)/140*34*(ev>-50?1:.4)+(h.shrug||0),fw=loc.z*14+(h.prot||0);
      qc=cq.clone().multiply(Q().setFromEuler(new T.Euler(0,-x*fw*deg,x*up*.55*deg,'YXZ')));
      qs=cq.clone().multiply(Q().setFromEuler(new T.Euler(0,-x*fw*1.2*deg,x*up*deg,'YXZ')));
    }
    const Ru=basis(r.u,r.n).multiply(K.bu),Rf=basis(r.f,r.n).multiply(K.bf);
    const du=Ru.clone().multiply(qs.clone().invert()),R1=twist(du,r.u,-.6).multiply(Ru);
    st(B[n('clavicle')],cl,qc);st(B[n('shoulder01')],out.sp,qs);st(B[n('upperarm01')],S,R1);st(B[n('upperarm02')],S.clone().add(rot(Ru,H[n('upperarm02')].clone().sub(H[n('upperarm01')]))),Ru);
    const dh=Rh.clone().multiply(Rf.clone().invert());
    st(B[n('lowerarm01')],r.E,twist(dh,r.f,.22).multiply(Rf));st(B[n('lowerarm02')],r.E.clone().add(rot(Rf,H[n('lowerarm02')].clone().sub(H[n('lowerarm01')]))),twist(dh,r.f,.68).multiply(Rf));
    st(B[n('wrist')],r.W,Rh);out['elbow'+d]=r.E;out['wrist'+d]=r.W;out['sh'+d]=S;out['grip'+d]=r.W.clone().add(rot(Rh,K.grip));out['hq'+d]=Rh;
    const gr=h.grip??1;
    for(let i=1;i<6;i++){let p=r.W,q=Rh,prev=n('wrist');for(let j=1;j<4;j++){const b=n(`finger${i}-${j}`);p=p.clone().add(rot(q,H[b].clone().sub(H[prev])));prev=b;
      const v=K.fr[i-1][j-1];q=v.a?Rh.clone().multiply(Q().setFromAxisAngle(v.ax,v.a*gr)):Rh;st(B[b],p,q)}}
    // допоміжні кістки: половина кута, шкіра в згині тримає об'єм
    st(B[n('elbH')],r.E,Rf.clone().slerp(Ru,.5));st(B[n('delH')],S,qs.clone().slerp(R1,.5));
    // ---- нога
    const F=s['foot'+d],hp=s.pel.clone().add(rot(s.pelR,H[n('upperleg01')].clone().sub(HIP))),l=F.th?fk(hp,F.th.clone().normalize(),F.sh.clone().normalize(),K.t1,K.t2,F.pole||rot(s.pelR,V(0,0,1))):ik(hp,F.p,K.t1,K.t2,F.pole);
    const Rt=basis(l.u,l.n).multiply(K.btu),Rs=basis(l.f,l.n).multiply(K.btf),R0=twist(Rt.clone().multiply(s.pelR.clone().invert()),l.u,-.4).multiply(Rt);
    st(B[n('upperleg01')],hp,s.pelR.clone().slerp(R0,.95));st(B[n('upperleg02')],hp.clone().add(rot(Rt,H[n('upperleg02')].clone().sub(H[n('upperleg01')]))),Rt);
    st(B[n('lowerleg01')],l.E,Rs);st(B[n('kneeH')],l.E,Rs.clone().slerp(Rt,.5));st(B[n('hipH')],hp,s.pelR.clone().slerp(R0,.5));st(B[n('lowerleg02')],l.E.clone().add(rot(Rs,H[n('lowerleg02')].clone().sub(H[n('lowerleg01')]))),Rs);
    const fq=F.q||(F.pt!=null?Rs.clone().multiply(eul(F.pt)):Rs);st(B[n('foot')],l.W,fq);st(B[n('toe')],l.W.clone().add(rot(fq,H[n('toe')].clone().sub(H[n('foot')]))),fq.clone().multiply(eul(-(F.toe||0))));
    out['knee'+d]=l.E;out['ankle'+d]=l.W;out['hip'+d]=hp;out['footQ'+d]=fq;
  }
  return out;
}
