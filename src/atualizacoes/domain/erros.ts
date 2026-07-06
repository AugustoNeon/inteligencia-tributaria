export class FonteDeAtualizacoesIndisponivelError extends Error {
  constructor(detalhe: string) {
    super(`Fonte de atualizações oficiais indisponível: ${detalhe}`);
    this.name = 'FonteDeAtualizacoesIndisponivelError';
  }
}
