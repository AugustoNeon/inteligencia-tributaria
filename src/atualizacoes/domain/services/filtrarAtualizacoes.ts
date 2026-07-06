import type { AtualizacaoOficial } from '../model/AtualizacaoOficial';

export interface FiltroDeAtualizacoes {
  /** Sigla exata (ex.: "PLP") ou undefined para todas. */
  tipo?: string;
  /** Busca livre em rótulo e ementa (sem distinção de acentos/caixa). */
  busca?: string;
}

const normalizar = (texto: string) =>
  texto
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export function filtrarAtualizacoes(
  itens: AtualizacaoOficial[],
  filtro: FiltroDeAtualizacoes,
): AtualizacaoOficial[] {
  const termo = filtro.busca !== undefined ? normalizar(filtro.busca.trim()) : '';
  return itens.filter((item) => {
    if (filtro.tipo !== undefined && item.tipo !== filtro.tipo) return false;
    if (termo.length > 0 && !normalizar(`${item.rotulo} ${item.ementa}`).includes(termo)) return false;
    return true;
  });
}
