# DOMAIN.md — Regras do Domínio Tributário

> Fonte de verdade conceitual sobre a reforma tributária brasileira para este projeto. Qualquer agente de IA deve ler este arquivo antes de tocar em código que envolva cálculo, alíquotas, cronograma ou terminologia fiscal. Objetivo: **zero alucinação sobre regras fiscais.**
>
> ⚠️ **Alíquotas aqui são estimativas/referências.** As alíquotas definitivas dependem de Resolução do Senado e do CGIBS e podem mudar. Nenhum valor neste arquivo deve ser tratado como definitivo sem checagem na fonte oficial. Base legal: LC 214/2025, LC 227/2026, EC 132/2023.

## 1. Glossário essencial

| Termo | Significado |
|-------|-------------|
| **IVA Dual** | Modelo adotado no Brasil: dois impostos sobre valor agregado operando em paralelo (CBS federal + IBS estadual/municipal). |
| **CBS** | Contribuição sobre Bens e Serviços. **Federal.** Substitui PIS, Cofins e (parte do) IPI. |
| **IBS** | Imposto sobre Bens e Serviços. **Estadual + Municipal.** Substitui ICMS e ISS. |
| **IS** | Imposto Seletivo. Incide sobre itens específicos (combustíveis fósseis, bebidas açucaradas, cigarros etc.). **NÃO compõe a alíquota de referência.** Substitui parcialmente o IPI. |
| **Não cumulatividade** | O imposto incide só sobre o valor agregado em cada etapa; crédito recuperável ao longo de toda a cadeia. Elimina o "imposto sobre imposto" (efeito cascata). |
| **Split payment** | Recolhimento do tributo no momento do pagamento da transação (Pix, cartão, boleto), não no mês seguinte. Retira capital de giro temporário da empresa. |
| **Cashback tributário** | Devolução de parte de CBS/IBS a famílias do CadÚnico com renda per capita até meio salário mínimo. |
| **Cesta básica nacional** | Conjunto de produtos com alíquota zero (Anexo I da LC 214/2025). |
| **CST-IBS/CBS** | Código de Situação Tributária: define o tratamento tributário da operação. |
| **cClassTrib** | Código que classifica cada item (tributação integral, alíquota reduzida, isenção, imunidade, diferimento, regime especial). |
| **Alíquota de referência** | Percentual base fixado para manter a neutralidade da arrecadação. Estados/municípios podem ajustar a sua. |

## 2. Tributos ANTIGOS (sistema atual, em extinção)

| Tributo | Esfera | Substituído por | Deixa de existir |
|---------|--------|-----------------|------------------|
| PIS | Federal | CBS | 2027 |
| Cofins | Federal | CBS | 2027 |
| IPI | Federal | IS (parcial) + zerado | 2027 (alíquota → 0, salvo Zona Franca de Manaus) |
| ICMS | Estadual | IBS | 2033 (redução gradual 2029–2032) |
| ISS | Municipal | IBS | 2033 (redução gradual 2029–2032) |

## 3. Tributos NOVOS

| Tributo | Esfera | Alíquota de referência (oficial, Piloto RTC) | Vigência plena |
|---------|--------|-----------------------------------------------|----------------|
| CBS | Federal | 8,4% (2027–2028) → 8,5% (2029+) | 2027 (reduzida) / 2029 (plena) |
| IBS | Estadual + Municipal | 18,5% | 2033 (progressivo 2029–2032) |
| IS | Federal | Variável por item | 2027 |

**Alíquota total de referência do IVA Dual (CBS + IBS): 27%** — valor oficial confirmado via Piloto RTC (banco V0038, 2026-06-26); sincronizado em `config/tax_rates.json` via `npm run atualizar-aliquotas`.

## 4. Cronograma de transição (o coração do motor de simulação)

Este cronograma é a lógica central do cálculo. Cada ano tem um estado tributário diferente.

- **2026 — Ano de teste.** CBS a 0,9% + IBS a 0,1% (total 1%). Valor recolhido é compensável com PIS/Cofins e outros tributos federais. **Sem impacto real de carga.** Sistema atual (PIS/Cofins/ICMS/ISS/IPI) continua vigente e sendo recolhido normalmente ("dupla conformidade").
- **2027 — CBS cheia (com redução transitória).** PIS e Cofins **extintos**. CBS entra em 8,4% (0,1 ponto abaixo da referência plena, redução válida até 2028). IPI zerado (salvo Zona Franca de Manaus). IS instituído. IBS permanece simbólico em 0,1%.
- **2028 — CBS ainda a 8,4% + IBS ainda simbólico.** IBS segue em 0,1%. Avaliação de impacto na arrecadação.
- **2029 a 2032 — Transição do IBS.** CBS sobe para a referência plena de 8,5%. ICMS e ISS reduzidos em **10% ao ano** (90/80/70/60% da alíquota original); IBS sobe para compensar, em escalonamento **linear** sobre 18,5% (10/20/30/40% do pleno em 2029–2032) — **confirmado pelo Piloto RTC** e já adotado em `config/tax_rates.json`.
- **2033 — Sistema consolidado.** ICMS, ISS, PIS, Cofins extintos. Opera 100% em CBS + IBS.
- **2029–2078 — Transição federativa** (paralela): mudança gradual, em ~50 anos, da cobrança do local de produção (origem) para o de consumo (destino). Relevante para versões futuras, não para o cálculo de carga do MVP.

## 5. Alíquotas reduzidas / regimes diferenciados (relevante para cálculo correto)

- **Cesta básica nacional**: alíquota **zero** (Anexo I da LC 214/2025).
- **Redução de 60%**: setores específicos (saúde, educação, transporte público urbano isento etc. — verificar Anexo por CNAE/NCM).
- **Redução de 30%**: profissionais liberais de profissão regulamentada.
- **Pequenos produtores rurais**: isentos de IBS/CBS, sem que o comprador perca direito a crédito.
- **Simples Nacional / MEI**: regime próprio; tiveram até setembro/2026 para optar entre continuar no regime favorecido ou migrar em 2027.

⚠️ O enquadramento real depende do **NCM** (produto) ou **código de serviço** efetivo. Nunca assumir enquadramento sem o código correto.

**Estado no motor (v0.3):** os percentuais de redução vêm do catálogo oficial de classificações tributárias (**cClassTrib**) do Piloto RTC, versionados em `config/regimes_tributarios.json` (seleção curada de 8 categorias comuns; o catálogo oficial tem 161). O usuário escolhe a categoria no simulador e a redução incide **apenas sobre CBS/IBS** — o sistema antigo (ICMS/ISS/PIS-COFINS) mantém alíquotas modais, então o efeito pleno das reduções só aparece de 2033 em diante (sistema puro). A redução **não** se aplica em 2026 (novos tributos são neutros/compensáveis — invariante 6.4). Pequeno produtor rural e Simples/MEI ainda não modelados.

## 6. Regras invariantes (constraints que o código NUNCA deve violar)

1. Alíquota nunca é negativa.
2. Períodos de vigência de uma mesma alíquota não se sobrepõem.
3. Um tributo extinto não pode ser aplicado a operação com data posterior à sua extinção.
4. No ano de teste (2026), a carga real dos novos tributos é neutra (compensável) — o motor não deve somar 1% como custo adicional real em 2026.
5. IS não entra na alíquota de referência; é calculado à parte, só para itens específicos.
6. Toda simulação deve declarar explicitamente o **ano de referência** e os **pressupostos** usados.

## 7. Estado da implementação (v0 — o que o código já faz e o que ainda não)

O serviço `CalculadoraCargaTributaria` (`src/calculo/domain/services/`) implementa: filtragem de tributos por tipo de operação (`mercadoria`/`servico`), valor bruto = valor × alíquota (centavos inteiros), compensação de 2026 (CBS/IBS abatem PIS/COFINS, piso zero — respeitando a invariante 4), total e alíquota efetiva, propagação da flag `estimativa`.

**Simplificações conhecidas da v0 (dívida de domínio, não bug):** cálculo "por fora" (ICMS real é "por dentro"); sem créditos de não cumulatividade; sem Imposto Seletivo; ICMS/ISS com alíquotas modais únicas (18%/3%); IPI ignorado. Cada refinamento é um passo do roadmap.

**Já implementado na v0.3:** regimes diferenciados da seção 5 (cesta básica zero, reduções de 60%/30%) via catálogo oficial cClassTrib, incidindo sobre CBS/IBS. Ainda de fora: reduções sobre o sistema antigo, Simples/MEI, produtor rural.

**Já implementado na v0.4 — IBS por localidade:** o simulador aceita UF/capital (catálogo sincronizado dos dados abertos oficiais em `config/ibs_locais.json`, soma parte estadual + municipal), fallback para municípios fora do catálogo (parte estadual + referência municipal, marcado estimativa) e **alíquota plena manual** informada pelo usuário (nunca tratada como dado oficial; anos de transição seguem o escalonamento de referência derivado do config). Anos com IBS **fixado em lei** (2026–2028, 0,1% nacional, `estimativa: false`) nunca são ajustados por localidade — vale a invariante 6.4.

## 8. Fontes oficiais (para grounding da IA e atualização do config)

- Ministério da Fazenda — gov.br/fazenda
- Receita Federal — gov.br/receitafederal (reforma do consumo)
- Comitê Gestor do IBS (CGIBS)
- Senado / Câmara dos Deputados (tramitação e resoluções)
- Legislação: LC 214/2025, LC 227/2026, EC 132/2023

> Ao atualizar `config/tax_rates.json`, sempre registrar a fonte legal do valor no próprio arquivo e no commit.
