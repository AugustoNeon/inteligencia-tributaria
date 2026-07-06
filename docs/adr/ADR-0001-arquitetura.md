# ADR-0001 — Arquitetura base: Hexagonal + DDD, sem banco no MVP

- **Status:** Aceito
- **Data:** Sessão 0 (fundação)
- **Supersede:** —

## Contexto

Projeto de portfólio (objetivo: emprego/estágio) que também pode evoluir para produto real. Domínio tributário brasileiro é genuinamente complexo e volátil: em 2026 a Receita Federal e o CGIBS publicam notas técnicas e ajustam layouts com frequência, e as alíquotas definitivas ainda dependem de resoluções. O MVP foca no núcleo de cálculo/simulação, mas precisa estar arquitetado para crescer (integração com ERPs, persistência, ML, multi-tenant) sem reescrita.

Restrições e preferências do autor:
- Não quer lidar com banco de dados agora, especialmente por envolver dados fiscais sensíveis reais.
- Quer aprender padrões novos (hexagonal, DDD) com risco controlado ("equilíbrio").
- Já tem experiência prévia com CQRS.

## Decisão

Adotar **Arquitetura Hexagonal (Ports & Adapters)** combinada com **DDD (bounded contexts)** e **CQRS-lite**. **Não usar banco de dados no MVP** — o sistema é stateless.

### Hexagonal (Ports & Adapters)
- O **núcleo de domínio** (regras de cálculo tributário) é puro: não conhece framework web, não conhece formato de arquivo, não conhece banco.
- Integrações externas instáveis (parsing de NF-e, fontes oficiais para a IA, futura persistência, futuros ERPs) ficam em **adapters** atrás de **portas** (interfaces).
- Motivo direto: quando o layout de uma nota técnica mudar (o que acontece o tempo todo em 2026), troca-se o adapter, não o núcleo.

### DDD com bounded contexts
Separar desde o início: `Cálculo/Simulação`, `Classificação Fiscal`, `Conteúdo/FAQ`, `Atualizações`. Estrutura de pastas nasce organizada; evita monólito ilegível conforme cresce.

### CQRS-lite
Separar o lado de escrita (validação de conformidade, processamento de notas, execução de simulação) do lado de leitura (dashboards, relatórios). Reaproveita experiência prévia do autor; risco baixo.

### Sem banco de dados no MVP
- **Regras fiscais** → `config/tax_rates.json` versionado no Git. Cada mudança de alíquota é um commit com data e fonte legal. Mais auditável que linha de banco para dado que é igual para todos os usuários.
- **Dados do usuário** (nota fiscal) → processados em memória e descartados. Nunca persistidos.
- A **porta de persistência** existe na arquitetura, implementada por um **adapter in-memory**. Trocar por Postgres depois não toca o núcleo.

## Alternativas consideradas e descartadas

1. **Monólito tradicional em camadas (controller → service → repository), com banco desde o início.**
   Descartado: obriga a lidar com persistência de dado fiscal sensível agora (LGPD, segurança) sem necessidade real no MVP; acopla domínio à infraestrutura; menos interessante como demonstração arquitetural.

2. **Microserviços + Kubernetes (nível "plataforma SaaS").**
   Descartado: over-engineering para portfólio júnior-pleno. Recrutador não roda cluster; avalia código e decisões. Infra pesada sem produto sólido sinaliza over-engineering, não senioridade.

3. **Event Sourcing desde o MVP.**
   Descartado *por ora*: é a peça de maior risco de aprender do zero e implementar errado é pior que não ter. Fica como evolução futura natural para a trilha de auditoria fiscal (reconstruir "o que a empresa sabia e quando"). Documentado, não implementado.

4. **Banco com Row-Level Security (Postgres/Supabase) para dados do usuário.**
   Descartado no MVP: válido, mas "privacy by design via ausência de persistência" é resposta mais forte e mais simples agora. Entra quando o produto precisar de histórico/multiempresa.

## Consequências

**Positivas**
- Núcleo testável isoladamente (cálculo por ano do cronograma sem subir web nem banco).
- Privacy by design: sem armazenar dado fiscal de terceiros.
- Deploy trivial (sem infraestrutura de dados).
- Evoluções (persistência, ERP, ML) encaixam como novos adapters sem reescrever o domínio.
- Dois padrões novos aprendidos (hexagonal, DDD) sem risco de infraestrutura.

**Negativas / trade-offs**
- Overhead inicial de estrutura (portas/adapters, separação de contextos) para um app ainda pequeno — aceito conscientemente pelo valor didático e de evolução.
- Sem histórico de simulações no MVP (usuário não vê simulações passadas). Aceito: é feature futura, não requisito do MVP.

## Como reverter / evoluir

Qualquer mudança que introduza banco, microserviços ou event sourcing exige um **novo ADR** que referencie e supersede (ou complemente) este. Não alterar este arquivo após aceito.
