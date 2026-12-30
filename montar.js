// Junta os arquivos de src/ em um index.html só.  Uso: node montar.js
const fs = require('fs'), p = f => fs.readFileSync(__dirname + '/src/' + f, 'utf8');
const motor = p('motor.js').replace(/if \(typeof module.*\n/, '') + '\nMotor.carregarRede(' + p('rede-neural.json') + ');';
const js = ['baralhos.js', 'baralhos-novos.js', 'rede.js', 'som.js', 'efeitos.js', 'app.js'].map(p).join('\n'); 
let h = p('pagina.html');
for (const [k, v] of [['FONTES', p('fontes.css')], ['CSS', p('estilo.css')], ['MOTOR', motor], ['JS', js]]) h = h.replace(`/*@@${k}@@*/`, () => v);
fs.writeFileSync(__dirname + '/index.html', h); console.log('index.html', (h.length / 1024 | 0) + ' KB');
