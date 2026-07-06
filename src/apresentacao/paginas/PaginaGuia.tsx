import { useMemo, useState } from 'react';

import {
  PERGUNTAS_FREQUENTES,
  ROTULO_CATEGORIA,
  TOPICOS_GUIA,
  perguntaCorresponde,
  topicoCorresponde,
  type CategoriaTopico,
} from '../../conteudo';
import { AnoAAno } from '../componentes/guia/AnoAAno';
import { EspacoIA } from '../componentes/guia/EspacoIA';
import { MovimentacoesOficiais } from '../componentes/guia/MovimentacoesOficiais';
import { PerguntasFrequentes } from '../componentes/guia/PerguntasFrequentes';
import { TopicoDoGuia } from '../componentes/guia/TopicoDoGuia';

const CATEGORIAS = Object.keys(ROTULO_CATEGORIA) as CategoriaTopico[];

const SECOES_DA_PAGINA = [
  { id: 'essencial', rotulo: 'O essencial' },
  { id: 'ano-a-ano', rotulo: 'A reforma ano a ano' },
  { id: 'documentos', rotulo: 'Documentos oficiais' },
  { id: 'faq', rotulo: 'Perguntas frequentes' },
  { id: 'ia', rotulo: 'Pergunte à IA' },
];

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
    <div className="guia">
      <aside className="guia__lateral">
        <nav className="guia__indice" aria-label="Nesta página">
          <p className="guia__indice-titulo">Nesta página</p>
          <ul>
            {SECOES_DA_PAGINA.map((secao) => (
              <li key={secao.id}>
                <button
                  type="button"
                  className="guia__indice-link"
                  onClick={() =>
                    document.getElementById(secao.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                >
                  {secao.rotulo}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="guia__corpo">
        <section className="abertura">
          <h1 className="abertura__titulo">Guia da reforma tributária</h1>
          <p className="abertura__descricao">
            O essencial da maior mudança tributária do país em décadas, direto das fontes oficiais:
            o que muda, quando muda, o texto da lei e onde conferir cada informação. Para os números
            do seu caso, <a href="#/">use o simulador</a>.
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

        <section className="guia-secao" id="essencial" aria-labelledby="titulo-essencial">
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

        <AnoAAno />

        <MovimentacoesOficiais />

        <PerguntasFrequentes perguntas={perguntas} filtrando={busca.trim().length > 0} />

        <EspacoIA />
      </div>
    </div>
  );
}
