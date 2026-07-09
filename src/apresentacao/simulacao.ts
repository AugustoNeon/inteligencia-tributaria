import dadosAliquotas from '../../config/tax_rates.json';
import dadosIbsLocais from '../../config/ibs_locais.json';
import dadosRegimes from '../../config/regimes_tributarios.json';
import { SimularCargaTributaria } from '../calculo/application/SimularCargaTributaria';
import { AnoCronograma } from '../calculo/domain/model/AnoCronograma';
import type { CargaTributaria } from '../calculo/domain/model/CargaTributaria';
import type { CronogramaAno } from '../calculo/domain/model/CronogramaAno';
import type { AjusteIbsPorAno, UfLocal } from '../calculo/domain/model/IbsLocais';
import type { RegimeTributario } from '../calculo/domain/model/RegimeTributario';
import type { TipoOperacao } from '../calculo/domain/model/TipoOperacao';
import { ajusteIbsDeLocal, ajusteIbsManual } from '../calculo/domain/services/ibsLocal';
import { ProvedorComIbsLocal } from '../calculo/infrastructure/ProvedorComIbsLocal';
import { RepositorioAliquotasEmMemoria } from '../calculo/infrastructure/RepositorioAliquotasEmMemoria';
import { RepositorioIbsLocaisEmMemoria } from '../calculo/infrastructure/RepositorioIbsLocaisEmMemoria';
import { RepositorioRegimesEmMemoria } from '../calculo/infrastructure/RepositorioRegimesEmMemoria';

// Grounding (RULES.md §2.1): o config versionado é a única fonte de alíquotas,
// regimes e localidades, importado no build e validado em runtime pelo mesmo
// validador dos adapters.
const repositorio = new RepositorioAliquotasEmMemoria(dadosAliquotas);
const repositorioRegimes = new RepositorioRegimesEmMemoria(dadosRegimes);
const repositorioLocais = new RepositorioIbsLocaisEmMemoria(dadosIbsLocais);
const casoDeUso = new SimularCargaTributaria(repositorio);

export const ANOS_DO_CRONOGRAMA = repositorio.anosDisponiveis();

/** Ano usado como retrato do sistema atual: em 2026 os novos tributos são neutros (compensados). */
export const ANO_BASE_SISTEMA_ATUAL = ANOS_DO_CRONOGRAMA[0];

export const REGIMES = repositorioRegimes.regimes();
export const REGIME_PADRAO = repositorioRegimes.regimePadrao();

/** Regimes que podem ser escolhidos para um tipo de operação (mercadoria/serviço). */
export function regimesDe(tipo: TipoOperacao): RegimeTributario[] {
  return REGIMES.filter((r) => r.aplicaA.includes(tipo));
}

export const UFS_LOCAIS: UfLocal[] = repositorioLocais.ufs();

/** Onde a operação acontece — controla o IBS aplicado (referência, local do catálogo ou manual). */
export type SelecaoLocal =
  | { modo: 'referencia' }
  | { modo: 'local'; siglaUf: string; municipio: 'capital' | 'outro' }
  | { modo: 'manual'; fracaoPlena: number };

/** Ajuste de IBS derivado da seleção de local; undefined = referência nacional (sem ajuste). */
export function ajusteIbsDaSelecao(selecao: SelecaoLocal): AjusteIbsPorAno | undefined {
  if (selecao.modo === 'referencia') return undefined;
  const cronogramas = ANOS_DO_CRONOGRAMA.map(cronogramaDoAno);
  if (selecao.modo === 'manual') return ajusteIbsManual(selecao.fracaoPlena, cronogramas);
  const ajuste = ajusteIbsDeLocal(repositorioLocais.ufPorSigla(selecao.siglaUf), selecao.municipio, cronogramas);
  return ajuste.size > 0 ? ajuste : undefined;
}

export const METADADOS_CONFIG = {
  atualizadoEm: dadosAliquotas.atualizadoEm,
  baseLegal: dadosAliquotas.baseLegal,
};

/** Fase e alíquotas vigentes de um ano do cronograma — direto do config (grounding). */
export function cronogramaDoAno(ano: number): CronogramaAno {
  return repositorio.aliquotasDoAno(AnoCronograma.de(ano));
}

export function simularTodosOsAnos(
  valorCentavos: number,
  tipo: TipoOperacao,
  regime: RegimeTributario = REGIME_PADRAO,
  ajusteIbs?: AjusteIbsPorAno,
): Map<number, CargaTributaria> {
  const executor =
    ajusteIbs === undefined
      ? casoDeUso
      : new SimularCargaTributaria(new ProvedorComIbsLocal(repositorio, ajusteIbs));
  const resultado = new Map<number, CargaTributaria>();
  for (const ano of ANOS_DO_CRONOGRAMA) {
    resultado.set(ano, executor.executar({ valorOperacaoCentavos: valorCentavos, ano, tipoOperacao: tipo, regime }));
  }
  return resultado;
}
