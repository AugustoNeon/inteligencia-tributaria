import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { AnoForaDoCronogramaError } from '../domain/erros';
import { RepositorioAliquotasJson } from '../infrastructure/RepositorioAliquotasJson';
import { SimularCargaTributaria } from './SimularCargaTributaria';

const repositorio = new RepositorioAliquotasJson(resolve(process.cwd(), 'config/tax_rates.json'));
const simular = new SimularCargaTributaria(repositorio);

describe('SimularCargaTributaria (integração com config/tax_rates.json)', () => {
  it('cobre todos os anos da transição 2026–2033', () => {
    expect(repositorio.anosDisponiveis()).toEqual([2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033]);
  });

  it('simula R$ 1.000,00 de mercadoria em 2026', () => {
    const carga = simular.executar({ valorOperacaoCentavos: 100_000, ano: 2026, tipoOperacao: 'mercadoria' });
    expect(carga.total.centavos).toBe(27250);
    expect(carga.fase).toContain('Ano-teste');
  });

  it('simula R$ 1.000,00 de mercadoria em 2033 (sistema pleno)', () => {
    const carga = simular.executar({ valorOperacaoCentavos: 100_000, ano: 2033, tipoOperacao: 'mercadoria' });
    expect(carga.total.centavos).toBe(27000);
    expect(carga.itens.map((i) => i.tributo).sort()).toEqual(['CBS', 'IBS']);
  });

  it('a carga de serviços cai ao longo da transição conforme o ISS é extinto', () => {
    const em2026 = simular.executar({ valorOperacaoCentavos: 100_000, ano: 2026, tipoOperacao: 'servico' });
    const em2033 = simular.executar({ valorOperacaoCentavos: 100_000, ano: 2033, tipoOperacao: 'servico' });
    expect(em2033.itens.map((i) => i.tributo)).not.toContain('ISS');
    expect(em2026.total.centavos).toBeGreaterThan(0);
    expect(em2033.total.centavos).toBeGreaterThan(0);
  });

  it('rejeita ano fora do cronograma listando os disponíveis', () => {
    expect(() => simular.executar({ valorOperacaoCentavos: 100_000, ano: 2040, tipoOperacao: 'mercadoria' })).toThrow(
      AnoForaDoCronogramaError,
    );
  });
});
