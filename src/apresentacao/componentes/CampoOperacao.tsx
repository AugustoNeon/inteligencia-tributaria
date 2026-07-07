import type { RegimeTributario } from '../../calculo/domain/model/RegimeTributario';
import type { TipoOperacao } from '../../calculo/domain/model/TipoOperacao';

interface Props {
  textoValor: string;
  valorInvalido: boolean;
  tipo: TipoOperacao;
  regimeCodigo: string;
  regimesDisponiveis: RegimeTributario[];
  aoMudarValor: (texto: string) => void;
  aoMudarTipo: (tipo: TipoOperacao) => void;
  aoMudarRegime: (codigo: string) => void;
}

export function CampoOperacao({
  textoValor,
  valorInvalido,
  tipo,
  regimeCodigo,
  regimesDisponiveis,
  aoMudarValor,
  aoMudarTipo,
  aoMudarRegime,
}: Props) {
  const regimeSelecionado = regimesDisponiveis.find((r) => r.codigo === regimeCodigo);

  return (
    <div className="controles">
      <div>
        <label className="campo__rotulo" htmlFor="valor-operacao">
          Valor da venda
        </label>
        <div className="campo-valor__moldura">
          <span className="campo-valor__prefixo" aria-hidden="true">
            R$
          </span>
          <input
            id="valor-operacao"
            className="campo-valor__entrada"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={textoValor}
            onChange={(evento) => aoMudarValor(evento.target.value)}
            aria-invalid={valorInvalido}
            aria-describedby={valorInvalido ? 'valor-operacao-erro' : undefined}
          />
        </div>
        <p id="valor-operacao-erro" className="campo-valor__erro" aria-live="polite">
          {valorInvalido ? 'Não entendi esse valor — use algo como 10.000,00.' : ' '}
        </p>
      </div>

      <fieldset className="campo-tipo" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="campo__rotulo">O que você vende?</legend>
        <div className="segmentado">
          <OpcaoTipo valor="mercadoria" rotulo="Mercadoria" selecionado={tipo} aoMudar={aoMudarTipo} />
          <OpcaoTipo valor="servico" rotulo="Serviço" selecionado={tipo} aoMudar={aoMudarTipo} />
        </div>
      </fieldset>

      <div className="campo-regime">
        <label className="campo__rotulo" htmlFor="regime-operacao">
          Categoria
        </label>
        <div className="campo-regime__moldura">
          <select
            id="regime-operacao"
            className="campo-regime__select"
            value={regimeCodigo}
            onChange={(evento) => aoMudarRegime(evento.target.value)}
            aria-describedby="regime-operacao-nota"
          >
            {regimesDisponiveis.map((regime) => (
              <option key={regime.codigo} value={regime.codigo}>
                {regime.rotulo}
              </option>
            ))}
          </select>
        </div>
        <p id="regime-operacao-nota" className="campo-regime__nota">
          {regimeSelecionado?.descricao ?? ' '}
        </p>
      </div>
    </div>
  );
}

function OpcaoTipo({
  valor,
  rotulo,
  selecionado,
  aoMudar,
}: {
  valor: TipoOperacao;
  rotulo: string;
  selecionado: TipoOperacao;
  aoMudar: (tipo: TipoOperacao) => void;
}) {
  return (
    <label className="segmentado__opcao">
      <input
        className="segmentado__radio"
        type="radio"
        name="tipo-operacao"
        value={valor}
        checked={selecionado === valor}
        onChange={() => aoMudar(valor)}
      />
      <span className="segmentado__rotulo">{rotulo}</span>
    </label>
  );
}
