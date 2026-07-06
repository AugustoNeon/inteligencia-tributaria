# PROJECT.md — Inteligência Tributária

> Visão de produto e negócio. Complementa `PRODUCT.md` (identidade de design, gerado pelo Impeccable) e `DOMAIN.md` (regras do domínio tributário). Não sobrescreve nenhum dos dois.

## O que é

Ferramenta web que responde a uma pergunta central:

> **"Quanto minha empresa vai pagar de imposto a mais (ou a menos) quando a reforma tributária entrar em vigor cheia, e onde estão os riscos de erro?"**

Não é um portal de notícias, não é um blog, não é um ERP. É um **motor de cálculo/simulação** com uma camada de explicação didática por cima.

## Escopo do MVP (o que estamos construindo AGORA)

Três componentes, com dependências claras entre si:

1. **Motor de cálculo/simulação** (núcleo, prioridade máxima)
   - Entrada: dados de operações (upload de XML de NF-e ou entrada manual simplificada)
   - Processamento: cálculo da carga tributária no sistema atual vs. no sistema novo (CBS/IBS), para diferentes anos do cronograma de transição
   - Saída: comparação por item e agregada — diferença em % e em R$
   - **Determinístico. Sem IA. É matemática e regra de negócio.**

2. **FAQ / Explicações da reforma** (conteúdo estático curado)
   - Base de conhecimento estruturada (perguntas frequentes + glossário)
   - **Não é gerado por IA em tempo real.** É conteúdo versionado, revisado por humano.

3. **IA de atualizações recentes** (o componente mais delicado)
   - Responde perguntas sobre mudanças recentes na reforma
   - **Grounding forçado**: só responde com base em busca web/fonte oficial, nunca de memória
   - Toda resposta cita a fonte e exibe disclaimer

## Fora do escopo do MVP (evoluções futuras — documentadas, não construídas)

- Persistência em banco de dados (histórico de simulações, multiempresa)
- Integração via API com ERPs (Totvs, SAP, Bling, Omie)
- Multi-tenant / white-label para contadores
- ML preditivo de risco de autuação
- Benchmarking setorial
- Event Sourcing para trilha de auditoria fiscal

Cada item acima tem um lugar previsto na arquitetura (ver `docs/adr/ADR-0001-arquitetura.md`), mas **não é implementado no MVP**.

## Decisão-chave: SEM banco de dados no MVP

O MVP é **stateless por design**:
- As **regras fiscais** (alíquotas, cronograma) são configuração versionada em `config/tax_rates.json`, não dado de banco.
- Os **dados do usuário** (a nota fiscal) são processados em memória e descartados — nunca persistidos.

Isso é uma escolha arquitetural deliberada, não um atalho. Vantagens:
- **Privacy by design**: o sistema não armazena CNPJ, valores ou dados fiscais de terceiros. Ausência de superfície de ataque, não mitigação dela.
- Simplicidade: sem infraestrutura de banco, sem LGPD sobre dados persistidos, deploy trivial.
- A porta de persistência existe na arquitetura hexagonal como um adapter *in-memory*; trocar por um adapter real (Postgres) depois não toca o núcleo.

## Usuários

Qualquer pessoa/empresa afetada pela reforma. Na prática, dois níveis na mesma tela (princípio "um público, dois níveis"):
- **Leigo** (dono de PME, MEI, curioso): quer o número e a explicação simples.
- **Especialista** (contador, gestor fiscal): quer o detalhamento por item, a fonte legal, os pressupostos do cálculo.

## Princípios de produto (herdados do `/impeccable init`)

1. Traduza antes de mostrar — todo dado tributário vem com explicação ao lado.
2. Confiança pela clareza, não pela formalidade.
3. Simulação como conversa, não formulário.
4. Mudança é o produto — o que mudou e quando é sempre visível.
5. Um público, dois níveis — mesma tela serve leigo e especialista.

## Risco crítico do domínio (não negociável)

Este é conteúdo **fiscal/legal**. Resposta errada → dano real ao usuário (decisão de negócio equivocada). Duas mitigações obrigatórias em TODA saída do sistema:

1. **Grounding**: cálculos vêm de `config/tax_rates.json` (fonte rastreável); IA só responde de busca/fonte oficial. Nunca "de memória".
2. **Disclaimer visível**: toda saída deixa claro que não substitui contador/advogado tributário, e mostra a fonte para o usuário verificar.
