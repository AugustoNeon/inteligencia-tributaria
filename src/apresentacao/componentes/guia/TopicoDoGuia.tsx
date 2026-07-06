import { ROTULO_CATEGORIA, type TopicoGuia } from '../../../conteudo';

export function TopicoDoGuia({ topico }: { topico: TopicoGuia }) {
  return (
    <article className="topico" id={`topico-${topico.id}`}>
      <div className="topico__topo">
        <h3 className="topico__titulo">{topico.titulo}</h3>
        <span className="topico__categoria">{ROTULO_CATEGORIA[topico.categoria]}</span>
      </div>

      <div className="topico__grade">
        <div className="topico__principal">
          <p className="topico__resumo">{topico.resumo}</p>
          {topico.detalhes.map((paragrafo, indice) => (
            <p key={indice} className="topico__detalhe">
              {paragrafo}
            </p>
          ))}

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
        </div>

        <aside className="topico__aside">
          {topico.naLetraDaLei !== undefined && (
            <blockquote className="letra-da-lei" cite={topico.baseLegal[0]?.url}>
              <p className="letra-da-lei__marcador">
                {topico.naLetraDaLei.sintese ? 'Síntese do dispositivo' : 'Na letra da lei'}
              </p>
              <p className="letra-da-lei__citacao">“{topico.naLetraDaLei.citacao}”</p>
              <footer className="letra-da-lei__referencia">
                {topico.naLetraDaLei.referencia}
                <span className="letra-da-lei__aviso"> · confira o texto vigente no link oficial</span>
              </footer>
            </blockquote>
          )}

          <div className="topico__fontes">
            <h4 className="topico__fontes-titulo">Base legal</h4>
            <ul className="topico__fontes-lista">
              {topico.baseLegal.map((referencia) => (
                <li key={referencia.url + referencia.rotulo}>
                  <a href={referencia.url} rel="noreferrer">
                    {referencia.rotulo}
                  </a>
                </li>
              ))}
            </ul>
            {(topico.linkAnoAAno === true || topico.linkSimulador === true) && (
              <p className="topico__atalhos">
                {topico.linkAnoAAno === true && (
                  <button
                    type="button"
                    className="botao-texto"
                    onClick={() => document.getElementById('ano-a-ano')?.scrollIntoView({ behavior: 'smooth' })}
                  >
                    Ver a seção ano a ano ↓
                  </button>
                )}
                {topico.linkAnoAAno === true && topico.linkSimulador === true && ' · '}
                {topico.linkSimulador === true && <a href="#/">Testar no simulador</a>}
              </p>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
