/** Uma movimentação legislativa oficial relacionada à reforma (proposição na Câmara). */
export interface AtualizacaoOficial {
  id: number;
  /** Ex.: "PLP 108/2024". */
  rotulo: string;
  /** Sigla do tipo de proposição: PEC, PLP, PL, MPV... */
  tipo: string;
  ano: number;
  ementa: string;
  /** Página oficial da proposição na Câmara dos Deputados. */
  urlOficial: string;
}
