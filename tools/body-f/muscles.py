# Anatomical muscle map: polylines on the surface -> per-point part id, edge, fibre coordinate
import numpy as np, json
from body import V,F,G,J,S,W,VM,JM
bq=np.array([f for f,g in zip(F,G) if g=='body']); P=VM[:13380];PF=V[:13380];JJ=JM
TRI=np.r_[bq[:,[0,1,2]],bq[:,[0,2,3]]]
A,B,C=P[TRI[:,0]],P[TRI[:,1]],P[TRI[:,2]];AF,BF,CF=PF[TRI[:,0]],PF[TRI[:,1]],PF[TRI[:,2]]
def ray(o,d,first=True):
    o=np.array(o,float);d=np.array(d,float);d/=np.linalg.norm(d)
    e1=B-A;e2=C-A;h=np.cross(d,e2);a=(e1*h).sum(1);ok=abs(a)>1e-9;f=np.where(ok,1/np.where(ok,a,1),0)
    s=o-A;u=f*(s*h).sum(1);q=np.cross(s,e1);v=f*(q@d);t=f*(e2*q).sum(1)
    m=ok&(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)&(t>0)
    if not m.any(): return None
    I=np.nonzero(m)[0];i=I[np.argmin(t[I]) if first else np.argmax(t[I])];return AF[i]*(1-u[i]-v[i])+BF[i]*u[i]+CF[i]*v[i]
def jh(b):return JJ[S['bones'][b]['head']]
def jt(b):return JJ[S['bones'][b]['tail']]
def torso(view,pts):
    r=[]
    for p in pts:
        x,y,rad=p[:3]
        if view=='f': q=ray((x,y,5),(0,0,-1))
        elif view=='b': q=ray((x,y,-5),(0,0,1))
        else: # side: x is z coordinate; from inside outward
            q=ray((0,y,x),(1,0,0))
        r.append((*q,rad))
    return np.array(r)
def frame(a,b,front):
    ax=b-a;ax=ax/np.linalg.norm(ax);f=front-ax*(front@ax);f/=np.linalg.norm(f);l=np.cross(f,ax)
    return ax,f,l
Z=np.array([0,0,1.]);sh,el,wr=jh('upperarm01.L'),jh('lowerarm01.L'),jh('wrist.L');hp,kn,an=jh('upperleg01.L'),jh('lowerleg01.L'),jh('foot.L')
i2,i5=jh('finger2-1.L'),jh('finger5-1.L');pal=np.cross(i5-wr,i2-wr);pal/=np.linalg.norm(pal)
th=jh('finger1-2.L')
if pal@(jt('finger3-3.L')-jh('finger3-1.L'))<0: pal=-pal
def limb(which,pts):
    a,b,fr={'arm':(sh,el,Z),'fore':(el,wr,pal),'thigh':(hp,kn,Z),'shank':(kn,an,Z)}[which]
    ax,f,l=frame(a,b,fr)
    ref={'arm':np.array([1,.8,0.]),'fore':th-wr,'thigh':np.array([1.,0,0]),'shank':np.array([1.,0,0])}[which]
    if l@ref<0:l=-l
    r=[]
    for t,ang,rad in pts:
        g=np.radians(ang);c=a+(b-a)*t;d=np.cos(g)*f+np.sin(g)*l
        q=ray(c,d); r.append((*(q if q is not None else c+d*.6),rad))
    return np.array(r)
T=torso;Lm=limb
# (part, group, allowed regions, polylines)
PARTS=[
('pec_cl','chestU','T A',[T('f',[(.35,7.0,.16),(1.0,6.85,.22),(1.8,6.65,.25),(2.25,6.5,.16)]),T('f',[(.75,7.08,.14),(1.3,6.98,.17),(1.9,6.78,.18)])]),
('pec_st','chest','T A',[T('f',[(.16,6.65,.17),(.9,6.45,.25),(1.6,6.38,.25),(2.15,6.35,.16)]),T('f',[(.16,6.2,.2),(.9,6.1,.27),(1.6,6.2,.25),(2.1,6.28,.14)]),T('f',[(.2,5.78,.2),(.8,5.68,.28),(1.4,5.85,.27),(1.95,6.15,.15)]),T('f',[(.45,5.5,.12),(.95,5.45,.15),(1.45,5.6,.17)])]),
('delt_f','deltF','T A',[np.r_[T('f',[(1.75,7.32,.16),(2.3,7.05,.27)]),Lm('arm',[(.12,20,.32),(.3,40,.22),(.44,68,.1)])]]),
('delt_l','deltS','T A',[np.r_[T('f',[(2.3,7.45,.18)]),Lm('arm',[(.02,85,.33),(.18,85,.33),(.34,85,.22),(.47,85,.09)])]]),
('delt_r','deltR','T A',[np.r_[T('b',[(1.75,7.35,.15),(2.2,7.05,.25)]),Lm('arm',[(.1,155,.3),(.28,135,.22),(.43,104,.1)])]]),
('bi_s','biceps','A',[Lm('arm',[(.24,-28,.17),(.42,-28,.25),(.62,-28,.29),(.8,-22,.24),(.95,-15,.1)])]),
('bi_l','biceps','A',[Lm('arm',[(.26,10,.13),(.42,14,.22),(.62,16,.26),(.8,8,.2),(.95,-5,.1)])]),
('brach','biceps','A',[Lm('arm',[(.52,58,.1),(.7,55,.17),(.9,45,.17)])]),
('tri_lat','triceps','A',[Lm('arm',[(.2,130,.12),(.36,122,.23),(.55,122,.25),(.72,128,.17),(.8,140,.08)])]),
('tri_long','triceps','A T',[Lm('arm',[(.12,205,.16),(.34,192,.27),(.55,188,.29),(.74,180,.22),(.86,175,.1)])]),
('tri_med','triceps','A',[Lm('arm',[(.55,245,.12),(.72,232,.18),(.88,215,.14)])]),
('brachr','foreE','F',[np.r_[Lm('fore',[(.05,75,.2)]),Lm('fore',[(.14,72,.23),(.3,62,.23),(.5,62,.16),(.75,75,.08)])]]),
('ext1','foreE','F',[Lm('fore',[(.05,128,.17),(.25,118,.2),(.5,115,.17),(.8,112,.09)])]),
('ext2','foreE','F',[Lm('fore',[(.04,172,.16),(.25,160,.22),(.5,160,.19),(.85,165,.1)])]),
('ext3','foreE','F',[Lm('fore',[(.06,215,.14),(.28,205,.2),(.55,205,.15),(.85,210,.08)])]),
('flex1','foreF','F',[Lm('fore',[(.04,-10,.18),(.25,15,.2),(.5,18,.17),(.85,15,.08)])]),
('flex2','foreF','F',[Lm('fore',[(.04,-42,.18),(.25,-28,.22),(.5,-22,.18),(.85,-10,.08)])]),
('flex3','foreF','F',[Lm('fore',[(.05,-85,.17),(.25,-75,.23),(.5,-72,.19),(.85,-60,.09)])]),
]
for i,(y0,y1) in enumerate([(5.12,4.72),(4.62,4.12),(4.02,3.5),(3.36,2.0)]):
    ys=np.linspace(y0,y1,4 if i<3 else 6); r=(.33 if i<3 else .3)
    PARTS.append((f'abs{i}','abs','T',[T('f',[(.33 if i<3 else .3-.035*max(0,k-1),y,(.3 if i<3 else (.3-.03*k))) for k,y in enumerate(ys)])]))
PARTS+=[
('obl_a','obliques','T',[T('f',[(.92,4.75,.24),(.86,4.2,.24),(.84,3.6,.24),(.8,3.0,.2),(.7,2.55,.12)])]),
('obl_b','obliques','T',[T('s',[(.75,4.75,.26),(.72,4.2,.32),(.75,3.6,.34),(.8,3.15,.27)]),T('s',[(.2,4.4,.2),(.15,3.8,.28),(.2,3.3,.22)])]),
('ser0','serr','T',[T('s',[(.95,5.72,.13),(.45,5.62,.12)])]),
('ser1','serr','T',[T('s',[(1.0,5.42,.13),(.5,5.3,.13)])]),
('ser2','serr','T',[T('s',[(1.02,5.1,.13),(.55,4.98,.13)])]),
('lat','lats','T A',[T('b',[(1.95,6.25,.17),(1.6,5.6,.32),(1.15,4.9,.35),(.7,4.2,.22),(.4,3.6,.1)]),T('b',[(1.9,6.3,.15),(1.3,5.9,.27),(.8,5.45,.2)]),T('s',[(.1,6.05,.2),(.05,5.55,.28),(-.05,5.0,.26),(-.2,4.5,.2)])]),
('teres','rotator','T A',[T('b',[(1.3,6.28,.17),(1.75,6.42,.19),(2.1,6.5,.13)])]),
('infra','rotator','T A',[T('b',[(1.05,6.75,.18),(1.45,6.85,.24),(1.95,6.88,.18)])]),
('trap_u','trapsU','T N',[T('b',[(.22,8.7,.18),(.4,8.2,.26),(.85,7.75,.24),(1.45,7.55,.2),(1.9,7.48,.12)]),T('f',[(.72,8.05,.14),(1.0,7.72,.17),(1.5,7.55,.13)])]),
('trap_m','trapsM','T',[T('b',[(.18,7.55,.24),(.7,7.35,.24),(1.3,7.25,.18),(1.75,7.3,.1)]),T('b',[(.15,7.05,.22),(.6,7.0,.22),(1.05,7.08,.14)])]),
('trap_l','trapsM','T',[T('b',[(.12,6.55,.2),(.45,6.65,.22),(.85,6.85,.12)]),T('b',[(.1,5.0,.07),(.14,5.6,.14),(.26,6.15,.2)])]),
('erec','erectors','T',[T('b',[(.3,5.5,.1),(.36,4.9,.2),(.36,4.2,.26),(.33,3.5,.24),(.22,3.0,.14)])]),
('gl_max','glutes','T L',[T('b',[(.3,2.85,.22),(.75,2.5,.4),(1.2,2.05,.36),(1.6,1.6,.2)]),T('b',[(.25,2.3,.22),(.65,1.9,.4),(1.15,1.5,.32)]),T('b',[(.95,2.95,.22),(1.35,2.4,.27)])]),
('gl_med','abduct','T L',[T('s',[(-.2,3.0,.24),(0,2.6,.26),(.05,2.15,.18)]),T('b',[(1.25,3.1,.2),(1.5,2.75,.2)])]),
('tfl','abduct','T L',[T('s',[(.6,2.85,.15),(.55,2.4,.19),(.45,1.85,.12)])]),
('rf','quads','L T',[np.r_[T('f',[(1.18,2.3,.12)]),Lm('thigh',[(.12,18,.2),(.3,10,.3),(.52,6,.31),(.7,3,.22),(.82,0,.1)])]]),
('vl','quads','L',[Lm('thigh',[(.16,68,.17),(.34,60,.34),(.55,58,.36),(.74,52,.29),(.88,42,.13)]),Lm('thigh',[(.3,92,.18),(.55,92,.22),(.76,85,.14)])]),
('vm','quads','L',[Lm('thigh',[(.44,-34,.13),(.6,-40,.23),(.76,-46,.31),(.9,-46,.22)])]),
('add','adduct','L T',[Lm('thigh',[(.1,-50,.24),(.26,-62,.31),(.44,-78,.24),(.6,-90,.12)]),Lm('thigh',[(.12,-85,.24),(.3,-98,.25),(.5,-105,.14)])]),
('sart','sart','L',[Lm('thigh',[(.06,10,.08),(.22,-22,.09),(.42,-52,.09),(.62,-80,.09),(.85,-102,.09),(.99,-95,.08)])]),
('bf','hams','L',[Lm('thigh',[(.24,170,.17),(.42,158,.28),(.62,150,.29),(.82,138,.18),(1,128,.09)])]),
('semi','hams','L',[Lm('thigh',[(.24,192,.17),(.42,200,.27),(.62,208,.28),(.82,218,.18),(1,232,.09)])]),
('gas_l','calves','C L',[Lm('shank',[(-.02,150,.13),(.12,148,.27),(.27,146,.31),(.38,148,.22),(.46,155,.1)])]),
('gas_m','calves','C L',[Lm('shank',[(-.02,212,.13),(.12,214,.28),(.28,216,.33),(.42,212,.25),(.52,202,.1)])]),
('sol_l','calves','C',[Lm('shank',[(.3,108,.13),(.46,118,.18),(.62,135,.14),(.72,150,.08)])]),
('sol_m','calves','C',[Lm('shank',[(.36,252,.13),(.52,240,.18),(.66,222,.14),(.74,210,.08)])]),
('tib','shin','C',[Lm('shank',[(.06,30,.13),(.22,30,.2),(.42,26,.17),(.65,12,.09)])]),
('per','shin','C',[Lm('shank',[(.08,75,.13),(.25,72,.19),(.45,76,.15),(.7,88,.08)])]),
('scm','neck','N T',[np.r_[T('s',[(.42,9.0,.1),(.55,8.5,.13)]),T('f',[(.35,7.9,.12),(.14,7.45,.08)])]]),
]
GROUPS=sorted({p[1] for p in PARTS})
JJ=J;P=PF;A,B,C=AF,BF,CF
sh,el,wr=jh('upperarm01.L'),jh('lowerarm01.L'),jh('wrist.L');hp,kn,an=jh('upperleg01.L'),jh('lowerleg01.L'),jh('foot.L')
i2,i5=jh('finger2-1.L'),jh('finger5-1.L');pal=np.cross(i5-wr,i2-wr);pal/=np.linalg.norm(pal);th=jh('finger1-2.L')
if pal@(jt('finger3-3.L')-jh('finger3-1.L'))<0: pal=-pal
REG={'T':0,'A':1,'F':2,'H':3,'L':4,'C':5,'X':6,'N':7}
def regions():
    M=np.zeros((13380,8))
    for b,w in W.items():
        if b.startswith(('upperarm','shoulder')):r=1
        elif b.startswith('lowerarm'):r=2
        elif b.startswith(('wrist','finger','metac')):r=3
        elif b.startswith('upperleg'):r=4
        elif b.startswith('lowerleg'):r=5
        elif b.startswith(('foot','toe')):r=6
        elif b.startswith(('neck',)):r=7
        elif b.startswith(('spine','clav','pelvis','root','breast')):r=0
        else:r=7 if False else 3 if False else 6 if False else -1
        for i,x in w:
            if i<13380:
                if r>=0:M[i,r]+=x
    M[:,0]+=0; return M
def classify(p,n,Rw,head):
    """p: Nx3 (any side), returns part idx (-1 none), s1, edge, across"""
    q=p.copy();q[:,0]=abs(q[:,0]);N=len(q)
    best=np.full(N,9.,np.float32);sec=np.full(N,9.,np.float32);idx=np.full(N,-1,np.int16);acr=np.zeros(N,np.float32);alo=np.zeros(N,np.float32)
    for k,(nm,g,al,pls) in enumerate(PARTS):
        ok=np.zeros(N,bool)
        for r in al.split(): ok|=Rw[:,REG[r]]>.12
        allp=np.concatenate(pls); lo=allp[:,:3].min(0)-.55;hi=allp[:,:3].max(0)+.55
        ok&=((q>lo)&(q<hi)).all(1)&~head; I=np.nonzero(ok)[0]
        if not len(I):continue
        X=q[I];sb=np.full(len(I),9.);ab=np.zeros(len(I));tb=np.zeros(len(I));sw=np.zeros(len(I));sa=np.zeros(len(I))
        for li,pl in enumerate(pls):
            pl2=pl;ls=np.full(len(I),9.);lp=np.zeros(len(I));lt=np.zeros(len(I))
            # densify via catmull-rom
            m=len(pl);tt=np.linspace(0,m-1,(m-1)*4+1);i0=np.clip(tt.astype(int),0,m-2);u=(tt-i0)[:,None]
            g_=lambda i:pl[np.clip(i,0,m-1)]
            D=.5*((2*g_(i0))+(-g_(i0-1)+g_(i0+1))*u+(2*g_(i0-1)-5*g_(i0)+4*g_(i0+1)-g_(i0+2))*u*u+(-g_(i0-1)+3*g_(i0)-3*g_(i0+1)+g_(i0+2))*u**3)
            for j in range(len(D)-1):
                a,b=D[j,:3],D[j+1,:3];d=b-a;L=d@d+1e-9
                t=np.clip((X-a)@d/L,0,1);c=a+t[:,None]*d;v=X-c;dist=np.sqrt((v*v).sum(1))
                rad=D[j,3]+(D[j+1,3]-D[j,3])*t;s=dist/rad;m_=s<ls
                sd=(np.cross(n[I],d/np.sqrt(L))*np.array(v)).sum(1)/rad
                ls[m_]=s[m_];lp[m_]=sd[m_];lt[m_]=(j+t[m_])/(len(D)-1)
            w=1/(ls**4+1e-3);sw+=w;sa+=w*(li*2.2+lp);m_=ls<sb;sb[m_]=ls[m_];tb[m_]=lt[m_]
        # soften: outer limit 1.25
        bb=best[I];m1=sb<bb
        sec[I]=np.where(m1,bb,np.minimum(sec[I],sb));best[I]=np.where(m1,sb,bb)
        idx[I[m1]]=k;acr[I[m1]]=(sa/sw)[m1];alo[I[m1]]=tb[m1]
    LIM=1.42
    none=best>LIM;idx[none]=-1
    edge=np.minimum(sec-best,(LIM-best)*1.2);edge[none]=0
    return idx,best,np.clip(edge,0,2),acr,alo
