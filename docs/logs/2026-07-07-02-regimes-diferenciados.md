# 2026-07-07-02 — Regimes diferenciados no simulador (catálogo oficial cClassTrib)

## O que mudou

- **Descoberta**: a API do Piloto RTC expõe um spec OpenAPI completo em `/api-docs` (não documentado) com **36 endpoints** — muito além dos 4 que o sync já usava. Entre eles, o catálogo oficial de classificações tributárias (**cClassTrib**), que traz os percentuais de redução por CBS/IBS de cada regime.
- **Feature: regimes diferenciados** (tira o item da dívida de domínio em DOMAIN.md §5/§7). O usuário agora escolhe a **categoria** da operação no simulador (cesta básica, alimentos, medicamentos, higiene, saúde, educação, profissional liberal…) e a carga reflete a redução real de CBS/IBS.
  - `config/regimes_tributarios.json` — 8 categorias curadas do catálogo oficial (de 161), com código cClassTrib, percentual de redução e fonte carimbada (banco V0038). `reducao` é fração: 0.6 = −60%; 1 = alíquota zero.
  - Domínio: modelo `RegimeTributario` + helper `reducaoDoRegime`; port `ProvedorDeRegimes`; adapter `RepositorioRegimesEmMemoria` com validador anticorrupção `validarRegimes` (mesmo padrão das alíquotas). Erros novos: `ArquivoDeRegimesInvalidoError`, `RegimeDesconhecidoError`.
  - Motor `CalculadoraCargaTributaria`: parâmetro opcional `regime`; aplica a redução **só a tributos não-compensáveis** (CBS/IBS quando são custo real). Em 2026 CBS/IBS são compensáveis → redução ignorada → ano-teste segue neutro (invariante 6.4). `CargaTributaria`/`ItemCargaTributaria` ganharam `reducao` e `regime`.
  - UI: seletor "Categoria" em `CampoOperacao` (filtrado por mercadoria/serviço; reseta ao padrão ao trocar o tipo); `TabelaTributos` mostra a redução por tributo (de X% para Y%) com o acento petróleo (Regra do Petróleo = "isto mudou"). CSS novo para o select e as notas.

## Efeito real (verificado no navegador)

- Cesta básica 2033: R$ 10.000 → **R$ 0,00** (alíquota zero).
- Medicamentos/alimentos −60% em 2033: **10,8%** (27% × 0,4).
- Profissional liberal −30% em 2033: **18,9%**.
- 2026 com regime reduzido: carga **idêntica** ao integral (neutralidade preservada).
- Mobile (375px): controles empilham sem overflow.

## Bônus: testes de ouro rodaram ao vivo

Com o WAF aberto nesta sessão, a suíte `CalculadoraVsOficial.test.ts` **executou de verdade** (5 anos, não mais "skipped") e passou — nosso destaque de CBS/IBS bate com o Piloto RTC (±1 centavo) para cClassTrib 000001. Fecha a validação automática que estava pendente desde a sessão 06.

## Arquivos tocados

Novos: `config/regimes_tributarios.json`, `src/calculo/domain/model/RegimeTributario.ts`, `src/calculo/domain/ports/ProvedorDeRegimes.ts`, `src/calculo/infrastructure/{validacaoRegimes.ts,RepositorioRegimesEmMemoria.ts,RepositorioRegimesEmMemoria.test.ts}`.
Alterados: `CalculadoraCargaTributaria.ts` (+test), `SimularCargaTributaria.ts`, `CargaTributaria.ts`, `erros.ts`, `simulacao.ts`, `CampoOperacao.tsx`, `Simulador.tsx`, `TabelaTributos.tsx`, `app.css`, `DOMAIN.md` (§5/§7).

## Decisões tomadas

- **Redução só sobre CBS/IBS** (fiel ao catálogo oficial, que só reduz esses) e **só quando são custo real** (não em 2026). O efeito pleno aparece em 2033; nos anos de transição ICMS/ISS seguem modais — incompletude honesta e documentada (DOMAIN.md §5/§7).
- **Seleção curada, não o catálogo inteiro**: 8 categorias que um leigo reconhece. Os percentuais são oficiais; a curadoria (quais expor) é decisão de produto, registrada na fonte do config.
- **Sem novo ADR**: a feature usa os padrões já decididos (config versionado do ADR-0001, dados oficiais do ADR-0005). Não editei ADR aceito (RULES §3).

## Próximos passos

1. Sync automático do catálogo cClassTrib (script), em vez de curadoria manual, para acompanhar mudanças do banco oficial.
2. Busca por NCM/NBS (endpoints `/ncm`, `/nbs`, `/nbs-aplicaveis`) para enquadrar o item automaticamente, em vez de o usuário escolher a categoria.
3. Seleção de UF/município (endpoints `/ufs`, `/ufs/municipios`) — hoje IBS usa São Paulo fixo.
4. Parser de NF-e (XML) usando `/xml/validate` e `/regime-geral` multi-item.
5. Validar o feed da Câmara em rede aberta (pendência antiga).
