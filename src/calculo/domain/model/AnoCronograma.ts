import { AnoInvalidoError } from '../erros';

/** Ano do cronograma de transição. A cobertura real (2026–2033) é validada pelo provedor de alíquotas. */
export class AnoCronograma {
  private constructor(readonly valor: number) {}

  static de(ano: number): AnoCronograma {
    if (!Number.isInteger(ano) || ano < 2020 || ano > 2100) {
      throw new AnoInvalidoError(ano);
    }
    return new AnoCronograma(ano);
  }
}
