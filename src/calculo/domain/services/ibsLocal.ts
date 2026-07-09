import { AliquotaIbsManualInvalidaError } from '../erros';
import type { CronogramaAno } from '../model/CronogramaAno';
import type { AjusteIbsAno, AjusteIbsPorAno, UfLocal } from '../model/IbsLocais';

/**
 * Composição do IBS por localidade (DOMAIN.md §3-4). Regras:
 *
 * - Anos em que o IBS está FIXADO EM LEI (estimativa=false no config base,
 *   2026–2028: 0,1% nacional) nunca são ajustados — valem para todo ente.
 * - Ano sincronizado do oficial → soma exata (parte UF + parte município).
 * - Ano não sincronizado, mas com o ano pleno sincronizado → escalona a
 *   alíquota plena do ente pelo cronograma de referência do config base
 *   (fator = ibsReferência(ano) / ibsReferência(anoPleno)), marcado como
 *   estimativa (é derivação nossa, não consulta oficial).
 * - Nada sincronizado → nenhum ajuste (a simulação usa a referência nacional).
 */

const TRIBUTO_IBS = 'IBS';

interface EsqueletoIbs {
  /** ano → alíquota de referência do IBS no config base (só anos não fixados em lei). */
  variaveisPorAno: Map<number, number>;
  anoPleno: number;
  aliquotaPlena: number;
}

function esqueletoDoCronograma(cronogramas: CronogramaAno[]): EsqueletoIbs {
  const variaveisPorAno = new Map<number, number>();
  for (const c of cronogramas) {
    const ibs = c.tributos.find((t) => t.tributo === TRIBUTO_IBS);
    if (ibs !== undefined && ibs.estimativa) variaveisPorAno.set(c.ano, ibs.aliquota);
  }
  const anoPleno = Math.max(...variaveisPorAno.keys());
  return { variaveisPorAno, anoPleno, aliquotaPlena: variaveisPorAno.get(anoPleno)! };
}

/** Escalona uma alíquota plena pelos fatores do cronograma de referência. */
function escalonar(aliquotaPlena: number, esqueleto: EsqueletoIbs): Map<number, AjusteIbsAno> {
  const ajustes = new Map<number, AjusteIbsAno>();
  for (const [ano, referencia] of esqueleto.variaveisPorAno) {
    const fator = referencia / esqueleto.aliquotaPlena;
    ajustes.set(ano, { aliquota: aliquotaPlena * fator, estimativa: true });
  }
  return ajustes;
}

/**
 * Ajuste de IBS informado pelo usuário: a alíquota PLENA (2033) da localidade
 * dele. Anos de transição recebem o escalonamento oficial de referência.
 * Sempre marcado como estimativa — o valor não veio de fonte oficial nossa.
 */
export function ajusteIbsManual(fracaoPlena: number, cronogramas: CronogramaAno[]): AjusteIbsPorAno {
  if (!Number.isFinite(fracaoPlena) || fracaoPlena < 0 || fracaoPlena >= 1) {
    throw new AliquotaIbsManualInvalidaError(fracaoPlena);
  }
  return escalonar(fracaoPlena, esqueletoDoCronograma(cronogramas));
}

/**
 * Ajuste de IBS de uma UF do catálogo oficial.
 * `municipio: 'capital'` usa a alíquota efetiva da capital; `'outro'` usa a
 * referência municipal nacional (município não catalogado) e força estimativa.
 */
export function ajusteIbsDeLocal(
  uf: UfLocal,
  municipio: 'capital' | 'outro',
  cronogramas: CronogramaAno[],
): AjusteIbsPorAno {
  const esqueleto = esqueletoDoCronograma(cronogramas);
  const capital = uf.capital;
  if (capital === undefined) return new Map(); // capital ainda não sincronizada → sem ajuste

  const parteMun = (ano: number): number | undefined => {
    const m = capital.ibsMunPorAno.get(ano);
    if (m === undefined) return undefined;
    return municipio === 'capital' ? m.aliquota : m.referencia;
  };

  const ajustes = new Map<number, AjusteIbsAno>();
  const forcarEstimativa = municipio === 'outro' ? { estimativa: true } : {};

  // 1) Anos sincronizados exatos.
  for (const ano of esqueleto.variaveisPorAno.keys()) {
    const ufAno = uf.ibsUfPorAno.get(ano);
    const munAno = parteMun(ano);
    if (ufAno !== undefined && munAno !== undefined) {
      ajustes.set(ano, { aliquota: ufAno.aliquota + munAno, ...forcarEstimativa });
    }
  }

  // 2) Anos faltantes: escalona a plena do ente, se o ano pleno foi sincronizado.
  const ufPleno = uf.ibsUfPorAno.get(esqueleto.anoPleno);
  const munPleno = parteMun(esqueleto.anoPleno);
  if (ufPleno !== undefined && munPleno !== undefined) {
    const plenaDoEnte = ufPleno.aliquota + munPleno;
    for (const [ano, ajuste] of escalonar(plenaDoEnte, esqueleto)) {
      if (!ajustes.has(ano)) ajustes.set(ano, ajuste);
    }
  }

  return ajustes;
}
