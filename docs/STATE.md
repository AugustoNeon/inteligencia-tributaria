# STATE.md — estado atual do projeto

> Snapshot sobrescrito a cada sessão. Histórico em `docs/logs/`. Última atualização: **2026-07-06** (log `2026-07-06-03`).

## O que existe

- **Git inicializado** — commit `de7f1e4` (fundação completa) na branch `main`.
- **Docs fundadores consolidados**: CONTEXT.md (protocolo + decisões), PROJECT.md (MVP), DOMAIN.md (regras fiscais + invariantes), RULES.md, PRODUCT.md + DESIGN.md (seed), ADRs 0001 (hexagonal/DDD/sem banco), 0002 (TypeScript), 0003 (UI Vite+React, cálculo no navegador).
- **Bounded context `calculo`** (TypeScript strict, hexagonal):
  - `domain/` — `Dinheiro` (centavos), VOs, port `ProvedorDeAliquotas`, `CalculadoraCargaTributaria` (v0 com compensação 2026).
  - `application/SimularCargaTributaria.ts` — caso de uso.
  - `infrastructure/` — `validacaoCronograma.ts` (anticorrupção pura), `RepositorioAliquotasEmMemoria` (navegador), `RepositorioAliquotasJson` (Node, estende o em-memória).
- **Bounded context `apresentacao`** (Vite + React 18) — **primeira tela do simulador funcionando**:
  - `src/apresentacao/` — `App` (cabeçalho com selo de dados, rodapé com disclaimer/fontes), `Simulador` (valor + tipo com recálculo instantâneo), `Resposta` (nível 1: frase + comparação vs sistema atual em petróleo), `LinhaDoTempo` (barras 2026–2033, seleção por radio), `TabelaTributos` (nível 2: detalhe por tributo com explicação didática, notas de compensação e de estimativa).
  - Config importado estaticamente e validado em runtime (grounding preservado no navegador).
  - Fontes self-hosted (Fraunces/Source Sans 3/JetBrains Mono via Fontsource); tokens CSS de DESIGN.md.
- **`config/tax_rates.json` v0.2.0** — cronograma completo, base legal, regimes diferenciados documentados (não aplicados no motor ainda).

## Como rodar

```
npm run dev     # simulador em http://localhost:5173 (config em .claude/launch.json)
npm test        # 14 testes
npm run typecheck
npm run build   # produção (~52 kB gzip)
```

Tudo passando em 2026-07-06. Verificado no navegador (desktop e 375px, sem overflow; detector do impeccable: zero anti-padrões).

## Limitações conhecidas (intencionais, v0)

Motor: cálculo "por fora", sem créditos, sem regimes diferenciados, sem IS, ICMS/ISS modais — DOMAIN.md §7. UI: sem entrada por XML de NF-e (só valor manual); FAQ e IA de atualizações não iniciados.

## Próximos passos sugeridos

1. Regimes diferenciados no motor (cesta básica, 60%, 30%) — dados já no config; adicionar dimensão "categoria do item" ao caso de uso.
2. Parser de NF-e (XML) como adapter de entrada (PROJECT.md §MVP-1).
3. Polir a tela com `/impeccable critique` / `polish` e publicar (hospedagem estática).
