import { UfDesconhecidaError } from '../domain/erros';
import type { UfLocal } from '../domain/model/IbsLocais';
import type { ProvedorDeIbsLocais } from '../domain/ports/ProvedorDeIbsLocais';
import { validarIbsLocais } from './validacaoIbsLocais';

/**
 * Adapter puro (sem I/O): recebe o catálogo de IBS por localidade já carregado
 * (import estático do config no navegador) e o valida. Tolera catálogo parcial.
 */
export class RepositorioIbsLocaisEmMemoria implements ProvedorDeIbsLocais {
  private readonly lista: UfLocal[];
  private readonly porSigla: Map<string, UfLocal>;

  constructor(dados: unknown) {
    this.lista = validarIbsLocais(dados);
    this.porSigla = new Map(this.lista.map((u) => [u.sigla, u]));
  }

  ufs(): UfLocal[] {
    return this.lista;
  }

  ufPorSigla(sigla: string): UfLocal {
    const uf = this.porSigla.get(sigla);
    if (uf === undefined) throw new UfDesconhecidaError(sigla, [...this.porSigla.keys()]);
    return uf;
  }
}
