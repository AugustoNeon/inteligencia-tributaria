import type { CargaTributaria } from '../domain/model/CargaTributaria';
import { AnoCronograma } from '../domain/model/AnoCronograma';
import { Dinheiro } from '../domain/model/Dinheiro';
import type { RegimeTributario } from '../domain/model/RegimeTributario';
import type { TipoOperacao } from '../domain/model/TipoOperacao';
import type { ProvedorDeAliquotas } from '../domain/ports/ProvedorDeAliquotas';
import { CalculadoraCargaTributaria } from '../domain/services/CalculadoraCargaTributaria';

export interface ComandoSimulacao {
  valorOperacaoCentavos: number;
  ano: number;
  tipoOperacao: TipoOperacao;
  /** Regime tributário da operação; ausente = tributação integral. */
  regime?: RegimeTributario;
}

/** Caso de uso: simula a carga tributária de uma operação em um ano do cronograma. */
export class SimularCargaTributaria {
  constructor(
    private readonly aliquotas: ProvedorDeAliquotas,
    private readonly calculadora = new CalculadoraCargaTributaria(),
  ) {}

  executar(comando: ComandoSimulacao): CargaTributaria {
    const valor = Dinheiro.deCentavos(comando.valorOperacaoCentavos);
    const ano = AnoCronograma.de(comando.ano);
    const cronograma = this.aliquotas.aliquotasDoAno(ano);
    return this.calculadora.calcular(valor, comando.tipoOperacao, cronograma, comando.regime);
  }
}
