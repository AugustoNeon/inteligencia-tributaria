import { describe, expect, it } from 'vitest';

import type { CronogramaAno } from '../model/CronogramaAno';
import { Dinheiro } from '../model/Dinheiro';
import type { RegimeTributario } from '../model/RegimeTributario';
import { CalculadoraCargaTributaria } from './CalculadoraCargaTributaria';

const calculadora = new CalculadoraCargaTributaria();

const anoTeste2026: CronogramaAno = {
  ano: 2026,
  fase: 'Ano-teste',
  tributos: [
    { tributo: 'PIS/COFINS', aliquota: 0.0925, incideSobre: ['mercadoria', 'servico'], estimativa: false },
    { tributo: 'ICMS', aliquota: 0.18, incideSobre: ['mercadoria'], estimativa: true },
    { tributo: 'ISS', aliquota: 0.03, incideSobre: ['servico'], estimativa: true },
    { tributo: 'CBS', aliquota: 0.009, incideSobre: ['mercadoria', 'servico'], compensavelCom: 'PIS/COFINS', estimativa: false },
    { tributo: 'IBS', aliquota: 0.001, incideSobre: ['mercadoria', 'servico'], compensavelCom: 'PIS/COFINS', estimativa: false },
  ],
};

const sistemaPleno2033: CronogramaAno = {
  ano: 2033,
  fase: 'Sistema pleno',
  tributos: [
    { tributo: 'CBS', aliquota: 0.088, incideSobre: ['mercadoria', 'servico'], estimativa: true },
    { tributo: 'IBS', aliquota: 0.177, incideSobre: ['mercadoria', 'servico'], estimativa: true },
  ],
};

describe('CalculadoraCargaTributaria', () => {
  it('calcula mercadoria em 2026 com CBS/IBS compensando PIS/COFINS', () => {
    const carga = calculadora.calcular(Dinheiro.deReais(1000), 'mercadoria', anoTeste2026);

    const porTributo = Object.fromEntries(carga.itens.map((i) => [i.tributo, i]));
    expect(porTributo['PIS/COFINS'].valorBruto.centavos).toBe(9250);
    expect(porTributo['PIS/COFINS'].valorDevido.centavos).toBe(8250); // 9250 − 900 (CBS) − 100 (IBS)
    expect(porTributo['CBS'].valorDevido.centavos).toBe(900);
    expect(porTributo['IBS'].valorDevido.centavos).toBe(100);
    expect(porTributo['ICMS'].valorDevido.centavos).toBe(18000);
    expect(carga.total.centavos).toBe(27250);
    expect(carga.aliquotaEfetiva).toBeCloseTo(0.2725, 6);
  });

  it('não aplica ICMS a serviço nem ISS a mercadoria', () => {
    const servico = calculadora.calcular(Dinheiro.deReais(1000), 'servico', anoTeste2026);
    const tributos = servico.itens.map((i) => i.tributo);
    expect(tributos).toContain('ISS');
    expect(tributos).not.toContain('ICMS');
    expect(servico.total.centavos).toBe(12250); // 8250 + 3000 (ISS) + 900 + 100
  });

  it('calcula o sistema pleno de 2033 sem tributos legados', () => {
    const carga = calculadora.calcular(Dinheiro.deReais(1000), 'mercadoria', sistemaPleno2033);
    expect(carga.itens).toHaveLength(2);
    expect(carga.total.centavos).toBe(26500); // 8800 + 17700
    expect(carga.contemEstimativas).toBe(true);
  });

  it('compensação nunca deixa o tributo-alvo negativo', () => {
    const cronograma: CronogramaAno = {
      ano: 2026,
      fase: 'sintético',
      tributos: [
        { tributo: 'ALVO', aliquota: 0.001, incideSobre: ['mercadoria'], estimativa: false },
        { tributo: 'GRANDE', aliquota: 0.05, incideSobre: ['mercadoria'], compensavelCom: 'ALVO', estimativa: false },
      ],
    };
    const carga = calculadora.calcular(Dinheiro.deReais(1000), 'mercadoria', cronograma);
    const alvo = carga.itens.find((i) => i.tributo === 'ALVO')!;
    expect(alvo.valorDevido.centavos).toBe(0);
    expect(carga.total.centavos).toBe(5000); // só o tributo GRANDE
  });

  const reducao60: RegimeTributario = {
    codigo: '200029',
    rotulo: 'Serviços de saúde',
    descricao: 'teste',
    aplicaA: ['mercadoria', 'servico'],
    reducao: { CBS: 0.6, IBS: 0.6 },
  };

  const aliquotaZero: RegimeTributario = {
    codigo: '200003',
    rotulo: 'Cesta básica nacional',
    descricao: 'teste',
    aplicaA: ['mercadoria'],
    reducao: { CBS: 1, IBS: 1 },
  };

  it('regime de -60% reduz CBS/IBS no sistema pleno de 2033', () => {
    const carga = calculadora.calcular(Dinheiro.deReais(1000), 'mercadoria', sistemaPleno2033, reducao60);
    const porTributo = Object.fromEntries(carga.itens.map((i) => [i.tributo, i]));
    // 100000 × 0.088 × 0.4 = 3520; 100000 × 0.177 × 0.4 = 7080
    expect(porTributo['CBS'].valorDevido.centavos).toBe(3520);
    expect(porTributo['IBS'].valorDevido.centavos).toBe(7080);
    expect(porTributo['CBS'].reducao).toBe(0.6);
    expect(carga.total.centavos).toBe(10600);
    expect(carga.regime).toEqual({ codigo: '200029', rotulo: 'Serviços de saúde' });
  });

  it('alíquota zero (cesta básica) zera CBS/IBS no sistema pleno', () => {
    const carga = calculadora.calcular(Dinheiro.deReais(1000), 'mercadoria', sistemaPleno2033, aliquotaZero);
    expect(carga.total.centavos).toBe(0);
  });

  it('em 2026 o regime não altera a carga (novos tributos são neutros/compensáveis)', () => {
    const semRegime = calculadora.calcular(Dinheiro.deReais(1000), 'mercadoria', anoTeste2026);
    const comRegime = calculadora.calcular(Dinheiro.deReais(1000), 'mercadoria', anoTeste2026, reducao60);
    expect(comRegime.total.centavos).toBe(semRegime.total.centavos);
    expect(comRegime.total.centavos).toBe(27250);
  });

  it('operação de valor zero tem carga zero e alíquota efetiva zero', () => {
    const carga = calculadora.calcular(Dinheiro.zero(), 'mercadoria', anoTeste2026);
    expect(carga.total.centavos).toBe(0);
    expect(carga.aliquotaEfetiva).toBe(0);
  });

  it('arredonda cada tributo ao centavo', () => {
    const carga = calculadora.calcular(Dinheiro.deCentavos(1), 'mercadoria', sistemaPleno2033);
    // 1 centavo × 0.088 = 0.088 → 0; 1 × 0.177 = 0.177 → 0
    expect(carga.total.centavos).toBe(0);
  });
});
