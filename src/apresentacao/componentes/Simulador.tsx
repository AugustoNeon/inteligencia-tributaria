import { useMemo, useState } from 'react';

import type { TipoOperacao } from '../../calculo/domain/model/TipoOperacao';
import { fracaoParaTextoPercentual, textoParaCentavos, textoParaFracaoPercentual } from '../formato';
import {
  ANOS_DO_CRONOGRAMA,
  IBS_PLENO_REFERENCIA,
  REGIME_PADRAO,
  UFS_LOCAIS,
  ajusteIbsDaSelecao,
  ibsPlenoDeLocal,
  regimesDe,
  simularTodosOsAnos,
  type SelecaoLocal,
} from '../simulacao';
import { CampoLocal } from './CampoLocal';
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
  const [siglaUf, setSiglaUf] = useState('');
  const [municipio, setMunicipio] = useState<'capital' | 'outro'>('capital');
  // O campo de IBS mostra o valor pleno da localidade escolhida (editável). Começa
  // na referência nacional. `ibsEditado` marca que o usuário digitou um valor próprio.
  const [textoIbs, setTextoIbs] = useState(fracaoParaTextoPercentual(IBS_PLENO_REFERENCIA));
  const [ibsEditado, setIbsEditado] = useState(false);

  const valorInvalido = textoParaCentavos(textoValor) === null;

  const fracaoIbs = textoParaFracaoPercentual(textoIbs);
  const ibsInvalido = ibsEditado && textoIbs.trim() !== '' && fracaoIbs === null;

  const regimesDisponiveis = useMemo(() => regimesDe(tipo), [tipo]);
  const regime = useMemo(
    () => regimesDisponiveis.find((r) => r.codigo === regimeCodigo) ?? REGIME_PADRAO,
    [regimesDisponiveis, regimeCodigo],
  );

  const selecaoLocal: SelecaoLocal = useMemo(() => {
    // Valor editado e válido tem precedência; senão vale o local (ou referência).
    if (ibsEditado && fracaoIbs !== null) return { modo: 'manual', fracaoPlena: fracaoIbs };
    if (siglaUf !== '') return { modo: 'local', siglaUf, municipio };
    return { modo: 'referencia' };
  }, [ibsEditado, fracaoIbs, siglaUf, municipio]);

  const ajusteIbs = useMemo(() => ajusteIbsDaSelecao(selecaoLocal), [selecaoLocal]);

  const simulacoes = useMemo(
    () => simularTodosOsAnos(valorCentavos, tipo, regime, ajusteIbs),
    [valorCentavos, tipo, regime, ajusteIbs],
  );

  const notaIbs = useMemo(() => {
    if (selecaoLocal.modo === 'manual') {
      return `IBS pleno de ${textoIbs.trim()}% informado por você — não é dado oficial deste site; a transição segue o escalonamento de referência.`;
    }
    if (selecaoLocal.modo === 'local') {
      const uf = UFS_LOCAIS.find((u) => u.sigla === selecaoLocal.siglaUf);
      if (uf === undefined) return undefined;
      if (ajusteIbs === undefined) {
        return `Sem alíquota própria de ${uf.sigla} no banco oficial — usando a referência nacional (é o valor vigente enquanto o ente não fixa alíquota).`;
      }
      return selecaoLocal.municipio === 'capital' && uf.capital !== undefined
        ? `IBS de ${uf.capital.nome}/${uf.sigla} — dados abertos oficiais (Piloto RTC).`
        : `IBS estimado para municípios de ${uf.sigla} fora do catálogo: parte estadual oficial + referência municipal nacional.`;
    }
    return undefined;
  }, [selecaoLocal, ajusteIbs, textoIbs]);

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

  // Ao trocar o local, o campo volta a refletir o IBS pleno da nova opção
  // (descarta edição manual anterior — o campo mostra o valor da seleção).
  function preencherComLocal(sigla: string, muni: 'capital' | 'outro') {
    setTextoIbs(fracaoParaTextoPercentual(ibsPlenoDeLocal(sigla, muni)));
    setIbsEditado(false);
  }

  function aoMudarUf(sigla: string) {
    setSiglaUf(sigla);
    const uf = UFS_LOCAIS.find((u) => u.sigla === sigla);
    const muni: 'capital' | 'outro' = uf?.capital !== undefined ? 'capital' : 'outro';
    setMunicipio(muni);
    preencherComLocal(sigla, muni);
  }

  function aoMudarMunicipio(muni: 'capital' | 'outro') {
    setMunicipio(muni);
    preencherComLocal(siglaUf, muni);
  }

  function aoMudarIbs(texto: string) {
    setTextoIbs(texto);
    setIbsEditado(true);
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
        siglaUf={siglaUf}
        municipio={municipio}
        textoIbs={textoIbs}
        ibsInvalido={ibsInvalido}
        ibsEditado={ibsEditado}
        ufs={UFS_LOCAIS}
        aoMudarUf={aoMudarUf}
        aoMudarMunicipio={aoMudarMunicipio}
        aoMudarIbs={aoMudarIbs}
      />
      <Resposta simulacoes={simulacoes} ano={ano} />
      <LinhaDoTempo simulacoes={simulacoes} anoSelecionado={ano} aoSelecionarAno={setAno} />
      <TabelaTributos carga={simulacoes.get(ano)!} notaIbs={notaIbs} />
    </>
  );
}
