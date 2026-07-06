import type { AtualizacaoOficial } from '../domain/model/AtualizacaoOficial';
import type { FonteDeAtualizacoes } from '../domain/ports/FonteDeAtualizacoes';

/** Caso de uso: busca as movimentações legislativas mais recentes sobre a reforma. */
export class BuscarAtualizacoesRecentes {
  constructor(private readonly fonte: FonteDeAtualizacoes) {}

  executar(): Promise<AtualizacaoOficial[]> {
    return this.fonte.buscarRecentes();
  }
}
