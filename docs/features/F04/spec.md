# F04 — API de parceiros: spec

API HTTP JSON autenticada pela chave de parceiro. Compartilha eventos, tickets e disponibilidade do produto.

Regras cobertas: mapeamento integral no PRD docs/PRD.md. Valores monetários são inteiros em centavos; IDs e códigos são gerados aleatoriamente. A operação síncrona de escrita do JSON é o limite de consistência deste MVP single-process.
