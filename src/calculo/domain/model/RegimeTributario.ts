import type { TipoOperacao } from './TipoOperacao';

/**
 * Regime tributário de uma operação: a classificação (cClassTrib oficial) que
 * define se CBS/IBS são reduzidos. Dado de referência, versionado em
 * `config/regimes_tributarios.json` e validado na borda (grounding, RULES.md §2.1).
 */
export interface RegimeTributario {
  /** Código oficial da classificação tributária (cClassTrib). */
  codigo: string;
  rotulo: string;
  descricao: string;
  /** Tipos de operação em que este regime pode ser escolhido. */
  aplicaA: TipoOperacao[];
  /**
   * Fração de redução por tributo (0.6 = alíquota reduzida em 60%; 1 = alíquota zero).
   * Tributos ausentes do mapa não sofrem redução. Só CBS/IBS têm redução no catálogo oficial.
   */
  reducao: Record<string, number>;
  /** true no regime padrão (tributação integral), pré-selecionado na UI. */
  padrao?: boolean;
}

/** Fração de redução que este regime aplica a um tributo (0 quando não há). */
export function reducaoDoRegime(regime: RegimeTributario, tributo: string): number {
  return regime.reducao[tributo] ?? 0;
}
