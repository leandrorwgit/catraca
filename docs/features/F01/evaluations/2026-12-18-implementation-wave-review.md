# Avaliação independente — wave final — F01

- Data: 2026-12-18
- Commit avaliado: `abc0a07e1063e3c18fa19bc67537ce1f626dc10e`
- Ferramenta/modelo: agente revisor independente Codex GPT-6; Node.js 26.15.1; `npm run gates`
- Veredito: **APROVADA**, 4/4 itens.

| Item | Veredito | Evidência |
|---|---|---|
| F01-V01 | PASS | `tests/seed_restart.test.js`: reinício com mesmo banco, 3 contas sem duplicatas e credenciais válidas. |
| F01-V02 | PASS | `tests/web_lifecycle.test.js`: cadastro, e-mail duplicado, login/logout e sessão encerrada. |
| F01-V03 | PASS | `tests/web_lifecycle.test.js`: visitante/participante sem acesso; organizador B não acessa evento de A. |
| F01-V04 | PASS | `tests/web_lifecycle.test.js`: compra autenticada aparece em Meus ingressos. |

Gates: 14 passaram, 0 falharam.
