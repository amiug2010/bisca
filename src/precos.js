// ===== PREÇOS E MOEDAS =====  b_ = frente do baralho, v_ = verso, f_ = cor de fundo.
// Mudou algo aqui? Rode "node regras.js" e publique o database.rules.json no Firebase: é o banco que cobra.
const PRECOS = (() => {
  const b = { classico: 0, gigante: 0, emblemas: 40, caveiras: 75, pixel: 125, faroeste: 200, noite: 300, rubi: 425, brasa: 600 }, p = {};
  for (const k in b) { /* verso: um quarto da frente, arredondado de 5 em 5 */ p['b_' + k] = b[k]; p['v_' + k] = Math.round(b[k] / 20) * 5; }
  for (const k of ['azulejo', 'trilha', 'ladrilho']) p['v_' + k] = 10;                              // sem baralho: o preço do verso mais barato
  for (const k of ['mandala', 'marclaro', 'marescuro', 'solclaro', 'solescuro']) p['v_' + k] = 50;   // medianos
  for (const k of ['verde', 'mar', 'roxo', 'vinho', 'cafe', 'preto', 'ceu', 'rosa', 'branco']) p['f_' + k] = 5;
  p.f_azul = p.f_areia = 0;
  return p;
})();
const MOEDAS = { inicio: 50, dia: 30, entrada: 10, premio: 30, porPonto: 5, espera: 20000, normal: 5, normais: 3, socorro: 10 };
if (typeof module !== 'undefined') module.exports = { PRECOS, MOEDAS };
