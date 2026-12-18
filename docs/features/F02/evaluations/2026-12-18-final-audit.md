# Avaliação independente final — F02

- Data: 2026-12-18
- Commit avaliado: `b34c22d9c4403dd307e9210a6eae89a816a0dff2`
- Ferramenta/modelo: agente avaliador separado Codex GPT-6; Node.js 26.15.1; `npm run gates`
- Veredito: **APROVADA**, 4/4 itens.

| Item | Veredito | Evidência |
|---|---|---|
| F02-V01 | PASS | `tests/web_lifecycle.test.js`: data passada na criação rejeitada; rascunho oculto; publicação visível na vitrine/API. |
| F02-V02 | PASS | `tests/web_lifecycle.test.js`: data passada na edição e preço zero retornam 422; lotação abaixo das ocupadas/mínimo rejeitada; alterações válidas aceitas. |
| F02-V03 | PASS | `tests/web_lifecycle.test.js`: lista/URL direta respeitam dono; visitante/participante sem acesso. |
| F02-V04 | PASS | `tests/web_lifecycle.test.js`: cancelamento remove venda/lista e bloqueia GET/POST de edição. |

Gates: 14 passaram, 0 falharam.
