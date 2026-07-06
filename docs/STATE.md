# STATE.md — estado atual do projeto

> Snapshot sobrescrito a cada sessão. Histórico em `docs/logs/`. Última atualização: **2026-07-06** (log `2026-07-06-02`).

## O que existe

- **Docs fundadores consolidados** (fusão das duas sessões de fundação — ver log 02):
  - `CONTEXT.md` — protocolo de sessões + decisões vigentes + bounded contexts.
  - `PROJECT.md` — visão de produto, escopo do MVP (motor de cálculo + FAQ curado + IA de atualizações com grounding), decisão sem-banco.
  - `DOMAIN.md` — glossário fiscal, cronograma 2026–2033, regimes diferenciados, invariantes, estado da implementação v0.
  - `RULES.md` — passo a passo obrigatório, regras de domínio fiscal, protocolo de contexto.
  - `docs/adr/ADR-0001-arquitetura.md` — hexagonal + DDD + CQRS-lite + sem banco no MVP.
  - `docs/adr/ADR-0002-stack-typescript.md` — TypeScript de ponta a ponta (FastAPI/Python descartado).
  - `PRODUCT.md` + `DESIGN.md` (seed) — identidade de produto/visual para a futura UI.
- **Bounded context `calculo`** implementado (TypeScript strict, hexagonal):
  - `src/calculo/domain/` — `Dinheiro` (centavos inteiros), `AnoCronograma`, `TipoOperacao`, `CronogramaAno`, `CargaTributaria`, erros nomeados, port `ProvedorDeAliquotas`, serviço `CalculadoraCargaTributaria` (v0 com compensação 2026).
  - `src/calculo/application/SimularCargaTributaria.ts` — caso de uso.
  - `src/calculo/infrastructure/RepositorioAliquotasJson.ts` — adapter de `config/tax_rates.json`.
- **`config/tax_rates.json` v0.2.0** — cronograma 2026–2033, base legal (EC 132/2023, LC 214/2025, LC 227/2026), fontes oficiais, regimes diferenciados documentados (ainda não aplicados pelo motor), flags `estimativa`.

## Como rodar

```
npm test        # 11 testes (unitário do domínio + integração com o config real)
npm run typecheck
```

Ambos passando em 2026-07-06. Sem UI ainda; sem git init ainda.

## Limitações conhecidas (intencionais, v0)

Cálculo "por fora", sem créditos, sem regimes diferenciados, sem Imposto Seletivo, ICMS/ISS modais únicos — detalhado em DOMAIN.md §7. Escalonamento IBS 2029–2032 usa leitura linear (10/20/30/40% do pleno); leitura alternativa (10/30/50/80) documentada, pendente de confirmação na regulamentação final.

## Pendências / dúvidas em aberto

- Popular `config/tax_rates.json` com valores por setor/CNAE (hoje só alíquotas gerais + regimes documentados).
- Definir se a próxima entrega é refinar o motor (créditos, regimes, "por dentro") ou a primeira tela do simulador.
- `git init` + primeiro commit.

## Próximos passos sugeridos

1. Refinar o motor de cálculo: regimes diferenciados (já documentados no config), créditos, cálculo "por dentro".
2. Parser de NF-e (XML) como adapter do contexto `calculo` (entrada do MVP segundo PROJECT.md).
3. Primeira tela do simulador via `/impeccable craft` (PRODUCT.md/DESIGN.md prontos).
