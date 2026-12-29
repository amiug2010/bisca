# Bisca capixaba

Bisca em duplas para o navegador: contra robôs ou online, com código da mesa.

## Arquivos

- `index.html`: o jogo inteiro.
- `firebase-config.js`: a configuração do Firebase. Com `null`, só funciona contra robôs.
- `database.rules.json`: as regras de segurança do banco. Vão no console do Firebase, não precisam estar no site.

## Firebase (uma vez só)

1. Em https://console.firebase.google.com, crie um projeto. O plano grátis (Spark) serve.
2. **Authentication** > Vamos começar > Método de login > ative **Anônimo**.
3. **Bancos de dados e armazenamento** > **Realtime Database** > Criar banco de dados > modo bloqueado.
4. Na aba **Regras** do banco, apague tudo, cole o conteúdo de `database.rules.json` e publique.
5. **Configurações do projeto** > Seus apps > ícone **</>** (Web) > registre o app e copie o `firebaseConfig`.
6. Cole em `firebase-config.js`, no lugar do `null`. Confira se tem a linha `databaseURL`; se faltar, copie o endereço que aparece no topo do Realtime Database.

## GitHub Pages

1. Crie um repositório público, por exemplo `bisca`.
2. **Add file > Upload files**: envie `index.html` e `firebase-config.js`.
3. **Settings > Pages** > Deploy from a branch > `main` e `/ (root)` > Save.
4. O jogo abre em `https://SEU-USUARIO.github.io/bisca/`.

## Como o online funciona

O aparelho de quem abre a mesa embaralha e confere as jogadas. Se ele cair, outro jogador assume. As regras do banco impedem um jogador de ler as cartas do outro. A exceção é quem conduz a mesa: o aparelho dele guarda o baralho, então alguém com conhecimento técnico conseguiria ver.
