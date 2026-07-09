/**
 * IBS por localidade (UF + município), sincronizado dos dados abertos oficiais
 * (Piloto RTC) em `config/ibs_locais.json`. O catálogo pode estar PARCIAL —
 * anos ou capitais ainda não sincronizados simplesmente não geram ajuste e a
 * simulação usa a referência nacional do config base (comportamento correto:
 * hoje nenhum ente fixou alíquota própria).
 */

/** Alíquota de IBS de um ente em um ano, como veio do oficial. */
export interface AliquotaLocalAno {
  /** Alíquota efetiva do ente (própria aplicada sobre a referência, quando houver). */
  aliquota: number;
  /** Alíquota de referência nacional vigente na mesma data. */
  referencia: number;
  /** true quando o ente fixou alíquota própria em lei. */
  temPropria: boolean;
}

export interface MunicipioLocal {
  codigo: number;
  nome: string;
  ibsMunPorAno: ReadonlyMap<number, AliquotaLocalAno>;
}

export interface UfLocal {
  codigo: number;
  sigla: string;
  nome: string;
  ibsUfPorAno: ReadonlyMap<number, AliquotaLocalAno>;
  /** Capital sincronizada; ausente enquanto o sync não a cobriu. */
  capital?: MunicipioLocal;
}

/**
 * Ajuste de IBS para um ano da simulação. `estimativa` ausente = manter a
 * flag do config base; presente = forçá-la (ex.: valor derivado ou manual).
 */
export interface AjusteIbsAno {
  aliquota: number;
  estimativa?: boolean;
}

export type AjusteIbsPorAno = ReadonlyMap<number, AjusteIbsAno>;
