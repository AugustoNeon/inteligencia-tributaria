/**
 * Espaço reservado do MVP-3 (PROJECT.md): assistente de IA com grounding forçado.
 * Intencionalmente sem funcionalidade — a implementação exigirá um serviço próprio
 * (chave de API não vive no cliente) e ADR dedicado.
 */
export function EspacoIA() {
  return (
    <section className="ia-futura" id="ia" aria-labelledby="titulo-ia">
      <h2 id="titulo-ia" className="guia-secao__titulo">
        Pergunte à IA <span className="ia-futura__selo">em breve</span>
      </h2>
      <p className="ia-futura__descricao">
        Um assistente que responderá dúvidas sobre a reforma consultando apenas fontes oficiais —
        toda resposta virá com a fonte citada e nunca substituirá a orientação de um profissional.
        Enquanto ele não chega, o guia acima e o simulador já cobrem as dúvidas mais comuns.
      </p>
      <div className="ia-futura__mock" aria-hidden="true">
        <span className="ia-futura__campo">Ex.: como fica o ICMS do meu estado em 2030?</span>
        <span className="ia-futura__botao">Perguntar</span>
      </div>
    </section>
  );
}
