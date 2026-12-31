// ===== LIGA TUDO ===== (depois de todas as telas)
Perfil.herdar(); aparencia(); desenharInicio(); Conta.verificar();
// a internet voltou: termina de ligar a conta e recebe o que ficou pendente
addEventListener('online', () => { if (Conta.pronta) { Conta.receber(); Perfil.mandar(); Missoes.pagar(); } else Conta.verificar(); });
