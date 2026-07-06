import type { Dinheiro } from './Dinheiro';
import type { TipoOperacao } from './TipoOperacao';

export interface ItemCargaTributaria {
  tributo: string;
  aliquota: number;
  /** valor da operação × alíquota, antes de compensações. */
  valorBruto: Dinheiro;
  /** Valor efetivamente devido deste tributo, após compensações recebidas. */
  valorDevido: Dinheiro;
  /** Presente quando este tributo, ao ser pago, abate outro (ex.: CBS em 2026). */
  compensavelCom?: string;
  estimativa: boolean;
}

export interface CargaTributaria {
  ano: number;
  fase: string;
  tipoOperacao: TipoOperacao;
  valorOperacao: Dinheiro;
  itens: ItemCargaTributaria[];
  /** Soma dos valores devidos. */
  total: Dinheiro;
  /** total ÷ valor da operação (0 quando a operação vale 0). */
  aliquotaEfetiva: number;
  /** true se qualquer item do cálculo usa alíquota estimada. */
  contemEstimativas: boolean;
}
