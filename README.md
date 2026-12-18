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
- Avaliação independente: pendente. Consulte `docs/DELIVERY.md`; os artefatos não alegam revisão por implementador separado.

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

Repositório público: https://github.com/leandrorwgit/catraca. Os PRs da wave paralela ainda precisam ser criados e mergeados; nenhum link de PR é listado até existir.
