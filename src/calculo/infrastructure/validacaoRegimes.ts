import { ArquivoDeRegimesInvalidoError } from '../domain/erros';
import type { RegimeTributario } from '../domain/model/RegimeTributario';
import { ehTipoOperacao } from '../domain/model/TipoOperacao';

/**
 * Camada anticorrupção: valida o JSON de regimes tributários e o converte para
 * o modelo do domínio. Pura — usada pelo adapter em memória (navegador e testes).
 */
export function validarRegimes(dados: unknown): RegimeTributario[] {
  const brutos = (dados as { regimes?: unknown } | null)?.regimes;
  if (!Array.isArray(brutos) || brutos.length === 0) {
    throw new ArquivoDeRegimesInvalidoError('campo "regimes" ausente ou vazio');
  }

  const regimes = brutos.map((r, i) => validarRegime(r, i));

  const codigos = new Set<string>();
  for (const r of regimes) {
    if (codigos.has(r.codigo)) {
      throw new ArquivoDeRegimesInvalidoError(`código duplicado: "${r.codigo}"`);
    }
    codigos.add(r.codigo);
  }

  if (regimes.filter((r) => r.padrao).length !== 1) {
    throw new ArquivoDeRegimesInvalidoError('deve haver exatamente um regime com "padrao": true');
  }

  return regimes;
}

function validarRegime(valor: unknown, i: number): RegimeTributario {
  const e = valor as Record<string, unknown>;
  if (typeof e.codigo !== 'string' || e.codigo.length === 0) {
    throw new ArquivoDeRegimesInvalidoError(`regime #${i}: "codigo" inválido`);
  }
  if (typeof e.rotulo !== 'string' || e.rotulo.length === 0) {
    throw new ArquivoDeRegimesInvalidoError(`regime ${e.codigo}: "rotulo" inválido`);
  }
  if (typeof e.descricao !== 'string' || e.descricao.length === 0) {
    throw new ArquivoDeRegimesInvalidoError(`regime ${e.codigo}: "descricao" inválido`);
  }
  if (!Array.isArray(e.aplicaA) || e.aplicaA.length === 0 || !e.aplicaA.every(ehTipoOperacao)) {
    throw new ArquivoDeRegimesInvalidoError(`regime ${e.codigo}: "aplicaA" inválido`);
  }
  if (typeof e.reducao !== 'object' || e.reducao === null) {
    throw new ArquivoDeRegimesInvalidoError(`regime ${e.codigo}: "reducao" ausente`);
  }
  for (const [tributo, fracao] of Object.entries(e.reducao as Record<string, unknown>)) {
    if (typeof fracao !== 'number' || fracao < 0 || fracao > 1) {
      throw new ArquivoDeRegimesInvalidoError(`regime ${e.codigo}, ${tributo}: redução fora de [0, 1]`);
    }
  }
  if (e.padrao !== undefined && typeof e.padrao !== 'boolean') {
    throw new ArquivoDeRegimesInvalidoError(`regime ${e.codigo}: "padrao" deve ser boolean`);
  }

  return {
    codigo: e.codigo,
    rotulo: e.rotulo,
    descricao: e.descricao,
    aplicaA: e.aplicaA,
    reducao: e.reducao as Record<string, number>,
    ...(e.padrao === true ? { padrao: true } : {}),
  };
}
