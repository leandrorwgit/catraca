# F02 — contrato de avaliação

## Ambiente
Node.js 20+, clone do projeto, `npm run up`; sessão organizador da seed.

## Itens verificáveis

| Item | Verificação | Critérios PRD |
|---|---|---|
| F02-V01 | Criar evento com data passada retorna 422. Evento futuro nasce rascunho e não aparece na vitrine/API; publicar o torna visível nas duas. | F02-C01 |
| F02-V02 | Data passada é rejeitada ao criar e editar; preço zero é rejeitado; lotação abaixo da ocupação ou menor que 1 retorna 422, e aumento/preço positivo são aceitos. | F02-C02 |
| F02-V03 | Organizador B não lista nem abre URL direta de evento de A; visitante e participante não veem área organizador. | F02-C02 |
| F02-V04 | Cancelar evento publicado o remove das listagens e bloqueia edição e novas compras; transições de tickets verificadas no contrato F03/F05. | F02-C02; F05-C02 |

Cross-feature F01→F02 e F02→F04/F05 coberta por V01/V03/V04. Fluxo web/API conjunto: `tests/web_lifecycle.test.js`.

