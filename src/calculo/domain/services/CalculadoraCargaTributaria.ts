import type { CargaTributaria, ItemCargaTributaria } from '../model/CargaTributaria';
import type { CronogramaAno } from '../model/CronogramaAno';
import { Dinheiro } from '../model/Dinheiro';
import { reducaoDoRegime, type RegimeTributario } from '../model/RegimeTributario';
import type { TipoOperacao } from '../model/TipoOperacao';

/** Serviço de domínio puro: aplica as regras de cálculo v0 descritas em DOMAIN.md. */
export class CalculadoraCargaTributaria {
  calcular(
    valorOperacao: Dinheiro,
    tipoOperacao: TipoOperacao,
    cronograma: CronogramaAno,
    regime?: RegimeTributario,
  ): CargaTributaria {
    const incidentes = cronograma.tributos.filter((t) => t.incideSobre.includes(tipoOperacao));

    const brutos = new Map<string, Dinheiro>();
    const reducoes = new Map<string, number>();
    for (const t of incidentes) {
      // O regime reduz só tributos que representam custo real. Um tributo
      // compensável (CBS/IBS em 2026) é neutro, então reduzi-lo não teria efeito
      // real e violaria a invariante 4 do DOMAIN.md (2026 é ano-teste neutro).
      const reducao = regime !== undefined && t.compensavelCom === undefined ? reducaoDoRegime(regime, t.tributo) : 0;
      reducoes.set(t.tributo, reducao);
      brutos.set(t.tributo, valorOperacao.multiplicar(t.aliquota * (1 - reducao)));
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
      reducao: reducoes.get(t.tributo)!,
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
      ...(regime !== undefined && regime.padrao !== true
        ? { regime: { codigo: regime.codigo, rotulo: regime.rotulo } }
        : {}),
    };
  }
}
