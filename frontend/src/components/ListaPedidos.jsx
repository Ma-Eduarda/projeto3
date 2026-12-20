function formatarHora(data) {
  const valor = typeof data === 'string' ? data : '';
  const temFuso = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(valor);
  const dataComFuso = valor && !temFuso ? `${valor}Z` : data;

  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(dataComFuso));
}

function ListaPedidos({ pedidos, origem, aoLimpar }) {
  return (
    <section>
      <div className="titulo-lista">
        <div><span className="sobretitulo">ACOMPANHE SEU PEDIDO</span><h2>Pedidos prontos</h2></div>
        <button className="botao limpar" onClick={aoLimpar}>
          Limpar pedidos
        </button>
      </div>
      <p className="nota">Mostrando os 20 mais recentes <span className="selo">Origem: {origem}</span></p>
      {pedidos.length === 0 && <p className="lista-vazia">Nenhum pedido pronto por enquanto. Escolha um prato para começar.</p>}
      <ul className="lista">
        {pedidos.map((pedido) => (
          <li key={pedido.id}>
            <span>
              {pedido.prato} — mesa {pedido.mesa}
            </span>
            <span className="hora">{formatarHora(pedido.criado_em)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ListaPedidos;
