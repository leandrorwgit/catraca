# F04 — contrato de avaliação

## Ambiente
Node.js 20+, `npm run up`, chave `catraca-parceiro-dev` documentada no README.

## Itens verificáveis

| Item | Verificação | Critérios PRD |
|---|---|---|
| F04-V01 | Chave ausente ou inválida nas três rotas retorna 401 `unauthorized`. | F04-C02 |
| F04-V02 | Corpo inválido retorna 422 antes de buscar evento; evento indisponível retorna 404; falta de vaga 409; ticket inexistente 404. | F04-C02 |
| F04-V03 | Listagem retorna eventos ativos com preço em centavos/vagas; compra responde 202 com ticketId/code/pending; consulta retorna os campos do contrato. | F04-C01; F04-C03 |
| F04-V04 | Venda pela API ocupa vaga e entra no painel, check-in e cancelamento junto da venda web. | F03-C02; F05-C01; F05-C02; F05-C03 |

Cross-feature F02→F04 e F03→F04/F05 coberta por V02–V04. Gates de rota em `tests/partner_*.test.js`; integração em `tests/web_lifecycle.test.js`.

