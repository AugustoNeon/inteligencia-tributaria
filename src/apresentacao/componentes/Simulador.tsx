import { useMemo, useState } from 'react';

import type { TipoOperacao } from '../../calculo/domain/model/TipoOperacao';
import { textoParaCentavos, textoParaFracaoPercentual } from '../formato';
import {
  ANOS_DO_CRONOGRAMA,
  REGIME_PADRAO,
  UFS_LOCAIS,
  ajusteIbsDaSelecao,
  regimesDe,
  simularTodosOsAnos,
  type SelecaoLocal,
} from '../simulacao';
import { CampoLocal, type ModoLocal } from './CampoLocal';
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
  const [modoLocal, setModoLocal] = useState<ModoLocal>('referencia');
  const [siglaUf, setSiglaUf] = useState('');
  const [municipio, setMunicipio] = useState<'capital' | 'outro'>('capital');
  const [textoIbsManual, setTextoIbsManual] = useState('18,5');

  const valorInvalido = textoParaCentavos(textoValor) === null;
  const fracaoIbsManual = textoParaFracaoPercentual(textoIbsManual);
  const ibsManualInvalido = modoLocal === 'manual' && fracaoIbsManual === null;

  const regimesDisponiveis = useMemo(() => regimesDe(tipo), [tipo]);
  const regime = useMemo(
    () => regimesDisponiveis.find((r) => r.codigo === regimeCodigo) ?? REGIME_PADRAO,
    [regimesDisponiveis, regimeCodigo],
  );

  const selecaoLocal: SelecaoLocal = useMemo(() => {
    if (modoLocal === 'local' && siglaUf !== '') return { modo: 'local', siglaUf, municipio };
    if (modoLocal === 'manual' && fracaoIbsManual !== null) return { modo: 'manual', fracaoPlena: fracaoIbsManual };
    return { modo: 'referencia' };
  }, [modoLocal, siglaUf, municipio, fracaoIbsManual]);

  const ajusteIbs = useMemo(() => ajusteIbsDaSelecao(selecaoLocal), [selecaoLocal]);

  const simulacoes = useMemo(
    () => simularTodosOsAnos(valorCentavos, tipo, regime, ajusteIbs),
    [valorCentavos, tipo, regime, ajusteIbs],
  );

  const notaIbs = useMemo(() => {
    if (selecaoLocal.modo === 'local') {
      const uf = UFS_LOCAIS.find((u) => u.sigla === selecaoLocal.siglaUf);
      if (uf === undefined || ajusteIbs === undefined) return undefined;
      return selecaoLocal.municipio === 'capital' && uf.capital !== undefined
        ? `IBS de ${uf.capital.nome}/${uf.sigla} — dados abertos oficiais (Piloto RTC).`
        : `IBS estimado para municípios de ${uf.sigla} fora do catálogo: parte estadual oficial + referência municipal nacional.`;
    }
    if (selecaoLocal.modo === 'manual') {
      return `IBS pleno de ${textoIbsManual.trim()}% informado por você — não é dado oficial deste site; a transição segue o escalonamento de referência.`;
    }
    return undefined;
  }, [selecaoLocal, ajusteIbs, textoIbsManual]);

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

  function aoMudarModoOuUf(valor: string) {
    if (valor === '') {
      setModoLocal('referencia');
      setSiglaUf('');
    } else if (valor === '@manual') {
      setModoLocal('manual');
    } else {
      setModoLocal('local');
      setSiglaUf(valor);
      const uf = UFS_LOCAIS.find((u) => u.sigla === valor);
      setMunicipio(uf?.capital !== undefined ? 'capital' : 'outro');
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
      <CampoLocal
        modo={modoLocal}
        siglaUf={siglaUf}
        municipio={municipio}
        textoIbsManual={textoIbsManual}
        ibsManualInvalido={ibsManualInvalido}
        ufs={UFS_LOCAIS}
        aoMudarModoOuUf={aoMudarModoOuUf}
        aoMudarMunicipio={setMunicipio}
        aoMudarIbsManual={setTextoIbsManual}
      />
      <Resposta simulacoes={simulacoes} ano={ano} />
      <LinhaDoTempo simulacoes={simulacoes} anoSelecionado={ano} aoSelecionarAno={setAno} />
      <TabelaTributos carga={simulacoes.get(ano)!} notaIbs={notaIbs} />
    </>
  );
}
