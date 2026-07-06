import { useMemo, useState } from 'react';

import type { TipoOperacao } from '../../calculo/domain/model/TipoOperacao';
import { textoParaCentavos } from '../formato';
import { ANOS_DO_CRONOGRAMA, simularTodosOsAnos } from '../simulacao';
import { CampoOperacao } from './CampoOperacao';
import { LinhaDoTempo } from './LinhaDoTempo';
import { Resposta } from './Resposta';
import { TabelaTributos } from './TabelaTributos';

const VALOR_INICIAL_CENTAVOS = 10_000_00;
const ANO_INICIAL = ANOS_DO_CRONOGRAMA[ANOS_DO_CRONOGRAMA.length - 1];

export function Simulador() {
  const [textoValor, setTextoValor] = useState('10.000,00');
  const [valorCentavos, setValorCentavos] = useState(VALOR_INICIAL_CENTAVOS);
  const [tipo, setTipo] = useState<TipoOperacao>('mercadoria');
  const [ano, setAno] = useState(ANO_INICIAL);

  const valorInvalido = textoParaCentavos(textoValor) === null;

  const simulacoes = useMemo(() => simularTodosOsAnos(valorCentavos, tipo), [valorCentavos, tipo]);

  function aoMudarValor(texto: string) {
    setTextoValor(texto);
    const centavos = textoParaCentavos(texto);
    if (centavos !== null) setValorCentavos(centavos);
  }

  return (
    <>
      <CampoOperacao
        textoValor={textoValor}
        valorInvalido={valorInvalido}
        tipo={tipo}
        aoMudarValor={aoMudarValor}
        aoMudarTipo={setTipo}
      />
      <Resposta simulacoes={simulacoes} ano={ano} />
      <LinhaDoTempo simulacoes={simulacoes} anoSelecionado={ano} aoSelecionarAno={setAno} />
      <TabelaTributos carga={simulacoes.get(ano)!} />
    </>
  );
}
