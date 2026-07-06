import { readFileSync } from 'node:fs';

import { ArquivoDeAliquotasInvalidoError } from '../domain/erros';
import { RepositorioAliquotasEmMemoria } from './RepositorioAliquotasEmMemoria';

/** Adapter Node: lê o cronograma de alíquotas de um JSON local (config/tax_rates.json). */
export class RepositorioAliquotasJson extends RepositorioAliquotasEmMemoria {
  constructor(caminhoArquivo: string) {
    let bruto: unknown;
    try {
      bruto = JSON.parse(readFileSync(caminhoArquivo, 'utf-8'));
    } catch (erro) {
      throw new ArquivoDeAliquotasInvalidoError(`falha ao ler/parsear ${caminhoArquivo}: ${String(erro)}`);
    }
    super(bruto);
  }
}
