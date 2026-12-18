# F03 — Compra e gateway: spec

Ticket de um ingresso com preço capturado, código único, estado e canal. Compra reserva vaga sincronicamente; timer assíncrono aplica resultado do gateway.

Regras cobertas: mapeamento integral no PRD docs/PRD.md. Valores monetários são inteiros em centavos; IDs e códigos são gerados aleatoriamente. A operação síncrona de escrita do JSON é o limite de consistência deste MVP single-process.
