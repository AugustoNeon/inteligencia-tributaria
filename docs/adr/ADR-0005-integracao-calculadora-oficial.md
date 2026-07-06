# ADR-0005 — Integração com a calculadora oficial da reforma (Piloto RTC)

- **Status:** Aceito
- **Data:** 2026-07-06
- **Complementa:** ADR-0001 (stateless), ADR-0004 (fontes oficiais sem backend)

## Contexto

A Receita Federal mantém a calculadora oficial da reforma (Piloto RTC) em `piloto-cbs.tributos.gov.br`, com API pública e sem autenticação: cálculo do regime geral (CBS/IBS/IS por NCM/NBS, com memória de cálculo citando a LC 214/2025) e **dados abertos** (alíquotas de referência da União/UF/município por data, tabelas de CST/cClassTrib, NCM/NBS, fundamentações legais), tudo versionado (ex.: banco V0038).

Sondagem em 2026-07-06 provou o valor imediatamente: nossas estimativas estavam defasadas (config: CBS 8,8% / IBS 17,7%; oficial: CBS 8,5% plena e 8,4% em 2027–2028 / IBS 18,5% = 16,0 UF + 2,5 município; escalonamento 2029–2032 linear sobre o pleno). O preflight CORS retorna 403 — o navegador do usuário **não** pode chamar a API diretamente.

## Decisão

Integrar em **dois modos de desenvolvimento**, mantendo o site stateless e sem dependência da Receita em runtime:

1. **Fonte de dados** — `npm run atualizar-aliquotas` (`scripts/atualizar-aliquotas.mjs`, Node puro): consulta os dados abertos e regrava as alíquotas de CBS/IBS em `config/tax_rates.json`, carimbando `fonteOficial` (versão do app/banco oficial, data da consulta, UF/município de referência usados: 35/SP e 3550308/São Paulo). O resultado é revisado no diff e commitado — o config vira espelho auditável do dado oficial. ICMS/ISS continuam como alíquotas modais próprias (o sistema antigo não está na API).
2. **Validação do motor (testes de ouro)** — suíte `src/calculo/validacao/` que compara a nossa `CalculadoraCargaTributaria` com `POST /calculadora/regime-geral` (NCM neutro, tributação integral) em vários anos. Autodetecção de rede: sonda a API com timeout curto e **pula a suíte inteira quando offline** (aparece como "skipped" no `npm test`), sem quebrar builds sem internet. Divergência acima de 1 centavo por tributo = teste vermelho.

**Runtime fica de fora por ora**: um botão "conferir na calculadora oficial" exigiria proxy/backend (CORS 403). Fica como evolução futura junto com o serviço da IA (ADR-0003/0004 já preveem).

## Alternativas descartadas

- **Chamar a API do navegador**: bloqueada por CORS; e criaria dependência de disponibilidade do piloto para o usuário final.
- **Copiar alíquotas manualmente**: foi o que fizemos na fundação; provou-se defasado em semanas. Sem trilha de origem, sem repetibilidade.
- **Espelhar o cálculo oficial via API em vez de ter motor próprio**: perderíamos operação offline, didática da memória de cálculo própria e a comparação sistema antigo × novo (a API só calcula o sistema novo).

## Consequências

- Alíquotas do simulador e do guia (abas ano a ano) passam a refletir o piloto oficial, com atualização por um comando + commit revisado.
- O motor ganha um detector de drift contra a fonte oficial.
- O modelo NCM/cClassTrib da API pavimenta o próximo passo do roadmap (regimes diferenciados por classificação real).
- Dependência nova de desenvolvimento (não de runtime): API do piloto fora do ar = sincronização adiada e goldens pulados, nada quebra.
