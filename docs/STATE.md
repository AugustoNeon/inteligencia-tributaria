# STATE.md — estado atual do projeto

> Snapshot sobrescrito a cada sessão. Histórico em `docs/logs/`. Última atualização: **2026-07-07** (log `2026-07-07-03`).
>
> **Git**: remote `origin` = github.com/AugustoNeon/inteligencia-tributaria (push autorizado; fazer commits frequentes + push sem perguntar). **Sempre mostrar http://localhost:5173 ao usuário quando o dev server estiver rodando.**
>
> **TL;DR do estado agora**: três entregas hoje. (1) Alíquotas sincronizadas com o Piloto RTC (total pleno 27%) — efeito real. (2) **Regimes diferenciados** por categoria (cesta básica, saúde, −60%/−30%…) — efeito real, catálogo oficial cClassTrib. (3) **IBS por localidade**: seletor "Onde você vende?" (UF/capital do catálogo oficial + fallback p/ UF + **alíquota manual** como válvula de escape) — UI e domínio funcionando (manual verificado ponta a ponta: 25% → 33,5% em 2033), **mas o sync de alíquotas locais está INCOMPLETO** (WAF; 27 UFs catalogadas, 27 capitais verificadas, alíquotas 2033 só do AC). Selecionar UF sem dados mostra a referência nacional — que é o valor oficial vigente (nenhum ente fixou alíquota própria). **Rodar `npm run atualizar-ibs-locais` (retomável) até completar.** 45 testes verdes (goldens rodaram ao vivo de novo), typecheck limpo.

## O que existe

- **Git inicializado** — commit `de7f1e4` (fundação completa) na branch `main`.
- **Docs fundadores consolidados**: CONTEXT.md (protocolo + decisões), PROJECT.md (MVP), DOMAIN.md (regras fiscais + invariantes), RULES.md, PRODUCT.md + DESIGN.md (seed), ADRs 0001 (hexagonal/DDD/sem banco), 0002 (TypeScript), 0003 (UI Vite+React, cálculo no navegador).
- **Bounded context `calculo`** (TypeScript strict, hexagonal):
  - `domain/` — `Dinheiro` (centavos), VOs, ports `ProvedorDeAliquotas`/`ProvedorDeRegimes`/`ProvedorDeIbsLocais`, `CalculadoraCargaTributaria` (compensação 2026 + regimes diferenciados), modelos `RegimeTributario` e `IbsLocais`, serviço puro `ibsLocal.ts` (ajuste por UF/capital, fallback e manual escalonado).
  - `application/SimularCargaTributaria.ts` — caso de uso (aceita `regime` opcional).
  - `infrastructure/` — validadores anticorrupção (`validacaoCronograma`/`validacaoRegimes`/`validacaoIbsLocais`), repositórios em memória, `RepositorioAliquotasJson` (Node) e decorator `ProvedorComIbsLocal` (substitui só o IBS nos anos com ajuste, motor intacto).
- **Bounded context `apresentacao`** (Vite + React 18) — **simulador com regimes e local da operação**:
  - `src/apresentacao/` — `App`, `Simulador` (valor + tipo + categoria/regime + **local: UF/capital, outro município ou IBS manual**), `CampoLocal`, `Resposta`, `LinhaDoTempo`, `TabelaTributos` (detalhe por tributo + notas de redução/procedência do IBS).
  - Config importado estaticamente e validado em runtime (grounding preservado no navegador).
  - Fontes self-hosted (Fraunces/Source Sans 3/JetBrains Mono via Fontsource); tokens CSS de DESIGN.md.
- **`config/tax_rates.json` v0.2.0** — cronograma completo, base legal, alíquotas oficiais do Piloto RTC.
- **`config/regimes_tributarios.json` v1.0.0** — 8 categorias curadas do catálogo oficial cClassTrib (cesta básica zero, reduções 60%/30%), com código oficial e fonte. **Aplicadas no motor** (CBS/IBS).
- **`config/ibs_locais.json` (PARCIAL)** — catálogo de IBS por UF/capital sincronizado do oficial: 27 UFs + 27 capitais verificadas; alíquotas por ano só do AC/2033 (**~268 chamadas restantes**, WAF derruba ~15–18 por janela). `npm run atualizar-ibs-locais` é retomável — rodar até completar.
- **Bounded context `conteudo`** — guia e FAQ curados em `config/guia.json` (8 tópicos com antes/depois + linha do tempo, 8 FAQs, 5 marcos legais, tudo com fonte) + tipos/busca em `src/conteudo/`.
- **Bounded context `atualizacoes`** (hexagonal) — port `FonteDeAtualizacoes`, adapter da API de Dados Abertos da Câmara (anticorrupção + erros nomeados), filtro puro por tipo/busca. (ADR-0004)
- **Página "Guia da reforma"** (`#/guia`, hash routing) — **layout de documentação em tela cheia** (container 96rem, índice lateral fixo, ~89% da largura em uso): busca e filtros por categoria; tópicos densos em duas colunas (2–3 parágrafos de aprofundamento + antes/depois sempre visível + aside "na letra da lei" com citação do dispositivo e flag de fidelidade `sintese`); seção **"A reforma ano a ano"** com abas 2026–2033 (narrativa curada + tabela de alíquotas vigentes lida do mesmo config do simulador); documentos oficiais (curados + feed vivo da Câmara com cache de 30 min e fallback em erro); FAQ; **espaço reservado da IA** (MVP-3, sem funcionalidade). Simulador segue em coluna focada de 62rem.

## Como rodar

```
npm run dev     # http://localhost:5173 — simulador em #/ e guia em #/guia
npm test        # 40 testes (+ testes de ouro ao vivo quando o WAF está aberto)
npm run typecheck
npm run build   # produção
npm run atualizar-aliquotas   # sync CBS/IBS nacional (Piloto RTC)
npm run atualizar-ibs-locais  # sync IBS por UF/capital (retomável — INCOMPLETO)
```

Tudo passando em 2026-07-07. Verificado no navegador (desktop e 375px, sem overflow; hook do impeccable: zero anti-padrões nos arquivos alterados).

## Limitações conhecidas (intencionais, v0)

Motor: cálculo "por fora", sem créditos, sem IS, ICMS/ISS modais — DOMAIN.md §7. Regimes diferenciados **já aplicados** a CBS/IBS (seleção curada), mas não ao sistema antigo, nem Simples/MEI/produtor rural. UI: sem entrada por XML de NF-e (só valor manual). IA de perguntas: **apenas espaço reservado** (MVP-3). ⚠️ O feed da Câmara não pôde ser validado ponta a ponta nesta máquina (proxy corporativo bloqueia o domínio com 403/TLS interceptado); o caminho de erro/fallback foi validado ao vivo e o adapter tem testes com fixture — **validar numa rede aberta**.

## Integração com a calculadora oficial (ADR-0005)

- **API oficial mapeada**: a calculadora expõe um spec OpenAPI em `/api-docs` com **36 endpoints** (alíquotas, catálogo cClassTrib, NCM, NBS, UFs/municípios, cálculo regime-geral, validação de XML de NF-e/NFS-e…). O spec e a lista completa foram sondados nesta sessão.
- `npm run atualizar-aliquotas` — sincroniza CBS/IBS do config com o Piloto RTC. **✅ RODOU COM SUCESSO** (2026-07-07): config reflete os valores oficiais (total pleno 27%).
- **Regimes diferenciados** (`config/regimes_tributarios.json`) usam os percentuais oficiais do catálogo cClassTrib. Curadoria manual por ora; sync automático é próximo passo.
- Testes de ouro (`src/calculo/validacao/`) — **✅ rodaram ao vivo e passaram** nesta sessão (WAF aberto): motor bate com o oficial (±1 centavo) em 2026/2027/2029/2031/2033. Pulam sozinhos ("skipped") quando o WAF bloqueia — não quebram o build.

## Próximos passos sugeridos

1. **Completar `npm run atualizar-ibs-locais`** (retomável; falta a fase de alíquotas: ~268 chamadas; o WAF derruba após ~15–18 por janela e as janelas reabrem em intervalos irregulares — repetir o comando até concluir).
2. **Sync automático do catálogo cClassTrib** (script), no lugar da curadoria manual dos regimes.
3. **Busca por NCM/NBS** (endpoints `/ncm`, `/nbs`, `/nbs-aplicaveis`) para enquadrar o item automaticamente em vez de o usuário escolher a categoria.
4. Parser de NF-e (XML) usando `/xml/validate` e `/regime-geral` multi-item.
5. Validar o feed da Câmara numa rede sem proxy corporativo; publicar.
