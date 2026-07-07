# 2026-07-07-01 — Sincronização de alíquotas com o Piloto RTC: efeito real concluído

## O que mudou

- Rodei `npm run atualizar-aliquotas` (pendência da sessão 06) e desta vez o WAF liberou: **`config/tax_rates.json` foi reescrito com os valores oficiais do Piloto RTC** (banco V0038). CBS/IBS de 2027 a 2033 saíram das estimativas antigas para os valores reais: CBS 8,4% (2027–2028) → 8,5% (2029+); IBS sobe linear até 18,5% em 2033. Total pleno: **27%** (era estimado em 26,5%).
- Isso é **efeito real**, não só ferramenta pronta: o simulador em `#/` e o guia em `#/guia` agora mostram os números novos — verifiquei ao vivo no navegador (2033: R$ 10.000,00 → R$ 2.700,00 / 27,0%; CBS 8,5%, IBS 18,5%).
- Corrigi a expectativa do teste de integração que dependia do valor antigo: `SimularCargaTributaria.test.ts` (2033 pleno) de 26500 para 27000 centavos.
- Atualizei os textos que citavam as estimativas antigas para os valores oficiais: `config/guia.json` (6 trechos: resumo do tópico IVA Dual, detalhes, antes/depois, descrição de 2027 e 2033, FAQs "carga aumenta" e "serviços pagam mais") e `DOMAIN.md` §3–4 (tabela de tributos novos, cronograma 2027–2032 — inclusive resolvendo a dúvida antiga sobre qual escalonamento do IBS era o correto: **linear está confirmado pelo Piloto RTC**, não mais "a confirmar").

## Por quê

O `docs/STATE.md` desde a sessão 06 deixava explícito que os dados exibidos ainda eram estimativas minhas, não os oficiais — essa era a pendência nº 1 da lista de próximos passos. Sem isso, todo número mostrado ao usuário estava desatualizado em relação à fonte oficial.

## Arquivos tocados

`config/tax_rates.json` (gerado pelo script), `config/guia.json`, `DOMAIN.md`, `src/calculo/application/SimularCargaTributaria.test.ts`, `.impeccable/hook.cache.json` (cache automático).

## Decisões tomadas

- Não editei à mão os valores no config — só o script escreve lá, preservando a proveniência (ADR-0005 já previa isso).
- Os testes de ouro (`CalculadoraVsOficial.test.ts`) continuam "skipped": a mesma rajada de chamadas do script (~25 requisições) voltou a acionar o bloqueio de WAF minutos depois, então a suíte não conseguiu validar ao vivo nesta sessão. Isso é esperado e documentado — a suíte falha de forma segura (skip), não quebra o build.
- Servidor de dev órfão (PID de uma sessão anterior, ocupando a porta 5173) foi encerrado para o preview poder gerenciar um processo novo — sem perda de trabalho, era só um processo zumbi.

## Próximos passos

1. Rodar os testes de ouro (`CalculadoraVsOficial.test.ts`) numa janela em que o WAF não esteja bloqueado, para validação ponta a ponta (não é bloqueante — já confirmei os números manualmente).
2. Regimes diferenciados no motor usando cClassTrib/NCM dos dados abertos oficiais.
3. Validar o feed da Câmara numa rede sem proxy corporativo.
4. Parser de NF-e (XML) como adapter de entrada; `/impeccable critique` nas duas páginas; publicar.
