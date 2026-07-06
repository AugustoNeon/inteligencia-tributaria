/** Determina quais tributos legados incidem durante a transição (ICMS × ISS). */
export type TipoOperacao = 'mercadoria' | 'servico';

export const TIPOS_OPERACAO: readonly TipoOperacao[] = ['mercadoria', 'servico'];

export function ehTipoOperacao(valor: unknown): valor is TipoOperacao {
  return typeof valor === 'string' && (TIPOS_OPERACAO as readonly string[]).includes(valor);
}
