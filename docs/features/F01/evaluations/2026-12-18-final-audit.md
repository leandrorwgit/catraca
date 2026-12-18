# Avaliação independente final — F01

- Data: 2026-12-18
- Commit avaliado: `b34c22d9c4403dd307e9210a6eae89a816a0dff2`
- Ferramenta/modelo: agente avaliador separado Codex GPT-6; Node.js 26.15.1; `npm run gates`
- Veredito: **APROVADA**, 4/4 itens.

| Item | Veredito | Evidência |
|---|---|---|
| F01-V01 | PASS | `tests/seed_restart.test.js`: reinicia com mesmo banco; três usuários únicos e credenciais válidas. |
| F01-V02 | PASS | `tests/web_lifecycle.test.js`: cadastro, rejeição de e-mail duplicado, login/logout e rota privada. |
| F01-V03 | PASS | `tests/web_lifecycle.test.js`: visitante/participante bloqueados; B não acessa URL de A nem vê dados. |
| F01-V04 | PASS | `tests/web_lifecycle.test.js`: compra web aparece nos ingressos da própria conta. |

Gates: 14 passaram, 0 falharam.
