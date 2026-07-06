# CONTEXT.md — ponto de entrada para sessões de IA

Este projeto é de longo prazo. Nenhuma sessão deve precisar varrer o código inteiro para se contextualizar: **docs/STATE.md + o log mais recente bastam**.

## Ordem de leitura

1. **Este arquivo** — protocolo de trabalho e decisões vigentes.
2. **[docs/STATE.md](docs/STATE.md)** — estado atual (o que existe, o que roda, próximos passos).
3. **O log mais recente em [docs/logs/](docs/logs/)** — última mudança feita e por quê.
4. Sob demanda, conforme a tarefa:
   - [PROJECT.md](PROJECT.md) — visão de produto, escopo do MVP, risco crítico do domínio.
   - [DOMAIN.md](DOMAIN.md) — regras da reforma tributária, glossário, invariantes. **Obrigatório antes de tocar em cálculo/alíquota/cronograma.**
   - [RULES.md](RULES.md) — como a IA deve trabalhar (passo a passo antes de alterar código).
   - [docs/adr/](docs/adr/) — decisões de arquitetura numeradas.
   - [PRODUCT.md](PRODUCT.md) + [DESIGN.md](DESIGN.md) — identidade de produto e sistema visual (para trabalho de UI).

## Decisões vigentes (não reabrir sem novo ADR)

1. **Arquitetura hexagonal (Ports & Adapters) + DDD com bounded contexts + CQRS-lite.** ([ADR-0001](docs/adr/ADR-0001-arquitetura.md))
2. **Sem banco de dados no MVP.** Stateless por design; regras fiscais em `config/` versionado; dados do usuário processados em memória e descartados. (ADR-0001)
3. **TypeScript de ponta a ponta** (domínio já implementado e testado em TS; FastAPI/Python descartado). ([ADR-0002](docs/adr/ADR-0002-stack-typescript.md))
4. **Foco do MVP: núcleo de cálculo/simulação.** FAQ e IA de atualizações vêm depois, como contextos separados.
5. **IA de atualizações: grounding forçado** (busca/fonte oficial, nunca de memória) **via tool use, não RAG** no início.

## Bounded contexts

- `calculo` — Cálculo/Simulação (**ativo**, núcleo v0 implementado)
- `classificacao` — Classificação Fiscal (CST/cClassTrib) (planejado)
- `conteudo` — FAQ / base de conhecimento estática (planejado)
- `atualizacoes` — IA com grounding em fontes oficiais (planejado)
- `apresentacao` — UI web seguindo DESIGN.md (planejado)

## Protocolo de logs (obrigatório)

Ao final de **qualquer** sessão que altere o projeto:

1. Criar `docs/logs/AAAA-MM-DD-NN-slug.md` (NN = sequência do dia, começando em 01) com as seções: **O que mudou / Por quê / Arquivos tocados / Decisões tomadas / Próximos passos**.
2. Atualizar `docs/STATE.md` para refletir o estado novo. STATE.md é um **snapshot sobrescrito**, não um histórico — histórico é papel dos logs.
3. Decisão estrutural nova = ADR novo em `docs/adr/` (nunca editar ADR aceito; supersede com um novo).
4. `npm test` e `npm run typecheck` devem passar antes de encerrar.

## Mapa do repositório

```
config/            dados parametrizáveis (alíquotas, cronograma) — nunca hardcode no código
docs/adr/          decisões de arquitetura
docs/logs/         histórico de mudanças por sessão
docs/STATE.md      snapshot do estado atual
src/<contexto>/    um diretório por bounded context
  domain/          núcleo puro: modelos, serviços, ports — zero dependências externas
  application/     casos de uso orquestrando o domínio via ports
  infrastructure/  adapters concretos (JSON local hoje; NF-e, APIs, persistência amanhã)
```
