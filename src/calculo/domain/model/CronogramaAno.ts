import type { TipoOperacao } from './TipoOperacao';

/** Alíquota de um tributo em um ano do cronograma, como vem do provedor. */
export interface AliquotaTributo {
  tributo: string;
  /** Fração decimal: 0.088 = 8,8%. */
  aliquota: number;
  incideSobre: TipoOperacao[];
  /** Nome do tributo que este abate quando pago (ex.: CBS→PIS/COFINS em 2026). */
  compensavelCom?: string;
  /** true = alíquota ainda não fixada em lei (referência/modal). Propaga até a UI. */
  estimativa: boolean;
}

export interface CronogramaAno {
  ano: number;
  fase: string;
  tributos: AliquotaTributo[];
}
