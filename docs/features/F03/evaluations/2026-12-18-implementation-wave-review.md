# Avaliação independente — wave final — F03

- Data: 2026-12-18
- Commit avaliado: `abc0a07e1063e3c18fa19bc67537ce1f626dc10e`
- Ferramenta/modelo: agente revisor independente Codex GPT-6; Node.js 26.15.1; `npm run gates`
- Veredito: **APROVADA**, 6/6 itens.

| Item | Veredito | Evidência |
|---|---|---|
| F03-V01 | PASS | `tests/web_lifecycle.test.js`: cartão inválido não cria ticket; compra web mostra rótulo e código. |
| F03-V02 | PASS | `tests/core.test.js`: 0001 confirma, 0002 recusa e disponibilidade acompanha estado. |
| F03-V03 | PASS | `tests/core.test.js`: duas rodadas de 30 compras dão 5 respostas 202 e 25 respostas 409 em cada rodada. |
| F03-V04 | PASS | `tests/web_lifecycle.test.js`: receita histórica de R$ 350,00 após mudança de preço. |
| F03-V05 | PASS | `tests/web_lifecycle.test.js`: ingresso pendente cancela, confirmado estorna, callback tardio não muda estado. |
| F03-V06 | PASS | `tests/core.test.js` e `tests/web_lifecycle.test.js`: colisões repetidas, rótulos da interface e valores da API preservados. |

Gates: 14 passaram, 0 falharam.
