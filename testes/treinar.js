// Treina os pesos do instinto dos robôs jogando milhares de partidas contra a versão campeã.  node testes/treinar.js [segundos]
const M=require('../src/motor.js');const rnd=n=>Math.random()*n|0;
function mao(a,b){const S=M.novaPartida({},rnd);S.sim=true;M.cortarBaralho(S,S.cortador,20);M.distribuir(S);M.fecharTroca(S);while(S.fase==='jogo'||S.fase==='fimVaza')S.fase==='jogo'?M.jogar(S,S.vez,M.instinto(S,S.vez,S.vez%2?b:a)):M.recolher(S);return S.placar[0]-S.placar[1]+(S.pontos[0]-S.pontos[1])/100}
const duelo=(a,b,n)=>{let s=0,q=0;for(let i=0;i<n;i++){const x=i%2?mao(a,b):-mao(b,a);s+=x;q+=x*x}return s/n/Math.sqrt((q/n-(s/n)**2)/n)};
let P=[...M.PESOS],ini=[...P],t=Date.now(),lim=(+process.argv[2]||120)*1e3,k=0,ac=0,sig=.35;
while(Date.now()-t<lim){k++;const Q=P.map((x,i)=>Math.random()<.35?x*Math.exp((Math.random()+Math.random()-1)*2*sig):x);if(duelo(Q,P,1500)>1.6&&duelo(Q,P,6000)>2.2){P=Q;ac++}}
console.log('tentativas',k,'melhoras',ac,'vantagem sobre o começo (desvios)',duelo(P,ini,40000).toFixed(1));console.log(JSON.stringify(P.map(x=>+x.toFixed(3))));
