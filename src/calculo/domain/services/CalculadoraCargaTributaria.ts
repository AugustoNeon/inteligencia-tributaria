import type { CargaTributaria, ItemCargaTributaria } from '../model/CargaTributaria';
import type { CronogramaAno } from '../model/CronogramaAno';
import { Dinheiro } from '../model/Dinheiro';
import type { TipoOperacao } from '../model/TipoOperacao';

/** Serviço de domínio puro: aplica as regras de cálculo v0 descritas em DOMAIN.md. */
export class CalculadoraCargaTributaria {
  calcular(valorOperacao: Dinheiro, tipoOperacao: TipoOperacao, cronograma: CronogramaAno): CargaTributaria {
    const incidentes = cronograma.tributos.filter((t) => t.incideSobre.includes(tipoOperacao));

    const brutos = new Map<string, Dinheiro>();
    for (const t of incidentes) {
      brutos.set(t.tributo, valorOperacao.multiplicar(t.aliquota));
    }

    // Compensações: o tributo compensável é pago normalmente, mas abate o tributo-alvo (piso zero).
    const devidos = new Map(brutos);
    for (const t of incidentes) {
      if (t.compensavelCom === undefined) continue;
      const alvo = devidos.get(t.compensavelCom);
      if (alvo === undefined) continue;
      devidos.set(t.compensavelCom, alvo.subtrairAteZero(brutos.get(t.tributo)!));
    }

    const itens: ItemCargaTributaria[] = incidentes.map((t) => ({
      tributo: t.tributo,
      aliquota: t.aliquota,
      valorBruto: brutos.get(t.tributo)!,
      valorDevido: devidos.get(t.tributo)!,
      ...(t.compensavelCom !== undefined ? { compensavelCom: t.compensavelCom } : {}),
      estimativa: t.estimativa,
    }));

    const total = itens.reduce((acc, item) => acc.somar(item.valorDevido), Dinheiro.zero());

    return {
      ano: cronograma.ano,
      fase: cronograma.fase,
      tipoOperacao,
      valorOperacao,
      itens,
      total,
      aliquotaEfetiva: valorOperacao.centavos === 0 ? 0 : total.centavos / valorOperacao.centavos,
      contemEstimativas: itens.some((item) => item.estimativa),
    };
  }
}
