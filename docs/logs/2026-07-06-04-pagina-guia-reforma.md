# 2026-07-06-04 — Página "Guia da reforma": conteúdo curado, feed oficial e espaço da IA

## O que mudou

- **ADR-0004**: guia/FAQ curados e versionados em `config/guia.json` + feed de movimentações oficiais via API de Dados Abertos da Câmara dos Deputados (pública, CORS, sem chave), consultada direto do navegador com cache em sessionStorage (30 min) e fallback nos marcos curados.
- **Novo contexto `conteudo`**: `config/guia.json` (8 tópicos com antes/depois, linha do tempo do cronograma, base legal por item; 8 FAQs com fonte; 5 marcos legais) + `src/conteudo/index.ts` (tipos e busca normalizada sem acentos).
- **Novo contexto `atualizacoes`** (hexagonal): modelo `AtualizacaoOficial`, port `FonteDeAtualizacoes`, serviço puro `filtrarAtualizacoes` (tipo + busca), caso de uso `BuscarAtualizacoesRecentes`, adapter `FonteCamaraDeputados` com camada anticorrupção (`converterProposicoes` descarta itens malformados sem derrubar a lista). +7 testes (total 21).
- **Página do guia** (`#/guia`): busca + chips de categoria (filtram tópicos e FAQ, FAQ abre automaticamente ao filtrar); tópicos com painéis "Como é hoje × como fica" e "Como muda ano a ano"; seção "Documentos e movimentações oficiais" (marcos curados + feed vivo com filtro por tipo, badge petróleo "novo", horário da consulta e botão atualizar); FAQ em `<details>`; **espaço reservado da IA** (mock desabilitado, sem funcionalidade — MVP-3).
- **Navegação por hash** (`#/` simulador, `#/guia` guia) sem dependência nova; links cruzados entre as páginas; título do documento por página.

## Por quê

Pedido do usuário + MVP-2 do PROJECT.md (FAQ curado) e reserva do MVP-3 (IA). O guia também serve de âncora anti-alucinação para as próprias IAs do projeto (aponta para DOMAIN.md/fontes oficiais).

## Verificação

21 testes + typecheck + build (59 kB gzip) passando; detector impeccable zero findings; testado no navegador: busca ("cashback" → 1 tópico + 1 FAQ), filtros de categoria, antes/depois, linha do tempo, link cruzado, mobile 375px sem overflow. **Rede desta máquina bloqueia dadosabertos.camara.leg.br (proxy corporativo, 403 + TLS interceptado)** — o caminho de erro foi validado ao vivo (fallback + retry funcionando); o caminho feliz do adapter está coberto por teste unitário com fixture no formato documentado da API. Validar o feed numa rede aberta.

## Arquivos tocados

`docs/adr/ADR-0004-guia-e-feed-oficial.md`; `config/guia.json`; `src/conteudo/index.ts`; `src/atualizacoes/**` (domain/application/infrastructure + teste); `src/apresentacao/App.tsx` (nav + hash routing), `paginas/{PaginaSimulador,PaginaGuia}.tsx`, `componentes/guia/{TopicoDoGuia,MovimentacoesOficiais,PerguntasFrequentes,EspacoIA}.tsx`, `styles/app.css`.

## Decisões tomadas

- ADR-0004 (fonte oficial via API pública no cliente; conteúdo curado nunca gerado por IA em runtime; IA só como espaço reservado).
- Hash routing artesanal em vez de react-router (2 páginas; revisitar se crescer).

## Próximos passos

1. Validar o feed da Câmara numa rede sem proxy corporativo.
2. Regimes diferenciados no motor de cálculo; parser de NF-e.
3. `/impeccable critique` nas duas páginas antes de publicar.
