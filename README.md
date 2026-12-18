# Catraca

MVP local para eventos pequenos, com vitrine, gestão, compra de ingresso, gateway simulado e API para parceiros.

## Como rodar

Requer Node.js 20+. Não precisa instalar pacotes, Docker, nem configurar gateway.

```sh
npm run up
npm run down
npm run gates
```

O produto e a API ficam em `http://localhost:3000`; API base: `http://localhost:3000/api/partner`. A seed roda na inicialização e pode ser repetida.

## Credenciais de desenvolvimento

| Papel | E-mail | Senha |
|---|---|---|
| Organizador A | `org-a@example.com` | `organizador123` |
| Organizador B | `org-b@example.com` | `organizador123` |
| Participante | `participante@example.com` | `participante123` |

Chave da API: `catraca-parceiro-dev` no cabeçalho `X-Api-Key`.

## Decisões

- Stack: Node.js sem dependências externas, para subir em clone limpo com apenas o runtime disponível ao avaliador.
- Persistência: JSON local em `data/db.json`. As mutações de compra executam sem `await` no mesmo processo, reservando a vaga e gravando o ticket antes da resposta. O event loop serializa essas seções síncronas; em duas instâncias/processos essa garantia não vale.
- Gateway: timers simulam resultados assíncronos. Cartões 0001/0003 aprovam; 0002/0004 e demais recusam. Padrões são 3s e 35s. Variáveis `GATEWAY_FAST_MS` e `GATEWAY_SLOW_MS` facilitam teste.
- O cancelamento converte tickets na mesma escrita persistente; callbacks posteriores só atualizam tickets ainda pendentes.
- Avaliações independentes por feature estão em `docs/features/*/evaluations/`, com evidências dos contratos.
- A interface exibe os rótulos de status do brief; a API mantém os valores `pending`, `confirmed`, `declined`, `cancelled` e `refunded`.

## API de parceiros

Rotas: `GET /api/partner/events`, `POST /api/partner/events/{eventId}/purchases`, `GET /api/partner/tickets/{ticketId}`. Todas exigem a chave acima. Respostas seguem o contrato do desafio.

## Artefatos

- PRD, critérios, dependências e waves: [docs/PRD.md](docs/PRD.md)
- Spec, plano e contrato: diretórios [F01](docs/features/F01), [F02](docs/features/F02), [F03](docs/features/F03), [F04](docs/features/F04), [F05](docs/features/F05)
- Estado: [docs/STATE.md](docs/STATE.md)
- Guia de agentes: [AGENTS.md](AGENTS.md)
- Entrega e limites: [docs/DELIVERY.md](docs/DELIVERY.md)
- Testes/gates: `tests/`

## Repositório e PRs paralelos

Repositório público: [leandrorwgit/catraca](https://github.com/leandrorwgit/catraca).

Wave F03/F04 com mudanças de produto implementadas em branches paralelas e mergeadas:

- [PR #3 — F03: identidade única e rótulos de status](https://github.com/leandrorwgit/catraca/pull/3)
- [PR #4 — F04: validação estrita de compra da API](https://github.com/leandrorwgit/catraca/pull/4)

PRs #1 e #2 adicionam gates de gateway e contrato da API.
