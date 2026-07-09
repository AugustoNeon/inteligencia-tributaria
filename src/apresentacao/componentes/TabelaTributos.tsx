import type { CargaTributaria, ItemCargaTributaria } from '../../calculo/domain/model/CargaTributaria';
import { explicacaoDoTributo } from '../glossario';
import { formatarAliquota, formatarAliquotaCompacta, formatarCentavos } from '../formato';

interface Props {
  carga: CargaTributaria;
  /** Procedência do IBS quando um local/valor manual está aplicado (texto da apresentação). */
  notaIbs?: string;
}

/** Nível 2: de onde vem o número, tributo por tributo — para quem quer o detalhe. */
export function TabelaTributos({ carga, notaIbs }: Props) {
  return (
    <section className="detalhe">
      <h2 className="detalhe__titulo">De onde vem esse número em {carga.ano}</h2>
      {carga.regime !== undefined && (
        <p className="detalhe__regime">
          Categoria <strong>{carga.regime.rotulo}</strong> — CBS/IBS entram com alíquota reduzida.
        </p>
      )}
      {notaIbs !== undefined && <p className="detalhe__regime">{notaIbs}</p>}
      <table className="detalhe__tabela">
        <thead>
          <tr>
            <th scope="col">Tributo</th>
            <th scope="col" className="numerico">
              Alíquota
            </th>
            <th scope="col" className="numerico">
              Valor devido
            </th>
          </tr>
        </thead>
        <tbody>
          {carga.itens.map((item) => (
            <LinhaTributo key={item.tributo} item={item} />
          ))}
          <tr className="detalhe__total">
            <td>Total</td>
            <td className="numerico detalhe__efetiva">{formatarAliquota(carga.aliquotaEfetiva)} efetivos</td>
            <td className="numerico">{formatarCentavos(carga.total.centavos)}</td>
          </tr>
        </tbody>
      </table>
      {carga.contemEstimativas && (
        <p className="nota-estimativa">
          * Alíquota de referência estimada — o valor definitivo depende de resolução do Senado
          Federal. ICMS e ISS usam alíquotas médias de referência; a da sua cidade ou estado pode
          ser diferente.
        </p>
      )}
    </section>
  );
}

function LinhaTributo({ item }: { item: ItemCargaTributaria }) {
  const explicacao = explicacaoDoTributo(item.tributo);
  const abatimento = item.valorBruto.centavos - item.valorDevido.centavos;
  const aliquotaEfetiva = item.aliquota * (1 - item.reducao);

  return (
    <tr>
      <td>
        <span className="detalhe__nome">{item.tributo}</span>
        {explicacao !== undefined && <p className="detalhe__explicacao">{explicacao}</p>}
        {item.reducao > 0 && (
          <p className="detalhe__reducao">
            Alíquota reduzida em {formatarAliquotaCompacta(item.reducao)} pela categoria — de{' '}
            {formatarAliquota(item.aliquota)} para {formatarAliquota(aliquotaEfetiva)}.
          </p>
        )}
        {abatimento > 0 && (
          <p className="detalhe__compensacao">
            Já com abatimento de {formatarCentavos(abatimento)} — os novos tributos pagos em 2026
            são descontados daqui.
          </p>
        )}
      </td>
      <td className="numerico">
        {formatarAliquota(aliquotaEfetiva)}
        {item.estimativa ? '*' : ''}
      </td>
      <td className="numerico">{formatarCentavos(item.valorDevido.centavos)}</td>
    </tr>
  );
}
