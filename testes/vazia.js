// 4 navegadores numa mesa: entra, joga, derruba quem conduz, volta, tenta espiar
const N='/home/claude/tools/node_modules/',{chromium}=require(N+'playwright'),fs=require('fs'),A=require('assert'),http=require('http'),srv=require('./servidor.js');srv.iniciar(9001);
const web=http.createServer((q,r)=>{if(q.url.includes('firebase-config')){r.setHeader('content-type','text/javascript');return r.end(`window.BISCA_FIREBASE={apiKey:'x',projectId:'demo-bisca',databaseURL:'http://localhost:9001?ns=demo-bisca'};`)}r.setHeader('content-type','text/html');r.end(fs.readFileSync(__dirname+'/../index.html'))}).listen(8081);
// login anônimo de mentira, no formato que o SDK do banco espera
const auth=`import{_getProvider,getApp}from'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';import{Component as C}from'https://www.gstatic.com/firebasejs/13.5.1/comp.js';
const b=o=>btoa(JSON.stringify(o)).replace(/=/g,'');const a={currentUser:null,authStateReady:async()=>{let u=localStorage.uidT;if(u)a.currentUser={uid:u}}};
const L=[];const tk=()=>b({alg:'none'})+'.'+b({user_id:a.currentUser.uid,sub:a.currentUser.uid,iat:1,exp:9e9})+'.x';
export const getAuth=app=>{const c=app.container;c.addOrOverwriteComponent(new C('auth-internal',()=>({getUid:()=>a.currentUser?.uid,getToken:async()=>a.currentUser?{accessToken:tk()}:null,addAuthTokenListener:f=>{L.push(f);if(a.currentUser)f(tk())},removeAuthTokenListener(){}}),'PRIVATE'));c.getProvider('auth-internal').getImmediate();return a};
export const signInAnonymously=async()=>{localStorage.uidT='u'+Math.random().toString(36).slice(2,9);a.currentUser={uid:localStorage.uidT};L.forEach(f=>f(tk()));return{user:a.currentUser}};export const connectAuthEmulator=()=>{};`;
const comp=`export class Component{constructor(n,f,t){this.name=n;this.instanceFactory=f;this.type=t;this.multipleInstances=false;this.serviceProps={};this.instantiationMode='LAZY';this.onInstanceCreated=null}setInstantiationMode(m){this.instantiationMode=m;return this}setMultipleInstances(m){return this}setServiceProps(p){return this}setInstanceCreatedCallback(c){return this}}`;
(async()=>{const br=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const erros=global.E=[];
const novo=async(nome,ctx)=>{const c=ctx||await br.newContext({viewport:{width:360,height:740}});if(!ctx)await c.route('https://www.gstatic.com/**',r=>{const f=r.request().url().split('/').pop();r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:f==='firebase-auth.js'?auth:f==='comp.js'?comp:fs.readFileSync(N+'firebase/'+f,'utf8').replace(/https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\//g,'https://www.gstatic.com/firebasejs/13.5.1/')})});
 const p=await c.newPage();p.nome=nome;p.on('pageerror',e=>erros.push(nome+': '+e.stack));p.on('console',m=>/error|warning/.test(m.type())&&erros.push(nome+': '+m.text()));await p.goto('http://localhost:8081/');await p.evaluate(()=>{for(const k in TEMPO_FX)TEMPO_FX[k]=0});return p};
const ps=[];const est=p=>p.evaluate(()=>mesa&&mesa.v?{f:mesa.v.fase,vez:mesa.v.vez,eu:meuLugar(),cut:mesa.v.cortador,seq:mesa.v.seq,h:!!mesa.h,mao:mesa.mao,tr:mesa.v.trunfo,pl:mesa.v.placar,rod:mesa.v.rodada,m:mesa.v.mao,nomes:mesa.v.lugares.map(x=>x&&x.nome)}:null);
const ate=async(f,ms,d)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return;await new Promise(r=>setTimeout(r,80))}throw Error('não aconteceu: '+d)};
const a=await novo('Ana');await a.fill('#nome','Ana');await a.click('[data-a=criar]');await a.waitForSelector('.cod b');const cod=await a.textContent('.cod b');console.log('mesa',cod);ps.push(a);

const b=await novo('Bia');await b.fill('#nome','Bia');await b.fill('#codigo',cod);await b.click('[data-a=entrar]');await b.waitForSelector('.cod b');
const some=(p,h)=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{value:h,configurable:true});document.dispatchEvent(new Event('visibilitychange'))},h);
const S=()=>JSON.parse(srv.get('mesas/'+cod+'/segredo'));const dorme=ms=>new Promise(r=>setTimeout(r,ms));
await a.click('[data-a=comecar]');await dorme(12000);
// última carta desce sozinha
await a.evaluate(()=>{const h=mesa.h,S=h.S;clearTimeout(h.t);S.sim=true;if(S.fase==='corte')Motor.cortarBaralho(S,S.cortador,9);if(S.fase==='virada')Motor.distribuir(S);if(S.fase==='troca')Motor.fecharTroca(S);while(!(S.fase==='jogo'&&S.rodada===9))S.fase==='jogo'?Motor.jogar(S,S.vez,Motor.instinto(S,S.vez)):Motor.recolher(S);S.placar=[0,0];h.publicar()});
let t=Date.now();await ate(async()=>['fimMao','fimPartida'].includes((await est(a)).f),12000,'última rodada sozinha');console.log('última rodada desceu sozinha em',((Date.now()-t)/1000).toFixed(1)+'s');
if((await est(a)).f==='fimPartida')await a.evaluate(()=>mesa.enviar({t:'comecar'}));else await ate(async()=>(await est(a)).f==='corte',15000,'novo ponto');
await some(a,true);await dorme(300);await some(b,true);await dorme(1500);const s1=S().seq;await dorme(20000);console.log('os dois fora: parou?',S().seq===s1);
await some(b,false);await ate(async()=>S().seq>s1,25000,'voltar a andar');console.log('Bia voltou em 20 s e o jogo seguiu; conduz:',(await est(b)).h);
await some(a,false);await dorme(1500);console.log('Ana voltou, um só conduz:',(await est(a)).h!==(await est(b)).h);
await some(a,true);await some(b,true);await dorme(50000);console.log('50 s: mesa existe',!!srv.get('mesas/'+cod));await dorme(14000);console.log('64 s: mesa existe',!!srv.get('mesas/'+cod));await some(a,false);await a.waitForTimeout(600);console.log('Ana vê:',await a.textContent('#avisos'),await a.locator('#inicio').isVisible());
// app morto sem avisar
await a.evaluate(()=>document.getElementById('avisos').replaceChildren());await a.click('[data-a=criar]');await a.waitForSelector('.cod b');const c2=await a.textContent('.cod b');await a.click('[data-a=comecar]');await dorme(1500);const cx=a.context();await a.close();await dorme(1000);console.log('fechou o app, mesa parada:',!!srv.get('mesas/'+c2));await dorme(61000);const a3=await novo('Ana',cx);await a3.click('[data-a=entrar]');await a3.waitForSelector('[role=alert]');console.log('voltou depois de 1 min:',await a3.textContent('[role=alert]'),'| banco',srv.get('mesas/'+c2));
console.log('erros',[...new Set(erros)].slice(0,6));process.exit(0)})().catch(e=>{console.log('ERROS',global.E);console.log('FALHOU',e);process.exit(1)});
