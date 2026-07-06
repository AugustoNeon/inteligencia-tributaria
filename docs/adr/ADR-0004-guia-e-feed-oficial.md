# ADR-0004 — Guia da reforma: conteúdo curado versionado + feed oficial via API pública, sem backend

- **Status:** Aceito
- **Data:** 2026-07-06
- **Complementa:** ADR-0001 (stateless), ADR-0003 (tudo no navegador)

## Contexto

O produto precisa de uma página-guia com as informações essenciais da reforma (para o usuário e para as próprias IAs do projeto consultarem — âncora contra alucinação), uma seção de documentos oficiais que se atualize sozinha, FAQ, e o espaço reservado da futura IA de perguntas (MVP-3). O MVP não tem backend e o grounding é regra não negociável (RULES.md §2).

## Decisão

Dois novos bounded contexts:

- **`conteudo`** — guia e FAQ **curados e versionados** em `config/guia.json` (mesma doutrina do `tax_rates.json`: conteúdo revisado por humano, com fonte legal por item, commit = trilha de auditoria). Nada de conteúdo gerado por IA em runtime (PROJECT.md §MVP-2).
- **`atualizacoes`** — port `FonteDeAtualizacoes` com adapter para a **API de Dados Abertos da Câmara dos Deputados** (`dadosabertos.camara.leg.br`), consultada direto do navegador: API pública, com CORS liberado, JSON, sem chave. Busca proposições indexadas como "reforma tributária" e linka para a página oficial de cada uma. Cache leve em `sessionStorage` (TTL 30 min) + botão de recarga; em falha de rede, a UI degrada para os **marcos legais curados** (Planalto/gov.br), que nunca dependem de rede.

A parte da IA fica **apenas como espaço reservado na UI** — nenhuma chamada de modelo é implementada (chave de API não pode viver no cliente; quando vier, será um serviço com ADR próprio, conforme ADR-0003 já antecipou).

## Alternativas descartadas

- **Scraping/fetch de gov.br ou Planalto no cliente**: sem CORS, quebraria; e scraping é frágil.
- **Backend/pipeline agendado (RAG) já agora**: contraria o MVP stateless sem necessidade — a decisão do CONTEXT.md ("tool use antes de RAG") continua valendo para a futura IA.
- **Empacotar as movimentações como conteúdo estático**: perderia o "atualiza sozinho" pedido; os marcos curados cumprem esse papel apenas como fallback.

## Consequências

- A seção "movimentações recentes" reflete o Congresso em tempo quase real sem custo de infraestrutura.
- Dependência de disponibilidade da API da Câmara — mitigada por cache, estados de erro explícitos e fallback curado.
- A lista vem ordenada por recência de apresentação (a API de lista não expõe data por item sem N+1 requisições; o rótulo do ano supre o filtro de recência na UI).
