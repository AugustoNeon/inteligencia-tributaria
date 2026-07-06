import { useEffect, useState } from 'react';

import { METADADOS_CONFIG } from './simulacao';
import { PaginaGuia } from './paginas/PaginaGuia';
import { PaginaSimulador } from './paginas/PaginaSimulador';

type Pagina = 'simulador' | 'guia';

function paginaDoHash(hash: string): Pagina {
  return hash.startsWith('#/guia') ? 'guia' : 'simulador';
}

function usePagina(): Pagina {
  const [pagina, setPagina] = useState<Pagina>(() => paginaDoHash(window.location.hash));
  useEffect(() => {
    const aoMudar = () => setPagina(paginaDoHash(window.location.hash));
    window.addEventListener('hashchange', aoMudar);
    return () => window.removeEventListener('hashchange', aoMudar);
  }, []);
  return pagina;
}

const TITULOS: Record<Pagina, string> = {
  simulador: 'Inteligência Tributária — simulador da reforma',
  guia: 'Guia da reforma tributária — Inteligência Tributária',
};

export function App() {
  const pagina = usePagina();

  useEffect(() => {
    document.title = TITULOS[pagina];
    window.scrollTo(0, 0);
  }, [pagina]);

  return (
    <>
      <header className="cabecalho">
        <span className="cabecalho__marca">Inteligência Tributária</span>
        <nav className="cabecalho__nav" aria-label="Páginas">
          <a href="#/" aria-current={pagina === 'simulador' ? 'page' : undefined}>
            Simulador
          </a>
          <a href="#/guia" aria-current={pagina === 'guia' ? 'page' : undefined}>
            Guia da reforma
          </a>
        </nav>
        <span className="cabecalho__dados">
          Dados de {formatarData(METADADOS_CONFIG.atualizadoEm)} · {METADADOS_CONFIG.baseLegal.join(' · ')}
        </span>
      </header>

      <main className="conteudo">{pagina === 'guia' ? <PaginaGuia /> : <PaginaSimulador />}</main>

      <footer className="rodape">
        <div className="rodape__conteudo">
          <p className="rodape__aviso">
            Este conteúdo é educativo e não substitui a orientação de um contador ou advogado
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
