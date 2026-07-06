<!-- SEED: re-run /impeccable document (scan mode) once there's real code, to capture actual rendered tokens and components in place of this seed. -->

---
name: Inteligência Tributária
description: Análise, simulação e monitoramento da reforma tributária brasileira, traduzidos para qualquer pessoa entender.
colors:
  terracota: "oklch(0.56 0.15 38)"
  branco: "oklch(1.000 0.000 0)"
  superficie-quente: "oklch(0.97 0.006 40)"
  tinta-carvao: "oklch(0.22 0.015 40)"
  neutro-suave: "oklch(0.53 0.01 40)"
  petroleo-profundo: "oklch(0.30 0.10 200)"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2rem, 5vw, 3.5rem)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.01em"
  numeric:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "normal"
---

# Design System: Inteligência Tributária

## 1. Overview

**Creative North Star: "O Escritório Contábil de Confiança"**

Uma mesa de trabalho de um contador experiente: papel timbrado, luz quente de mesa sobre números precisos, autoridade calma — nunca a friez­a burocrática de um portal de governo, nem o brilho genérico de um dashboard fintech. O sistema existe para traduzir uma reforma tributária em transição constante para qualquer pessoa, do leigo ao especialista, sem nunca soar condescendente nem confuso.

O sistema rejeita explicitamente: portais de governo datados (azul institucional genérico, tabelas densas sem hierarquia, PDFs disfarçados de página web) e clichês de dashboard fintech (gradiente roxo-azul, cards idênticos, métrica-grande-com-gradiente). A cor é usada com moderação (estratégia *Restrained*): o terracota aparece onde realmente importa — ações primárias, links, destaque de mudança — e o resto da tela é neutro e silencioso para que o dado e a explicação se destaquem.

**Key Characteristics:**
- Fundo branco puro; o clima vem da cor de marca e da tipografia, nunca de um bege/creme de fundo
- Um único acento terracota queimado usado com raridade e intenção
- Serifada com peso editorial nos títulos (autoridade), sans humanista no corpo (clareza didática)
- Números tributários sempre em fonte tabular monoespaçada — nunca misturados ao corpo de texto
- Movimento discreto: feedback de interação, nunca coreografia de entrada

## 2. Colors

Paleta *Restrained*: neutros quase silenciosos com um único acento terracota queimado usado com raridade, mais um segundo tom (petróleo profundo) reservado só para sinalizar mudança/atualização — nunca para decoração.

### Primary
- **Terracota Queimado** (oklch(0.56 0.15 38)): ações primárias (botões, links, CTA de simulação). Texto sobre este fundo é sempre branco/quase-branco — nunca escuro.

### Secondary
- **Petróleo Profundo** (oklch(0.30 0.10 200)): reservado exclusivamente para o que mudou na legislação — badges de "atualizado", alertas de prazo, marcadores de novidade. Nunca decorativo; sempre significa "isto mudou ou precisa de atenção".

### Neutral
- **Branco** (oklch(1.000 0.000 0)): fundo padrão de toda a interface. Puro, sem matiz de aquecimento — o calor do produto vive na cor de marca e na tipografia, não no fundo.
- **Superfície Quente** (oklch(0.97 0.006 40)): cards, painéis, seções alternadas — um leve passo do branco em direção à tinta, mesma família de matiz do terracota.
- **Tinta Carvão** (oklch(0.22 0.015 40)): cor do texto de corpo. Contraste ≥7:1 contra o branco.
- **Neutro Suave** (oklch(0.53 0.01 40)): texto secundário, legendas, metadados (datas de atualização, fontes). Contraste ≥3.5:1 contra o branco.

### Named Rules
**A Regra da Raridade.** O terracota aparece em no máximo ~10% de qualquer tela. Se mais de um elemento por seção usa a cor primária, algo está decorativo demais — volte para neutro.

**A Regra do Petróleo Significa Mudança.** Petróleo profundo nunca é usado como enfeite ou variação estética do terracota — ele é reservado, sem exceção, para comunicar que algo na legislação mudou ou requer atenção.

## 3. Typography

**Display Font:** Fraunces (fallback Georgia, serif)
**Body Font:** Source Sans 3 (fallback system-ui, sans-serif)
**Numeric/Tabular Font:** JetBrains Mono (fallback ui-monospace, monospace)

**Character:** Fraunces nos títulos traz a gravidade editorial de um relatório anual bem diagramado — autoridade sem frieza. Source Sans 3 no corpo garante que qualquer leigo consiga ler uma explicação tributária sem esforço. JetBrains Mono isola valores e simulações numéricas do texto corrido, para que nenhum número tributário se confunda com a prosa ao redor.

### Hierarchy
- **Display** (500, `clamp(2rem, 5vw, 3.5rem)`, 1.05): títulos de página e headline de simulação de impacto.
- **Headline** (500, 1.75rem, 1.15): título de seção (ex: "O que muda para você").
- **Title** (600, 1.25rem, 1.3): título de cartão/painel individual.
- **Body** (400, 1rem, 1.6): texto explicativo e didático. Máximo 70ch de largura de linha.
- **Label** (600, 0.8125rem, 1.3, tracking 0.01em): rótulos de formulário, tags de categoria — não usado como "eyebrow" decorativo acima de toda seção.
- **Numeric** (500, 1rem tabular, 1.4): qualquer valor monetário, alíquota ou simulação — sempre em JetBrains Mono com `font-variant-numeric: tabular-nums`.

### Named Rules
**A Regra do Número Isolado.** Nenhum valor tributário (R$, %, alíquota) aparece na fonte de corpo. Todo número financeiro muda para a fonte tabular — o leitor deve reconhecer um dado real à primeira vista, sem ler a frase inteira.

## 4. Elevation

Sistema majoritariamente plano: a hierarquia entre fundo, superfície e conteúdo vem da variação tonal (branco → superfície quente → tinta), não de sombra. Sombra aparece apenas em elementos que literalmente flutuam sobre o conteúdo — modais, dropdowns, toasts de atualização — nunca em cards de repouso.

### Shadow Vocabulary
- **flutuante** (`box-shadow: 0 8px 30px oklch(0.22 0.015 40 / 0.12)`): modais, painéis de dropdown, popovers.
- **elevação-toast** (`box-shadow: 0 4px 16px oklch(0.22 0.015 40 / 0.16)`): notificações de atualização legislativa.

### Named Rules
**A Regra do Plano em Repouso.** Nenhuma superfície tem sombra por padrão. Sombra só aparece como resposta a um estado de sobreposição real (o elemento está literalmente por cima de outro conteúdo).

## 6. Do's and Don'ts

### Do:
- **Do** usar branco puro (oklch(1.000 0.000 0)) como fundo padrão — o calor do produto vem do terracota e da tipografia, não de um bege/creme de fundo.
- **Do** isolar todo número tributário em fonte monoespaçada tabular (JetBrains Mono), separado visualmente do texto corrido.
- **Do** acompanhar toda regra ou dado tributário com uma explicação em linguagem simples ao lado — nunca só o número ou o texto de lei cru.
- **Do** marcar toda mudança de legislação com data visível e o tom petróleo profundo — nunca apresentar informação tributária como estática ou definitiva.
- **Do** manter transições restritas a feedback de interação (hover, foco, mudança de estado) — nada de coreografia de entrada tipo landing page.

### Don't:
- **Don't** usar visual de portal de governo datado: azul institucional genérico, tabelas densas sem hierarquia, PDF disfarçado de página web.
- **Don't** usar clichês de dashboard fintech: gradiente roxo-azul, cards idênticos em grade, o template "métrica grande + gradiente".
- **Don't** usar bege/creme/sand como fundo padrão só para parecer "acolhedor" — isso é o reflexo genérico de IA de 2026, não a identidade deste produto.
- **Don't** usar `border-left`/`border-right` colorido como faixa decorativa em cards ou alertas.
- **Don't** usar gradiente em texto (`background-clip: text`) — ênfase vem de peso ou tamanho, nunca de gradiente decorativo.
- **Don't** colocar um "eyebrow" pequeno em caixa alta acima de toda seção — não é a voz deste produto.
- **Don't** usar jargão jurídico-tributário sem tradução ao lado — o público leigo é o padrão, não a exceção.
