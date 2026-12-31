// Deixa o jogo abrir sem internet. Com internet, busca sempre a versão mais nova; sem ela (ou se demorar), usa a guardada.
const CAIXA = 'bisca-1', BASE = ['./', 'firebase-config.js', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CAIXA).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'no-cache' }))))); });
// só mexe nas caixas da Bisca: outros jogos dividem o mesmo endereço
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('bisca-') && x !== CAIXA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
async function daRede(req, chave) {
  const c = await caches.open(CAIXA), rede = fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(chave, r.clone()); return r; });
  rede.catch(() => {});
  const guardada = await c.match(chave); if (!guardada) return rede;
  return Promise.race([rede.then(r => r.ok ? r : guardada, () => guardada), new Promise(ok => setTimeout(() => ok(guardada), 3500))]);
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.href.startsWith('https://www.gstatic.com/firebasejs/'))                     // arquivos do Firebase têm versão no nome: guardou, não muda mais
    return e.respondWith(caches.open(CAIXA).then(async c => (await c.match(u.href)) || fetch(e.request).then(r => { if (r.ok) c.put(u.href, r.clone()); return r; })));
  if (u.origin !== location.origin) return;
  const raiz = new URL('./', self.registration.scope).pathname, p = u.pathname.slice(raiz.length); if (!u.pathname.startsWith(raiz)) return;
  if (p === '' || p === 'index.html') e.respondWith(daRede(raiz, raiz));
  else if (BASE.includes(p)) e.respondWith(daRede(u.pathname, u.pathname));
});
