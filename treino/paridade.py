import json,numpy as np,torch,treinar_rede as T
net=T.Rede();net.load_state_dict(torch.load('rede.pt'));T.exportar(net,'/tmp/rp.json');reg=[]
o=T.distribuir;g={}
def d(N):
    r=o(N);g['b'],g['vira'],g['copas'],g['sab']=[a.copy() for a in r];return r
T.distribuir=d
f=T.politica(net,.3);pas=[]
def esc(x,h,ok,eu):
    s=f(x,h,ok,eu);
    with torch.no_grad():q=net(torch.from_numpy(x)).numpy()
    pas.append((x.copy(),h.copy(),ok.copy(),eu.copy(),s.copy(),q));return s
X,A,L,R=T.jogar(60,esc,sinais=0);out=[]
for i in range(60):out.append(dict(b=g['b'][i].tolist(),vira=int(g['vira'][i]),copas=bool(g['copas'][i]),R=float(R[i]),p=[dict(x=np.round(x[i],5).tolist(),ok=[int(c) for c in h[i][k[i]]],eu=int(eu[i]),c=int(h[i][s[i]]),q=q[i].tolist()) for x,h,k,eu,s,q in pas]))
json.dump(out,open('/tmp/par.json','w'))
