export class ValorMonetarioInvalidoError extends Error {
  constructor(valor: unknown) {
    super(`Valor monetário inválido: ${String(valor)} (esperado inteiro de centavos >= 0)`);
    this.name = 'ValorMonetarioInvalidoError';
  }
}

export class AnoInvalidoError extends Error {
  constructor(ano: unknown) {
    super(`Ano inválido: ${String(ano)}`);
    this.name = 'AnoInvalidoError';
  }
}

export class AnoForaDoCronogramaError extends Error {
  constructor(ano: number, disponiveis: number[]) {
    super(`Ano ${ano} fora do cronograma. Anos disponíveis: ${disponiveis.join(', ')}`);
    this.name = 'AnoForaDoCronogramaError';
  }
}

export class ArquivoDeAliquotasInvalidoError extends Error {
  constructor(detalhe: string) {
    super(`Arquivo de alíquotas inválido: ${detalhe}`);
    this.name = 'ArquivoDeAliquotasInvalidoError';
  }
}

export class ArquivoDeRegimesInvalidoError extends Error {
  constructor(detalhe: string) {
    super(`Arquivo de regimes tributários inválido: ${detalhe}`);
    this.name = 'ArquivoDeRegimesInvalidoError';
  }
}

export class RegimeDesconhecidoError extends Error {
  constructor(codigo: string, disponiveis: string[]) {
    super(`Regime "${codigo}" desconhecido. Códigos disponíveis: ${disponiveis.join(', ')}`);
    this.name = 'RegimeDesconhecidoError';
  }
}
