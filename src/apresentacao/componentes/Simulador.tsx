import { useMemo, useState } from 'react';

import type { TipoOperacao } from '../../calculo/domain/model/TipoOperacao';
import { textoParaCentavos } from '../formato';
import { ANOS_DO_CRONOGRAMA, REGIME_PADRAO, regimesDe, simularTodosOsAnos } from '../simulacao';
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
  const [regimeCodigo, setRegimeCodigo] = useState(REGIME_PADRAO.codigo);
  const [ano, setAno] = useState(ANO_INICIAL);

  const valorInvalido = textoParaCentavos(textoValor) === null;

  const regimesDisponiveis = useMemo(() => regimesDe(tipo), [tipo]);
  const regime = useMemo(
    () => regimesDisponiveis.find((r) => r.codigo === regimeCodigo) ?? REGIME_PADRAO,
    [regimesDisponiveis, regimeCodigo],
  );

  const simulacoes = useMemo(
    () => simularTodosOsAnos(valorCentavos, tipo, regime),
    [valorCentavos, tipo, regime],
  );

  function aoMudarValor(texto: string) {
    setTextoValor(texto);
    const centavos = textoParaCentavos(texto);
    if (centavos !== null) setValorCentavos(centavos);
  }

  function aoMudarTipo(novoTipo: TipoOperacao) {
    setTipo(novoTipo);
    // Um regime de mercadoria não se aplica a serviço (e vice-versa): volta ao padrão.
    if (!regimesDe(novoTipo).some((r) => r.codigo === regimeCodigo)) {
      setRegimeCodigo(REGIME_PADRAO.codigo);
    }
  }

  return (
    <>
      <CampoOperacao
        textoValor={textoValor}
        valorInvalido={valorInvalido}
        tipo={tipo}
        regimeCodigo={regimeCodigo}
        regimesDisponiveis={regimesDisponiveis}
        aoMudarValor={aoMudarValor}
        aoMudarTipo={aoMudarTipo}
        aoMudarRegime={setRegimeCodigo}
      />
      <Resposta simulacoes={simulacoes} ano={ano} />
      <LinhaDoTempo simulacoes={simulacoes} anoSelecionado={ano} aoSelecionarAno={setAno} />
      <TabelaTributos carga={simulacoes.get(ano)!} />
    </>
  );
}
