import { ArquivoDeIbsLocaisInvalidoError } from '../domain/erros';
import type { AliquotaLocalAno, MunicipioLocal, UfLocal } from '../domain/model/IbsLocais';

/**
 * Camada anticorrupção: valida o JSON de IBS por localidade (sincronizado do
 * Piloto RTC) e o converte para o modelo do domínio. TOLERA catálogo parcial —
 * o sync é retomável e pode ter sido interrompido pelo WAF: UF sem capital ou
 * sem anos sincronizados é válida (simplesmente não gera ajuste na simulação).
 */
export function validarIbsLocais(dados: unknown): UfLocal[] {
  const brutos = (dados as { ufs?: unknown } | null)?.ufs;
  if (!Array.isArray(brutos)) {
    throw new ArquivoDeIbsLocaisInvalidoError('campo "ufs" ausente ou inválido');
  }

  const ufs = brutos.map((u, i) => validarUf(u, i));

  const siglas = new Set<string>();
  for (const uf of ufs) {
    if (siglas.has(uf.sigla)) throw new ArquivoDeIbsLocaisInvalidoError(`sigla duplicada: "${uf.sigla}"`);
    siglas.add(uf.sigla);
  }
  return ufs;
}

function validarUf(valor: unknown, i: number): UfLocal {
  const e = valor as Record<string, unknown>;
  if (typeof e.sigla !== 'string' || e.sigla.length === 0) {
    throw new ArquivoDeIbsLocaisInvalidoError(`UF #${i}: "sigla" inválida`);
  }
  if (typeof e.nome !== 'string' || e.nome.length === 0 || typeof e.codigo !== 'number') {
    throw new ArquivoDeIbsLocaisInvalidoError(`UF ${e.sigla}: "nome"/"codigo" inválidos`);
  }

  const municipios = Array.isArray(e.municipios) ? e.municipios : [];
  const capitalBruta = municipios
    .map((m) => m as Record<string, unknown>)
    .find((m) => m.capital === true);

  return {
    codigo: e.codigo,
    sigla: e.sigla,
    nome: e.nome,
    ibsUfPorAno: validarAliquotasPorAno(e.ibsUfPorAno, `UF ${e.sigla}`),
    ...(capitalBruta !== undefined ? { capital: validarMunicipio(capitalBruta, e.sigla) } : {}),
  };
}

function validarMunicipio(e: Record<string, unknown>, sigla: string): MunicipioLocal {
  if (typeof e.codigo !== 'number' || typeof e.nome !== 'string' || e.nome.length === 0) {
    throw new ArquivoDeIbsLocaisInvalidoError(`capital de ${sigla}: "codigo"/"nome" inválidos`);
  }
  return { codigo: e.codigo, nome: e.nome, ibsMunPorAno: validarAliquotasPorAno(e.ibsMunPorAno, `capital de ${sigla}`) };
}

function validarAliquotasPorAno(valor: unknown, contexto: string): ReadonlyMap<number, AliquotaLocalAno> {
  const mapa = new Map<number, AliquotaLocalAno>();
  if (valor === undefined || valor === null) return mapa; // ainda não sincronizado
  if (typeof valor !== 'object') throw new ArquivoDeIbsLocaisInvalidoError(`${contexto}: alíquotas por ano inválidas`);

  for (const [chave, bruto] of Object.entries(valor as Record<string, unknown>)) {
    const ano = Number(chave);
    if (!Number.isInteger(ano)) throw new ArquivoDeIbsLocaisInvalidoError(`${contexto}: ano inválido "${chave}"`);
    const a = bruto as Record<string, unknown>;
    if (
      typeof a.aliquota !== 'number' || a.aliquota < 0 || a.aliquota >= 1 ||
      typeof a.referencia !== 'number' || a.referencia < 0 || a.referencia >= 1 ||
      typeof a.temPropria !== 'boolean'
    ) {
      throw new ArquivoDeIbsLocaisInvalidoError(`${contexto}, ano ${ano}: alíquota fora de [0, 1) ou campos ausentes`);
    }
    mapa.set(ano, { aliquota: a.aliquota, referencia: a.referencia, temPropria: a.temPropria });
  }
  return mapa;
}
