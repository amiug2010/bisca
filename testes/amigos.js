// amigos: link, pedido, aceite, presença, chamado para a mesa, reação e resumo online
const fonte=require('fs').readFileSync(__dirname+'/moedas.js','utf8').split('// visitante\n')[0].replace(/9003/g,'9033').replace(/8083/g,'8113');
eval(fonte.replace(/\/tmp\/c_/g,'/tmp/g_')+`
const entra=async(p)=>{await p.click('[data-a=login]');await p.waitForSelector('#btAmigos',{timeout:9000})},db=p=>srv.get(p);
const a=await novo('Ana');await entra(a);await dorme(500);await a.click('#btAmigos');await dorme(300);await foto(a,1);await ate(()=>db('pessoas/ana')?.on===true,4000,'presença da Ana');
// Bia abre o link da Ana
const b=await novo('Bia','?amigo=ana');await entra(b);await ate(()=>db('pedidos/ana/bia'),6000,'pedido chegou');A.equal(await b.evaluate(()=>location.search),'');await a.waitForSelector('[data-a=aceitaramigo]');await foto(a,2);
A.equal(await b.evaluate(()=>Amigos.estado('ana')),'espera');A.equal(await b.evaluate(()=>Fire.D.get(Amigos.r('pessoas/ana')).then(()=>'leu',()=>'negou')),'negou');
await a.click('[data-a=aceitaramigo]');await ate(async()=>await b.evaluate(()=>Amigos.estado('ana'))==='on'&&await a.evaluate(()=>Amigos.estado('bia'))==='on',6000,'os dois se veem');await dorme(400);await foto(a,3);A.equal(db('pedidos'),null);console.log('amizade pelos dois lados');
await a.click('#janela .x');await dorme(200);await foto(a,4);A.match(await a.textContent('#btAmigos'),/1/);
// chama para a mesa
await a.click('[data-a=criar]');await a.waitForSelector('.cod b');await dorme(300);await foto(a,5);A.match(await a.getAttribute('.zap','href'),/^https:\\/\\/wa\\.me\\/\\?text=.*mesa%3D[A-Z]{4}$/);await a.click('#lobby [data-a=amigos]');await a.click('[data-a=chamar]');await b.waitForSelector('#chamado:not([hidden])',{timeout:6000});await dorme(200);await foto(b,6);await a.waitForSelector('text=Chamado');await a.click('#janela .x');
await b.click('[data-a=aceitarmesa]');await b.waitForSelector('.cod b',{timeout:9000});A.equal(await b.textContent('.cod b'),await a.textContent('.cod b'));await ate(()=>db('chamados')==null,4000,'chamado apagado');console.log('chamou e entrou');
// joga, e a presença muda
await a.click('[data-a=comecar]');await ate(()=>db('pessoas/ana').jogando&&db('pessoas/bia').jogando,6000,'jogando');
const lb=await b.evaluate(()=>meuLugar());await a.evaluate(()=>{const h=mesa.h,S=h.S;clearTimeout(h.t);if(S.fase==='corte')Motor.cortarBaralho(S,S.cortador,9);if(S.fase==='virada')Motor.distribuir(S);clearTimeout(h.t);Object.assign(S,{fase:'jogo',trunfo:'p',vira:null,vez:0,lider:0,rodada:2,maiores:null,mesa:[],maos:[['Kp','3e','4c'],['5c','6c','4o'],['5e','6e','4p'],['3c','Jc','2o']]});S.seq++;h.publicar()});await dorme(700);
await a.click('.placa[data-l="'+lb+'"]');await a.click('[data-a=jogarem][data-k=t]');await b.waitForSelector('.sujo',{state:'attached',timeout:4000});await dorme(900);await foto(b,7);console.log('tomate chegou na Bia');
await a.evaluate(()=>{const h=mesa.h,S=h.S;clearTimeout(h.t);S.est={p:[88,40,51,61],b:[0,3,1,0],m:{k:'rele',l:0,c:'Ap',nota:230,pts:24,t:'p',mesa:[{l:1,c:'Kc'},{l:2,c:'3c'},{l:3,c:'7p'},{l:0,c:'Ap'}]}};Object.assign(S,{placar:[4,2],fase:'fimPartida',vez:null,campeao:0,gato:false,extras:[],pontos:[70,50]});S.fx={id:S.fx.id+1,l:[{k:'campeao',d:0}]};S.seq++;h.publicar()});await b.waitForSelector('[data-a=resumo]',{timeout:12000});await b.click('[data-a=resumo]');await dorme(2500);await foto(b,8);A.match(await b.textContent('#janela'),/Ana.*88 pontos/s);
await b.click('#janela .x');await b.evaluate(()=>sairDaMesa());await a.evaluate(()=>sairDaMesa());
// Bia fecha o jogo; Ana tira a Bia
await b.context().close();await ate(async()=>await a.evaluate(()=>Amigos.estado('bia'))==='fora',6000,'Bia saiu');await dorme(3500);await a.click('#btAmigos');await dorme(300);await foto(a,9);await a.click('[data-a=tiraramigo]');await a.click('[data-a=tiraramigo]');await ate(()=>db('amigos')==null,5000,'amizade desfeita dos dois lados');
// sair da conta apaga a presença
await a.click('#janela .x');await a.click('[data-a=sairconta]');await ate(()=>db('pessoas/ana').on===false,5000,'saiu');
const ruins=erros.filter(e=>!/ERR_|Failed to load|identitytoolkit|permission_denied|Permission denied/i.test(e));console.log('erros',ruins,'negados',[...new Set(srv.neg)]);A.equal(ruins.length,0);await br.close();process.exit(0)})().catch(e=>{console.log('FALHOU',e,srv.neg.slice(-6));process.exit(1)})`);
