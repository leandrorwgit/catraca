# Avaliação independente final — F02 Eventos e gestão

- Data: 2026-12-18
- Commit avaliado: `8369b4f08a9d2561adda04323e78e89f5f1ee51f`
- Ferramenta/modelo: agente revisor independente Codex GPT-6; Node.js 26.15.1; `npm run gates`
- Veredito: **APROVADA**, 4/4 itens.

| Item | Veredito | Evidência |
|---|---|---|
| F02-V01 | PASS | `tests/web_lifecycle.test.js`: data passada rejeitada; rascunho fora da vitrine/API; publicar mostra o evento nos dois canais. |
| F02-V02 | PASS | `tests/web_lifecycle.test.js`: lotação abaixo das ocupadas ou menor que 1 é rejeitada; aumento e preço novo são aceitos. |
| F02-V03 | PASS | `tests/web_lifecycle.test.js`: B não lista nem abre URL de gestão do evento de A; resposta não mostra dados. |
| F02-V04 | PASS | `tests/web_lifecycle.test.js`: cancelado sai da API, bloqueia GET/POST de edição e compra; tickets refletem cancelamento/estorno. |

Resultado geral dos gates: 7 testes passaram, nenhum falhou.
