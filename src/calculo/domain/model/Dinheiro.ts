import { ValorMonetarioInvalidoError } from '../erros';

/** Valor monetário em centavos inteiros. Nunca use float para dinheiro fora daqui. */
export class Dinheiro {
  private constructor(readonly centavos: number) {}

  static deCentavos(centavos: number): Dinheiro {
    if (!Number.isSafeInteger(centavos) || centavos < 0) {
      throw new ValorMonetarioInvalidoError(centavos);
    }
    return new Dinheiro(centavos);
  }

  static deReais(reais: number): Dinheiro {
    if (!Number.isFinite(reais)) throw new ValorMonetarioInvalidoError(reais);
    return Dinheiro.deCentavos(Math.round(reais * 100));
  }

  static zero(): Dinheiro {
    return new Dinheiro(0);
  }

  somar(outro: Dinheiro): Dinheiro {
    return Dinheiro.deCentavos(this.centavos + outro.centavos);
  }

  /** Subtração com piso em zero — usada em compensações, que nunca geram crédito negativo. */
  subtrairAteZero(outro: Dinheiro): Dinheiro {
    return Dinheiro.deCentavos(Math.max(0, this.centavos - outro.centavos));
  }

  /** Multiplica por uma fração (ex.: alíquota), arredondando ao centavo. */
  multiplicar(fator: number): Dinheiro {
    if (!Number.isFinite(fator) || fator < 0) throw new ValorMonetarioInvalidoError(fator);
    return Dinheiro.deCentavos(Math.round(this.centavos * fator));
  }

  get reais(): number {
    return this.centavos / 100;
  }
}
