/**
 * Sincroniza as alíquotas de IBS por UF e capital com os dados abertos da
 * calculadora oficial (Piloto RTC — Receita Federal), gravando em
 * config/ibs_locais.json.
 *
 * Uso:  npm run atualizar-ibs-locais            (incremental: preenche o que falta)
 *       npm run atualizar-ibs-locais -- --force (reconsulta tudo)
 *
 * Desenho (ADR-0005 se aplica igual):
 * - Dev-only; nunca roda em runtime do site (CORS + WAF).
 * - Transporte via curl (o WAF rejeita o cliente HTTP do Node).
 * - Throttle entre chamadas + retomável: o próprio config é o estado. Se o WAF
 *   bloquear no meio, rode de novo mais tarde — só busca o que falta.
 * - Só sincroniza os anos em que o IBS de fato varia (estimativa=true no
 *   tax_rates.json, i.e. 2029–2033). Em 2026–2028 o IBS é fixado em lei
 *   (0,1% nacional) — consultar cada ente seria desperdício de cota do WAF.
 * - Ordem por ano decrescente (2033 primeiro): um bloqueio no meio ainda deixa
 *   as alíquotas plenas de todos os locais completas.
 * - Alíquota efetiva do ente = aliquotaPropria aplicada sobre a referência
 *   conforme formaAplicacao (SUBSTITUICAO/ACRESCIMO/DECRESCIMO); sem própria,
 *   vale a referência nacional.
 */
import { execFile } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

const executar = promisify(execFile);

const BASE = 'https://piloto-cbs.tributos.gov.br/servico/calculadora-consumo/api/calculadora/dados-abertos';
const CAMINHO_CONFIG = resolve(process.cwd(), 'config/ibs_locais.json');
const CAMINHO_TAX_RATES = resolve(process.cwd(), 'config/tax_rates.json');
const FORCE = process.argv.includes('--force');
const PAUSA_MS = 320;

// Códigos IBGE das capitais. São identificadores públicos estáveis (não dado
// fiscal); ainda assim o script VERIFICA cada um contra a lista oficial
// /ufs/municipios e aborta se algum não existir — o nome gravado é o oficial.
const CAPITAIS = {
  RO: 1100205, AC: 1200401, AM: 1302603, RR: 1400100, PA: 1501402, AP: 1600303,
  TO: 1721000, MA: 2111300, PI: 2211001, CE: 2304400, RN: 2408102, PB: 2507507,
  PE: 2611606, AL: 2704302, SE: 2800308, BA: 2927408, MG: 3106200, ES: 3205309,
  RJ: 3304557, SP: 3550308, PR: 4106902, SC: 4205407, RS: 4314902, MS: 5002704,
  MT: 5103403, GO: 5208707, DF: 5300108,
};

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function buscarJson(url) {
  const { stdout } = await executar('curl', ['-sS', '--max-time', '15', '-H', 'accept: application/json', url]);
  try {
    return JSON.parse(stdout);
  } catch {
    throw new Error(`Resposta não-JSON de ${url} (bloqueio de WAF/proxy?): ${stdout.slice(0, 120)}`);
  }
}

function fracao(percentual) {
  return Number((percentual / 100).toFixed(6));
}

/** Alíquota efetiva do ente: própria aplicada sobre a referência conforme formaAplicacao. */
function aliquotaEfetiva(resposta, contexto) {
  const ref = resposta.aliquotaReferencia;
  const propria = resposta.aliquotaPropria;
  if (typeof ref !== 'number') throw new Error(`${contexto}: resposta sem aliquotaReferencia`);
  if (propria === null || propria === undefined || propria === 0) {
    return { aliquota: fracao(ref), referencia: fracao(ref), temPropria: false };
  }
  const forma = resposta.formaAplicacao;
  let efetiva;
  if (forma === 'SUBSTITUICAO') efetiva = propria;
  else if (forma === 'ACRESCIMO') efetiva = ref + propria;
  else if (forma === 'DECRESCIMO') efetiva = ref - propria;
  else throw new Error(`${contexto}: formaAplicacao desconhecida "${forma}" com alíquota própria ${propria}`);
  return {
    aliquota: fracao(efetiva),
    referencia: fracao(ref),
    propria: fracao(propria),
    formaAplicacao: forma,
    temPropria: true,
  };
}

// ---- estado (o config é o checkpoint de retomada) ----
const config = existsSync(CAMINHO_CONFIG) && !FORCE
  ? JSON.parse(readFileSync(CAMINHO_CONFIG, 'utf-8'))
  : { versao: '1.0.0', ufs: [] };

function salvar() {
  config.atualizadoEm = new Date().toISOString().slice(0, 10);
  writeFileSync(CAMINHO_CONFIG, JSON.stringify(config, null, 2) + '\n', 'utf-8');
}

// Anos que valem consulta: aqueles em que o IBS não está fixado em lei.
const taxRates = JSON.parse(readFileSync(CAMINHO_TAX_RATES, 'utf-8'));
const anosVariaveis = Object.entries(taxRates.anos)
  .filter(([, dados]) => dados.tributos.some((t) => t.tributo === 'IBS' && t.estimativa === true))
  .map(([ano]) => Number(ano))
  .sort((a, b) => b - a); // decrescente: pleno primeiro

console.log(`Anos a sincronizar (IBS variável): ${anosVariaveis.join(', ')}`);

let chamadas = 0;
async function consultar(url) {
  chamadas += 1;
  await dormir(PAUSA_MS);
  return buscarJson(url);
}

try {
  const versao = await consultar(`${BASE}/versao`);
  config.fonteOficial = {
    servico: 'Calculadora da Reforma Tributária do Consumo (Piloto RTC) — Receita Federal',
    catalogo: 'Dados abertos: aliquota-uf e aliquota-municipio por ente e data',
    versaoDb: versao.versaoDb,
    dataVersaoDb: versao.dataVersaoDb,
    consultadoEm: new Date().toISOString().slice(0, 10),
    obs: 'Alíquota efetiva por ente: aliquotaPropria aplicada sobre a referência conforme formaAplicacao; sem própria, vale a referência nacional. Anos 2026–2028 não são consultados (IBS fixado em lei, 0,1% nacional). Capitais apenas nesta versão; demais municípios usam o fallback de UF na UI.',
  };

  // 1) Catálogo de UFs (uma chamada) — filtra entes que não são estados (ex.: EX/exterior).
  if (config.ufs.length === 0 || FORCE) {
    const ufs = await consultar(`${BASE}/ufs`);
    config.ufs = ufs
      .filter((u) => CAPITAIS[u.sigla] !== undefined)
      .sort((a, b) => a.sigla.localeCompare(b.sigla))
      .map((u) => ({ codigo: u.codigo, sigla: u.sigla, nome: u.nome, ibsUfPorAno: {}, municipios: [] }));
    console.log(`Catálogo: ${config.ufs.length} UFs (ignoradas: ${ufs.length - config.ufs.length})`);
    salvar();
  }

  // 2) Capital de cada UF, verificada contra a lista oficial de municípios.
  for (const uf of config.ufs) {
    if (uf.municipios.length > 0) continue; // já resolvida (retomada)
    const municipios = await consultar(`${BASE}/ufs/municipios?siglaUf=${uf.sigla}`);
    const capital = municipios.find((m) => m.codigo === CAPITAIS[uf.sigla]);
    if (!capital) {
      throw new Error(
        `${uf.sigla}: código de capital ${CAPITAIS[uf.sigla]} não está na lista oficial (${municipios.length} municípios). Corrija CAPITAIS no script.`,
      );
    }
    uf.municipios.push({ codigo: capital.codigo, nome: capital.nome, capital: true, ibsMunPorAno: {} });
    salvar();
    console.log(`${uf.sigla}: capital ${capital.nome} (${capital.codigo}) verificada`);
  }

  // 3) Alíquotas por ano (decrescente) — UF e capital; pula o que já existe.
  for (const ano of anosVariaveis) {
    const data = `${ano}-01-15`;
    for (const uf of config.ufs) {
      if (uf.ibsUfPorAno[ano] === undefined) {
        const resposta = await consultar(`${BASE}/aliquota-uf?codigoUf=${uf.codigo}&data=${data}`);
        uf.ibsUfPorAno[ano] = aliquotaEfetiva(resposta, `UF ${uf.sigla} ${ano}`);
        salvar();
      }
      const capital = uf.municipios[0];
      if (capital.ibsMunPorAno[ano] === undefined) {
        const resposta = await consultar(`${BASE}/aliquota-municipio?codigoMunicipio=${capital.codigo}&data=${data}`);
        capital.ibsMunPorAno[ano] = aliquotaEfetiva(resposta, `${capital.nome} ${ano}`);
        salvar();
      }
    }
    const comPropria = config.ufs.filter(
      (u) => u.ibsUfPorAno[ano]?.temPropria || u.municipios[0].ibsMunPorAno[ano]?.temPropria,
    );
    console.log(
      `${ano}: 27 UFs + 27 capitais ok · alíquota própria fixada: ${comPropria.length === 0 ? 'nenhum ente (todos na referência)' : comPropria.map((u) => u.sigla).join(', ')}`,
    );
  }

  console.log(`\nConcluído: ${chamadas} chamadas. Config gravado em config/ibs_locais.json.`);
  console.log('Revise o diff, rode `npm test` e commite.');
} catch (erro) {
  salvar();
  const pendentesUf = config.ufs.filter((u) => anosVariaveis.some((a) => u.ibsUfPorAno[a] === undefined)).length;
  console.error(`\n⚠ Interrompido após ${chamadas} chamadas: ${erro.message}`);
  console.error(
    `Progresso salvo (${config.ufs.length - pendentesUf}/${config.ufs.length} UFs completas). Rode de novo mais tarde para continuar de onde parou.`,
  );
  process.exitCode = 1;
}
