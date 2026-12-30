"""Treina a rede da bisca jogando contra si mesma (Deep Monte Carlo).
Cada ponto tem sempre 40 jogadas, entao milhares de partidas andam juntas.
Cartas: naipe*10 + forca (2,3,4,5,6,Q,J,K,7,A); naipe 0 e sempre o trunfo.
Uso: python3 treinar_rede.py MINUTOS [ponto_de_partida.pt]"""
import sys, time, json, numpy as np, torch, torch.nn as nn, torch.nn.functional as F
D, PT = 448, np.array([0, 0, 0, 0, 0, 2, 3, 4, 10, 11] * 4, np.int64)
rng = np.random.default_rng(int(time.time()))
class Rede(nn.Module):
    def __init__(s, a=256, b=128):
        super().__init__(); s.l = nn.Sequential(nn.Linear(D, a), nn.ReLU(), nn.Linear(a, b), nn.ReLU(), nn.Linear(b, 40))
    def forward(s, x): return s.l(x)

def distribuir(N):
    r = np.arange(N); bate = rng.random(N) < .15; copas = bate | (rng.random(N) < .25); rk = rng.integers(0, 10, N)
    vira = np.where(rk >= 8, -1, rk); vira = np.where(bate, -1, vira)  # com 7 ou as no corte, a carta volta para o monte
    b = np.argsort(rng.random((N, 40)), 1)
    pos = np.argmax(b == vira[:, None], 1); tem = vira >= 0
    b[r[tem], pos[tem]] = b[tem, 39]; b[tem, 39] = vira[tem]
    sab = np.zeros((N, 4, 10), bool)                       # trunfos que a mesa sabe com quem estao
    # troca do 2 pela virada: carta i vai para o lugar i%4
    p2 = np.argmax(b == 0, 1); tr = tem & (vira < 8) & (vira > 0) & (p2 < 12)
    b[r[tr], p2[tr]] = vira[tr]; b[tr, 39] = 0; sab[r[tr], p2[tr] % 4, vira[tr]] = True
    return b, np.where(tr, 0, vira), copas, sab

def jogar(N, escolher, guardar=True, sinais=.1):
    r = np.arange(N); b, vira, copas, sab_pub = distribuir(N); sab_dup = sab_pub.copy()
    mao = np.stack([b[:, [i, i + 4, i + 8]] for i in range(4)], 1); p = 12
    acum = (rng.random(N) < .06).astype(np.int64); lider = np.zeros(N, np.int64); sete = np.zeros(N, bool)
    hist = np.zeros((N, 4, 40), bool); saiu = np.zeros((N, 40), bool); pontos = np.zeros((N, 2), np.int64); ganho = np.zeros((N, 2), np.int64)
    X, A, L = [], [], []
    for v in range(10):
        mesa = np.full((N, 4), -1); quem = np.zeros((N, 4), np.int64); vc = np.full(N, -1); vq = np.zeros(N, np.int64); m7 = np.full(N, -1)
        for n in range(4):
            eu = (lider + n) % 4; h = mao[r, eu]; d = eu % 2
            for c in (8, 9):                                   # avisos de "sete" e "as"
                fala = (h == c).any(1) & (rng.random(N) < sinais); sab_dup[r[fala], eu[fala], c] = True
                pub = fala & (rng.random(N) < .6); sab_pub[r[pub], eu[pub], c] = True
            tv = h >= 0
            x = np.zeros((N, D), np.float32)
            i, j = np.nonzero(tv); x[i, h[i, j]] = 1
            oc = ~saiu; oc[i, h[i, j]] = False; fundo = (vira >= 0) & (v < 7); oc[r[fundo], vira[fundo]] = False
            x[:, 40:80] = oc; x[r[fundo], 80 + vira[fundo]] = 1
            for k in range(n): x[r, 120 + 40 * ((quem[:, k] - eu) % 4 - 1) + mesa[:, k]] = 1
            for q in range(4): x[:, 240 + 40 * q:280 + 40 * q] = hist[r, (eu + q) % 4]
            for q in (1, 2, 3):
                o = (eu + q) % 4; s = sab_dup if q == 2 else sab_pub; x[:, 390 + 10 * q:400 + 10 * q] = s[r, o] & ~saiu[:, :10]
            x[:, 430 + v] = 1; x[:, 440] = pontos[r, d] / 120; x[:, 441] = pontos[r, 1 - d] / 120; x[:, 442] = copas; x[:, 443] = sete; x[:, 444] = acum / 2; x[:, 445] = n / 3; x[:, 446] = ganho[r, d] / 4; x[:, 447] = ganho[r, 1 - d] / 4
            # permitidas
            if v < 9:
                t7 = (h == 8) & (n == 3); ta = (h == 9) & ~sete[:, None]; tr = t7 | ta; todas = (tr | ~tv).all(1)
                ok = tv & ~tr; ok = np.where(todas[:, None], np.where(t7.any(1)[:, None], t7, tv), ok)
            else: ok = tv
            s = escolher(x, h, ok, eu); c = h[r, s]
            if guardar: X.append(x); A.append(c); L.append(d.copy())
            mao[r, eu, s] = -1; saiu[r, c] = True; mesa[:, n] = c; quem[:, n] = eu
            rele = (c == 9) & (m7 >= 0) & (m7 % 2 != d); fd = (n == 3) & (mesa[:, 0] == 8)
            ganho[r, d] += rele * np.where(fd, 2, 1) * np.where(copas, 2, 1)
            m7 = np.where(c == 8, eu, m7); sete |= c == 8
            g = (vc < 0) | ((c // 10 == vc // 10) & (c > vc)) | ((c < 10) & (vc >= 10)); vc = np.where(g, c, vc); vq = np.where(g, eu, vq)
        for k in range(4): hist[r, quem[:, k], mesa[:, k]] = True
        pontos[r, vq % 2] += PT[mesa].sum(1)
        if v == 0: ganho[r, lider % 2] += ((mesa[:, 0] == 8) & (vq == lider)) * np.where(copas, 2, 1)
        lider = vq
        if p < 40:
            for k in range(4):
                o = (vq + k) % 4; vaz = np.argmax(mao[r, o] < 0, 1); mao[r, o, vaz] = b[:, p]; p += 1
    dif = pontos[:, 0] - pontos[:, 1]; w = (dif < 0).astype(int); vt = np.where(dif == 0, 0, 1 + (pontos.min(1) <= 30) + (pontos.max(1) == 61) + acum)
    ganho[r, w] += vt; R = (ganho[:, 0] - ganho[:, 1] + dif / 150).astype(np.float32)
    return X, A, L, R

def politica(net, eps):
    def f(x, h, ok, eu):
        with torch.no_grad(): q = net(torch.from_numpy(x)).numpy()
        q = np.take_along_axis(q, np.maximum(h, 0), 1); 
        if eps: q = np.where((rng.random(len(q)) < eps)[:, None], rng.random(q.shape) , q - 0)
        return np.argmax(np.where(ok, q, -1e9), 1)
    return f

def exportar(net, arq):
    import base64
    ps = [m for m in net.l if isinstance(m, nn.Linear)]; o = []
    for m in ps:
        w = m.weight.detach().numpy(); e = np.abs(w).max(1, keepdims=True) / 127; q = np.clip(np.round(w / e), -127, 127).astype(np.int8)
        o.append({'e': base64.b64encode(e.astype(np.float32).tobytes()).decode(), 'b': base64.b64encode(m.bias.detach().numpy().astype(np.float32).tobytes()).decode(), 'w': base64.b64encode(q.tobytes()).decode(), 's': [w.shape[1], w.shape[0]]})
    json.dump(o, open(arq, 'w'))

if __name__ == '__main__':
    minutos = float(sys.argv[1]); net = Rede()
    if len(sys.argv) > 2: net.load_state_dict(torch.load(sys.argv[2]))
    lr0 = 1e-3 if len(sys.argv) < 3 else 4e-4; opt = torch.optim.Adam(net.parameters(), lr0); t0 = time.time(); it = 0; N = 2048; prox = 0; md = 0
    while (f := (time.time() - t0) / 60 / minutos) < 1:
        for g in opt.param_groups: g['lr'] = lr0 * (1 - .93 * f)
        X, A, L, R = jogar(N, politica(net, (.08 if len(sys.argv) < 3 else .04) * (1 - f) + .005)); it += 1
        X = torch.from_numpy(np.concatenate(X)); A = torch.from_numpy(np.concatenate(A)); L = np.concatenate(L); Y = torch.from_numpy(np.where(L == 0, 1, -1).astype(np.float32) * np.tile(R, 40))
        pm = torch.randperm(len(X))
        for i in range(0, len(X), 2048):
            j = pm[i:i + 2048]; q = net(X[j]).gather(1, A[j, None])[:, 0]; l = F.smooth_l1_loss(q, Y[j]); opt.zero_grad(); l.backward(); opt.step(); md = .99 * md + .01 * l.item()
        if time.time() > prox:
            prox = time.time() + 60; print(f'{(time.time()-t0)/60:.1f} min, {it*N} pontos, erro {md:.4f}', flush=True); torch.save(net.state_dict(), 'rede.pt'); exportar(net, 'rede.json')
    torch.save(net.state_dict(), 'rede.pt'); exportar(net, 'rede.json'); print('fim', it * N)
