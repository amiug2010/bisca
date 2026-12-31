// joga uma partida de treino pela tela, com capturas
const {chromium}=require('/home/claude/tools/node_modules/playwright');(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const c=await b.newContext({viewport:{width:360,height:740},deviceScaleFactor:1.5,hasTouch:true,isMobile:true});const p=await c.newPage();const erros=[];
p.on('pageerror',e=>erros.push(e.message));p.on('console',m=>m.type()=='error'&&erros.push(m.text()));
const s=n=>p.screenshot({path:`/tmp/s_${n}.png`});
await p.goto('file:///home/claude/bisca/index.html');await p.waitForTimeout(300);await s('inicio');
await p.fill('#nome','José');await p.click('[data-a=treino]');await p.waitForTimeout(200);await s('lobby');
await p.click('[data-a=comecar]');let t=0,vi={};
while(t++<1500){const v=await p.evaluate(()=>mesa?{f:mesa.v.fase,vez:mesa.v.vez,eu:meuLugar(),n:mesa.v.mesa?.length,cut:mesa.v.cortador,r:mesa.v.rodada}:null);
 if(v.f==='corte'&&v.cut===v.eu){await p.waitForTimeout(150);if(!vi.corte){vi.corte=1;await s('corte')}await p.locator('#baralho').click({position:{x:120,y:50}}).catch(()=>{});}
 if(v.f==='virada'&&!vi.virada){await p.waitForTimeout(900);vi.virada=1;await s('virada')}
 if(v.f==='jogo'&&v.vez===v.eu){await p.waitForTimeout(420);if(v.n>=2&&!vi.jogo){vi.jogo=1;await s('jogo')}
   const ok=p.locator('.minha:not(.presa)').first();await ok.click({timeout:1500}).catch(()=>{})}
 if(v.f==='fimMao'){if(await p.locator('[data-a=seguir]').isVisible()){if(!vi.fim){vi.fim=1;await s('fimmao')}await p.click('[data-a=seguir]')}}
 if(v.f==='fimPartida'&&await p.locator('#resultado').isVisible()){await s('fimpartida');break}
 await p.waitForTimeout(120)}
console.log('passos',t,'erros',erros);await b.close()})()
