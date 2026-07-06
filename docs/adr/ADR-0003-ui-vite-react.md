# ADR-0003 — UI: Vite + React, cálculo no navegador

- **Status:** Aceito
- **Data:** 2026-07-06
- **Complementa:** ADR-0001 (sem banco/stateless), ADR-0002 (TypeScript)

## Contexto

O contexto `apresentacao` precisa de uma primeira tela (simulador). O MVP é stateless e o domínio de cálculo é TypeScript puro — pode rodar inteiro no navegador, sem backend. O projeto também é portfólio: a stack da UI deve ser relevante para o mercado.

## Decisão

- **Vite + React 18 + TypeScript**, sem framework de servidor. O bundle importa o domínio `calculo` diretamente.
- **`config/tax_rates.json` é importado estaticamente no build** e validado em runtime pelo mesmo validador dos adapters Node — o grounding (RULES.md §2.1) vale igual no navegador; nenhuma alíquota entra na UI fora do config.
- Adapter novo `RepositorioAliquotasEmMemoria` (puro, sem `node:fs`); o adapter de arquivo passa a reutilizá-lo.
- CSS puro com custom properties derivadas de DESIGN.md (sem Tailwind/UI kit — o design system é próprio e pequeno).
- Fontes self-hosted via Fontsource (Fraunces, Source Sans 3, JetBrains Mono) — sem dependência de CDN em runtime.

## Alternativas descartadas

- **Vanilla TS**: menos dependências, mas a UI vai crescer (FAQ, IA de atualizações, classificação); estado conversacional em vanilla vira espaguete.
- **Next.js/SSR**: servidor sem necessidade (MVP stateless); complexidade e superfície de deploy sem ganho.

## Consequências

- Deploy = hospedagem estática (qualquer CDN).
- Quando a IA de atualizações chegar, ela exigirá um endpoint (chave de API não vai no cliente) — será um adapter/serviço novo com ADR próprio, sem afetar o simulador.
