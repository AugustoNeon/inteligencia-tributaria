import { describe, expect, it } from 'vitest';

import { textoParaFracaoPercentual } from './formato';

describe('textoParaFracaoPercentual', () => {
  it('interpreta vírgula, ponto e símbolo de %', () => {
    expect(textoParaFracaoPercentual('18,5')).toBeCloseTo(0.185, 10);
    expect(textoParaFracaoPercentual('18.5%')).toBeCloseTo(0.185, 10);
    expect(textoParaFracaoPercentual(' 20 ')).toBeCloseTo(0.2, 10);
    expect(textoParaFracaoPercentual('0')).toBe(0);
  });

  it('retorna null para vazio ou não numérico (cai no local selecionado)', () => {
    expect(textoParaFracaoPercentual('')).toBeNull();
    expect(textoParaFracaoPercentual('   ')).toBeNull();
    expect(textoParaFracaoPercentual('abc')).toBeNull();
    expect(textoParaFracaoPercentual('1,2,3')).toBeNull();
  });

  it('rejeita fora de [0%, 100%)', () => {
    expect(textoParaFracaoPercentual('-5')).toBeNull();
    expect(textoParaFracaoPercentual('100')).toBeNull();
    expect(textoParaFracaoPercentual('250')).toBeNull();
  });
});
