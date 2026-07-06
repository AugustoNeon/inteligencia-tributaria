# STATE.md — estado atual do projeto

> Snapshot sobrescrito a cada sessão. Histórico em `docs/logs/`. Última atualização: **2026-07-06** (log `2026-07-06-05`).
>
> **Git**: remote `origin` = github.com/AugustoNeon/inteligencia-tributaria (push autorizado; fazer commits frequentes + push sem perguntar). **Sempre mostrar http://localhost:5173 ao usuário quando o dev server estiver rodando.**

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
- **Bounded context `conteudo`** — guia e FAQ curados em `config/guia.json` (8 tópicos com antes/depois + linha do tempo, 8 FAQs, 5 marcos legais, tudo com fonte) + tipos/busca em `src/conteudo/`.
- **Bounded context `atualizacoes`** (hexagonal) — port `FonteDeAtualizacoes`, adapter da API de Dados Abertos da Câmara (anticorrupção + erros nomeados), filtro puro por tipo/busca. (ADR-0004)
- **Página "Guia da reforma"** (`#/guia`, hash routing) — **layout de documentação em tela cheia** (container 96rem, índice lateral fixo, ~89% da largura em uso): busca e filtros por categoria; tópicos densos em duas colunas (2–3 parágrafos de aprofundamento + antes/depois sempre visível + aside "na letra da lei" com citação do dispositivo e flag de fidelidade `sintese`); seção **"A reforma ano a ano"** com abas 2026–2033 (narrativa curada + tabela de alíquotas vigentes lida do mesmo config do simulador); documentos oficiais (curados + feed vivo da Câmara com cache de 30 min e fallback em erro); FAQ; **espaço reservado da IA** (MVP-3, sem funcionalidade). Simulador segue em coluna focada de 62rem.

## Como rodar

```
npm run dev     # http://localhost:5173 — simulador em #/ e guia em #/guia
npm test        # 21 testes
npm run typecheck
npm run build   # produção (~59 kB gzip)
```

Tudo passando em 2026-07-06. Verificado no navegador (desktop e 375px, sem overflow; detector do impeccable: zero anti-padrões nas duas páginas).

## Limitações conhecidas (intencionais, v0)

Motor: cálculo "por fora", sem créditos, sem regimes diferenciados, sem IS, ICMS/ISS modais — DOMAIN.md §7. UI: sem entrada por XML de NF-e (só valor manual). IA de perguntas: **apenas espaço reservado** (MVP-3). ⚠️ O feed da Câmara não pôde ser validado ponta a ponta nesta máquina (proxy corporativo bloqueia o domínio com 403/TLS interceptado); o caminho de erro/fallback foi validado ao vivo e o adapter tem testes com fixture — **validar numa rede aberta**.

## Próximos passos sugeridos

1. Validar o feed da Câmara numa rede sem proxy corporativo.
2. Regimes diferenciados no motor (cesta básica, 60%, 30%) — dados já no config; adicionar dimensão "categoria do item" ao caso de uso.
3. Parser de NF-e (XML) como adapter de entrada (PROJECT.md §MVP-1).
4. `/impeccable critique` nas duas páginas e publicar (hospedagem estática).
