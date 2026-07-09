import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import dadosReais from '../../../config/ibs_locais.json';
import { SimularCargaTributaria } from '../application/SimularCargaTributaria';
import { ArquivoDeIbsLocaisInvalidoError, UfDesconhecidaError } from '../domain/erros';
import { ProvedorComIbsLocal } from './ProvedorComIbsLocal';
import { RepositorioAliquotasJson } from './RepositorioAliquotasJson';
import { RepositorioIbsLocaisEmMemoria } from './RepositorioIbsLocaisEmMemoria';

describe('RepositorioIbsLocaisEmMemoria', () => {
  it('valida e carrega o config real, mesmo parcial (sync retomável)', () => {
    const repositorio = new RepositorioIbsLocaisEmMemoria(dadosReais);
    expect(repositorio.ufs().length).toBe(27);
    expect(repositorio.ufPorSigla('SP').nome.length).toBeGreaterThan(0);
    expect(() => repositorio.ufPorSigla('XX')).toThrow(UfDesconhecidaError);
  });

  it('rejeita config sem o campo "ufs"', () => {
    expect(() => new RepositorioIbsLocaisEmMemoria({})).toThrow(ArquivoDeIbsLocaisInvalidoError);
  });

  it('rejeita alíquota local fora de [0, 1)', () => {
    const dados = {
      ufs: [
        {
          codigo: 43,
          sigla: 'RS',
          nome: 'Rio Grande do Sul',
          ibsUfPorAno: { 2033: { aliquota: 16, referencia: 0.16, temPropria: false } },
          municipios: [],
        },
      ],
    };
    expect(() => new RepositorioIbsLocaisEmMemoria(dados)).toThrow(ArquivoDeIbsLocaisInvalidoError);
  });
});

describe('ProvedorComIbsLocal (integração com config/tax_rates.json)', () => {
  const base = new RepositorioAliquotasJson(resolve(process.cwd(), 'config/tax_rates.json'));

  it('substitui só o IBS e só nos anos com ajuste', () => {
    const ajustado = new ProvedorComIbsLocal(base, new Map([[2033, { aliquota: 0.2, estimativa: true }]]));
    const simular = new SimularCargaTributaria(ajustado);

    const em2033 = simular.executar({ valorOperacaoCentavos: 100_000, ano: 2033, tipoOperacao: 'mercadoria' });
    const ibs = em2033.itens.find((i) => i.tributo === 'IBS')!;
    const cbs = em2033.itens.find((i) => i.tributo === 'CBS')!;
    expect(ibs.aliquota).toBe(0.2);
    expect(ibs.valorDevido.centavos).toBe(20000);
    expect(cbs.aliquota).toBe(0.085); // CBS intocada

    // Ano sem ajuste passa intacto (referência nacional do config).
    const em2029 = simular.executar({ valorOperacaoCentavos: 100_000, ano: 2029, tipoOperacao: 'mercadoria' });
    expect(em2029.itens.find((i) => i.tributo === 'IBS')!.aliquota).toBe(0.0185);
  });
});
