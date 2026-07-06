import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const executar = promisify(execFile);

export const BASE_OFICIAL = 'https://piloto-cbs.tributos.gov.br/servico/calculadora-consumo/api';

/**
 * Transporte via curl: o WAF do serviço rejeita o cliente HTTP do Node,
 * mas aceita o curl (presente por padrão no Windows 10+/macOS/Linux).
 * Uso exclusivo em testes/scripts de desenvolvimento (ADR-0005) — nunca em runtime.
 */
export async function chamarOficial(caminho: string, corpo?: unknown): Promise<unknown> {
  const argumentos = ['-sS', '--max-time', '20', '-H', 'accept: application/json'];
  if (corpo !== undefined) {
    argumentos.push('-X', 'POST', '-H', 'Content-Type: application/json', '-d', JSON.stringify(corpo));
  }
  argumentos.push(`${BASE_OFICIAL}${caminho}`);
  const { stdout } = await executar('curl', argumentos);
  try {
    return JSON.parse(stdout);
  } catch {
    throw new Error(`Resposta não-JSON da calculadora oficial (WAF/proxy?): ${stdout.slice(0, 120)}`);
  }
}

/** true quando a API oficial está acessível desta máquina/rede. */
export async function apiOficialDisponivel(): Promise<boolean> {
  try {
    const versao = (await chamarOficial('/calculadora/dados-abertos/versao')) as { versaoDb?: unknown };
    return typeof versao.versaoDb === 'string';
  } catch {
    return false;
  }
}
