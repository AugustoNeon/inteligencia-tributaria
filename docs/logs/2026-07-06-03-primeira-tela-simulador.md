# 2026-07-06-03 — Contexto `apresentacao`: primeira tela do simulador + git init

## O que mudou

- **ADR-0003**: UI com Vite + React 18, cálculo rodando no navegador (MVP stateless não precisa de backend); config importado no build e validado em runtime.
- **Refactor de infraestrutura**: validação extraída para `validacaoCronograma.ts` (pura); novo adapter `RepositorioAliquotasEmMemoria` (navegador); `RepositorioAliquotasJson` agora o estende. +3 testes (total 14).
- **Tela do simulador** (`src/apresentacao/`): valor da venda + tipo (mercadoria/serviço) com recálculo instantâneo (sem botão — "simulação como conversa"); resposta em uma frase com comparação vs sistema atual (badge petróleo = "o que muda"); linha do tempo 2026–2033 com barras de alíquota efetiva (radios acessíveis) e descrição da fase; tabela "de onde vem esse número" com explicação didática por tributo, nota de compensação (2026) e asteriscos de estimativa; disclaimer obrigatório no rodapé (RULES.md §2.3) com base legal e fontes oficiais.
- **Design**: tokens CSS de DESIGN.md (terracota/petróleo sobre branco puro, Fraunces + Source Sans 3 + JetBrains Mono tabular via Fontsource, plano em repouso, `prefers-reduced-motion`).
- **Verificação**: testado no navegador via preview — interações (troca de ano/tipo) conferidas contra valores esperados; mobile 375px sem overflow (corrigido `minmax(0,1fr)` + percentuais compactos na linha do tempo); detector do impeccable sem findings; build de produção ~52 kB gzip.
- **Git inicializado**, commit `de7f1e4` na `main` com toda a fundação.

## Por quê

Primeiro incremento visível do MVP (PROJECT.md §MVP-1), consumindo o domínio já testado. Torna o produto demonstrável e destrava iteração de design (`/impeccable live`/`critique`).

## Arquivos tocados

`docs/adr/ADR-0003-ui-vite-react.md`; `src/calculo/infrastructure/{validacaoCronograma,RepositorioAliquotasEmMemoria,RepositorioAliquotasJson}.ts` + teste novo; `src/apresentacao/**` (App, Simulador, CampoOperacao, Resposta, LinhaDoTempo, TabelaTributos, simulacao, formato, glossario, styles/{tokens,app}.css, main.tsx); `index.html`, `vite.config.ts`, `tsconfig.json`, `package.json` (React/Vite/Fontsource), `.claude/launch.json`, `.gitignore`.

## Decisões tomadas

- ADR-0003 (Vite+React, cálculo no cliente, CSS próprio sem framework de UI).
- 2026 como "retrato do sistema atual" para a comparação (carga neutra no ano-teste); documentado no código e na copy.
- Linha do tempo com percentuais compactos (1 casa) — valor exato fica na tabela de detalhe.

## Próximos passos

Os de STATE.md: regimes diferenciados no motor, parser de NF-e, polimento visual com impeccable e publicação estática.
