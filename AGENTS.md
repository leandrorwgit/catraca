# Catraca: guia do agente

## Comandos
- `npm run up`: inicia o produto em `http://localhost:3000` e carrega a seed idempotente.
- `npm run down`: encerra o processo iniciado por `up`.
- `npm run gates`: executa os testes automatizados (`node --test`).

Requer Node.js 20 ou superior. Sem dependências npm e sem chave de pagamento real. A chave de parceiro padrão é `catraca-parceiro-dev`.

## Regras de implementação
- Leia primeiro `docs/PRD.md`; critérios e dependências estão identificados como `Fxx-Cxx`.
- Regras de negócio do brief estão marcadas R01–R13. Mantenha compra pendente ocupando vaga e preços históricos no ticket.
- Compras e mudanças de estado são serializadas pelo event loop do processo Node e cada mutação persiste em uma escrita síncrona do JSON.
- Nunca mostre nem opere eventos de outro organizador. Não permita transições depois do cancelamento.
- O gateway é simulado. `GATEWAY_FAST_MS` e `GATEWAY_SLOW_MS` só aceleram testes; os padrões implementam 3s e 35s.

## Mapa
- PRD: `docs/PRD.md`
- Specs, planos e contratos: `docs/features/F01` a `F05`
- Avaliações: `docs/features/*/evaluations`
- Estado: `docs/STATE.md`
- Aplicação: `server.js`
- Harness e seed: `scripts/`, `data/`
- Testes: `tests/`
- Relatório de limites da entrega: `docs/DELIVERY.md`
