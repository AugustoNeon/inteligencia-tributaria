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

| Tributo | Esfera | Alíquota de referência (estimada) | Vigência plena |
|---------|--------|-----------------------------------|----------------|
| CBS | Federal | ~8,8% | 2027 |
| IBS | Estadual + Municipal | ~17,7% | 2033 (progressivo 2029–2032) |
| IS | Federal | Variável por item | 2027 |

**Alíquota total de referência do IVA Dual (CBS + IBS): ~26,5%** (estimativas de mercado chegam a citar até ~28%).

## 4. Cronograma de transição (o coração do motor de simulação)

Este cronograma é a lógica central do cálculo. Cada ano tem um estado tributário diferente.

- **2026 — Ano de teste.** CBS a 0,9% + IBS a 0,1% (total 1%). Valor recolhido é compensável com PIS/Cofins e outros tributos federais. **Sem impacto real de carga.** Sistema atual (PIS/Cofins/ICMS/ISS/IPI) continua vigente e sendo recolhido normalmente ("dupla conformidade").
- **2027 — CBS cheia.** PIS e Cofins **extintos**. CBS assume alíquota de referência (~8,8%). IPI zerado (salvo Zona Franca de Manaus). IS instituído. IBS permanece simbólico em 0,1%.
- **2028 — CBS cheia + IBS ainda simbólico.** IBS segue em 0,1%. Avaliação de impacto na arrecadação.
- **2029 a 2032 — Transição do IBS.** ICMS e ISS reduzidos em **10% ao ano** (90/80/70/60% da alíquota original); IBS sobe para compensar. ⚠️ As leituras de mercado divergem sobre o escalonamento exato do IBS nesses anos: proporcional linear (10/20/30/40% do pleno — **adotada em `config/tax_rates.json`**, por manter a carga total aproximadamente constante) vs. escalonamento 10/30/50/80. Confirmar contra a regulamentação final antes de uso em produção. CBS já plena.
- **2033 — Sistema consolidado.** ICMS, ISS, PIS, Cofins extintos. Opera 100% em CBS + IBS.
- **2029–2078 — Transição federativa** (paralela): mudança gradual, em ~50 anos, da cobrança do local de produção (origem) para o de consumo (destino). Relevante para versões futuras, não para o cálculo de carga do MVP.

## 5. Alíquotas reduzidas / regimes diferenciados (relevante para cálculo correto)

- **Cesta básica nacional**: alíquota **zero** (Anexo I da LC 214/2025).
- **Redução de 60%**: setores específicos (saúde, educação, transporte público urbano isento etc. — verificar Anexo por CNAE/NCM).
- **Redução de 30%**: profissionais liberais de profissão regulamentada.
- **Pequenos produtores rurais**: isentos de IBS/CBS, sem que o comprador perca direito a crédito.
- **Simples Nacional / MEI**: regime próprio; tiveram até setembro/2026 para optar entre continuar no regime favorecido ou migrar em 2027.

⚠️ O enquadramento real depende do **NCM** (produto) ou **código de serviço** efetivo. Nunca assumir enquadramento sem o código correto.

## 6. Regras invariantes (constraints que o código NUNCA deve violar)

1. Alíquota nunca é negativa.
2. Períodos de vigência de uma mesma alíquota não se sobrepõem.
3. Um tributo extinto não pode ser aplicado a operação com data posterior à sua extinção.
4. No ano de teste (2026), a carga real dos novos tributos é neutra (compensável) — o motor não deve somar 1% como custo adicional real em 2026.
5. IS não entra na alíquota de referência; é calculado à parte, só para itens específicos.
6. Toda simulação deve declarar explicitamente o **ano de referência** e os **pressupostos** usados.

## 7. Estado da implementação (v0 — o que o código já faz e o que ainda não)

O serviço `CalculadoraCargaTributaria` (`src/calculo/domain/services/`) implementa: filtragem de tributos por tipo de operação (`mercadoria`/`servico`), valor bruto = valor × alíquota (centavos inteiros), compensação de 2026 (CBS/IBS abatem PIS/COFINS, piso zero — respeitando a invariante 4), total e alíquota efetiva, propagação da flag `estimativa`.

**Simplificações conhecidas da v0 (dívida de domínio, não bug):** cálculo "por fora" (ICMS real é "por dentro"); sem créditos de não cumulatividade; sem regimes diferenciados da seção 5 (cesta básica, reduções de 60%/30%, Simples); sem Imposto Seletivo; ICMS/ISS com alíquotas modais únicas (18%/3%); IPI ignorado. Cada refinamento é um passo do roadmap.

## 8. Fontes oficiais (para grounding da IA e atualização do config)

- Ministério da Fazenda — gov.br/fazenda
- Receita Federal — gov.br/receitafederal (reforma do consumo)
- Comitê Gestor do IBS (CGIBS)
- Senado / Câmara dos Deputados (tramitação e resoluções)
- Legislação: LC 214/2025, LC 227/2026, EC 132/2023

> Ao atualizar `config/tax_rates.json`, sempre registrar a fonte legal do valor no próprio arquivo e no commit.
