// ===== PREÇOS E MOEDAS =====  b_ = frente do baralho, v_ = verso, f_ = cor de fundo.
// Mudou algo aqui? Rode "node regras.js" e publique o database.rules.json no Firebase: é o banco que cobra.
const PRECOS = (() => {
  const b = { classico: 0, gigante: 0, emblemas: 300, caveiras: 600, pixel: 1000, faroeste: 1600, noite: 2500, rubi: 3500, brasa: 5000 }, p = {};
  for (const k in b) { p['b_' + k] = b[k]; p['v_' + k] = b[k] / 4; }
  for (const k of ['azulejo', 'trilha', 'ladrilho']) p['v_' + k] = 75;                              // sem baralho: o preço do verso mais barato
  for (const k of ['mandala', 'marclaro', 'marescuro', 'solclaro', 'solescuro']) p['v_' + k] = 400;   // medianos
  for (const k of ['verde', 'mar', 'roxo', 'vinho', 'cafe', 'preto', 'ceu', 'rosa', 'branco']) p['f_' + k] = 20;
  p.f_azul = p.f_areia = 0;
  return p;
})();
const MOEDAS = { inicio: 50, dia: 30, entrada: 10, premio: 30, porPonto: 5, espera: 20000, normal: 5, normais: 3, socorro: 10 };
if (typeof module !== 'undefined') module.exports = { PRECOS, MOEDAS };
