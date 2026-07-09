# 2026-07-07-03 — IBS por localidade: UF/capital do catálogo oficial + alíquota manual

## O que mudou

- **Feature: seleção de local da operação no simulador.** Novo controle "Onde você vende?" com três modos:
  1. **Brasil — referência nacional** (padrão, comportamento anterior);
  2. **UF + município** — capital do catálogo oficial (soma da parte estadual + municipal dos dados abertos do Piloto RTC) ou "outro município" (parte estadual oficial + referência municipal nacional, forçando `estimativa`);
  3. **Manual** — o usuário informa a alíquota **plena** de IBS da localidade dele; os anos de transição recebem o escalonamento oficial de referência (fator derivado do próprio `tax_rates.json`, nada hardcoded). Sempre marcado como estimativa e com nota explícita "informado por você — não é dado oficial deste site" (grounding preservado: dado do usuário nunca se passa por dado nosso).
- **Anos fixados em lei nunca são ajustados**: 2026–2028 têm IBS de 0,1% nacional (`estimativa: false` no config) — nenhum modo de local os altera. Invariante de neutralidade de 2026 preservada.
- **Domínio/arquitetura** (mesmo padrão dos regimes): modelo `IbsLocais` (`UfLocal`/`MunicipioLocal`/`AjusteIbsPorAno`), serviço puro `ibsLocal.ts` (`ajusteIbsDeLocal`, `ajusteIbsManual`), port `ProvedorDeIbsLocais`, adapter `RepositorioIbsLocaisEmMemoria` + validador anticorrupção `validacaoIbsLocais` (tolera catálogo parcial), e **decorator** `ProvedorComIbsLocal` que substitui só o IBS nos anos com ajuste — o motor `CalculadoraCargaTributaria` não foi tocado.
- **Sync oficial**: `npm run atualizar-ibs-locais` (`scripts/atualizar-ibs-locais.mjs`) — throttled (320ms), **retomável** (o próprio config é o checkpoint), ordem por ano decrescente (plena primeiro), só consulta anos em que o IBS varia (2029–2033), capitais verificadas contra a lista oficial de municípios. Interpreta `aliquotaPropria`/`formaAplicacao` (SUBSTITUICAO/ACRESCIMO/DECRESCIMO) para calcular a alíquota efetiva do ente.
- `vite.config.ts`: vitest não varre mais worktrees temporários em `.claude/` (duplicava suítes).

## Efeito real vs. construído (importante)

- **Efeito real, verificado no navegador**: seletor com 27 UFs; modo manual funciona ponta a ponta (IBS 25% → 2033 = 33,5% / R$ 3.350; 2031 = 28,6%; 2029 = 27,2%; 2026–28 intocados; entrada inválida cai na referência com mensagem). Mobile 375px sem overflow. 40 testes verdes (11 novos), typecheck limpo.
- **Construído mas SYNC INCOMPLETO**: o WAF derruba após ~15–18 chamadas por janela (e as janelas reabrem em intervalos irregulares — 3 retomadas nesta sessão avançaram o catálogo aos poucos). Estado ao commitar: **27 UFs catalogadas, 27 capitais verificadas, alíquotas de 2033 sincronizadas só para o AC (~268 chamadas restantes)**. Consequência honesta: selecionar uma UF sem dados ainda mostra os valores de referência nacional (que É o valor oficial vigente — nenhum ente fixou alíquota própria no banco V0038; o AC, único com dado exato, confirma isso: 16% UF + 2,5% capital = referência). O fluxo com dados exatos/escalonados por ente está coberto por testes sintéticos. **Próxima sessão: rodar `npm run atualizar-ibs-locais` (retomável) quantas vezes for preciso até completar.**

## Arquivos tocados

Novos: `scripts/atualizar-ibs-locais.mjs`, `config/ibs_locais.json` (parcial), `src/calculo/domain/model/IbsLocais.ts`, `src/calculo/domain/services/{ibsLocal.ts,ibsLocal.test.ts}`, `src/calculo/domain/ports/ProvedorDeIbsLocais.ts`, `src/calculo/infrastructure/{ProvedorComIbsLocal.ts,validacaoIbsLocais.ts,RepositorioIbsLocaisEmMemoria.ts,RepositorioIbsLocaisEmMemoria.test.ts}`, `src/apresentacao/componentes/CampoLocal.tsx`.
Alterados: `erros.ts` (4 erros novos), `simulacao.ts` (SelecaoLocal + ajuste), `formato.ts` (`textoParaFracaoPercentual`), `Simulador.tsx`, `TabelaTributos.tsx` (prop `notaIbs`), `app.css`, `package.json`, `vite.config.ts`.

## Decisões tomadas

- **Capitais apenas** nesta versão (não os 5.570 municípios): decisão conjunta com o usuário — sync completo de municípios é inviável contra o WAF e um snapshot total ficaria errado silenciosamente. Municípios fora do catálogo usam o fallback de UF; a válvula de escape universal é o modo manual.
- **Escalonamento derivado, nunca hardcoded**: os fatores de transição vêm do cronograma de referência do config base (`ibsRef(ano)/ibsRef(anoPleno)`); anos com `estimativa: false` são tratados como fixados em lei e nunca ajustados.
- **Dado manual ≠ dado oficial**: valor do usuário força `estimativa: true` e exibe nota de procedência própria — o selo de fonte oficial do site não o cobre.
- Sem novo ADR: mesmos padrões de ADR-0001/0005 (config versionado, sync dev-only, motor puro).

## Refinamento de UX (mesma sessão, pós-feedback)

- **Campo manual sempre visível** como coluna própria ("Ou informe o IBS %"), não mais escondido como última opção do dropdown — usuários não descobriam a opção. Começa vazio (placeholder `ex.: 18,5`); quando preenchido com valor válido, **assume o comando** (precedência sobre o local) e desabilita/esmaece os selects de UF/município, com nota "Substituído pela alíquota que você informou →". Vazio → usa o local; inválido → erro e degrada para o local.
- **Alinhamento corrigido**: a linha do local passou a `align-items: flex-start` (alinhava pelos rodapés das notas, de alturas diferentes; agora alinha pelos rótulos/molduras — UF, município e manual na mesma linha, molduras no mesmo topo). Colunas com `flex` + gap menor para os três caberem na coluna de 62rem; empilham no mobile sem overflow.
- Teste novo `formato.test.ts` para `textoParaFracaoPercentual` (vírgula/ponto/%, vazio→null, fora de [0,100)→null). Verificado no navegador: precedência, desabilitação, volta ao limpar, erro no inválido, mobile 375px. **48 testes verdes.**

### 2ª rodada de UX: o campo mostra o IBS da opção (transparência)

Feedback: em vez de o campo manual ser só um override, ele deve **exibir o IBS pleno (2033) da UF/município selecionado** — assim o usuário *vê* quanto é o IBS daquela opção — e continuar editável.

- Ao escolher UF/município, o campo é **preenchido** com o IBS pleno da localidade (`ibsPlenoDeLocal` em `simulacao.ts`): soma sincronizada oficial quando existe (ex.: AC → 18,5% = 16% UF + 2,5% capital), senão a referência nacional. Começa mostrando a referência (Brasil → 18,5%).
- `ibsEditado` distingue "valor da localidade" de "valor digitado": enquanto não editado, a simulação usa o **caminho de local** (dados exatos por ano); ao editar, passa ao caminho **manual** (pleno escalonado). Trocar de local descarta a edição e repõe o valor da nova opção. Removido o disable dos selects (agora coexistem).
- Nota honesta para UF sem dado sincronizado: "Sem alíquota própria de {UF} no banco oficial — usando a referência nacional". Novo formatador `fracaoParaTextoPercentual`.
- Verificado no navegador: AC (com dado) mostra 18,5% com procedência de Rio Branco; RS (sem dado) mostra 18,5% de referência com a nota; editar → manual; trocar UF descarta a edição; "outro município" repõe; inválido degrada para o local. Mobile ok. **48 testes verdes**, build limpo.

## Próximos passos

1. **Completar `npm run atualizar-ibs-locais`** (retomável) até cobrir 27 UFs + 27 capitais × 2029–2033.
2. Sync automático do catálogo cClassTrib (pendência da sessão anterior).
3. Busca por NCM/NBS para enquadrar categoria automaticamente.
4. Parser de NF-e (XML); feed da Câmara em rede aberta; publicar.
