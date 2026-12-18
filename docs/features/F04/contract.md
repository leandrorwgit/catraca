# F04 — contrato de avaliação

## Ambiente
Node.js 20+, clone do projeto, npm run up; endereço local http://localhost:3000. Seed e chave de parceiro estão no README.

## Itens verificáveis e mapeamento

| Item | Verificação | Critérios PRD |
|---|---|---|
| F04-V01 | Testar chave ausente/incorreta, lista, ordem dos erros 422/404/409, compra 202 e consulta 200/404; confirmar que canal alimenta painel e check-in. | F04-C01; F04-C02; F04-C03; F05-C03 |

Cross-feature: este contrato cobre os critérios de integração listados acima, incluindo os que atravessam os limites da feature.
