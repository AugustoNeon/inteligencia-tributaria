const formatoReais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const formatoPercentual = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
});

export function formatarCentavos(centavos: number): string {
  return formatoReais.format(centavos / 100);
}

export function formatarAliquota(fracao: number): string {
  return formatoPercentual.format(fracao);
}

const formatoPercentualCompacto = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

/** Versão curta ("26,8%") para espaços apertados como a linha do tempo. */
export function formatarAliquotaCompacta(fracao: number): string {
  return formatoPercentualCompacto.format(fracao);
}

/**
 * Converte texto pt-BR ("10.000,50", "R$ 1000", "2500,00") em centavos.
 * Retorna null para entrada não interpretável ou negativa.
 */
export function textoParaCentavos(texto: string): number | null {
  const limpo = texto.replace(/[R$\s]/g, '');
  if (limpo.length === 0) return null;
  const normalizado = limpo.replace(/\./g, '').replace(',', '.');
  if (!/^\d+(\.\d{0,2})?$/.test(normalizado)) return null;
  const reais = Number(normalizado);
  if (!Number.isFinite(reais) || reais < 0) return null;
  return Math.round(reais * 100);
}

/** Formata centavos como texto de campo ("10.000,00"), sem o símbolo R$. */
export function centavosParaTexto(centavos: number): string {
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    centavos / 100,
  );
}

/** Formata uma fração como texto de campo de percentual ("0.185" → "18,5"), sem o símbolo %. */
export function fracaoParaTextoPercentual(fracao: number): string {
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(fracao * 100);
}

/**
 * Converte texto de percentual pt-BR ("18,5", "18.5%", "20") em fração (0.185).
 * Retorna null para entrada não interpretável ou fora de [0%, 100%).
 */
export function textoParaFracaoPercentual(texto: string): number | null {
  const limpo = texto.replace(/[%\s]/g, '').replace(',', '.');
  if (limpo.length === 0 || !/^\d+(\.\d+)?$/.test(limpo)) return null;
  const percentual = Number(limpo);
  if (!Number.isFinite(percentual) || percentual < 0 || percentual >= 100) return null;
  return percentual / 100;
}
