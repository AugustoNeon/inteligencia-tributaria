import type { UfLocal } from '../../calculo/domain/model/IbsLocais';

export type ModoLocal = 'referencia' | 'local' | 'manual';

interface Props {
  modo: ModoLocal;
  siglaUf: string;
  municipio: 'capital' | 'outro';
  textoIbsManual: string;
  ibsManualInvalido: boolean;
  ufs: UfLocal[];
  aoMudarModoOuUf: (valor: string) => void; // '' = referência | sigla da UF | '@manual'
  aoMudarMunicipio: (valor: 'capital' | 'outro') => void;
  aoMudarIbsManual: (texto: string) => void;
}

/** Onde a operação acontece: referência nacional, UF/capital do catálogo oficial ou IBS manual. */
export function CampoLocal({
  modo,
  siglaUf,
  municipio,
  textoIbsManual,
  ibsManualInvalido,
  ufs,
  aoMudarModoOuUf,
  aoMudarMunicipio,
  aoMudarIbsManual,
}: Props) {
  const uf = modo === 'local' ? ufs.find((u) => u.sigla === siglaUf) : undefined;

  return (
    <div className="controles controles--local">
      <div className="campo-local">
        <label className="campo__rotulo" htmlFor="local-operacao">
          Onde você vende?
        </label>
        <div className="campo-local__moldura">
          <select
            id="local-operacao"
            className="campo-local__select"
            value={modo === 'referencia' ? '' : modo === 'manual' ? '@manual' : siglaUf}
            onChange={(evento) => aoMudarModoOuUf(evento.target.value)}
          >
            <option value="">Brasil — referência nacional</option>
            {ufs.map((u) => (
              <option key={u.sigla} value={u.sigla}>
                {u.sigla} — {u.nome}
              </option>
            ))}
            <option value="@manual">Sei a alíquota de IBS — informar manualmente</option>
          </select>
        </div>
        <p className="campo-local__nota">
          {modo === 'referencia' && 'Alíquotas de referência nacionais — estados e municípios podem fixar valores próprios.'}
          {modo === 'local' && 'O IBS é a soma da parte estadual e da municipal, dos dados abertos oficiais.'}
          {modo === 'manual' && 'Use se souber a alíquota da sua cidade — o valor é seu, não dos dados oficiais deste site.'}
        </p>
      </div>

      {modo === 'local' && uf !== undefined && (
        <div className="campo-local">
          <label className="campo__rotulo" htmlFor="municipio-operacao">
            Município
          </label>
          <div className="campo-local__moldura">
            <select
              id="municipio-operacao"
              className="campo-local__select"
              value={municipio}
              onChange={(evento) => aoMudarMunicipio(evento.target.value as 'capital' | 'outro')}
            >
              {uf.capital !== undefined && <option value="capital">{uf.capital.nome} (capital)</option>}
              <option value="outro">Outro município — usar referência da UF</option>
            </select>
          </div>
          <p className="campo-local__nota">
            {municipio === 'outro'
              ? 'Município fora do catálogo: parte estadual oficial + referência municipal nacional (estimativa).'
              : ' '}
          </p>
        </div>
      )}

      {modo === 'manual' && (
        <div className="campo-local">
          <label className="campo__rotulo" htmlFor="ibs-manual">
            Alíquota plena de IBS
          </label>
          <div className="campo-valor__moldura">
            <input
              id="ibs-manual"
              className="campo-valor__entrada campo-valor__entrada--curta"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={textoIbsManual}
              onChange={(evento) => aoMudarIbsManual(evento.target.value)}
              aria-invalid={ibsManualInvalido}
              aria-describedby={ibsManualInvalido ? 'ibs-manual-erro' : 'ibs-manual-nota'}
            />
            <span className="campo-valor__prefixo" aria-hidden="true">
              %
            </span>
          </div>
          <p id={ibsManualInvalido ? 'ibs-manual-erro' : 'ibs-manual-nota'} className="campo-local__nota" aria-live="polite">
            {ibsManualInvalido
              ? 'Não entendi — use algo como 18,5 (entre 0 e 100).'
              : 'A alíquota do sistema pleno (2033); a transição segue o escalonamento oficial.'}
          </p>
        </div>
      )}
    </div>
  );
}
