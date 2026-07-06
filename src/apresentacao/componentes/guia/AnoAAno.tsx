import { useRef, useState } from 'react';

import { ANOS_DO_GUIA } from '../../../conteudo';
import { formatarAliquota } from '../../formato';
import { cronogramaDoAno } from '../../simulacao';

const ROTULO_INCIDENCIA: Record<string, string> = {
  mercadoria: 'mercadorias',
  servico: 'serviços',
};

/** Abas por ano da transição: narrativa curada + alíquotas vigentes direto do config. */
export function AnoAAno() {
  const [anoAtivo, setAnoAtivo] = useState(ANOS_DO_GUIA[0].ano);
  const referenciasAbas = useRef(new Map<number, HTMLButtonElement>());

  const entrada = ANOS_DO_GUIA.find((a) => a.ano === anoAtivo) ?? ANOS_DO_GUIA[0];
  const cronograma = cronogramaDoAno(entrada.ano);
  const temEstimativa = cronograma.tributos.some((t) => t.estimativa);

  function aoNavegarTeclado(evento: React.KeyboardEvent, indice: number) {
    if (evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft') return;
    evento.preventDefault();
    const passo = evento.key === 'ArrowRight' ? 1 : -1;
    const proximo = ANOS_DO_GUIA[(indice + passo + ANOS_DO_GUIA.length) % ANOS_DO_GUIA.length];
    setAnoAtivo(proximo.ano);
    referenciasAbas.current.get(proximo.ano)?.focus();
  }

  return (
    <section className="guia-secao" id="ano-a-ano" aria-labelledby="titulo-ano-a-ano">
      <h2 id="titulo-ano-a-ano" className="guia-secao__titulo">
        A reforma ano a ano
      </h2>
      <p className="guia-secao__nota">
        O que está documentado para cada ano da transição — narrativa e alíquotas vigentes (as
        alíquotas vêm do mesmo cronograma que alimenta o simulador).
      </p>

      <div className="abas" role="tablist" aria-label="Anos da transição">
        {ANOS_DO_GUIA.map((item, indice) => (
          <button
            key={item.ano}
            ref={(el) => {
              if (el !== null) referenciasAbas.current.set(item.ano, el);
            }}
            type="button"
            role="tab"
            id={`aba-${item.ano}`}
            aria-selected={anoAtivo === item.ano}
            aria-controls="painel-ano"
            tabIndex={anoAtivo === item.ano ? 0 : -1}
            className="abas__aba numero"
            onClick={() => setAnoAtivo(item.ano)}
            onKeyDown={(evento) => aoNavegarTeclado(evento, indice)}
          >
            {item.ano}
          </button>
        ))}
      </div>

      <div className="painel-ano" role="tabpanel" id="painel-ano" aria-labelledby={`aba-${entrada.ano}`}>
        <h3 className="painel-ano__titulo">
          <span className="numero">{entrada.ano}</span> — {entrada.titulo}
        </h3>
        <p className="painel-ano__fase">Fase oficial: {cronograma.fase}.</p>
        <p className="painel-ano__descricao">{entrada.descricao}</p>

        <div className="painel-ano__grade">
          <div>
            <h4 className="painel-ano__subtitulo">O que muda neste ano</h4>
            <ul className="painel-ano__lista">
              {entrada.oQueMuda.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {entrada.atencao !== undefined && <p className="painel-ano__atencao">⚠ {entrada.atencao}</p>}
          </div>

          <div>
            <h4 className="painel-ano__subtitulo">Tributos vigentes e alíquotas</h4>
            <table className="tabela-anos">
              <thead>
                <tr>
                  <th scope="col">Tributo</th>
                  <th scope="col" className="numerico">
                    Alíquota
                  </th>
                  <th scope="col">Incide sobre</th>
                </tr>
              </thead>
              <tbody>
                {cronograma.tributos.map((tributo) => (
                  <tr key={tributo.tributo}>
                    <td>{tributo.tributo}</td>
                    <td className="numerico">
                      {formatarAliquota(tributo.aliquota)}
                      {tributo.estimativa ? '*' : ''}
                    </td>
                    <td>{tributo.incideSobre.map((t) => ROTULO_INCIDENCIA[t]).join(' e ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {temEstimativa && (
              <p className="tabela-anos__nota">* estimativa — depende de resolução do Senado.</p>
            )}
            <p className="tabela-anos__nota">
              <a href="#/">Simule uma venda em {entrada.ano} →</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
