# 2026-07-06-01 — Bootstrap: docs fundadores + bounded context `calculo`

## O que mudou

- Criados os docs fundadores: `CONTEXT.md`, `PROJECT.md`, `DOMAIN.md`, `RULES.md`, `docs/adr/ADR-0001-arquitetura-hexagonal.md` (eles **não existiam** — a tarefa os referenciava, então foram escritos nesta sessão com base em PRODUCT.md e na descrição do usuário).
- Implementado o núcleo do bounded context `calculo` em arquitetura hexagonal: dado valor de operação (centavos), tipo (`mercadoria`/`servico`) e ano do cronograma (2026–2033), calcula a carga tributária lendo de `config/tax_rates.json`.
- Setup do projeto: `package.json` (TypeScript strict + Vitest), `tsconfig.json`, `npm install` executado.
- 11 testes escritos e passando; typecheck limpo.

## Por quê

Primeiro incremento do roadmap (PROJECT.md §Roadmap item 1). O protocolo de logs (CONTEXT.md) nasceu junto para que sessões futuras se contextualizem só com STATE.md + logs.

## Arquivos tocados

- Docs: `CONTEXT.md`, `PROJECT.md`, `DOMAIN.md`, `RULES.md`, `docs/adr/ADR-0001-*.md`, `docs/STATE.md`, `CLAUDE.md` (ponteiro), este log.
- Config: `config/tax_rates.json`, `package.json`, `tsconfig.json`.
- Código: `src/calculo/domain/{erros.ts, model/{Dinheiro,AnoCronograma,TipoOperacao,CronogramaAno,CargaTributaria}.ts, ports/ProvedorDeAliquotas.ts, services/CalculadoraCargaTributaria.ts}`, `src/calculo/application/SimularCargaTributaria.ts`, `src/calculo/infrastructure/RepositorioAliquotasJson.ts` + 2 arquivos de teste.

## Decisões tomadas

- **ADR-0001** registrado: hexagonal + bounded contexts (`calculo` ativo; `monitoramento` e `apresentacao` planejados).
- Domínio em português (linguagem ubíqua), dinheiro como inteiro em centavos, alíquotas só em `config/` (nunca hardcoded), flag `estimativa` propagada de ponta a ponta.
- Modelo v0 inclui `tipoOperacao` (mercadoria×serviço) porque ICMS vs ISS é essencial para qualquer comparação na transição; compensação CBS/IBS→PIS/COFINS de 2026 modelada via campo `compensavelCom`.
- Alíquotas de referência usadas como **estimativa**: CBS 8,8%, IBS 17,7% pleno, ICMS modal 18%, ISS modal 3%; transição 2029–2032 com ICMS/ISS a 90/80/70/60% e IBS proporcional.

## Próximos passos

1. Refinar cálculo: créditos de não-cumulatividade, cálculo "por dentro", regimes diferenciados (ver DOMAIN.md §Simplificações).
2. `git init` + primeiro commit (projeto ainda não é repositório git).
3. Depois: contexto `monitoramento`; UI com `/impeccable craft` quando o domínio estabilizar.
