/**
 * Sincroniza as alíquotas de CBS/IBS do config/tax_rates.json com os dados
 * abertos da calculadora oficial da reforma (Piloto RTC — Receita Federal).
 *
 * Uso:  npm run atualizar-aliquotas
 *
 * O script NÃO roda em runtime do site (ADR-0005): é ferramenta de
 * desenvolvimento. O resultado deve ser revisado (git diff) e commitado.
 * ICMS/ISS/PIS-COFINS não são tocados (sistema antigo não está na API).
 */
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

const executar = promisify(execFile);

const BASE = 'https://piloto-cbs.tributos.gov.br/servico/calculadora-consumo/api/calculadora/dados-abertos';
// Referências de amostragem para o IBS (alíquota padrão/de referência é nacional no piloto).
const CODIGO_UF = 35; // São Paulo
const CODIGO_MUNICIPIO = 3550308; // São Paulo/SP
const CAMINHO_CONFIG = resolve(process.cwd(), 'config/tax_rates.json');

// O WAF do serviço rejeita o cliente HTTP do Node (fingerprint), mas aceita o curl,
// presente por padrão no Windows 10+/macOS/Linux. Usamos curl como transporte.
async function buscarJson(url) {
  const { stdout } = await executar('curl', ['-sS', '--max-time', '15', '-H', 'accept: application/json', url]);
  try {
    return JSON.parse(stdout);
  } catch {
    throw new Error(`Resposta não-JSON de ${url} (bloqueio de WAF/proxy?): ${stdout.slice(0, 120)}`);
  }
}

function paraFracao(percentual) {
  return Number((percentual / 100).toFixed(6));
}

const config = JSON.parse(readFileSync(CAMINHO_CONFIG, 'utf-8'));
const anos = Object.keys(config.anos).sort();

console.log(`Consultando o Piloto RTC para ${anos.length} anos (${anos[0]}–${anos.at(-1)})...\n`);

const versao = await buscarJson(`${BASE}/versao`);
const mudancas = [];

for (const ano of anos) {
  const data = `${ano}-01-15`;
  const [uniao, uf, municipio] = await Promise.all([
    buscarJson(`${BASE}/aliquota-uniao?data=${data}`),
    buscarJson(`${BASE}/aliquota-uf?codigoUf=${CODIGO_UF}&data=${data}`),
    buscarJson(`${BASE}/aliquota-municipio?codigoMunicipio=${CODIGO_MUNICIPIO}&data=${data}`),
  ]);

  const cbs = paraFracao(uniao.aliquotaReferencia);
  const ibs = paraFracao(uf.aliquotaReferencia + municipio.aliquotaReferencia);
  const fonte = `Piloto RTC dados abertos (banco ${versao.versaoDb}), consulta com data=${data}`;

  for (const tributo of config.anos[ano].tributos) {
    const novo = tributo.tributo === 'CBS' ? cbs : tributo.tributo === 'IBS' ? ibs : null;
    if (novo === null) continue;
    if (tributo.aliquota !== novo) {
      mudancas.push(`${ano} ${tributo.tributo}: ${tributo.aliquota} -> ${novo}`);
      tributo.aliquota = novo;
    }
    tributo.fonte = fonte;
  }
  console.log(`${ano}: CBS ${(cbs * 100).toFixed(2)}% · IBS ${(ibs * 100).toFixed(2)}% (UF ${uf.aliquotaReferencia} + mun ${municipio.aliquotaReferencia})`);
}

config.fonteOficial = {
  servico: 'Calculadora da Reforma Tributária do Consumo (Piloto RTC) — Receita Federal',
  url: 'https://piloto-cbs.tributos.gov.br/servico/calculadora-consumo/',
  versaoApp: versao.versaoApp,
  versaoDb: versao.versaoDb,
  dataVersaoDb: versao.dataVersaoDb,
  consultadoEm: new Date().toISOString().slice(0, 10),
  amostraIbs: `UF ${CODIGO_UF} (SP) + município ${CODIGO_MUNICIPIO} (São Paulo) — alíquotas padrão/de referência`,
};
config.atualizadoEm = new Date().toISOString().slice(0, 10);

writeFileSync(CAMINHO_CONFIG, JSON.stringify(config, null, 2) + '\n', 'utf-8');

console.log(`\n${mudancas.length} alíquota(s) alterada(s):`);
for (const m of mudancas) console.log('  ' + m);
console.log('\nConfig gravado. Revise o diff, rode `npm test` (expectativas podem mudar) e commite.');
