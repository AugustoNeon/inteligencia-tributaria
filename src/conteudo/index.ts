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

export interface CitacaoLegal {
  referencia: string;
  citacao: string;
  /** true = paráfrase fiel do dispositivo; false = pretende reproduzir o texto oficial (conferir no link). */
  sintese: boolean;
}

export interface TopicoGuia {
  id: string;
  titulo: string;
  categoria: CategoriaTopico;
  resumo: string;
  /** Parágrafos de aprofundamento — o "bruto" bem explicado. */
  detalhes: string[];
  antes: string;
  depois: string;
  naLetraDaLei?: CitacaoLegal;
  /** Quando true, o tópico oferece atalho para o simulador. */
  linkSimulador?: boolean;
  /** Quando true, o tópico oferece atalho para a seção "Ano a ano". */
  linkAnoAAno?: boolean;
  baseLegal: ReferenciaLegal[];
}

export interface AnoDoGuia {
  ano: number;
  titulo: string;
  descricao: string;
  oQueMuda: string[];
  atencao?: string;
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
export const ANOS_DO_GUIA = dadosGuia.anoAAno as AnoDoGuia[];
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

/** Busca livre nos tópicos (título, resumo, detalhes, antes/depois), sem distinção de acentos/caixa. */
export function topicoCorresponde(topico: TopicoGuia, busca: string): boolean {
  const termo = normalizar(busca.trim());
  if (termo.length === 0) return true;
  const corpo = `${topico.titulo} ${topico.resumo} ${topico.detalhes.join(' ')} ${topico.antes} ${topico.depois}`;
  return normalizar(corpo).includes(termo);
}

export function perguntaCorresponde(item: PerguntaFrequente, busca: string): boolean {
  const termo = normalizar(busca.trim());
  if (termo.length === 0) return true;
  return normalizar(`${item.pergunta} ${item.resposta}`).includes(termo);
}
