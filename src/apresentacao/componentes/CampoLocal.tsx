import type { UfLocal } from '../../calculo/domain/model/IbsLocais';

interface Props {
  siglaUf: string; // '' = Brasil (referência nacional)
  municipio: 'capital' | 'outro';
  textoIbsManual: string;
  ibsManualInvalido: boolean;
  /** true quando a alíquota manual (válida) está no comando, sobrepondo o local. */
  manualAtivo: boolean;
  ufs: UfLocal[];
  aoMudarUf: (sigla: string) => void;
  aoMudarMunicipio: (valor: 'capital' | 'outro') => void;
  aoMudarIbsManual: (texto: string) => void;
}

/** Onde a operação acontece: referência nacional, UF/capital do catálogo oficial ou IBS manual. */
export function CampoLocal({
  siglaUf,
  municipio,
  textoIbsManual,
  ibsManualInvalido,
  manualAtivo,
  ufs,
  aoMudarUf,
  aoMudarMunicipio,
  aoMudarIbsManual,
}: Props) {
  const uf = siglaUf !== '' ? ufs.find((u) => u.sigla === siglaUf) : undefined;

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
            value={siglaUf}
            disabled={manualAtivo}
            onChange={(evento) => aoMudarUf(evento.target.value)}
          >
            <option value="">Brasil — referência nacional</option>
            {ufs.map((u) => (
              <option key={u.sigla} value={u.sigla}>
                {u.sigla} — {u.nome}
              </option>
            ))}
          </select>
        </div>
        <p className="campo-local__nota">
          {manualAtivo
            ? 'Substituído pela alíquota que você informou →'
            : uf === undefined
              ? 'Alíquotas de referência nacionais — estados e municípios podem fixar valores próprios.'
              : 'O IBS é a soma da parte estadual e da municipal, dos dados abertos oficiais.'}
        </p>
      </div>

      {uf !== undefined && (
        <div className="campo-local">
          <label className="campo__rotulo" htmlFor="municipio-operacao">
            Município
          </label>
          <div className="campo-local__moldura">
            <select
              id="municipio-operacao"
              className="campo-local__select"
              value={municipio}
              disabled={manualAtivo}
              onChange={(evento) => aoMudarMunicipio(evento.target.value as 'capital' | 'outro')}
            >
              {uf.capital !== undefined && <option value="capital">{uf.capital.nome} (capital)</option>}
              <option value="outro">Outro município — usar referência da UF</option>
            </select>
          </div>
          <p className="campo-local__nota">
            {municipio === 'outro' && !manualAtivo
              ? 'Município fora do catálogo: parte estadual oficial + referência municipal nacional (estimativa).'
              : ' '}
          </p>
        </div>
      )}

      <div className="campo-local campo-local--manual">
        <label className="campo__rotulo" htmlFor="ibs-manual">
          Ou informe o IBS
        </label>
        <div className="campo-valor__moldura">
          <input
            id="ibs-manual"
            className="campo-valor__entrada campo-valor__entrada--curta"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="ex.: 18,5"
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
            : manualAtivo
              ? 'Sua alíquota (plena, de 2033); a transição segue o escalonamento oficial. Não é dado oficial deste site.'
              : 'Sabe a alíquota plena da sua cidade? Informe aqui e ela entra no lugar do local.'}
        </p>
      </div>
    </div>
  );
}
