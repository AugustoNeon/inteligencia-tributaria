import { describe, expect, it } from 'vitest';

import { AliquotaIbsManualInvalidaError } from '../erros';
import type { CronogramaAno } from '../model/CronogramaAno';
import type { UfLocal } from '../model/IbsLocais';
import { ajusteIbsDeLocal, ajusteIbsManual } from './ibsLocal';

/** Cronograma base sintético com a mesma estrutura do config real. */
const cronogramas: CronogramaAno[] = [
  {
    ano: 2026,
    fase: 'Ano-teste',
    tributos: [{ tributo: 'IBS', aliquota: 0.001, incideSobre: ['mercadoria'], estimativa: false }],
  },
  {
    ano: 2029,
    fase: 'Transição',
    tributos: [{ tributo: 'IBS', aliquota: 0.0185, incideSobre: ['mercadoria'], estimativa: true }],
  },
  {
    ano: 2031,
    fase: 'Transição',
    tributos: [{ tributo: 'IBS', aliquota: 0.0555, incideSobre: ['mercadoria'], estimativa: true }],
  },
  {
    ano: 2033,
    fase: 'Pleno',
    tributos: [{ tributo: 'IBS', aliquota: 0.185, incideSobre: ['mercadoria'], estimativa: true }],
  },
];

describe('ajusteIbsManual', () => {
  it('aplica a plena em 2033 e escalona os anos de transição pelo cronograma de referência', () => {
    const ajuste = ajusteIbsManual(0.2, cronogramas);
    expect(ajuste.get(2033)!.aliquota).toBeCloseTo(0.2, 10);
    expect(ajuste.get(2031)!.aliquota).toBeCloseTo(0.06, 10); // 20% × (0.0555/0.185)
    expect(ajuste.get(2029)!.aliquota).toBeCloseTo(0.02, 10);
    expect([...ajuste.values()].every((a) => a.estimativa === true)).toBe(true);
  });

  it('nunca ajusta anos fixados em lei (2026: IBS 0,1% para todos)', () => {
    const ajuste = ajusteIbsManual(0.2, cronogramas);
    expect(ajuste.has(2026)).toBe(false);
  });

  it('rejeita fração fora de [0, 1)', () => {
    expect(() => ajusteIbsManual(1, cronogramas)).toThrow(AliquotaIbsManualInvalidaError);
    expect(() => ajusteIbsManual(-0.1, cronogramas)).toThrow(AliquotaIbsManualInvalidaError);
    expect(() => ajusteIbsManual(Number.NaN, cronogramas)).toThrow(AliquotaIbsManualInvalidaError);
  });
});

function ufSintetica(anosUf: Record<number, [number, number]>, anosMun: Record<number, [number, number]>): UfLocal {
  const paraMapa = (r: Record<number, [number, number]>) =>
    new Map(
      Object.entries(r).map(([ano, [aliquota, referencia]]) => [
        Number(ano),
        { aliquota, referencia, temPropria: aliquota !== referencia },
      ]),
    );
  return {
    codigo: 43,
    sigla: 'RS',
    nome: 'Rio Grande do Sul',
    ibsUfPorAno: paraMapa(anosUf),
    capital: { codigo: 4314902, nome: 'Porto Alegre', ibsMunPorAno: paraMapa(anosMun) },
  };
}

describe('ajusteIbsDeLocal', () => {
  it('soma parte UF + parte capital nos anos sincronizados, preservando a flag do config base', () => {
    const uf = ufSintetica({ 2033: [0.17, 0.16], 2031: [0.051, 0.048] }, { 2033: [0.03, 0.025], 2031: [0.009, 0.0075] });
    const ajuste = ajusteIbsDeLocal(uf, 'capital', cronogramas);
    expect(ajuste.get(2033)!.aliquota).toBeCloseTo(0.2, 10);
    expect(ajuste.get(2031)!.aliquota).toBeCloseTo(0.06, 10);
    expect(ajuste.get(2033)!.estimativa).toBeUndefined(); // dado oficial: mantém a flag base
  });

  it("modo 'outro município' usa a referência municipal e força estimativa", () => {
    const uf = ufSintetica({ 2033: [0.17, 0.16] }, { 2033: [0.03, 0.025] });
    const ajuste = ajusteIbsDeLocal(uf, 'outro', cronogramas);
    expect(ajuste.get(2033)!.aliquota).toBeCloseTo(0.195, 10); // 0.17 + referência 0.025
    expect(ajuste.get(2033)!.estimativa).toBe(true);
  });

  it('escalona a plena do ente para anos ainda não sincronizados (marcados estimativa)', () => {
    const uf = ufSintetica({ 2033: [0.16, 0.16] }, { 2033: [0.025, 0.025] });
    const ajuste = ajusteIbsDeLocal(uf, 'capital', cronogramas);
    expect(ajuste.get(2033)!.aliquota).toBeCloseTo(0.185, 10);
    expect(ajuste.get(2031)!.aliquota).toBeCloseTo(0.0555, 10); // 0.185 × 0.3
    expect(ajuste.get(2031)!.estimativa).toBe(true); // derivado, não consultado
  });

  it('sem capital sincronizada, não gera ajuste algum (cai na referência nacional)', () => {
    const uf: UfLocal = { codigo: 43, sigla: 'RS', nome: 'Rio Grande do Sul', ibsUfPorAno: new Map() };
    expect(ajusteIbsDeLocal(uf, 'capital', cronogramas).size).toBe(0);
  });
});
