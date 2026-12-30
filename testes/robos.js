// robô atual contra outro motor (arquivo no 1º argumento): quem ganha mais partidas
const M=require('../src/motor.js'),V=require(process.argv[2]);let g=[0,0],m=0;const t=Date.now(),lim=(+process.argv[3]||200)*1e3;
while(Date.now()-t<lim){const S=Object.assign(M.novaPartida(),{sim:true}),novo=m%2;while(S.fase!=='fimPartida'){if(S.fase==='corte')M.cortarBaralho(S,S.cortador,1+Math.random()*39);else if(S.fase==='virada')M.distribuir(S);else if(S.fase==='troca')M.fecharTroca(S);else if(S.fase==='jogo')M.jogar(S,S.vez,S.vez%2===novo?M.robo(S,S.vez,60,90):V.robo(S,S.vez));else if(S.fase==='fimVaza')M.recolher(S);else M.novaMao(S)}g[S.campeao===novo?0:1]++;m++}
console.log('partidas',m,'novo ganhou',(g[0]/m*100).toFixed(1)+'%');
