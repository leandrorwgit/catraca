# Avaliação independente final — F04

- Data: 2026-12-18
- Commit avaliado: `b34c22d9c4403dd307e9210a6eae89a816a0dff2`
- Ferramenta/modelo: agente avaliador separado Codex GPT-6; Node.js 26.15.1; `npm run gates`
- Veredito: **APROVADA**, 4/4 itens.

| Item | Veredito | Evidência |
|---|---|---|
| F04-V01 | PASS | `tests/partner_errors.test.js`: chave ausente/inválida nas três rotas retorna 401. |
| F04-V02 | PASS | `tests/partner_errors.test.js`, `tests/partner_strict_input.test.js`: tipos/corpo validados antes do evento; erros de evento/vaga/ticket seguem códigos fixos. |
| F04-V03 | PASS | `tests/partner_success.test.js`: campos da listagem, resposta 202 e consulta. |
| F04-V04 | PASS | `tests/web_lifecycle.test.js`: compras API integram com vagas, painel, check-in e cancelamento. |

Gates: 14 passaram, 0 falharam.
