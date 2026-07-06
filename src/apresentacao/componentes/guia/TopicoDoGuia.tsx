import { ROTULO_CATEGORIA, type TopicoGuia } from '../../../conteudo';

export function TopicoDoGuia({ topico }: { topico: TopicoGuia }) {
  return (
    <article className="topico">
      <div className="topico__topo">
        <h3 className="topico__titulo">{topico.titulo}</h3>
        <span className="topico__categoria">{ROTULO_CATEGORIA[topico.categoria]}</span>
      </div>
      <p className="topico__resumo">{topico.resumo}</p>

      <details className="topico__painel">
        <summary>Como é hoje × como fica</summary>
        <div className="topico__comparacao">
          <div className="topico__lado">
            <h4 className="topico__lado-titulo">Como é hoje</h4>
            <p>{topico.antes}</p>
          </div>
          <div className="topico__lado topico__lado--depois">
            <h4 className="topico__lado-titulo">Com a reforma</h4>
            <p>{topico.depois}</p>
          </div>
        </div>
      </details>

      {topico.linhaDoTempo !== undefined && (
        <details className="topico__painel">
          <summary>Como muda ano a ano</summary>
          <ol className="topico__evolucao">
            {topico.linhaDoTempo.map((marco) => (
              <li key={marco.periodo} className="topico__marco">
                <span className="topico__periodo numero">{marco.periodo}</span>
                <span className="topico__marco-texto">{marco.texto}</span>
              </li>
            ))}
          </ol>
        </details>
      )}

      <p className="topico__fontes">
        Base legal:{' '}
        {topico.baseLegal.map((referencia, indice) => (
          <span key={referencia.url + referencia.rotulo}>
            {indice > 0 && ' · '}
            <a href={referencia.url} rel="noreferrer">
              {referencia.rotulo}
            </a>
          </span>
        ))}
        {topico.linkSimulador === true && (
          <>
            {' '}
            — <a href="#/">veja esses anos no simulador</a>
          </>
        )}
      </p>
    </article>
  );
}
