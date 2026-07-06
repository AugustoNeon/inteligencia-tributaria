import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { SimularCargaTributaria } from '../application/SimularCargaTributaria';
import { RepositorioAliquotasJson } from '../infrastructure/RepositorioAliquotasJson';
import { apiOficialDisponivel, chamarOficial } from './clienteOficial';

/**
 * Testes de ouro (ADR-0005): comparam o nosso motor com a calculadora oficial
 * da reforma (Piloto RTC) para o destaque de CBS/IBS em tributação integral.
 * A suíte sonda a API e é PULADA por inteiro quando ela está inacessível
 * (offline, WAF, proxy corporativo) — aparece como "skipped", nunca quebra o build.
 */
const disponivel = await apiOficialDisponivel();

const simular = new SimularCargaTributaria(new RepositorioAliquotasJson(resolve(process.cwd(), 'config/tax_rates.json')));

const CENARIO = {
  valorCentavos: 100_000, // R$ 1.000,00
  ncmNeutro: '61091000', // camisetas — sem Imposto Seletivo, tributação integral
  municipio: 3550308, // São Paulo/SP (mesma amostra do script de sincronização)
  uf: 'SP',
};

interface RespostaOficial {
  objetos?: Array<{
    tribCalc?: { IBSCBS?: { gIBSCBS?: { vIBS?: string; gCBS?: { vCBS?: string } } } };
  }>;
}

async function calcularOficial(ano: number): Promise<{ cbsCentavos: number; ibsCentavos: number }> {
  const resposta = (await chamarOficial('/calculadora/regime-geral', {
    id: randomUUID(),
    versao: '1.0.0',
    dataHoraEmissao: `${ano}-01-15T10:00:00-03:00`,
    municipio: CENARIO.municipio,
    uf: CENARIO.uf,
    itens: [
      {
        numero: 1,
        ncm: CENARIO.ncmNeutro,
        baseCalculo: CENARIO.valorCentavos / 100,
        quantidade: 1,
        unidade: 'UN',
        cst: '000',
        cClassTrib: '000001',
      },
    ],
  })) as RespostaOficial;

  const grupo = resposta.objetos?.[0]?.tribCalc?.IBSCBS?.gIBSCBS;
  const cbs = Number(grupo?.gCBS?.vCBS);
  const ibs = Number(grupo?.vIBS);
  if (!Number.isFinite(cbs) || !Number.isFinite(ibs)) {
    throw new Error(`Resposta oficial sem vCBS/vIBS para ${ano}: ${JSON.stringify(resposta).slice(0, 300)}`);
  }
  return { cbsCentavos: Math.round(cbs * 100), ibsCentavos: Math.round(ibs * 100) };
}

describe.runIf(disponivel)('CalculadoraCargaTributaria × calculadora oficial (Piloto RTC)', () => {
  for (const ano of [2026, 2027, 2029, 2031, 2033]) {
    it(
      `${ano}: destaque de CBS/IBS bate com o oficial (±1 centavo)`,
      { timeout: 30_000 },
      async () => {
        const oficial = await calcularOficial(ano);
        const nossa = simular.executar({
          valorOperacaoCentavos: CENARIO.valorCentavos,
          ano,
          tipoOperacao: 'mercadoria',
        });

        const nossoCbs = nossa.itens.find((i) => i.tributo === 'CBS')?.valorBruto.centavos ?? NaN;
        const nossoIbs = nossa.itens.find((i) => i.tributo === 'IBS')?.valorBruto.centavos ?? NaN;

        expect(Math.abs(nossoCbs - oficial.cbsCentavos), `CBS ${ano}: nosso ${nossoCbs} × oficial ${oficial.cbsCentavos}`).toBeLessThanOrEqual(1);
        expect(Math.abs(nossoIbs - oficial.ibsCentavos), `IBS ${ano}: nosso ${nossoIbs} × oficial ${oficial.ibsCentavos}`).toBeLessThanOrEqual(1);
      },
    );
  }
});

describe.runIf(!disponivel)('validação contra a calculadora oficial', () => {
  it.skip('API oficial inacessível desta rede — suíte pulada (ver ADR-0005)', () => {});
});
