# F03 — plano

1. Validar cartão. 2. Reservar capacidade e persistir ticket pending. 3. Atualizar para confirmed/declined por timer condicionado a status pending e evento ativo.

## Handoff
Consumidores integram pelo modelo persistido compartilhado e contratos em contract.md. Mudanças de status devem respeitar cancelamento; tickets preservam o preço histórico.
