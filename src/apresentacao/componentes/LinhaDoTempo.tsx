import type { CargaTributaria } from '../../calculo/domain/model/CargaTributaria';
import { formatarAliquotaCompacta } from '../formato';
import { ANOS_DO_CRONOGRAMA } from '../simulacao';

interface Props {
  simulacoes: Map<number, CargaTributaria>;
  anoSelecionado: number;
  aoSelecionarAno: (ano: number) => void;
}

/** A transição ano a ano — o coração do produto ("mudança é o produto"). */
export function LinhaDoTempo({ simulacoes, anoSelecionado, aoSelecionarAno }: Props) {
  const maiorEfetiva = Math.max(...ANOS_DO_CRONOGRAMA.map((ano) => simulacoes.get(ano)?.aliquotaEfetiva ?? 0));
  const fase = simulacoes.get(anoSelecionado)?.fase;

  return (
    <section className="linha-tempo">
      <h2 className="linha-tempo__titulo">A carga ano a ano</h2>
      <fieldset className="linha-tempo__grade">
        <legend className="visualmente-oculto" style={{ position: 'absolute', left: '-9999px' }}>
          Escolha o ano do cronograma de transição
        </legend>
        {ANOS_DO_CRONOGRAMA.map((ano) => {
          const carga = simulacoes.get(ano);
          if (carga === undefined) return null;
          const proporcao = maiorEfetiva === 0 ? 0 : carga.aliquotaEfetiva / maiorEfetiva;
          return (
            <label key={ano} className="linha-tempo__ano">
              <input
                className="linha-tempo__radio"
                type="radio"
                name="ano-cronograma"
                value={ano}
                checked={anoSelecionado === ano}
                onChange={() => aoSelecionarAno(ano)}
              />
              <span className="linha-tempo__percentual numero">
                {formatarAliquotaCompacta(carga.aliquotaEfetiva)}
              </span>
              <span className="linha-tempo__coluna" aria-hidden="true">
                <span
                  className="linha-tempo__barra"
                  style={{ height: `${Math.max(proporcao * 100, 3)}%` }}
                />
              </span>
              <span className="linha-tempo__valor-ano">{ano}</span>
            </label>
          );
        })}
      </fieldset>
      {fase !== undefined && (
        <p className="linha-tempo__fase">
          <strong>{anoSelecionado}</strong> — {fase}.
        </p>
      )}
    </section>
  );
}
