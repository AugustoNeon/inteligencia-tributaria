import type { UfLocal } from '../../calculo/domain/model/IbsLocais';

interface Props {
  siglaUf: string; // '' = Brasil (referência nacional)
  municipio: 'capital' | 'outro';
  textoIbs: string;
  ibsInvalido: boolean;
  /** true quando o usuário digitou um valor próprio (sobrepõe o do local). */
  ibsEditado: boolean;
  ufs: UfLocal[];
  aoMudarUf: (sigla: string) => void;
  aoMudarMunicipio: (valor: 'capital' | 'outro') => void;
  aoMudarIbs: (texto: string) => void;
}

/** Onde a operação acontece: UF/capital do catálogo oficial, com o IBS pleno exibido e editável. */
export function CampoLocal({
  siglaUf,
  municipio,
  textoIbs,
  ibsInvalido,
  ibsEditado,
  ufs,
  aoMudarUf,
  aoMudarMunicipio,
  aoMudarIbs,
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
          {uf === undefined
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

      <div className="campo-local campo-local--manual">
        <label className="campo__rotulo" htmlFor="ibs-manual">
          Alíquota de IBS (2033)
        </label>
        <div className="campo-valor__moldura">
          <input
            id="ibs-manual"
            className="campo-valor__entrada campo-valor__entrada--curta"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="ex.: 18,5"
            value={textoIbs}
            onChange={(evento) => aoMudarIbs(evento.target.value)}
            aria-invalid={ibsInvalido}
            aria-describedby={ibsInvalido ? 'ibs-manual-erro' : 'ibs-manual-nota'}
          />
          <span className="campo-valor__prefixo" aria-hidden="true">
            %
          </span>
        </div>
        <p id={ibsInvalido ? 'ibs-manual-erro' : 'ibs-manual-nota'} className="campo-local__nota" aria-live="polite">
          {ibsInvalido
            ? 'Não entendi — use algo como 18,5 (entre 0 e 100).'
            : ibsEditado
              ? 'Valor informado por você (pleno, 2033) — a transição segue o escalonamento oficial.'
              : 'IBS pleno da opção selecionada. Pode editar se souber o da sua cidade.'}
        </p>
      </div>
    </div>
  );
}
