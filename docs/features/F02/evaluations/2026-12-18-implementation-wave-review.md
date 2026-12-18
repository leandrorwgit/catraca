# Avaliação independente — wave final — F02

- Data: 2026-12-18
- Commit avaliado: `abc0a07e1063e3c18fa19bc67537ce1f626dc10e`
- Ferramenta/modelo: agente revisor independente Codex GPT-6; Node.js 26.15.1; `npm run gates`
- Veredito: **APROVADA**, 4/4 itens.

| Item | Veredito | Evidência |
|---|---|---|
| F02-V01 | PASS | `tests/web_lifecycle.test.js`: data passada rejeitada; rascunho oculto; publicado aparece na vitrine/API. |
| F02-V02 | PASS | `tests/web_lifecycle.test.js`: capacidade mínima e ocupação aplicadas; edição de capacidade/preço aceita. |
| F02-V03 | PASS | `tests/web_lifecycle.test.js`: isolamento de proprietário em lista e URL direta. |
| F02-V04 | PASS | `tests/web_lifecycle.test.js`: cancelamento remove vendas/listagens e bloqueia GET/POST de edição. |

Gates: 14 passaram, 0 falharam.
