import { useMemo, useState } from 'react';

import {
  PERGUNTAS_FREQUENTES,
  ROTULO_CATEGORIA,
  TOPICOS_GUIA,
  perguntaCorresponde,
  topicoCorresponde,
  type CategoriaTopico,
} from '../../conteudo';
import { EspacoIA } from '../componentes/guia/EspacoIA';
import { MovimentacoesOficiais } from '../componentes/guia/MovimentacoesOficiais';
import { PerguntasFrequentes } from '../componentes/guia/PerguntasFrequentes';
import { TopicoDoGuia } from '../componentes/guia/TopicoDoGuia';

const CATEGORIAS = Object.keys(ROTULO_CATEGORIA) as CategoriaTopico[];

export function PaginaGuia() {
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState<CategoriaTopico | undefined>(undefined);

  const topicos = useMemo(
    () =>
      TOPICOS_GUIA.filter(
        (t) => (categoria === undefined || t.categoria === categoria) && topicoCorresponde(t, busca),
      ),
    [busca, categoria],
  );
  const perguntas = useMemo(() => PERGUNTAS_FREQUENTES.filter((p) => perguntaCorresponde(p, busca)), [busca]);

  return (
    <>
      <section className="abertura">
        <h1 className="abertura__titulo">Guia da reforma tributária</h1>
        <p className="abertura__descricao">
          O essencial da maior mudança tributária do país em décadas, direto das fontes oficiais e
          em linguagem simples: o que muda, quando muda e onde conferir cada informação.{' '}
          <a href="#/">Quer os números do seu caso? Use o simulador.</a>
        </p>
      </section>

      <div className="guia-filtros" role="search">
        <div className="guia-filtros__busca">
          <label className="campo__rotulo" htmlFor="busca-guia">
            Buscar no guia
          </label>
          <div className="campo-valor__moldura">
            <input
              id="busca-guia"
              className="guia-filtros__entrada"
              type="search"
              placeholder="Ex.: cashback, ICMS, Simples…"
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
            />
          </div>
        </div>
        <div className="guia-filtros__categorias" role="group" aria-label="Filtrar tópicos por categoria">
          <button
            type="button"
            className="filtro-chip"
            aria-pressed={categoria === undefined}
            onClick={() => setCategoria(undefined)}
          >
            Tudo
          </button>
          {CATEGORIAS.map((cat) => (
            <button
              key={cat}
              type="button"
              className="filtro-chip"
              aria-pressed={categoria === cat}
              onClick={() => setCategoria(categoria === cat ? undefined : cat)}
            >
              {ROTULO_CATEGORIA[cat]}
            </button>
          ))}
        </div>
      </div>

      <section className="guia-secao" aria-labelledby="titulo-essencial">
        <h2 id="titulo-essencial" className="guia-secao__titulo">
          O essencial
        </h2>
        {topicos.length === 0 ? (
          <p className="guia-vazio">
            Nada encontrado com esses filtros. Tente outra palavra ou limpe a categoria.
          </p>
        ) : (
          <div className="guia-topicos">
            {topicos.map((topico) => (
              <TopicoDoGuia key={topico.id} topico={topico} />
            ))}
          </div>
        )}
      </section>

      <MovimentacoesOficiais />

      <PerguntasFrequentes perguntas={perguntas} filtrando={busca.trim().length > 0} />

      <EspacoIA />
    </>
  );
}
