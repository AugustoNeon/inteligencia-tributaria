import { describe, expect, it } from 'vitest';

import dadosReais from '../../../config/regimes_tributarios.json';
import { ArquivoDeRegimesInvalidoError, RegimeDesconhecidoError } from '../domain/erros';
import { RepositorioRegimesEmMemoria } from './RepositorioRegimesEmMemoria';

describe('RepositorioRegimesEmMemoria', () => {
  it('valida e carrega o config real (mesma fonte usada pelo navegador)', () => {
    const repositorio = new RepositorioRegimesEmMemoria(dadosReais);
    expect(repositorio.regimes().length).toBeGreaterThan(0);
    expect(repositorio.regimePadrao().reducao).toEqual({ CBS: 0, IBS: 0 });
  });

  it('resolve regime por código e rejeita código desconhecido', () => {
    const repositorio = new RepositorioRegimesEmMemoria(dadosReais);
    expect(repositorio.regimePorCodigo('200003').rotulo).toBe('Cesta básica nacional');
    expect(() => repositorio.regimePorCodigo('999999')).toThrow(RegimeDesconhecidoError);
  });

  it('rejeita config sem regimes', () => {
    expect(() => new RepositorioRegimesEmMemoria({ regimes: [] })).toThrow(ArquivoDeRegimesInvalidoError);
  });

  it('rejeita redução fora de [0, 1]', () => {
    const dados = {
      regimes: [
        { codigo: '1', rotulo: 'x', descricao: 'x', aplicaA: ['mercadoria'], reducao: { CBS: 1.5 }, padrao: true },
      ],
    };
    expect(() => new RepositorioRegimesEmMemoria(dados)).toThrow(ArquivoDeRegimesInvalidoError);
  });

  it('exige exatamente um regime padrão', () => {
    const semPadrao = {
      regimes: [{ codigo: '1', rotulo: 'x', descricao: 'x', aplicaA: ['mercadoria'], reducao: { CBS: 0 } }],
    };
    expect(() => new RepositorioRegimesEmMemoria(semPadrao)).toThrow(ArquivoDeRegimesInvalidoError);
  });
});
