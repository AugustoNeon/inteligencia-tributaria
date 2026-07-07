import { RegimeDesconhecidoError } from '../domain/erros';
import type { RegimeTributario } from '../domain/model/RegimeTributario';
import type { ProvedorDeRegimes } from '../domain/ports/ProvedorDeRegimes';
import { validarRegimes } from './validacaoRegimes';

/**
 * Adapter puro (sem I/O): recebe os regimes já carregados (import estático do
 * config no navegador) e os valida. O validador garante exatamente um padrão.
 */
export class RepositorioRegimesEmMemoria implements ProvedorDeRegimes {
  private readonly lista: RegimeTributario[];
  private readonly porCodigo: Map<string, RegimeTributario>;

  constructor(dados: unknown) {
    this.lista = validarRegimes(dados);
    this.porCodigo = new Map(this.lista.map((r) => [r.codigo, r]));
  }

  regimes(): RegimeTributario[] {
    return this.lista;
  }

  regimePadrao(): RegimeTributario {
    return this.lista.find((r) => r.padrao)!;
  }

  regimePorCodigo(codigo: string): RegimeTributario {
    const regime = this.porCodigo.get(codigo);
    if (regime === undefined) {
      throw new RegimeDesconhecidoError(codigo, [...this.porCodigo.keys()]);
    }
    return regime;
  }
}
