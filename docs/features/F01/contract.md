# F01 — contrato de avaliação

## Ambiente
Node.js 20+, clone limpo, `npm run up`; seed e contas no README.

## Itens verificáveis

| Item | Verificação | Critérios PRD |
|---|---|---|
| F01-V01 | Inicializar duas vezes não duplica as duas contas de organizador e a conta participante. Confirmar credenciais de seed no login. | F01-C01 |
| F01-V02 | Criar conta participante, rejeitar e-mail repetido, autenticar e sair; rota privada deixa de aceitar sessão encerrada. | F01-C01 |
| F01-V03 | Visitante e participante recebem 403 na área organizer; organizador B recebe 404 ao abrir diretamente evento de A e a resposta não expõe dados. | F01-C01; F02-C02 |
| F01-V04 | Compra web autenticada é vinculada ao participante logado e surge em Meus ingressos. | F03-C01 |

Cross-feature F01→F02/F03 coberta por V03/V04. Seed idempotente e credenciais após restart são cobertos em `tests/seed_restart.test.js`.

