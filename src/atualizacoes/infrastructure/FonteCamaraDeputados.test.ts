import { describe, expect, it } from 'vitest';

import { FonteDeAtualizacoesIndisponivelError } from '../domain/erros';
import { filtrarAtualizacoes } from '../domain/services/filtrarAtualizacoes';
import { converterProposicoes, FonteCamaraDeputados } from './FonteCamaraDeputados';

const respostaDaApi = {
  dados: [
    { id: 2270800, siglaTipo: 'PLP', numero: 108, ano: 2024, ementa: 'Institui o Comitê Gestor do IBS.', uri: 'x' },
    { id: 2371000, siglaTipo: 'PL', numero: 42, ano: 2026, ementa: 'Ajusta prazos da transição do IBS.', uri: 'x' },
    { id: 99, siglaTipo: 'PEC', numero: 45, ementa: 'sem ano — malformada' },
  ],
};

describe('converterProposicoes (anticorrupção da API da Câmara)', () => {
  it('converte itens válidos e descarta malformados sem derrubar a lista', () => {
    const itens = converterProposicoes(respostaDaApi);
    expect(itens).toHaveLength(2);
    expect(itens[0]).toEqual({
      id: 2270800,
      rotulo: 'PLP 108/2024',
      tipo: 'PLP',
      ano: 2024,
      ementa: 'Institui o Comitê Gestor do IBS.',
      urlOficial: 'https://www.camara.leg.br/propostas-legislativas/2270800',
    });
  });

  it('rejeita resposta sem o campo "dados"', () => {
    expect(() => converterProposicoes({ erro: true })).toThrow(FonteDeAtualizacoesIndisponivelError);
  });
});

describe('FonteCamaraDeputados', () => {
  it('propaga falha HTTP como FonteDeAtualizacoesIndisponivelError', async () => {
    const fonte = new FonteCamaraDeputados(async () => new Response('erro', { status: 503 }));
    await expect(fonte.buscarRecentes()).rejects.toThrow(FonteDeAtualizacoesIndisponivelError);
  });

  it('busca e converte a resposta da API', async () => {
    const fonte = new FonteCamaraDeputados(
      async () => new Response(JSON.stringify(respostaDaApi), { status: 200 }),
    );
    const itens = await fonte.buscarRecentes();
    expect(itens.map((i) => i.rotulo)).toEqual(['PLP 108/2024', 'PL 42/2026']);
  });
});

describe('filtrarAtualizacoes', () => {
  const itens = converterProposicoes(respostaDaApi);

  it('filtra por tipo', () => {
    expect(filtrarAtualizacoes(itens, { tipo: 'PL' }).map((i) => i.rotulo)).toEqual(['PL 42/2026']);
  });

  it('busca sem distinção de acentos e caixa', () => {
    expect(filtrarAtualizacoes(itens, { busca: 'COMITE gestor' })).toHaveLength(1);
  });

  it('sem filtro retorna tudo', () => {
    expect(filtrarAtualizacoes(itens, {})).toHaveLength(2);
  });
});
