# PRD — Catraca

## Objetivo e regras
MVP local de venda e operação de ingressos, seguindo o brief do desafio. R01–R13 mantêm os identificadores originais descritos no enunciado.

## Features, contratos de dependência

| ID | Feature | Provides | Consumes | Wave |
|---|---|---|---|---|
| F01 | Contas e isolamento | sessão, papel, proprietário do evento | — | 1 |
| F02 | Eventos e gestão | evento, publicação, cancelamento, contrato compartilhado de compra/ticket | F01 | 2 |
| F03 | Compra e gateway | ticket, estado de pagamento, preço histórico | F01, F02 | 3 |
| F04 | Parceiros | API autenticada de eventos, compra e consulta | F02 | 3 |
| F05 | Operação | painel, check-in e disponibilidade | F02, F03, F04 | 4 |

## Grafo e waves
`F01 → F02`; `F01,F02 → F03`; `F02 → F04`; `F02,F03,F04 → F05`. Wave 1: F01. Wave 2: F02. Wave 3: F03 e F04 em paralelo, ambos implementam contra o contrato compartilhado de compra/ticket publicado por F02. Wave 4: F05 integra os dois canais e o ciclo de ingresso.

## Critérios de aceite
- F01-C01 (R13): seed contém dois organizadores e participante; login e papéis funcionam. Participante/visitante recebem negação na área de gestão.
- F02-C01 (R01,R02): evento começa rascunho; data passada é rejeitada e somente publicado não cancelado aparece.
- F02-C02 (R03,R04,R13): proprietário cria/edita/publica/cancela e endereço direto não revela evento alheio; lotação não fica abaixo das vagas ocupadas.
- F03-C01 (R05,R06,R08,R09): compra individual cria ticket pendente com preço e código; gateway confirma/recusa assincronamente, recusa libera vaga e participante vê seus ingressos.
- F03-C02 (R07): vaga é reservada antes de responder; lotação nunca excede capacidade sob concorrência.
- F03-C03 (R03,R12): receita soma preço capturado em cada ticket confirmado.
- F03-C04 (R09): IDs e códigos de ingresso não colidem; a interface mostra rótulos em português e a API mantém os valores de status definidos no contrato.
- F04-C01 (R02): API lista apenas publicados não cancelados e disponíveis.
- F04-C02 (R06,R07): API valida chave e entrada com códigos HTTP/erros do contrato; compra usa o contrato compartilhado de F02 e ocupa a mesma capacidade que a vitrine. A integração com as transições de pagamento de F03 é verificada como critério cross-feature.
- F04-C03 (R09): consulta por ticket retorna status/código/check-in, incluindo venda da vitrine.
- F05-C01 (R10): check-in retorna as mensagens na precedência especificada e aceita código somente uma vez. Cross-feature F03→F05.
- F05-C02 (R11): cancelamento tira evento das listagens, bloqueia edição/venda, converte pendentes/confirmados em cancelados/estornados e ignora gateway tardio. Cross-feature F02→F03/F04.
- F05-C03 (R12): painel reflete confirmados, pendentes, check-ins, vagas, receita e estornos das vendas de ambos os canais. Cross-feature F04→F05.

## Critérios cross-feature por dependência
- F01→F02: F02-C02 exercita dono e controle de acesso fornecido por F01.
- F01→F03: F03-C01 vincula compra feita no canal web ao participante autenticado de F01.
- F02→F03: F03-C02 compra somente evento publicado e reserva disponibilidade calculada por F02.
- F02→F04: F04-C01 lista exatamente eventos comercializáveis fornecidos por F02.
- F02→F05: F05-C02 cancela evento e aplica bloqueios de F02.
- F03→F05: F05-C01 valida tickets produzidos por F03.
- F04→F05: F05-C03 agrega tickets vendidos pela API F04 no painel F05.

## Integração cross-feature fora das arestas de implementação
- F03→F04: F04-C02 comprova que compras iniciadas pela API seguem a mesma máquina de estados de pagamento de F03. O contrato compartilhado de F02 permite desenvolver F03 e F04 na mesma wave.

## Fora de escopo
Deploy, pagamento real, e-mail, notificações, app mobile, cadastro de organizador, assentos, compra múltipla, cancelamento/transferência pelo participante e atualização em tempo real.
