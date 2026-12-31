const M=require('../src/motor.js'),A=require('assert');
const base=o=>{const S=M.novaPartida({});M.baterCopas(S,S.cortador);S.trunfo='p';M.distribuir(S);M.fecharTroca(S);Object.assign(S,o);return S};
let S;
// cortes
for(const [c,t,inv] of [['7p','e',1],['Ae','p',1],['7c','o',1],['Ao','c',1],['Kp','p',0]]){S=M.novaPartida();const i=S.monte.indexOf(c);[S.monte[20],S.monte[i]]=[S.monte[i],S.monte[20]];A(M.cortarBaralho(S,S.cortador,20));A.equal(S.trunfo,t);A.equal(S.inverteu,!!inv);inv?A.equal(S.vira,null):A.equal(S.monte[39],c);A.equal(S.virou,c);A(S.monte.includes(c));A.equal(new Set(S.monte).size,40)}
A(!M.baterCopas(S,S.cortador));
const joga=(t,maos,jog,ex)=>{S=base({trunfo:t,maos:maos.map(m=>[...m]),lider:0,vez:0,...ex});for(const c of jog)A(M.jogar(S,S.vez,c),'jogada '+c);return S};
const k=()=>S.fx.l.map(f=>f.k).join();
const X=['3o','4o','5o'];
joga('p',[['7p','3c','4c'],['Ap','2o','3o'],X,X],['7p','Ap']);A.equal(k(),'rele');A.deepEqual(S.placar,[0,1]);
joga('c',[['7c','3p','4p'],['Ac','2o','3o'],X,X],['7c','Ac']);A.equal(k(),'releCopas');A.deepEqual(S.placar,[0,2]);
joga('p',[['7p','3c'],['2o'],['3o'],['Ap','4o']],['7p','2o','3o','Ap']);A.equal(k(),'releFundo');A.deepEqual(S.placar,[0,2]);
joga('c',[['7c','3p'],['2o'],['3o'],['Ac','4o']],['7c','2o','3o','Ac']);A.equal(k(),'releFundoCopasGato');A.equal(S.fase,'fimPartida');A.deepEqual(S.placar,[0,4]);
joga('c',[['7c','3p'],['2o'],['3o'],['Ac','4o']],['7c','2o','3o','Ac'],{placar:[1,0]});A.equal(k(),'releFundoCopas,campeao');
joga('p',[['7p','3c'],['2o'],['3o'],['Ap','4o']],['7p','2o','3o','Ap'],{placar:[0,3]});A.equal(k(),'releFundo,gato');
joga('p',[['7p','3c'],['2o'],['Ap'],['4o']],['7p','2o','Ap']);A.equal(k(),'encarteSete');A.deepEqual(S.placar,[0,0]); // parceiro
joga('p',[['Kc'],['2p']],['Kc','2p']);A.equal(k(),'cortar');
joga('p',[['Kc'],['7p']],['Kc','7p']);A.equal(k(),'cortarAlto');
joga('p',[['7c'],['Ac']],['7c','Ac']);A.equal(k(),'encarteSete');joga('p',[['7c'],['2p'],['Ac']],['7c','2p','Ac']);A.equal(k(),'carta');joga('p',[['7o'],['Ac']],['7o','Ac']);A.equal(k(),'carta');
joga('p',[['Kc'],['7c']],['Kc','7c']);A.equal(k(),'encarte');
joga('p',[['3c'],['Kc']],['3c','Kc']);A.equal(k(),'encartar');
joga('p',[['Kc'],['3c']],['Kc','3c']);A.equal(k(),'carta');
joga('p',[['3o'],['4o'],['7p','3c'],['Ap','4o']],['3o','4o','7p','Ap']);A.equal(k(),'rele');A.deepEqual(S.placar,[0,1]); // 7 no meio: relé simples
const fecha=(a,b,ac)=>{S=base({trunfo:'p',rodada:9,monte:[],pontos:[a,b],acumula:ac,mesa:[{l:0,c:'3o'},{l:1,c:'2o'},{l:2,c:'2c'},{l:3,c:'3c'}],vez:null,fase:'fimVaza',maos:[[],[],[],[]]});M.recolher(S);return S};
fecha(61,59,0);A.deepEqual(S.placar,[2,0]);fecha(62,58,0);A.deepEqual(S.placar,[1,0]);fecha(60,60,0);A.deepEqual(S.placar,[0,0]);A.equal(S.acumula,1);M.novaMao(S);A.equal(S.acumula,1);
fecha(50,70,1);A.deepEqual(S.placar,[0,2]);A.equal(S.acumula,0);fecha(61,59,1);A.deepEqual(S.placar,[3,0]);fecha(100,20,0);A.deepEqual(S.placar,[2,0]);
// rodar o sete
joga('p',[['7p','3c'],['2o'],['3o'],['4o']],['7p','2o','3o','4o']);M.recolher(S);A.deepEqual(S.placar,[1,0]);
joga('c',[['7c','3p'],['2o'],['3o'],['4o']],['7c','2o','3o','4o']);M.recolher(S);A.deepEqual(S.placar,[2,0]);
joga('p',[['7p','3c'],['2o'],['3o'],['4o']],['7p','2o','3o','4o'],{rodada:3});M.recolher(S);A.deepEqual(S.placar,[0,0]);
// sete de fundo e ás preso
S=base({trunfo:'p',mesa:[{l:1,c:'2o'},{l:2,c:'3o'},{l:3,c:'4o'}],vez:0,maos:[['7p','Ap','2c'],[],[],[]]});A.deepEqual(M.permitidas(S,0),['2c']);
S.maos[0]=['7p','Ap'];A.deepEqual(M.permitidas(S,0),['7p']);
S.maos[0]=['7p'];S.rodada=9;A.deepEqual(M.permitidas(S,0),['7p']);
S.rodada=2;S.maos[0]=['Ap','2c'];S.op.asPreso=false;A.equal(M.permitidas(S,0).length,2);
// milhares de partidas só com robôs
const cont={};let tres=0,dois=0,trocas=0,conf=0,mãos=0,capotes=0;
for(let g=0;g<4000;g++){S=M.novaPartida({asPreso:g%2===0,trocaDois:g%3===0,copasVitoria:g%5===0});let n=0;
 while(S.fase!=='fimPartida'){A(n++<5000);
  if(S.fase==='corte'){mãos++;Math.random()<.2?M.baterCopas(S,S.cortador):M.cortarBaralho(S,S.cortador,1+Math.random()*39)}
  else if(S.fase==='virada')M.distribuir(S);
  else if(S.fase==='troca')M.fecharTroca(S);
  else if(S.fase==='jogo'){if(S.maiores){const m=S.maiores;A(S.rodada===7||S.rodada===8);A(!('maiores' in M.visao(S)));A(!M.revelar(S,1-m.d));A(!M.continuar(S,1-m.d));if(!S.mesa.length){const t=S.maos.flat().filter(c=>c[1]===S.trunfo).sort((a,b)=>M.forca(b)-M.forca(a)).slice(0,m.n),da=S.maos.filter((_,i)=>i%2===m.d).flat();A.equal(t.length,m.n);A(t.every(c=>da.includes(c)));m.n===3?tres++:dois++}if(Math.random()<.15){A(M.revelar(S,m.d+2));A.equal(S.pontos[0]+S.pontos[1],120);A(M.fecharRevela(S));continue}if(Math.random()<.3)M.continuar(S,m.d)}else A(!M.revelar(S,0)&&!M.revelar(S,1));A(M.permitidas(S,S.vez).length,'sem jogada');A(!M.podeTrocar(S,S.vez));
   const todas=[...S.monte,...S.maos.flat(),...S.saiu];A.equal(todas.length,40,'faltou ou sobrou carta');A.equal(new Set(todas).size,40,'carta repetida');conf++;if(S.rodada<8&&!S.mesa.length)A(S.maos.every(m=>m.length===3));
   A(M.jogar(S,S.vez,g%200?M.instinto(S,S.vez):M.robo(S,S.vez,5,12)))}
  else if(S.fase==='fimVaza'){const topo=S.monte.slice(0,4),g0=M.vencendo(S).l;M.recolher(S);if(topo.length&&S.fase==='jogo')topo.forEach((c,i)=>A.equal(S.maos[(g0+i)%4].at(-1),c,'ordem da compra'));A(S.fase!=='jogo'||S.vez===g0)}
  else if(S.fase==='fimMao'){A.equal(S.pontos[0]+S.pontos[1],120);if(S.resumo.capote)capotes++;M.novaMao(S);const u=S.primeiro;A.equal(u,(S.cortador+2)%4);M.cortarBaralho(S,S.cortador,20);const m0=[...S.monte];M.distribuir(S);if(S.fase==='troca'){A.equal(S.vez,null);const h=[0,1,2,3].filter(l=>M.podeTrocar(S,l));A(h.length<2);if(h.length&&g%2){trocas++;const vira=S.vira;for(let l=0;l<4;l++)if(l!==h[0])A(!M.trocarDois(S,l));A(M.trocarDois(S,h[0]));A(S.maos[h[0]].includes(vira));A.equal(S.monte.at(-1),'2'+S.trunfo);continue}M.fecharTroca(S)}A.equal(S.vez,u);for(let i=0;i<12;i++)A.equal(S.maos[(u+i)%4][i/4|0],m0[i],'ordem da entrega')}
  for(const f of S.fx.l)if(S.fx.id!==S._u)cont[f.k]=(cont[f.k]||0)+1;S._u=S.fx.id}}
console.log('ok',{conf,tres,dois,trocas,mãos,capotes},cont);
