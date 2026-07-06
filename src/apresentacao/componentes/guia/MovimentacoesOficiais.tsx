import { useCallback, useEffect, useMemo, useState } from 'react';

import { BuscarAtualizacoesRecentes } from '../../../atualizacoes/application/BuscarAtualizacoesRecentes';
import type { AtualizacaoOficial } from '../../../atualizacoes/domain/model/AtualizacaoOficial';
import { filtrarAtualizacoes } from '../../../atualizacoes/domain/services/filtrarAtualizacoes';
import { FonteCamaraDeputados } from '../../../atualizacoes/infrastructure/FonteCamaraDeputados';
import { DOCUMENTOS_OFICIAIS } from '../../../conteudo';

const casoDeUso = new BuscarAtualizacoesRecentes(new FonteCamaraDeputados());

const CHAVE_CACHE = 'atualizacoes-camara-v1';
const VALIDADE_CACHE_MS = 30 * 60 * 1000;

interface CacheAtualizacoes {
  quando: number;
  itens: AtualizacaoOficial[];
}

type Estado =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'ok'; itens: AtualizacaoOficial[]; consultadoEm: number };

function lerCache(): CacheAtualizacoes | null {
  try {
    const bruto = sessionStorage.getItem(CHAVE_CACHE);
    if (bruto === null) return null;
    const cache = JSON.parse(bruto) as CacheAtualizacoes;
    if (Date.now() - cache.quando > VALIDADE_CACHE_MS) return null;
    return cache;
  } catch {
    return null;
  }
}

function gravarCache(itens: AtualizacaoOficial[]): void {
  try {
    sessionStorage.setItem(CHAVE_CACHE, JSON.stringify({ quando: Date.now(), itens }));
  } catch {
    // sessionStorage indisponível (modo privado etc.) — sem cache, sem drama
  }
}

function useAtualizacoes() {
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' });

  const carregar = useCallback(async (forcar: boolean) => {
    if (!forcar) {
      const cache = lerCache();
      if (cache !== null) {
        setEstado({ status: 'ok', itens: cache.itens, consultadoEm: cache.quando });
        return;
      }
    }
    setEstado({ status: 'carregando' });
    try {
      const itens = await casoDeUso.executar();
      gravarCache(itens);
      setEstado({ status: 'ok', itens, consultadoEm: Date.now() });
    } catch {
      setEstado({ status: 'erro' });
    }
  }, []);

  useEffect(() => {
    void carregar(false);
  }, [carregar]);

  return { estado, recarregar: () => void carregar(true) };
}

export function MovimentacoesOficiais() {
  const { estado, recarregar } = useAtualizacoes();
  const [tipo, setTipo] = useState<string | undefined>(undefined);

  const tiposDisponiveis = useMemo(
    () => (estado.status === 'ok' ? [...new Set(estado.itens.map((i) => i.tipo))].sort() : []),
    [estado],
  );
  const itensFiltrados = estado.status === 'ok' ? filtrarAtualizacoes(estado.itens, { tipo }) : [];

  return (
    <section className="guia-secao" id="documentos" aria-labelledby="titulo-documentos">
      <h2 id="titulo-documentos" className="guia-secao__titulo">
        Documentos e movimentações oficiais
      </h2>

      <h3 className="guia-secao__subtitulo">Marcos legais</h3>
      <ul className="documentos">
        {DOCUMENTOS_OFICIAIS.map((documento) => (
          <li key={documento.url} className="documentos__item">
            <a href={documento.url} rel="noreferrer" className="documentos__rotulo">
              {documento.titulo}
            </a>
            <p className="documentos__descricao">
              {documento.descricao} <span className="documentos__fonte">({documento.fonte})</span>
            </p>
          </li>
        ))}
      </ul>

      <h3 className="guia-secao__subtitulo">No Congresso agora</h3>
      <p className="guia-secao__nota">
        Proposições sobre a reforma buscadas automaticamente na{' '}
        <a href="https://dadosabertos.camara.leg.br" rel="noreferrer">
          API de Dados Abertos da Câmara dos Deputados
        </a>
        , das mais recentes para as mais antigas.
      </p>

      <div aria-live="polite">
        {estado.status === 'carregando' && <p className="feed__estado">Consultando a Câmara dos Deputados…</p>}

        {estado.status === 'erro' && (
          <p className="feed__estado">
            Não foi possível consultar a Câmara agora — os marcos legais acima continuam valendo.{' '}
            <button type="button" className="botao-texto" onClick={recarregar}>
              Tentar de novo
            </button>
          </p>
        )}

        {estado.status === 'ok' && (
          <>
            {tiposDisponiveis.length > 1 && (
              <div className="guia-filtros__categorias" role="group" aria-label="Filtrar por tipo de proposição">
                <button
                  type="button"
                  className="filtro-chip"
                  aria-pressed={tipo === undefined}
                  onClick={() => setTipo(undefined)}
                >
                  Todas
                </button>
                {tiposDisponiveis.map((sigla) => (
                  <button
                    key={sigla}
                    type="button"
                    className="filtro-chip"
                    aria-pressed={tipo === sigla}
                    onClick={() => setTipo(tipo === sigla ? undefined : sigla)}
                  >
                    {sigla}
                  </button>
                ))}
              </div>
            )}

            {itensFiltrados.length === 0 ? (
              <p className="feed__estado">Nenhuma proposição com esse filtro.</p>
            ) : (
              <ul className="feed">
                {itensFiltrados.map((item) => (
                  <li key={item.id} className="feed__item">
                    <div className="feed__linha">
                      <a href={item.urlOficial} rel="noreferrer" className="feed__rotulo numero">
                        {item.rotulo}
                      </a>
                      {item.ano >= new Date().getFullYear() && <span className="feed__novo">novo</span>}
                    </div>
                    <p className="feed__ementa">{item.ementa}</p>
                  </li>
                ))}
              </ul>
            )}

            <p className="feed__rodape">
              Consultado às{' '}
              {new Date(estado.consultadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}{' '}
              ·{' '}
              <button type="button" className="botao-texto" onClick={recarregar}>
                Atualizar agora
              </button>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
