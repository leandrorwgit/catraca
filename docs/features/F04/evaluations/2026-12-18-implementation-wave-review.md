# Avaliação independente — wave final — F04

- Data: 2026-12-18
- Commit avaliado: `abc0a07e1063e3c18fa19bc67537ce1f626dc10e`
- Ferramenta/modelo: agente revisor independente Codex GPT-6; Node.js 26.15.1; `npm run gates`
- Veredito: **APROVADA**, 4/4 itens.

| Item | Veredito | Evidência |
|---|---|---|
| F04-V01 | PASS | `tests/partner_errors.test.js`: falta/erro de chave dá 401 nas três rotas. |
| F04-V02 | PASS | `tests/partner_strict_input.test.js` e `tests/purchase_validation.test.js`: tipo/estrutura/email/cartão validados antes da busca; códigos de erro corretos. |
| F04-V03 | PASS | `tests/partner_success.test.js`: formato da listagem, compra 202 e consulta do ticket. |
| F04-V04 | PASS | `tests/web_lifecycle.test.js`: venda API compartilha vagas, painel, check-in e cancelamento com vendas web. |

Gates: 14 passaram, 0 falharam.
