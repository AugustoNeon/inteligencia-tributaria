import type { AnoCronograma } from '../model/AnoCronograma';
import type { CronogramaAno } from '../model/CronogramaAno';

/** Port de saída: fonte das alíquotas do cronograma (hoje JSON local; amanhã API de legislação). */
export interface ProvedorDeAliquotas {
  /** @throws AnoForaDoCronogramaError quando o ano não está coberto. */
  aliquotasDoAno(ano: AnoCronograma): CronogramaAno;
  anosDisponiveis(): number[];
}
