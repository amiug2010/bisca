// joga pela tela e, a cada quadro, procura a mesma carta em dois lugares; depois testa o relógio
const {chromium}=require('/home/claude/tools/node_modules/playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const abre=async()=>{const p=await b.newPage({viewport:{width:360,height:740}});p.on('pageerror',e=>console.log('ERR',e.stack));await p.goto('file:///home/claude/bisca/index.html');await p.fill('#nome','Jose');await p.click('[data-a=treino]');return p};
const caça=async n=>{const p=await abre();await p.evaluate(()=>{for(const k in TEMPO_FX)TEMPO_FX[k]=0;const st=setTimeout;window.setTimeout=(f,ms,...a)=>st(f,ms/7,...a);
 window.R={quadros:0,rep:[],partidas:0,maos:0};let ult='';(function q(){const v=mesa&&mesa.v;if(v&&v.fase!=='lobby'){R.quadros++;const el=[...vivos.values()].map(e=>e.querySelector('.c').dataset.face).filter(Boolean);R.faces=Math.max(R.faces||0,el.length);const ch=[...vivos].filter(([k,e])=>k[0]==='c'&&k.slice(1)!==e.querySelector('.c').dataset.face);if(ch.length)R.rep.push(['desenho trocado']);if(v.vira&&vivos.get('vira')&&vivos.get('vira').querySelector('.c').dataset.face!==v.vira)R.rep.push(['virada errada']);
  if(new Set(el).size!==el.length)R.rep.push([v.fase,v.rodada,[...vivos.keys()].join()]);
  const vis=[...mesa.mao,...(v.mesa||[]).map(j=>j.c)];if(new Set(vis).size!==vis.length)R.rep.push(['dados',...vis]);
  if(v.fase+v.mao!==ult){ult=v.fase+v.mao;if(v.fase==='fimMao'||v.fase==='fimPartida')R.maos++;if(v.fase==='fimPartida')R.partidas++}
  const eu=meuLugar();if(v.fase==='jogo'&&v.vez===eu&&!enviada){const o=Motor.permitidas({...v,maos:{[eu]:mesa.mao}},eu);mesa.enviar({t:'jogar',c:o[Math.random()*o.length|0]})}else if(v.fase==='corte'&&v.cortador===eu)mesa.enviar({t:'corte',pos:1+Math.random()*39});else if(v.fase==='fimMao')mesa.enviar({t:'seguir'});else if(v.fase==='fimPartida')mesa.enviar({t:'comecar'})}
  requestAnimationFrame(q)})()});await p.click('[data-a=comecar]');await p.waitForTimeout(n*1000);const r=await p.evaluate(()=>R);await p.close();return r};
const rs=await Promise.all([caça(150),caça(150),caça(150)]);console.log('tela:',rs.map(r=>({quadros:r.quadros,maos:r.maos,partidas:r.partidas,faces:r.faces,repetidas:r.rep.length,ex:r.rep[0]})));
// relógio de verdade
const p=await abre();await p.click('[data-a=comecar]');await p.evaluate(()=>{const h=mesa.h,S=h.S;h.pausar(true);if(S.fase==='corte')Motor.cortarBaralho(S,S.cortador,9);S.primeiro=0;Motor.distribuir(S);Motor.fecharTroca(S);h.pausado=false;h.publicar()});
for(const [i,ms] of [[0,350],[1,500],[2,9500]]){await p.waitForTimeout(ms);await p.screenshot({path:`/tmp/r${i}.png`})}
const t=Date.now();const antes=await p.evaluate(()=>mesa.mao.length);console.log('contagem',await p.textContent('#dica'));
await p.click('[data-a=pausa]');await p.waitForTimeout(3000);await p.click('[data-a=fechar]');await p.waitForTimeout(300);console.log('depois de 3 s em pausa',await p.textContent('#dica'));
await p.waitForSelector('#avisos div');console.log('caiu sozinha:',await p.textContent('#avisos'),antes,'->',await p.evaluate(()=>mesa.mao.length));await p.screenshot({path:'/tmp/r3.png'});await b.close()})()
