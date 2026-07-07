import type { RegimeTributario } from '../model/RegimeTributario';

/** Port de saída: fonte dos regimes tributários (hoje JSON local; amanhã catálogo cClassTrib oficial). */
export interface ProvedorDeRegimes {
  regimes(): RegimeTributario[];
  regimePadrao(): RegimeTributario;
  /** @throws RegimeDesconhecidoError quando o código não existe. */
  regimePorCodigo(codigo: string): RegimeTributario;
}
