# F05 — contrato de avaliação

## Ambiente
Node.js 20+, `npm run up`; organizador dono do evento autenticado.

## Itens verificáveis

| Item | Verificação | Critérios PRD |
|---|---|---|
| F05-V01 | Confirmado: “Entrada liberada”; repetido: “Ingresso já utilizado”; inválido/outro evento: “Ingresso inválido para este evento”; pendente: “Ingresso não confirmado”; cancelado: “Evento cancelado”. | F05-C01 |
| F05-V02 | Conferir Confirmados, Pendentes, Check-ins, Vagas disponíveis, Receita e Estornados contra tickets dos dois canais antes e depois do cancelamento. | F05-C02; F05-C03 |
| F05-V03 | Ticket vendido pela API participa do check-in e painel; ao cancelar, confirmados estornam, pendentes cancelam e callback tardio não altera status. | F05-C01; F05-C02; F05-C03 |

Cross-feature F02→F05, F03→F05 e F04→F05 coberta por V01–V03. Fluxo integrado em `tests/web_lifecycle.test.js`.

