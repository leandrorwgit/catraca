# F03 — contrato de avaliação

## Ambiente
Node.js 20+, `npm run up`; gateway simulado sem segredos. Gates podem configurar atrasos curtos.

## Itens verificáveis

| Item | Verificação | Critérios PRD |
|---|---|---|
| F03-V01 | Cartão de 16 dígitos cria ticket pendente imediatamente e mostra código em Meus ingressos; cartão inválido não cria ticket. | F03-C01 |
| F03-V02 | Em integração isolada, 0001 confirma e continua ocupando vaga; 0002 recusa e libera vaga. | F03-C01; F03-C02 |
| F03-V03 | Duas rodadas de 30 compras simultâneas em eventos novos de capacidade 5 retornam exatamente cinco 202 e 25 409 em cada rodada. | F03-C02 |
| F03-V04 | Alterar preço entre compras e conferir que receita usa o preço capturado de cada ticket confirmado. | F03-C03; F05-C03 |
| F03-V05 | Compra lenta fica pendente e ocupa vaga; cancelamento a torna cancelled. Callback posterior não a altera. Ticket confirmado vira refunded. | F05-C02 |
| F03-V06 | Forçar colisão no gerador e confirmar que o retry cria ID/código distintos; verificar os cinco rótulos da interface e que a API preserva os valores de status. | F03-C04 |

Cross-feature F01→F03, F02→F03 e F03→F04/F05 coberta por V01–V06. Evidências em `tests/core.test.js`, `tests/web_lifecycle.test.js`, `tests/ticket_status.test.js` e testes dos geradores.

