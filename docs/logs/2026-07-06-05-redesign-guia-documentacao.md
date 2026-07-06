# 2026-07-06-05 — Redesign do guia (documentação densa) + GitHub remoto

## O que mudou

- **GitHub configurado**: remote `origin` = `https://github.com/AugustoNeon/inteligencia-tributaria.git`, branch `main` com push. **Instrução permanente do usuário (salva na memória do agente): commits frequentes + push sem perguntar; e sempre mostrar o link http://localhost:5173 quando o dev server estiver rodando.**
- **Layout de documentação** (feedback: usar a tela toda, menos margem): container global de 96rem; guia com grid índice-lateral-fixo (13rem) + corpo largo; tópicos em duas colunas (prosa longa à esquerda, aside à direita com citação da lei + base legal). Em 1600px, a página usa ~89% da largura. O simulador continua numa coluna focada de 62rem (ferramenta ≠ documentação).
- **Conteúdo denso** (guia.json v0.2.0): cada tópico ganhou `detalhes` (2–3 parágrafos de aprofundamento) e `naLetraDaLei` — citação do dispositivo com flag `sintese` (false = pretende reproduzir o texto oficial; true = paráfrase fiel sinalizada como "Síntese do dispositivo"). Verbatim usados: CF art. 156-A caput, CF art. 153 VIII, EC 132 art. 8º (cesta básica).
- **Nova seção "A reforma ano a ano"**: abas 2026–2033 (tablist acessível, navegação por setas), cada ano com narrativa curada (`anoAAno` no guia.json), bullets "o que muda", avisos, e **tabela de tributos/alíquotas vigentes lida do mesmo `config/tax_rates.json` do simulador** (via `cronogramaDoAno()` exportado de simulacao.ts) — uma fonte só, sem duplicação.
- Removidos do tópico: os `<details>` de antes/depois (agora sempre visível) e a `linhaDoTempo` embutida (substituída pela seção de abas; campo removido do JSON e dos tipos).
- Feed da Câmara intocado (usuário pediu para deixar para depois).

## Verificação

21 testes + typecheck + build (65 kB gzip) passando; detector impeccable zero findings; navegador: abas trocando conteúdo e alíquotas correta por ano (2029: CBS 8,8% / IBS 1,77% / ICMS 16,2% / ISS 2,7%), índice lateral rolando até as seções, mobile 375px sem overflow (lateral oculta, tópico em 1 coluna).

## Arquivos tocados

`config/guia.json` (reescrito), `src/conteudo/index.ts` (tipos), `src/apresentacao/simulacao.ts` (+`cronogramaDoAno`), `componentes/guia/{TopicoDoGuia,AnoAAno}.tsx`, `paginas/{PaginaGuia,PaginaSimulador}.tsx`, anchors em `{MovimentacoesOficiais,PerguntasFrequentes,EspacoIA}.tsx`, `styles/{app,tokens}.css`.

## Decisões tomadas

- Citações legais sempre com flag de fidelidade (`sintese`) e aviso "confira o texto vigente no link oficial" — coerente com o zero-alucinação do DOMAIN.md.
- Alíquotas do "ano a ano" nunca duplicadas no conteúdo curado: vêm do config do motor.

## Próximos passos

1. Validar o feed da Câmara numa rede aberta (pendência mantida).
2. Regimes diferenciados no motor; parser de NF-e.
3. `/impeccable critique` nas duas páginas.
