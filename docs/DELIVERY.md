# Limites e evidências da entrega

O repositório público está em `https://github.com/leandrorwgit/catraca`. A wave paralela F03/F04 foi mergeada pelos PRs [#1](https://github.com/leandrorwgit/catraca/pull/1) e [#2](https://github.com/leandrorwgit/catraca/pull/2).

Os relatórios independentes nas pastas `evaluations/` aprovam todos os itens dos contratos no commit `8369b4f08a9d2561adda04323e78e89f5f1ee51f`. Os sete gates cobrem API, duas rodadas de concorrência, pagamentos, seed/restart e o fluxo web/API de eventos, vendas, check-in, painel e cancelamento. Em um clone público limpo, `npm run gates`, `npm run up` (HTTP 200) e `npm run down` (porta sem resposta) foram verificados em Windows.
