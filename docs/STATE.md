# STATE.md — estado atual do projeto

> Snapshot sobrescrito a cada sessão. Histórico em `docs/logs/`. Última atualização: **2026-07-07** (log `2026-07-07-02`).
>
> **Git**: remote `origin` = github.com/AugustoNeon/inteligencia-tributaria (push autorizado; fazer commits frequentes + push sem perguntar). **Sempre mostrar http://localhost:5173 ao usuário quando o dev server estiver rodando.**
>
> **TL;DR do estado agora**: duas entregas de **efeito real** hoje. (1) Alíquotas sincronizadas com o Piloto RTC oficial (CBS 8,4→8,5%, IBS até 18,5%, total pleno 27%) — simulador e guia mostram os números novos. (2) **Regimes diferenciados** implementados: o usuário escolhe a **categoria** da operação (cesta básica, medicamentos, saúde, educação, profissional liberal…) e a carga reflete a redução real de CBS/IBS, com dados do catálogo oficial cClassTrib. Verificado no navegador (cesta básica 2033 → R$ 0; −60% → 10,8%; −30% → 18,9%; 2026 segue neutro). Bônus: os **testes de ouro rodaram ao vivo** contra a API oficial e passaram (não mais "skipped"). 34 testes verdes, typecheck limpo.

## O que existe

- **Git inicializado** — commit `de7f1e4` (fundação completa) na branch `main`.
- **Docs fundadores consolidados**: CONTEXT.md (protocolo + decisões), PROJECT.md (MVP), DOMAIN.md (regras fiscais + invariantes), RULES.md, PRODUCT.md + DESIGN.md (seed), ADRs 0001 (hexagonal/DDD/sem banco), 0002 (TypeScript), 0003 (UI Vite+React, cálculo no navegador).
- **Bounded context `calculo`** (TypeScript strict, hexagonal):
  - `domain/` — `Dinheiro` (centavos), VOs, port `ProvedorDeAliquotas`, `CalculadoraCargaTributaria` (v0 com compensação 2026 **+ regimes diferenciados**), modelo `RegimeTributario`, port `ProvedorDeRegimes`.
  - `application/SimularCargaTributaria.ts` — caso de uso (aceita `regime` opcional).
  - `infrastructure/` — `validacaoCronograma.ts` + `validacaoRegimes.ts` (anticorrupção pura), `RepositorioAliquotasEmMemoria` / `RepositorioRegimesEmMemoria` (navegador), `RepositorioAliquotasJson` (Node).
- **Bounded context `apresentacao`** (Vite + React 18) — **simulador funcionando com regimes**:
  - `src/apresentacao/` — `App` (cabeçalho com selo de dados, rodapé com disclaimer/fontes), `Simulador` (valor + tipo + **categoria/regime** com recálculo instantâneo), `Resposta` (nível 1: frase + comparação vs sistema atual em petróleo), `LinhaDoTempo` (barras 2026–2033, seleção por radio), `TabelaTributos` (nível 2: detalhe por tributo + **nota de redução do regime**, compensação e estimativa).
  - Config importado estaticamente e validado em runtime (grounding preservado no navegador).
  - Fontes self-hosted (Fraunces/Source Sans 3/JetBrains Mono via Fontsource); tokens CSS de DESIGN.md.
- **`config/tax_rates.json` v0.2.0** — cronograma completo, base legal, alíquotas oficiais do Piloto RTC.
- **`config/regimes_tributarios.json` v1.0.0** — 8 categorias curadas do catálogo oficial cClassTrib (cesta básica zero, reduções 60%/30%), com código oficial e fonte. **Aplicadas no motor** (CBS/IBS).
- **Bounded context `conteudo`** — guia e FAQ curados em `config/guia.json` (8 tópicos com antes/depois + linha do tempo, 8 FAQs, 5 marcos legais, tudo com fonte) + tipos/busca em `src/conteudo/`.
- **Bounded context `atualizacoes`** (hexagonal) — port `FonteDeAtualizacoes`, adapter da API de Dados Abertos da Câmara (anticorrupção + erros nomeados), filtro puro por tipo/busca. (ADR-0004)
- **Página "Guia da reforma"** (`#/guia`, hash routing) — **layout de documentação em tela cheia** (container 96rem, índice lateral fixo, ~89% da largura em uso): busca e filtros por categoria; tópicos densos em duas colunas (2–3 parágrafos de aprofundamento + antes/depois sempre visível + aside "na letra da lei" com citação do dispositivo e flag de fidelidade `sintese`); seção **"A reforma ano a ano"** com abas 2026–2033 (narrativa curada + tabela de alíquotas vigentes lida do mesmo config do simulador); documentos oficiais (curados + feed vivo da Câmara com cache de 30 min e fallback em erro); FAQ; **espaço reservado da IA** (MVP-3, sem funcionalidade). Simulador segue em coluna focada de 62rem.

## Como rodar

```
npm run dev     # http://localhost:5173 — simulador em #/ e guia em #/guia
npm test        # 34 testes (+ testes de ouro ao vivo quando o WAF está aberto)
npm run typecheck
npm run build   # produção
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

1. **Sync automático do catálogo cClassTrib** (script), no lugar da curadoria manual dos regimes.
2. **Busca por NCM/NBS** (endpoints `/ncm`, `/nbs`, `/nbs-aplicaveis`) para enquadrar o item automaticamente em vez de o usuário escolher a categoria.
3. **Seleção de UF/município** (`/ufs`, `/ufs/municipios`) — hoje IBS usa São Paulo fixo.
4. Parser de NF-e (XML) usando `/xml/validate` e `/regime-geral` multi-item.
5. Validar o feed da Câmara numa rede sem proxy corporativo; publicar.
