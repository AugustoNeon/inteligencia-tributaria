import type { CargaTributaria } from '../../calculo/domain/model/CargaTributaria';
import { formatarAliquota, formatarCentavos } from '../formato';
import { ANO_BASE_SISTEMA_ATUAL } from '../simulacao';

interface Props {
  simulacoes: Map<number, CargaTributaria>;
  ano: number;
}

/** Nível 1: a resposta em uma frase, para qualquer pessoa. */
export function Resposta({ simulacoes, ano }: Props) {
  const carga = simulacoes.get(ano);
  const base = simulacoes.get(ANO_BASE_SISTEMA_ATUAL);
  if (carga === undefined || base === undefined) return null;

  const nomeOperacao = carga.tipoOperacao === 'mercadoria' ? 'mercadorias' : 'serviços';
  const deltaCentavos = carga.total.centavos - base.total.centavos;

  return (
    <section className="resposta" aria-live="polite">
      <p className="resposta__frase">
        Em <strong>{ano}</strong>, uma venda de {nomeOperacao} de{' '}
        <strong>{formatarCentavos(carga.valorOperacao.centavos)}</strong> paga{' '}
        <strong>{formatarCentavos(carga.total.centavos)}</strong> em tributos —{' '}
        <strong>{formatarAliquota(carga.aliquotaEfetiva)}</strong> do valor.
      </p>
      <Comparacao ano={ano} deltaCentavos={deltaCentavos} />
    </section>
  );
}

function Comparacao({ ano, deltaCentavos }: { ano: number; deltaCentavos: number }) {
  if (ano === ANO_BASE_SISTEMA_ATUAL) {
    return (
      <span className="resposta__neutra">
        2026 é o ano-teste: os novos tributos são compensados e a carga é a do sistema atual.
      </span>
    );
  }

  if (deltaCentavos === 0) {
    return <span className="resposta__neutra">Mesma carga do sistema atual (2026).</span>;
  }

  const direcao = deltaCentavos < 0 ? 'a menos' : 'a mais';
  return (
    <span className="resposta__comparacao">
      <span className="numero">{formatarCentavos(Math.abs(deltaCentavos))}</span> {direcao} que no
      sistema atual (2026)
    </span>
  );
}
