import type { UfLocal } from '../model/IbsLocais';

/** Port de saída: catálogo de IBS por localidade (hoje JSON local sincronizado do Piloto RTC). */
export interface ProvedorDeIbsLocais {
  ufs(): UfLocal[];
  /** @throws UfDesconhecidaError quando a sigla não existe no catálogo. */
  ufPorSigla(sigla: string): UfLocal;
}
