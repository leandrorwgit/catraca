# Limites e evidências da entrega

O repositório público está em `https://github.com/leandrorwgit/catraca`. A wave paralela F03/F04 foi mergeada pelos PRs [#1](https://github.com/leandrorwgit/catraca/pull/1) e [#2](https://github.com/leandrorwgit/catraca/pull/2).

Os relatórios independentes estão nas pastas `evaluations/`. Os sete gates cobrem API, concorrência em duas rodadas, pagamentos, seed/restart e o fluxo web/API de criação, edição, vendas, check-in e cancelamento. Em clone público limpo, `npm run gates`, `npm run up` (HTTP 200) e `npm run down` foram verificados em Windows; a instalação local não simulou o sistema Linux/macOS do avaliador.
