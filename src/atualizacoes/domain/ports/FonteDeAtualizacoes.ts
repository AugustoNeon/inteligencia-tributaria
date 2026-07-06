import type { AtualizacaoOficial } from '../model/AtualizacaoOficial';

/** Port de saída: fonte oficial de movimentações legislativas (hoje API da Câmara; amanhã Senado, Diário Oficial...). */
export interface FonteDeAtualizacoes {
  /** @throws FonteDeAtualizacoesIndisponivelError quando a fonte falha ou responde em formato inesperado. */
  buscarRecentes(): Promise<AtualizacaoOficial[]>;
}
