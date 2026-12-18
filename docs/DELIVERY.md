# Limites e evidências da entrega

O repositório público está em `https://github.com/leandrorwgit/catraca`. As mudanças de produto da wave paralela F03/F04 foram implementadas em branches isoladas e mergeadas pelos PRs [#3](https://github.com/leandrorwgit/catraca/pull/3) e [#4](https://github.com/leandrorwgit/catraca/pull/4). Os PRs [#1](https://github.com/leandrorwgit/catraca/pull/1) e [#2](https://github.com/leandrorwgit/catraca/pull/2) adicionam os gates de gateway e contrato da API.

Os relatórios independentes nas pastas `evaluations/` aprovam os contratos no commit `b34c22d9c4403dd307e9210a6eae89a816a0dff2`. Os 14 gates cobrem API, duas rodadas de concorrência, pagamentos, seed/restart, identidade única dos tickets, rótulos da interface, validação dos campos e o fluxo web/API de eventos, vendas, check-in, painel e cancelamento. Em um clone público limpo, `npm run gates`, `npm run up` (HTTP 200) e `npm run down` (porta sem resposta) foram verificados em Windows.
