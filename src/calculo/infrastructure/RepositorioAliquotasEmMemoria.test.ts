import { describe, expect, it } from 'vitest';

import dadosReais from '../../../config/tax_rates.json';
import { ArquivoDeAliquotasInvalidoError } from '../domain/erros';
import { RepositorioAliquotasEmMemoria } from './RepositorioAliquotasEmMemoria';

describe('RepositorioAliquotasEmMemoria', () => {
  it('valida e carrega o config real (mesma fonte usada pelo navegador)', () => {
    const repositorio = new RepositorioAliquotasEmMemoria(dadosReais);
    expect(repositorio.anosDisponiveis()).toEqual([2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033]);
  });

  it('rejeita dados sem o campo "anos"', () => {
    expect(() => new RepositorioAliquotasEmMemoria({})).toThrow(ArquivoDeAliquotasInvalidoError);
  });

  it('rejeita alíquota fora do intervalo [0, 1)', () => {
    const dados = {
      anos: {
        '2026': {
          fase: 'x',
          tributos: [{ tributo: 'ICMS', aliquota: 18, incideSobre: ['mercadoria'], estimativa: true }],
        },
      },
    };
    expect(() => new RepositorioAliquotasEmMemoria(dados)).toThrow(ArquivoDeAliquotasInvalidoError);
  });
});
