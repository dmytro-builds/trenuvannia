from muscles import *; from body import VT,FT
import scipy.sparse as sp, ctypes, cv2, struct
from scipy.ndimage import distance_transform_edt
# ---- mesh: body + eyeballs
eye=[(f,t) for f,t,g in zip(F,FT,G) if g in('helper-l-eye','helper-r-eye')]
print('eyes',len(eye))
bt=np.array([f for f,g in zip(FT,G) if g=='body'])
nV=13380
_M0=VM[:nV];_M1=V[:nV]
def X(p):
    p=np.array(p,float);d_=np.linalg.norm(_M0-p,axis=1);k_=np.argsort(d_)[:4];w_=1/(d_[k_]+.02);w_/=w_.sum();return p+((_M1[k_]-_M0[k_])*w_[:,None]).sum(0)
AN=jh('foot.L');KX,KZ=.9,.9
fx=lambda x:(x-2.07)*KX+AN[0]      # взуття: з чоловічих координат у жіночі
fz=lambda z:(z-.16)*KZ+AN[2]
NV=X([0,3.18,.95])
# ---- one Catmull-Clark step
def cc(Q,n):
    m=len(Q);E=np.sort(np.stack([Q,np.roll(Q,-1,1)],2).reshape(-1,2),1);U,inv,cnt=np.unique(E,axis=0,return_inverse=True,return_counts=True);inv=inv.reshape(m,4);ne=len(U)
    Fm=sp.csr_matrix((np.full(4*m,.25),(np.repeat(np.arange(m),4),Q.ravel())),(m,n))
    Mid=sp.csr_matrix((np.full(2*ne,.5),(np.repeat(np.arange(ne),2),U.ravel())),(ne,n))
    EF=sp.csr_matrix((np.ones(4*m),(inv.ravel(),np.repeat(np.arange(m),4))),(ne,m));bd=cnt==1
    Eh=sp.diags(np.where(bd,1,.5))@Mid+sp.diags(np.where(bd,0,.5/np.maximum(cnt,1)))@EF@Fm
    VF=sp.csr_matrix((np.ones(4*m),(Q.ravel(),np.repeat(np.arange(m),4))),(n,m));k=np.maximum(np.asarray(VF.sum(1)).ravel(),1)
    VE=sp.csr_matrix((np.ones(2*ne),(U.ravel(),np.repeat(np.arange(ne),2))),(n,ne));ke=np.maximum(np.asarray(VE.sum(1)).ravel(),1)
    bv=np.zeros(n,bool);bv[U[bd].ravel()]=1
    Vi=sp.diags(1/k/k)@VF@Fm+sp.diags(2/k/ke)@VE@Mid+sp.diags((k-3)/k)
    VB=sp.csr_matrix((np.ones(2*bd.sum()),(U[bd].ravel(),np.repeat(np.nonzero(bd)[0],2))),(n,ne));kb=np.maximum(np.asarray(VB.sum(1)).ravel(),1)
    Vb=sp.diags(.5/kb)@VB@Mid+.5*sp.eye(n)
    Vn=sp.diags((~bv).astype(float))@Vi+sp.diags(bv.astype(float))@Vb
    S=sp.vstack([Vn,Eh,Fm]).tocsr(); L=sp.vstack([sp.eye(n),Mid,Fm]).tocsr()
    fi=np.arange(m)+n+ne;ed=inv+n
    NQ=np.concatenate([np.stack([Q[:,i],ed[:,i],fi,ed[:,(i-1)%4]],1) for i in range(4)])
    return S,L,NQ,inv
Sm,Li,Q1,_=cc(bq,nV); P1=Sm@P
_,Lt,T1,_=cc(bt,len(VT)); UV1=Lt@VT   # uv topology subdivided with same face order
R0=regions();R1=Li@R0
def normals(P,Q):
    fn=np.cross(P[Q[:,2]]-P[Q[:,0]],P[Q[:,3]]-P[Q[:,1]]);n=np.zeros_like(P)
    for k in range(4):np.add.at(n,Q[:,k],fn)
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
N1=normals(P1,Q1)
nb=len(P1);E=np.concatenate([Q1[:,[i,(i+1)%4]] for i in range(4)]);E=np.r_[E,E[:,::-1]]
Ad=sp.csr_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(nb,nb));Ad.data[:]=1;Ad=sp.diags(1/np.asarray(Ad.sum(1)).ravel())@Ad
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def fields(p,n,r):
    idx,s,e,a,al=classify(p,n,r,p[:,1]>9.1)
    grp=np.array([x[1] for x in PARTS]+['']);g=grp[idx]
    ax=abs(p[:,0]);mid=np.isin(g,['abs','chest','trapsM','erectors','glutes','chestU'])
    e=np.where(mid,np.minimum(e,ax*3.2),e)
    return idx,s,e,a,al
TOPL,TOPN=5.18,6.55
def cloth(p,r):
    y=p[:,1];x=abs(p[:,0]);z=p[:,2];arm=r[:,1]+r[:,2]+r[:,3]
    waist=3.38-.10*(z>0)*ss(1.2,0,x);hem=.02
    sh=np.minimum(ss(waist+.05,waist-.05,y),ss(hem-.05,hem+.05,y))*(arm<.3)
    # виріз спереду, борцівка ззаду, широкі лямки
    fr=ss(-.15,.15,z);neckF=6.45+.95*ss(.3,.84,x)+1.6*ss(.80,.90,x);neckB=6.75+.65*ss(.05,.84,x)+1.6*ss(.80,.90,x);neck=neckF*fr+neckB*(1-fr)
    armh=np.where(z>0,1.30+.50*ss(6.55,5.9,y),1.08+.22*ss(7.0,7.5,y)+.80*ss(6.75,5.7,y))
    top=np.minimum.reduce([ss(TOPL-.05,TOPL+.05,y),ss(neck+.05,neck-.05,y),np.maximum(ss(armh+.05,armh-.05,x),ss(5.95,5.85,y))])*ss(.86,.74,arm)*(y<8.1)
    return np.maximum(sh,top),y*0
idx1,s1,e1,a1,_=fields(P1,N1,R1)
sho,shoe=cloth(P1,R1)
# ---- sculpt: muscle bellies + creases
dome=np.where(idx1>=0,ss(0,.75,e1),0)
amp=np.array([{'abs':.022,'obliques':.03,'serr':.045,'quads':.06,'calves':.06,'chest':.0,'chestU':.012,'deltF':.055,'deltS':.06,'deltR':.05,'biceps':.06,'triceps':.055,'erectors':.05,'lats':.045,'glutes':.03,'hams':.05,'neck':.03,'trapsU':.045,'trapsM':.035,'rotator':.04,'foreE':.035,'foreF':.035}.get(p[1],.03) for p in PARTS]+[0])[idx1]*.55
d=dome*amp-.012*(idx1>=0)*(1-dome)
for _ in range(3): d=.5*d+.5*(Ad@d)
P2=P1+N1*d[:,None]
_t=(ss(TOPL-.1,TOPL+.35,P1[:,1])*ss(7.0,6.5,P1[:,1])*ss(.1,.4,P1[:,2])*(R1[:,1]<.2))[:,None]
for _ in range(70): P2=P2+.55*_t*(Ad@P2-P2)
_z=np.where((abs(P1[:,0])>.4)&(abs(P1[:,0])<1.5)&(P1[:,1]>5)&(P1[:,1]<6.6)&(R1[:,1]<.2),P1[:,2],-9);_k=np.argmax(np.where(P1[:,0]>0,_z,-9));_c=P1[_k]
for _s in(1,-1):
    _q=P2-_c*[_s,1,1];_r=np.linalg.norm(_q,axis=1);_m=(_r<1.05)&(R1[:,1]<.2)&(P1[:,2]>0);_ax=(N1[_m&(_r>.4)]).mean(0);_ax/=np.linalg.norm(_ax);_u=np.cross([0,1,0],_ax);_u/=np.linalg.norm(_u);_v=np.cross(_ax,_u)
    _a,_b,_h=_q@_u,_q@_v,_q@_ax;_B=lambda k:np.stack([np.ones(k.sum()),_a[k],_b[k],_a[k]**2,_a[k]*_b[k],_b[k]**2,_a[k]**3,_a[k]**2*_b[k],_a[k]*_b[k]**2,_b[k]**3],1)
    _f=_m&(_r>.5);_co=np.linalg.lstsq(_B(_f),_h[_f],rcond=None)[0];_g=_m&(_r<.8);P2[_g]+=np.outer((_B(_g)@_co-_h[_g])*ss(.80,.42,_r[_g]),_ax)
_n2=P2.copy()
for _ in range(6): _n2=.5*_n2+.5*(Ad@_n2)
_n2=normals(_n2,Q1);_gw=np.zeros(nb)
for _s in(1,-1): _gw=np.maximum(_gw,ss(.95,.7,np.linalg.norm(P2-_c*[_s,1,1],axis=1)))
_gw=(_gw*(R1[:,1]<.2))[:,None];N1=N1*(1-_gw)+_n2*_gw;N1/=np.linalg.norm(N1,axis=1,keepdims=True)
P2=P2+N1*(.05*_t)
# ---- кісткові орієнтири: наколінок, його зв'язка, лікоть, ключиці, пупок, сухожилля кисті, вени
def lmk(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);g=np.zeros(len(p));t=np.zeros(len(p))
    k=jh('lowerleg01.L');dx,dy,dz=(q-k).T;fr=ss(.05,.3,dz)*(abs(dy)<2)
    r=np.sqrt((dx/.27)**2+((dy-.16)/.33)**2);g+=fr*.075*ss(1.25,.35,r);t+=fr*(.26*ss(1.02,.8,r)-.20*np.exp(-((r-1.15)/.16)**2))
    lig=np.exp(-(dx/.105)**2)*ss(-.98,-.8,dy)*ss(-.1,-.3,dy);g+=fr*.028*lig;t+=fr*.14*lig
    for sx_ in(-.33,.33):g-=fr*.03*np.exp(-((dx-sx_)/.13)**2-((dy+.12)/.24)**2)
    e=jh('lowerarm01.L');u=jh('wrist.L')-e;L=np.linalg.norm(u);u/=L;ua=e-jh('upperarm02.L');ua/=np.linalg.norm(ua);bk=ua-u;bk/=np.linalg.norm(bk)
    c=e+bk*.30;r=np.linalg.norm(q-c,axis=1);g+=.045*ss(.30,.05,r);t+=.12*ss(.22,.1,r)
    a_c,b_c=X([.24,7.42,.92]),X([1.95,7.62,.42]);v=b_c-a_c;tt_=np.clip((q-a_c)@v/(v@v),0,1);bow=np.sin(tt_*np.pi*2)*.10
    pc=a_c+tt_[:,None]*v;pc[:,2]+=bow;dc=np.linalg.norm((q-pc)*[1,1,.45],axis=1);g+=.03*ss(.17,.03,dc);t+=.10*ss(.12,.03,dc)
    nv=np.hypot(p[:,0]/.8,p[:,1]-NV[1]-.12)*np.where(p[:,2]>.6,1,99);g-=.06*ss(.10,.02,nv);t+=-.42*ss(.085,.03,nv)+.10*np.exp(-((nv-.13)/.035)**2)
    # кисть: сухожилля розгиначів на тильному боці
    w=jh('wrist.L');fw=jh('finger3-1.L')-w;fl=np.linalg.norm(fw);fw/=fl;th=i2-i5;th=th-fw*(th@fw);th/=np.linalg.norm(th);pl=pal-fw*(pal@fw);pl-=th*(pl@th);pl/=np.linalg.norm(pl)
    m=q-w;f_,h_,b_=m@fw,m@th,m@pl;bkh=ss(.10,-.06,b_)*ss(.1,.3,f_)*ss(1.25,1.08,f_)*(np.linalg.norm(m,axis=1)<1.9)
    for i in(2,3,4,5):
        kn=jh(f'finger{i}-1.L')-w;kh,kf=kn@th,kn@fw;cx=np.interp(f_,[.05,kf],[kh*.38,kh]);rd=np.exp(-((h_-cx)/.05)**2);t+=bkh*.26*(rd-.25)*ss(1.15,.9,f_/kf);g+=.022*bkh*np.exp(-((h_-kh)/.09)**2-((f_-kf)/.12)**2)
    # вени передпліччя й плеча
    def vein(o,d,Ln,paths,seed):
        nonlocal t
        m=q-o;a=m@d;rr=m-np.outer(a,d);e1=np.array([0,0,1.])-d*d[2];e1/=np.linalg.norm(e1);e2=np.cross(d,e1);an=np.arctan2(rr@e2,rr@e1);R=np.linalg.norm(rr,axis=1);ok=ss(0,.12,a/Ln)*ss(1,.9,a/Ln)*(R<.95)
        for k,(a0,a1,wd,hh) in enumerate(paths):
            w_=a0+(a1-a0)*a/Ln+.42*(noise1(a*1.7+7*k+seed,31)-.5)+.12*(noise1(a*6+5*k,32)-.5);dd=(an-w_+np.pi)%(2*np.pi)-np.pi;t+=.35*ok*hh*np.exp(-(dd*R/wd)**2)
    vein(e,u,L,[(.9,.2,.036,.30),(-.6,.4,.030,.26),(1.9,1.2,.030,.24),(-1.5,-.7,.028,.20)],3)
    s0=jh('upperarm01.L');du=e-s0;Lu=np.linalg.norm(du);vein(s0,du/Lu,Lu,[(.55,.35,.032,.22)],9)
    return g,t
def noise1(x,seed):
    t=np.random.RandomState(seed).rand(4096);i=np.floor(x).astype(int);f=x-i;f=f*f*(3-2*f);return t[i%4096]*(1-f)+t[(i+1)%4096]*f
P2=P2+N1*lmk(P1)[0][:,None]
# feet shrink inside the shoe
fm=ss(-7.0,-7.3,P1[:,1]);sx=np.where(P1[:,0]>0,1,-1)
P2=P2+N1*(sho*.035)[:,None]
c0=np.stack([sx*fx(2.12),np.full(nb,-7.74),np.clip(P1[:,2],fz(-.1),fz(1.5))],1);P2=P2*(1-fm[:,None])+(c0+(P2-c0)*.55)*fm[:,None]
# ---- texture bake
W=2048;tq=T1;tris=np.r_[Q1[:,[0,1,2]],Q1[:,[0,2,3]]];tt=np.r_[tq[:,[0,1,2]],tq[:,[0,2,3]]]
uvp=np.stack([UV1[:,0]*W,(1-UV1[:,1])*W],1).astype(np.float32)[tt].reshape(-1,6).copy()
tri=np.full(W*W,-1,np.int32);ba=np.zeros((W*W,3),np.float32)
L=ctypes.CDLL('./rast.so');L.rast(len(tt),uvp.ctypes.data_as(ctypes.c_void_p),W,tri.ctypes.data_as(ctypes.c_void_p),ba.ctypes.data_as(ctypes.c_void_p))
I=np.nonzero(tri>=0)[0];print('fill',len(I)/W/W);vi=tris[tri[I]];w=ba[I][:,:,None]
pt=(P1[vi]*w).sum(1);nt=(N1[vi]*w).sum(1);rt=(R1[vi]*w).sum(1)
id_,s_,e_,a_,al_=fields(pt,nt,rt);cs,cf=cloth(pt,rt)
rs=np.random.RandomState(1)
def noise1(x,seed):
    t=np.random.RandomState(seed).rand(4096);i=np.floor(x).astype(int);f=x-i;f=f*f*(3-2*f);return t[i%4096]*(1-f)+t[(i+1)%4096]*f
def fib(a,al,k):  # strands running along the fibre
    return .55*noise1(a*15+k*37.3+1.2*noise1(al*5+k,7),1)+.3*noise1(a*34+k*11+1.5*noise1(al*9+k,8),2)+.15*noise1(a*70+k*5,3)
fb=fib(a_+50,al_,id_)
dm=np.where(id_>=0,ss(0,.55,e_),0)
h=np.where(id_>=0,.42+.20*dm+.17*(fb-.5)*ss(.05,.5,e_),.42)
sk=(noise1(pt[:,0]*40,4)+noise1(pt[:,1]*40,5)+noise1(pt[:,2]*40,6))/3
weave=.5+.5*np.sin(pt[:,1]*150)*np.sin((pt[:,0]+pt[:,2])*150)
h=np.where(np.isin(np.array([x[1] for x in PARTS]+[''])[id_],['abs','obliques','serr']),.42+(h-.42)*.5,h);h=np.clip(h+lmk(pt)[1],.03,1);c=np.maximum(cs,cf);ci=ss(.0,1,c);h=h*(1-ci)+(.42+.12*(weave-.5)*ss(.9,1,c))*ci
seam=(ss(.05,.0,abs(pt[:,1]-.08))+ss(.05,0,abs(pt[:,1]-2.98))+ss(.045,0,abs(pt[:,1]-TOPL-.22)))*cs;h-=seam*.2
edge=np.where(id_>=0,np.clip(e_/1.0,0,1),0)
hj=np.array(jh('head'));q_=pt-hj;
ax=abs(q_[:,0]);yb=np.interp(q_[:,2],[-.95,-.45,-.25,.1,.33,.44,.56,.70,.86,1.05,1.3],[-.34,-.24,-.06,.26,.24,.48,.74,.84,.85,.82,.80])
hz=noise1(q_[:,0]*55+q_[:,2]*31,21)*.5+noise1(q_[:,2]*61-q_[:,1]*23,22)*.5;hair=ss(-.03,.17,q_[:,1]-yb+.10*(hz-.5));er=np.sqrt(((q_[:,2]-.04)/.27)**2+((q_[:,1]-.22)/.36)**2);hair=hair*np.where(ax>.5,ss(.98,1.22,er+.12*(hz-.5)),1)*np.where(q_[:,1]>-.35,1,0)
evm=V[sorted({i for f,_ in eye for i in f})];ec=evm[evm[:,0]>0].mean(0)-hj;print('eye',ec,(evm[evm[:,0]>0]-hj).min(0),(evm[evm[:,0]>0]-hj).max(0))
bx=(ax-ec[0])/.27;by=q_[:,1]-(ec[1]+.27+.045*(1-bx**2)-.03*np.clip(bx,0,2));brow=.75*ss(.040,.010,abs(by)+.016*bx+.02*(hz-.5))*ss(1.05,.6,abs(bx))*(q_[:,2]>.5)
hair=np.maximum(hair,brow*.999);hn=.5*noise1(q_[:,0]*26+3*noise1(q_[:,1]*9,11),12)+.5*noise1(q_[:,2]*26+3*noise1(q_[:,1]*11,13),14)
h=h*(1-hair)+(.55+.35*(hn-.5))*hair
def full(x,fill=0):
    o=np.full(W*W,fill,np.float32);o[I]=x;return o.reshape(W,W)
_,(iy,ix)=distance_transform_edt((tri<0).reshape(W,W),return_indices=True)
pad=lambda m:m[iy,ix]
H=pad(full(h));Ed=full(edge);nm=np.zeros(W*W,bool);nm[I]=id_<0;nm=nm.reshape(W,W);ins=(tri>=0).reshape(W,W)
mu=ins&~nm;Ed=np.where(nm,np.clip(distance_transform_edt(~mu)/26.,0,1),Ed);Ed=pad(Ed.astype(np.float32));Ed=cv2.GaussianBlur(Ed,(0,0),1.0);H=cv2.GaussianBlur(H,(0,0),.9)
_so=np.isin(np.array([x[1] for x in PARTS]+[''])[id_],['abs','obliques','serr']);Ed=np.where(pad(full(_so.astype(float)))>.5,1-(1-Ed)*.5,Ed).astype(np.float32);Ed=cv2.GaussianBlur(Ed,(0,0),1.5)
Cl=pad(full(cs*.5+cf*1.0));ID=pad(full(np.where(id_<0,0,id_+1)))
sole=pad(full((pt[:,1]<-7.93)*cf));Cl=np.where(sole>.5,.8,Cl);Cl=np.maximum(Cl,pad(full(hair)))   # 0 skin .5 shorts .8 sole 1 shoe
u8=lambda m:np.clip(m*255+.5,0,255).astype(np.uint8)
cv2.imwrite('out/height.webp',u8(H),[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite('out/mask.png',np.dstack([u8(Cl),u8(Ed),ID.astype(np.uint8)]),[cv2.IMWRITE_PNG_COMPRESSION,9]) # BGR => R=id G=edge B=cloth
# ---- bones
B=['root','spine05','spine04','spine03','spine02','spine01','neck01','head']
for s in'LR':B+=[f'{b}.{s}' for b in('clavicle','shoulder01','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist','upperleg01','upperleg02','lowerleg01','lowerleg02','foot','toe')]+[f'finger{i}-{j}.{s}' for i in range(1,6) for j in(1,2,3)]
def mp(b):
    if b in B:return b
    s=b[-2:]
    if b.startswith('metac'):return'wrist'+s
    if b.startswith('toe'):return'toe'+s
    if b.startswith('pelvis'):return'root'
    if b.startswith('breast'):return'spine01'   # chest
    if b.startswith(('neck',)):return'neck01'
    return'head'
WM=np.zeros((nV,len(B)))
for b,w_ in W_.items() if False else __import__('body').W.items():
    k=B.index(mp(b))
    for i,x in w_:
        if i<nV:WM[i,k]+=x
WM/=WM.sum(1,keepdims=True);W1=Li@WM
# допоміжні кістки суглобів: крутяться на половину кута, тому згин не «здувається»
HELP={'kneeH':(('upperleg01','upperleg02'),('lowerleg01','lowerleg02'),'lowerleg01',1),'elbH':(('upperarm01','upperarm02'),('lowerarm01','lowerarm02'),'lowerarm01',1),'delH':(('shoulder01','clavicle'),('upperarm01','upperarm02'),'upperarm01',.9),'hipH':(('root','spine05'),('upperleg01','upperleg02'),'upperleg01',.75)}
for s in'LR':
    for hn,(ga,gb,hj_,kk) in HELP.items():
        ia=[B.index(b if b in B else b+'.'+s) for b in ga];ib=[B.index(b+'.'+s) for b in gb]
        a,b_=W1[:,ia].sum(1),W1[:,ib].sum(1);m=np.minimum(a,b_);t=a+b_+1e-9;hw=kk*(.75*m+.25*a*b_/t)
        W1[:,ia]*=(1-hw/(a+1e-9))[:,None];W1[:,ib]*=(1-hw/(b_+1e-9))[:,None];W1=np.c_[W1,2*hw];B.append(hn+'.'+s)
# rigid shoes
for s,sx in(('L',1),('R',-1)):
    m=(P1[:,1]<-7.2)&(P1[:,0]*sx>0);k,t=B.index('foot.'+s),B.index('toe.'+s);z=ss(fz(1.0),fz(1.5),P1[m,2]);W1[m]=0;W1[np.nonzero(m)[0],k]=1-z;W1[np.nonzero(m)[0],t]=z
def head(b):
    if b[:-2] in HELP:return jh(HELP[b[:-2]][2]+b[-2:])
    if b.startswith('toe'):return np.array([(1 if b[-1]=='L' else -1)*fx(2.05),-7.95,fz(1.2)])
    return jh(b)
# ---- eyes appended
ev=sorted({i for f,_ in eye for i in f});mpv={v:i for i,v in enumerate(ev)}
# final verts = unique (pos,uv)
key=np.stack([Q1.ravel(),T1.ravel()],1);U,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.reshape(-1,4)
N2=normals(P2,Q1)
Pf=P2[U[:,0]];Nf=N2[U[:,0]];UVf=UV1[U[:,1]];Wf=W1[U[:,0]]
_w=P1.copy();_w[:,0]=abs(_w[:,0]);pf=np.where(idx1<0,0,idx1+1)[U[:,0]];df=(dome*ss(.55,1.5,np.linalg.norm(_w-jh('wrist.L'),axis=1)))[U[:,0]]
eq=np.array([[mpv[i] for i in f] for f,_ in eye]) if eye else np.zeros((0,4),int)
if len(eq):
    ep=V[ev];en=np.zeros_like(ep);
    for s in(1,-1):
        m=ep[:,0]*s>0;c0=(ep[m].min(0)+ep[m].max(0))/2;en[m]=(ep[m]-c0)/np.linalg.norm(ep[m]-c0,axis=1,keepdims=True)
    w0=np.zeros((len(ev),len(B)));w0[:,B.index('head')]=1;off=len(Pf)
    Pf=np.r_[Pf,ep];Nf=np.r_[Nf,en];UVf=np.r_[UVf,np.tile(UV1[Q1[0,0]*0]*0+[.001,.001],(len(ev),1))];Wf=np.r_[Wf,w0];pf=np.r_[pf,np.zeros(len(ev),int)];df=np.r_[df,np.zeros(len(ev))];inv=np.r_[inv,eq+off]
# ---- shoes: superellipse sections along z, sole band
cl=np.zeros(len(Pf),int)
def shoe_mesh(sd):
    NZ,NA=44,56;z0,z1=-.72,2.42;t=np.linspace(0,1,NZ);z=z0+(z1-z0)*(.5-.5*np.cos(np.pi*t));P_=[];
    f=lambda xs,ys:np.interp(z,xs,ys)
    from scipy.interpolate import PchipInterpolator as PI
    g=lambda xs,ys:PI(xs,ys)(z)
    cap=np.sqrt(np.clip(1-np.clip((z-(z1-.62))/.62,0,1)**2.4,0,1))*np.sqrt(np.clip(1-np.clip(((z0+.45)-z)/.45,0,1)**2.2,0,1))
    wo=g([z0,-.2,.5,1.3,1.75,z1],[.36,.42,.42,.56,.56,.42])*cap;wi_=g([z0,-.2,.5,1.3,1.75,z1],[.36,.40,.33,.44,.46,.40])*cap
    top=g([z0,-.35,.15,.55,1.0,1.6,2.1,z1],[-6.98,-6.86,-6.9,-7.08,-7.34,-7.56,-7.68,-7.8]);bot=-8.19+.10*np.clip((z-1.6)/.8,0,1)**2+.05*np.clip((z0+.3-z)/.3,0,1)
    cx=g([z0,.5,1.3,z1],[2.10,2.13,2.18,2.12]);top=bot+(top-bot)*np.where(z>.6,np.maximum(cap,.0)**.8,np.maximum(cap,.25)**.5)
    k=[]
    for i in range(NZ):
        a=np.linspace(0,2*np.pi,NA,endpoint=False);ca,sa=np.cos(a),np.sin(a);h=(top[i]-bot[i])/2;yc=(top[i]+bot[i])/2
        e=.62;X_=np.sign(ca)*abs(ca)**e;Y_=np.sign(sa)*abs(sa)**(.62 if True else 1)
        yy=yc+h*Y_;up=np.clip((yy+7.75)/(max(top[i]+7.75,.05)),0,1);w=np.where(ca>0,wo[i],wi_[i])
        up2=np.clip((yy+7.8)/.95,0,1);w=w*(1-.38*up2**1.5)+(yy<-7.93)*.045*cap[i]
        xx=cx[i]+X_*w;P_+=[np.array([fx(x)*sd,y if y<-7.9 else -7.9+(y+7.9)*.93,fz(z[i])]) for x,y in zip(xx,yy)];k+=[2 if y<-7.925 else 1 for y in yy]
    P_=np.array(P_);Q_=[]
    for i in range(NZ-1):
        for j in range(NA):
            q=[i*NA+j,i*NA+(j+1)%NA,(i+1)*NA+(j+1)%NA,(i+1)*NA+j];Q_.append(q if sd<0 else q[::-1])
    Q_=np.array(Q_);n_=normals(P_,Q_);return P_,n_,Q_,np.array(k)
trx=[]
for s_,sd in(('L',1),('R',-1)):
    p_,n_,q_,k_=shoe_mesh(sd);o_=len(Pf);
    if ((p_-p_.mean(0))*n_).sum(1).mean()<0:n_=-n_;q_=q_[:,::-1]
    w0=np.zeros((len(p_),len(B)));zz=ss(fz(.85),fz(1.45),p_[:,2]);w0[:,B.index('foot.'+s_)]=1-zz;w0[:,B.index('toe.'+s_)]=zz
    Pf=np.r_[Pf,p_];Nf=np.r_[Nf,n_];UVf=np.r_[UVf,np.tile([.001,.001],(len(p_),1))];Wf=np.r_[Wf,w0];pf=np.r_[pf,np.zeros(len(p_),int)];df=np.r_[df,np.zeros(len(p_))];cl=np.r_[cl,k_];inv=np.r_[inv,q_+o_]
ids=np.argsort(-Wf,1)[:,:4];ww=np.take_along_axis(Wf,ids,1);ww/=ww.sum(1,keepdims=True);wi=np.round(ww*255).astype(int);wi[:,0]+=255-wi.sum(1)
tr=np.r_[inv[:,[0,1,2]],inv[:,[0,2,3]]];n=len(Pf);print('verts',n,'tris',len(tr))
lo,hi=Pf.min(0),Pf.max(0);q=np.round((Pf-lo)/(hi-lo)*65535).astype('<u2')
buf=b''.join([np.c_[q,np.zeros(n,'<u2')].astype('<u2').tobytes(),np.c_[np.round(Nf*127),np.zeros(n)].astype('i1').tobytes(),np.round(np.clip(UVf,0,1)*65535).astype('<u2').tobytes(),ids.astype('u1').tobytes(),wi.astype('u1').tobytes(),np.c_[pf,np.round(df*255),cl,np.zeros(n)].astype('u1').tobytes(),tr.astype('<u2' if n<65536 else '<u4').tobytes()])
open('out/body.bin','wb').write(buf)
rest={k:[round(float(x),4) for x in v] for k,v in dict(palL=pal,grip3=jh('finger3-1.L'),i2=i2,i5=i5,ball=jh('toe3-1.L')).items()}
json.dump(dict(n=n,t=len(tr),lo=lo.tolist(),hi=hi.tolist(),bones=B,heads=[[round(float(x),4) for x in head(b)] for b in B],parts=[[p[0],p[1]] for p in PARTS],rest=rest,girl=1,eye=[float(v) for v in ec],shoe=[float(AN[0]),float(AN[2]),KX,KZ],hand=.85),open('out/body.json','w'))
