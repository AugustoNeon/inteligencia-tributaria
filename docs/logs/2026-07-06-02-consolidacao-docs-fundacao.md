# 2026-07-06-02 — Consolidação dos docs de fundação (fusão de duas sessões paralelas)

## O que mudou

- O usuário extraiu `files.zip` com docs de fundação criados por outra IA em outra sessão (CONTEXT, PROJECT, DOMAIN, RULES, ADR-0001, tax_rates.json), que **sobrescreveram** as versões da sessão 01 na raiz e vieram duplicados numa pasta `md/`.
- **Apagado**: pasta `md/` inteira (6 arquivos byte a byte idênticos às cópias da raiz — duplicação pura).
- **Adotados como canônicos** (versões da outra IA, mais ricas): `PROJECT.md`, `DOMAIN.md`, `RULES.md` e `ADR-0001-arquitetura.md` (movido da raiz para `docs/adr/`, substituindo o antigo `ADR-0001-arquitetura-hexagonal.md`, que era um subconjunto dele).
- **Fundidos**: `CONTEXT.md` reescrito unindo o protocolo de logs da sessão 01 com as "decisões vigentes" e bounded contexts da outra sessão, e corrigindo o estado (dizia "PRÉ-CÓDIGO"; o núcleo de `calculo` já existe e testa verde).
- **Fundido**: `tax_rates.json` da raiz absorvido pelo `config/tax_rates.json` (v0.2.0) — base legal com LC 227/2026, fontes oficiais, bloco `regimesDiferenciados` (documentado, ainda não aplicado pelo motor) — e então apagado da raiz. As alíquotas em vigor no config não mudaram (testes intactos).
- **Ajustes de consistência**: DOMAIN.md ganhou §7 "Estado da implementação (v0)" e nota sobre as duas leituras de mercado do escalonamento IBS 2029–2032 (linear 10/20/30/40 adotada no config vs. 10/30/50/80 citada pela outra sessão); RULES.md agora aponta para STATE.md + logs além do CONTEXT.md.
- **Novo ADR-0002**: stack TypeScript de ponta a ponta (a outra sessão assumia FastAPI/Python "não travado"; o domínio já está implementado e testado em TS).

## Por quê

Duas sessões de fundação paralelas produziram docs conflitantes (dois ADR-0001, dois tax_rates.json, CONTEXT desatualizado). Um único conjunto canônico evita que sessões futuras sigam instruções contraditórias.

## Arquivos tocados

Apagados: `md/` (6 arquivos), `tax_rates.json` (raiz), `docs/adr/ADR-0001-arquitetura-hexagonal.md`. Movido: `ADR-0001-arquitetura.md` → `docs/adr/`. Editados: `CONTEXT.md`, `DOMAIN.md`, `RULES.md`, `config/tax_rates.json`, `docs/STATE.md`. Criados: `docs/adr/ADR-0002-stack-typescript.md`, este log.

## Decisões tomadas

- ADR-0001 da outra sessão é o canônico (mais completo: alternativas descartadas, CQRS-lite, sem-banco justificado).
- **ADR-0002**: TypeScript em todo o projeto.
- Escalonamento IBS 2029–2032: mantida a leitura linear no config (consistente com carga constante), alternativa documentada.

## Próximos passos

Os mesmos de STATE.md: refinar motor (regimes diferenciados primeiro — já documentados no config), parser de NF-e, primeira tela do simulador. `git init` pendente.
