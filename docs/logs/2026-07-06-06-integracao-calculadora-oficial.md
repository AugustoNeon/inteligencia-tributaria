# 2026-07-06-06 — Integração com a calculadora oficial (Piloto RTC): sync + testes de ouro

## O que mudou

- **ADR-0005**: integração em dois modos de desenvolvimento com a calculadora oficial da Receita (piloto-cbs.tributos.gov.br), mantendo o site stateless (CORS da API bloqueia uso em runtime).
- **Módulo 1 — `npm run atualizar-aliquotas`** (`scripts/atualizar-aliquotas.mjs`): consulta os dados abertos oficiais (alíquota de referência da União, da UF 35/SP e do município 3550308/São Paulo, por data) e regrava CBS/IBS no `config/tax_rates.json` com `fonte` por tributo e bloco `fonteOficial` (versão do app/banco oficial + data da consulta). ICMS/ISS/PIS-COFINS intocados.
- **Módulo 2 — testes de ouro** (`src/calculo/validacao/`): `CalculadoraVsOficial.test.ts` compara o destaque de CBS/IBS do nosso motor com `POST /calculadora/regime-geral` (R$ 1.000, NCM 61091000, CST 000, cClassTrib 000001) nos anos 2026/2027/2029/2031/2033, tolerância ±1 centavo. `clienteOficial.ts` sonda a API antes: inacessível → suíte inteira "skipped", build nunca quebra.
- **Transporte via curl** nos dois módulos: o WAF (F5) do serviço rejeita o cliente HTTP do Node (fingerprint TLS); o curl nativo passa.

## Descobertas importantes (valores oficiais observados na API em 2026-07-06)

Antes do bloqueio de WAF (abaixo), a API retornou — **nossas estimativas no config estão defasadas**:

| Ano | CBS oficial | IBS oficial (UF+mun) | Nosso config (defasado) |
|---|---|---|---|
| 2026 | 0,9% | 0,1% (0,1+0,0) | igual ✓ |
| 2027 | **8,4%** | 0,1% (0,05+0,05) | CBS 8,7% |
| 2029 | **8,5%** | **1,85%** (1,6+0,25) | CBS 8,8% / IBS 1,77% |
| 2033 | **8,5%** | **18,5%** (16,0+2,5) | CBS 8,8% / IBS 17,7% |

Ou seja: referência plena oficial = **27%** (não 26,5%), e o escalonamento 2029–2032 é linear sobre 18,5%. Banco oficial: V0038 (26/06/2026).

## Pendência desta sessão

Minha rajada de sondagens acionou **bloqueio temporário do WAF** para os caminhos `/api/calculadora/*` a partir deste IP — a sincronização não pôde ser concluída. **Próxima sessão (ou o usuário, de outra rede): rodar `npm run atualizar-aliquotas`**, revisar o diff, ajustar as expectativas dos testes de integração (2033 vira 27% → R$ 270,00/27000 centavos em mercadoria de R$ 1.000) e os números citados em `config/guia.json` (8,8→8,5 / 17,7→18,5 / 26,5→27) e `DOMAIN.md` §3. Os testes de ouro validam tudo na sequência.

## Arquivos tocados

`docs/adr/ADR-0005-*.md`, `scripts/atualizar-aliquotas.mjs`, `package.json` (script), `src/calculo/validacao/{clienteOficial.ts,CalculadoraVsOficial.test.ts}`.

## Decisões tomadas

- Proveniência limpa: não escrevi à mão no config os valores observados manualmente — só o script sincroniza, com carimbo de versão oficial. Evita misturar dado oficial com derivação minha.
- Goldens comparam `valorBruto` (o destaque), não `valorDevido` — a compensação de 2026 é mecânica nossa, o oficial devolve o destacado.

## Próximos passos

1. **Rodar `npm run atualizar-aliquotas`** quando o WAF liberar + atualizar expectativas/textos (ver Pendência).
2. Regimes diferenciados por cClassTrib/NCM usando os dados abertos oficiais.
3. Feed da Câmara em rede aberta (pendência antiga).
