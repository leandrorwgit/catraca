# F03 — Compra e gateway: spec

Ticket de um ingresso com preço capturado, ID e código sem colisões, estado e canal. Compra reserva vaga sincronicamente; timer assíncrono aplica resultado do gateway. A interface traduz os cinco estados para os rótulos do brief; a API mantém os valores em inglês previstos no contrato.

Regras cobertas: mapeamento integral no PRD docs/PRD.md. Valores monetários são inteiros em centavos; IDs e códigos são gerados aleatoriamente. A operação síncrona de escrita do JSON é o limite de consistência deste MVP single-process.
