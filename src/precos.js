// ===== PREÇOS E MOEDAS =====  b_ = frente do baralho, v_ = verso, f_ = cor de fundo.
// Mudou algo aqui? Rode "node regras.js" e publique o database.rules.json no Firebase: é o banco que cobra.
const PRECOS = (() => {
  const b = { classico: 0, gigante: 0, emblemas: 15, caveiras: 25, pixel: 40, faroeste: 65, noite: 100, rubi: 140, brasa: 200 }, p = {};
  for (const k in b) { /* verso: um quarto da frente, arredondado de 5 em 5 */ p['b_' + k] = b[k]; p['v_' + k] = Math.round(b[k] / 20) * 5; }
  for (const k of ['azulejo', 'trilha', 'ladrilho']) p['v_' + k] = 5;                               // sem baralho: o preço do verso mais barato
  for (const k of ['mandala', 'marclaro', 'marescuro', 'solclaro', 'solescuro']) p['v_' + k] = 15;   // medianos
  for (const k of ['verde', 'mar', 'roxo', 'vinho', 'cafe', 'preto', 'ceu', 'rosa', 'branco']) p['f_' + k] = 5;
  p.f_azul = p.f_areia = 0;
  return p;
})();
// mesas de aposta: entrada -> [prêmio, desconto por ponto dos rivais]. Com uma pessoa do outro lado vale "gente"; contra dupla de robôs, "robo"
const MESAS = { 10: { gente: [50, 5], robo: [30, 5] }, 25: { gente: [90, 10], robo: [65, 10] }, 50: { gente: [150, 15], robo: [120, 20] } };
const MOEDAS = { inicio: 50, dia: 30, entrada: 10, espera: 20000, normal: 5, normais: 3, socorro: 10, missoes: [3, 4, 7] };
if (typeof module !== 'undefined') module.exports = { PRECOS, MOEDAS, MESAS };
