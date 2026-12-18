# F02 — Eventos e gestão: spec

Eventos persistidos localmente com proprietário, início, preço em centavos, capacidade, publicação e cancelamento. Listagens filtram publicados e ativos.

Regras cobertas: mapeamento integral no PRD docs/PRD.md. Valores monetários são inteiros em centavos; IDs e códigos são gerados aleatoriamente. A operação síncrona de escrita do JSON é o limite de consistência deste MVP single-process.
