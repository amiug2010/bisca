const {chromium}=require('/home/claude/tools/node_modules/playwright');(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:360,height:740}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file:///home/claude/bisca/index.html');await p.evaluate(()=>{Loja.guardar('estilo','faroeste');aparencia()});await p.fill('#nome','José');await p.click('[data-a=treino]');await p.click('[data-a=comecar]');
await p.evaluate(()=>{const S=mesa.h.S;mesa.h.pausar(true);S.cortador=0;Motor.cortarBaralho(S,0,9);if(S.trunfo){Motor.distribuir(S)}S.fx={id:99,l:[]};S.vez=0;S.lider=1;S.mesa=[{l:1,c:'Kp'},{l:2,c:'7o'},{l:3,c:'Qe'}];S.nx=1;mesa.h.mudou(S)});await p.waitForTimeout(700);
let n=0;for(const [k,ms] of [['cortarAlto',160],['rele',500],['releFundo',850],['releCopas',1500],['gato',1500],['releFundoCopas',1700],['releFundoCopasGato',5000]]){await p.evaluate(k=>Efeitos.toca(k,{quem:'Zeca',np:'p',carta:'7',sub:'Zeca: +1 para nós'}),k);await p.waitForTimeout(ms);await p.screenshot({path:`/tmp/f${n++}.png`});await p.waitForTimeout(7600-ms)}
await p.click('[data-a=pausa]');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/f7.png'});await p.click('[data-a=fechar]');
const S=[['noite',740,360],['gigante',1280,760]];let i=0;for(const [e,w,h] of S){await p.setViewportSize({width:w,height:h});await p.evaluate(e=>{Loja.guardar('estilo',e);desenharJogo()},e);await p.waitForTimeout(700);await p.screenshot({path:`/tmp/g${i++}.png`})}
await b.close()})()
