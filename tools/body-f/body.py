import numpy as np, json, sys
D='/home/claude/mh/src/makehuman/data/'
V=[];VT=[];F=[];FT=[];G=[];g=''
for l in open(D+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt': VT.append([float(x) for x in p[1:3]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f':
        a=[q.split('/') for q in p[1:]]
        F.append([int(x[0])-1 for x in a]); FT.append([int(x[1])-1 for x in a]); G.append(g)
V=np.array(V);VT=np.array(VT)
def T(n,w):
    if w==0:return
    for l in open(D+'targets/macrodetails/'+n+'.target'):
        if l[0]=='#' or not l.strip():continue
        p=l.split(); V[int(p[0])]+=w*np.array([float(x) for x in p[1:4]])
_V0=V.copy()
M=.84
T('caucasian-male-young',1)
T('universal-male-young-maxmuscle-averageweight',M);T('universal-male-young-averagemuscle-averageweight',1-M)
T('proportions/male-young-maxmuscle-averageweight-idealproportions',M*.8);T('proportions/male-young-averagemuscle-averageweight-idealproportions',(1-M)*.8)
T('height/male-young-maxmuscle-averageweight-maxheight',.18)
VM=V;V=_V0
F_=.62
T('caucasian-female-young',1)
T('universal-female-young-maxmuscle-averageweight',F_);T('universal-female-young-averagemuscle-averageweight',1-F_)
T('proportions/female-young-maxmuscle-averageweight-idealproportions',F_*.9);T('proportions/female-young-averagemuscle-averageweight-idealproportions',(1-F_)*.9)
T('height/female-young-maxmuscle-averageweight-maxheight',.75*F_);T('height/female-young-averagemuscle-averageweight-maxheight',.75*(1-F_))
S=json.load(open(D+'rigs/default.mhskel'));W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
J={k:V[v].mean(0) for k,v in S['joints'].items()}
JM={k:VM[v].mean(0) for k,v in S['joints'].items()}
_h=S['bones'];_a,_b=_h['upperleg01.L']['head'],_h['foot.L']['head']
SC=(JM[_a][1]-JM[_b][1])/(J[_a][1]-J[_b][1])
OFF=np.array([0,JM[_a][1]-J[_a][1]*SC,JM[_a][2]-J[_a][2]*SC])
V=V*SC+OFF;J={k:v*SC+OFF for k,v in J.items()}
if __name__=='__main__':
    print('scale',SC,OFF)
    for b in 'upperarm01.L lowerarm01.L wrist.L head neck01 clavicle.L upperleg01.L lowerleg01.L foot.L toe1-1.L spine01 spine03'.split(): print(b,JM[_h[b]['head']].round(2),J[_h[b]['head']].round(2))
    from collections import Counter
    print(Counter(G).most_common(6)); print(len(V),[len(f) for f in F[:3]])
    b=[f for f,g in zip(F,G) if g=='body']; ids=sorted({i for f in b for i in f}); print(len(b),len(ids),ids[-1])
    print(V[ids].min(0),V[ids].max(0))
    for b in 'root spine05 spine03 spine01 neck01 head clavicle.L shoulder01.L upperarm01.L upperarm02.L lowerarm01.L lowerarm02.L wrist.L finger3-1.L finger3-2.L finger3-3.L finger1-1.L pelvis.L upperleg01.L upperleg02.L lowerleg01.L lowerleg02.L foot.L toe1-1.L toe3-1.L'.split():
        B=S['bones'][b]; print(b,J[B['head']].round(2),J[B['tail']].round(2))
