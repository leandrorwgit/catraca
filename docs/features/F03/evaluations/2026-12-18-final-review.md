# Avaliação independente final — F03 Compra e gateway

- Data: 2026-12-18
- Commit avaliado: `8369b4f08a9d2561adda04323e78e89f5f1ee51f`
- Ferramenta/modelo: agente revisor independente Codex GPT-6; Node.js 26.15.1; `npm run gates`
- Veredito: **APROVADA**, 5/5 itens.

| Item | Veredito | Evidência |
|---|---|---|
| F03-V01 | PASS | `tests/web_lifecycle.test.js`: web ticket nasce pendente e mostra código; cartões inválidos são rejeitados sem criar ticket. |
| F03-V02 | PASS | `tests/core.test.js`: 0001 confirma e mantém vaga ocupada; 0002 recusa e libera vaga. |
| F03-V03 | PASS | `tests/core.test.js`: duas rodadas de 30 compras produzem 5 respostas 202 e 25 respostas 409 em cada. |
| F03-V04 | PASS | `tests/web_lifecycle.test.js`: receita de R$ 350,00 reflete compras a R$100, R$100 e R$150. |
| F03-V05 | PASS | `tests/web_lifecycle.test.js`: ticket confirmado estorna, pendente cancela e resposta tardia não altera estado. |

Resultado geral dos gates: 7 testes passaram, nenhum falhou.
