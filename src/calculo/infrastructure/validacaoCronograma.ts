import { ArquivoDeAliquotasInvalidoError } from '../domain/erros';
import type { AliquotaTributo, CronogramaAno } from '../domain/model/CronogramaAno';
import { ehTipoOperacao } from '../domain/model/TipoOperacao';

/**
 * Camada anticorrupção: valida dados externos (JSON de alíquotas) e os converte
 * para o modelo do domínio. Pura — usada tanto pelo adapter de arquivo (Node)
 * quanto pelo adapter em memória (navegador).
 */
export function validarCronogramas(dados: unknown): Map<number, CronogramaAno> {
  const anosBrutos = (dados as { anos?: unknown } | null)?.anos;
  if (typeof anosBrutos !== 'object' || anosBrutos === null) {
    throw new ArquivoDeAliquotasInvalidoError('campo "anos" ausente ou inválido');
  }

  const anos = new Map<number, CronogramaAno>();
  for (const [chave, valor] of Object.entries(anosBrutos)) {
    const ano = Number(chave);
    if (!Number.isInteger(ano)) {
      throw new ArquivoDeAliquotasInvalidoError(`chave de ano inválida: "${chave}"`);
    }
    anos.set(ano, validarAno(ano, valor));
  }
  return anos;
}

function validarAno(ano: number, valor: unknown): CronogramaAno {
  const entrada = valor as { fase?: unknown; tributos?: unknown };
  if (typeof entrada.fase !== 'string' || !Array.isArray(entrada.tributos)) {
    throw new ArquivoDeAliquotasInvalidoError(`ano ${ano}: "fase" ou "tributos" ausentes/inválidos`);
  }

  const tributos: AliquotaTributo[] = entrada.tributos.map((t: unknown, i: number) => {
    const e = t as Record<string, unknown>;
    if (typeof e.tributo !== 'string' || e.tributo.length === 0) {
      throw new ArquivoDeAliquotasInvalidoError(`ano ${ano}, tributo #${i}: nome inválido`);
    }
    if (typeof e.aliquota !== 'number' || e.aliquota < 0 || e.aliquota >= 1) {
      throw new ArquivoDeAliquotasInvalidoError(`ano ${ano}, ${e.tributo}: alíquota fora de [0, 1)`);
    }
    if (!Array.isArray(e.incideSobre) || e.incideSobre.length === 0 || !e.incideSobre.every(ehTipoOperacao)) {
      throw new ArquivoDeAliquotasInvalidoError(`ano ${ano}, ${e.tributo}: "incideSobre" inválido`);
    }
    if (e.compensavelCom !== undefined && typeof e.compensavelCom !== 'string') {
      throw new ArquivoDeAliquotasInvalidoError(`ano ${ano}, ${e.tributo}: "compensavelCom" inválido`);
    }
    if (typeof e.estimativa !== 'boolean') {
      throw new ArquivoDeAliquotasInvalidoError(`ano ${ano}, ${e.tributo}: "estimativa" obrigatório (boolean)`);
    }
    return {
      tributo: e.tributo,
      aliquota: e.aliquota,
      incideSobre: e.incideSobre,
      ...(e.compensavelCom !== undefined ? { compensavelCom: e.compensavelCom } : {}),
      estimativa: e.estimativa,
    };
  });

  return { ano, fase: entrada.fase, tributos };
}
