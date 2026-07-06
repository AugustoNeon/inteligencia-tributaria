import type { PerguntaFrequente } from '../../../conteudo';

interface Props {
  perguntas: PerguntaFrequente[];
  filtrando: boolean;
}

export function PerguntasFrequentes({ perguntas, filtrando }: Props) {
  return (
    <section className="guia-secao" id="faq" aria-labelledby="titulo-faq">
      <h2 id="titulo-faq" className="guia-secao__titulo">
        Perguntas frequentes
      </h2>
      {perguntas.length === 0 ? (
        <p className="guia-vazio">Nenhuma pergunta encontrada com essa busca.</p>
      ) : (
        <div className="faq">
          {perguntas.map((item) => (
            <details key={item.id} className="faq__item" open={filtrando || undefined}>
              <summary className="faq__pergunta">{item.pergunta}</summary>
              <p className="faq__resposta">{item.resposta}</p>
              {item.fonte !== undefined && <p className="faq__fonte">Fonte: {item.fonte}</p>}
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
