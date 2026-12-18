# Avaliação independente final — F03

- Data: 2026-12-18
- Commit avaliado: `b34c22d9c4403dd307e9210a6eae89a816a0dff2`
- Ferramenta/modelo: agente avaliador separado Codex GPT-6; Node.js 26.15.1; `npm run gates`
- Veredito: **APROVADA**, 6/6 itens.

| Item | Veredito | Evidência |
|---|---|---|
| F03-V01 | PASS | `tests/web_lifecycle.test.js`: compra pendente mostra código; após resposta confirma; cartão inválido não cria ticket. |
| F03-V02 | PASS | `tests/core.test.js`: 0001 confirma e continua ocupando vaga; 0002 declina e libera vaga. |
| F03-V03 | PASS | `tests/core.test.js`: 2 rodadas de 30 compras produzem exatamente 5×202 e 25×409 por rodada. |
| F03-V04 | PASS | `tests/web_lifecycle.test.js`: preço histórico gera receita de R$350,00 após a alteração. |
| F03-V05 | PASS | `tests/web_lifecycle.test.js`: cancelamento estorna confirmados, cancela pendentes e ignora callback tardio. |
| F03-V06 | PASS | `tests/core.test.js` e `tests/web_lifecycle.test.js`: retry após colisão para ID/código e rótulos UI em português com valores API preservados. |

Gates: 14 passaram, 0 falharam.
