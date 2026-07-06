import { METADADOS_CONFIG } from './simulacao';
import { Simulador } from './componentes/Simulador';

export function App() {
  return (
    <>
      <header className="cabecalho">
        <span className="cabecalho__marca">Inteligência Tributária</span>
        <span className="cabecalho__dados">
          Dados de {formatarData(METADADOS_CONFIG.atualizadoEm)} · {METADADOS_CONFIG.baseLegal.join(' · ')}
        </span>
      </header>

      <main className="conteudo">
        <section className="abertura">
          <h1 className="abertura__titulo">O que a reforma tributária muda para você?</h1>
          <p className="abertura__descricao">
            Informe o valor de uma venda e veja quanto ela paga de tributo em cada ano da transição
            (2026–2033) — com cada número explicado em linguagem simples, sem juridiquês.
          </p>
        </section>

        <Simulador />
      </main>

      <footer className="rodape">
        <div className="rodape__conteudo">
          <p className="rodape__aviso">
            Esta simulação é educativa e não substitui a orientação de um contador ou advogado
            tributarista. Alíquotas marcadas como estimativa ainda dependem de resolução do Senado
            Federal e do CGIBS.
          </p>
          <p className="rodape__fontes">
            Base legal: {METADADOS_CONFIG.baseLegal.join(', ')}. Fontes oficiais:{' '}
            <a href="https://www.gov.br/fazenda" rel="noreferrer">
              Ministério da Fazenda
            </a>{' '}
            e{' '}
            <a href="https://www.gov.br/receitafederal" rel="noreferrer">
              Receita Federal
            </a>
            . O cálculo usa o modelo simplificado v0 (sem créditos, regimes especiais ou Imposto
            Seletivo) — os pressupostos completos estão documentados no projeto.
          </p>
        </div>
      </footer>
    </>
  );
}

function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}
