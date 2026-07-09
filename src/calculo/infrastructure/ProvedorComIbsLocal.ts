import type { AnoCronograma } from '../domain/model/AnoCronograma';
import type { CronogramaAno } from '../domain/model/CronogramaAno';
import type { AjusteIbsPorAno } from '../domain/model/IbsLocais';
import type { ProvedorDeAliquotas } from '../domain/ports/ProvedorDeAliquotas';

/**
 * Decorator de ProvedorDeAliquotas: substitui a alíquota de IBS nos anos com
 * ajuste (localidade selecionada ou valor manual), sem tocar nos demais
 * tributos nem no motor de cálculo. Anos sem ajuste passam intactos.
 */
export class ProvedorComIbsLocal implements ProvedorDeAliquotas {
  constructor(
    private readonly base: ProvedorDeAliquotas,
    private readonly ajustePorAno: AjusteIbsPorAno,
  ) {}

  aliquotasDoAno(ano: AnoCronograma): CronogramaAno {
    const cronograma = this.base.aliquotasDoAno(ano);
    const ajuste = this.ajustePorAno.get(ano.valor);
    if (ajuste === undefined) return cronograma;
    return {
      ...cronograma,
      tributos: cronograma.tributos.map((t) =>
        t.tributo === 'IBS'
          ? { ...t, aliquota: ajuste.aliquota, estimativa: ajuste.estimativa ?? t.estimativa }
          : t,
      ),
    };
  }

  anosDisponiveis(): number[] {
    return this.base.anosDisponiveis();
  }
}
