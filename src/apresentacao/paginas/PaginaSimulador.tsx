import { Simulador } from '../componentes/Simulador';

export function PaginaSimulador() {
  return (
    <div className="pagina-simulador">
      <section className="abertura">
        <h1 className="abertura__titulo">O que a reforma tributária muda para você?</h1>
        <p className="abertura__descricao">
          Informe o valor de uma venda e veja quanto ela paga de tributo em cada ano da transição
          (2026–2033) — com cada número explicado em linguagem simples, sem juridiquês.{' '}
          <a href="#/guia">Prefere entender a reforma primeiro? Veja o guia.</a>
        </p>
      </section>
      <Simulador />
    </div>
  );
}
