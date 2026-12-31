// partida guiada: passa pelas dez cenas, erra de propósito e não mexe no perfil
const {chromium}=require('/home/claude/tools/node_modules/playwright'),A=require('assert');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const E=[],[w,h]=(process.argv[2]||'360x740').split('x').map(Number),q=await b.newPage({viewport:{width:w,height:h}});q.on('pageerror',e=>E.push(e.stack));const d=ms=>q.waitForTimeout(ms);let n=0;const foto=()=>q.screenshot({path:`/tmp/u_${++n}.png`});
await q.goto('file:///home/claude/bisca/index.html');await d(300);await q.click('[data-a=aprender]');await d(1800);await foto();
const segue=async()=>{await q.waitForSelector('[data-a=guiasegue]',{timeout:12000});await d(300);await foto();await q.click('[data-a=guiasegue]');await d(700)};const joga=async c=>{await d(600);await foto();await q.click(`.k[data-c="${c}"]`)};
await q.click('[data-a=guiasegue]');await d(300);await segue();await segue();
await q.click('.k[data-c="3e"]');await d(300);A.equal(await q.evaluate(()=>mesa.h.S.mesa.length),3,'carta errada não sai');A.match(await q.textContent('#guia .ops'),/7 de ouros/);
for(const c of['7o','2p','7c','Ap']){await joga(c);await segue()}
await d(500);await foto();await q.click('#parcBt');await q.click('#parcOp [data-n="1"]');await d(300);await foto();await q.click('#parcBt');await segue();
await d(500);await foto();await q.click('#eai');await q.waitForFunction(()=>Guia.etapa==='joga');await joga('4p');await segue();await foto();
A.deepEqual(await q.evaluate(()=>[Perfil.dados.rele||0,Loja.d.miss||null]),[0,null]);await q.click('[data-a=guiajoga]');await d(300);A.equal(await q.evaluate(()=>mesa),null);await q.fill('#nome','Zé');await q.click('[data-a=aprender]');await d(500);await q.click('#guia [data-a=sairja]');A.equal(await q.locator('#guia').isVisible(),false);
console.log('fotos',n,'erros',E);A.equal(E.length,0);await b.close()})().catch(e=>{console.log('FALHOU',e);process.exit(1)})
