import dadosGuia from '../../config/guia.json';

/**
 * Contexto `conteudo`: guia e FAQ curados, versionados em config/guia.json
 * (revisão humana, fonte legal por item — nunca gerado por IA em runtime).
 */

export type CategoriaTopico = 'fundamentos' | 'cronograma' | 'consumidor' | 'empresas';

export const ROTULO_CATEGORIA: Record<CategoriaTopico, string> = {
  fundamentos: 'Fundamentos',
  cronograma: 'Cronograma',
  consumidor: 'Para o consumidor',
  empresas: 'Para empresas',
};

export interface ReferenciaLegal {
  rotulo: string;
  url: string;
}

export interface MarcoLinhaDoTempo {
  periodo: string;
  texto: string;
}

export interface TopicoGuia {
  id: string;
  titulo: string;
  categoria: CategoriaTopico;
  resumo: string;
  antes: string;
  depois: string;
  linhaDoTempo?: MarcoLinhaDoTempo[];
  /** Quando true, o tópico oferece atalho para o simulador. */
  linkSimulador?: boolean;
  baseLegal: ReferenciaLegal[];
}

export interface PerguntaFrequente {
  id: string;
  pergunta: string;
  resposta: string;
  fonte?: string;
}

export interface DocumentoOficial {
  rotulo: string;
  titulo: string;
  descricao: string;
  url: string;
  fonte: string;
}

export const TOPICOS_GUIA = dadosGuia.topicos as TopicoGuia[];
export const PERGUNTAS_FREQUENTES = dadosGuia.faq as PerguntaFrequente[];
export const DOCUMENTOS_OFICIAIS = dadosGuia.documentosOficiais as DocumentoOficial[];
export const METADADOS_GUIA = {
  atualizadoEm: dadosGuia._meta.atualizadoEm,
  baseLegal: dadosGuia._meta.baseLegal,
};

const normalizar = (texto: string) =>
  texto
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Busca livre nos tópicos (título, resumo, antes/depois), sem distinção de acentos/caixa. */
export function topicoCorresponde(topico: TopicoGuia, busca: string): boolean {
  const termo = normalizar(busca.trim());
  if (termo.length === 0) return true;
  return normalizar(`${topico.titulo} ${topico.resumo} ${topico.antes} ${topico.depois}`).includes(termo);
}

export function perguntaCorresponde(item: PerguntaFrequente, busca: string): boolean {
  const termo = normalizar(busca.trim());
  if (termo.length === 0) return true;
  return normalizar(`${item.pergunta} ${item.resposta}`).includes(termo);
}
