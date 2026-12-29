const M=require('../src/motor.js'),fs=require('fs');M.carregarRede(JSON.parse(fs.readFileSync('/tmp/rp.json')));const J=JSON.parse(fs.readFileSync('/tmp/par.json'));let er={ok:0,x:0,q:0,R:0,n:0},ex;
for(const g of J){const tr=g.copas?'c':'p';const nat=g.copas?['c','o','p','e']:['p','c','o','e'];const nome=i=>M.FORCA[i%10]+nat[i/10|0];const S=M.novaPartida();const inv=g.vira>=10;
 Object.assign(S,{trunfo:tr,inverteu:inv,vira:g.vira<0?null:nome(g.vira),fase:'virada',monte:g.b.map(nome),primeiro:0,op:{...S.op,trocaDois:false}});M.distribuir(S);
 // quem trocou o 2 já aparece nas cartas do python: refaz o registro
 const x0=g.p.slice(0,4);x0.forEach(p=>{for(let q=1;q<4;q++)for(let k=0;k<10;k++)if(p.x[390+10*q+k])S.trocou={l:(p.eu+q)%4,c:M.FORCA[k]+tr}});
 S.acumula=Math.round(g.p[0].x[444]*2);
 for(const p of g.p){er.n++;const l=S.vez;if(l!==p.eu){er.ok++;break}const E=M.entradas(S,l);const id=c=>E.id(c);const okj=M.permitidas(S,l).map(id).sort().join(),okp=[...p.ok].sort().join();if(okj!==okp){er.ok++;ex??=[okj,okp]}
  const dif=[...E.x].findIndex((v,i)=>Math.abs(v-p.x[i])>1e-3);if(dif>=0){er.x++;ex??=[dif,E.x[dif],p.x[dif],S.rodada,S.mesa.length]}
  const q=M.notas(S,l,M.permitidas(S,l));M.permitidas(S,l).forEach((c,i)=>{er.q=Math.max(er.q,Math.abs(q[i]-p.q[id(c)]))});
  S.placar=[0,0];M.jogar(S,l,nome(p.c));if(S.fase==='fimVaza'||S.fase==='fimPartida'){S.fase='fimVaza';S.placar=[0,0];M.recolher(S)}}
 const gg=[0,0];S.extras.forEach(e=>gg[e.d]+=e.n);if(Math.abs(gg[0]-gg[1]+(S.pontos[0]-S.pontos[1])/150-g.R)>1e-3){er.R++;ex??=['R',gg,S.pontos,g.R,S.extras]}}
console.log(er,ex);
