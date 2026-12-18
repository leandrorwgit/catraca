# Avaliação independente final — F01 Contas e acesso

- Data: 2026-12-18
- Commit avaliado: `8369b4f08a9d2561adda04323e78e89f5f1ee51f`
- Ferramenta/modelo: agente revisor independente Codex GPT-6; Node.js 26.15.1; `npm run gates`
- Veredito: **APROVADA**, 4/4 itens.

| Item | Veredito | Evidência |
|---|---|---|
| F01-V01 | PASS | `tests/seed_restart.test.js`: reinicia com o mesmo banco, confirma 3 contas sem duplicatas e login de seed. |
| F01-V02 | PASS | `tests/web_lifecycle.test.js`: cadastro, duplicata, login/logout e sessão encerrada. |
| F01-V03 | PASS | `tests/web_lifecycle.test.js`: visitante/participante recebem 403; organizador B recebe 404 e não vê o evento de A. |
| F01-V04 | PASS | `tests/web_lifecycle.test.js`: ingresso da compra web aparece em Meus ingressos para o participante. |

Resultado geral dos gates: 7 testes passaram, nenhum falhou.
