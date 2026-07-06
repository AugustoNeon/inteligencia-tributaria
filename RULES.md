# RULES.md — Como a IA deve trabalhar neste projeto

> Regras de engenharia que qualquer agente (Claude Code, Gemini, etc.) deve seguir. Ler antes de propor ou aplicar qualquer mudança. Estas regras existem para preservar contexto entre sessões e evitar retrabalho e decisões contraditórias.

## 0. Antes de qualquer coisa, em toda sessão

1. Ler `CONTEXT.md` (protocolo + decisões vigentes), depois `docs/STATE.md` e o log mais recente em `docs/logs/` (estado atual).
2. Ler `DOMAIN.md` se a tarefa envolve cálculo, alíquota, cronograma ou terminologia fiscal.
3. Consultar os ADRs em `docs/adr/` relevantes à área que vai mexer.
4. Só então propor mudanças.

## 1. Passo a passo obrigatório antes de alterar código

1. **Ler o estado atual** — não propor nada sem antes conferir `CONTEXT.md` e a estrutura existente.
2. **Propor antes de aplicar** — descrever a mudança e o impacto (o que quebra, o que muda, o que depende disso) ANTES de escrever o código. Para mudanças não triviais, esperar confirmação.
3. **Verificar consistência com o domínio** — checar se a mudança respeita as regras invariantes do `DOMAIN.md` (seção 6). Ex: nenhuma alíquota negativa, nenhum tributo aplicado após sua extinção.
4. **Respeitar a arquitetura** — mudanças respeitam a separação hexagonal + bounded contexts (ver ADR-0001). Lógica de negócio no núcleo; integrações externas em adapters. Nunca vazar detalhe de framework para dentro do domínio.
5. **Atualizar a documentação no MESMO commit** — código muda → `CONTEXT.md` (e ADR, se for decisão) muda junto. Nunca depois.
6. **Commits pequenos e atômicos** — mensagem descreve a *intenção*, não só a ação. Um commit = uma mudança coerente.

## 2. Regras de domínio fiscal (herdadas do PROJECT.md — não negociáveis)

1. **Grounding**: valores de cálculo vêm de `config/tax_rates.json`. Nunca hardcodar alíquota no meio do código de cálculo. Nunca "lembrar" uma alíquota de memória.
2. **A IA de atualizações só responde de busca/fonte oficial.** Se não há fonte, ela diz que não sabe — não inventa.
3. **Disclaimer sempre visível** em qualquer saída fiscal (cálculo ou resposta de IA): não substitui contador/advogado; fonte exibida.
4. Ao mexer em `config/tax_rates.json`, registrar a fonte legal do valor (no arquivo e no commit).

## 3. Preservação de contexto entre sessões

- **O trio `CONTEXT.md` + `docs/STATE.md` + `docs/logs/` é o cérebro do projeto.** Ao final de cada sessão: criar log novo (`docs/logs/AAAA-MM-DD-NN-slug.md` — o que mudou, por quê, arquivos, decisões, próximos passos) e sobrescrever `docs/STATE.md` com o estado novo. `CONTEXT.md` só muda quando protocolo ou decisões vigentes mudam.
- Decisões arquiteturais viram **ADR numerado** (`docs/adr/ADR-000N-titulo.md`), com: contexto, decisão, alternativas descartadas e por quê. ADR aprovado não se reabre sem um novo ADR que o supersede.
- **Nunca editar migration/ADR já aplicado.** Correção vem em novo arquivo, nunca reescrevendo o antigo.

## 4. Segunda opinião (checagem cruzada entre IAs)

Para decisões arquiteturais controversas ou de alto impacto:
- Uma IA propõe → outra IA (ex: Gemini) critica procurando falhas → humano decide.
- Isso mitiga sycophancy (IA concordar com tudo). Blind spots de modelos diferentes não coincidem.

## 5. Sem banco de dados no MVP

- O MVP é stateless. Não introduzir Postgres, SQLite, ORM nem persistência sem um novo ADR que justifique e supersede o ADR-0001.
- Persistência, quando vier, entra como **adapter** atrás da porta já prevista — não como dependência espalhada pelo núcleo.

## 6. Anti-slop de design

- Toda UI passa pelo Impeccable antes de considerar pronta: `/impeccable audit` nos arquivos alterados, depois `/impeccable polish`.
- Respeitar `DESIGN.md` (paleta terracota + petróleo sobre branco; Fraunces/Source Sans 3/JetBrains Mono; WCAG AA). Não introduzir tokens de cor/fonte fora do sistema.

## 7. Qualidade de código (baseline)

- Validação de entrada explícita (especialmente parsing de XML de NF-e — nunca confiar no formato).
- Erros do domínio ≠ erros técnicos: modelar exceções do domínio separadamente.
- Sem número mágico: constantes fiscais vêm do config, com nome e fonte.
- Testar o núcleo de cálculo com casos reais do cronograma (2026, 2027, 2029, 2033) — cada ano é um cenário diferente.
