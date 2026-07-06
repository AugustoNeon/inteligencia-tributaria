import { AnoForaDoCronogramaError } from '../domain/erros';
import type { AnoCronograma } from '../domain/model/AnoCronograma';
import type { CronogramaAno } from '../domain/model/CronogramaAno';
import type { ProvedorDeAliquotas } from '../domain/ports/ProvedorDeAliquotas';
import { validarCronogramas } from './validacaoCronograma';

/**
 * Adapter puro (sem I/O): recebe os dados do cronograma já carregados
 * (ex.: import estático do config no navegador) e os valida.
 */
export class RepositorioAliquotasEmMemoria implements ProvedorDeAliquotas {
  private readonly anos: Map<number, CronogramaAno>;

  constructor(dados: unknown) {
    this.anos = validarCronogramas(dados);
  }

  aliquotasDoAno(ano: AnoCronograma): CronogramaAno {
    const cronograma = this.anos.get(ano.valor);
    if (cronograma === undefined) {
      throw new AnoForaDoCronogramaError(ano.valor, this.anosDisponiveis());
    }
    return cronograma;
  }

  anosDisponiveis(): number[] {
    return [...this.anos.keys()].sort((a, b) => a - b);
  }
}
