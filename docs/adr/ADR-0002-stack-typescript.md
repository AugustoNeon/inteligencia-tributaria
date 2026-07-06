# ADR-0002 — Stack: TypeScript de ponta a ponta

- **Status:** Aceito
- **Data:** 2026-07-06
- **Complementa:** ADR-0001 (não altera a arquitetura, fixa a linguagem)

## Contexto

A documentação de fundação deixou a stack em aberto ("FastAPI/Python assumido, mas não travado"). Em paralelo, o núcleo do bounded context `Cálculo/Simulação` foi implementado em **TypeScript** (strict, sem framework, Vitest), com typecheck limpo e testes passando.

## Decisão

**TypeScript para todo o projeto** (domínio, application, adapters e futura UI).

Motivos:
- O domínio já está implementado e testado em TS; reescrever em Python jogaria trabalho fora sem ganho.
- O MVP é stateless e sem backend pesado (ADR-0001); o cálculo pode rodar até no navegador, eliminando servidor para o caso de uso principal.
- Uma linguagem única entre domínio e UI (a camada `apresentacao` virá em TS de qualquer forma) reduz fricção e duplicação de modelos.

## Consequências

- FastAPI/Python sai do horizonte do MVP. Se um backend dedicado surgir (ex.: pipeline da IA de atualizações), a escolha de linguagem desse serviço exige novo ADR.
- Toolchain única: `npm test` (Vitest) + `npm run typecheck` são o portão de qualidade de toda sessão.
