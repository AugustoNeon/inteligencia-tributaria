import { FonteDeAtualizacoesIndisponivelError } from '../domain/erros';
import type { AtualizacaoOficial } from '../domain/model/AtualizacaoOficial';
import type { FonteDeAtualizacoes } from '../domain/ports/FonteDeAtualizacoes';

const URL_PROPOSICOES =
  'https://dadosabertos.camara.leg.br/api/v2/proposicoes' +
  '?keywords=reforma%20tribut%C3%A1ria&ordem=DESC&ordenarPor=id&itens=20';

type ExecutorFetch = (url: string, init?: RequestInit) => Promise<Response>;

/**
 * Adapter: API de Dados Abertos da Câmara dos Deputados (pública, CORS liberado, sem chave).
 * Proposições indexadas com "reforma tributária", das mais recentes para as mais antigas.
 */
export class FonteCamaraDeputados implements FonteDeAtualizacoes {
  constructor(private readonly executarFetch: ExecutorFetch = (url, init) => fetch(url, init)) {}

  async buscarRecentes(): Promise<AtualizacaoOficial[]> {
    let resposta: Response;
    try {
      resposta = await this.executarFetch(URL_PROPOSICOES, { headers: { accept: 'application/json' } });
    } catch (erro) {
      throw new FonteDeAtualizacoesIndisponivelError(`falha de rede: ${String(erro)}`);
    }
    if (!resposta.ok) {
      throw new FonteDeAtualizacoesIndisponivelError(`HTTP ${resposta.status}`);
    }

    let corpo: unknown;
    try {
      corpo = await resposta.json();
    } catch (erro) {
      throw new FonteDeAtualizacoesIndisponivelError(`resposta não é JSON: ${String(erro)}`);
    }
    return converterProposicoes(corpo);
  }
}

/** Camada anticorrupção: valida o formato da API e converte para o modelo do domínio. */
export function converterProposicoes(corpo: unknown): AtualizacaoOficial[] {
  const dados = (corpo as { dados?: unknown } | null)?.dados;
  if (!Array.isArray(dados)) {
    throw new FonteDeAtualizacoesIndisponivelError('resposta sem o campo "dados"');
  }

  const itens: AtualizacaoOficial[] = [];
  for (const bruto of dados) {
    const e = bruto as Record<string, unknown>;
    if (
      typeof e.id !== 'number' ||
      typeof e.siglaTipo !== 'string' ||
      typeof e.numero !== 'number' ||
      typeof e.ano !== 'number' ||
      typeof e.ementa !== 'string'
    ) {
      continue; // item malformado não derruba a lista inteira
    }
    itens.push({
      id: e.id,
      rotulo: `${e.siglaTipo} ${e.numero}/${e.ano}`,
      tipo: e.siglaTipo,
      ano: e.ano,
      ementa: e.ementa,
      urlOficial: `https://www.camara.leg.br/propostas-legislativas/${e.id}`,
    });
  }
  return itens;
}
