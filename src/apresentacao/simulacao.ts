import dadosAliquotas from '../../config/tax_rates.json';
import dadosRegimes from '../../config/regimes_tributarios.json';
import { SimularCargaTributaria } from '../calculo/application/SimularCargaTributaria';
import { AnoCronograma } from '../calculo/domain/model/AnoCronograma';
import type { CargaTributaria } from '../calculo/domain/model/CargaTributaria';
import type { CronogramaAno } from '../calculo/domain/model/CronogramaAno';
import type { RegimeTributario } from '../calculo/domain/model/RegimeTributario';
import type { TipoOperacao } from '../calculo/domain/model/TipoOperacao';
import { RepositorioAliquotasEmMemoria } from '../calculo/infrastructure/RepositorioAliquotasEmMemoria';
import { RepositorioRegimesEmMemoria } from '../calculo/infrastructure/RepositorioRegimesEmMemoria';

// Grounding (RULES.md §2.1): o config versionado é a única fonte de alíquotas e
// regimes, importado no build e validado em runtime pelo mesmo validador dos adapters.
const repositorio = new RepositorioAliquotasEmMemoria(dadosAliquotas);
const repositorioRegimes = new RepositorioRegimesEmMemoria(dadosRegimes);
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
): Map<number, CargaTributaria> {
  const resultado = new Map<number, CargaTributaria>();
  for (const ano of ANOS_DO_CRONOGRAMA) {
    resultado.set(ano, casoDeUso.executar({ valorOperacaoCentavos: valorCentavos, ano, tipoOperacao: tipo, regime }));
  }
  return resultado;
}
