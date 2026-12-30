// duelo entre dois jeitos de jogar, com as mesmas cartas nos dois lados: node duelo.js A B segundos [rede.json]
const M=require('../src/motor.js'),fs=require('fs');M.carregarRede(JSON.parse(fs.readFileSync(process.argv[5]||__dirname+'/../treino/rede.json')));
if(process.env.P)M.pesoRede(+process.env.P);const J={rede:(S,l)=>M.neural(S,l),instinto:(S,l)=>M.instinto(S,l,M.PESOS,.3),atual:(S,l)=>M.robo(S,l,1e9,+process.env.K||100,null),novo:(S,l)=>M.robo2(S,l,1e9,+process.env.K||100)};
const a=J[process.argv[2]],b=J[process.argv[3]],lim=process.argv[4]*1e3,t=Date.now();let n=0,s=0,q=0,v=0;
while(Date.now()-t<lim){let par=0;const base=M.novaPartida();M.cortarBaralho(base,base.cortador,1+Math.random()*39);const txt=JSON.stringify(base);
 for(const lado of[0,1]){const S=JSON.parse(txt);S.sim=true;M.distribuir(S);if(S.fase==='troca'){const h=[0,1,2,3].find(l=>M.podeTrocar(S,l));h==null?M.fecharTroca(S):M.trocarDois(S,h)}
  while(S.fase==='jogo'||S.fase==='fimVaza')S.fase==='jogo'?M.jogar(S,S.vez,(S.vez%2===lado?a:b)(S,S.vez)):M.recolher(S);
  par+=S.placar[lado]-S.placar[1-lado];v+=S.placar[lado]>S.placar[1-lado]?1:S.placar[lado]===S.placar[1-lado]?.5:0}
 n++;s+=par/2;q+=par*par/4}
console.log(process.argv[2],'x',process.argv[3],'pares',n,'ganha',(v/n/2*100).toFixed(1)+'% dos pontos; saldo',(s/n).toFixed(3),'±',(Math.sqrt((q/n-(s/n)**2)/n)).toFixed(3));
